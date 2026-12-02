import { test } from "node:test";
import assert from "node:assert/strict";
import { leggi, partite, classifica, settimana, nellaSettimana, type Partita } from "./risultati.ts";

function finto(corpo: () => Promise<Response>) {
  process.env.RISULTATI_URL = "https://risultati.example";
  globalThis.fetch = (async () => corpo()) as typeof fetch;
}
const json = (o: unknown) => new Response(JSON.stringify(o));

test("leggi dà null se la rete è giù, il testo non è JSON o success è false", async () => {
  finto(async () => { throw new Error("rete"); });
  assert.equal(await leggi("matches"), null);
  finto(async () => new Response("<html>"));
  assert.equal(await leggi("matches"), null);
  finto(async () => json({ success: false, error: "x", code: "E" }));
  assert.equal(await leggi("matches"), null);
});

test("leggi dà null senza RISULTATI_URL", async () => {
  delete process.env.RISULTATI_URL;
  assert.equal(await leggi("matches"), null);
});

test("leggi preferisce RISULTATI_DATI_URL a RISULTATI_URL", async () => {
  let chiesto = "";
  finto(async () => json({ success: true, data: [] }));
  globalThis.fetch = (async (u: string) => { chiesto = u; return json({ success: true, data: [] }); }) as typeof fetch;
  process.env.RISULTATI_DATI_URL = "https://dati.example/";
  await leggi("matches");
  delete process.env.RISULTATI_DATI_URL;
  assert.ok(chiesto.startsWith("https://dati.example/api?action=matches"), chiesto);
});

test("partite scarta i campi non ammessi", async () => {
  finto(async () => json({ success: true, data: [{ id: "1", stato: "giocata", emailArbitro: "a@b.it", nomeArbitro: "M R" }] }));
  const r = await partite();
  assert.deepEqual(r, [{ id: "1", stato: "giocata", nomeArbitro: "M R" }]);
});

test("classifica legge data.righe con girone vuoto per default", async () => {
  finto(async () => json({ success: true, data: { righe: [{ squadra: "A", posizione: 1, punti: 5, teamId: "t" }] } }));
  const r = await classifica("c");
  assert.deepEqual(r, [{ squadra: "A", girone: "", posizione: 1, punti: 5 }]);
});

test("settimana usa il fuso di Roma", () => {
  assert.deepEqual(settimana(new Date("2026-12-06T22:30:00Z")), { lunedi: "2026-11-30", domenica: "2026-12-06" });
  assert.deepEqual(settimana(new Date("2026-12-06T23:30:00Z")), { lunedi: "2026-12-07", domenica: "2026-12-13" });
});

test("nellaSettimana esclude i giorni fuori e ordina", () => {
  const p = (id: string, data: string, ora?: string) => ({ id, data, ora }) as Partita;
  const r = nellaSettimana([p("c", "2026-12-07"), p("b", "2026-12-06", "15:00"), p("a", "2026-12-06", "10:00"), p("x", "2026-11-29")], { lunedi: "2026-11-30", domenica: "2026-12-06" });
  assert.deepEqual(r.map((x) => x.id), ["a", "b"]);
});
