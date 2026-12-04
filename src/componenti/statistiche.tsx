"use client";
import { Analytics } from "@vercel/analytics/next";

// Statistiche di visita di Vercel, senza cookie. Si manda solo l'indirizzo della pagina:
// nei parametri ci sono codici di accesso e indirizzi di ritorno.
export function Statistiche() {
  return <Analytics beforeSend={(e) => ({ ...e, url: e.url.replace(/[?#].*/, "") })} />;
}
