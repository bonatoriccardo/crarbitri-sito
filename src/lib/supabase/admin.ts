import "server-only";

import { createClient } from "@supabase/supabase-js";
import { configServer } from "@/lib/config";

/**
 * Client con la chiave segreta: SCAVALCA i permessi del database.
 * Solo per operazioni che l'utente non potrebbe fare da sé. Mai al browser.
 */
export function clientAdmin() {
  const conf = configServer();
  return createClient(conf.NEXT_PUBLIC_SUPABASE_URL, conf.SUPABASE_SECRET_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
