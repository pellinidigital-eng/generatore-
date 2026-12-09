import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  ACCESS_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  consumeAllowance,
  createSessionCookieValue,
  verifySessionCookie,
  verifyWordPressAccessToken
} from "../lib/protected-access.ts";

const secret = "local-test-secret-do-not-use-in-production";
const keyId = "test-key";
const issuer = "https://pellinidigital.it";
const toolId = "social-content-generator";
const productId = 999; // Test fixture ONLY: never use as an EDD product ID.

function configure() {
  process.env.PELLINIDIGITAL_TOOL_ACCESS_SECRET = secret;
  process.env.PELLINIDIGITAL_TOOL_ACCESS_KEY_ID = keyId;
  process.env.PELLINIDIGITAL_TOKEN_ISSUER = issuer;
  process.env.PELLINIDIGITAL_TOOL_ID = toolId;
  process.env.PELLINIDIGITAL_EDD_PRODUCT_ID = String(productId);
}

function token(payload, header = { typ: "JWT", alg: "HS256", kid: keyId }) {
  const base = [header, payload].map((part) => Buffer.from(JSON.stringify(part)).toString("base64url")).join(".");
  const signature = createHmac("sha256", secret).update(base).digest("base64url");
  return `${base}.${signature}`;
}

function claims(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    iss: issuer,
    aud: toolId,
    tool_id: toolId,
    sub: "wp_user_pseudonymous",
    edd_product_id: productId,
    iat: now,
    exp: now + 90,
    jti: "test-jti",
    ...overrides
  };
}

test("signed WordPress token grants access only to the configured tool and EDD product", async () => {
  configure();
  assert.equal(ACCESS_COOKIE_NAME, "pd_social_tool_session");
  assert.equal(SESSION_TTL_SECONDS, 21600);
  const result = await verifyWordPressAccessToken(token(claims()));
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.toolId, toolId);
});

test("reject wrong product, audience, issuer, expiry, long-lived tokens and altered signature", async () => {
  configure();
  const now = Math.floor(Date.now() / 1000);
  for (const invalid of [
    claims({ edd_product_id: productId + 1 }),
    claims({ aud: "ugc-script-generator" }),
    claims({ tool_id: "ugc-script-generator" }),
    claims({ iss: "https://wrong.example" }),
    claims({ exp: now - 1 }),
    claims({ exp: now + 3600 }),
    claims({ iat: now + 3600 })
  ]) {
    assert.equal((await verifyWordPressAccessToken(token(invalid))).ok, false);
  }
  assert.equal((await verifyWordPressAccessToken(token(claims(), { alg: "none", kid: keyId }))).ok, false);
  const signed = token(claims());
  assert.equal((await verifyWordPressAccessToken(signed.slice(0, -1) + (signed.endsWith("A") ? "B" : "A"))).ok, false);
});

test("fail closed without complete configuration or with invalid EDD ID", async () => {
  configure();
  delete process.env.PELLINIDIGITAL_EDD_PRODUCT_ID;
  assert.equal((await verifyWordPressAccessToken(token(claims()))).ok, false);
  process.env.PELLINIDIGITAL_EDD_PRODUCT_ID = "not-an-id";
  assert.equal((await verifyWordPressAccessToken(token(claims()))).ok, false);
  configure();
  delete process.env.PELLINIDIGITAL_TOOL_ACCESS_SECRET;
  assert.equal((await verifyWordPressAccessToken(token(claims()))).ok, false);
  configure();
});

// WordPress simulato: ticket monouso, grant revocabile, outage controllabile.
function mockWordPress() {
  const state = { used: new Set(), grants: new Map(), down: false, calls: [] };
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    state.calls.push(body.action);
    if (state.down) return new Response("{}", { status: 503 });
    if (body.action === "redeem") {
      if (state.used.has(body.token)) return new Response("{}", { status: 403 });
      state.used.add(body.token);
      const grant = "a".repeat(63) + String(state.grants.size);
      state.grants.set(grant, true);
      return Response.json({ grant });
    }
    if (body.action === "limit") {
      if (!state.grants.get(body.grant)) return new Response("{}", { status: 403 });
      state.hits = (state.hits || 0) + 1;
      if (state.hits > body.limit) return new Response("{}", { status: 429, headers: { "Retry-After": "42" } });
      return Response.json({ valid: true, allowed: true });
    }
    if (body.action === "check") {
      return state.grants.get(body.grant) ? Response.json({ valid: true }) : new Response("{}", { status: 403 });
    }
    return new Response("{}", { status: 400 });
  };
  state.restore = () => { globalThis.fetch = original; };
  return state;
}

