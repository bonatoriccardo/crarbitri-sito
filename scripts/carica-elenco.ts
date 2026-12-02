// Caricamento dell'elenco unico (Task 13). Si lancia a mano, da Riccardo o con lui accanto:
//
//   node --env-file=.env scripts/carica-elenco.ts --prepara
//   node --env-file=.env scripts/carica-elenco.ts --applica .tmp/decisioni.csv
//
// --prepara  legge Risultati, Quiz e Corsi (Risultati e Quiz in sola lettura) e scrive
//            .tmp/dubbi.csv, una riga per dubbio, con nomi ed email per decidere.
//            Il file resta sul computer di Riccardo (.tmp/ è fuori dal repository).
//            A schermo solo conteggi.
// --applica  crea persone e account in Supabase (Corsi) per tutte le righe senza dubbi e
//            per i dubbi decisi. Scrive SOLO in Supabase; le app tengono il loro lavoro
//            (scrivono il proprio persona_id alla prima sincronizzazione). Rilanciabile:
//            persona e account si cercano per email prima di crearli; un collegamento già
//            presente o un accesso già diverso da «aspirante» non si sovrascrivono.
//
// Formato di decisioni.csv: è dubbi.csv con compilate le ultime quattro colonne.
//   id      l'id del dubbio (prima colonna di dubbi.csv)
//   azione  «crea» (una persona dalle righe del dubbio) oppure «ignora». Vuoto = non deciso.
//   riga    facoltativa, es. risultati:abc: usa solo quella riga (per i doppioni)
//   email   facoltativa: l'email della persona (obbligatoria per «senza_email»)
//   accesso facoltativo: aspirante|arbitro|collaboratore|non_attivo; se manca, lo regola l'archivio
//
// Variabili (vedi .env.esempio): RISULTATI_DATABASE_URL, QUIZ_DATABASE_URL,
// NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import postgres from "postgres";
import { createClient } from "@supabase/supabase-js";
import {
  abbina, chiaveRiga, normalizzaEmail, personaDa,
  type Accesso, type Dubbio, type Riga,
} from "./abbinamento.ts";

const ACCESSI = ["aspirante", "arbitro", "collaboratore", "non_attivo"];
const env = (n: string) => process.env[n] || fallisci(`Manca la variabile ${n}`);
function fallisci(m: string): never {
  console.error(m);
  process.exit(1);
}

const idDubbio = (d: Dubbio) =>
  `${d.tipo}-${createHash("sha1").update([...d.righe].sort().join(",")).digest("hex").slice(0, 8)}`;

function csv(righe: string[][]) {
  const c = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return righe.map((r) => r.map(c).join(",")).join("\n") + "\n";
}
// shortcut: parser CSV minimo (virgolette doppie, niente separatori diversi), se il file viene da Excel in italiano salvarlo «CSV UTF-8» con la virgola
function leggiCsv(testo: string): string[][] {
  const out: string[][] = [[]];
  let campo = "", tra = false;
  for (let i = 0; i < testo.length; i++) {
    const ch = testo[i]!;
    if (tra) {
      if (ch === '"' && testo[i + 1] === '"') { campo += '"'; i++; }
      else if (ch === '"') tra = false;
      else campo += ch;
    } else if (ch === '"') tra = true;
    else if (ch === ",") { out.at(-1)!.push(campo); campo = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && testo[i + 1] === "\n") i++;
      out.at(-1)!.push(campo); campo = ""; out.push([]);
    } else campo += ch;
  }
  if (campo || out.at(-1)!.length) out.at(-1)!.push(campo);
  return out.filter((r) => r.some((c) => c !== ""));
}

const supabase = () =>
  createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
  });

async function leggiPostgres(url: string, query: (sql: postgres.Sql) => Promise<Riga[]>) {
  const sql = postgres(url, { max: 1, ssl: "require" });
  try {
    return await sql.begin("read only", (tx) => query(tx as unknown as postgres.Sql));
  } finally {
    await sql.end();
  }
}

