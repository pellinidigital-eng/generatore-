type ReelBrief = {
  niche: string;
  offer: string;
  audience: string;
  problem: string;
  result: string;
  platform: string;
  goal: string;
};

type ReelExample = {
  match: RegExp;
  hook: string;
  scene: string;
  proof: string;
  line: string;
  action: string;
};

const examples: ReelExample[] = [
  {
    match: /\b(ristor\w*|trattori\w*|pizzeri\w*|gastronomi\w*|agriturism\w*|chef)\b/,
    hook: "Che cosa arriva a tavola?",
    scene: "Riprendi il piatto mentre viene servito, prima a figura intera e poi da vicino.",
    proof: "Inquadra una preparazione reale o una voce del menu e spiega che cosa può chiedere il cliente prima di prenotare.",
    line: "Guarda il piatto da vicino. Qui si vede come viene servito.",
    action: "Scrivimi per informazioni sul menu o sulla disponibilità dei tavoli."
  },
  {
    match: /\b(ceramic\w*|artigian\w*|falegnam\w*|sarti\w*|fatto a mano|fatti a mano)\b/,
    hook: "Guarda come prende forma",
    scene: "Filma lo stesso pezzo sul banco prima e dopo una singola lavorazione.",
    proof: "Mostra una finitura in luce naturale e spiega che cosa cambia al tatto, nell'uso o nella manutenzione.",
    line: "Guarda la finitura alla luce. È il dettaglio che puoi confrontare tra un pezzo e l’altro.",
    action: "Scrivimi per verificare le opzioni disponibili per il tuo pezzo."
  },
  {
    match: /\b(ecommerce|e-commerce|shop online|negozio online|vendita online)\b/,
    hook: "Che cosa ricevi nell'ordine?",
    scene: "Apri una confezione reale in un'unica ripresa e mostra tutto ciò che contiene.",
    proof: "Confronta due varianti disponibili oppure mostra le dimensioni accanto a un oggetto noto.",
    line: "Ecco che cosa trovi nella confezione. Guarda le misure prima di scegliere.",
    action: "Scrivimi per verificare la variante più adatta a ciò che cerchi."
  },
  {
    match: /\b(consulen\w*|commercialist\w*|avvocat\w*|freelance|coach|studio professionale)\b/,
    hook: "Da dove si parte in questo caso?",
    scene: "Mostra un esempio ricostruito, con dati fittizi, e il punto in cui scatta il dubbio.",
    proof: "Evidenzia le due informazioni che useresti per prendere la prima decisione, senza mostrare dati di clienti.",
    line: "La prima decisione parte da queste due informazioni. Vediamo insieme perché contano.",
    action: "Scrivimi con il dubbio iniziale e vediamo quali informazioni servono."
  },
  {
    match: /\b(ripar\w*|officin\w*|idraulic\w*|elettricist\w*|parrucchier\w*|estetist\w*|centro estetico)\b/,
    hook: "Che cosa controlliamo per prima cosa?",
    scene: "Mostra il banco o la postazione e riprendi un controllo iniziale che fai davvero.",
    proof: "Indica come riconosci il problema e quali informazioni chiedi prima di fissare un intervento.",
    line: "Questo è il primo controllo che facciamo per capire che cosa serve.",
    action: "Scrivimi indicando il problema e quando ti serve un appuntamento."
  }
];

function exampleFor(brief: ReelBrief) {
  const normalize = (value: string) => value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

  return [brief.niche, brief.offer]
    .map(normalize)
    .map((text) => examples.find(({ match }) => match.test(text)))
    .find(Boolean);
}

function closingLine(goal: string, example?: ReelExample) {
  switch (goal) {
    case "vendere":
      return example?.action ?? "Scrivimi per verificare disponibilità e opzioni prima di scegliere.";
    case "ottenere contatti":
      return "Scrivimi indicandomi il tuo caso, così ti dico quali informazioni servono.";
    case "aumentare engagement":
      return "Quale passaggio vuoi vedere più da vicino? Scrivilo nei commenti.";
    case "creare fiducia":
      return "Se hai un dubbio su come funziona, chiedimelo nei commenti.";
    default:
      return "Salva il video per ritrovare questo controllo quando ti serve.";
  }
}

export function buildReelScript(brief: ReelBrief) {
  const example = exampleFor(brief);
  const closing = closingLine(brief.goal, example);
  const isLinkedIn = brief.platform === "LinkedIn";
  const times = isLinkedIn ? ["0–5 s", "5–15 s", "15–30 s", "30–40 s"] : ["0–4 s", "4–10 s", "10–20 s", "20–28 s"];

  return {
    duration: isLinkedIn ? "40 secondi" : "28 secondi",
    scenes: [
      {
        time: times[0],
        scene: "Apri sul problema del brief",
        screenText: example?.hook ?? "Da dove nasce il problema?",
        voiceover: example?.hook ?? `Ti è familiare questa situazione? «${brief.problem}».`,
        visual: `${example?.scene ?? "Apri sul passaggio in cui si vede il problema descritto."} Scegli un esempio riconoscibile per questo pubblico: ${brief.audience}.`
      },
      {
        time: times[1],
        scene: "Inquadra l'offerta",
        screenText: brief.offer,
        voiceover: `Ti faccio vedere come valutare questa proposta: ${brief.offer}.`,
        visual: `Inquadra il prodotto o il passaggio del servizio collegato al dubbio: ${brief.problem}.`
      },
      {
        time: times[2],
        scene: "Inquadra una prova",
        screenText: "Che cosa guardare da vicino",
        voiceover: example?.line ?? `Se vuoi «${brief.result}», il dettaglio da controllare è qui.`,
        visual: `${example?.proof ?? "Mostra due passaggi dello stesso esempio e spiega quale riduce il problema."} Collega la prova all’obiettivo: ${brief.result}.`
      },
      {
        time: times[3],
        scene: "Chiedi una sola azione",
        screenText: brief.goal === "vendere" || brief.goal === "ottenere contatti" ? "Chiedi informazioni" : "Un passo dopo il video",
        voiceover: closing,
        visual: `Tieni l'invito finale leggibile su ${brief.platform} e lascia a schermo il testo mentre lo pronunci.`
      }
    ]
  };
}
