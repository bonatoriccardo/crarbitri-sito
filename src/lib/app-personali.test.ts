import test from "node:test";
import assert from "node:assert/strict";
import { appPerAccesso } from "./app-personali.ts";

const URL_APP = {
  RISULTATI_URL: "https://risultati.esempio.eu",
  QUIZ_URL: "https://quiz.esempio.eu",
  CORSI_URL: "https://corsi.esempio.eu",
  REFERTO_URL: "https://referto.esempio.eu",
};
const nomi = (a: Parameters<typeof appPerAccesso>[0], urls = URL_APP) =>
  appPerAccesso(a, urls).map((x) => x.nome);

test("arbitro: Risultati, Quiz, Referto, Corsi", () => {
  assert.deepEqual(nomi("arbitro"), ["Risultati", "Quiz", "Referto", "Corsi arbitri"]);
});
test("collaboratore: come l'arbitro, Referto compreso (arbitrano ancora)", () => {
  assert.deepEqual(nomi("collaboratore"), ["Risultati", "Quiz", "Referto", "Corsi arbitri"]);
});
test("aspirante: solo Corsi", () => assert.deepEqual(nomi("aspirante"), ["Corsi arbitri"]));
test("non attivo e senza accesso: nessuna app", () => {
  assert.deepEqual(nomi("non_attivo"), []);
  assert.deepEqual(nomi(null), []);
});
test("ogni app ha indirizzo e descrizione", () => {
  for (const a of appPerAccesso("arbitro", URL_APP)) {
    assert.match(a.url, /^https:\/\//);
    assert.ok(a.descrizione.length > 0);
  }
});
test("un indirizzo non configurato salta l'app", () => {
  assert.deepEqual(nomi("arbitro", { ...URL_APP, REFERTO_URL: undefined } as never), [
    "Risultati",
    "Quiz",
    "Corsi arbitri",
  ]);
});
