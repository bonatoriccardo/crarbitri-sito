import Link from "next/link";
import { ModuloNazionali } from "./modulo-nazionali";
import { dataArticolo, type Articolo } from "@/lib/articoli";
import { dataIt } from "@/lib/partita";
import { nazionali } from "@/lib/nazionali";
import { settimana } from "@/lib/risultati";
import { clienteRedazione, NonRedattore } from "@/lib/redazione";

export const metadata = { title: "Redazione", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Redazione() {
  const supabase = await clienteRedazione("/redazione");
  if (!supabase) return <NonRedattore />;
  const { data, error } = await supabase
    .from("articolo")
    .select("id, titolo, stato, pubblicato_il, aggiornato_il")
    .order("aggiornato_il", { ascending: false });
  const articoli = (data ?? []) as Pick<Articolo, "id" | "titolo" | "stato" | "pubblicato_il">[];
  const sett = settimana(new Date());
  const naz = await nazionali({ lunedi: sett.lunedi, domenica: "9999-12-31" });
  const bottone = "inline-block rounded bg-blu px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Redazione</h1>
      <Link href="/redazione/articolo/nuovo" className={`${bottone} mt-6`}>Nuovo articolo</Link>
      <h2 className="mt-10 font-titoli text-2xl font-bold uppercase text-blu-scuro">Articoli</h2>
      {error ? (
        <p role="alert" className="mt-3 text-red-800">Non riesco a leggere gli articoli. Riprova più tardi.</p>
      ) : articoli.length === 0 ? (
        <p className="mt-3 text-zinc-700">Nessun articolo.</p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {articoli.map((a) => (
            <li key={a.id}>
              <Link href={`/redazione/articolo/${a.id}`} className="flex flex-wrap items-baseline justify-between gap-2 rounded border border-zinc-300 p-3 hover:border-blu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
                <span className="font-semibold text-blu-scuro">{a.titolo}</span>
                <span className="text-sm text-zinc-600">{a.stato === "bozza" ? "Bozza" : `Pubblicato il ${dataArticolo(a.pubblicato_il)}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <h2 className="mt-10 font-titoli text-2xl font-bold uppercase text-blu-scuro">Designazioni nazionali</h2>
      <p className="mt-1 text-sm text-zinc-600">Da lunedì {dataIt(sett.lunedi)} in avanti. Compaiono in «Designazioni».</p>
      <ModuloNazionali elenco={naz ?? []} />
    </main>
  );
}
