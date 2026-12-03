"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CorpoArticolo } from "@/componenti/corpo-articolo";
import type { Articolo } from "@/lib/articoli";
import { urlFoto } from "@/lib/testo-articolo";
import { ridimensiona } from "@/lib/foto";
import { clientBrowser } from "@/lib/supabase/client";
import { eliminaArticolo, salvaArticolo } from "./azioni";

const campo = "mt-1 w-full rounded border border-zinc-400 px-3 py-2";
const bottone = "rounded px-5 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro disabled:opacity-50";

export function ModuloArticolo({ articolo }: { articolo: Articolo | null }) {
  const router = useRouter();
  // L'id esiste prima del salvataggio: serve al percorso della foto.
  const [id] = useState(() => articolo?.id ?? crypto.randomUUID());
  const [titolo, setTitolo] = useState(articolo?.titolo ?? "");
  const [riassunto, setRiassunto] = useState(articolo?.riassunto ?? "");
  const [testo, setTesto] = useState(articolo?.testo ?? "");
  const [foto, setFoto] = useState<string | null>(articolo?.foto ?? null);
  const [stato, setStato] = useState(articolo?.stato ?? "bozza");
  const [messaggio, setMessaggio] = useState<{ ok: boolean; testo: string } | null>(null);
  const [conferma, setConferma] = useState(false);
  const [inCorso, avvia] = useTransition();
  const file = useRef<HTMLInputElement>(null);
  const [nuova, setNuova] = useState<string | null>(null);
  // Anteprima della foto appena scelta, prima del salvataggio.
  useEffect(() => () => { if (nuova) URL.revokeObjectURL(nuova); }, [nuova]);

  function invia(azione: "bozza" | "pubblica" | "ritira") {
    setMessaggio(null);
    avvia(async () => {
      let percorso = foto;
      const scelto = file.current?.files?.[0];
      if (scelto) {
        try {
          const blob = await ridimensiona(scelto);
          percorso = `${id}/${Date.now()}.${blob.type === "image/jpeg" ? "jpg" : "webp"}`;
          const { error } = await clientBrowser().storage.from("articoli").upload(percorso, blob, { contentType: blob.type });
          if (error) throw error;
        } catch {
          // Il testo scritto resta nel modulo.
          setMessaggio({ ok: false, testo: "La foto non è stata caricata. Il testo è al sicuro: riprova o togli la foto." });
          return;
        }
      }
      const dati = new FormData();
      dati.set("id", id);
      dati.set("titolo", titolo);
      dati.set("riassunto", riassunto);
      dati.set("testo", testo);
      dati.set("foto", percorso ?? "");
      dati.set("azione", azione);
      const esito = await salvaArticolo(dati);
      if (esito.errore) return setMessaggio({ ok: false, testo: esito.errore });
      setFoto(percorso);
      if (file.current) file.current.value = "";
      setNuova(null);
      setStato(azione === "pubblica" ? "pubblicato" : "bozza");
      setMessaggio({ ok: true, testo: azione === "pubblica" ? "Pubblicato." : azione === "ritira" ? "Ritirato: ora è una bozza." : "Bozza salvata." });
      // Un articolo nuovo prende il suo indirizzo, così un nuovo salvataggio lo aggiorna.
      if (!articolo) router.replace(`/redazione/articolo/${id}`);
    });
  }

  function elimina() {
    avvia(async () => {
      const esito = await eliminaArticolo(id);
      if (esito.errore) return setMessaggio({ ok: false, testo: esito.errore });
      router.push("/redazione");
    });
  }

  return (
    <div className="mt-6 grid gap-5">
      <label className="block font-semibold">Titolo
        <input className={campo} value={titolo} maxLength={200} onChange={(e) => setTitolo(e.target.value)} />
      </label>
      <label className="block font-semibold">Riassunto (massimo 400 caratteri)
        <textarea className={campo} rows={3} maxLength={400} value={riassunto} onChange={(e) => setRiassunto(e.target.value)} />
      </label>
      <label className="block font-semibold">Testo (una riga vuota separa i paragrafi)
        <textarea className={`${campo} min-h-64`} value={testo} onChange={(e) => setTesto(e.target.value)} />
      </label>
      <div>
        <label className="block font-semibold">Foto
          <input ref={file} type="file" accept="image/*" className={campo} onChange={(e) => { const f = e.target.files?.[0]; setNuova(f ? URL.createObjectURL(f) : null); }} />
        </label>
        {foto && (
          <p className="mt-2 text-sm text-zinc-700">
            Foto attuale: <img src={urlFoto(foto)} alt="" className="mt-1 max-h-32 rounded" />
            <button type="button" className="mt-1 underline" onClick={() => setFoto(null)}>Togli la foto</button>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {stato === "bozza" && <button type="button" disabled={inCorso} onClick={() => invia("bozza")} className={`${bottone} border border-blu text-blu`}>Salva bozza</button>}
        <button type="button" disabled={inCorso} onClick={() => invia("pubblica")} className={`${bottone} bg-blu text-white`}>{stato === "pubblicato" ? "Salva modifiche" : "Pubblica"}</button>
        {stato === "pubblicato" && <button type="button" disabled={inCorso} onClick={() => invia("ritira")} className={`${bottone} border border-zinc-400`}>Ritira</button>}
        {articolo && stato === "bozza" && (conferma ? (
          <button type="button" disabled={inCorso} onClick={elimina} className={`${bottone} bg-red-800 text-white`}>Conferma eliminazione</button>
        ) : (
          <button type="button" disabled={inCorso} onClick={() => setConferma(true)} className={`${bottone} border border-red-800 text-red-800`}>Elimina bozza</button>
        ))}
      </div>
      {messaggio && <p role={messaggio.ok ? "status" : "alert"} className={messaggio.ok ? "text-blu-scuro" : "text-red-800"}>{messaggio.testo}</p>}

      <section aria-label="Anteprima" className="border-t border-zinc-300 pt-6">
        <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">Anteprima</h2>
        <h3 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">{titolo}</h3>
        {(nuova || foto) && <img src={nuova ?? urlFoto(foto!)} alt="" className="mt-6 w-full rounded object-cover" />}
        <CorpoArticolo testo={testo} />
      </section>
    </div>
  );
}
