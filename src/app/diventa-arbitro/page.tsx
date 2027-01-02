import { notFound } from "next/navigation";
import { IconaFreccia } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { Provvisorio } from "@/componenti/provvisorio";
import { corsiSospesi } from "@/lib/sospensione";
import { salvato, testiSalvati, testo, descrizione } from "@/lib/testi-sito";

export const generateMetadata = async () => {
  if (corsiSospesi()) notFound();
  return { title: "Diventa arbitro", description: await descrizione("diventa-arbitro") };
};


export const dynamic = "force-dynamic";

export default async function DiventaArbitro() {
  if (corsiSospesi()) notFound();
  const t = await testiSalvati();
  // Letta direttamente: configServer() fallisce se mancano le variabili della posta, e questa pagina è pubblica.
  const corsi = process.env.CORSI_URL;
  return (
    <main>
      <Intestazione
        occhiello={testo(t, "diventa-arbitro-occhiello")}
        titolo={testo(t, "diventa-arbitro-titolo")}
        sotto={testo(t, "diventa-arbitro")}
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Provvisorio nascondi={salvato(t, "diventa-arbitro")} />
        <ol className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <li key={n} className="rounded-sm bg-white p-6 shadow-sm ring-1 ring-zinc-200">
              <span aria-hidden="true" className="font-titoli text-6xl font-extrabold italic leading-none text-oro">{n}</span>
              <h2 className="mt-2 font-titoli text-2xl font-bold uppercase text-blu-scuro">{testo(t, `diventa-passo-${n}-titolo`)}</h2>
              <p className="mt-1 text-zinc-700">{testo(t, `diventa-passo-${n}-testo`)}</p>
            </li>
          ))}
        </ol>
        {corsi && (
          <a
            href={corsi}
            className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-sm bg-oro px-6 font-titoli text-xl font-bold uppercase tracking-wide text-blu-notte transition-colors hover:bg-oro-chiaro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro"
          >
            {testo(t, "diventa-bottone")} <IconaFreccia />
          </a>
        )}
      </div>
    </main>
  );
}
