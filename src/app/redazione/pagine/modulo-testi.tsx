"use client";

import { useState, useTransition } from "react";
import type { Testi, VoceTesto } from "@/lib/testi-sito";
import { salvaTesti } from "../azioni";

const campo = "mt-1 w-full rounded border border-zinc-400 px-3 py-2";

export function ModuloTesti({ gruppi, salvati }: { gruppi: { titolo: string; voci: VoceTesto[] }[]; salvati: Testi }) {
  const [messaggio, setMessaggio] = useState<{ ok: boolean; testo: string } | null>(null);
  const [inCorso, avvia] = useTransition();
  return (
    <form
      className="mt-6 grid gap-8"
      action={(dati) => avvia(async () => {
        const esito = await salvaTesti(dati);
        setMessaggio(esito.errore ? { ok: false, testo: esito.errore } : { ok: true, testo: "Salvato: le pagine sono aggiornate." });
      })}
    >
      {gruppi.map((g) => (
        <fieldset key={g.titolo} className="rounded border border-zinc-300 p-4">
          <legend className="px-1 font-titoli text-xl font-bold uppercase text-blu-scuro">{g.titolo}</legend>
          <div className="grid gap-4">
            {g.voci.map((v) => (
              <label key={v.chiave} className="block">
                <span className="font-semibold">{v.etichetta}</span>
                {v.righe ? (
                  <textarea name={v.chiave} rows={v.righe} defaultValue={salvati[v.chiave] ?? v.predefinito} className={campo} />
                ) : (
                  <input name={v.chiave} type={v.chiave.endsWith("-email") ? "email" : "text"} defaultValue={salvati[v.chiave] ?? v.predefinito} className={campo} />
                )}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-zinc-200 bg-white py-3">
        <button disabled={inCorso} className="rounded bg-blu px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro disabled:opacity-50">
          {inCorso ? "Salvataggio…" : "Salva i testi"}
        </button>
        {messaggio && <p role="status" className={messaggio.ok ? "text-green-800" : "text-red-800"}>{messaggio.testo}</p>}
      </div>
    </form>
  );
}
