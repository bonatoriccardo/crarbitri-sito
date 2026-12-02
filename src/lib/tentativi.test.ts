import assert from "node:assert/strict";
import { test } from "node:test";
import {
  creaRegistro, bloccato, segnaFallimento, segnaRiuscita,
  MASSIMO_TENTATIVI, FINESTRA_MS,
} from "./tentativi.ts";

test("un indirizzo mai visto non e' bloccato", () => {
  assert.equal(bloccato(creaRegistro(), "tizio@esempio.it"), false);
});

test("si blocca soltanto al superamento della soglia", () => {
  const r = creaRegistro();
  for (let i = 1; i < MASSIMO_TENTATIVI; i++) {
    segnaFallimento(r, "tizio@esempio.it");
    assert.equal(bloccato(r, "tizio@esempio.it"), false, `dopo ${i} tentativi`);
  }
  segnaFallimento(r, "tizio@esempio.it");
  assert.equal(bloccato(r, "tizio@esempio.it"), true);
});

test("passata la finestra si riparte da zero", () => {
  const r = creaRegistro();
  const inizio = 1_000_000;
  for (let i = 0; i < MASSIMO_TENTATIVI; i++) segnaFallimento(r, "tizio@esempio.it", inizio);
  assert.equal(bloccato(r, "tizio@esempio.it", inizio), true);
  assert.equal(bloccato(r, "tizio@esempio.it", inizio + FINESTRA_MS + 1), false);
});

test("il blocco riguarda un indirizzo solo, non tutti", () => {
  const r = creaRegistro();
  for (let i = 0; i < MASSIMO_TENTATIVI; i++) segnaFallimento(r, "tizio@esempio.it");
  assert.equal(bloccato(r, "tizio@esempio.it"), true);
  assert.equal(bloccato(r, "caio@esempio.it"), false);
});

test("un ingresso riuscito azzera il conto", () => {
  const r = creaRegistro();
  for (let i = 0; i < MASSIMO_TENTATIVI; i++) segnaFallimento(r, "tizio@esempio.it");
  segnaRiuscita(r, "tizio@esempio.it");
  assert.equal(bloccato(r, "tizio@esempio.it"), false);
});

test("un tentativo vecchio non fa da trampolino a uno nuovo", () => {
  const r = creaRegistro();
  const inizio = 1_000_000;
  segnaFallimento(r, "tizio@esempio.it", inizio);
  // Il primo fallimento dopo la finestra apre una finestra nuova, e da li'
  // servono di nuovo tutti i tentativi per bloccare.
  segnaFallimento(r, "tizio@esempio.it", inizio + FINESTRA_MS + 1);
  assert.equal(bloccato(r, "tizio@esempio.it", inizio + FINESTRA_MS + 2), false);
});
