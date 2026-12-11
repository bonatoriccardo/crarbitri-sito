import { configServer } from "@/lib/config";

export type Accesso = "aspirante" | "arbitro" | "collaboratore" | "non_attivo";
type Indirizzi = Partial<Record<"RISULTATI_URL" | "QUIZ_URL" | "CORSI_URL" | "REFERTO_URL", string>>;

export const APP = [
  { nome: "Risultati", slug: "risultati", chiave: "RISULTATI_URL", descrizione: "Designazioni e risultati delle partite.", per: ["arbitro", "collaboratore"] },
  { nome: "Quiz", slug: "quiz", chiave: "QUIZ_URL", descrizione: "Quiz sul regolamento.", per: ["arbitro", "collaboratore"] },
  { nome: "Referto", slug: "referto", chiave: "REFERTO_URL", descrizione: "Il referto di gara, anche senza connessione.", per: ["arbitro", "collaboratore"] },
  { nome: "Corsi arbitri", slug: "corsi", chiave: "CORSI_URL", descrizione: "Corsi di formazione e iscrizioni.", per: ["aspirante", "arbitro", "collaboratore"] },
] as const;

/** Le app che la persona può aprire; quelle senza indirizzo configurato si saltano. */
export function appPerAccesso(accesso: Accesso | null, urls: Indirizzi = configServer()) {
  return APP.flatMap(({ nome, chiave, descrizione, per }) => {
    const url = urls[chiave];
    return accesso && (per as readonly string[]).includes(accesso) && url ? [{ nome, url, descrizione }] : [];
  });
}
