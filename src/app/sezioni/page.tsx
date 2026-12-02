import { Provvisorio } from "@/componenti/provvisorio";
import { SEZIONI } from "@/lib/contenuti";

export const metadata = { title: "Sezioni" };

export default function Sezioni() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Provvisorio />
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Sezioni</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {SEZIONI.map((s) => (
          <li key={s.id} id={s.id} className="scroll-mt-4 rounded border border-zinc-300 p-4">
            <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">{s.nome}</h2>
            <p className="mt-1 text-zinc-600">{s.descrizione}</p>
            {s.referente && <p className="mt-2 text-sm text-zinc-700">Referente: {s.referente}</p>}
            {s.email && (
              <p className="mt-1 text-sm">
                <a className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={`mailto:${s.email}`}>
                  {s.email}
                </a>
              </p>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
