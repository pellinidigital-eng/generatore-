import test from "node:test";
import assert from "node:assert/strict";
import { runSocialAi } from "../lib/ai/socialRun.ts";
import { createSimulatedProvider } from "../lib/ai/providers.ts";
import { loadAiConfig } from "../lib/ai/config.ts";
import { generateSocialContent } from "../lib/socialGenerator.ts";
import { estimateMaxCostMicro } from "../lib/ai/cost.ts";

const form = { niche: "Ristorante di pesce a Rimini", offer: "menu degustazione di mare", audience: "coppie e famiglie in vacanza", problem: "non sanno dove mangiare pesce fresco", desiredResult: "una cena rilassata", platform: "Instagram", goal: "vendere", tone: "amichevole", contentType: "reel" };
const on = { ...loadAiConfig({ PD_AI_ENABLED: "true", OPENAI_API_KEY: "test", PD_AI_MODEL: "test-model", PD_AI_PRICE_IN_MICRO_PER_MTOK: "250000", PD_AI_PRICE_OUT_MICRO_PER_MTOK: "2000000" }) };
const off = loadAiConfig({});

function budget(log, reject) {
  return {
    async reserve(est) { log.push(["reserve", est]); return reject ? { ok: false, reason: reject } : { ok: true }; },
    async settle(actual, outcome) { log.push(["settle", actual, outcome]); }
  };
}

const W = ["alba", "brezza", "cala", "darsena", "ebbrezza", "faro", "gabbiano", "horizon", "isola", "lido", "molo", "nassa"];
const w = (i) => W[i % W.length] + (i >= W.length ? " bis" : "");

function goodAnswer(local) {
  return JSON.stringify({
    hooks: local.hooks.map((_, i) => `${w(i)}: a Rimini il pesce si riconosce dal profumo di mare, non dal menu stampato`),
    captions: local.captions.map((_, i) => ({ title: `Serata ${w(i)}`, text: `${w(i)} sul porto e la serata merita un tavolo senza fretta. Da noi il pescato si sceglie insieme, con calma, e si racconta come arriva in cucina. Scrivici per sapere come prenotare.` })),
    ctas: local.ctas.map((_, i) => `${w(i)}: scrivici in direct per riservare il tuo tavolo`),
    reel: local.reel.scenes.map((_, i) => ({ scene: `${w(i)}: la cucina a vista al lavoro sul pescato`, screenText: `Fresco, davvero, ${w(i)}`, voiceover: `${w(i)}, ti racconto cosa trovi nel piatto stasera.` })),
    carousel: local.carousel.map((_, i) => ({ title: `Dettaglio ${w(i)}`, text: `${w(i)}: un dettaglio concreto del servizio, pensato per chi cerca una cena tranquilla.` }))
  });
}

const localOf = () => generateSocialContent(form, { hooks: [], ctas: [], structures: [], generation: 0 });

test("AI spenta: risultato locale, nessuna chiamata, nessuna prenotazione", async () => {
  const log = [];
  let calls = 0;
  const provider = createSimulatedProvider(() => { calls += 1; return "{}"; });
  const r = await runSocialAi({ form, generation: 0, config: off, provider, budget: budget(log) });
  assert.equal(r.source, "local");
  assert.equal(r.reason, "ai_disabled");
  assert.equal(calls, 0);
  assert.equal(log.length, 0);
});

test("risposta valida: source ai, costo calcolato, prenotazione e saldo coerenti", async () => {
  const log = [];
  const local = localOf();
  const provider = createSimulatedProvider(() => goodAnswer(local), { inputTokens: 2500, outputTokens: 2000 });
  const r = await runSocialAi({ form, generation: 0, config: on, provider, budget: budget(log) });
  assert.equal(r.source, "ai", JSON.stringify(r.problems));
  assert.equal(r.result.hooks.length, local.hooks.length);
  assert.equal(r.result.ideas.length, local.ideas.length);
  assert.equal(r.costMicro, Math.ceil((2500 * 250000 + 2000 * 2000000) / 1e6));
  assert.deepEqual(log.map((x) => x[0]), ["reserve", "settle"]);
  assert.equal(log[1][2], "ai");
  assert.ok(log[1][1] <= log[0][1]);
});

test("fallback locale etichettato: errore provider rilascia la chiamata", async () => {
  const log = [];
  const provider = createSimulatedProvider(() => { throw new Error("boom"); });
  const r = await runSocialAi({ form, generation: 0, config: on, provider, budget: budget(log) });
  assert.equal(r.source, "local-fallback");
  assert.equal(r.reason, "provider_error");
  assert.deepEqual(log[1], ["settle", log[0][1], "fallback_charged"]);
});

test("fallback: JSON non valido, quantita errate, claim inventati", async () => {
  const local = localOf();
  const cases = {
    invalid_output: ["non e json", JSON.stringify({ hooks: ["uno"] })],
    quality_check_failed: [goodAnswer(local).replace(/Fresco, davvero/gu, "Garantito al 100%, fresco davvero")]
  };
  for (const [reason, answers] of Object.entries(cases)) {
    for (const answer of answers) {
      const r = await runSocialAi({ form, generation: 0, config: on, provider: createSimulatedProvider(() => answer), budget: budget([]) });
      assert.equal(r.source, "local-fallback");
      assert.equal(r.reason, reason, answer.slice(0, 40));
      assert.deepEqual(r.result.hooks, local.hooks);
    }
  }
});

