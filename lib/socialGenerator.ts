import { detectSocialPlaybook, type Pillar, type SocialPlaybook } from "./socialPlaybooks.ts";
import type { GeneratedContent, GeneratorForm, Goal, Platform, SessionMemory } from "./socialEngine.ts";

// Generatore locale di Social PRO: nessuna chiamata esterna. I contenuti nascono dai pilastri del settore
// riconosciuto e dai dati inseriti dal cliente. Nessun numero, risultato o recensione viene inventato.

type Brief = { niche: string; offer: string; audience: string; problem: string; result: string };

const clean = (value: string) => value.trim().replace(/\s+/g, " ").replace(/[.!?;:,]+$/u, "");
const lowerFirst = (value: string) => (value ? value.charAt(0).toLocaleLowerCase("it-IT") + value.slice(1) : value);
const upperFirst = (value: string) => (value ? value.charAt(0).toLocaleUpperCase("it-IT") + value.slice(1) : value);

function toBrief(form: GeneratorForm): Brief {
  return {
    niche: clean(form.niche) || "la tua attività",
    offer: clean(form.offer) || "la tua proposta",
    audience: lowerFirst(clean(form.audience) || "chi ti segue"),
    problem: lowerFirst(clean(form.problem) || "non sa da dove iniziare"),
    result: lowerFirst(clean(form.desiredResult) || "un risultato più chiaro")
  };
}

function fill(template: string, brief: Brief) {
  const map: Record<string, string> = { niche: brief.niche, offer: brief.offer, audience: brief.audience, problem: brief.problem, result: brief.result };
  const filled = template.replace(/\{(\w+)\}/g, (_, key: string) => map[key] ?? "");
  // "Oggi in menu: menu degustazione" -> "Oggi in menu: degustazione": niente parola ripetuta tra modello e brief.
  return upperFirst(filled.replace(/(\p{L}{3,})(:?)\s+\1\s+/giu, "$1$2 "));
}

