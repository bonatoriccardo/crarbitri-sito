import { IconaFreccia } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { CorpoArticolo } from "@/componenti/corpo-articolo";
import { Provvisorio } from "@/componenti/provvisorio";
import { corsiSospesi } from "@/lib/sospensione";
import { salvato, testiSalvati, testo, descrizione } from "@/lib/testi-sito";

export const generateMetadata = async () => ({ title: "Chi siamo", description: await descrizione("chi-siamo-sotto", "chi-siamo") });

export const dynamic = "force-dynamic";

export default async function ChiSiamo() {
  const t = await testiSalvati();
  return (
    <main>
      <Intestazione occhiello={testo(t, "chi-siamo-occhiello")} titolo={testo(t, "chi-siamo-titolo")} sotto={testo(t, "chi-siamo-sotto") || undefined} />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Provvisorio nascondi={salvato(t, "chi-siamo")} />
        <div className="text-lg">
          <CorpoArticolo testo={testo(t, "chi-siamo")} />
        </div>
        {!corsiSospesi() && (
          <a href="/diventa-arbitro" className="mt-10 inline-flex items-center gap-2 font-titoli text-xl font-bold uppercase text-blu hover:text-blu-scuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
            {testo(t, "chi-siamo-link")} <IconaFreccia />
          </a>
        )}
      </div>
    </main>
  );
}
