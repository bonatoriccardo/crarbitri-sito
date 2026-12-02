import { configPubblica } from "@/lib/config";

export type Articolo = {
  id: string;
  indirizzo: string;
  titolo: string;
  riassunto: string;
  testo: string;
  foto: string | null;
  stato: "bozza" | "pubblicato";
  pubblicato_il: string | null;
};

// Import al momento dell'uso: i test delle funzioni pure non caricano next/headers.
const cliente = async () => (await import("@/lib/supabase/server")).clientServer();

const COLONNE = "id, indirizzo, titolo, riassunto, testo, foto, stato, pubblicato_il";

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

export type Parte = { tipo: "testo" | "link"; valore: string };

// Paragrafi separati da riga vuota; gli indirizzi web diventano link. Niente HTML: tutto resta testo.
export function paragrafi(testo: string): Parte[][] {
  return testo
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) =>
      p
        .split(/(https?:\/\/[^\s<>"]+)/)
        .filter((v) => v !== "")
        .map((v): Parte => ({ tipo: /^https?:\/\//.test(v) ? "link" : "testo", valore: v })),
    );
}

export const urlFoto = (percorso: string) =>
  `${configPubblica.urlSupabase}/storage/v1/object/public/articoli/${percorso}`;

export async function ultimiArticoli(n: number): Promise<Articolo[]> {
  try {
    const { data, error } = await (await cliente())
      .from("articolo")
      .select(COLONNE)
      .eq("stato", "pubblicato")
      .order("pubblicato_il", { ascending: false })
      .limit(n);
    return error || !data ? [] : (data as Articolo[]);
  } catch {
    return [];
  }
}

export async function articoloDa(indirizzo: string): Promise<Articolo | null> {
  try {
    const { data, error } = await (await cliente())
      .from("articolo")
      .select(COLONNE)
      .eq("indirizzo", indirizzo)
      .eq("stato", "pubblicato")
      .maybeSingle();
    return error ? null : (data as Articolo | null);
  } catch {
    return null;
  }
}

const giornoIt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
export const dataArticolo = (iso: string | null) => (iso ? giornoIt.format(new Date(iso)) : "");
