import Link from "next/link";
import { DatiNonDisponibili } from "@/componenti/dati-non-disponibili";
import { raggruppa } from "@/lib/partita";
import { campionati } from "@/lib/risultati";

export const metadata = { title: "Risultati" };

export default async function Risultati() {
  const lista = await campionati();
  const categorie = raggruppa(lista ?? [], (c) => c.categoria ?? "Altri campionati");
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Risultati</h1>
      {lista === null ? <DatiNonDisponibili /> : lista.length === 0 ? <p className="mt-8 text-zinc-700">Nessun campionato in corso.</p> : categorie.map(([categoria, cs]) => (
        <section key={categoria} className="mt-8">
          <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">{categoria}</h2>
          <ul className="mt-3 grid gap-2">
            {cs.map((c) => (
              <li key={c.id}>
                <Link className="block rounded border border-zinc-300 p-3 text-blu underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={`/risultati/${encodeURIComponent(c.id)}`}>
                  {c.nome}{c.stagione ? ` (${c.stagione})` : ""}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
