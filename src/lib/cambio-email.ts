type Account = { id: string; haStorico: boolean };

/** Cosa fare quando l'amministratore cambia l'email di accesso di una persona. */
export function decidiCambioEmail(a: { nuova: string; attuale: string; accountEsistente: Account | null }) {
  if (a.nuova.trim().toLowerCase() === a.attuale.trim().toLowerCase()) return { esito: "invariata" as const };
  if (!a.accountEsistente) return { esito: "cambia" as const };
  if (a.accountEsistente.haStorico) {
    return {
      esito: "bloccato" as const,
      motivo: "Esiste già un account con questa email e ha uno storico: va risolto a mano, non si può unire.",
    };
  }
  return { esito: "unisci" as const, accountDaEliminare: a.accountEsistente.id };
}