async function leggiRighe(db: ReturnType<typeof supabase>) {
  const risultati = await leggiPostgres(env("RISULTATI_DATABASE_URL"), async (sql) =>
    (await sql`select id, ruolo::text as ruolo, capo_sezione, attivo, nome, cognome, email, sezione::text as sezione from utenti`)
      .map((u) => ({ app: "risultati", id: u.id, email: u.email, nome: u.nome, cognome: u.cognome,
        sezione: u.sezione, attivo: u.attivo, ruolo: u.ruolo, capo_sezione: u.capo_sezione }) as Riga));

  const quiz = await leggiPostgres(env("QUIZ_DATABASE_URL"), async (sql) =>
    (await sql`select u.id::text as id, u.role, u.status, u.full_name, u.email, s.name as sezione
               from app_user u left join section s on s.id = u.section_id`)
      .map((u) => {
        // shortcut: Quiz ha solo il nome intero; prima parola = nome, resto = cognome. Si corregge dalla schermata Persone
        const [nome = "", ...resto] = String(u.full_name).trim().split(/\s+/);
        return { app: "quiz", id: u.id, email: u.email, nome, cognome: resto.join(" "), sezione: u.sezione,
          attivo: u.status === "active", ruolo: u.role } as Riga;
      }));

  const { data, error } = await db.from("persona").select("id, nome, cognome, email, sezione:sezione_id(nome)");
  if (error) throw new Error(`Lettura persone di Corsi: ${error.message}`);
  const corsi = data.map((p) => ({ app: "corsi", id: p.id, email: p.email, nome: p.nome, cognome: p.cognome,
    sezione: (p.sezione as unknown as { nome: string } | null)?.nome ?? null, attivo: true, ruolo: "aspirante" }) as Riga);

  return [...risultati, ...quiz, ...corsi];
}

async function prepara() {
  const righe = await leggiRighe(supabase());
  const { persone, dubbi } = abbina(righe);
  const per = new Map(righe.map((r) => [chiaveRiga(r), r]));
  const dettaglio = (k: string) => {
    const r = per.get(k)!;
    return `${k} ${r.nome} ${r.cognome} <${r.email ?? "senza email"}> ${r.sezione ?? "-"} ${r.ruolo} ${r.attivo ? "attivo" : "non attivo"}${r.capo_sezione ? " capo sezione" : ""}`;
  };
  mkdirSync(".tmp", { recursive: true });
  writeFileSync(".tmp/dubbi.csv", csv([
    ["id", "tipo", "righe", "dettaglio", "azione", "riga", "email", "accesso"],
    ...dubbi.map((d) => [idDubbio(d), d.tipo, d.righe.join(" "), d.righe.map(dettaglio).join(" | "), "", "", "", ""]),
  ]));
  const conta = <T>(xs: T[], f: (x: T) => string) =>
    Object.entries(xs.reduce<Record<string, number>>((a, x) => ({ ...a, [f(x)]: (a[f(x)] ?? 0) + 1 }), {}));
  console.log("Righe lette:", conta(righe, (r) => r.app));
  console.log("Persone senza dubbi, per accesso:", conta(persone, (p) => p.accesso));
  console.log("Dubbi, per tipo:", conta(dubbi, (d) => d.tipo));
  console.log("Scritto .tmp/dubbi.csv");
}

