import { NextResponse } from "next/server";
import { clientAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const ATTESA_MS = 8_000;

/** Prova un servizio: vero se risponde entro il tempo senza errore del server. */
async function prova(controllo: () => Promise<boolean>) {
  const inizio = Date.now();
  try {
    const ok = await Promise.race([
      controllo(),
      new Promise<boolean>((_, no) => setTimeout(() => no(new Error("tempo scaduto")), ATTESA_MS)),
    ]);
    return { ok, ms: Date.now() - inizio };
  } catch {
    return { ok: false, ms: Date.now() - inizio };
  }
}

// Un'app è su se la pagina risponde senza errore 5xx (il rimando ad /accedi va bene).
const pagina = (url: string) => async () =>
  (await fetch(url, { redirect: "manual", cache: "no-store" })).status < 500;

/**
 * Pagina di controllo per il monitor esterno: 200 se tutto risponde, 503 se
 * qualcosa è giù. Mostra solo vero/falso e tempi, nessun dato personale.
 */
export async function GET() {
  const app = { corsi: process.env.CORSI_URL, quiz: process.env.QUIZ_URL, risultati: process.env.RISULTATI_URL, referto: process.env.REFERTO_URL };
  const controlli: Record<string, () => Promise<boolean>> = {
    database: async () => !(await clientAdmin().from("persona").select("id", { head: true, count: "exact" }).limit(1)).error,
  };
  for (const [nome, url] of Object.entries(app)) if (url) controlli[nome] = pagina(url);

  const voci = Object.entries(controlli);
  const esiti = await Promise.all(voci.map(([, c]) => prova(c)));
  const servizi = Object.fromEntries(voci.map(([n], i) => [n, esiti[i]]));
  const tuttoOk = esiti.every((e) => e.ok);

  return NextResponse.json(
    { ok: tuttoOk, servizi },
    { status: tuttoOk ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
