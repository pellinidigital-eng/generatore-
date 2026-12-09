/* eslint-disable @typescript-eslint/no-require-imports */
// Collaudo AI PRIVATO (5 brief) con tetto di spesa applicativo. Non tocca WordPress, clienti, crediti o produzione.
// Uso reale (a pagamento, solo dopo autorizzazione): PD_TRIAL_CONFIRM=yes OPENAI_API_KEY=... PD_AI_MODEL=... PD_AI_PRICE_IN_MICRO_PER_MTOK=... PD_AI_PRICE_OUT_MICRO_PER_MTOK=... node scripts/ai-trial.cjs
// Prova a secco (nessuna rete, nessun costo): node scripts/ai-trial.cjs --simulate
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const root = path.join(__dirname, "..");
require.extensions[".ts"] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, f);
const orig = Module._resolveFilename;
Module._resolveFilename = function (r, ...a) { if (r.startsWith("@/")) r = path.join(root, r.slice(2)); return orig.call(this, r, ...a); };
const lib = (n) => require(path.join(root, "lib", n));
const { runSocialAi } = lib("ai/socialRun.ts");
const { createOpenAiProvider, createSimulatedProvider } = lib("ai/providers.ts");
const { loadAiConfig } = lib("ai/config.ts");
const { runTrial, trialMarkdown } = lib("ai/trial.ts");
const { generateSocialContent } = lib("socialGenerator.ts");

const CASES = [
 {
  "name": "Ristorante di pesce a Rimini",
  "input": {
   "niche": "Ristorante di pesce a Rimini",
   "offer": "menu degustazione di mare",
   "audience": "coppie e famiglie in vacanza",
   "problem": "non sanno dove mangiare pesce fresco senza fregature",
   "desiredResult": "una cena rilassata con pesce fresco",
   "platform": "Instagram",
   "goal": "vendere",
   "tone": "diretto",
   "contentType": "reel"
  }
 },
 {
  "name": "Commercialista per freelance",
  "input": {
   "niche": "Commercialista per freelance",
   "offer": "consulenza fiscale per partite IVA",
   "audience": "freelance alla prima partita IVA",
   "problem": "non capiscono tasse e scadenze",
   "desiredResult": "avere i conti in ordine senza stress",
   "platform": "Instagram",
   "goal": "vendere",
   "tone": "diretto",
   "contentType": "reel"
  }
 },
 {
  "name": "Ceramiche artigianali",
  "input": {
   "niche": "Ceramiche artigianali",
   "offer": "tazze fatte a mano",
   "audience": "chi ama arredare con pezzi unici",
   "problem": "trova solo oggetti industriali tutti uguali",
   "desiredResult": "una casa con oggetti che hanno una storia",
   "platform": "Instagram",
   "goal": "vendere",
   "tone": "diretto",
   "contentType": "reel"
  }
 },
 {
  "name": "Personal trainer",
  "input": {
   "niche": "Personal trainer",
   "offer": "percorso di allenamento di 12 settimane",
   "audience": "donne over 40",
   "problem": "non riescono a essere costanti",
   "desiredResult": "sentirsi piu energiche",
   "platform": "Instagram",
   "goal": "vendere",
   "tone": "diretto",
   "contentType": "reel"
  }
 },
 {
  "name": "Template digitali per creator",
  "input": {
   "niche": "Template digitali per creator",
   "offer": "planner Notion per creator",
   "audience": "freelance e creator",
   "problem": "perdono ore a organizzare i contenuti",
   "desiredResult": "pianificare un mese di contenuti in una sera",
   "platform": "Instagram",
   "goal": "vendere",
   "tone": "diretto",
   "contentType": "reel"
  }
 }
];

const show = (c) => [
  "**Hook**", ...c.hooks.map((x) => `- ${x}`), "",
  "**Caption**", ...c.captions.map((x) => `- ${x.title}: ${x.text.replace(/\n+/gu, " ")}`), "",
  "**CTA**", ...c.ctas.map((x) => `- ${x}`)
].join("\n");

async function main() {
  const simulate = process.argv.includes("--simulate");
  const capMicro = Number(process.env.PD_TRIAL_CAP_MICRO || 100000); // 0,10 EUR per strumento: 5 strumenti = 0,50 EUR
  if (!Number.isInteger(capMicro) || capMicro < 1 || capMicro > 500000) throw new Error("PD_TRIAL_CAP_MICRO non valido (1..500000)");
  let config, provider;
  if (simulate) {
    config = loadAiConfig({ PD_AI_ENABLED: "true", OPENAI_API_KEY: "simulato", PD_AI_MODEL: "simulato", PD_AI_PRICE_IN_MICRO_PER_MTOK: "250000", PD_AI_PRICE_OUT_MICRO_PER_MTOK: "2000000" });
    provider = createSimulatedProvider(() => "{}");
  } else {
    if (process.env.PD_TRIAL_CONFIRM !== "yes") throw new Error("Collaudo a pagamento non confermato: imposta PD_TRIAL_CONFIRM=yes");
    if (process.env.VERCEL_ENV === "production") throw new Error("Rifiuto di girare in produzione");
    config = loadAiConfig({ ...process.env, PD_AI_ENABLED: "true" });
    provider = createOpenAiProvider(config.apiKey);
  }
  const cases = CASES.map((c) => ({
    name: c.name,
    local: () => show(generateSocialContent(c.input, { hooks: [], ctas: [], structures: [], generation: 0 })),
    render: (r) => show(r),
    run: (budget, p) => runSocialAi({ form: c.input, generation: 0, config, provider: p, budget })
  }));
  const report = await runTrial({ cases, provider, capMicro, config });
  const md = trialMarkdown("social", config, report);
  const out = process.env.PD_TRIAL_OUT || path.join(root, "trial-output", `social${simulate ? "-simulato" : ""}.md`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, md);
  console.log(`Collaudo social: ${report.providerCalls} chiamate, speso ${(report.spentMicro / 1e6).toFixed(4)} EUR su tetto ${(report.capMicro / 1e6).toFixed(2)} EUR, bloccate dal tetto: ${report.stoppedByCap}. Rapporto: ${out}`);
}
main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
