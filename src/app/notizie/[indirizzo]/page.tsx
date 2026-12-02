import { notFound } from "next/navigation";
import { CorpoArticolo } from "@/componenti/corpo-articolo";
import { articoloDa, dataArticolo, urlFoto } from "@/lib/articoli";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ indirizzo: string }> };

export async function generateMetadata({ params }: Props) {
  const a = await articoloDa((await params).indirizzo);
  return a ? { title: a.titolo, description: a.riassunto || undefined } : { title: "Notizie" };
}

export default async function Notizia({ params }: Props) {
  const a = await articoloDa((await params).indirizzo);
  if (!a) notFound();
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide break-words text-blu-scuro">{a.titolo}</h1>
      <p className="mt-1 text-sm text-zinc-600">{dataArticolo(a.pubblicato_il)}</p>
      {a.foto && <img src={urlFoto(a.foto)} alt="" className="mt-6 w-full rounded object-cover" />}
      <CorpoArticolo testo={a.testo} />
    </main>
  );
}
