import type { MetadataRoute } from "next";
import { ultimiArticoli } from "@/lib/articoli";
import { configServer } from "@/lib/config";
import { corsiSospesi } from "@/lib/sospensione";

export const dynamic = "force-dynamic";

const PAGINE = ["/", "/notizie", "/chi-siamo", "/sezioni", "/contatti", "/diventa-arbitro", "/privacy"];
const SOSPESE = ["/diventa-arbitro", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sito = configServer().SITO_URL;
  // shortcut: al massimo 500 notizie, rivedere se l'archivio cresce oltre.
  const notizie = await ultimiArticoli(500);
  return [
    ...PAGINE.filter((p) => !corsiSospesi() || !SOSPESE.includes(p)).map((p) => ({ url: new URL(p, sito).href })),
    ...notizie.map((a) => ({ url: new URL(`/notizie/${a.indirizzo}`, sito).href, lastModified: a.pubblicato_il ?? undefined })),
  ];
}
