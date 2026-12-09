import test from "node:test";
import assert from "node:assert/strict";
import { generateSocialContent } from "../lib/socialGenerator.ts";

const base = { platform: "Instagram", goal: "vendere", tone: "diretto", contentType: "reel" };
const briefs = [
  { niche: "Ristorante di pesce a Rimini", offer: "menu degustazione di mare", audience: "coppie e famiglie in vacanza", problem: "non sanno dove mangiare pesce fresco", desiredResult: "una cena rilassata" },
  { niche: "Commercialista per freelance", offer: "consulenza fiscale per partite IVA", audience: "freelance alla prima partita IVA", problem: "non capiscono tasse e scadenze", desiredResult: "avere i conti in ordine" },
  { niche: "Negozio di ceramiche artigianali", offer: "tazze fatte a mano", audience: "chi ama arredare con pezzi unici", problem: "trova solo oggetti industriali", desiredResult: "una casa con oggetti che hanno una storia" },
  { niche: "Personal trainer", offer: "percorso di 12 settimane", audience: "donne over 40", problem: "non riescono a essere costanti", desiredResult: "sentirsi più energiche" }
];
const run = (b, extra = {}, mem) => generateSocialContent({ ...base, ...b, ...extra }, mem);
const all = (o) => JSON.stringify(o);

test("struttura completa", () => {
  for (const b of briefs) {
    const o = run(b);
    assert.ok(o.hooks.length >= 6);
    assert.equal(o.captions.length, 3);
    assert.equal(o.carousel.length, 7);
    assert.equal(o.reel.scenes.length, 5);
    assert.ok(o.ctas.length >= 4 && o.ideas.length >= 6 && o.angles.length >= 3 && o.mistakes.length >= 3);
  }
});

test("il brief del cliente compare nei risultati", () => {
  for (const b of briefs) {
    const text = all(run(b)).toLowerCase();
    assert.ok(text.includes(b.offer.toLowerCase()), `offerta assente: ${b.niche}`);
    assert.ok(text.includes(b.problem.toLowerCase()), `problema assente: ${b.niche}`);
    assert.ok(text.includes(b.audience.toLowerCase()), `pubblico assente: ${b.niche}`);
  }
});

test("i settori diversi producono hook diversi e senza contaminazioni", () => {
  const sets = briefs.map((b) => new Set(run(b).hooks));
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const common = [...sets[i]].filter((h) => sets[j].has(h));
    assert.ok(common.length <= 1, `hook comuni tra ${i} e ${j}: ${common.length}`);
  }
  const ceramica = all(run(briefs[2])).toLowerCase();
  for (const word of ["partita iva", "palestra", "menu degustazione"]) assert.ok(!ceramica.includes(word), `contaminazione: ${word}`);
});

test("limiti di lunghezza degli hook per piattaforma", () => {
  const limits = { TikTok: 90, "YouTube Shorts": 90, Instagram: 125, Facebook: 140, LinkedIn: 150 };
  for (const [platform, max] of Object.entries(limits)) for (const b of briefs) {
    for (const h of run(b, { platform }).hooks) assert.ok(h.length <= max, `${platform}: ${h.length} > ${max}`);
  }
});

test("nessuna promessa o numero inventato", () => {
  const banned = /\b(100\s?%|\d+\s?(k|mila|euro|€|clienti|follower|vendite))\b/i;
  for (const b of briefs) { const txt = all(run(b)).replace(/niente risultati garantiti/gi, ""); assert.ok(!banned.test(txt) && !/garantit/i.test(txt), `claim inventato: ${b.niche}`); }
});

test("rigenerare cambia i contenuti e non ripete hook già usati", () => {
  const first = run(briefs[0]);
  const second = run(briefs[0], {}, { hooks: first.hooks, ctas: first.ctas, structures: [], generation: 1 });
  assert.notDeepEqual(first.captions.map((c) => c.title), second.captions.map((c) => c.title));
  assert.ok(second.hooks.slice(0, 3).every((h) => !first.hooks.includes(h)), "i primi hook devono essere nuovi");
});

test("brief vuoto non produce testo rotto", () => {
  const o = generateSocialContent({ ...base, niche: "", offer: "", audience: "", problem: "", desiredResult: "" });
  const t = all(o);
  assert.ok(!/undefined|\{\w+\}|NaN/.test(t));
  assert.ok(o.hooks.length >= 6);
});

test("l'obiettivo cambia la call to action", () => {
  const a = run(briefs[1], { goal: "vendere" }).ctas[0];
  const b = run(briefs[1], { goal: "educare" }).ctas[0];
  assert.notEqual(a, b);
});
