import { checkTexts, isObj, str, strList } from "./validate.ts";
import type { GeneratedContent, GeneratorForm } from "../socialEngine.ts";

export const SOCIAL_AI_SYSTEM = `Sei un copywriter italiano senior di social media. Ricevi il brief di un'attivita e una BOZZA costruita da un motore di strategia: la bozza contiene l'impostazione corretta ma frasi ancora meccaniche.
Riscrivi la bozza in italiano naturale, parlato, professionale e specifico per questa attivita.
Regole inderogabili:
- Usa solo fatti presenti nel brief. Non inventare prodotti, caratteristiche, prezzi, numeri, percentuali, testimonianze, recensioni, premi o risultati garantiti.
- Non incollare i campi del brief come frasi: riformulali. Il nome dell'offerta compare al massimo due volte in tutto il testo.
- Ogni gancio, didascalia e invito all'azione deve avere un'apertura diversa dagli altri. Niente formule ripetute.
- Le didascalie sono pubblicabili cosi come sono: tono coerente col brief, niente istruzioni a chi scrive.
- Gli inviti all'azione sono concreti e diversi tra loro, adatti alla piattaforma e all'obiettivo.
- Rispondi SOLO con un oggetto JSON con esattamente questi campi e queste quantita, senza testo fuori dal JSON:
{"hooks":[stringhe],"captions":[{"title":stringa,"text":stringa}],"ctas":[stringhe],"reel":[{"scene":stringa,"screenText":stringa,"voiceover":stringa}],"carousel":[{"title":stringa,"text":stringa}]}`;

export function buildSocialAiPrompt(form: GeneratorForm, local: GeneratedContent) {
  const draft = {
    hooks: local.hooks,
    captions: local.captions,
    ctas: local.ctas,
    reel: local.reel.scenes.map((s) => ({ scene: s.scene, screenText: s.screenText, voiceover: s.voiceover })),
    carousel: local.carousel.map((s) => ({ title: s.title, text: s.text }))
  };
  return `BRIEF
Attivita: ${form.niche}
Offerta: ${form.offer}
Pubblico: ${form.audience}
Problema: ${form.problem}
Risultato desiderato: ${form.desiredResult}
Piattaforma: ${form.platform}; obiettivo: ${form.goal}; tono: ${form.tone}; formato: ${form.contentType}

QUANTITA RICHIESTE: ${local.hooks.length} ganci, ${local.captions.length} didascalie, ${local.ctas.length} inviti all'azione, ${local.reel.scenes.length} scene reel, ${local.carousel.length} slide.

BOZZA DA RISCRIVERE (JSON)
${JSON.stringify(draft)}`;
}

export type SocialAiCandidate = {
  hooks: string[];
  captions: { title: string; text: string }[];
  ctas: string[];
  reel: { scene: string; screenText: string; voiceover: string }[];
  carousel: { title: string; text: string }[];
};

export function makeSocialParser(local: GeneratedContent) {
  return (raw: unknown): GeneratedContent | null => {
    if (!isObj(raw)) return null;
    const hooks = strList(raw.hooks, local.hooks.length, 12, 220);
    const ctas = strList(raw.ctas, local.ctas.length, 6, 200);
    if (!hooks || !ctas) return null;
    if (!Array.isArray(raw.captions) || raw.captions.length !== local.captions.length) return null;
    if (!Array.isArray(raw.reel) || raw.reel.length !== local.reel.scenes.length) return null;
    if (!Array.isArray(raw.carousel) || raw.carousel.length !== local.carousel.length) return null;

    const captions: GeneratedContent["captions"] = [];
    for (const c of raw.captions) {
      if (!isObj(c)) return null;
      const title = str(c.title, 3, 90);
      const text = str(c.text, 60, 1200);
      if (!title || !text) return null;
      captions.push({ title, text });
    }
    const scenes: GeneratedContent["reel"]["scenes"] = [];
    for (let i = 0; i < raw.reel.length; i += 1) {
      const s = raw.reel[i];
      if (!isObj(s)) return null;
      const scene = str(s.scene, 8, 260);
      const screenText = str(s.screenText, 3, 120);
      const voiceover = str(s.voiceover, 10, 300);
      if (!scene || !screenText || !voiceover) return null;
      scenes.push({ ...local.reel.scenes[i], scene, screenText, voiceover });
    }
    const carousel: GeneratedContent["carousel"] = [];
    for (let i = 0; i < raw.carousel.length; i += 1) {
      const s = raw.carousel[i];
      if (!isObj(s)) return null;
      const title = str(s.title, 3, 90);
      const text = str(s.text, 10, 400);
      if (!title || !text) return null;
      carousel.push({ ...local.carousel[i], title, text });
    }
    return { ...local, hooks, captions, ctas, reel: { ...local.reel, scenes }, carousel };
  };
}

function textsOf(c: GeneratedContent) {
  return [...c.hooks, ...c.captions.flatMap((x) => [x.title, x.text]), ...c.ctas, ...c.reel.scenes.flatMap((s) => [s.scene, s.screenText, s.voiceover]), ...c.carousel.flatMap((s) => [s.title, s.text])];
}

export function makeSocialCheck(form: GeneratorForm) {
  const brief = Object.values(form).join(" ");
  return (candidate: GeneratedContent, local: GeneratedContent) =>
    checkTexts(textsOf(candidate), { allowedSource: `${brief} ${textsOf(local).join(" ")}`, offer: form.offer, maxOfferMentions: 4 });
}

/** Ganci, didascalie, CTA, reel e carosello vengono dall'AI; idee, angoli ed errori restano dal motore locale. */
export function mergeSocial(local: GeneratedContent, candidate: GeneratedContent): GeneratedContent {
  return { ...local, hooks: candidate.hooks, captions: candidate.captions, ctas: candidate.ctas, reel: candidate.reel, carousel: candidate.carousel };
}
