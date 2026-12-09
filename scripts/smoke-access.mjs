import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";

const port = 32147;
const base = `http://127.0.0.1:${port}`;
const wpPort = 32148;

// WordPress simulato: mai chiamare la produzione dagli smoke test.
const usedTickets = new Set();
const grants = new Set();
let wpDown = false;
const wp = createServer((req, res) => {
  let raw = "";
  req.on("data", (chunk) => { raw += chunk; });
  req.on("end", () => {
    const send = (status, body = {}) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    if (wpDown) return send(503);
    const body = JSON.parse(raw || "{}");
    if (body.action === "redeem") {
      if (usedTickets.has(body.token)) return send(403);
      usedTickets.add(body.token);
      const grant = `${grants.size}`.padStart(64, "c");
      grants.add(grant);
      return send(200, { grant });
    }
    if (body.action === "check") return grants.has(body.grant) ? send(200, { valid: true }) : send(403);
    return send(400);
  });
});
await new Promise((resolve) => wp.listen(wpPort, "127.0.0.1", resolve));
const secret = "local-smoke-test-only-not-a-production-secret";
const toolId = "social-content-generator";
const productId = 999; // Test fixture ONLY; no WordPress product created.

const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: "1",
  PELLINIDIGITAL_TOOL_ACCESS_SECRET: secret,
  PELLINIDIGITAL_TOOL_ACCESS_KEY_ID: "smoke-key",
  PELLINIDIGITAL_TOKEN_ISSUER: "https://pellinidigital.it",
  PELLINIDIGITAL_TOOL_ID: toolId,
  PELLINIDIGITAL_EDD_PRODUCT_ID: String(productId),
  PELLINIDIGITAL_COMMERCE_ORIGIN: `http://127.0.0.1:${wpPort}`,
  SOCIAL_PRO_ENABLE_OPENAI_API: "false",
  OPENAI_API_KEY: ""
};

function makeToken() {
  const now = Math.floor(Date.now() / 1000);
  const header = { typ: "JWT", alg: "HS256", kid: env.PELLINIDIGITAL_TOOL_ACCESS_KEY_ID };
  const payload = {
    iss: env.PELLINIDIGITAL_TOKEN_ISSUER,
    aud: toolId,
    tool_id: toolId,
    sub: "wp_user_smoke",
    edd_product_id: productId,
    iat: now,
    exp: now + 90,
    jti: "smoke-jti"
  };
  const input = [header, payload].map((part) => Buffer.from(JSON.stringify(part)).toString("base64url")).join(".");
  return `${input}.${createHmac("sha256", secret).update(input).digest("base64url")}`;
}

async function request(path, options = {}) {
  return fetch(base + path, { redirect: "manual", ...options });
}

async function waitForServer() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await request("/access-denied");
      if (response.status === 200) return;
    } catch {
      // Next server still starting.
    }
    await sleep(200);
  }
  throw new Error("Next server did not become ready");
}

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
  env,
  stdio: ["ignore", "pipe", "pipe"]
});
let logs = "";
server.stdout.on("data", (chunk) => { logs += chunk.toString(); });
server.stderr.on("data", (chunk) => { logs += chunk.toString(); });

try {
  await waitForServer();

  const root = await request("/");
  assert.equal(root.status, 307, "Unauthenticated root must redirect");
  assert.match(root.headers.get("location") || "", /\/access-denied/);

  const api = await request("/api/generate-social", { method: "POST" });
  assert.equal(api.status, 307, "Unauthenticated API must redirect");
  assert.match(api.headers.get("location") || "", /\/access-denied/);

  const missing = await request("/access");
  assert.equal(missing.status, 303, "Missing token must be rejected");

  const invalid = await request("/access?token=invalid");
  assert.equal(invalid.status, 303, "Invalid token must be rejected");

  const loginToken = makeToken();
  const login = await request(`/access?token=${encodeURIComponent(loginToken)}`);
  assert.equal(login.status, 303, "Valid signed token must create a session");
  const setCookie = login.headers.get("set-cookie") || "";
  assert.match(setCookie, /pd_social_tool_session=/);
  assert.match(setCookie, /httponly/i);
  const cookie = setCookie.split(";")[0];

  const protectedRoot = await request("/", { headers: { cookie } });
  assert.equal(protectedRoot.status, 200, "Valid session should access generator");

  const protectedApi = await request("/api/generate-social", {
    method: "POST",
    headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({})
  });
  assert.equal(protectedApi.status, 404, "Dormant OpenAI API must be disabled by default");

  const replay = await request(`/access?token=${encodeURIComponent(loginToken)}`);
  assert.match(replay.headers.get("location") || "", /\/access-denied/, "Replayed ticket must be rejected");
  assert.ok(!(replay.headers.get("set-cookie") || "").includes("pd_social_tool_session"), "Replay must not set a session");

  grants.clear();
  const afterRefund = await request("/", { headers: { cookie } });
  assert.equal(afterRefund.status, 307, "Revoked grant must close the session");

  wpDown = true;
  const outage = await request("/", { headers: { cookie } });
  assert.equal(outage.status, 503, "Commerce outage must fail closed with 503");

  console.log("Social PRO HTTP smoke PASS: guest blocked, invalid/replayed tickets rejected, session works, refund revokes access, outage fails closed, OpenAI route disabled.");
} catch (error) {
  console.error(logs.slice(-5000));
  throw error;
} finally {
  server.kill("SIGTERM");
  wp.close();
}
