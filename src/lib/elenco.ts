import "server-only";

import { clientAdmin } from "@/lib/supabase/admin";
import { clientServer } from "@/lib/supabase/server";
import { impagina, inviaEmail, testoSicuro } from "@/lib/email";
import { decidiCambioEmail } from "@/lib/cambio-email";

// Gestione dell'elenco unico dal sito. I dati stanno nel database di Corsi;
// la logica del cambio email viene dalla schermata Persone di Corsi (elenco-unico.ts).

/** L'utente collegato se è amministratore (ruolo nel back-office di Corsi), altrimenti null. */
export async function amministratore() {
  const supabase = await clientServer();
  const { data: utente } = await supabase.auth.getUser();
  if (!utente.user) return { utente: null, admin: false } as const;
  const { data: ruolo } = await supabase.rpc("ruolo_corrente");
  return { utente: utente.user, admin: ruolo === "admin" } as const;
}

/** Lettura a pagine: la ricerca per email non ha un filtro. */
export async function trovaAccountPerEmail(email: string): Promise<{ id: string } | null> {
  const admin = clientAdmin();
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(`Elenco account: ${error.message}`);
    const trovato = data.users.find((u) => u.email?.toLowerCase() === email);
    if (trovato) return { id: trovato.id };
    if (data.users.length === 0) return null;
  }
}

// Si unisce (eliminandolo) solo un account nudo: senza profilo del personale né persona collegata.
async function haStorico(accountId: string) {
  const admin = clientAdmin();
  const [{ data: profilo }, { data: persona }] = await Promise.all([
    admin.from("profilo_utente").select("id").eq("id", accountId).maybeSingle(),
    admin.from("persona").select("id").eq("utente_id", accountId).maybeSingle(),
  ]);
  return Boolean(profilo || persona);
}

export type EsitoCambio = { ok: true } | { ok: false; motivo: string; serveConferma?: true };

export async function cambiaEmailAccesso(personaId: string, nuovaEmail: string, unisci: boolean): Promise<EsitoCambio> {
  const admin = clientAdmin();
  const nuova = nuovaEmail.trim().toLowerCase();

  const { data: persona } = await admin
    .from("persona")
    .select("id, email, email_personale, utente_id")
    .eq("id", personaId)
    .maybeSingle();
  if (!persona) return { ok: false, motivo: "Persona non trovata." };
  const attuale = persona.email ?? "";

  const { data: altra } = await admin
    .from("persona")
    .select("id")
    .ilike("email", nuova.replace(/[\\%_]/g, "\\$&"))
    .neq("id", personaId)
    .maybeSingle();
  if (altra) return { ok: false, motivo: "Questa email è già di un'altra persona." };

  const trovato = await trovaAccountPerEmail(nuova);
  const suo = trovato && trovato.id === persona.utente_id;
  const accountEsistente = trovato && !suo ? { id: trovato.id, haStorico: await haStorico(trovato.id) } : null;

  const decisione = decidiCambioEmail({ nuova, attuale, accountEsistente });
  if (decisione.esito === "invariata") return { ok: true };
  if (decisione.esito === "bloccato") return { ok: false, motivo: decisione.motivo };
  if (decisione.esito === "unisci") {
    if (!unisci) return { ok: false, motivo: "Esiste già un account vuoto con questa email: confermi l'unione?", serveConferma: true };
    const { error } = await admin.auth.admin.deleteUser(decisione.accountDaEliminare);
    if (error) return { ok: false, motivo: "Unione non riuscita." };
  }

  if (persona.utente_id && !suo) {
    const { error } = await admin.auth.admin.updateUserById(persona.utente_id, { email: nuova, email_confirm: true });
    if (error) return { ok: false, motivo: "Cambio dell'email di accesso non riuscito." };
  }

  const { error } = await admin
    .from("persona")
    .update({ email: nuova, ...(!persona.email_personale && attuale ? { email_personale: attuale } : {}) })
    .eq("id", personaId);
  if (error) {
    if (persona.utente_id && !suo) await admin.auth.admin.updateUserById(persona.utente_id, { email: attuale, email_confirm: true });
    return { ok: false, motivo: "Salvataggio non riuscito." };
  }

  // Un avviso non partito non annulla il cambio, già fatto.
  const oggetto = "Il tuo indirizzo di accesso è cambiato";
  const testo = `Da oggi accedi alle app del Comitato con ${nuova}. Se non te l'aspettavi, scrivi al Comitato.`;
  for (const a of [attuale, nuova].filter(Boolean)) {
    await inviaEmail({ a, oggetto, testo, html: impagina(oggetto, `<p>${testoSicuro(testo)}</p>`) }).catch((e) =>
      console.error("Avviso cambio email non inviato:", e),
    );
  }
  return { ok: true };
}

/**
 * Chiede a Corsi di mandare subito l'elenco a Risultati e Quiz (la sincronizzazione
 * resta lì, con i suoi interruttori). Senza CORSI_URL o CRON_SECRET aspetta il giro notturno.
 */
export async function avvisaCorsi() {
  const base = process.env.CORSI_URL, segreto = process.env.CRON_SECRET;
  if (!base || !segreto) return console.warn("Invio subito dell'elenco spento: mancano CORSI_URL o CRON_SECRET.");
  const r = await fetch(`${base.replace(/\/$/, "")}/api/sincronizza`, {
    headers: { Authorization: `Bearer ${segreto}` },
    redirect: "manual", // un rinvio ad altro dominio perderebbe il segreto: meglio vederlo nei log
    signal: AbortSignal.timeout(60_000),
  }).catch((e) => console.error("Invio dell'elenco alle app non partito:", e));
  if (r && !r.ok) console.error("Invio dell'elenco alle app rifiutato da Corsi, risposta", r.status);
}
