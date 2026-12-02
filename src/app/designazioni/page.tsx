import Link from "next/link";
import { DatiNonDisponibili } from "@/componenti/dati-non-disponibili";
import { RigaPartita } from "@/componenti/riga-partita";
import { nazionali } from "@/lib/nazionali";
import { dataIt, raggruppa } from "@/lib/partita";
import { nellaSettimana, partite, settimana } from "@/lib/risultati";

export const metadata = { title: "Designazioni" };

const spostaDi = (lunedi: string, giorni: number) =>
  new Date(new Date(`${lunedi}T12:00:00Z`).getTime() + giorni * 86400000).toISOString().slice(0, 10);

export default async function Designazioni({ searchParams }: { searchParams: Promise<{ settimana?: string | string[] }> }) {
  const chiesta = (await searchParams).settimana;
  // Una data valida mostra la sua settimana; un parametro non valido, la settimana corrente.
  const valida = typeof chiesta === "string" && /^\d{4}-\d{2}-\d{2}$/.test(chiesta) && !isNaN(Date.parse(chiesta));
  const s = settimana(valida ? new Date(`${chiesta}T12:00:00Z`) : new Date());
  const tutte = await partite();
  const gare = tutte && nellaSettimana(tutte, s);
  const naz = await nazionali(s);
  const giorni = raggruppa(gare ?? [], (p) => p.data);
  const freccia = "rounded border border-zinc-300 px-3 py-1 text-blu underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Designazioni</h1>
      <p className="mt-2 text-zinc-700">Da {dataIt(s.lunedi)} a {dataIt(s.domenica)}</p>
      <nav aria-label="Cambia settimana" className="mt-4 flex justify-between">
        <Link className={freccia} href={`/designazioni?settimana=${spostaDi(s.lunedi, -7)}`}>← Settimana precedente</Link>
        <Link className={freccia} href={`/designazioni?settimana=${spostaDi(s.lunedi, 7)}`}>Settimana successiva →</Link>
      </nav>
      <section className="mt-8">
        <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">Regionali</h2>
        {gare === null ? <DatiNonDisponibili /> : gare.length === 0 ? <p className="mt-3 text-zinc-700">Nessuna partita in questa settimana.</p> : giorni.map(([giorno, ps]) => (
          <div key={giorno} className="mt-4">
            <h3 className="font-semibold capitalize text-blu-scuro">{dataIt(giorno)}</h3>
            <ul className="mt-2 grid gap-3">{ps.map((p) => <RigaPartita key={p.id} p={p} conArbitro />)}</ul>
          </div>
        ))}
      </section>
      <section className="mt-10">
        <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">Nazionali</h2>
        {naz === null ? <DatiNonDisponibili /> : naz.length === 0 ? <p className="mt-3 text-zinc-700">Nessuna designazione nazionale questa settimana.</p> : (
          <ul className="mt-3 grid gap-3">
            {naz.map((n) => (
              <li key={n.id} className="rounded border border-zinc-300 p-3">
                <p className="text-sm capitalize text-zinc-600">{dataIt(n.data)} · {n.campionato}</p>
                <p className="font-semibold text-blu-scuro">{n.partita}</p>
                <p className="text-zinc-700">{n.ruolo}: {n.arbitro} ({n.sezione})</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
