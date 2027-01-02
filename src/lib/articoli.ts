import { senzaCorsi } from "@/lib/sospensione";

export * from "@/lib/testo-articolo";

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
    return error || !data ? null : { ...(data as Articolo), testo: senzaCorsi(data.testo) };
  } catch {
    return null;
  }
}

