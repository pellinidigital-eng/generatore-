import { NextResponse } from "next/server";
import { zodTextFormat } from "openai/helpers/zod";
import { ACCESS_COOKIE_NAME, consumeAllowance } from "@/lib/protected-access";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getOpenAIClient, getTextModel } from "@/lib/openai";
import { buildSocialContentUserPrompt, SOCIAL_CONTENT_SYSTEM_PROMPT } from "@/lib/prompts";
import { generateSocialInputSchema, socialContentAISchema, socialContentSchema } from "@/lib/validation";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 60_000;
const ERROR_MESSAGE = "Si e verificato un errore nella generazione. Riprova tra qualche secondo.";

export async function POST(request: Request) {
  // La UI canonica genera in locale: evitare chiamate OpenAI non previste.
  if (process.env.SOCIAL_PRO_ENABLE_OPENAI_API !== "true") {
    return NextResponse.json({ error: "API non disponibile." }, { status: 404 });
  }

  // L'accesso e gia verificato dal middleware (cookie + grant WordPress). Qui limitiamo costo e abusi.
  const limit = checkRateLimit(`social:${clientKey(request)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Troppe richieste. Riprova tra poco." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds), "Cache-Control": "no-store" } }
    );
  }

  // Limite persistente e condiviso (WordPress), per cliente. Fail-closed se non raggiungibile.
  const cookie = request.headers.get("cookie")?.split(/;\s*/).find((part) => part.startsWith(`${ACCESS_COOKIE_NAME}=`))?.slice(ACCESS_COOKIE_NAME.length + 1) ?? "";
  const allowance = await consumeAllowance(cookie, "generate", RATE_LIMIT, 60);
  if (allowance.state === "limited") {
    return NextResponse.json({ error: "Troppe richieste. Riprova tra poco." }, { status: 429, headers: { "Retry-After": String(allowance.retryAfter), "Cache-Control": "no-store" } });
  }
  if (allowance.state === "denied") return NextResponse.json({ error: "Accesso non valido." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (allowance.state === "unavailable") return NextResponse.json({ error: "Servizio temporaneamente non disponibile." }, { status: 503, headers: { "Retry-After": "15", "Cache-Control": "no-store" } });

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Richiesta troppo grande." }, { status: 413 });
  }

  try {
    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Richiesta troppo grande." }, { status: 413 });
    }
    const body = JSON.parse(rawBody);
    const input = generateSocialInputSchema.parse(body);

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: ERROR_MESSAGE }, { status: 500 });
    }

    const client = getOpenAIClient();
    const response = await client.responses.parse({
      model: getTextModel(),
      input: [
        {
          role: "system",
          content: SOCIAL_CONTENT_SYSTEM_PROMPT
        },
        {
          role: "user",
          content: buildSocialContentUserPrompt(input)
        }
      ],
      text: {
        format: zodTextFormat(socialContentAISchema, "social_content")
      },
      temperature: 0.8
    });

    const parsed = response.output_parsed;

    if (!parsed) {
      return NextResponse.json({ error: ERROR_MESSAGE }, { status: 500 });
    }

    const output = socialContentSchema.parse(parsed);
    return NextResponse.json(output);
  } catch (error) {
    const status = error instanceof SyntaxError ? 400 : 500;
    return NextResponse.json({ error: ERROR_MESSAGE }, { status });
  }
}
