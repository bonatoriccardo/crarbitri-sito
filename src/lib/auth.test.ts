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
const { generaLinkAccesso, inElenco } = await import("./auth.ts");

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

test("il link punta a /auth/entra sul sito, con destinazione ammessa", async () => {
  const { admin, chiamate } = adminFinto();
  const r = await generaLinkAccesso("Mario@Esempio.it", "https://quiz.crarbitrirugbyveneto.eu/", admin);
  const url = new URL(r.url);
  assert.equal(url.origin + url.pathname, "https://crarbitrirugbyveneto.eu/auth/entra");
  assert.equal(url.searchParams.get("destinazione"), "https://quiz.crarbitrirugbyveneto.eu/");
  assert.equal(url.searchParams.get("token_hash"), "h123");
  assert.equal(url.searchParams.get("tipo"), "magiclink");
  assert.equal(chiamate[0]?.email, "mario@esempio.it");
  assert.equal(r.codice, "12345678");
});

test("destinazione esterna: si torna a «le mie app»", async () => {
  const { admin } = adminFinto();
  for (const d of ["https://evil.example/", "//evil.example", undefined]) {
    const r = await generaLinkAccesso("a@b.it", d, admin);
    assert.equal(new URL(r.url).searchParams.get("destinazione"), "https://crarbitrirugbyveneto.eu/area");
  }
});

test("persona senza utenza: ripiega sul link di iscrizione", async () => {
  const { admin, chiamate } = adminFinto([{ error: "non trovato" }, { error: null }]);
  const r = await generaLinkAccesso("nuova@b.it", undefined, admin);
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
