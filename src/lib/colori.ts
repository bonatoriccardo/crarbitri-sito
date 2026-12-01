/** Colori delle email, dove il foglio di stile non arriva (blu del marchio dal manuale CNA). */

/**
 * La scala del marchio, dal blu chiaro dei fondi al blu profondo dei titoli.
 * I toni 600 e 700 sono il blu degli elementi attivi, l'800 e il 900 quelli
 * istituzionali; i due chiari sono sue diluizioni sul bianco, per i riquadri.
 */
export const MARCHIO = {
  50: "#f0f5fa",
  100: "#d9e7f2",
  600: "#025fa8",
  700: "#024e8a",
  800: "#203864",
  900: "#202d50",
} as const;

/** Usati nelle email, dove il foglio di stile non arriva. */
export const EMAIL = {
  intestazione: MARCHIO[800],
  pulsante: MARCHIO[800],
  testo: "#18181b",
  testoTenue: "#71717a",
  bordo: "#e4e4e7",
  fondo: "#f4f4f5",
  fondoRiquadro: "#ffffff",
  avviso: "#fef3c7",
  errore: "#fef2f2",
  conferma: MARCHIO[50],
} as const;
