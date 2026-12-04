"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { amministratore, avvisaCorsi, cambiaEmailAccesso, trovaAccountPerEmail, type EsitoCambio } from "@/lib/elenco";
import { clientAdmin } from "@/lib/supabase/admin";

const schema = z.object({
  id: z.string().uuid(),
  accesso: z.enum(["aspirante", "arbitro", "collaboratore", "non_attivo"]),
  sezione_id: z.string().uuid().nullable(),
  email: z.string().trim().toLowerCase().email(),
  unisci: z.boolean(),
});

/** Accesso, sezione ed email di accesso di una persona: solo l'amministratore (la chiave di servizio scavalca il trigger). */
export async function salvaPersona(dati: z.input<typeof schema>): Promise<EsitoCambio> {
  const { utente, admin } = await amministratore();
  if (!utente || !admin) return { ok: false, motivo: "Solo l'amministratore può cambiare l'elenco." };
  const esito = schema.safeParse(dati);
  if (!esito.success) return { ok: false, motivo: "Dati non validi: controlla l'email." };
  const { id, email, unisci, ...campi } = esito.data;

  const db = clientAdmin();
  const { data: prima } = await db.from("persona").select("accesso, sezione_id, email, utente_id").eq("id", id).maybeSingle();
  if (!prima) return { ok: false, motivo: "Persona non trovata." };

  if (email !== prima.email?.toLowerCase()) {
    const cambio = await cambiaEmailAccesso(id, email, unisci);
    if (!cambio.ok) return cambio;
  }

  const { error } = await db.from("persona").update(campi).eq("id", id);
  if (error) {
    console.error("Accesso non aggiornato:", error.message);
    return { ok: false, motivo: "Salvataggio non riuscito." };
  }
  // Chi diventa non attivo non deve poter rientrare con Face ID: il codice
  // non gli arriva piu', la passkey invece aprirebbe ancora la porta.
  if (campi.accesso === "non_attivo" && prima.accesso !== "non_attivo" && prima.utente_id) {
    const { data: passkey } = await db.auth.admin.passkey.listPasskeys({ userId: prima.utente_id });
    for (const { id: passkeyId } of passkey ?? []) {
      await db.auth.admin.passkey.deletePasskey({ userId: prima.utente_id, passkeyId });
    }
  }
  await db.from("audit_log").insert({
    utente_id: utente.id,
    azione: "accesso_aggiornato",
    tabella: "persona",
    record_id: id,
    dettagli: {
      dal: "sito",
      accesso: { prima: prima.accesso, dopo: campi.accesso },
      sezione_id: { prima: prima.sezione_id, dopo: campi.sezione_id },
      email_cambiata: email !== prima.email?.toLowerCase(),
    },
  });

  after(avvisaCorsi);
  revalidatePath("/gestione/persone");
  return { ok: true };
}

const nuova = z.object({
  nome: z.string().trim().min(1),
  cognome: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email(),
  accesso: z.enum(["aspirante", "arbitro", "collaboratore", "non_attivo"]),
  sezione_id: z.string().uuid().nullable(),
});

/** Nuova persona nell'elenco, con il suo account (come il caricamento iniziale). Le app la ricevono all'invio successivo. */
export async function aggiungiPersona(dati: z.input<typeof nuova>): Promise<EsitoCambio> {
  const { utente, admin } = await amministratore();
  if (!utente || !admin) return { ok: false, motivo: "Solo l'amministratore può cambiare l'elenco." };
  const esito = nuova.safeParse(dati);
  if (!esito.success) return { ok: false, motivo: "Dati non validi: servono nome, cognome ed email." };
  const p = esito.data;

  const db = clientAdmin();
  // Escape di % e _: in ilike sono caratteri jolly.
  const { data: doppie, error: errDoppie } = await db.from("persona").select("id").ilike("email", p.email.replace(/[\\%_]/g, "\\$&")).limit(1);
  if (errDoppie) return { ok: false, motivo: "Controllo dei doppioni non riuscito, riprova." };
  if (doppie.length) return { ok: false, motivo: "Questa email è già nell'elenco: cerca la persona e modificala." };

  let utenteId = (await trovaAccountPerEmail(p.email))?.id;
  if (!utenteId) {
    const { data, error } = await db.auth.admin.createUser({ email: p.email, email_confirm: true });
    if (error) {
      console.error("Account non creato:", error.message);
      return { ok: false, motivo: "Account non creato." };
    }
    utenteId = data.user.id;
  }
  const { data: creata, error } = await db.from("persona").insert({ ...p, utente_id: utenteId }).select("id").single();
  if (error) {
    console.error("Persona non creata:", error.message);
    return { ok: false, motivo: "Salvataggio non riuscito." };
  }
  await db.from("audit_log").insert({
    utente_id: utente.id,
    azione: "persona_aggiunta",
    tabella: "persona",
    record_id: creata.id,
    dettagli: { dal: "sito", accesso: p.accesso, sezione_id: p.sezione_id },
  });

  after(avvisaCorsi);
  revalidatePath("/gestione/persone");
  return { ok: true };
}
