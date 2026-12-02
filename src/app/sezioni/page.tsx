import { IconaPosta } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { Provvisorio } from "@/componenti/provvisorio";
import { SEZIONI } from "@/lib/contenuti";

export const metadata = { title: "Sezioni" };

export default function Sezioni() {
  return (
    <main>
      <Intestazione occhiello="Sul territorio" titolo="Le sezioni" sotto="Cinque sezioni, vicine agli arbitri e alle società di tutta la regione." />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Provvisorio />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SEZIONI.map((s, i) => (
            <li key={s.id} id={s.id} className="scroll-mt-28 rounded-sm bg-white shadow-sm ring-1 ring-zinc-200">
              <div className="flex items-baseline justify-between border-b-4 border-oro bg-blu-scuro px-5 py-4 text-white">
                <h2 className="font-titoli text-3xl font-extrabold uppercase leading-none">{s.nome}</h2>
                <span aria-hidden="true" className="font-titoli text-3xl font-extrabold italic text-white/20">0{i + 1}</span>
              </div>
              <div className="p-5">
                <p className="text-zinc-700">{s.descrizione}</p>
                {s.referente && <p className="mt-3 text-sm text-zinc-700"><span className="font-semibold">Referente:</span> {s.referente}</p>}
                {s.email && (
                  <a className="mt-3 inline-flex items-center gap-2 text-blu underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={`mailto:${s.email}`}>
                    <IconaPosta className="size-5" /> {s.email}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
