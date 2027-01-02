/**
 * Corsi è sospeso finché esiste SOLO_PER_UTENTE, l'id dell'unico account che
 * può ancora aprirlo (stessa variabile, stesso valore del progetto di Corsi).
 * Gli aspiranti hanno solo Corsi, quindi intanto non entrano nemmeno nel sito.
 * Per riaprire: togliere la variabile e ripubblicare.
 */
export const aspirantiEsclusi = (solo = process.env.SOLO_PER_UTENTE) => Boolean(solo);

export const corsiVisibile = (utenteId: string, solo = process.env.SOLO_PER_UTENTE) => !solo || solo === utenteId;

/** Chi ha già una sessione aperta ma non può più entrare. */
export const daScollegare = (
  claims: { sub?: string; accesso?: unknown } | undefined,
  solo = process.env.SOLO_PER_UTENTE,
) => Boolean(claims && aspirantiEsclusi(solo) && claims.accesso === "aspirante" && claims.sub !== solo);
