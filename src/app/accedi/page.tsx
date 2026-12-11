import { redirect } from "next/navigation";
import { Avviso } from "@/componenti/avviso";
import { ModuloAccesso } from "./modulo-accesso";
import { APP } from "@/lib/app-personali";
import { DURATA_LINK } from "@/lib/auth";
import { configServer } from "@/lib/config";
import { ritornoSicuro } from "@/lib/ritorno";
import { clientServer } from "@/lib/supabase/server";

const NASCOSTA = { index: false, follow: false };

// Chi apre il link di un'app senza essere dentro arriva qui: l'anteprima su WhatsApp
// parla dell'app (Quiz, Risultati...) e non di una generica pagina «Accedi».
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ ritorno?: string }> }) {
  const ritorno = (await searchParams).ritorno;
  const host = (u?: string) => { try { return u && new URL(u).host; } catch { return undefined; } };
  const indirizzi = process.env as Record<string, string | undefined>;
  const app = ritorno ? APP.find((a) => host(indirizzi[a.chiave]) === host(ritorno)) : undefined;
  if (!app) return { title: "Accedi", robots: NASCOSTA };
  const description = `${app.descrizione} Entra con l'account del Comitato: ti arriva un codice via email.`;
  return { title: app.nome, description, robots: NASCOSTA, openGraph: { siteName: "Comitato Regionale Arbitri Rugby Veneto", locale: "it_IT", type: "website", title: `${app.nome} · Arbitri Rugby Veneto`, description, images: [{ url: `/anteprima/${app.slug}`, width: 1200, height: 630 }] } };
}

const MESSAGGI: Record<string, string> = {
  link_scaduto:
    `Il link non è più valido: vale ${DURATA_LINK} e può essere usato una sola volta. Richiedine uno nuovo.`,
  link_incompleto:
    "Il link sembra incompleto. Può succedere se il programma di posta lo ha spezzato: prova a richiederne uno nuovo.",
  google_annullato: "Accesso con Google interrotto. Puoi riprovare o usare il codice via email.",
  google_fallito:
    "L'accesso con Google non è riuscito. Riprova, oppure entra con il codice via email.",
  non_in_elenco:
    "L'email di questo account Google non è quella che il Comitato ha in elenco. Se sei già arbitro, entra con il codice: scrivi qui sopra la tua email federale (@federugby.it). Se vuoi diventare arbitro, iscriviti a un corso dalla pagina «Diventa arbitro».",
};

export default async function PaginaAccesso({
  searchParams,
}: {
  searchParams: Promise<{ errore?: string; ritorno?: string }>;
}) {
  const parametri = await searchParams;
  // Il ritorno lo può scrivere chiunque: si filtra qui, una volta, e il
  // resto della pagina riceve solo il valore già sicuro.
  const ritorno = ritornoSicuro(parametri.ritorno ?? null, configServer().SITO_URL);

  // Già dentro (anche con la sessione da rinnovare, il proxy l'ha appena
  // rinnovata): niente modulo. getUser e non getClaims: chiede a Supabase,
  // come fa Corsi. Con una sessione revocata ma un pass non ancora scaduto,
  // getClaims direbbe «dentro», Corsi «fuori», e si rimbalzerebbe all'infinito.
  const supabase = await clientServer();
  const { data } = await supabase.auth.getUser();
  if (data.user) redirect(ritorno);

  const avviso = parametri.errore ? MESSAGGI[parametri.errore] : undefined;

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Accedi</h1>
      <p className="mt-3 leading-relaxed text-zinc-600">
        Inserisci la tua email: ti mandiamo un codice da digitare. Non serve
        nessuna password, e lo stesso accesso vale per tutte le app del Comitato.
      </p>

      {avviso && (
        <div className="mt-6">
          <Avviso tono="attenzione">{avviso}</Avviso>
        </div>
      )}

      <ModuloAccesso ritorno={ritorno} durata={DURATA_LINK} />
    </main>
  );
}
