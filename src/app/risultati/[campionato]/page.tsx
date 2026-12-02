import { notFound } from "next/navigation";
import { DatiNonDisponibili } from "@/componenti/dati-non-disponibili";
import { RigaPartita } from "@/componenti/riga-partita";
import { perGirone } from "@/lib/partita";
import { campionati, classifica, partite } from "@/lib/risultati";

export async function generateMetadata({ params }: { params: Promise<{ campionato: string }> }) {
  const { campionato: id } = await params;
  return { title: (await campionati())?.find((x) => x.id === id)?.nome ?? "Risultati" };
}

export default async function Campionato({ params }: { params: Promise<{ campionato: string }> }) {
  const { campionato: id } = await params;
  const lista = await campionati();
  const c = lista?.find((x) => x.id === id);
  if (lista && !c) notFound();
  const [righe, gare] = await Promise.all([c?.classificaAttiva ? classifica(id) : null, partite(id)]);
  const cella = "px-2 py-1 text-right";
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide break-words text-blu-scuro">{c?.nome ?? "Campionato"}</h1>
      {!lista && <DatiNonDisponibili />}
      {c?.classificaAttiva && (
        <section className="mt-8">
          <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">Classifica</h2>
          {righe === null ? <DatiNonDisponibili /> : perGirone(righe).map((g) => (
            <div key={g.girone} className="mt-4 overflow-x-auto">
              {g.girone !== "" && <h3 className="font-semibold text-blu-scuro">Girone {g.girone}</h3>}
              <table className="mt-1 w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-300 text-zinc-600">
                    <th className={cella}>Pos</th><th className="px-2 py-1 text-left">Squadra</th>
                    <th className={cella}>G</th><th className={cella}>V</th><th className={cella}>N</th><th className={cella}>P</th>
                    <th className={`${cella} hidden sm:table-cell`}>PF</th><th className={`${cella} hidden sm:table-cell`}>PS</th>
                    <th className={`${cella} hidden sm:table-cell`}>BM</th><th className={`${cella} hidden sm:table-cell`}>BS</th>
                    <th className={`${cella} hidden sm:table-cell`}>Pen</th><th className={cella}>Punti</th>
                  </tr>
                </thead>
                <tbody>
                  {g.righe.map((r) => (
                    <tr key={r.squadra} className="border-b border-zinc-200">
                      <td className={cella}>{r.posizione}</td><td className="px-2 py-1">{r.squadra}</td>
                      <td className={cella}>{r.giocate}</td><td className={cella}>{r.vinte}</td><td className={cella}>{r.pareggiate}</td><td className={cella}>{r.perse}</td>
                      <td className={`${cella} hidden sm:table-cell`}>{r.puntiFatti}</td><td className={`${cella} hidden sm:table-cell`}>{r.puntiSubiti}</td>
                      <td className={`${cella} hidden sm:table-cell`}>{r.bonusMete}</td><td className={`${cella} hidden sm:table-cell`}>{r.bonusSconfitta}</td>
                      <td className={`${cella} hidden sm:table-cell`}>{r.penalita ?? 0}</td><td className={`${cella} font-semibold`}>{r.punti}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </section>
      )}
      <section className="mt-8">
        <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">Partite</h2>
        {gare === null ? <DatiNonDisponibili /> : gare.length === 0 ? <p className="mt-3 text-zinc-700">Nessuna partita.</p> : (
          <ul className="mt-3 grid gap-3">
            {[...gare].sort((a, b) => b.data.localeCompare(a.data)).map((p) => (
              <RigaPartita key={p.id} p={p} conData />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
