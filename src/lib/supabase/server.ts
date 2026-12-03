import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { configPubblica } from "@/lib/config";

/**
 * Client legato alla sessione dell'utente che sta navigando.
 * Rispetta i permessi del database: vede solo ciò che quell'utente può vedere.
 */
export async function clientServer() {
  const contenitore = await cookies();

  return createServerClient(
    configPubblica.urlSupabase,
    configPubblica.chiavePubblica,
    {
      // Dominio condiviso: la sessione vale su tutti i sottodomini del comitato.
      cookieOptions: { domain: configPubblica.dominioCookie, secure: configPubblica.cookieSicuro },
      cookies: {
        getAll() {
          return contenitore.getAll();
        },
        setAll(daImpostare) {
          try {
            for (const { name, value, options } of daImpostare) {
              contenitore.set(name, value, options);
            }
          } catch {
            // Chiamata da un Server Component: i cookie li aggiorna il proxy.
          }
        },
      },
    },
  );
}
