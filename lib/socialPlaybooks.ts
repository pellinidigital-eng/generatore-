// Playbook di settore per Social PRO. Ogni settore descrive di cosa parlare (pilastri), come aprire,
// cosa riprendere e quale azione chiedere. Tutto usa solo i dati inseriti dal cliente: nessun numero,
// recensione, risultato o promessa inventati.

export type Pillar = {
  title: string; // tema del contenuto
  shot: string; // cosa riprendere o mostrare, con materiale reale
  hook: string; // apertura con token
  idea: string; // idea di contenuto con token
};

export type SocialPlaybook = {
  id: string;
  label: string;
  match: RegExp;
  pillars: Pillar[];
  captionOpeners: string[];
  mistakes: string[];
  actions: { vendere: string; contatti: string; engagement: string; educare: string; fiducia: string };
};

// Token: {niche} {offer} {audience} {problem} {result}
export const socialPlaybooks: SocialPlaybook[] = [
  {
    id: "ristorazione",
    label: "Ristorazione e food",
    match: /ristorant|bistrot|trattoria|pizzeria|osteria|\bbar\b|pasticcer|gastronom|catering|aperitiv|menu|menù|food|panific|gelater|cucina/i,
    pillars: [
      { title: "Il piatto del giorno", shot: "il piatto ripreso dall'alto, poi un dettaglio ravvicinato", hook: "Cosa si mangia oggi da {niche}: {offer}.", idea: "Presenta un piatto reale del menu con ingredienti e momento ideale per ordinarlo." },
      { title: "Dietro le quinte", shot: "la preparazione in cucina, mani e ingredienti, audio ambientale", hook: "Cosa succede in cucina prima che {offer} arrivi al tavolo.", idea: "Mostra una fase di preparazione senza tagli, con una frase che spiega il metodo." },
      { title: "L'occasione", shot: "il tavolo apparecchiato e le persone a loro agio (con il loro consenso)", hook: "{audience}: dove ritrovarsi quando {problem}?", idea: "Racconta per quale occasione è adatto il locale (cena tra amici, pranzo di lavoro, festa)." },
      { title: "Prenotare è semplice", shot: "lo schermo del telefono con il percorso reale di prenotazione", hook: "Come prenotare da {niche} in pochi passaggi.", idea: "Video passo-passo del modo reale di prenotare, con orari e contatti." },
      { title: "Ingredienti e metodo", shot: "materie prime e fornitori reali, etichette visibili", hook: "Da dove arriva quello che trovi in {offer}.", idea: "Racconta una materia prima e perché la usi, solo se verificabile." }
    ],
    captionOpeners: ["Ogni piatto ha un momento giusto.", "Un buon posto si capisce da come ti fa sentire a tavola.", "Prima di scegliere dove andare, guarda cosa c'è dietro."],
    mistakes: ["Postare solo foto di piatti senza dire come prenotare.", "Usare foto di repertorio che non corrispondono al menu reale.", "Promettere 'il migliore della città' senza una fonte pubblica.", "Non indicare orari e giorni di apertura aggiornati."],
    actions: { vendere: "Prenota il tuo tavolo", contatti: "Scrivici per prenotare o chiedere informazioni", engagement: "Raccontaci nei commenti il tuo piatto preferito", educare: "Salva questo post per la prossima uscita", fiducia: "Vieni a vedere come lavoriamo" }
  },
  {
    id: "beauty",
    label: "Beauty, estetica e benessere",
    match: /estetic|parrucch|hair|salone|barber|nail|unghie|massagg|\bspa\b|beauty|trucco|makeup|tatuagg|centro benessere|skincare/i,
    pillars: [
      { title: "Il trattamento spiegato", shot: "le mani e gli strumenti durante il trattamento, senza mostrare volti non autorizzati", hook: "Come funziona {offer}, passo per passo.", idea: "Spiega durata, fasi e cosa viene valutato prima del trattamento." },
      { title: "La prima visita", shot: "accoglienza, colloquio e consulenza iniziale", hook: "{audience}: cosa succede alla prima visita da {niche}.", idea: "Racconta come si svolge il primo incontro e quali domande si fanno." },
      { title: "Il problema quotidiano", shot: "una scena realistica legata al fastidio, senza esagerazioni", hook: "{problem}? Capita più spesso di quanto si pensi.", idea: "Parla del fastidio con empatia e indica quando conviene chiedere un parere al professionista." },
      { title: "Igiene e professionalità", shot: "ambiente e strumenti sanificati, qualifiche reali esposte", hook: "Cosa controlliamo prima di ogni appuntamento da {niche}.", idea: "Mostra le pratiche reali di igiene e le qualifiche possedute." },
      { title: "Domande frequenti", shot: "il professionista che risponde a camera", hook: "La domanda che ci fanno di più su {offer}.", idea: "Rispondi a una domanda reale ricevuta dai clienti." }
    ],
    captionOpeners: ["Prendersi cura di sé parte da un'informazione chiara.", "Ogni persona è diversa: per questo si parte da un colloquio.", "Prima del trattamento, si ascolta."],
    mistakes: ["Mostrare risultati 'prima e dopo' senza consenso e senza dire che variano.", "Usare frasi che fanno sentire in difetto chi guarda.", "Promettere risultati garantiti o tempi precisi.", "Non spiegare come prenotare."],
    actions: { vendere: "Prenota il tuo appuntamento", contatti: "Scrivici per una consulenza iniziale", engagement: "Dicci nei commenti quale domanda vorresti chiarire", educare: "Salva per ricordarti i passaggi", fiducia: "Vieni a conoscerci prima di decidere" }
  },
  {
    id: "fitness",
    label: "Fitness e palestre",
    match: /palestr|fitness|personal trainer|allenament|crossfit|yoga|pilates|danza|sport|nuoto|\bgym\b/i,
    pillars: [
      { title: "La prima lezione", shot: "una lezione reale, dall'ingresso al saluto finale", hook: "Com'è la prima lezione di {offer}.", idea: "Racconta cosa aspettarsi al primo ingresso, per chi parte dal livello base." },
      { title: "Esecuzione corretta", shot: "l'istruttore che mostra un esercizio e corregge l'errore più comune", hook: "L'errore più comune in {offer} (e come evitarlo).", idea: "Un esercizio, un errore, una correzione, ripresa in tempo reale." },
      { title: "Perché si molla", shot: "una giornata tipo di {audience}", hook: "{audience}: {problem}? Succede a molti.", idea: "Parla dell'ostacolo principale con empatia e di come lo affronta il percorso." },
      { title: "Il gruppo", shot: "persone che si allenano insieme, con consenso", hook: "Allenarsi con altri cambia il modo di restare costanti.", idea: "Mostra l'ambiente e il clima del gruppo senza esporre chi non vuole." },
      { title: "Orari e iscrizione", shot: "calendario reale dei corsi sullo schermo", hook: "Orari e come iniziare con {niche}.", idea: "Elenca orari reali e il percorso per provare o iscriversi." }
    ],
    captionOpeners: ["Iniziare è la parte più difficile, per questo si parte piano.", "Non serve essere già in forma per cominciare.", "Un buon percorso parte dal tuo livello."],
    mistakes: ["Mostrare corpi 'ideali' che scoraggiano chi inizia.", "Promettere perdita di peso o tempi precisi.", "Usare 'prima e dopo' drastici.", "Non dire come provare."],
    actions: { vendere: "Prenota la tua prima lezione", contatti: "Scrivici per scegliere il percorso adatto", engagement: "Scrivi nei commenti da dove parti", educare: "Salva per rivederlo prima dell'allenamento", fiducia: "Vieni a vedere una lezione" }
  },
  {
    id: "immobiliare",
    label: "Immobiliare",
    match: /immobil|agenzia immobiliare|appartament|affitt|compravendit|mutuo|\bville?\b|\bcase\b|\bcasa\b/i,
    pillars: [
      { title: "Visita guidata", shot: "walkthrough stanza per stanza con planimetria a schermo", hook: "Visita guidata: {offer}.", idea: "Video dell'immobile con zona, metratura e servizi reali." },
      { title: "Il quartiere", shot: "strade, servizi e collegamenti reali della zona", hook: "Com'è vivere nella zona di {niche}.", idea: "Racconta servizi e distanze verificabili." },
      { title: "Cosa controllare", shot: "l'agente che indica documenti e punti da verificare", hook: "{audience}: cosa controllare prima di decidere.", idea: "Checklist reale: documenti, classe energetica, spese." },
      { title: "Valutare il proprio immobile", shot: "il metodo di valutazione spiegato con esempio anonimo", hook: "Come valutiamo un immobile con {niche}.", idea: "Spiega i criteri usati per stimare il valore." },
      { title: "Il percorso", shot: "le fasi dalla prima chiamata al rogito, in schema semplice", hook: "{problem}? Ecco i passaggi con {niche}.", idea: "Mostra le fasi e i tempi indicativi veri." }
    ],
    captionOpeners: ["Decidere su una casa richiede informazioni complete.", "Una buona scelta parte dai dati, non dalle promesse.", "Prima della visita, qualche domanda utile."],
    mistakes: ["Pubblicare immobili già venduti.", "Omettere prezzo, classe energetica o dati obbligatori.", "Usare foto che non rappresentano lo stato reale.", "Non indicare il nominativo dell'agente."],
    actions: { vendere: "Richiedi una visita", contatti: "Richiedi la valutazione del tuo immobile", engagement: "Dicci nei commenti cosa cerchi", educare: "Salva la checklist", fiducia: "Parliamone: primo incontro senza impegno" }
  },
  {
    id: "formazione",
    label: "Corsi e formazione",
    match: /corso|corsi|lezion|formazione|workshop|academy|masterclass|mentor|coaching|webinar|scuola|ripetizion/i,
    pillars: [
      { title: "Cosa impari davvero", shot: "l'indice dei moduli a schermo, con un output per modulo", hook: "Cosa imparerai in {offer}, modulo per modulo.", idea: "Elenca moduli e cosa saprai fare alla fine di ciascuno." },
      { title: "Anteprima di una lezione", shot: "un estratto reale di lezione", hook: "Una lezione di {offer}, senza giri di parole.", idea: "Pubblica un estratto per far provare il metodo." },
      { title: "Dove ci si blocca", shot: "una schermata o un esercizio dove l'errore è tipico", hook: "{audience}: {problem}? Ecco perché succede.", idea: "Spiega l'ostacolo principale e come il corso lo affronta." },
      { title: "Per chi è e per chi no", shot: "il docente a camera, tono diretto", hook: "{offer} fa per te? Ecco come capirlo.", idea: "Dichiara livello di ingresso e a chi non è adatto." },
      { title: "Chi insegna", shot: "il docente al lavoro, percorso reale", hook: "Chi c'è dietro {offer}.", idea: "Racconta esperienza e metodo reali del docente." }
    ],
    captionOpeners: ["Imparare bene significa sapere cosa si farà alla fine.", "Un corso utile parte da un obiettivo concreto.", "Prima di iscriverti, guarda cosa c'è dentro."],
    mistakes: ["Promettere guadagni, assunzioni o risultati garantiti.", "Non dichiarare il livello di partenza.", "Usare testimonianze senza consenso.", "Non mostrare nulla del contenuto."],
    actions: { vendere: "Scopri il programma e iscriviti", contatti: "Scrivici per capire se è adatto a te", engagement: "Scrivi nei commenti cosa vuoi imparare", educare: "Salva per ripassare", fiducia: "Guarda una lezione prima di decidere" }
  },
  {
    id: "digitale",
    label: "Prodotti digitali, software e tool",
    match: /software|\bapp\b|applicazion|saas|template|ebook|e-book|digitale|piattaforma|\btool\b|strumento|gestionale|plugin|prompt|download|bundle|\bai\b|intelligenza artificiale|creator|social media/i,
    pillars: [
      { title: "Cosa ricevi", shot: "schermate reali di {offer}, dal file o dall'interfaccia", hook: "Dentro {offer}: cosa ricevi subito dopo l'acquisto.", idea: "Mostra contenuto e formato con schermate reali." },
      { title: "Prima e dopo il metodo", shot: "registrazione schermo: lo stesso compito fatto a mano e con {offer}", hook: "{problem}? Guarda come cambia il lavoro.", idea: "Confronta i passaggi, senza cifre non misurate." },
      { title: "Un caso svolto", shot: "esempio completo dall'input al risultato, dati fittizi", hook: "Un esempio reale di {offer}, dall'inizio alla fine.", idea: "Caso d'uso completo di {audience}." },
      { title: "Per chi è", shot: "il creatore del prodotto a camera", hook: "{audience}: {offer} è per te se...", idea: "Elenca 3 situazioni in cui serve e 1 in cui non serve." },
      { title: "Domande prima di comprare", shot: "schermate di requisiti, formato, assistenza", hook: "Cosa chiedere prima di comprare {offer}.", idea: "Rispondi alle domande su formato, aggiornamenti, rimborso." }
    ],
    captionOpeners: ["Partire da una base pronta fa risparmiare scelte inutili.", "Uno strumento serve se lo capisci in pochi minuti.", "Prima di scegliere, guarda cosa c'è dentro."],
    mistakes: ["Promettere guadagni o risultati finanziari.", "Non mostrare lo strumento in uso.", "Non indicare formato e requisiti.", "Mandare alla pagina sbagliata."],
    actions: { vendere: "Scopri {offer} e provalo", contatti: "Scrivici per una dimostrazione", engagement: "Dicci nei commenti quale passaggio ti pesa di più", educare: "Salva per riprendere i passaggi", fiducia: "Guarda la demo prima di decidere" }
  },
  {
    id: "consulenza",
    label: "Consulenza e servizi professionali",
    match: /consulen|commercialista|avvocat|\bstudio\b|architett|geometra|assicura|agenzia|marketing|web agency|sito web|fotograf|videomaker|traduzion|partita iva|fiscal/i,
    pillars: [
      { title: "Il primo incontro", shot: "il professionista che spiega come si svolge il primo contatto", hook: "Come funziona il primo incontro con {niche}.", idea: "Racconta durata, cosa serve portare e cosa si ottiene." },
      { title: "L'errore più comune", shot: "schermata o documento d'esempio anonimizzato", hook: "{audience}: l'errore più comune su {problem}.", idea: "Un errore tipico, perché succede e come evitarlo." },
      { title: "Il processo", shot: "schema semplice del servizio in 3-4 fasi", hook: "Come lavoriamo: {offer} in fasi chiare.", idea: "Descrivi fasi e tempi realistici." },
      { title: "Domande frequenti", shot: "il professionista a camera", hook: "La domanda che ci fanno più spesso su {offer}.", idea: "Risposta breve e verificabile." },
      { title: "Competenza", shot: "qualifiche e iscrizioni reali", hook: "Perché ci occupiamo di {audience}.", idea: "Percorso e casi trattati, senza dati sensibili." }
    ],
    captionOpeners: ["Chiarezza prima di tutto.", "Un problema si risolve meglio quando lo si capisce.", "Il primo passo è sapere a che punto sei."],
    mistakes: ["Garantire esiti o risultati.", "Non indicare come funziona il primo contatto.", "Usare gergo che il cliente non capisce.", "Mostrare dati reali di clienti."],
    actions: { vendere: "Prenota il primo incontro", contatti: "Scrivici per un primo confronto", engagement: "Chiedici nei commenti il tuo dubbio", educare: "Salva per non dimenticare", fiducia: "Parliamone senza impegno" }
  },
  {
    id: "ecommerce",
    label: "Prodotti fisici, artigianato e moda",
    match: /negozio|boutique|abbigliament|moda|scarpe|borsa|gioiell|artigian|ceramic|sartoria|falegnam|candele|cosmetic|accessori|arredo|prodotto fisico|\bshop\b|e-?commerce|fatto a mano|tazze/i,
    pillars: [
      { title: "Come nasce", shot: "le mani e il materiale durante la lavorazione", hook: "Come nasce {offer}.", idea: "Mostra una fase di lavorazione reale con il materiale." },
      { title: "Il dettaglio", shot: "macro su finitura, materiale e misure", hook: "Il dettaglio di {offer} che si vede solo da vicino.", idea: "Zoom su finitura e misure reali." },
      { title: "Nella vita di tutti i giorni", shot: "il prodotto in uso, in ambiente reale", hook: "{audience}: {offer} in casa, davvero.", idea: "Mostra l'uso reale in diversi contesti." },
      { title: "Spedizione e resi", shot: "il confezionamento di un ordine reale", hook: "Cosa ricevi quando ordini {offer}.", idea: "Confezionamento, tempi e politica di reso reali." },
      { title: "Perché è diverso", shot: "confronto onesto tra {offer} e un prodotto industriale", hook: "{problem}? Ecco cosa cambia con {offer}.", idea: "Racconta la differenza senza denigrare altri." }
    ],
    captionOpeners: ["Ogni pezzo ha una storia, e si vede.", "La qualità si riconosce nei dettagli.", "Prima di scegliere, guarda come è fatto."],
    mistakes: ["Usare foto che non corrispondono al prodotto reale.", "Non indicare misure, materiali e resi.", "Prezzi o sconti non applicati.", "Aggettivi senza prova ('il migliore')."],
    actions: { vendere: "Scopri {offer} nel negozio", contatti: "Scrivici per ordini su misura", engagement: "Dicci nei commenti quale ti piace di più", educare: "Salva per ricordare come sceglierlo", fiducia: "Guarda come lo realizziamo" }
  },
  {
    id: "turismo",
    label: "Turismo e ospitalità",
    match: /hotel|b&b|bed and breakfast|agriturism|affittacamere|struttura ricettiva|vacanz|viaggi|escursion|\btour\b|campeggio|resort|guida turistica/i,
    pillars: [
      { title: "Una giornata da noi", shot: "colazione, spazi e attività reali in ordine cronologico", hook: "Una giornata da {niche}.", idea: "Racconta una giornata tipo con orari e attività reali." },
      { title: "La camera e la vista", shot: "video continuo dall'ingresso alla camera, senza grandangoli esasperati", hook: "Com'è davvero {offer}.", idea: "Tour senza tagli di camere e spazi." },
      { title: "Cosa fare nei dintorni", shot: "luoghi reali con distanze verificate", hook: "{audience}: cosa fare a pochi minuti da {niche}.", idea: "Elenca luoghi e distanze verificabili." },
      { title: "Prenotare senza ansia", shot: "pagina di prenotazione e politica di cancellazione reali", hook: "Come prenotare da {niche} e cosa succede se cambi idea.", idea: "Spiega prenotazione e cancellazione reali." },
      { title: "Come arrivare", shot: "percorso reale con indicazioni", hook: "Come arrivare a {niche}.", idea: "Indicazioni e tempi reali." }
    ],
    captionOpeners: ["Un buon soggiorno si decide dai dettagli.", "Prima di prenotare, guarda com'è davvero.", "Il posto giusto si riconosce subito."],
    mistakes: ["Foto di stock che non rappresentano la struttura.", "Prezzi senza tasse e costi extra.", "Non indicare la cancellazione.", "Distanze non verificate."],
    actions: { vendere: "Controlla le date e prenota", contatti: "Scrivici per disponibilità e preventivo", engagement: "Dicci nei commenti dove andresti per primo", educare: "Salva per la tua prossima vacanza", fiducia: "Scopri la struttura prima di prenotare" }
  },
  {
    id: "auto",
    label: "Auto, officine e servizi per veicoli",
    match: /officina|\bauto\b|automobil|gomme|pneumatic|carrozzeri|concessionar|autolavaggio|\bmoto\b|tagliando|revisione/i,
    pillars: [
      { title: "Cosa controlliamo", shot: "un tagliando reale in corso, con l'operatore che spiega", hook: "Cosa controlliamo in {offer}.", idea: "Elenco dei controlli reali con spiegazione." },
      { title: "Il preventivo", shot: "un esempio di preventivo anonimizzato", hook: "Come arriviamo al prezzo di {offer}.", idea: "Spiega le voci del preventivo." },
      { title: "I segnali da non ignorare", shot: "il titolare che indica il componente", hook: "{audience}: {problem}? Ecco cosa può indicare.", idea: "Segnali comuni e quando portare il veicolo." },
      { title: "I tempi", shot: "calendario reale e tempi tipici", hook: "Quanto ci mette {offer}.", idea: "Tempi realistici per interventi tipici." },
      { title: "Dentro l'officina", shot: "tour dell'officina e della squadra", hook: "Dove viene seguito il tuo veicolo da {niche}.", idea: "Mostra spazi, strumenti, persone." }
    ],
    captionOpeners: ["Un preventivo chiaro vale più di mille promesse.", "Meglio prevenire che rincorrere.", "Sapere cosa si fa, e perché."],
    mistakes: ["Promettere prezzi imbattibili senza confronto.", "Non spiegare gli interventi.", "Non indicare i tempi.", "Foto non reali."],
    actions: { vendere: "Prenota il tuo intervento", contatti: "Chiedi un preventivo", engagement: "Scrivi nei commenti il tuo dubbio", educare: "Salva per il prossimo tagliando", fiducia: "Passa a vedere l'officina" }
  },
  {
    id: "eventi",
    label: "Eventi, matrimoni e cerimonie",
    match: /matrimoni|wedding|evento|eventi|cerimoni|festa|allestiment|\bdj\b|fiorista|location per/i,
    pillars: [
      { title: "Dietro le quinte", shot: "l'allestimento reale in corso", hook: "Come prepariamo {offer}.", idea: "Time-lapse di un allestimento reale." },
      { title: "La data", shot: "calendario disponibilità sullo schermo", hook: "{audience}: la tua data è libera?", idea: "Spiega come verificare la disponibilità." },
      { title: "Il processo", shot: "schema dalla prima richiesta al giorno dell'evento", hook: "Come organizziamo {offer}, dalla richiesta al giorno.", idea: "Le fasi con tempi indicativi." },
      { title: "Un evento raccontato", shot: "foto e video reali (con liberatoria)", hook: "Un evento di {niche}, in breve.", idea: "Racconto di un evento reale." },
      { title: "Cosa serve per iniziare", shot: "il referente a camera", hook: "{problem}? Parti da qui con {niche}.", idea: "Elenco di cosa preparare per il primo contatto." }
    ],
    captionOpeners: ["Un evento riuscito si prepara con calma.", "I dettagli fanno il giorno.", "Prima la data, poi tutto il resto."],
    mistakes: ["Usare foto di eventi non propri.", "Non indicare una fascia di prezzo di partenza.", "Dimenticare le liberatorie.", "Non dire come verificare la data."],
    actions: { vendere: "Richiedi la disponibilità della tua data", contatti: "Scrivici con data e numero di ospiti", engagement: "Dicci nei commenti che evento stai organizzando", educare: "Salva la lista", fiducia: "Incontriamoci per parlarne" }
  }
];

