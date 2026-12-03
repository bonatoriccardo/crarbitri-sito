import { test } from "node:test";
import assert from "node:assert/strict";
import { CHIAVI_TESTI, salvato, testo } from "./testi-sito.ts";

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
