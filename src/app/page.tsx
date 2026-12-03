import Link from "next/link";
import { IconaEsterna, IconaFischietto, IconaFreccia, IconaPersone, IconaScuola } from "@/componenti/icone";
import { SchedaNotizia } from "@/componenti/scheda-notizia";
import { ultimiArticoli } from "@/lib/articoli";
import { RISULTATI_PUBBLICO, SEZIONI } from "@/lib/contenuti";

export const dynamic = "force-dynamic";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";
const occhiello = "font-titoli text-sm font-bold uppercase tracking-[0.25em] text-oro-scuro";
const titolo = "mt-1 font-titoli text-4xl font-extrabold uppercase leading-none text-blu-scuro sm:text-5xl";
const bottone = `inline-flex min-h-12 items-center gap-2 rounded-sm px-6 font-titoli text-xl font-bold uppercase tracking-wide transition-colors ${focus}`;

const COSA_FACCIAMO = [
  { Icona: IconaScuola, nome: "Formazione", testo: "Corsi per aspiranti arbitri e aggiornamento continuo per chi arbitra già." },
  { Icona: IconaFischietto, nome: "Designazioni", testo: "Gli arbitri per le partite dei campionati regionali, settimana dopo settimana." },
  { Icona: IconaPersone, nome: "Sezioni", testo: "Cinque sezioni sul territorio che seguono da vicino ogni arbitro." },
];

export default async function Home() {
  const articoli = await ultimiArticoli(3);
  return (
    <main>
      <section className="campo scalino text-white">
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-16 sm:pb-36 sm:pt-24">
          <p className="font-titoli text-sm font-bold uppercase tracking-[0.3em] text-oro-chiaro">Comitato Regionale Arbitri · Veneto</p>
          <h1 className="mt-4 max-w-4xl font-titoli text-6xl font-extrabold uppercase italic leading-[0.9] sm:text-8xl">
            Il rugby <span className="text-oro-chiaro">si arbitra</span> qui
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/80 sm:text-xl">
            Gli arbitri di rugby del Veneto: chi siamo, cosa facciamo e come entrare in squadra con noi.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="/diventa-arbitro" className={`${bottone} bg-oro text-blu-notte hover:bg-oro-chiaro`}>
              Diventa arbitro <IconaFreccia />
            </a>
            <a href={RISULTATI_PUBBLICO} className={`${bottone} border-2 border-white/60 text-white hover:border-white hover:bg-white/10`}>
              Risultati e designazioni <IconaEsterna className="size-5" />
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="cosa" className="mx-auto -mt-16 max-w-6xl px-4">
        <h2 id="cosa" className="sr-only">Cosa facciamo</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {COSA_FACCIAMO.map(({ Icona, nome, testo }) => (
            <li key={nome} className="relative rounded-sm bg-white p-6 shadow-lg ring-1 ring-zinc-200">
              <span className="grid size-12 place-items-center rounded-sm bg-blu-scuro text-oro-chiaro"><Icona /></span>
              <h3 className="mt-4 font-titoli text-2xl font-bold uppercase text-blu-scuro">{nome}</h3>
              <p className="mt-1 text-zinc-700">{testo}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="notizie" className="mx-auto max-w-6xl px-4 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={occhiello}>Dal Comitato</p>
            <h2 id="notizie" className={titolo}>Ultime notizie</h2>
          </div>
          {articoli.length > 0 && (
            <Link href="/notizie" className={`inline-flex items-center gap-2 font-titoli text-lg font-bold uppercase text-blu hover:text-blu-scuro ${focus}`}>
              Tutte le notizie <IconaFreccia />
            </Link>
          )}
        </div>
        {articoli.length === 0 ? (
          <p className="mt-8 rounded-sm bg-carta p-8 text-center text-lg text-zinc-700">Le prime notizie arrivano presto.</p>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {articoli.map((a) => <li key={a.id} className="flex"><SchedaNotizia a={a} /></li>)}
          </ul>
        )}
      </section>

      <section aria-labelledby="risultati" className="bg-carta">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-[1fr_auto]">
          <div>
            <p className={occhiello}>Ogni weekend</p>
            <h2 id="risultati" className={titolo}>Risultati, classifiche e designazioni</h2>
            <p className="mt-3 max-w-2xl text-lg text-zinc-700">
              Li raccolgono i nostri arbitri a fine partita e li trovi aggiornati nell&apos;app Risultati, aperta a tutti.
            </p>
          </div>
          <a href={RISULTATI_PUBBLICO} className={`${bottone} justify-self-start bg-blu-scuro text-white hover:bg-blu`}>
            Apri Risultati <IconaEsterna className="size-5" />
          </a>
        </div>
      </section>

      <section aria-labelledby="sezioni" className="mx-auto max-w-6xl px-4 py-20">
        <p className={occhiello}>Sul territorio</p>
        <h2 id="sezioni" className={titolo}>Le sezioni</h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SEZIONI.map((s) => (
            <li key={s.id}>
              <a
                href={`/sezioni#${s.id}`}
                className={`group flex h-28 items-end justify-between rounded-sm bg-blu-scuro p-4 text-white transition-colors hover:bg-blu ${focus}`}
              >
                <span className="font-titoli text-2xl font-extrabold uppercase leading-none">{s.nome}</span>
                <IconaFreccia className="size-5 text-oro-chiaro transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="diventa" className="campo text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-4 py-16">
          <div className="max-w-2xl">
            <h2 id="diventa" className="font-titoli text-4xl font-extrabold uppercase italic leading-none sm:text-5xl">
              Non serve aver giocato. <span className="text-oro-chiaro">Serve voglia di imparare.</span>
            </h2>
            <p className="mt-3 text-lg text-white/80">Ti accompagniamo dal primo corso alla prima partita.</p>
          </div>
          <a href="/diventa-arbitro" className={`${bottone} bg-oro text-blu-notte hover:bg-oro-chiaro`}>
            Scopri come iniziare <IconaFreccia />
          </a>
        </div>
      </section>
    </main>
  );
}
