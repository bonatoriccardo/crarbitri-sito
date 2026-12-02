import Link from "next/link";
import { dataArticolo, ultimiArticoli, urlFoto } from "@/lib/articoli";

export const metadata = { title: "Notizie" };
export const dynamic = "force-dynamic";

export default async function Notizie() {
  const lista = await ultimiArticoli(50);
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Notizie</h1>
      {lista.length === 0 ? <p className="mt-8 text-zinc-700">Ancora nessuna notizia.</p> : (
        <ul className="mt-8 grid gap-4">
          {lista.map((a) => (
            <li key={a.id} className="rounded border border-zinc-300 p-4">
              {a.foto && <img src={urlFoto(a.foto)} alt="" loading="lazy" className="mb-3 w-full rounded object-cover" />}
              <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">
                <Link className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={`/notizie/${a.indirizzo}`}>{a.titolo}</Link>
              </h2>
              <p className="mt-1 text-sm text-zinc-600">{dataArticolo(a.pubblicato_il)}</p>
              {a.riassunto && <p className="mt-2 text-zinc-700">{a.riassunto}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
