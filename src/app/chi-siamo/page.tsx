import { Provvisorio } from "@/componenti/provvisorio";

export const metadata = { title: "Chi siamo" };

export default function ChiSiamo() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Provvisorio />
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Chi siamo</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-zinc-700">
        <p>
          Il Comitato Regionale Arbitri Rugby Veneto cura la formazione, la designazione e la crescita degli
          arbitri di rugby della regione.
        </p>
        <p>
          Opera attraverso cinque sezioni (Padova, Rovigo, San Donà, Treviso, Verona) e segue gli arbitri dai
          primi corsi fino alle partite dei campionati regionali.
        </p>
        <p>
          Chi vuole provare, anche senza aver mai giocato, può{" "}
          <a className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href="/diventa-arbitro">
            scoprire come diventare arbitro
          </a>
          .
        </p>
      </div>
    </main>
  );
}
