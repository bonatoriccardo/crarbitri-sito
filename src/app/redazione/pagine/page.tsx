import Link from "next/link";
import { clienteRedazione, NonRedattore } from "@/lib/redazione";
import { GRUPPI_TESTI, testiSalvati } from "@/lib/testi-sito";
import { ModuloTesti } from "./modulo-testi";

export const metadata = { title: "Pagine del sito", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PagineSito() {
  if (!(await clienteRedazione("/redazione/pagine"))) return <NonRedattore />;
  const salvati = await testiSalvati();
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Link href="/redazione" className="text-blu underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">← Redazione</Link>
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Pagine del sito</h1>
      <p className="mt-2 text-zinc-700">
        Una riga vuota separa i paragrafi; gli indirizzi web diventano link. Nei titoli, il testo *tra asterischi* appare in oro. Se svuoti un campo, il sito torna al testo di partenza.
      </p>
      <ModuloTesti gruppi={GRUPPI_TESTI} salvati={salvati} />
    </main>
  );
}
