"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { indirizzoDaTitolo, prossimoIndirizzo } from "@/lib/articoli";
import { clientServer } from "@/lib/supabase/server";

type Esito = { errore?: string; id?: string };

// Controllo ripetuto qui: le azioni si possono chiamare anche senza passare dalla pagina. L'ultima guardia resta il database (RLS).
async function redattore() {
  const supabase = await clientServer();
  const { data: utente } = await supabase.auth.getUser();
  if (!utente.user) return null;
  const { data: si } = await supabase.rpc("sono_redattore");
  if (si !== true) return null;
  const { data } = await supabase.auth.getClaims();
  const persona = (data?.claims as { persona_id?: string } | undefined)?.persona_id;
  return { supabase, persona: persona ?? null };
}
const NO = "Non fai parte della redazione.";

const uuid = z.string().uuid();
const schemaArticolo = z.object({
  id: uuid,
  titolo: z.string().trim().min(3, "Il titolo deve avere almeno 3 caratteri.").max(200, "Il titolo è troppo lungo (massimo 200)."),
  riassunto: z.string().trim().max(400, "Il riassunto è troppo lungo (massimo 400)."),
  testo: z.string(),
  foto: z.string().regex(/^[0-9a-f-]{36}\/\d+\.(webp|jpg)$/, "Foto non valida.").nullable(),
  azione: z.enum(["bozza", "pubblica", "ritira"]),
});

const tutti = () => { revalidatePath("/notizie"); revalidatePath("/"); revalidatePath("/redazione"); };

export async function salvaArticolo(dati: FormData): Promise<Esito> {
  const r = await redattore();
  if (!r) return { errore: NO };
  const letto = schemaArticolo.safeParse({
    id: dati.get("id"),
    titolo: dati.get("titolo"),
    riassunto: dati.get("riassunto") ?? "",
    testo: dati.get("testo") ?? "",
    foto: dati.get("foto") || null,
    azione: dati.get("azione"),
  });
  if (!letto.success) return { errore: letto.error.issues[0]?.message ?? "Dati non validi." };
  const a = letto.data;
  if (a.foto && !a.foto.startsWith(`${a.id}/`)) return { errore: "Foto non valida." };
  if (a.azione === "pubblica" && !a.testo.trim()) return { errore: "Scrivi il testo prima di pubblicare." };

  const { data: attuale } = await r.supabase.from("articolo").select("pubblicato_il").eq("id", a.id).maybeSingle();
  const adesso = new Date().toISOString();
  const pubblicato_il = a.azione === "pubblica" ? (attuale?.pubblicato_il ?? adesso) : (attuale?.pubblicato_il ?? null);

  // L'indirizzo si ricalcola finché l'articolo non è mai stato pubblicato; poi non cambia più.
  let indirizzo: string | undefined;
  if (!attuale?.pubblicato_il) {
    const base = indirizzoDaTitolo(a.titolo);
    const { data: simili, error } = await r.supabase.from("articolo").select("indirizzo").like("indirizzo", `${base}%`).neq("id", a.id);
    if (error) return { errore: "Non è stato possibile salvare. Riprova." };
    indirizzo = prossimoIndirizzo(base, (simili ?? []).map((x) => x.indirizzo));
  }

  const comuni = {
    titolo: a.titolo,
    riassunto: a.riassunto,
    testo: a.testo,
    foto: a.foto,
    stato: a.azione === "pubblica" ? "pubblicato" : "bozza",
    pubblicato_il,
    aggiornato_il: adesso,
    ...(indirizzo ? { indirizzo } : {}),
  };
  const { error } = attuale
    ? await r.supabase.from("articolo").update(comuni).eq("id", a.id)
    : await r.supabase.from("articolo").insert({ id: a.id, autore: r.persona, ...comuni });
  if (error) return { errore: "Non è stato possibile salvare. Riprova." };
  tutti();
  return { id: a.id };
}

// shortcut: le foto sostituite o di bozze eliminate restano nel deposito; pulirle se lo spazio (1 GB gratuito) si avvicina.
export async function eliminaArticolo(id: string): Promise<Esito> {
  const r = await redattore();
  if (!r) return { errore: NO };
  if (!uuid.safeParse(id).success) return { errore: "Articolo non valido." };
  const { data, error } = await r.supabase.from("articolo").delete().eq("id", id).eq("stato", "bozza").select("id");
  if (error || !data?.length) return { errore: "Non è stato possibile eliminare. Riprova." };
  tutti();
  return {};
}
