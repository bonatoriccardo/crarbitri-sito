import "server-only";

import nodemailer, { type Transporter } from "nodemailer";
import { configServer } from "@/lib/config";
import { recapito } from "@/lib/recapito";
import { clientAdmin } from "@/lib/supabase/admin";

export { impagina, bottone, testoSicuro } from "@/lib/email-modello";

// Il nome che il destinatario legge nell'elenco dei messaggi: poco spazio, al
// telefono un nome lungo viene troncato.
const MITTENTE = "CRA Veneto";

let trasporto: Transporter | null = null;

// Con un relay aziendale mittente e utenza coincidono; con un servizio di
// invio no, e confonderli manderebbe la posta da un dominio estraneo.
function indirizzoMittente(conf: ReturnType<typeof configServer>) {
  return conf.EMAIL_MITTENTE ?? conf.SMTP_USER;
}

function trasportatore() {
  if (trasporto) return trasporto;
  const conf = configServer();
  trasporto = nodemailer.createTransport({
    host: conf.SMTP_HOST,
    port: conf.SMTP_PORT,
    secure: conf.SMTP_SICURO,
    auth: {
      user: conf.SMTP_USER,
      // Google mostra la password per app in gruppi di quattro: gli spazi vanno
      // tolti. Su altri server la password non ha spazi e questo non la tocca.
      pass: conf.SMTP_PASSWORD.replace(/\s/g, ""),
    },
  });
  return trasporto;
}

export async function inviaEmail({
  a, oggetto, testo, html,
}: { a: string; oggetto: string; testo: string; html: string }) {
  const conf = configServer();

  // Interruttore generale: il messaggio si è costruito, ma non parte.
  if (conf.EMAIL_SPENTA) {
    console.warn(`INVIO SPENTO: «${oggetto}» per ${a} non e' partita.`);
    return { messageId: "invio-spento" };
  }

  // Modalità di prova: da qui in giù si usano solo «vero.a» e «vero.oggetto».
  const vero = recapito(a, oggetto, conf.EMAIL_DIROTTA_A);
  if (vero.dirottato) {
    console.warn(
      `MODALITA' DI PROVA: messaggio per ${a} dirottato a ${vero.a}. ` +
      `Va spenta togliendo EMAIL_DIROTTA_A dalla configurazione.`,
    );
  }

  const esito = await trasportatore().sendMail({
    from: `"${MITTENTE}" <${indirizzoMittente(conf)}>`,
    to: vero.a,
    subject: vero.oggetto,
    text: testo,
    html,
  });

  // Traccia dell'invio: senza, per sapere se un'email è partita bisogna
  // frugare nella casella.
  try {
    await clientAdmin().from("audit_log").insert({
      azione: "email_inviata",
      dettagli: {
        // Resta il destinatario vero: il registro racconta cosa il sistema voleva fare.
        destinatario: a,
        dirottato_a: vero.dirottato ? vero.a : null,
        oggetto,
        identificativo: esito.messageId ?? null,
        accettata: Array.isArray(esito.accepted) && esito.accepted.length > 0,
      },
    });
  } catch (errore) {
    // Il messaggio è partito: non si fa fallire l'operazione per il registro.
    console.error("Registrazione dell'invio non riuscita:", errore);
  }

  return esito;
}
