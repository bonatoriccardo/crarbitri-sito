/**
 * Decide a chi va davvero un messaggio, e con quale oggetto.
 *
 * Con la modalita' di prova attiva il destinatario vero viene sostituito da
 * quello di collaudo, e finisce nell'oggetto: chi apre la casella di prova
 * vede subito a chi sarebbe andato, e nessuna casella reale viene toccata.
 *
 * E' una funzione pura apposta: e' la guardia che impedisce di spedire per
 * sbaglio a persone vere mentre si prova, e una guardia va potuta verificare
 * senza un server di posta davanti.
 */
export function recapito(
  a: string,
  oggetto: string,
  dirottaA?: string,
): { a: string; oggetto: string; dirottato: boolean } {
  if (!dirottaA || dirottaA.trim() === "") {
    return { a, oggetto, dirottato: false };
  }

  // Dirottare verso il destinatario stesso non e' un dirottamento: evita di
  // marcare l'oggetto senza motivo quando si prova proprio su quella casella.
  if (a.trim().toLowerCase() === dirottaA.trim().toLowerCase()) {
    return { a, oggetto, dirottato: false };
  }

  return {
    a: dirottaA,
    oggetto: `[prova → ${a}] ${oggetto}`,
    dirottato: true,
  };
}
