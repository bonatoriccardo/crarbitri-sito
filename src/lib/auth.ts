import "server-only";

import { clientAdmin } from "@/lib/supabase/admin";
import { EMAIL } from "@/lib/colori";
import { configServer } from "@/lib/config";
import { aspirantiEsclusi } from "@/lib/sospensione";
import { inviaEmail, impagina } from "@/lib/email";

/**
 * Quanto vale il codice d'accesso.
 *
 * Erano 60 minuti, che e' la scelta giusta quando la posta arriva in pochi
 * secondi. Non lo e' piu': il 27 agosto 2026 un codice spedito alle 18:13 e'
 * arrivato su Gmail alle 04:22 del giorno dopo — dieci ore di ritardo, perche'
 * Google stava rinviando i messaggi e il relay ha continuato a riprovare. Il
 * messaggio e' arrivato gia' scaduto da nove ore: chi l'ha aperto la mattina
 * non poteva farci nulla, e non aveva modo di capire perche'.
 *
 * Ventiquattro ore non bastavano: gli altri messaggi della stessa serata
 * sono arrivati dopo TRENTA ore, quindi scaduti anche con quella misura.
 * Quarantotto coprono il ritardo osservato con un margine.
 *
 * E' una misura legata al guasto di recapito, non una scelta definitiva:
 * quando la posta verso Gmail tornera' a viaggiare in minuti, va riportata
 * a un'ora. Un codice che resta valido due giorni nella casella di qualcuno
 * e' un compromesso accettabile adesso, non per sempre. Il codice resta monouso e
 * di otto cifre, e chi ha accesso alla casella puo' comunque chiederne uno
 * nuovo quando vuole: la sicurezza reale cambia poco, l'usabilita' molto.
 *
 * Deve restare allineata a «mailer_otp_exp» nelle impostazioni Supabase:
 * questa costante scrive soltanto cio' che l'email promette a chi legge.
 * (Nel progetto di prova il pannello accetta al massimo 24 ore.)
 */
export const DURATA_CODICE = "24 ore"; // il massimo del pannello Supabase in prova; in produzione vale di più, 24 resta vero

/**
 * Genera il codice di accesso monouso (otto cifre) per un indirizzo.
 * Supabase lo produce insieme a un link, che qui non si usa: la FIR chiede di
 * non entrare mai da un link ricevuto per email.
 *
 * `admin` e' un parametro solo per poterlo sostituire nei test.
 */
export async function generaCodiceAccesso(email: string, admin = clientAdmin()) {
  const indirizzo = email.trim().toLowerCase();

  // Se la persona non ha ancora un'utenza va creata: e' il primo accesso.
  let risultato = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: indirizzo,
  });

  if (risultato.error) {
    risultato = await admin.auth.admin.generateLink({
      type: "signup",
      email: indirizzo,
      password: crypto.randomUUID() + crypto.randomUUID(),
    });
  }

  if (risultato.error || !risultato.data.properties) {
    throw new Error(
      `Non e' stato possibile generare il codice di accesso: ${risultato.error?.message ?? "risposta vuota"}`,
    );
  }

  const { verification_type, email_otp } = risultato.data.properties;
  return { codice: email_otp, tipo: verification_type };
}

/**
 * Il codice parte solo per chi è nell'elenco e non è «non attivo»
 * (decisione di Riccardo, 3 dicembre 2026): i nuovi entrano iscrivendosi da
 * Corsi, che crea la loro scheda. Senza questo filtro chiunque poteva far
 * creare account e spedire email a indirizzi a caso. Con Corsi sospeso restano
 * fuori anche gli aspiranti.
 */
export async function inElenco(email: string, admin = clientAdmin()) {
  const { data, error } = await admin
    .from("persona")
    .select("accesso")
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();
  if (error) throw new Error(`Lettura dell'elenco non riuscita: ${error.message}`);
  if (data?.accesso === "aspirante" && aspirantiEsclusi()) return false;
  return Boolean(data && data.accesso !== "non_attivo");
}

export async function inviaCodiceAccesso(email: string) {
  const indirizzo = email.trim().toLowerCase();
  // Solo il codice, niente pulsante: la FIR chiede di non entrare mai da un
  // link ricevuto per email (comunicazione anti-phishing, dicembre 2026), e
  // un nostro link d'accesso abituerebbe a farlo. Il codice si digita nella
  // pagina che la persona ha aperto da sé.
  const { codice } = await generaCodiceAccesso(indirizzo);
  const pagina = new URL(configServer().SITO_URL).host + "/accedi";

  await inviaEmail({
    a: indirizzo,
    oggetto: "Il tuo codice di accesso alle app del CRA Veneto",
    testo:
      `Digita questo codice nella pagina di accesso che hai aperto (${pagina}):\n\n${codice}\n\n` +
      `Il codice vale ${DURATA_CODICE} e si usa una volta sola. Non comunicarlo a nessuno: ` +
      `il Comitato non te lo chiederà mai, né per email né per telefono.`,
    html: impagina(
      "Il tuo codice di accesso",
      `<p style="margin:0 0 8px;">Ciao, digita questo codice nella pagina di
       accesso che hai aperto (<strong>${pagina}</strong>):</p>
       <p style="margin:0 0 20px;font-size:30px;font-weight:700;letter-spacing:6px;
                 font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
                 color:${EMAIL.intestazione};">${codice}</p>
       <p style="margin:0;color:${EMAIL.testoTenue};font-size:13px;">
         Il codice vale ${DURATA_CODICE} e si usa una volta sola. Non comunicarlo
         a nessuno: il Comitato non te lo chiederà mai, né per email né per telefono.
       </p>`,
    ),
  });
}
