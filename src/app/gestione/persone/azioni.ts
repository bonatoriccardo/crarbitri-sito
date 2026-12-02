"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { amministratore, avvisaCorsi, cambiaEmailAccesso, type EsitoCambio } from "@/lib/elenco";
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
  const { data: prima } = await db.from("persona").select("accesso, sezione_id, email").eq("id", id).maybeSingle();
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
