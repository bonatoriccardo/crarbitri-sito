/**
 * Freno ai tentativi ripetuti su un codice d'accesso.
 *
 * Un codice numerico si puo' indovinare provando: senza un limite, un
 * programma le prova tutte. Qui si contano i fallimenti per indirizzo e oltre
 * una soglia si chiude la porta per un po'.
 *
 * Il conteggio vive in memoria, quindi vale per singola istanza del server:
 * regge l'uso normale e un tentativo maldestro, non un attacco distribuito su
 * piu' istanze. Quando il traffico lo giustifichera' va spostato sul database.
 * Supabase applica un limite suo, ma non e' una ragione per non averne uno:
 * il primo sbarramento deve essere nostro.
 */

export type Registro = Map<string, { quanti: number; dalle: number }>;

export const MASSIMO_TENTATIVI = 5;
export const FINESTRA_MS = 15 * 60_000;

export function creaRegistro(): Registro {
  return new Map();
}

/** Vero se questo indirizzo ha esaurito i tentativi e deve aspettare. */
export function bloccato(registro: Registro, chiave: string, adesso = Date.now()) {
  const voce = registro.get(chiave);
  // Passata la finestra si riparte da zero: chi ha sbagliato un'ora fa non
  // sta attaccando nulla.
  if (!voce || adesso - voce.dalle > FINESTRA_MS) return false;
  return voce.quanti >= MASSIMO_TENTATIVI;
}

export function segnaFallimento(registro: Registro, chiave: string, adesso = Date.now()) {
  const voce = registro.get(chiave);
  if (!voce || adesso - voce.dalle > FINESTRA_MS) {
    registro.set(chiave, { quanti: 1, dalle: adesso });
    return;
  }
  voce.quanti += 1;
}

/** Dopo un ingresso riuscito il conto si azzera. */
export function segnaRiuscita(registro: Registro, chiave: string) {
  registro.delete(chiave);
}
