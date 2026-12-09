import { NextResponse } from "next/server";
import { ACCESS_COOKIE_NAME, aiBudgetForCookie, aiWalletForCookie, consumeAllowance } from "@/lib/protected-access";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { loadAiConfig } from "@/lib/ai/config";
import { createOpenAiProvider } from "@/lib/ai/providers";
import { runSocialAi } from "@/lib/ai/socialRun";
import type { GeneratorForm } from "@/lib/socialEngine";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BODY_BYTES = 8 * 1024;
const NO_STORE = { "Cache-Control": "no-store" };
const PLATFORMS = ["Instagram", "TikTok", "Facebook", "YouTube Shorts", "LinkedIn"];
const GOALS = ["vendere", "ottenere contatti", "aumentare engagement", "educare", "creare fiducia"];
const TONES = ["diretto", "educativo", "persuasivo", "amichevole", "professionale", "motivazionale"];
const TYPES = ["reel", "carosello", "post", "storia", "video breve"];

function text(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const t = value.replace(/\s+/gu, " ").trim();
  return t.length >= 2 && t.length <= max ? t : null;
}

function parseForm(body: unknown): { form: GeneratorForm; generation: number } | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  const niche = text(b.niche, 160);
  const offer = text(b.offer, 200);
  const audience = text(b.audience, 200);
  const problem = text(b.problem, 240);
  const desiredResult = text(b.desiredResult, 240);
  if (!niche || !offer || !audience || !problem || !desiredResult) return null;
  if (!PLATFORMS.includes(String(b.platform)) || !GOALS.includes(String(b.goal)) || !TONES.includes(String(b.tone)) || !TYPES.includes(String(b.contentType))) return null;
  const generation = Number.isInteger(b.generation) ? Math.min(50, Math.max(0, Number(b.generation))) : 0;
  return {
    form: { niche, offer, audience, problem, desiredResult, platform: b.platform, goal: b.goal, tone: b.tone, contentType: b.contentType } as GeneratorForm,
    generation
  };
}

const KIND = "social_polish";
const cookieOf = (request: Request) => request.headers.get("cookie")?.split(/;\s*/u).find((part) => part.startsWith(`${ACCESS_COOKIE_NAME}=`))?.slice(ACCESS_COOKIE_NAME.length + 1) ?? "";

export async function GET(request: Request) {
  // Dice se la rielaborazione AI e attiva e quanti crediti ha il cliente. L'accesso e verificato dal middleware.
  if (!loadAiConfig().enabled) return NextResponse.json({ enabled: false, credits: null }, { headers: NO_STORE });
  const credits = await aiWalletForCookie(cookieOf(request), KIND);
  return NextResponse.json({ enabled: true, credits }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  // L'accesso (cookie + grant WordPress) e gia verificato dal middleware.
  const config = loadAiConfig();
  if (!config.enabled) {
    return NextResponse.json({ source: "local", reason: "ai_disabled" }, { headers: NO_STORE });
  }

  const burst = checkRateLimit(`social-ai:${clientKey(request)}`, 4, 60_000);
  if (!burst.allowed) return NextResponse.json({ error: "Troppe richieste. Riprova tra poco." }, { status: 429, headers: { ...NO_STORE, "Retry-After": String(burst.retryAfterSeconds) } });

  const cookie = cookieOf(request);
  const allowance = await consumeAllowance(cookie, "ai", 4, 60);
  if (allowance.state === "limited") return NextResponse.json({ error: "Troppe richieste. Riprova tra poco." }, { status: 429, headers: { ...NO_STORE, "Retry-After": String(allowance.retryAfter) } });
  if (allowance.state === "denied") return NextResponse.json({ error: "Accesso non valido." }, { status: 401, headers: NO_STORE });
  if (allowance.state === "unavailable") return NextResponse.json({ error: "Servizio temporaneamente non disponibile." }, { status: 503, headers: { ...NO_STORE, "Retry-After": "15" } });

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return NextResponse.json({ error: "Richiesta troppo grande." }, { status: 413, headers: NO_STORE });
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return NextResponse.json({ error: "Richiesta troppo grande." }, { status: 413, headers: NO_STORE });

  let parsed: ReturnType<typeof parseForm> = null;
  try {
    parsed = parseForm(JSON.parse(raw));
  } catch {
    parsed = null;
  }
  if (!parsed) return NextResponse.json({ error: "Dati non validi." }, { status: 400, headers: NO_STORE });

  const session = await aiBudgetForCookie(cookie, KIND);
  const provider = config.apiKey ? createOpenAiProvider(config.apiKey) : null;
  const result = await runSocialAi({ ...parsed, config, provider, budget: session.state === "ok" ? session.budget : null });

  return NextResponse.json({ source: result.source, reason: result.reason, content: result.source === "ai" ? result.result : undefined }, { headers: NO_STORE });
}
