import { test } from "node:test";
import assert from "node:assert/strict";
import { VOCI_MENU } from "./navigazione.ts";

test("il menù ha le voci previste, in ordine", () => {
  assert.deepEqual(
    VOCI_MENU.map((v) => v.href),
    ["/notizie", "/risultati", "/designazioni", "/sezioni", "/chi-siamo", "/contatti"],
  );
});
