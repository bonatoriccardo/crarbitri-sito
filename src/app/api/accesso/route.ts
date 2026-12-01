import { NextResponse } from "next/server";
import { z } from "zod";
import { inviaLinkAccesso } from "@/lib/auth";
import { configServer } from "@/lib/config";
import { ritornoSicuro } from "@/lib/ritorno";

const schema = z.object({ email: z.string().email(), ritorno: z.string().optional() });

/**
 * Freno agli invii ripetuti. Vive in memoria, quindi vale per singola istanza:
 * sufficiente contro il doppio clic, non contro un abuso vero. Quando il
 * traffico lo giustifichera' andra' spostato sul database.
 */
const ultimoInvio = new Map<string, number>();
const ATTESA_MINIMA_MS = 60_000;

export async function POST(richiesta: Request) {
  // Solo JSON: un modulo di un altro sito può spedire testo semplice senza
  // permesso, e farebbe partire email o entrare nell'account di un altro.
  if (!richiesta.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ errore: "Richiesta non valida." }, { status: 415 });
  }
  let corpo: unknown;
  try {
    corpo = await richiesta.json();
  } catch {
    return NextResponse.json({ errore: "Richiesta non valida." }, { status: 400 });
  }

  const esito = schema.safeParse(corpo);
  if (!esito.success) {
    return NextResponse.json(
      { errore: "Inserisci un indirizzo email valido." },
      { status: 400 },
    );
  }

  const email = esito.data.email.trim().toLowerCase();
  const adesso = Date.now();
  const precedente = ultimoInvio.get(email);

  if (precedente && adesso - precedente < ATTESA_MINIMA_MS) {
    const secondi = Math.ceil((ATTESA_MINIMA_MS - (adesso - precedente)) / 1000);
    return NextResponse.json(
      { errore: `Hai già richiesto un link poco fa. Riprova tra ${secondi} secondi.` },
      { status: 429 },
    );
  }

  ultimoInvio.set(email, adesso);

  let tipo: string;
  try {
    ({ tipo } = await inviaLinkAccesso(email, ritornoSicuro(esito.data.ritorno ?? null, configServer().SITO_URL)));
  } catch (errore) {
    console.error("Invio link di accesso fallito:", errore);
    // All'utente non diciamo se l'indirizzo esiste: eviterebbe di far capire
    // dall'esterno chi e' iscritto e chi no.
    return NextResponse.json(
      { errore: "Non siamo riusciti a inviare l'email. Riprova tra qualche minuto." },
      { status: 500 },
    );
  }

  // Il tipo non e' un segreto — vale «magiclink» o «signup» — e torna
  // indietro col codice, cosi' la verifica non deve tirare a indovinare.
  return NextResponse.json({ ok: true, tipo });
}
