import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSocialCopy } from "../lib/social-copy.ts";

const basic = {
  audience: "clienti alla prima scelta",
  problem: "difficoltà a confrontare le opzioni",
  result: "scegliere con informazioni utili",
  platform: "Instagram",
  goal: "vendere",
  tone: "educativo"
};

for (const [niche, offer, evidence] of [
  ["Ristorazione", "Pranzo della domenica", /menù|tavolo/],
  ["Artigianato", "Vaso in terracotta", /finiture|cura del pezzo/],
  ["E-commerce", "Scatole per la scrivania", /confezione|dimensioni/],
  ["Commercialista", "Colloquio fiscale", /colloquio|consulenza/],
  ["Officina locale", "Controllo freni", /intervento|appuntamento/]
]) {
  test(`caption concretamente attinenti a ${niche}`, () => {
    const { captions, ctas } = buildSocialCopy({ ...basic, niche, offer });
    assert.equal(new Set(captions.map(({ text }) => text)).size, 5);
    assert.equal(new Set(ctas).size, 5);
    for (const [index, { text }] of captions.entries()) {
      assert.ok(text.includes(offer));
      assert.ok(text.includes(basic.result));
      assert.match(text, evidence);
      assert.ok(text.endsWith(ctas[index]));
      assert.doesNotMatch(text, /%|sconto|garantito/i);
    }
  });
}

test("tono, obiettivo e piattaforma producono aperture e azioni differenti", () => {
  const brief = { ...basic, niche: "Restauro mappe", offer: "Restauro della carta" };
  const sales = buildSocialCopy(brief);
  const contacts = buildSocialCopy({ ...brief, tone: "professionale", goal: "ottenere contatti", platform: "LinkedIn" });
  assert.match(sales.captions[0].text, /^Partiamo da una verifica/);
  assert.match(contacts.captions[0].text, /^Prima di valutare la proposta/);
  assert.match(sales.ctas[0], /^Scrivimi in DM/);
  assert.match(contacts.ctas[0], /^Scrivimi in privato/);
  assert.notDeepEqual(sales.ctas, contacts.ctas);
});
