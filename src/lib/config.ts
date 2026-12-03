import { z } from "zod";

/**
 * Legge un interruttore scritto a mano in un file di configurazione.
 *
 * Non si usa z.coerce.boolean(): quello applica Boolean() alla stringa, e in
 * JavaScript ogni testo non vuoto e' vero — «false» compreso. Scrivere
 * SMTP_SICURO=false attivava il TLS diretto sulla porta 587, che parla in
 * chiaro finche' non si fa STARTTLS: la connessione falliva e basta. Sulla
 * stessa riga EMAIL_SPENTA=false avrebbe spento tutta la posta in silenzio,
 * che e' il guasto peggiore dei due perche' non si vede.
 *
 * Qui vale il senso che ha per chi scrive il file: vero solo se lo dice.
 */
export function interruttore(predefinito: boolean) {
  return z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined || v.trim() === "") return predefinito;
      return ["1", "true", "si", "sì", "yes", "on"].includes(v.trim().toLowerCase());
    });
}

const schemaServer = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  SITO_URL: z.string().url(),
  // Indirizzi delle app: un'app senza indirizzo non compare in «le mie app».
  RISULTATI_URL: z.string().url().optional(),
  QUIZ_URL: z.string().url().optional(),
  CORSI_URL: z.string().url().optional(),
  REFERTO_URL: z.string().url().optional(),
  // A chi scrivere se l'account non ha app o per i dati personali.
  CONTATTO_EMAIL: z.string().email().optional(),
  SMTP_USER: z.string().email(),
  SMTP_PASSWORD: z.string().min(1),
  // Indirizzo da cui la posta risulta spedita, se diverso da SMTP_USER
  // (con un servizio di invio l'utenza è un codice tecnico).
  EMAIL_MITTENTE: z.string().email().optional(),
  SMTP_HOST: z.string().min(1).default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  // La 465 parla cifrato dal primo istante; la 587 passa a TLS con STARTTLS.
  SMTP_SICURO: interruttore(false),
  // Modalità di prova: se valorizzata, OGNI messaggio va a questo indirizzo.
  // Va lasciata vuota in esercizio.
  EMAIL_DIROTTA_A: z.string().email().optional(),
  // Spegne del tutto l'invio: i messaggi si costruiscono ma non partono.
  EMAIL_SPENTA: interruttore(false),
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
  // Il cookie della sessione viaggia solo su https: su una rete pubblica
  // nessuno lo legge di passaggio. In locale si lavora su http.
  cookieSicuro: process.env.NODE_ENV === "production",
};
