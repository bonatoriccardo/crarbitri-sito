import { test } from "node:test";
import assert from "node:assert/strict";
import { esitoPartita, arbitroPartita, perGirone, dataIt } from "./partita.ts";
import type { Partita, RigaClassifica } from "./risultati.ts";

const p = (o: Partial<Partita>) => ({ id: "1", stato: "programmata", ...o }) as Partita;

test("esito: punteggio, rinviata, programmata", () => {
  assert.equal(esitoPartita(p({ stato: "giocata", puntiCasa: 24, puntiTrasferta: 10 })), "24 - 10");
  assert.equal(esitoPartita(p({ stato: "giocata", puntiCasa: 0, puntiTrasferta: 0 })), "0 - 0");
  assert.equal(esitoPartita(p({ stato: "giocata" })), "");
  assert.equal(esitoPartita(p({ stato: "rinviata", dataOriginale: "2026-11-29" })), "Rinviata");
  assert.equal(esitoPartita(p({ stato: "programmata", ora: "15:30" })), "ore 15:30");
  assert.equal(esitoPartita(p({ stato: "programmata" })), "");
});

test("arbitro: con sezione, senza sezione, da designare", () => {
  assert.equal(arbitroPartita(p({ nomeArbitro: "Mario Rossi", sezioneArbitro: "Padova" })), "Mario Rossi (Padova)");
  assert.equal(arbitroPartita(p({ nomeArbitro: "Mario Rossi" })), "Mario Rossi");
  assert.equal(arbitroPartita(p({})), "Da designare");
});

test("perGirone separa i gironi", () => {
  const r = (squadra: string, girone: string) => ({ squadra, girone }) as RigaClassifica;
  const g = perGirone([r("A", "1"), r("B", "1"), r("C", "2")]);
  assert.deepEqual(g.map((x) => [x.girone, x.righe.length]), [["1", 2], ["2", 1]]);
  assert.equal(perGirone([r("A", "")]).length, 1);
});

test("data in italiano", () => assert.equal(dataIt("2026-12-06"), "domenica 6 dicembre"));