test("budget rifiutato: nessuna chiamata al provider", async () => {
  for (const reason of ["user_daily_calls", "user_daily_budget", "site_monthly_budget", "no_credits", "in_progress", "wordpress_unavailable"]) {
    let calls = 0;
    const provider = createSimulatedProvider(() => { calls += 1; return "{}"; });
    const r = await runSocialAi({ form, generation: 0, config: on, provider, budget: budget([], reason) });
    assert.equal(r.source, "local-fallback");
    assert.equal(r.reason, reason);
    assert.equal(calls, 0);
  }
});

test("senza provider o budget: fallback", async () => {
  const r = await runSocialAi({ form, generation: 0, config: on, provider: null, budget: null });
  assert.equal(r.reason, "provider_unavailable");
});

test("stima massima sotto il tetto WordPress e tipica sotto 1 centesimo di euro", async () => {
  const local = localOf();
  const est = estimateMaxCostMicro("x".repeat(9000), on);
  assert.ok(est > 0 && est <= 500000, String(est));
  assert.ok(Math.ceil((2800 * 250000 + 1800 * 2000000) / 1e6) < 10000);
  assert.ok(local.hooks.length > 0);
});

test("provider OpenAI: richiesta senza chiave nei log, ragionamento solo se configurato, errori senza corpo", async () => {
  const { createOpenAiProvider } = await import("../lib/ai/providers.ts");
  let sent;
  const ok = createOpenAiProvider("chiave-di-prova", async (_url, init) => {
    sent = { headers: init.headers, body: JSON.parse(init.body) };
    return { ok: true, json: async () => ({ choices: [{ message: { content: "{}" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }) };
  });
  const out = await ok.complete({ system: "s", user: "u", maxOutputTokens: 500, model: "gpt-5-mini" });
  assert.deepEqual(out.usage, { inputTokens: 10, outputTokens: 5 });
  assert.equal("reasoning_effort" in sent.body, false);
  await ok.complete({ system: "s", user: "u", maxOutputTokens: 500, model: "gpt-5-mini", reasoningEffort: "low" });
  assert.equal(sent.body.reasoning_effort, "low");
  assert.equal(sent.body.max_completion_tokens, 500);
  const bad = createOpenAiProvider("k", async () => ({ ok: false, status: 429, text: async () => "dati del cliente" }));
  await assert.rejects(() => bad.complete({ system: "s", user: "u", maxOutputTokens: 1, model: "x" }), (e) => e.message === "openai_http_429");
});

test("configurazione incompleta: AI spenta senza modello, prezzi o chiave", () => {
  const full = { PD_AI_ENABLED: "true", OPENAI_API_KEY: "test", PD_AI_MODEL: "test-model", PD_AI_PRICE_IN_MICRO_PER_MTOK: "250000", PD_AI_PRICE_OUT_MICRO_PER_MTOK: "2000000" };
  assert.equal(loadAiConfig(full).enabled, true);
  for (const k of ["PD_AI_MODEL", "PD_AI_PRICE_IN_MICRO_PER_MTOK", "PD_AI_PRICE_OUT_MICRO_PER_MTOK", "OPENAI_API_KEY"]) {
    const env = { ...full }; delete env[k];
    assert.equal(loadAiConfig(env).enabled, false, k);
  }
  assert.equal(loadAiConfig({ ...full, PD_AI_REASONING_EFFORT: "turbo" }).enabled, false);
});

test("errore 4xx del provider: nessun costo; 5xx/timeout: stima mantenuta; qualita fallita: costo reale", async () => {
  const log = [];
  await runSocialAi({ form, generation: 0, config: on, provider: createSimulatedProvider(() => { throw new Error("openai_http_400"); }), budget: budget(log) });
  assert.deepEqual(log[1], ["settle", 0, "failed"]);
  const log2 = [];
  await runSocialAi({ form, generation: 0, config: on, provider: createSimulatedProvider(() => { throw new Error("openai_http_503"); }), budget: budget(log2) });
  assert.deepEqual(log2[1], ["settle", log2[0][1], "fallback_charged"]);
  const log3 = [];
  const r = await runSocialAi({ form, generation: 0, config: on, provider: createSimulatedProvider(() => "non e json"), budget: budget(log3) });
  assert.equal(r.reason, "invalid_output");
  assert.equal(log3[1][2], "fallback_charged");
});

test("collaudo privato: il tetto applicativo ferma le chiamate prima che partano", async () => {
  const { runTrial } = await import("../lib/ai/trial.ts");
  let calls = 0;
  const provider = createSimulatedProvider(() => { calls += 1; return goodAnswer(localOf()); }, { inputTokens: 2500, outputTokens: 2000 });
  let est = 0;
  await runSocialAi({ form, generation: 0, config: on, provider, budget: { async reserve(e) { est = e; return { ok: false, reason: "probe" }; }, async settle() {} } });
  const mk = (name) => ({ name, local: () => "", render: () => "", run: (b, p) => runSocialAi({ form, generation: 0, config: on, provider: p, budget: b }) });
  calls = 0;
  const none = await runTrial({ cases: [mk("a"), mk("b")], provider, capMicro: est - 1, config: on });
  assert.equal(calls, 0); assert.equal(none.stoppedByCap, 2); assert.equal(none.spentMicro, 0);
  const one = await runTrial({ cases: [mk("a"), mk("b"), mk("c")], provider, capMicro: est + 1, config: on });
  assert.equal(calls, 1); assert.ok(one.spentMicro <= est + 1); assert.ok(one.stoppedByCap >= 1);
});
