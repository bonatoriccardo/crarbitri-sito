import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { clientServer } from "@/lib/supabase/server";
import { collegaPersonaAUtente } from "@/lib/collegamento";
import { configServer } from "@/lib/config";
import { ritornoSicuro } from "@/lib/ritorno";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Entra",
  robots: { index: false, follow: false },
};

/**
 * Il pulsante che consuma il link: e' qui, e non all'apertura della pagina.
 *
 * Il link vale una volta sola, e i controlli antivirus delle caselle aziendali
 * e scolastiche lo aprono da soli prima della persona: se bastasse aprirlo per
 * consumarlo, chi clicca troverebbe «link scaduto». Un controllo automatico la
 * pagina la apre, ma il pulsante non lo preme.
 */
async function entra(modulo: FormData) {
  "use server";
  const tokenHash = modulo.get("token_hash")?.toString();
  const tipo = modulo.get("tipo")?.toString() as EmailOtpType | undefined;
  // I campi del modulo arrivano dal browser: si filtra anche qui.
  const ritorno = ritornoSicuro(
    modulo.get("destinazione")?.toString() ?? null,
    configServer().SITO_URL,
  );

  if (!tokenHash || !tipo) redirect(`/accedi?errore=link_incompleto&ritorno=${encodeURIComponent(ritorno)}`);

  const supabase = await clientServer();
  const { error } = await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash });

  // Scaduto o gia' usato: sono i due casi di gran lunga piu' frequenti.
  if (error) redirect(`/accedi?errore=link_scaduto&ritorno=${encodeURIComponent(ritorno)}`);

  // Chi si iscrive lo fa senza essere autenticato: la sua anagrafica nasce
  // scollegata da qualsiasi utenza. Al primo accesso le uniamo, altrimenti
  // troverebbe un'area personale vuota pur avendo un'iscrizione in corso.
  await collegaPersonaAUtente();

  redirect(ritorno);
}

export default async function Entra({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; tipo?: string; destinazione?: string }>;
}) {
  const { token_hash, tipo, destinazione } = await searchParams;

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Entra</h1>
      <form action={entra} className="mt-6">
        <input type="hidden" name="token_hash" value={token_hash ?? ""} />
        <input type="hidden" name="tipo" value={tipo ?? ""} />
        <input type="hidden" name="destinazione" value={destinazione ?? ""} />
        <button
          type="submit"
          className="rounded bg-blu-scuro px-6 py-3 font-semibold text-white hover:bg-blu"
        >
          Entra
        </button>
      </form>
    </main>
  );
}
