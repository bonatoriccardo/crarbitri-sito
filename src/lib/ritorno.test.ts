import test from "node:test";
import assert from "node:assert/strict";
import { ritornoSicuro } from "./ritorno.ts";

const SITO = "https://crarbitrirugbyveneto.eu";
const RADICE = "https://crarbitrirugbyveneto.eu/";

for (const ok of [
  "https://quiz.crarbitrirugbyveneto.eu/quiz/12",
  "https://crarbitrirugbyveneto.eu/area",
]) {
  test(`ammesso: ${ok}`, () => assert.equal(ritornoSicuro(ok, SITO), ok));
}

for (const no of [
  null,
  "",
  "https://evil.example",
  "//evil.example",
  "https://crarbitrirugbyveneto.eu.evil.example",
  "https://evilcrarbitrirugbyveneto.eu",
  "http://quiz.crarbitrirugbyveneto.eu",
  "javascript:alert(1)",
]) {
  test(`rifiutato: ${no}`, () => assert.equal(ritornoSicuro(no, SITO), RADICE));
}

test("sito di prova: sottodominio ammesso", () => {
  const url = "https://quiz.prova.crarbitrirugbyveneto.eu/";
  assert.equal(ritornoSicuro(url, "https://prova.crarbitrirugbyveneto.eu"), url);
});

test("sito di prova: la produzione non è ammessa", () => {
  assert.equal(
    ritornoSicuro("https://quiz.crarbitrirugbyveneto.eu/", "https://prova.crarbitrirugbyveneto.eu"),
    "https://prova.crarbitrirugbyveneto.eu/",
  );
});
