import { test } from "node:test";
import assert from "node:assert/strict";
import { indirizzoDaTitolo, prossimoIndirizzo, paragrafi, urlFoto, dataArticolo } from "./articoli.ts";

test("indirizzo dal titolo", () => {
  assert.equal(indirizzoDaTitolo("Più arbitri a Rovigo!"), "piu-arbitri-a-rovigo");
  assert.equal(indirizzoDaTitolo("!!!"), "articolo");
  assert.ok(indirizzoDaTitolo("a ".repeat(100)).length <= 80);
  assert.match(indirizzoDaTitolo("x".repeat(79) + " y"), /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("paragrafi e link", () => {
  const r = paragrafi("a\n\nvedi https://x.it/p fine");
  assert.equal(r.length, 2);
  assert.deepEqual(r[1], [{ tipo: "testo", valore: "vedi " }, { tipo: "link", valore: "https://x.it/p" }, { tipo: "testo", valore: " fine" }]);
});

test("HTML resta testo", () => {
  assert.deepEqual(paragrafi("<script>alert(1)</script>"), [[{ tipo: "testo", valore: "<script>alert(1)</script>" }]]);
});

test("url foto e data", () => {
  assert.match(urlFoto("a/b.jpg"), /\/storage\/v1\/object\/public\/articoli\/a\/b\.jpg$/);
  assert.equal(dataArticolo("2026-12-02T10:00:00Z"), "2 dicembre 2026");
  assert.equal(dataArticolo(null), "");
});

test("indirizzo già usato", () => {
  assert.equal(prossimoIndirizzo("a", []), "a");
  assert.equal(prossimoIndirizzo("a", ["a"]), "a-2");
  assert.equal(prossimoIndirizzo("a", ["a", "a-2"]), "a-3");
});

test("la punteggiatura finale non entra nel link", () => {
  const p = paragrafi("vedi https://x.it/p. Poi (https://y.it).")[0]!;
  assert.deepEqual(p.filter((x) => x.tipo === "link").map((x) => x.valore), ["https://x.it/p", "https://y.it"]);
});
