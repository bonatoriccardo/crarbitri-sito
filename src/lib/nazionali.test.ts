import { test } from "node:test";
import assert from "node:assert/strict";
import { nazionaliDellaSettimana, type DesignazioneNazionale } from "./nazionali.ts";

const r = (id: string, data: string): DesignazioneNazionale => ({ id, data, campionato: "c", partita: "p", ruolo: "Arbitro", arbitro: "a", sezione: "Rovigo" });

test("nazionali: solo la settimana, in ordine di data", () => {
  const s = { lunedi: "2026-12-07", domenica: "2026-12-13" };
  const out = nazionaliDellaSettimana([r("3", "2026-12-13"), r("0", "2026-12-06"), r("1", "2026-12-07"), r("4", "2026-12-14"), r("2", "2026-12-09")], s);
  assert.deepEqual(out.map((x) => x.id), ["1", "2", "3"]);
});
