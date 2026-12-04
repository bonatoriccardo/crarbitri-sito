import assert from "node:assert/strict";
import { test } from "node:test";
import { unisci } from "./statistiche.ts";

test("somma le voci uguali di app diverse, scarta «Others» e ordina per pagine viste", () => {
  const sito = [
    { deviceType: "mobile", visitors: 5, pageviews: 10 },
    { deviceType: "Others", visitors: 9, pageviews: 99 },
  ];
  const risultati = [
    { deviceType: "desktop", visitors: 2, pageviews: 30 },
    { deviceType: "mobile", visitors: 1, pageviews: 1 },
  ];
  assert.deepEqual(unisci([sito, risultati], "deviceType"), [
    { voce: "desktop", visitatori: 2, pagine: 30 },
    { voce: "mobile", visitatori: 6, pagine: 11 },
  ]);
});

test("tiene solo le prime voci e ignora quelle vuote", () => {
  const righe = [
    { requestPath: "/a", visitors: 1, pageviews: 3 },
    { requestPath: "/b", visitors: 1, pageviews: 2 },
    { requestPath: null, visitors: 1, pageviews: 9 },
  ];
  assert.deepEqual(unisci([righe], "requestPath", 1), [{ voce: "/a", visitatori: 1, pagine: 3 }]);
});
