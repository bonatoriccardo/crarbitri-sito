// Parti pure, senza server: usabili anche dal browser.
import { configPubblica } from "@/lib/config";

export function indirizzoDaTitolo(titolo: string): string {
  const base = titolo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  return base || "articolo";
}

// Se l'indirizzo c'è già si aggiunge -2, -3...
export function prossimoIndirizzo(base: string, esistenti: string[]): string {
  let candidato = base;
  for (let n = 2; esistenti.includes(candidato); n++) candidato = `${base}-${n}`;
  return candidato;
}

export type Parte = { tipo: "testo" | "link"; valore: string };

// Paragrafi separati da riga vuota; gli indirizzi web diventano link. Niente HTML: tutto resta testo.
export function paragrafi(testo: string): Parte[][] {
  return testo
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) =>
      p
        .split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/)
        .filter((v) => v !== "")
        .map((v): Parte => ({ tipo: /^https?:\/\//.test(v) ? "link" : "testo", valore: v })),
    );
}

export const urlFoto = (percorso: string) =>
  `${configPubblica.urlSupabase}/storage/v1/object/public/articoli/${percorso}`;

const giornoIt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
export const dataArticolo = (iso: string | null) => (iso ? giornoIt.format(new Date(iso)) : "");
