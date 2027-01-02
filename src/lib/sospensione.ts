/**
 * Corsi è sospeso finché esiste SOLO_PER_UTENTE, l'id dell'unico account che
 * può ancora aprirlo (stessa variabile, stesso valore del progetto di Corsi).
 * Gli aspiranti hanno solo Corsi, quindi intanto non entrano nemmeno nel sito, e
 * le pagine pubbliche non parlano più di corsi (né di «Diventa arbitro»).
 * Per riaprire: togliere la variabile e ripubblicare.
 */
export const corsiSospesi = (solo = process.env.SOLO_PER_UTENTE) => Boolean(solo);

export const corsiVisibile = (utenteId: string, solo = process.env.SOLO_PER_UTENTE) => !solo || solo === utenteId;

/** Chi ha già una sessione aperta ma non può più entrare. */
export const daScollegare = (
  claims: { sub?: string; accesso?: unknown } | undefined,
  solo = process.env.SOLO_PER_UTENTE,
) => Boolean(claims && corsiSospesi(solo) && claims.accesso === "aspirante" && claims.sub !== solo);

// Frasi sui corsi nei testi del sito e nelle notizie. I testi salvati dalla redazione
// non si toccano: cambiano solo mentre si mostrano, e tornano da soli alla riapertura.
// shortcut: vale per le frasi di oggi; un nuovo testo che parla di corsi va scritto senza.
const FRASI: [string, string][] = [
  ["Corsi per aspiranti arbitri organizzati sul territorio.", "Aggiornamento continuo per chi arbitra."],
  ["Corsi per aspiranti arbitri e aggiornamento continuo per chi arbitra già.", "Aggiornamento continuo per chi arbitra."],
  ["chi siamo, cosa facciamo e come entrare in squadra con noi.", "chi siamo e cosa facciamo."],
  ["dai primi corsi", "dai primi passi"],
  [", la pagina Diventa arbitro per chi vuole iniziare e tutti i contatti", " e tutti i contatti"],
  ["si entra in Corsi, Quiz,", "si entra in Quiz,"],
];

export const senzaCorsi = (testo: string, solo = process.env.SOLO_PER_UTENTE) =>
  corsiSospesi(solo) ? FRASI.reduce((t, [da, a]) => t.replaceAll(da, a), testo) : testo;
