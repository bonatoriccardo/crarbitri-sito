import { NextResponse } from "next/server";
import { clientServer } from "@/lib/supabase/server";
import { collegaPersonaAUtente } from "@/lib/collegamento";
import { inElenco } from "@/lib/auth";

/**
 * Secondo passo dell'accesso con Face ID / impronta (passkey).
 *
 * Il browser ha appena ottenuto la sessione da Supabase. Qui si fa lo stesso
 * controllo dell'accesso con Google: entra solo chi è nell'elenco e non è
 * «non attivo». Chi salta questa chiamata ha comunque una sessione, ma le
 * passkey di chi diventa non attivo vengono cancellate (salvaPersona), e
 * crearne una richiede di essere già entrati con la mail dell'elenco.
 */
export async function POST(richiesta: Request) {
  // Solo JSON, come le altre rotte di accesso: blocca i moduli di altri siti.
  if (!richiesta.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ errore: "Richiesta non valida." }, { status: 415 });
  }

  const supabase = await clientServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return NextResponse.json({ errore: "Accesso non riuscito. Riprova." }, { status: 401 });
  }

  if (!(await inElenco(data.user.email ?? ""))) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { errore: "Il tuo account non è più nell'elenco del Comitato." },
      { status: 403 },
    );
  }

  await collegaPersonaAUtente();
  return NextResponse.json({ ok: true });
}
