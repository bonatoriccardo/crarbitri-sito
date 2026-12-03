import { test } from "node:test";
import assert from "node:assert/strict";
import { SEZIONI } from "./contenuti.ts";

test("le sezioni presentate sono cinque, senza S.U. FVG", () => {
  assert.equal(SEZIONI.length, 5);
  for (const s of SEZIONI) assert.doesNotMatch(`${s.id} ${s.nome}`, /FVG|Friuli/i);
});
