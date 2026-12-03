import { NextResponse } from "next/server";
import { z } from "zod";
import { clientServer } from "@/lib/supabase/server";
import { collegaPersonaAUtente } from "@/lib/collegamento";
import { creaRegistro, bloccato, segnaFallimento, segnaRiuscita } from "@/lib/tentativi";

/**
 * Accesso digitando il codice ricevuto per email, invece di aprire il link.
 *
 * Esiste per gli iPhone. Chi installa il sito come applicazione dalla
 * schermata Home si trova una memoria separata da quella di Safari: il link
 * ricevuto per posta apre Safari, la sessione nasce li', e riaprendo l'icona
 * si e' ancora scollegati. Il codice si digita dentro l'applicazione, quindi
 * la sessione nasce esattamente dove dovra' essere usata.
 */

const schema = z.object({
  email: z.string().email(),
  // La lunghezza del codice e' una impostazione del progetto Supabase, non
  // una costante: qui ne genera otto, ma altrove sono sei. Fissarne una sola
  // avrebbe fatto rifiutare ogni codice valido.
  codice: z.string().regex(/^\d{6,10}$/),
});

// Il conteggio sta in un modulo a parte perche' e' logica di sicurezza e
// merita di essere verificata da sola: vedi tentativi.test.ts.
const registro = creaRegistro();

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
      { errore: "Il codice è fatto di sole cifre. Ricontrolla l'email." },
      { status: 400 },
    );
  }

  const email = esito.data.email.trim().toLowerCase();

  if (bloccato(registro, email)) {
    return NextResponse.json(
      {
        errore:
          "Troppi tentativi. Aspetta un quarto d'ora, oppure apri il link " +
          "che trovi nella stessa email.",
      },
      { status: 429 },
    );
  }

  const supabase = await clientServer();
  const { error } = await supabase.auth.verifyOtp({
    email,
    token: esito.data.codice,
    // «email» vale sia per il primo accesso sia per i successivi: cosi' il
    // sito non deve sapere (ne' dire) se l'account esiste gia'.
    type: "email",
  });

  if (error) {
    segnaFallimento(registro, email);
    // Non si distingue fra codice sbagliato e codice scaduto: dirlo
    // aiuterebbe chi prova a indovinare piu' di chi ha sbagliato a digitare.
    return NextResponse.json(
      { errore: "Codice non valido o scaduto. Controlla l'email o richiedine uno nuovo." },
      { status: 400 },
    );
  }

  segnaRiuscita(registro, email);

  // Come per il link: chi si e' iscritto senza utenza va collegato alla sua
  // anagrafica, altrimenti troverebbe un'area personale vuota.
  await collegaPersonaAUtente();

  return NextResponse.json({ ok: true });
}
