import { IconaFreccia } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { Provvisorio } from "@/componenti/provvisorio";

export const metadata = { title: "Chi siamo" };

export default function ChiSiamo() {
  return (
    <main>
      <Intestazione occhiello="Il Comitato" titolo="Chi siamo" />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Provvisorio />
        <div className="space-y-5 text-lg leading-relaxed text-zinc-700">
          <p className="font-titoli text-2xl font-semibold leading-snug text-blu-scuro">
            Il Comitato Regionale Arbitri Rugby Veneto cura la formazione, la designazione e la crescita degli
            arbitri di rugby della regione.
          </p>
          <p>
            Opera attraverso cinque sezioni (Padova, Rovigo, San Donà, Treviso, Verona) e segue gli arbitri dai
            primi corsi fino alle partite dei campionati regionali.
          </p>
        </div>
        <a href="/diventa-arbitro" className="mt-10 inline-flex items-center gap-2 font-titoli text-xl font-bold uppercase text-blu hover:text-blu-scuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
          Scopri come diventare arbitro <IconaFreccia />
        </a>
      </div>
    </main>
  );
}