export const genericPlaybook: SocialPlaybook = {
  id: "generico",
  label: "Attività non classificata",
  match: /$^/,
  pillars: [
    { title: "Il problema", shot: "una scena reale di {audience} che vive il problema", hook: "{audience}: {problem}?", idea: "Racconta il problema con parole del cliente." },
    { title: "La soluzione", shot: "{offer} in uso, ripreso da vicino", hook: "Come {offer} aiuta a {result}.", idea: "Mostra {offer} in un caso reale." },
    { title: "Dietro le quinte", shot: "il lavoro di {niche} in corso, senza tagli", hook: "Come lavora {niche}.", idea: "Mostra un passaggio reale del lavoro." },
    { title: "Domande frequenti", shot: "chi gestisce {niche} che risponde a camera", hook: "La domanda che ci fanno di più su {offer}.", idea: "Rispondi a un dubbio reale." },
    { title: "Come iniziare", shot: "il primo passo reale, mostrato a schermo", hook: "Come iniziare con {offer}.", idea: "Spiega il primo passo concreto." }
  ],
  captionOpeners: ["Partire dai fatti rende tutto più semplice.", "Prima di scegliere, serve capire cosa si ottiene.", "Una scelta chiara parte da informazioni chiare."],
  mistakes: ["Parlare di sé senza dire cosa cambia per chi guarda.", "Promettere risultati garantiti.", "Usare immagini che non rappresentano l'attività.", "Non chiedere mai un'azione."],
  actions: { vendere: "Scopri {offer}", contatti: "Scrivici per saperne di più", engagement: "Dicci nei commenti cosa ne pensi", educare: "Salva per rivederlo", fiducia: "Guarda come lavoriamo" }
};

function score(playbook: SocialPlaybook, text: string) {
  return (text.match(new RegExp(playbook.match.source, "gi")) ?? []).length;
}

export function detectSocialPlaybook(...values: string[]): SocialPlaybook {
  const [niche = "", ...rest] = values;
  // Prima la nicchia, poi il resto del brief; vince il settore con più corrispondenze (a parità, il primo).
  for (const text of [niche, rest.join(" ")]) {
    let best: SocialPlaybook | null = null;
    let bestScore = 0;
    for (const playbook of socialPlaybooks) {
      const value = score(playbook, text);
      if (value > bestScore) {
        best = playbook;
        bestScore = value;
      }
    }
    if (best) return best;
  }
  return genericPlaybook;
}
