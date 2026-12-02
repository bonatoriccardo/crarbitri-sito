import { configServer } from "@/lib/config";

export type Accesso = "aspirante" | "arbitro" | "collaboratore" | "non_attivo";
type Indirizzi = Partial<Record<"RISULTATI_URL" | "QUIZ_URL" | "CORSI_URL" | "REFERTO_URL", string>>;

const APP = [
  { nome: "Risultati", chiave: "RISULTATI_URL", descrizione: "Designazioni e risultati delle partite.", per: ["arbitro", "collaboratore"] },
  { nome: "Quiz", chiave: "QUIZ_URL", descrizione: "Quiz sul regolamento.", per: ["arbitro", "collaboratore"] },
  { nome: "Referto", chiave: "REFERTO_URL", descrizione: "Il referto di gara, anche senza connessione.", per: ["arbitro", "collaboratore"] },
  { nome: "Corsi arbitri", chiave: "CORSI_URL", descrizione: "Corsi di formazione e iscrizioni.", per: ["aspirante", "arbitro", "collaboratore"] },
] as const;

/** Le app che la persona può aprire; quelle senza indirizzo configurato si saltano. */
export function appPerAccesso(accesso: Accesso | null, urls: Indirizzi = configServer()) {
  return APP.flatMap(({ nome, chiave, descrizione, per }) => {
    const url = urls[chiave];
    return accesso && (per as readonly string[]).includes(accesso) && url ? [{ nome, url, descrizione }] : [];
  });
}
