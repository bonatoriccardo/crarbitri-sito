import { test } from "node:test";
import assert from "node:assert/strict";
import { abbina, normalizzaEmail, personaDa, type Riga } from "./abbinamento.ts";

const r = (o: Partial<Riga> & Pick<Riga, "app" | "id">): Riga => ({
  email: `${o.app}${o.id}@federugby.it`, nome: "N" + o.id, cognome: "C" + o.id, sezione: "Padova",
  attivo: true, ruolo: o.app === "quiz" ? "referee" : "arbitro", ...o,
});

test("stessa email con maiuscole diverse: una persona, due collegamenti", () => {
  const { persone, dubbi } = abbina([
    r({ app: "risultati", id: "a", email: "Mario.Rossi@federugby.it" }),
    r({ app: "quiz", id: "q", email: " mario.rossi@FEDERUGBY.it" }),
  ]);
  assert.equal(dubbi.length, 0);
  assert.equal(persone.length, 1);
  assert.deepEqual(persone[0]!.collegamenti, { risultati: "a", quiz: "q" });
  assert.equal(persone[0]!.accesso, "arbitro");
});

test("attivo in Quiz e non in Risultati: dubbio, nessuna persona", () => {
  const { persone, dubbi } = abbina([
    r({ app: "risultati", id: "a", email: "x@federugby.it", attivo: false }),
    r({ app: "quiz", id: "q", email: "x@federugby.it" }),
  ]);
  assert.deepEqual(dubbi, [{ tipo: "stato_in_disaccordo", righe: ["risultati:a", "quiz:q"] }]);
  assert.equal(persone.length, 0);
});

test("due righe Risultati con la stessa email: doppione", () => {
  const { persone, dubbi } = abbina([
    r({ app: "risultati", id: "a", email: "x@federugby.it" }),
    r({ app: "risultati", id: "b", email: "X@federugby.it" }),
  ]);
  assert.equal(dubbi[0]!.tipo, "doppione");
  assert.equal(persone.length, 0);
});

test("solo Quiz con email personale: solo_quiz", () => {
  const { persone, dubbi } = abbina([r({ app: "quiz", id: "q", email: "x@gmail.com" })]);
  assert.deepEqual(dubbi, [{ tipo: "solo_quiz", righe: ["quiz:q"] }]);
  assert.equal(persone.length, 0);
});

test("attivo solo in Quiz con email federale: solo_quiz (la tessera non rende arbitro)", () => {
  const { persone, dubbi } = abbina([r({ app: "quiz", id: "q", email: "x@federugby.it", attivo: true })]);
  assert.deepEqual(dubbi, [{ tipo: "solo_quiz", righe: ["quiz:q"] }]);
  assert.equal(persone.length, 0);
});

test("Quiz con email personale e stesso nome di una riga Risultati: email_personale", () => {
  const { persone, dubbi } = abbina([
    r({ app: "risultati", id: "a", nome: "Luca", cognome: "Bianchi" }),
    r({ app: "quiz", id: "q", email: "luca@gmail.com", nome: "Luca", cognome: "Bianchi" }),
  ]);
  assert.equal(dubbi[0]!.tipo, "email_personale");
  assert.deepEqual(dubbi[0]!.righe, ["quiz:q", "risultati:a"]);
  assert.equal(persone.length, 0);
});

test("email_personale con account Quiz federale: il dubbio lo include e la persona resta collegata al federale", () => {
  const ris = r({ app: "risultati", id: "a", nome: "Luca", cognome: "Bianchi" });
  const fed = r({ app: "quiz", id: "qf", email: ris.email, nome: "Luca", cognome: "Bianchi" });
  const pers = r({ app: "quiz", id: "qp", email: "luca@gmail.com", nome: "Luca", cognome: "Bianchi" });
  const { dubbi } = abbina([ris, fed, pers]);
  const d = dubbi.find((x) => x.tipo === "email_personale")!;
  assert.deepEqual([...d.righe].sort(), ["quiz:qf", "quiz:qp", "risultati:a"]);
  const p = personaDa([pers, ris, fed], normalizzaEmail(ris.email)!);
  assert.equal(p.collegamenti.quiz, "qf");
});

test("riga senza email: dubbio, nessuna persona", () => {
  const { persone, dubbi } = abbina([r({ app: "risultati", id: "a", email: null })]);
  assert.deepEqual(dubbi, [{ tipo: "senza_email", righe: ["risultati:a"] }]);
  assert.equal(persone.length, 0);
});

test("arbitro attivo di Risultati con sola email personale: senza_email_federale; non attivo no", () => {
  const { persone, dubbi } = abbina([
    r({ app: "risultati", id: "a", email: "x@gmail.com" }),
    r({ app: "risultati", id: "b", email: "y@gmail.com", attivo: false }),
  ]);
  assert.deepEqual(dubbi, [{ tipo: "senza_email_federale", righe: ["risultati:a"] }]);
  assert.equal(persone[0]!.accesso, "non_attivo");
});

test("accessi: admin e designatore collaboratore, capo sezione non attivo arbitro, arbitro non attivo non_attivo, Corsi aspirante", () => {
  const { persone, dubbi } = abbina([
    r({ app: "risultati", id: "1", ruolo: "admin" }),
    r({ app: "risultati", id: "2", ruolo: "designatore" }),
    r({ app: "risultati", id: "3", attivo: false, capo_sezione: true }),
    r({ app: "risultati", id: "4", attivo: false }),
    r({ app: "corsi", id: "5", ruolo: "aspirante" }),
  ]);
  assert.equal(dubbi.length, 0);
  const acc = persone.map((p) => p.accesso);
  assert.deepEqual(acc, ["collaboratore", "collaboratore", "arbitro", "non_attivo", "aspirante"]);
});
