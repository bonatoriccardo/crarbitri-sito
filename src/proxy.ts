import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { daScollegare } from "@/lib/sospensione";

/**
 * La politica di sicurezza dei contenuti: dice al browser da dove può
 * caricare script, stili e immagini, e rifiuta il resto. Gli script portano
 * un contrassegno usa-e-getta generato a ogni richiesta, che Next applica ai
 * propri script: così non serve autorizzare in blocco il codice nella pagina.
 */
function politicaContenuti(contrassegno: string, urlSupabase: string) {
  return [
    "default-src 'self'",
    // In sviluppo React usa eval per i messaggi d'errore (guida CSP di Next).
    `script-src 'self' 'nonce-${contrassegno}' 'strict-dynamic'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
    // React usa gli stili in linea per gli attributi `style`.
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${urlSupabase}`,
    "font-src 'self'",
    // Il browser parla direttamente con Supabase per l'accesso e il rinnovo.
    `connect-src 'self' ${urlSupabase}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export default async function proxy(richiesta: NextRequest) {
  const contrassegno = crypto.randomUUID().replace(/-/g, "");
  const politica = politicaContenuti(
    contrassegno,
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  );

  // Anche sulla richiesta: è da lì che Next ricava il contrassegno.
  richiesta.headers.set("x-nonce", contrassegno);
  richiesta.headers.set("Content-Security-Policy", politica);

  let risposta = NextResponse.next({ request: { headers: richiesta.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      // Dominio condiviso con le app: la sessione rinnovata vale per tutte.
      // Solo https, come in lib/config.ts (cookieSicuro).
      cookieOptions: {
        domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN || undefined,
        secure: process.env.NODE_ENV === "production",
      },
      cookies: {
        getAll: () => richiesta.cookies.getAll(),
        setAll(daImpostare) {
          for (const { name, value } of daImpostare) {
            richiesta.cookies.set(name, value);
          }
          risposta = NextResponse.next({ request: { headers: richiesta.headers } });
          for (const { name, value, options } of daImpostare) {
            risposta.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Va chiamato: rinnova la sessione scaduta e riscrive i cookie.
  const { data } = await supabase.auth.getClaims();
  // Chiude la sessione su tutti i dispositivi e toglie i cookie: la pagina lo tratta da esterno.
  if (daScollegare(data?.claims)) await supabase.auth.signOut();

  risposta.headers.set("Content-Security-Policy", politica);
  return risposta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
