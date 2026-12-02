import assert from "node:assert/strict";
import { test } from "node:test";
import { recapito } from "./recapito.ts";

test("senza modalita' di prova il messaggio va al destinatario vero", () => {
  const r = recapito("mario@esempio.it", "Sei ammesso");
  assert.deepEqual(r, { a: "mario@esempio.it", oggetto: "Sei ammesso", dirottato: false });
});

test("una modalita' di prova vuota non dirotta nulla", () => {
  for (const vuoto of ["", "   ", undefined]) {
    const r = recapito("mario@esempio.it", "Sei ammesso", vuoto);
    assert.equal(r.a, "mario@esempio.it");
    assert.equal(r.dirottato, false);
  }
});

test("con la prova attiva nessuna casella reale viene toccata", () => {
  const r = recapito("mario@esempio.it", "Sei ammesso", "collaudo@esempio.it");
  assert.equal(r.a, "collaudo@esempio.it");
  assert.equal(r.dirottato, true);
});

test("l'oggetto dice a chi sarebbe andato", () => {
  const r = recapito("mario@esempio.it", "Sei ammesso", "collaudo@esempio.it");
  assert.equal(r.oggetto, "[prova → mario@esempio.it] Sei ammesso");
});

test("provare sulla casella di collaudo stessa non marca l'oggetto", () => {
  const r = recapito("collaudo@esempio.it", "Sei ammesso", "collaudo@esempio.it");
  assert.equal(r.oggetto, "Sei ammesso");
  assert.equal(r.dirottato, false);
});

test("il confronto ignora maiuscole e spazi", () => {
  const r = recapito(" Collaudo@Esempio.IT ", "Sei ammesso", "collaudo@esempio.it");
  assert.equal(r.dirottato, false);
});
