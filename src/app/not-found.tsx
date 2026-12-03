import Link from "next/link";
import { Intestazione } from "@/componenti/intestazione";

export const metadata = { title: "Pagina non trovata" };

// Sostituisce la pagina 404 di Next.js, che è in inglese e senza la grafica del sito.
export default function NonTrovata() {
  return (
    <main>
      <Intestazione occhiello="Errore 404" titolo="Pagina non trovata" />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-zinc-700">L&apos;indirizzo non esiste o la pagina è stata spostata.</p>
        <Link href="/" className="mt-6 inline-block rounded-sm bg-oro px-5 py-2.5 font-titoli text-lg font-bold uppercase tracking-wide text-blu-notte hover:bg-oro-chiaro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
          Torna alla pagina iniziale
        </Link>
      </div>
    </main>
  );
}
