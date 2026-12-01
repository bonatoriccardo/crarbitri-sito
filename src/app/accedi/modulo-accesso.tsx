"use client";

import { useState } from "react";
import { clientBrowser } from "@/lib/supabase/client";
import { Avviso } from "@/componenti/avviso";
import { chiamata } from "@/lib/rete";

type Stato = "compilazione" | "invio" | "inviato";

export function ModuloAccesso({ ritorno, durata }: { ritorno: string; durata: string }) {
  const [email, setEmail] = useState("");
  const [stato, setStato] = useState<Stato>("compilazione");
  const [errore, setErrore] = useState<string | null>(null);
  // Di che natura e' il codice appena spedito: serve per verificarlo senza
  // tirare a indovinare, e ogni tentativo sbagliato ne consumerebbe uno.
  const [tipo, setTipo] = useState<string | null>(null);

  async function invia(evento: React.FormEvent) {
    evento.preventDefault();
    setStato("invio");
    setErrore(null);

    const risposta = await chiamata("/api/accesso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, ritorno }),
    });

    if (!risposta.ok) {
      const dati = await risposta.json().catch(() => ({}));
      setErrore(dati.errore ?? "Qualcosa non ha funzionato. Riprova.");
      setStato("compilazione");
      return;
    }

    const dati = await risposta.json().catch(() => ({}));
    setTipo(dati.tipo ?? null);
    setStato("inviato");
  }

  if (stato === "inviato") {
    return (
      <div className="mt-8 space-y-6">
        <Avviso tono="conferma" titolo="Controlla la posta">
          <p className="mt-1">
            Abbiamo scritto a <strong>{email}</strong>. Nell&apos;email trovi un
            codice: digitalo qui sotto. In alternativa puoi premere il
            pulsante nella stessa email. Codice e pulsante valgono {durata}.
          </p>
          <p className="mt-2">
            L&apos;email può impiegare qualche minuto ad arrivare: se non la
            vedi, guarda anche nella cartella dello spam.
          </p>
        </Avviso>

        <ModuloCodice
          email={email}
          tipo={tipo}
          ritorno={ritorno}
          onRicomincia={() => {
            setStato("compilazione");
            setErrore(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {/* Il codice è la via principale (decisione 9); Google viene dopo. */}
      <form onSubmit={invia} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Indirizzo email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base outline-none focus:border-blu focus:ring-2 focus:ring-blu/30"
          placeholder="nome.cognome@esempio.it"
        />
      </div>

      {/* Verso Gmail la nostra posta viaggia con ore di ritardo: chi ha un
          indirizzo li' ha una strada immediata e non lo sa. Il messaggio
          compare mentre scrive, non dopo aver aspettato invano. */}
      {/gmail\.com$|googlemail\.com$/i.test(email.trim()) && (
        <Avviso>
          Con un indirizzo Gmail, <strong>«Accedi con Google»</strong> qui sotto
          è immediato: entri subito, senza aspettare nessuna email.
        </Avviso>
      )}

      {errore && <Avviso tono="errore">{errore}</Avviso>}

      <button
        type="submit"
        disabled={stato === "invio"}
        className="w-full rounded-lg bg-blu-scuro px-6 py-3.5 font-semibold text-white transition hover:bg-blu disabled:opacity-60"
      >
        {stato === "invio" ? "Invio in corso…" : "Inviami il codice di accesso"}
      </button>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-zinc-400">
        <span className="h-px flex-1 bg-zinc-200" />
        oppure
        <span className="h-px flex-1 bg-zinc-200" />
      </div>

      <AccessoGoogle ritorno={ritorno} />
    </div>
  );
}

/**
 * Il campo per digitare il codice ricevuto per email.
 *
 * E' la strada che serve su iPhone. Chi ha installato il sito come
 * applicazione ha una memoria separata da quella di Safari: toccando il link
 * nella posta la sessione nasce in Safari, e riaprendo l'icona si e' ancora
 * scollegati. Digitando il codice qui dentro, invece, la sessione nasce
 * esattamente dove verra' usata.
 */
function ModuloCodice({
  email,
  tipo,
  ritorno,
  onRicomincia,
}: {
  email: string;
  tipo: string | null;
  ritorno: string;
  onRicomincia: () => void;
}) {
  const [codice, setCodice] = useState("");
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  async function verifica(evento: React.FormEvent) {
    evento.preventDefault();
    setInCorso(true);
    setErrore(null);

    const risposta = await chiamata("/api/accesso/codice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, codice, tipo: tipo ?? "magiclink" }),
    });

    if (!risposta.ok) {
      const dati = await risposta.json().catch(() => ({}));
      setErrore(dati.errore ?? "Codice non valido. Riprova.");
      setInCorso(false);
      return;
    }

    // Ricaricamento completo e non navigazione interna: i cookie di sessione
    // sono appena cambiati, e le pagine gia' in memoria non lo sanno.
    window.location.assign(ritorno);
  }

  return (
    <form onSubmit={verifica} className="space-y-4">
      <div>
        <label htmlFor="codice" className="block text-sm font-medium">
          Digita qui il codice
        </label>
        <input
          id="codice"
          value={codice}
          onChange={(e) => setCodice(e.target.value.replace(/\D/g, "").slice(0, 10))}
          inputMode="numeric"
          // Permette al telefono di proporre il codice appena arrivato.
          autoComplete="one-time-code"
          maxLength={10}
          placeholder="12345678"
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-center text-2xl font-semibold tracking-[0.3em] outline-none focus:border-blu focus:ring-2 focus:ring-blu/30"
        />
      </div>

      {errore && <Avviso tono="errore">{errore}</Avviso>}

      <button
        type="submit"
        disabled={codice.length < 6 || inCorso}
        className="w-full rounded-lg bg-blu-scuro px-6 py-3.5 font-semibold text-white transition hover:bg-blu disabled:opacity-40"
      >
        {inCorso ? "Verifica in corso…" : "Entra col codice"}
      </button>

      <button
        type="button"
        onClick={onRicomincia}
        className="w-full text-sm font-semibold text-blu-scuro underline underline-offset-2"
      >
        Usa un altro indirizzo, o richiedi un nuovo codice
      </button>
    </form>
  );
}

/**
 * Accesso con un account Google.
 *
 * Aperto a chiunque: l'applicazione OAuth e' «Esterna» e in produzione, e il
 * branding e' verificato — chi accede legge il nome dell'applicazione, non
 * l'indirizzo tecnico di Supabase. Provato il 27 agosto 2026 sul flusso vero,
 * non dedotto dalla configurazione: era gia' stato dedotto due volte, sbagliando
 * in entrambe le direzioni.
 *
 * Conta piu' del solito perche' non passa dalla posta, e dal 27 agosto 2026 il
 * recapito verso Gmail e' compromesso: per chi ha un indirizzo Gmail questa e'
 * al momento l'unica porta che si apre davvero.
 */
function AccessoGoogle({ ritorno }: { ritorno: string }) {
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  async function entra() {
    setInCorso(true);
    setErrore(null);

    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("ritorno", ritorno);

    const { error } = await clientBrowser().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString() },
    });

    if (error) {
      setErrore(
        "L'accesso con Google non è disponibile. Usa il codice via email qui sopra.",
      );
      setInCorso(false);
    }
  }

  return (
    <div>
      <button
        onClick={entra}
        disabled={inCorso}
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-300 bg-white px-6 py-3.5 font-semibold text-blu-scuro transition hover:bg-zinc-50 disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.700-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
        </svg>
        {inCorso ? "Apertura di Google…" : "Accedi con Google"}
      </button>
      {errore && (
        <div className="mt-3">
          <Avviso tono="attenzione">{errore}</Avviso>
        </div>
      )}
      <p className="mt-2 text-center text-xs text-zinc-500">
        Va bene qualunque account Google, compreso un indirizzo Gmail. È la via
        più rapida: non devi aspettare nessuna email.
      </p>
    </div>
  );
}
