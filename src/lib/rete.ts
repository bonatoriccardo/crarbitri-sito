/**
 * `fetch` che non lascia la pagina appesa quando la rete cade.
 *
 * `fetch` non segnala una connessione persa restituendo una risposta con esito
 * negativo: solleva un'eccezione. Nel codice questo si vedeva cosi'
 *
 *     const risposta = await fetch(...);
 *     if (!risposta.ok) { ...mostra l'errore... }
 *
 * e sembrava a posto, ma il ramo dell'errore non veniva mai raggiunto: in un
 * tunnel o in ascensore l'eccezione usciva dalla funzione senza che nessuno la
 * raccogliesse, lo stato restava «invio in corso» per sempre e chi aveva
 * appena compilato quaranta campi si trovava davanti un pulsante spento, senza
 * un messaggio e senza un modo per riprovare.
 *
 * Qui l'eccezione diventa una risposta come le altre, con esito negativo e un
 * corpo JSON che contiene `errore`: i punti che la usano continuano a leggerla
 * come leggevano quella vera, e il messaggio arriva a chi sta guardando.
 *
 * Non c'e' un tempo massimo di attesa apposta: alcune operazioni della
 * segreteria — l'invio degli attestati a un corso intero — durano legittimamente
 * minuti, e interromperle sarebbe un danno peggiore del problema.
 */
export async function chiamata(url: string, opzioni?: RequestInit) {
  try {
    const risposta = await fetch(url, opzioni);

    return risposta;
  } catch {
    return new Response(JSON.stringify({ errore: messaggio() }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}

/**
 * Il testo che legge chi e' rimasto senza rete.
 *
 * Dice due cose: che i dati non sono persi — la paura vera di chi ha appena
 * compilato un modulo lungo — e cosa fare adesso.
 */
function messaggio() {
  const offline =
    typeof navigator !== "undefined" && navigator.onLine === false;
  return offline
    ? "Sembra che tu sia senza connessione. Quello che hai scritto è ancora qui: " +
      "appena torna la rete, riprova."
    : "Non siamo riusciti a raggiungere il server. Quello che hai scritto è " +
      "ancora qui: controlla la connessione e riprova.";
}
