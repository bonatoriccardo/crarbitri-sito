"use client";

import { createBrowserClient } from "@supabase/ssr";
import { configPubblica } from "@/lib/config";

export function clientBrowser() {
  return createBrowserClient(
    configPubblica.urlSupabase,
    configPubblica.chiavePubblica,
    // Dominio condiviso: la sessione vale su tutti i sottodomini del comitato.
    { cookieOptions: { domain: configPubblica.dominioCookie, secure: configPubblica.cookieSicuro } },
  );
}
