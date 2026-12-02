"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SEZIONI } from "@/lib/contenuti";
import { dataIt } from "@/lib/partita";
import type { DesignazioneNazionale } from "@/lib/nazionali";
import { eliminaNazionale, salvaNazionale } from "./azioni";

const campo = "mt-1 w-full rounded border border-zinc-400 px-3 py-2";

export function ModuloNazionali({ elenco }: { elenco: DesignazioneNazionale[] }) {
  const router = useRouter();
  const modulo = useRef<HTMLFormElement>(null);
  const [errore, setErrore] = useState("");
  const [inCorso, avvia] = useTransition();

  const esegui = (f: () => Promise<{ errore?: string }>, dopo?: () => void) =>
    avvia(async () => {
      const esito = await f();
      setErrore(esito.errore ?? "");
      if (!esito.errore) { dopo?.(); router.refresh(); }
    });

  return (
    <>
      {elenco.length > 0 && (
        <ul className="mt-3 grid gap-2">
          {elenco.map((n) => (
            <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-zinc-300 p-3">
              <span className="capitalize">{dataIt(n.data)} · {n.partita} · {n.ruolo}: {n.arbitro} ({n.sezione})</span>
              <button type="button" aria-label={`Elimina ${n.partita}`} disabled={inCorso} onClick={() => esegui(() => eliminaNazionale(n.id))} className="text-red-800 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">Elimina</button>
            </li>
          ))}
        </ul>
      )}
      <form ref={modulo} onSubmit={(e) => { e.preventDefault(); const dati = new FormData(e.currentTarget); esegui(() => salvaNazionale(dati), () => modulo.current?.reset()); }} className="mt-4 grid gap-3">
        <label className="font-semibold">Data<input name="data" type="date" required className={campo} /></label>
        <label className="font-semibold">Campionato<input name="campionato" required maxLength={120} className={campo} /></label>
        <label className="font-semibold">Partita<input name="partita" required maxLength={200} className={campo} /></label>
        <label className="font-semibold">Ruolo<input name="ruolo" required maxLength={60} defaultValue="Arbitro" className={campo} /></label>
        <label className="font-semibold">Arbitro<input name="arbitro" required maxLength={120} className={campo} /></label>
        <label className="font-semibold">Sezione
          <select name="sezione" required className={campo}>
            {SEZIONI.map((s) => <option key={s.id}>{s.nome}</option>)}
          </select>
        </label>
        {errore && <p role="alert" className="text-red-800">{errore}</p>}
        <button disabled={inCorso} className="justify-self-start rounded bg-blu px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro disabled:opacity-50">Aggiungi</button>
      </form>
    </>
  );
}
