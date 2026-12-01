import test from "node:test";
import assert from "node:assert/strict";
import { ritornoSicuro } from "./ritorno.ts";

const SITO = "https://crarbitrirugbyveneto.eu";
const RADICE = "https://crarbitrirugbyveneto.eu/area";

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
  // Trucchi di scrittura: conta il dominio che il browser apre davvero.
  "https://crarbitrirugbyveneto.eu@evil.example",
  "https://quiz.crarbitrirugbyveneto.eu:443@evil.example/",
  "https://evil.example\\@crarbitrirugbyveneto.eu",
  "https:\\\\evil.example",
  "/\\evil.example",
  "https:evil.example",
  "https://evil.example#.crarbitrirugbyveneto.eu",
  "https://evil.example?.crarbitrirugbyveneto.eu",
  " https://evil.example",
  "https://quiz.crarbitrirugbyveneto.eu\n.evil.example",
  "https://quiz.crarbitrirugbyveneto.eu%2eevil.example",
  "https://quiz.crarbitrirugbyveneto.eu\u3002evil.example",
  "https://crarbitrirugbyvenet\u043e.eu",
  "https://quiz.crarbitrirugbyveneto.eu./",
  "/area",
  "data:text/html,<script>alert(1)</script>",
]) {
  test(`rifiutato: ${no}`, () => assert.equal(ritornoSicuro(no, SITO), RADICE));
}

test("maiuscole e porta: stesso dominio, ammesso", () => {
  assert.equal(
    ritornoSicuro("https://QUIZ.CrArbitriRugbyVeneto.EU:8443/x", SITO),
    "https://quiz.crarbitrirugbyveneto.eu:8443/x",
  );
});

test("sito di prova: sottodominio ammesso", () => {
  const url = "https://quiz.prova.crarbitrirugbyveneto.eu/";
  assert.equal(ritornoSicuro(url, "https://prova.crarbitrirugbyveneto.eu"), url);
});

test("sito di prova: la produzione non è ammessa", () => {
  assert.equal(
    ritornoSicuro("https://quiz.crarbitrirugbyveneto.eu/", "https://prova.crarbitrirugbyveneto.eu"),
    "https://prova.crarbitrirugbyveneto.eu/area",
  );
});
