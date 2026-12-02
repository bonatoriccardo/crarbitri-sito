import Link from "next/link";
import { DatiNonDisponibili } from "@/componenti/dati-non-disponibili";
import { RigaPartita } from "@/componenti/riga-partita";
import { dataArticolo, ultimiArticoli, urlFoto } from "@/lib/articoli";
import { SEZIONI } from "@/lib/contenuti";
import { nellaSettimana, partite, settimana } from "@/lib/risultati";

export const dynamic = "force-dynamic";

const link = "underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";
const titoloBlocco = "font-titoli text-2xl font-bold uppercase text-blu-scuro";

export default async function Home() {
  const ora = new Date();
  const [articoli, tutte] = await Promise.all([ultimiArticoli(3), partite()]);
  const weekend = tutte && nellaSettimana(tutte, settimana(ora)).slice(0, 8);
  const scorsa = settimana(new Date(ora.getTime() - 7 * 86400000));
  const risultati = tutte && nellaSettimana(tutte, scorsa).filter((p) => p.stato === "giocata").slice(0, 8);
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro sm:text-5xl">
        Comitato Regionale Arbitri Rugby Veneto
      </h1>
      <p className="mt-3 text-lg text-zinc-700">
        Siamo il punto d&apos;incontro tra gli arbitri e chi ama il rugby: notizie, designazioni e risultati del Veneto.
      </p>

      {articoli.length > 0 && (
        <section className="mt-10">
          <h2 className={titoloBlocco}>Ultime notizie</h2>
          <ul className="mt-3 grid gap-4">
            {articoli.map((a) => (
              <li key={a.id} className="rounded border border-zinc-300 p-4">
                {a.foto && <img src={urlFoto(a.foto)} alt="" loading="lazy" className="mb-3 w-full rounded object-cover" />}
                <h3 className="font-titoli text-xl font-bold uppercase break-words text-blu-scuro">
                  <Link className={link} href={`/notizie/${a.indirizzo}`}>{a.titolo}</Link>
                </h3>
                <p className="mt-1 text-sm text-zinc-600">{dataArticolo(a.pubblicato_il)}</p>
                {a.riassunto && <p className="mt-2 text-zinc-700">{a.riassunto}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3"><Link className={link} href="/notizie">Tutte le notizie</Link></p>
        </section>
      )}

      <section className="mt-10">
        <h2 className={titoloBlocco}>Questo weekend</h2>
        {weekend === null ? <DatiNonDisponibili /> : weekend.length === 0 ? <p className="mt-3 text-zinc-700">Nessuna partita questa settimana.</p> : (
          <ul className="mt-3 grid gap-3">{weekend.map((p) => <RigaPartita key={p.id} p={p} conArbitro conData />)}</ul>
        )}
        <p className="mt-3"><Link className={link} href="/designazioni">Tutte le designazioni</Link></p>
      </section>

      <section className="mt-10">
        <h2 className={titoloBlocco}>Ultimi risultati</h2>
        {risultati === null ? <DatiNonDisponibili /> : risultati.length === 0 ? <p className="mt-3 text-zinc-700">Nessun risultato la settimana scorsa.</p> : (
          <ul className="mt-3 grid gap-3">{risultati.map((p) => <RigaPartita key={p.id} p={p} conData />)}</ul>
        )}
        <p className="mt-3"><Link className={link} href="/risultati">Tutti i risultati</Link></p>
      </section>

      <section className="mt-10 rounded border border-zinc-300 p-4">
        <h2 className={titoloBlocco}>Diventa arbitro</h2>
        <p className="mt-2 text-zinc-700">Non serve aver giocato: servono curiosità e voglia di imparare.</p>
        <p className="mt-3"><Link className={link} href="/diventa-arbitro">Scopri come iniziare</Link></p>
      </section>

      <section className="mt-10">
        <h2 className={titoloBlocco}>Sezioni</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {SEZIONI.map((s) => (
            <li key={s.id}>
              <Link className={`${link} inline-block rounded border border-zinc-300 px-3 py-1`} href={`/sezioni#${s.id}`}>{s.nome}</Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
