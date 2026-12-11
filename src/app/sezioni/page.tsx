import { IconaPosta } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { Provvisorio } from "@/componenti/provvisorio";
import { SEZIONI } from "@/lib/contenuti";
import { salvato, testiSalvati, testo, descrizione } from "@/lib/testi-sito";

export const generateMetadata = async () => ({ title: "Sezioni", description: await descrizione("sezioni-sotto") });

export const dynamic = "force-dynamic";

export default async function Sezioni() {
  const t = await testiSalvati();
  return (
    <main>
      <Intestazione occhiello={testo(t, "sezioni-occhiello")} titolo={testo(t, "sezioni-titolo")} sotto={testo(t, "sezioni-sotto") || undefined} />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Provvisorio nascondi={SEZIONI.every((s) => salvato(t, `sezione-${s.id}`))} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SEZIONI.map((s, i) => {
            const referente = testo(t, `sezione-${s.id}-referente`);
            const email = testo(t, `sezione-${s.id}-email`);
            return (
            <li key={s.id} id={s.id} className="scroll-mt-28 rounded-sm bg-white shadow-sm ring-1 ring-zinc-200">
              <div className="flex items-baseline justify-between border-b-4 border-oro bg-blu-scuro px-5 py-4 text-white">
                <h2 className="font-titoli text-3xl font-extrabold uppercase leading-none">{s.nome}</h2>
                <span aria-hidden="true" className="font-titoli text-3xl font-extrabold italic text-white/20">0{i + 1}</span>
              </div>
              <div className="p-5">
                <p className="whitespace-pre-line text-zinc-700">{testo(t, `sezione-${s.id}`)}</p>
                {referente && <p className="mt-3 text-sm text-zinc-700"><span className="font-semibold">Referente:</span> {referente}</p>}
                {email && (
                  <a className="mt-3 inline-flex items-center gap-2 text-blu underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={`mailto:${email}`}>
                    <IconaPosta className="size-5" /> {email}
                  </a>
                )}
              </div>
            </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
