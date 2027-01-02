import Link from "next/link";
import { IconaFischietto } from "@/componenti/icone";
import { dataArticolo, urlFoto, type Articolo } from "@/lib/articoli";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-oro";

export function SchedaNotizia({ a, grande = false, Titolo = "h3" }: { a: Pick<Articolo, "id" | "indirizzo" | "titolo" | "riassunto" | "foto" | "pubblicato_il">; grande?: boolean; Titolo?: "h2" | "h3" }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-zinc-200 transition hover:shadow-md">
      <div className="aspect-[16/9] overflow-hidden bg-blu-scuro">
        {a.foto ? (
          <img src={urlFoto(a.foto)} alt="" loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
        ) : (
          <div aria-hidden="true" className="campo grid size-full place-items-center"><IconaFischietto className="size-20 text-oro-chiaro opacity-40" /></div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t-4 border-oro p-5">
        <p className="font-titoli text-sm font-semibold uppercase tracking-widest text-zinc-500">{dataArticolo(a.pubblicato_il)}</p>
        <Titolo className={`break-words font-titoli font-bold uppercase leading-tight text-blu-scuro ${grande ? "text-3xl" : "text-2xl"}`}>
          <Link className={`after:absolute after:inset-0 ${focus}`} href={`/notizie/${a.indirizzo}`}>{a.titolo}</Link>
        </Titolo>
        {a.riassunto && <p className="line-clamp-3 text-zinc-700">{a.riassunto}</p>}
      </div>
    </article>
  );
}
