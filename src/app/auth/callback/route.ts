import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { clientServer } from "@/lib/supabase/server";
import { collegaPersonaAUtente } from "@/lib/collegamento";
import { configServer } from "@/lib/config";
import { inElenco } from "@/lib/auth";
import { ritornoSicuro } from "@/lib/ritorno";

/**
 * Ritorno dall'accesso con Google.
 *
 * Supabase rimanda qui con un codice temporaneo, che va scambiato con una
 * sessione. Il percorso e' distinto da quello del link magico perche' il
 * meccanismo e' diverso: li' un codice monouso via email, qui uno scambio
 * con il fornitore di identita'.
 */
export async function GET(richiesta: NextRequest) {
  const parametri = richiesta.nextUrl.searchParams;
  const codice = parametri.get("code");
  const ritorno = ritornoSicuro(parametri.get("ritorno"), configServer().SITO_URL);
  const aReplica = `&ritorno=${encodeURIComponent(ritorno)}`;

  // Google rimanda un errore anche quando l'utente annulla: non e' un guasto.
  if (parametri.get("error")) {
    redirect(`/accedi?errore=google_annullato${aReplica}`);
  }
  if (!codice) {
    redirect(`/accedi?errore=link_incompleto${aReplica}`);
  }

  const supabase = await clientServer();
  const { error } = await supabase.auth.exchangeCodeForSession(codice);
  if (error) {
    console.error("Scambio del codice Google fallito:", error.message);
    redirect(`/accedi?errore=google_fallito${aReplica}`);
  }

  // Come per il codice via email: entra solo chi è nell'elenco e non è «non attivo».
  const { data } = await supabase.auth.getUser();
  if (!(await inElenco(data.user?.email ?? ""))) {
    await supabase.auth.signOut();
    redirect(`/accedi?errore=non_in_elenco${aReplica}`);
  }

  await collegaPersonaAUtente();

  redirect(ritorno);
}
