import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Avviso } from "@/componenti/avviso";
import { amministratore } from "@/lib/elenco";
import { clientAdmin } from "@/lib/supabase/admin";
import { ElencoPersone, type Persona } from "./elenco-persone";

export const dynamic = "force-dynamic";
export const metadata = { title: "Persone", robots: { index: false, follow: false } };

export default async function PaginaPersone() {
  const { utente, admin } = await amministratore();
  // Il ritorno dev'essere un indirizzo completo (ritornoSicuro): si torna sullo stesso host.
  if (!utente) redirect(`/accedi?ritorno=${encodeURIComponent(`https://${(await headers()).get("host")}/gestione/persone`)}`);
  if (!admin) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <Avviso tono="attenzione" titolo="Pagina riservata">
          L&apos;elenco delle persone lo gestisce l&apos;amministratore.
        </Avviso>
      </main>
    );
  }

  const db = clientAdmin();
  // shortcut: lettura unica (limite 1000 righe di Supabase), da paginare oltre ~1000 persone.
  const [{ data: persone, error }, { data: sezioni }] = await Promise.all([
    db
      .from("persona")
      .select("id, nome, cognome, email, accesso, sezione_id, risultati_utente_id, quiz_utente_id")
      .order("cognome")
      .order("nome")
      .limit(1000),
    db.from("sezione").select("id, nome").eq("attiva", true).order("ordine"),
  ]);
  if (error) throw new Error(`Elenco persone: ${error.message}`);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Persone</h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-zinc-700">
        L&apos;elenco unico: arbitri, collaboratori, non attivi e aspiranti. Qui decidi l&apos;accesso alle app, la
        sezione e l&apos;email con cui ognuno entra. I corsi restano nell&apos;Anagrafica di Corsi.
      </p>
      <ElencoPersone
        persone={(persone ?? []).map((p): Persona => ({
          id: p.id,
          nome: p.nome,
          cognome: p.cognome,
          email: p.email,
          accesso: p.accesso,
          sezione_id: p.sezione_id,
          in_risultati: Boolean(p.risultati_utente_id),
          in_quiz: Boolean(p.quiz_utente_id),
        }))}
        sezioni={sezioni ?? []}
      />
    </main>
  );
}
