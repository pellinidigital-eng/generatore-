// Motore locale di generazione contenuti Social PRO: nessuna chiamata a servizi esterni.
// Estratto da components/social-content-generator.tsx senza modifiche al comportamento.

export type Platform = "Instagram" | "TikTok" | "Facebook" | "YouTube Shorts" | "LinkedIn";
export type Goal = "vendere" | "ottenere contatti" | "aumentare engagement" | "educare" | "creare fiducia";
export type Tone = "diretto" | "educativo" | "persuasivo" | "amichevole" | "professionale" | "motivazionale";
export type ContentType = "reel" | "carosello" | "post" | "storia" | "video breve";
export type NicheCategory = "wellness" | "beauty" | "localFood" | "realEstate" | "knowledge" | "neutral";

export type GeneratorForm = {
  niche: string;
  offer: string;
  audience: string;
  problem: string;
  desiredResult: string;
  platform: Platform;
  goal: Goal;
  tone: Tone;
  contentType: ContentType;
};

export type GeneratedContent = {
  hooks: string[];
  captions: { title: string; text: string }[];
  ctas: string[];
  reel: {
    duration: string;
    scenes: { time: string; scene: string; screenText: string; voiceover: string; visual: string }[];
  };
  carousel: { slide: number; role: string; title: string; text: string; visual: string }[];
  ideas: string[];
  angles: { title: string; description: string }[];
  mistakes: string[];
};

export type SessionMemory = {
  hooks: string[];
  ctas: string[];
  structures: string[];
  generation: number;
};

export type StrategicInput = {
  niche: string;
  naturalNiche: string;
  offer: string;
  naturalOffer: string;
  audience: string;
  naturalAudience: string;
  problem: string;
  naturalProblem: string;
  result: string;
  naturalResult: string;
  category: NicheCategory;
  platform: Platform;
  goal: Goal;
  tone: Tone;
  contentType: ContentType;
  opener: string;
};

export function updateSessionMemory(memory: SessionMemory, content: GeneratedContent): SessionMemory {
  return {
    hooks: [...memory.hooks, ...content.hooks].slice(-80),
    ctas: [...memory.ctas, ...content.ctas].slice(-80),
    structures: [...memory.structures, ...content.captions.map((caption) => caption.title)].slice(-50),
    generation: memory.generation + 1
  };
}

export function buildCopyText(content: GeneratedContent) {
  const hooks = content.hooks.map((hook, index) => `${index + 1}. ${hook}`).join("\n");
  const captions = content.captions.map((caption, index) => `Caption ${index + 1}: ${caption.title}\n${caption.text}`).join("\n\n");
  const ctas = content.ctas.map((cta, index) => `${index + 1}. ${cta}`).join("\n");
  const reel = `Durata consigliata: ${content.reel.duration}\n\n${content.reel.scenes.map((scene) => `${scene.time}\nScena: ${scene.scene}\nTesto a schermo: ${scene.screenText}\nVoce narrante: ${scene.voiceover}\nVisual: ${scene.visual}`).join("\n\n")}`;
  const carousel = content.carousel.map((slide) => `Slide ${slide.slide} - ${slide.role}\nTitolo: ${slide.title}\nTesto: ${slide.text}\nVisual: ${slide.visual}`).join("\n\n");
  const ideas = content.ideas.map((idea, index) => `${index + 1}. ${idea}`).join("\n");
  const angles = content.angles.map((angle, index) => `${index + 1}. ${angle.title}\n${angle.description}`).join("\n\n");
  const mistakes = content.mistakes.map((mistake, index) => `${index + 1}. ${mistake}`).join("\n");
  const intro = [
    "Generatore Contenuti Social PRO",
    "Output operativo da personalizzare in base al brand, al pubblico e al canale.",
    "Nota: usa questi contenuti come traccia strategica. I risultati dipendono da costanza, qualità della pubblicazione e mercato."
  ].join("\n");
  const all = [intro, hooks, captions, ctas, reel, carousel, ideas, angles, mistakes].join("\n\n---\n\n");

  return { all, hooks, captions, ctas, reel, carousel, ideas, angles, mistakes };
}
