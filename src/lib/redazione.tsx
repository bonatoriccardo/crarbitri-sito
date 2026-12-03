import { redirect } from "next/navigation";
import { configServer } from "@/lib/config";
import { clientServer } from "@/lib/supabase/server";

// Il ritorno dell'accesso vuole un indirizzo completo, non un percorso.
// Per le pagine della redazione: non entrato → accesso; non redattore → null.
export async function clienteRedazione(ritorno: string) {
  const supabase = await clientServer();
  const { data: utente } = await supabase.auth.getUser();
  if (!utente.user) redirect(`/accedi?ritorno=${encodeURIComponent(new URL(ritorno, configServer().SITO_URL).href)}`);
  const { data: si } = await supabase.rpc("sono_redattore");
  return si === true ? supabase : null;
}

export const NonRedattore = () => (
  <main className="mx-auto max-w-2xl px-4 py-12">
    <p className="leading-relaxed text-zinc-700">Non fai parte della redazione. Chiedi a Riccardo.</p>
  </main>
);
