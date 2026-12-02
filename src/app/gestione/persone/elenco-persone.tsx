"use client";

import { useMemo, useState, useTransition } from "react";
import { aggiungiPersona, salvaPersona } from "./azioni";

type Accesso = "aspirante" | "arbitro" | "collaboratore" | "non_attivo";
type Sezione = { id: string; nome: string };
export type Persona = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  accesso: Accesso;
  sezione_id: string | null;
  in_risultati: boolean;
  in_quiz: boolean;
};

const ETICHETTA: Record<Accesso, string> = {
  arbitro: "Arbitro",
  collaboratore: "Collaboratore",
  aspirante: "Aspirante",
  non_attivo: "Non attivo",
};
const COLORE: Record<Accesso, string> = {
  arbitro: "bg-blu text-white",
  collaboratore: "bg-oro text-blu-scuro",
  aspirante: "bg-zinc-200 text-zinc-800",
  non_attivo: "bg-zinc-100 text-zinc-500",
};
const campo = "mt-1 w-full rounded border border-zinc-300 px-3 py-2";

export function ElencoPersone({ persone, sezioni }: { persone: Persona[]; sezioni: Sezione[] }) {
  const [cerca, setCerca] = useState("");
  const [accesso, setAccesso] = useState<string>("tutti");
  const [sezione, setSezione] = useState<string>("tutte");
  const nomeSezione = useMemo(() => new Map(sezioni.map((s) => [s.id, s.nome])), [sezioni]);

  const visibili = useMemo(() => {
    const q = cerca.trim().toLowerCase();
    return persone.filter(
      (p) =>
        (accesso === "tutti" || p.accesso === accesso) &&
        (sezione === "tutte" || (sezione === "nessuna" ? !p.sezione_id : p.sezione_id === sezione)) &&
        (q === "" || `${p.cognome} ${p.nome} ${p.email}`.toLowerCase().includes(q)),
    );
  }, [persone, cerca, accesso, sezione]);

  return (
    <div className="mt-8 space-y-6">
      <Aggiungi sezioni={sezioni} />
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <label className="block text-sm">
          <span className="font-medium text-zinc-700">Cerca</span>
          <input value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="Nome, cognome o email" className={campo} />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-zinc-700">Accesso</span>
          <select value={accesso} onChange={(e) => setAccesso(e.target.value)} className={campo}>
            <option value="tutti">Tutti</option>
            {Object.entries(ETICHETTA).map(([v, t]) => (
              <option key={v} value={v}>
                {t} ({persone.filter((p) => p.accesso === v).length})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-medium text-zinc-700">Sezione</span>
          <select value={sezione} onChange={(e) => setSezione(e.target.value)} className={campo}>
            <option value="tutte">Tutte</option>
            {sezioni.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
            <option value="nessuna">Senza sezione ({persone.filter((p) => !p.sezione_id).length})</option>
          </select>
        </label>
      </div>

      <p className="text-sm text-zinc-600">
        {visibili.length} di {persone.length} persone
      </p>

      <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
        {visibili.map((p) => (
          <Riga key={p.id} persona={p} sezioni={sezioni} sezione={p.sezione_id ? nomeSezione.get(p.sezione_id) : undefined} />
        ))}
      </ul>
    </div>
  );
}

function Riga({ persona: p, sezioni, sezione }: { persona: Persona; sezioni: Sezione[]; sezione?: string }) {
  const [aperto, setAperto] = useState(false);
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-semibold text-blu-scuro">
          {p.cognome} {p.nome}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORE[p.accesso]}`}>{ETICHETTA[p.accesso]}</span>
        <span className="text-sm text-zinc-600">{sezione ?? "senza sezione"}</span>
        <span className="min-w-0 break-all text-sm text-zinc-600">{p.email}</span>
        <span className="text-xs text-zinc-500">
          {[p.in_risultati && "Risultati", p.in_quiz && "Quiz"].filter(Boolean).join(" · ")}
        </span>
        {!aperto && (
          <button onClick={() => setAperto(true)} className="ml-auto text-sm font-semibold text-blu underline underline-offset-2">
            Modifica
          </button>
        )}
      </div>
      {aperto && <Modifica persona={p} sezioni={sezioni} chiudi={() => setAperto(false)} />}
    </li>
  );
}

/** Accesso, sezione ed email di accesso; il server ricontrolla che sia l'amministratore. */
function Modifica({ persona, sezioni, chiudi }: { persona: Persona; sezioni: Sezione[]; chiudi: () => void }) {
  const [accesso, setAccesso] = useState<Accesso>(persona.accesso);
  const [sezioneId, setSezioneId] = useState(persona.sezione_id ?? "");
  const [email, setEmail] = useState(persona.email);
  const [errore, setErrore] = useState<string | null>(null);
  const [serveConferma, setServeConferma] = useState(false);
  const [inCorso, avvia] = useTransition();
  const emailCambiata = email.trim().toLowerCase() !== persona.email.toLowerCase();

  const salva = (unisci: boolean) =>
    avvia(async () => {
      setErrore(null);
      const esito = await salvaPersona({ id: persona.id, accesso, sezione_id: sezioneId || null, email, unisci });
      if (esito.ok) return chiudi();
      setErrore(esito.motivo);
      setServeConferma(esito.serveConferma === true);
    });

  return (
    <div className="mt-3 grid gap-3 rounded border border-zinc-300 bg-zinc-50 p-4 sm:grid-cols-3">
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Accesso</span>
        <select value={accesso} onChange={(e) => setAccesso(e.target.value as Accesso)} className={campo}>
          {Object.entries(ETICHETTA).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Sezione</span>
        <select value={sezioneId} onChange={(e) => setSezioneId(e.target.value)} className={campo}>
          <option value="">— da assegnare —</option>
          {sezioni.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Email di accesso</span>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setServeConferma(false);
          }}
          className={campo}
        />
      </label>
      {emailCambiata && (
        <p className="text-sm text-zinc-700 sm:col-span-3">
          Cambiando l&apos;email, la persona entrerà con quella nuova e riceverà un avviso a entrambi gli indirizzi.
        </p>
      )}
      {errore && (
        <p role="alert" className="text-sm font-semibold text-red-900 sm:col-span-3">
          {errore}
        </p>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-3">
        <button
          disabled={inCorso}
          onClick={() => salva(serveConferma)}
          className="rounded bg-blu px-4 py-2 font-semibold text-white hover:bg-blu-scuro disabled:opacity-60"
        >
          {inCorso ? "Salvo…" : serveConferma ? "Sì, unisci e salva" : "Salva"}
        </button>
        <button disabled={inCorso} onClick={chiudi} className="rounded border border-zinc-300 px-4 py-2 font-semibold text-zinc-700">
          Annulla
        </button>
      </div>
    </div>
  );
}

/** Nuova persona con il suo account; il server ricontrolla che sia l'amministratore. */
function Aggiungi({ sezioni }: { sezioni: Sezione[] }) {
  const [aperto, setAperto] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [inCorso, avvia] = useTransition();
  if (!aperto)
    return (
      <button onClick={() => setAperto(true)} className="rounded bg-blu px-4 py-2 font-semibold text-white hover:bg-blu-scuro">
        Aggiungi persona
      </button>
    );

  const invia = (f: FormData) =>
    avvia(async () => {
      setErrore(null);
      const v = (k: string) => String(f.get(k) ?? "");
      const esito = await aggiungiPersona({
        nome: v("nome"),
        cognome: v("cognome"),
        email: v("email"),
        accesso: v("accesso") as Accesso,
        sezione_id: v("sezione_id") || null,
      });
      if (esito.ok) return setAperto(false);
      setErrore(esito.motivo);
    });

  return (
    <form action={invia} className="grid gap-3 rounded border border-zinc-300 bg-zinc-50 p-4 sm:grid-cols-3">
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Nome</span>
        <input name="nome" required className={campo} />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Cognome</span>
        <input name="cognome" required className={campo} />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Email di accesso</span>
        <input name="email" type="email" required className={campo} />
      </label>
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Accesso</span>
        <select name="accesso" defaultValue="arbitro" className={campo}>
          {Object.entries(ETICHETTA).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-medium text-zinc-700">Sezione</span>
        <select name="sezione_id" defaultValue="" className={campo}>
          <option value="">— da assegnare —</option>
          {sezioni.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      </label>
      <p className="text-sm text-zinc-700 sm:col-span-3">
        Entrerà con questa email (codice o Google). Risultati e Quiz la ricevono al prossimo invio dell&apos;elenco.
      </p>
      {errore && (
        <p role="alert" className="text-sm font-semibold text-red-900 sm:col-span-3">
          {errore}
        </p>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-3">
        <button disabled={inCorso} className="rounded bg-blu px-4 py-2 font-semibold text-white hover:bg-blu-scuro disabled:opacity-60">
          {inCorso ? "Salvo…" : "Aggiungi"}
        </button>
        <button type="button" disabled={inCorso} onClick={() => setAperto(false)} className="rounded border border-zinc-300 px-4 py-2 font-semibold text-zinc-700">
          Annulla
        </button>
      </div>
    </form>
  );
}
