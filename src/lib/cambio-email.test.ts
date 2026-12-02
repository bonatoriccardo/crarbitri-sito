import test from "node:test";
import assert from "node:assert/strict";
import { decidiCambioEmail } from "./cambio-email.ts";

test("stessa email con maiuscole diverse: nulla da fare", () => {
  assert.deepEqual(decidiCambioEmail({ nuova: "Mario@Federugby.it", attuale: "mario@federugby.it", accountEsistente: null }), { esito: "invariata" });
});
test("nessun altro account: si cambia", () => {
  assert.deepEqual(decidiCambioEmail({ nuova: "a@federugby.it", attuale: "a@gmail.com", accountEsistente: null }), { esito: "cambia" });
});
test("account vuoto con la nuova email: si propone l'unione", () => {
  assert.deepEqual(
    decidiCambioEmail({ nuova: "a@federugby.it", attuale: "a@gmail.com", accountEsistente: { id: "u2", haStorico: false } }),
    { esito: "unisci", accountDaEliminare: "u2" },
  );
});
test("account con storico: bloccato", () => {
  assert.equal(decidiCambioEmail({ nuova: "a@federugby.it", attuale: "a@gmail.com", accountEsistente: { id: "u2", haStorico: true } }).esito, "bloccato");
});
