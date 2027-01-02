import { notFound } from "next/navigation";
import { immagineAnteprima } from "@/lib/anteprima";
import { APP } from "@/lib/app-personali";
import { corsiSospesi } from "@/lib/sospensione";

// Immagine dell'anteprima quando si condivide il link di un'app (passa da /accedi).
export async function GET(_: Request, { params }: { params: Promise<{ app: string }> }) {
  const { app: slug } = await params;
  const app = APP.find((a) => a.slug === slug);
  if (!app || (slug === "corsi" && corsiSospesi())) notFound();
  const risposta = await immagineAnteprima(app.nome.split(" ")[0]);
  risposta.headers.set("Cache-Control", "public, max-age=86400");
  return risposta;
}
