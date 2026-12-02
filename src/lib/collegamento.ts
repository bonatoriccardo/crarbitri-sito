import "server-only";

import { clientAdmin } from "@/lib/supabase/admin";
import { clientServer } from "@/lib/supabase/server";

/**
 * Collega l'anagrafica di chi si e' iscritto alla sua utenza.
 *
 * L'iscrizione si compila senza autenticarsi, quindi la riga in `persona` nasce
 * senza `utente_id`. Il legame si crea al primo accesso, confrontando l'email
 * verificata dal link magico con quella indicata nel modulo: e' l'email il
 * punto in cui le due identita' si toccano.
 *
 * Si aggiornano solo le anagrafiche ancora scollegate, cosi' un cambio di
 * indirizzo email non puo' far scivolare la pratica di qualcun altro
 * sull'utenza sbagliata.
 */
export async function collegaPersonaAUtente() {
  const supabase = await clientServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return null;

  const admin = clientAdmin();
  const { data } = await admin
    .from("persona")
    .update({ utente_id: user.id })
    .eq("email", user.email.toLowerCase())
    .is("utente_id", null)
    .select("id")
    .maybeSingle();

  return data?.id ?? null;
}
