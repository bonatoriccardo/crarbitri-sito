import Link from "next/link";
import { notFound } from "next/navigation";
import { CorpoArticolo } from "@/componenti/corpo-articolo";
import { IconaFreccia } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { articoloDa, dataArticolo, urlFoto } from "@/lib/articoli";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ indirizzo: string }> };

export async function generateMetadata({ params }: Props) {
  const a = await articoloDa((await params).indirizzo);
  if (!a) return { title: "Notizia non trovata" };
  const description = a.riassunto || undefined;
  return {
    title: a.titolo,
    description,
    openGraph: { type: "article", title: a.titolo, description, publishedTime: a.pubblicato_il ?? undefined, images: a.foto ? [urlFoto(a.foto)] : ["/opengraph-image"] },
  };
}

export default async function Notizia({ params }: Props) {
  const a = await articoloDa((await params).indirizzo);
  if (!a) notFound();
  return (
    <main>
      <Intestazione occhiello={dataArticolo(a.pubblicato_il)} titolo={a.titolo} sotto={a.riassunto || undefined} />
      <article className="mx-auto max-w-3xl px-4 pb-12">
        {a.foto && <img src={urlFoto(a.foto)} alt="" className="-mt-10 w-full rounded-sm object-cover shadow-lg" />}
        <div className="mt-8 text-lg">
          <CorpoArticolo testo={a.testo} />
        </div>
        <Link href="/notizie" className="mt-10 inline-flex items-center gap-2 font-titoli text-lg font-bold uppercase text-blu hover:text-blu-scuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
          <IconaFreccia className="size-5 rotate-180" /> Tutte le notizie
        </Link>
      </article>
    </main>
  );
}