async function applica(file: string) {
  const db = supabase();
  const righe = await leggiRighe(db);
  const { persone, dubbi } = abbina(righe);
  const per = new Map(righe.map((r) => [chiaveRiga(r), r]));
  const esiti: Record<string, number> = {};
  const conta = (e: string) => (esiti[e] = (esiti[e] ?? 0) + 1);

  // Decisioni di Riccardo -> altre persone da creare
  const decisi = new Set<string>();
  const [, ...decisioni] = leggiCsv(readFileSync(file, "utf8"));
  for (const [id = "", azione = "", riga = "", email = "", accesso = ""] of decisioni.map((r) => [r[0], r[4], r[5], r[6], r[7]])) {
    const d = dubbi.find((x) => idDubbio(x) === id);
    if (!d) { conta("decisione_su_dubbio_sconosciuto"); continue; }
    decisi.add(id);
    if (azione === "ignora") { conta("dubbio_ignorato"); continue; }
    const rr = d.righe.filter((k) => !riga || k === riga).map((k) => per.get(k)!);
    const mail = normalizzaEmail(email) ?? normalizzaEmail(rr[0]?.email ?? null);
    if (azione !== "crea" || !rr.length || !mail || (accesso && !ACCESSI.includes(accesso))) { conta("decisione_non_valida"); continue; }
    persone.push(personaDa(rr, mail, (accesso as Accesso) || undefined));
  }
  esiti.dubbi_senza_decisione = dubbi.filter((d) => !decisi.has(idDubbio(d))).length;

  const sezioni = new Map((await db.from("sezione").select("id, nome")).data?.map((s) => [s.nome, s.id]));
  const esistenti = new Map((await db.from("persona").select("id, email, accesso, utente_id, risultati_utente_id, quiz_utente_id"))
    .data?.map((p) => [p.email.toLowerCase(), p]));
  const account = new Map<string, string>();
  for (let pagina = 1; ; pagina++) {
    const { data, error } = await db.auth.admin.listUsers({ page: pagina, perPage: 1000 });
    if (error) throw new Error(`Lettura account: ${error.message}`);
    for (const u of data.users) if (u.email) account.set(u.email.toLowerCase(), u.id);
    if (data.users.length < 1000) break;
  }

  for (const p of persone) {
    try {
      let utenteId = account.get(p.email);
      if (!utenteId) {
        const { data, error } = await db.auth.admin.createUser({ email: p.email, email_confirm: true });
        if (error) throw error;
        utenteId = data.user.id;
        account.set(p.email, utenteId);
        conta("account_creato");
      }
      const attuale = esistenti.get(p.email);
      const risultati_utente_id = p.collegamenti.risultati, quiz_utente_id = p.collegamenti.quiz;
      if (!attuale) {
        const { error } = await db.from("persona").insert({
          nome: p.nome, cognome: p.cognome, email: p.email, accesso: p.accesso, utente_id: utenteId,
          sezione_id: (p.sezione && sezioni.get(p.sezione)) || null, risultati_utente_id, quiz_utente_id,
        });
        if (error) throw error;
        conta("persona_creata");
        continue;
      }
      // Solo ciò che manca: un accesso già deciso (anche da Riccardo nella schermata Persone) non si tocca.
      const modifiche = {
        ...(attuale.accesso === "aspirante" && p.accesso !== "aspirante" && { accesso: p.accesso }),
        ...(!attuale.utente_id && { utente_id: utenteId }),
        ...(!attuale.risultati_utente_id && risultati_utente_id && { risultati_utente_id }),
        ...(!attuale.quiz_utente_id && quiz_utente_id && { quiz_utente_id }),
      };
      if (!Object.keys(modifiche).length) { conta("persona_invariata"); continue; }
      const { error } = await db.from("persona").update(modifiche).eq("id", attuale.id);
      if (error) throw error;
      conta("persona_aggiornata");
    } catch (e) {
      // niente messaggio: potrebbe contenere l'email; solo il codice, per capire cosa è successo
      const codice = (e as { code?: string; name?: string })?.code ?? (e as { name?: string })?.name ?? "sconosciuto";
      conta(`persona_errore_${codice}`);
      esiti.persona_errore = (esiti.persona_errore ?? 0) + 1;
    }
  }
  console.log("Esiti:", esiti);
  if (esiti.persona_errore) process.exitCode = 1;
}

const [, , modo, file] = process.argv;
if (modo === "--prepara") await prepara();
else if (modo === "--applica" && file) await applica(file);
else fallisci("Uso: --prepara | --applica decisioni.csv");
