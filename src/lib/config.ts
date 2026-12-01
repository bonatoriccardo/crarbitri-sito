import { z } from "zod";

const schemaServer = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  SITO_URL: z.string().url(),
});

let cache: z.infer<typeof schemaServer> | null = null;

// Meglio un errore chiaro all'avvio che un comportamento incomprensibile dopo.
export function configServer() {
  if (cache) return cache;
  const esito = schemaServer.safeParse(process.env);
  if (!esito.success) {
    const mancanti = esito.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Configurazione incompleta nel file .env: controlla ${mancanti}`);
  }
  cache = esito.data;
  return cache;
}

// Letti con il nome intero perché Next li sostituisce nel codice del browser.
export const configPubblica = {
  urlSupabase: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  chiavePubblica: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  // Vuoto in locale: il cookie resta sull'host corrente.
  dominioCookie: process.env.NEXT_PUBLIC_COOKIE_DOMAIN || undefined,
};