function rotate<T>(items: T[], by: number) {
  if (items.length === 0) return items;
  const shift = ((by % items.length) + items.length) % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

const hookLimit: Record<Platform, number> = { Instagram: 125, TikTok: 90, Facebook: 140, "YouTube Shorts": 90, LinkedIn: 150 };

function fitHook(hook: string, platform: Platform) {
  if (hook.length <= hookLimit[platform]) return hook;
  const firstSentence = hook.split(/(?<=[.?!])\s/u)[0];
  return firstSentence.length <= hookLimit[platform] ? firstSentence : `${hook.slice(0, hookLimit[platform] - 1).trimEnd()}…`;
}

const toneClose: Record<GeneratorForm["tone"], string> = {
  diretto: "",
  educativo: "Salvalo per riguardarlo con calma.",
  persuasivo: "Scegli con tutte le informazioni davanti.",
  amichevole: "Ti aspettiamo.",
  professionale: "Siamo a disposizione per ogni chiarimento.",
  motivazionale: "Il primo passo è quello che conta."
};

const platformAsk: Record<Platform, string> = {
  Instagram: "Salva e condividi con chi ne ha bisogno.",
  TikTok: "Seguimi per i prossimi video.",
  Facebook: "Condividilo con chi sta cercando qualcosa di simile.",
  "YouTube Shorts": "Iscriviti per non perdere i prossimi.",
  LinkedIn: "Commenta con la tua esperienza."
};

const linkPlace: Record<Platform, string> = {
  Instagram: "il link è in bio",
  TikTok: "il link è in bio",
  Facebook: "il link è nei commenti",
  "YouTube Shorts": "il link è nella descrizione",
  LinkedIn: "il link è nel primo commento"
};

const reelDuration: Record<Platform, string> = {
  Instagram: "circa 30 secondi",
  TikTok: "circa 30 secondi",
  Facebook: "circa 30 secondi",
  "YouTube Shorts": "circa 30 secondi",
  LinkedIn: "circa 30 secondi"
};

function actionFor(playbook: SocialPlaybook, goal: Goal, brief: Brief) {
  const map: Record<Goal, string> = {
    vendere: playbook.actions.vendere,
    "ottenere contatti": playbook.actions.contatti,
    "aumentare engagement": playbook.actions.engagement,
    educare: playbook.actions.educare,
    "creare fiducia": playbook.actions.fiducia
  };
  return fill(map[goal], brief);
}

function buildHooks(playbook: SocialPlaybook, pillars: Pillar[], brief: Brief, form: GeneratorForm, memory?: SessionMemory) {
  const fromPillars = pillars.map((pillar) => fill(pillar.hook, brief));
  const grounded = [
    `Per ${brief.audience}: «${brief.problem}». Se ti riconosci, resta fino alla fine.`,
    `Il risultato che molti cercano: «${brief.result}». Da dove si parte con ${brief.offer}?`,
    `Cosa ti serve sapere su ${brief.offer} prima di scegliere.`,
    `${upperFirst(brief.niche)}: cosa facciamo, per chi e come si inizia.`,
    `Se ${brief.audience}, questo contenuto è per te.`,
    `Da dove iniziare per arrivare a «${brief.result}»?`,
    `Un errore comune quando «${brief.problem}» — e come evitarlo.`,
    `${upperFirst(brief.offer)}: le domande che ci fanno più spesso.`
  ];
  const all = [...fromPillars, ...grounded].map((hook) => fitHook(hook, form.platform));
  const unique = all.filter((hook, index) => all.indexOf(hook) === index);
  const used = new Set(memory?.hooks ?? []);
  const fresh = unique.filter((hook) => !used.has(hook));
  const stale = unique.filter((hook) => used.has(hook));
  return [...fresh, ...stale].slice(0, 10);
}

function buildCaptions(playbook: SocialPlaybook, pillars: Pillar[], brief: Brief, form: GeneratorForm, action: string) {
  // Testo pronto da pubblicare: nessuna istruzione per chi scrive, solo ciò che il cliente può dire al pubblico.
  return pillars.slice(0, 3).map((pillar, index) => {
    const opener = playbook.captionOpeners[index % playbook.captionOpeners.length];
    const lines = [
      opener,
      `${upperFirst(pillar.title)}: ${brief.offer}, pensato per ${brief.audience}.`,
      `Se ti riconosci in «${brief.problem}», parti da qui. L'obiettivo: «${brief.result}».`,
      `${action}. ${platformAsk[form.platform]}`,
      toneClose[form.tone]
    ].filter(Boolean);
    return { title: pillar.title, text: lines.join("\n\n") };
  });
}

function buildCtas(brief: Brief, form: GeneratorForm, action: string) {
  return [
    `${action}.`,
    `${action}: ${linkPlace[form.platform]}.`,
    platformAsk[form.platform],
    `Hai un dubbio su ${brief.offer}? Scrivici un messaggio.`,
    `Se ${brief.offer} fa per te, ora sai come iniziare: ${action.charAt(0).toLocaleLowerCase("it-IT")}${action.slice(1)}.`
  ];
}

function buildReel(pillars: Pillar[], brief: Brief, form: GeneratorForm, action: string, hook: string): GeneratedContent["reel"] {
  const [first, second, third] = pillars;
  return {
    duration: reelDuration[form.platform],
    scenes: [
      { time: "0–3 s", scene: `Apertura: ${fill(first.shot, brief)}`, screenText: hook, voiceover: hook, visual: fill(first.shot, brief) },
      { time: "3–8 s", scene: `Chi guarda si riconosce: ${brief.audience} alle prese con il problema`, screenText: `«${upperFirst(brief.problem)}»`, voiceover: `Per ${brief.audience}: «${brief.problem}».`, visual: "Una situazione reale, ripresa senza messa in scena eccessiva" },
      { time: "8–18 s", scene: `Dimostrazione: ${fill(second.shot, brief)}`, screenText: second.title, voiceover: fill(second.idea, brief), visual: fill(second.shot, brief) },
      { time: "18–24 s", scene: `Prova reale: ${fill(third.shot, brief)}`, screenText: third.title, voiceover: fill(third.idea, brief), visual: fill(third.shot, brief) },
      { time: "24–30 s", scene: "Chiusura con invito all'azione", screenText: action, voiceover: `${action}. ${platformAsk[form.platform]}`, visual: `Testo grande e leggibile, ${brief.niche} riconoscibile nell'inquadratura` }
    ]
  };
}

function buildCarousel(pillars: Pillar[], brief: Brief, action: string): GeneratedContent["carousel"] {
  const [a, b, c] = pillars;
  return [
    { slide: 1, role: "Copertina", title: fill(a.hook, brief), text: `Per ${brief.audience}.`, visual: "Titolo grande su sfondo semplice, foto reale di " + brief.niche },
    { slide: 2, role: "Il problema", title: `«${upperFirst(brief.problem)}»`, text: "Riconoscere la situazione è il primo passo.", visual: "Una scena reale legata al problema" },
    { slide: 3, role: "Perché succede", title: "Il punto in cui ci si blocca", text: fill(b.idea, brief), visual: fill(b.shot, brief) },
    { slide: 4, role: "Cosa cambia", title: upperFirst(brief.offer), text: `Cosa offriamo: ${brief.offer}. Obiettivo: «${brief.result}».`, visual: "Foto o schermata reale della proposta" },
    { slide: 5, role: "Come funziona", title: c.title, text: fill(c.idea, brief), visual: fill(c.shot, brief) },
    { slide: 6, role: "Cosa mostrare", title: "Prove reali, non promesse", text: "Mostra materiale originale e condizioni chiare; niente risultati garantiti.", visual: "Dettaglio autentico, ben illuminato" },
    { slide: 7, role: "Invito all'azione", title: action, text: `${action}. ${platformAsk.Instagram}`, visual: "Testo grande e riferimento a come agire" }
  ];
}

export function generateSocialContent(form: GeneratorForm, memory?: SessionMemory): GeneratedContent {
  const brief = toBrief(form);
  const playbook = detectSocialPlaybook(form.niche, form.offer, form.audience, form.problem, form.desiredResult);
  const generation = memory?.generation ?? 0;
  const pillars = rotate(playbook.pillars, generation);
  const action = actionFor(playbook, form.goal, brief);
  const hooks = buildHooks(playbook, pillars, brief, form, memory);

  return {
    hooks,
    captions: buildCaptions(playbook, pillars, brief, form, action),
    ctas: buildCtas(brief, form, action),
    reel: buildReel(pillars, brief, form, action, hooks[0]),
    carousel: buildCarousel(pillars, brief, action).map((slide) => (slide.slide === 7 ? { ...slide, text: `${action}. ${platformAsk[form.platform]}` } : slide)),
    ideas: [
      ...pillars.map((pillar) => `${pillar.title}: ${fill(pillar.idea, brief)}`),
      `Serie di tre contenuti su ${brief.niche}: un pilastro a settimana, sempre con materiale reale.`,
      `Rispondi a un commento o a un messaggio reale su ${brief.offer}.`,
      `Sondaggio nelle storie: quale parte di ${brief.offer} interessa di più a ${brief.audience}?`
    ],
    angles: pillars.map((pillar) => ({ title: pillar.title, description: `Per ${brief.audience}: ${fill(pillar.idea, brief)} Mostra: ${fill(pillar.shot, brief)}.` })),
    mistakes: playbook.mistakes
  };
}

export function detectedSector(form: GeneratorForm) {
  const playbook = detectSocialPlaybook(form.niche, form.offer, form.audience, form.problem, form.desiredResult);
  return { id: playbook.id, label: playbook.label, detected: playbook.id !== "generico" };
}
