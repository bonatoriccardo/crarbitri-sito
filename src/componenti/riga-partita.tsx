import { arbitroPartita, dataIt, esitoPartita } from "@/lib/partita";
import type { Partita } from "@/lib/risultati";

export function RigaPartita({ p, conArbitro = false, conData = false }: { p: Partita; conArbitro?: boolean; conData?: boolean }) {
  const esito = esitoPartita(p);
  return (
    <li className="rounded border border-zinc-300 p-3">
      <p className="text-sm text-zinc-600">
        {conData ? `${dataIt(p.data)} · ` : ""}{p.campionatoNome}{p.fase ? ` · ${p.fase}` : ""}{p.ora ? ` · ore ${p.ora}` : ""}{p.campo ? ` · ${p.campo}` : ""}
      </p>
      <p className="mt-1 font-semibold text-blu-scuro">
        {p.squadraCasaNome} - {p.squadraTrasfertaNome}
        {esito && <span className="ml-2 rounded bg-blu-scuro px-2 py-0.5 text-sm text-white">{esito}</span>}
      </p>
      {p.dataOriginale && <p className="text-sm text-zinc-600">Data originale: {dataIt(p.dataOriginale)}</p>}
      {conArbitro && <p className="mt-1 text-sm text-zinc-700">Arbitro: {arbitroPartita(p)}</p>}
    </li>
  );
}
