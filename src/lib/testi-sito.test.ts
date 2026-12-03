import { test } from "node:test";
import assert from "node:assert/strict";
import { CHIAVI_TESTI, GRUPPI_TESTI, pezzi, salvato, testo } from "./testi-sito.ts";

test("testo usa quello salvato, altrimenti il provvisorio", () => {
  assert.equal(testo({ "chi-siamo": "Nuovo" }, "chi-siamo"), "Nuovo");
  assert.match(testo({ "chi-siamo": "   " }, "chi-siamo"), /Comitato Regionale/);
  assert.equal(testo({}, "contatti"), "");
  assert.equal(salvato({ contatti: " " }, "contatti"), false);
});

test("ogni chiave rispetta il formato del database", () => {
  for (const k of CHIAVI_TESTI) assert.match(k, /^[a-z0-9-]{1,60}$/);
  assert.ok(CHIAVI_TESTI.has("sezione-san-dona-email"));
});

test("pezzi: il testo tra asterischi va in evidenza", () => {
  assert.deepEqual(pezzi("Il rugby *si arbitra* qui"), [
    { testo: "Il rugby ", oro: false }, { testo: "si arbitra", oro: true }, { testo: " qui", oro: false },
  ]);
  assert.deepEqual(pezzi("Senza"), [{ testo: "Senza", oro: false }]);
});

test("nessuna chiave doppia", () => {
  const tutte = GRUPPI_TESTI.flatMap((g) => g.voci.map((v) => v.chiave));
  assert.equal(new Set(tutte).size, tutte.length);
});
