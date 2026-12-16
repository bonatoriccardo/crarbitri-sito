import { EMAIL } from "@/lib/colori";

/**
 * Rende innocuo un testo prima di interpolarlo nell'HTML di un'email.
 *
 * Nome e cognome li sceglie il candidato nel modulo pubblico d'iscrizione, e
 * finiscono in messaggi che legge la segreteria: un nome che contiene
 * marcatori HTML, senza questo filtro, si porta dietro pezzi di impaginazione
 * e altera il messaggio ricevuto. I client di posta non eseguono script, ma
 * un avviso che si legge diverso da com'e' stato scritto e' comunque un
 * avviso di cui non ci si puo' fidare.
 *
 * Va usato solo nei blocchi `html:`. Nei blocchi `testo:` non serve: la' i
 * marcatori restano quello che sono, caratteri qualunque.
 */
export function testoSicuro(valore: string | number | null | undefined) {
  return String(valore ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Impaginazione comune a tutte le email, sobria e leggibile anche da telefono. */
export function impagina(titolo: string, corpo: string) {
  return `<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <!--
      L'impaginazione e' pensata su fondo chiaro. Senza questa dichiarazione i
      programmi di posta in tema scuro si sentono liberi di ribaltare i colori
      da soli, e il risultato non lo decide piu' nessuno: testo grigio su
      grigio, riquadri che scompaiono, il bordo dell'intestazione che sparisce.
      Dichiarando il tema chiaro, chi rispetta la regola lascia stare.
    -->
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <style>:root { color-scheme: light; supported-color-schemes: light; }</style>
  </head>
  <body style="margin:0;padding:24px;background:${EMAIL.fondo};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${EMAIL.testo};">
    <table role="presentation" style="max-width:560px;margin:0 auto;background:${EMAIL.fondoRiquadro};border-radius:12px;border:1px solid ${EMAIL.bordo};">
      <tr>
        <td style="padding:28px 32px 8px;border-bottom:3px solid ${EMAIL.intestazione};">
          <div style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:${EMAIL.intestazione};font-weight:700;">
            Comitato Regionale Arbitri Veneto
          </div>
          <h1 style="margin:8px 0 20px;font-size:20px;line-height:1.3;font-weight:600;">${titolo}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 32px 32px;font-size:15px;line-height:1.6;">
          ${corpo}
        </td>
      </tr>
      <tr>
        <td style="padding:0 32px 24px;font-size:12px;line-height:1.5;color:${EMAIL.testoTenue};">
          Messaggio automatico del sito del Comitato Regionale Arbitri del
          Veneto. Se non hai richiesto tu questa email,
          puoi ignorarla. Il Comitato non ti chiederà mai password o codici:
          accedi solo da crarbitrirugbyveneto.eu.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function bottone(url: string, etichetta: string) {
  return `<table role="presentation" style="margin:24px 0;">
    <tr><td style="background:${EMAIL.pulsante};border-radius:8px;">
      <a href="${testoSicuro(url)}" style="display:inline-block;padding:13px 26px;color:${EMAIL.fondoRiquadro};text-decoration:none;font-weight:600;font-size:15px;">${etichetta}</a>
    </td></tr>
  </table>`;
}
