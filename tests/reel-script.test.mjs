import assert from "node:assert/strict";
import test from "node:test";
import { buildReelScript } from "../lib/reel-script.ts";

const briefs = [
  ["artigianato", "Ceramica artigianale", "Vasi cotti a mano", /banco.*lavorazione/, /finitura/],
  ["ristorazione", "Ristorante molisano", "Pranzo della domenica", /piatto.*servito/, /menu/],
  ["e-commerce", "Negozio online", "Organizer per scrivania", /apri una confezione/i, /dimensioni/],
  ["professionisti", "Commercialista", "Prima consulenza fiscale", /dati fittizi/, /due informazioni/],
  ["attività locali", "Riparazione biciclette", "Controllo dei freni", /banco o la postazione/, /prima di fissare un intervento/]
];

for (const [name, niche, offer, scene, proof] of briefs) {
  test(`il reel per ${name} indica una ripresa, una prova e un invito alla vendita`, () => {
    const brief = {
      niche, offer, audience: "clienti alla prima scelta",
      problem: "non sanno quali caratteristiche confrontare",
      result: "scegliere con più informazioni",
      platform: "Instagram", goal: "vendere"
    };
    const reel = buildReelScript(brief);
    assert.match(reel.scenes[0].visual, scene);
    assert.ok(reel.scenes[0].visual.includes(brief.audience));
    assert.equal(reel.scenes[1].screenText, offer);
    assert.ok(reel.scenes[1].visual.includes(brief.problem));
    assert.match(reel.scenes[2].visual, proof);
    assert.ok(reel.scenes[2].visual.includes(brief.result));
    assert.match(reel.scenes[3].voiceover, /^Scrivimi/);
    assert.equal(reel.scenes[3].time, "20–28 s");
  });
}

test("un settore sconosciuto conserva il brief e adegua finale e tempi a LinkedIn", () => {
  const reel = buildReelScript({
    niche: "Restauro mappe", offer: "Restauro della carta", audience: "archivi",
    problem: "carta ondulata", result: "rendere leggibile il documento",
    platform: "LinkedIn", goal: "educare"
  });
  assert.match(reel.scenes[0].voiceover, /carta ondulata/);
  assert.match(reel.scenes[2].voiceover, /rendere leggibile il documento/);
  assert.match(reel.scenes[3].voiceover, /^Salva il video/);
  assert.match(reel.scenes[3].visual, /LinkedIn/);
  assert.equal(reel.duration, "40 secondi");
  assert.equal(reel.scenes[3].time, "30–40 s");
});
