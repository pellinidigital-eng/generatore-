type CopyBrief = {
  niche: string;
  offer: string;
  audience: string;
  problem: string;
  result: string;
  platform: string;
  goal: string;
  tone: string;
};

const sectorDetails = [
  { pattern: /\b(ristor\w*|trattori\w*|pizzeri\w*|chef|agriturism\w*)\b/, first: "che cosa prevede il menù", second: "come verificare orari e disponibilità del tavolo" },
  { pattern: /\b(ceramic\w*|artigian\w*|falegnam\w*|sarti\w*|fatt[oaie] a mano)\b/, first: "quali materiali e finiture puoi confrontare", second: "come verificare le misure e la cura del pezzo" },
  { pattern: /\b(ecommerce|e-commerce|shop online|negozio online|vendita online)\b/, first: "che cosa trovi nella confezione", second: "come controllare le dimensioni prima dell’ordine" },
  { pattern: /\b(consulen\w*|commercialist\w*|avvocat\w*|freelance|coach|studio professionale)\b/, first: "quali informazioni servono prima del colloquio", second: "come preparare la prima domanda sulla consulenza" },
  { pattern: /\b(ripar\w*|officin\w*|idraulic\w*|elettricist\w*|parrucchier\w*|estetist\w*|centro estetico)\b/, first: "quale controllo precede l’intervento", second: "come descrivere il problema prima dell’appuntamento" }
];

const toneOpeners: Record<string, string> = {
  diretto: "Che cosa vuoi sapere prima di scegliere?",
  educativo: "Partiamo da una verifica che puoi fare subito.",
  persuasivo: "Una scelta pesa meno quando sai che cosa stai confrontando.",
  amichevole: "Se sei ancora indeciso, partiamo dal dubbio che conta di più.",
  professionale: "Prima di valutare la proposta, chiarisci quali informazioni ti servono.",
  motivazionale: "Ti basta una domanda precisa per fare il primo passo."
};

const compact = (value: string) => value.trim().replace(/\s+/gu, " ").replace(/[.!?…]+$/u, "");

function detailsFor(niche: string, offer: string) {
  for (const field of [niche, offer]) {
    const key = field.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
    const sector = sectorDetails.find(({ pattern }) => pattern.test(key));
    if (sector) return sector;
  }
  return { first: "che cosa include la proposta", second: "quali informazioni servono per valutare la scelta" };
}

function callsToAction(goal: string, platform: string, offer: string, first: string, second: string) {
  const channels: Record<string, string> = {
    Instagram: "Scrivimi in DM",
    TikTok: "Chiedimi nei commenti",
    Facebook: "Mandami un messaggio",
    "YouTube Shorts": "Chiedimi nei commenti",
    LinkedIn: "Scrivimi in privato"
  };
  const write = channels[platform] ?? "Scrivimi";

  switch (goal) {
    case "vendere":
      return [
        `${write} per sapere ${first}.`,
        `Chiedi se «${offer}» è disponibile nel periodo che ti interessa.`,
        `Prima di scegliere, chiedimi ${second}.`,
        `Indicami quale opzione di «${offer}» vuoi confrontare.`,
        `${write} per verificare se «${offer}» risponde alla tua esigenza.`
      ];
    case "ottenere contatti":
      return [
        `${write} con il tuo dubbio su «${offer}».`,
        `Dimmi che cosa hai già provato e che cosa ti serve per valutare «${offer}».`,
        `Chiedimi ${second}.`,
        `Raccontami in una frase che cosa ti manca per decidere su «${offer}».`,
        `Se hai una domanda su ${first}, chiedimelo.`
      ];
    case "aumentare engagement":
      return [
        `Che cosa controlleresti per prima cosa in «${offer}»? Dimmelo nei commenti.`,
        `Qual è il dubbio che senti più spesso su «${offer}»? Raccontalo qui sotto.`,
        `Scrivi nei commenti se ti interessa capire ${first}.`,
        `Indica qui sotto il dettaglio di «${offer}» che vorresti approfondire.`,
        `Commenta con la domanda che faresti per capire ${second}.`
      ];
    case "creare fiducia":
      return [
        `Quale informazione ti aiuterebbe a capire ${first}? Chiedimelo.`,
        `Dimmi che cosa vorresti chiarire prima di scegliere «${offer}».`,
        `Se hai dubbi su ${second}, chiedimelo nei commenti.`,
        `Quale passaggio di «${offer}» vuoi comprendere meglio? Fammi la tua domanda.`,
        `Prima di decidere, chiedimi quale dettaglio di «${offer}» puoi verificare.`
      ];
    default:
      return [
        `Salva questo controllo per quando vorrai capire ${first}.`,
        `Annota una domanda da usare quando confronterai «${offer}» con un’altra opzione.`,
        `Riprendi questo esempio per ricordarti ${second}.`,
        `Condividi questo controllo con chi sta valutando «${offer}».`,
        `Prova questo confronto la prossima volta che valuti «${offer}».`
      ];
  }
}

export function buildSocialCopy(brief: CopyBrief) {
  const offer = compact(brief.offer);
  const audience = compact(brief.audience);
  const problem = compact(brief.problem);
  const result = compact(brief.result);
  const { first, second } = detailsFor(brief.niche, brief.offer);
  const ctas = callsToAction(brief.goal, brief.platform, offer, first, second);
  const captions = [
    {
      title: "Parti da una situazione reale",
      text: `${toneOpeners[brief.tone] ?? toneOpeners.diretto}\n\nPer chi si riconosce in «${audience}», «${problem}» può rendere difficile scegliere. Se stai valutando «${offer}», parti da ${first}. È un modo concreto per capire se la proposta ti aiuta a «${result}».`
    },
    {
      title: "Controllo prima della scelta",
      text: `Stai valutando «${offer}»? Prima di decidere, verifica ${first} e ${second}. Se il dubbio è «${problem}», usa le risposte per capire quali opzioni ti avvicinano davvero a «${result}».`
    },
    {
      title: "Due domande da fare",
      text: `Ti interessa «${offer}» e vuoi chiarire il dubbio «${problem}»? Parti da due domande. La prima riguarda ${first}. La seconda riguarda ${second}. Confronta le risposte con quello che vuoi ottenere: «${result}».`
    },
    {
      title: "A chi può servire",
      text: `Una domanda utile per chi si riconosce in «${audience}»: che cosa devo sapere prima di valutare «${offer}»? Parti da ${second}. Ti aiuterà a capire se la proposta è adatta al tuo obiettivo, «${result}».`
    },
    {
      title: "Da un dubbio a una decisione",
      text: `Quando il dubbio è «${problem}», una risposta utile inizia da un dettaglio verificabile. Per «${offer}», il primo è ${first}. Chiarito quello, valuta se resta un ostacolo a «${result}».`
    }
  ].map(({ title, text }, index) => ({ title, text: `${text}\n\n${ctas[index]}` }));

  return { captions, ctas };
}
