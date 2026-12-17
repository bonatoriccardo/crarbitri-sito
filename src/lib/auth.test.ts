import test from "node:test";
import assert from "node:assert/strict";

// La configurazione si legge alla prima chiamata: le variabili vanno messe prima.
Object.assign(process.env, {
  NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "pub",
  SUPABASE_SECRET_KEY: "sec",
  SITO_URL: "https://crarbitrirugbyveneto.eu",
  SMTP_USER: "posta@esempio.it",
  SMTP_PASSWORD: "x",
});
const { generaCodiceAccesso, inElenco } = await import("./auth.ts");

// Client admin finto: risponde come Supabase a generateLink, senza rete.
function adminFinto(esiti: Array<{ error: unknown }> = [{ error: null }]) {
  const chiamate: Array<{ type: string; email: string }> = [];
  const admin = {
    auth: {
      admin: {
        async generateLink(p: { type: string; email: string }) {
          chiamate.push(p);
          const esito = esiti[chiamate.length - 1] ?? { error: null };
          return esito.error
            ? { data: { properties: null }, error: esito.error }
            : {
                data: {
                  properties: { hashed_token: "h123", verification_type: p.type, email_otp: "12345678" },
                },
                error: null,
              };
        },
      },
    },
  };
  return { admin: admin as never, chiamate };
}

test("il codice arriva da Supabase, per l'indirizzo in minuscolo", async () => {
  const { admin, chiamate } = adminFinto();
  const r = await generaCodiceAccesso("Mario@Esempio.it", admin);
  assert.deepEqual(r, { codice: "12345678", tipo: "magiclink" });
  assert.equal(chiamate[0]?.email, "mario@esempio.it");
});

test("persona senza utenza: ripiega sull'iscrizione", async () => {
  const { admin, chiamate } = adminFinto([{ error: "non trovato" }, { error: null }]);
  const r = await generaCodiceAccesso("nuova@b.it", admin);
  assert.deepEqual(chiamate.map((c) => c.type), ["magiclink", "signup"]);
  assert.equal(r.tipo, "signup");
});

// Elenco finto: risponde come persona.select("accesso").eq("email", …).maybeSingle().
function elencoFinto(righe: Record<string, string>) {
  return {
    from: () => ({
      select: () => ({
        eq: (_: string, email: string) => ({
          maybeSingle: async () => ({ data: righe[email] ? { accesso: righe[email] } : null, error: null }),
        }),
      }),
    }),
  } as never;
}

test("il codice parte solo per chi è in elenco e non è «non attivo»", async () => {
  const db = elencoFinto({ "a@x.it": "arbitro", "b@x.it": "aspirante", "c@x.it": "collaboratore", "d@x.it": "non_attivo" });
  assert.equal(await inElenco(" A@x.it ", db), true);
  assert.equal(await inElenco("b@x.it", db), true);
  assert.equal(await inElenco("c@x.it", db), true);
  assert.equal(await inElenco("d@x.it", db), false);
  assert.equal(await inElenco("sconosciuto@x.it", db), false);
});