test("session cookie is signed, carries a server-side grant and rejects tampering and wrong-tool sessions", async () => {
  configure();
  const wp = mockWordPress();
  try {
    const raw = token(claims());
    const verified = await verifyWordPressAccessToken(raw);
    assert.equal(verified.ok, true);
    if (!verified.ok) return;
    const session = await createSessionCookieValue(verified.value, raw);
    assert.equal(session.state, "ok");
    const cookie = session.value;
    assert.equal((await verifySessionCookie(cookie)).ok, true);
    const now = Math.floor(Date.now() / 1000);
    const payload = { sub: "test", tool_id: toolId, iat: now, exp: now + SESSION_TTL_SECONDS + 3600 };
    assert.equal((await verifySessionCookie(token(payload))).ok, false);
    assert.equal((await verifySessionCookie(token({ ...payload, tool_id: "ugc-script-generator", exp: now + 3600 }))).ok, false);
    assert.equal((await verifySessionCookie(cookie + "tamper")).ok, false);
  } finally { wp.restore(); }
});

test("the WordPress ticket cannot be replayed", async () => {
  configure();
  const wp = mockWordPress();
  try {
    const raw = token(claims());
    const verified = await verifyWordPressAccessToken(raw);
    assert.equal(verified.ok, true);
    if (!verified.ok) return;
    assert.equal((await createSessionCookieValue(verified.value, raw)).state, "ok");
    assert.equal((await createSessionCookieValue(verified.value, raw)).state, "denied");
  } finally { wp.restore(); }
});

test("a revoked grant (refund) closes the session on the next request", async () => {
  configure();
  const wp = mockWordPress();
  try {
    const raw = token(claims());
    const verified = await verifyWordPressAccessToken(raw);
    if (!verified.ok) return assert.fail("token should verify");
    const session = await createSessionCookieValue(verified.value, raw);
    assert.equal((await verifySessionCookie(session.value)).ok, true);
    wp.grants.clear();
    const after = await verifySessionCookie(session.value);
    assert.equal(after.ok, false);
    assert.equal(after.reason, "grant_revoked");
  } finally { wp.restore(); }
});

test("commerce outage fails closed and is distinguishable from a denial", async () => {
  configure();
  const wp = mockWordPress();
  try {
    const raw = token(claims());
    const verified = await verifyWordPressAccessToken(raw);
    if (!verified.ok) return assert.fail("token should verify");
    const session = await createSessionCookieValue(verified.value, raw);
    wp.down = true;
    const during = await verifySessionCookie(session.value);
    assert.equal(during.ok, false);
    assert.equal(during.reason, "grant_unavailable");
    const second = token(claims({ jti: "other" }));
    const v2 = await verifyWordPressAccessToken(second);
    if (v2.ok) assert.equal((await createSessionCookieValue(v2.value, second)).state, "unavailable");
  } finally { wp.restore(); }
});

test("legacy stateless cookies without a grant are rejected", async () => {
  configure();
  const now = Math.floor(Date.now() / 1000);
  const legacy = token({ sub: "x", tool_id: toolId, iat: now, exp: now + 3600 });
  const result = await verifySessionCookie(legacy);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "legacy_session");
});

test("shared allowance: counted by WordPress, limited with Retry-After, fail-closed on outage or revoked grant", async () => {
  configure();
  const wp = mockWordPress();
  try {
    const raw = token(claims());
    const verified = await verifyWordPressAccessToken(raw);
    if (!verified.ok) return assert.fail("token should verify");
    const session = await createSessionCookieValue(verified.value, raw);
    assert.equal((await consumeAllowance(session.value, "generate", 2, 60)).state, "ok");
    assert.equal((await consumeAllowance(session.value, "generate", 2, 60)).state, "ok");
    const limited = await consumeAllowance(session.value, "generate", 2, 60);
    assert.equal(limited.state, "limited");
    assert.equal(limited.retryAfter, 42);
    assert.equal((await consumeAllowance(session.value + "x", "generate", 2, 60)).state, "denied");
    assert.equal((await consumeAllowance("", "generate", 2, 60)).state, "denied");
    wp.down = true;
    assert.equal((await consumeAllowance(session.value, "generate", 2, 60)).state, "unavailable");
    wp.down = false;
    wp.grants.clear();
    assert.equal((await consumeAllowance(session.value, "generate", 2, 60)).state, "denied");
  } finally { wp.restore(); }
});
