import { notFound } from "next/navigation";
import type { Articolo } from "@/lib/articoli";
import { clienteRedazione, NonRedattore } from "@/lib/redazione";
import { ModuloArticolo } from "../../modulo-articolo";

export const metadata = { title: "Articolo", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export default async function PaginaArticolo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id !== "nuovo" && !UUID.test(id)) notFound();
  const supabase = await clienteRedazione(`/redazione/articolo/${id}`);
  if (!supabase) return <NonRedattore />;
  let articolo: Articolo | null = null;
  if (id !== "nuovo") {
    const { data } = await supabase.from("articolo").select("id, indirizzo, titolo, riassunto, testo, foto, stato, pubblicato_il").eq("id", id).maybeSingle();
    if (!data) notFound();
    articolo = data as Articolo;
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">{articolo ? "Modifica articolo" : "Nuovo articolo"}</h1>
      <ModuloArticolo articolo={articolo} />
    </main>
  );
}
