import test from "node:test";
import assert from "node:assert/strict";
import { corsiVisibile, daScollegare, senzaCorsi } from "./sospensione.ts";
import { PREDEFINITI } from "./testi-sito.ts";

test("Corsi sospeso: lo vede solo l'account indicato", () => {
  assert.equal(corsiVisibile("altro", "io"), false);
  assert.equal(corsiVisibile("io", "io"), true);
  assert.equal(corsiVisibile("altro", ""), true);
});
test("Corsi sospeso: si scollegano solo gli aspiranti", () => {
  assert.equal(daScollegare({ sub: "altro", accesso: "aspirante" }, "io"), true);
  assert.equal(daScollegare({ sub: "altro", accesso: "arbitro" }, "io"), false);
  assert.equal(daScollegare({ sub: "altro", accesso: "collaboratore" }, "io"), false);
  assert.equal(daScollegare({ sub: "altro" }, "io"), false);
  assert.equal(daScollegare(undefined, "io"), false);
  assert.equal(daScollegare({ sub: "altro", accesso: "aspirante" }, ""), false);
});
test("Corsi sospeso: i testi pubblici non citano i corsi", () => {
  // Le voci «diventa» stanno in pagine e riquadri nascosti per intero.
  for (const [chiave, t] of Object.entries(PREDEFINITI)) {
    if (!chiave.includes("diventa")) assert.doesNotMatch(senzaCorsi(t, "io"), /\bcors[oi]\b/i, chiave);
  }
  assert.equal(senzaCorsi("dai primi corsi", ""), "dai primi corsi");
});
