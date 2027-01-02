"use client";

import { useEffect, useState } from "react";
import { clientBrowser } from "@/lib/supabase/client";
import { Avviso } from "@/componenti/avviso";
import { chiamata } from "@/lib/rete";

type Stato = "compilazione" | "invio" | "inviato";

export function ModuloAccesso({ ritorno, durata, invitoCorsi }: { ritorno: string; durata: string; invitoCorsi: boolean }) {
  const [email, setEmail] = useState("");
  const [stato, setStato] = useState<Stato>("compilazione");
  const [errore, setErrore] = useState<string | null>(null);

  async function invia(evento: React.FormEvent) {
    evento.preventDefault();
    setStato("invio");
    setErrore(null);

    const risposta = await chiamata("/api/accesso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!risposta.ok) {
      const dati = await risposta.json().catch(() => ({}));
      setErrore(dati.errore ?? "Qualcosa non ha funzionato. Riprova.");
      setStato("compilazione");
      return;
    }

    setStato("inviato");
  }

  if (stato === "inviato") {
    return (
      <div className="mt-8 space-y-6">
        <Avviso tono="conferma" titolo="Controlla la posta">
          <p className="mt-1">
            Se <strong>{email}</strong> è nell&apos;elenco del Comitato, ti
            abbiamo scritto. Nell&apos;email trovi un codice: digitalo qui sotto. Il codice
            vale {durata}.
          </p>
          <p className="mt-2">
            L&apos;email può impiegare qualche minuto ad arrivare: se non la
            vedi, guarda anche nella cartella dello spam.
          </p>
          {invitoCorsi && (
            <p className="mt-2">
              Non sei ancora nell&apos;elenco? Per diventare arbitro iscriviti a
              un corso: <a href="/diventa-arbitro" className="underline">scopri come</a>.
            </p>
          )}
        </Avviso>

        <ModuloCodice
          email={email}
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

      <AccessoPasskey ritorno={ritorno} />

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
  ritorno,
  onRicomincia,
}: {
  email: string;
  ritorno: string;
  onRicomincia: () => void;
}) {
  const [codice, setCodice] = useState("");
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [offerta, setOfferta] = useState(false);

  async function verifica(evento: React.FormEvent) {
    evento.preventDefault();
    setInCorso(true);
    setErrore(null);

    const risposta = await chiamata("/api/accesso/codice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, codice }),
    });

    if (!risposta.ok) {
      const dati = await risposta.json().catch(() => ({}));
      setErrore(dati.errore ?? "Codice non valido. Riprova.");
      setInCorso(false);
      return;
    }

    // Chi ha Face ID o impronta e non l'ha ancora attivato se lo vede
    // proporre qui: la volta dopo, in ogni app, non serve piu' il codice.
    if (await offriPasskey()) {
      setOfferta(true);
      return;
    }

    // Ricaricamento completo e non navigazione interna: i cookie di sessione
    // sono appena cambiati, e le pagine gia' in memoria non lo sanno.
    window.location.assign(ritorno);
  }

  if (offerta) return <OffertaPasskey ritorno={ritorno} />;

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

/** Il dispositivo ha Face ID, impronta o simili (non una chiavetta esterna). */
async function faceIdDisponibile() {
  if (typeof window === "undefined" || !window.PublicKeyCredential) return false;
  return PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
}

/** Proporre di attivare Face ID: il dispositivo lo permette e l'account non ha ancora passkey. */
async function offriPasskey() {
  if (!(await faceIdDisponibile())) return false;
  const { data, error } = await clientBrowser().auth.passkey.list();
  return !error && data.length === 0;
}

/**
 * Accesso con Face ID o impronta (passkey).
 *
 * Risolve il problema degli iPhone meglio del codice: la passkey sta nel
 * portachiavi del telefono, che e' condiviso da tutte le app installate,
 * mentre i cookie no. Si crea solo dopo essere entrati col codice o con
 * Google, quindi la mail dell'elenco resta il requisito.
 */
function AccessoPasskey({ ritorno }: { ritorno: string }) {
  const [disponibile, setDisponibile] = useState(false);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    faceIdDisponibile().then(setDisponibile);
  }, []);

  if (!disponibile) return null;

  async function entra() {
    setInCorso(true);
    setErrore(null);

    const { error } = await clientBrowser().auth.signInWithPasskey();
    if (error) {
      // Annullato, scaduto o nessuna passkey: per chi legge e' la stessa cosa.
      setErrore(
        "Accesso con Face ID non riuscito. Se non l'hai ancora attivato, entra con il codice: te lo proponiamo subito dopo.",
      );
      setInCorso(false);
      return;
    }

    const risposta = await chiamata("/api/accesso/passkey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    if (!risposta.ok) {
      const dati = await risposta.json().catch(() => ({}));
      setErrore(dati.errore ?? "Accesso non riuscito. Riprova.");
      setInCorso(false);
      return;
    }

    window.location.assign(ritorno);
  }

  return (
    <div>
      <button
        onClick={entra}
        disabled={inCorso}
        className="w-full rounded-lg border border-blu-scuro bg-white px-6 py-3.5 font-semibold text-blu-scuro transition hover:bg-zinc-50 disabled:opacity-60"
      >
        {inCorso ? "Verifica in corso…" : "Accedi con Face ID o impronta"}
      </button>
      {errore && (
        <div className="mt-3">
          <Avviso tono="attenzione">{errore}</Avviso>
        </div>
      )}
      <p className="mt-2 text-center text-xs text-zinc-500">
        Funziona se l&apos;hai già attivato dopo un accesso con il codice.
      </p>
    </div>
  );
}

/** Dopo l'accesso col codice: proposta di attivare Face ID per le volte successive. */
function OffertaPasskey({ ritorno }: { ritorno: string }) {
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  async function attiva() {
    setInCorso(true);
    setErrore(null);
    const { error } = await clientBrowser().auth.registerPasskey();
    // Gia' presente su questo dispositivo: va bene cosi'.
    if (error && error.code !== "webauthn_credential_exists") {
      setErrore("Non siamo riusciti ad attivarlo. Pazienza: puoi riprovare al prossimo accesso.");
      setInCorso(false);
      return;
    }
    window.location.assign(ritorno);
  }

  return (
    <div className="space-y-4">
      <Avviso tono="conferma" titolo="Sei dentro">
        <p className="mt-1">
          Vuoi entrare con <strong>Face ID o impronta</strong> la prossima volta?
          Niente più email e codici, in tutte le app del Comitato su questo
          telefono.
        </p>
      </Avviso>

      {errore && <Avviso tono="attenzione">{errore}</Avviso>}

      <button
        type="button"
        onClick={attiva}
        disabled={inCorso}
        className="w-full rounded-lg bg-blu-scuro px-6 py-3.5 font-semibold text-white transition hover:bg-blu disabled:opacity-60"
      >
        {inCorso ? "Attivazione…" : "Sì, attiva Face ID o impronta"}
      </button>
      <button
        type="button"
        onClick={() => window.location.assign(ritorno)}
        className="w-full text-sm font-semibold text-blu-scuro underline underline-offset-2"
      >
        Non ora, continua
      </button>
    </div>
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
        Solo se il tuo account Google ha l&apos;email che il Comitato ha in elenco. Con un Gmail personale usa il codice qui sopra.
        È la via più rapida: non devi aspettare nessuna email.
      </p>
    </div>
  );
}
