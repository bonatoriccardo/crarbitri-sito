import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Avviso } from "@/componenti/avviso";
import { amministratore } from "@/lib/elenco";
import { statistiche, type Voce } from "@/lib/statistiche";

export const dynamic = "force-dynamic";
export const metadata = { title: "Statistiche", robots: { index: false, follow: false } };

const PERIODI = [
  { giorni: 1, nome: "Ultime 24 ore" },
  { giorni: 7, nome: "Ultimi 7 giorni" },
  { giorni: 30, nome: "Ultimi 30 giorni" },
];
const DISPOSITIVI: Record<string, string> = { mobile: "Telefono", desktop: "Computer", tablet: "Tablet" };
const numero = (n: number) => n.toLocaleString("it-IT");

function Elenco({ titolo, voci, nome = (v: string) => v }: { titolo: string; voci: Voce[]; nome?: (v: string) => string }) {
  return (
    <div>
      <h3 className="font-semibold text-blu-scuro">{titolo}</h3>
      {voci.length === 0 ? (
        <p className="mt-1 text-sm text-zinc-500">Nessun dato.</p>
      ) : (
        <ul className="mt-1 space-y-0.5 text-sm text-zinc-700">
          {voci.map((v) => (
            <li key={v.voce} className="flex justify-between gap-4">
              <span className="truncate">{nome(v.voce)}</span>
              <span className="tabular-nums">{numero(v.pagine)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function PaginaStatistiche({ searchParams }: { searchParams: Promise<{ giorni?: string }> }) {
  const { utente, admin } = await amministratore();
  if (!utente) redirect(`/accedi?ritorno=${encodeURIComponent(`https://${(await headers()).get("host")}/gestione/statistiche`)}`);
  if (!admin) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <Avviso tono="attenzione" titolo="Pagina riservata">
          Le statistiche le vede l&apos;amministratore.
        </Avviso>
      </main>
    );
  }

  const token = process.env.VERCEL_STATISTICHE_TOKEN;
  if (!token) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <Avviso tono="attenzione" titolo="Statistiche non collegate">
          Manca la chiave di Vercel (VERCEL_STATISTICHE_TOKEN) nelle impostazioni del sito.
        </Avviso>
      </main>
    );
  }

  const scelto = (await searchParams).giorni;
  const giorni = PERIODI.find((p) => String(p.giorni) === scelto)?.giorni ?? 7;
  const dati = await statistiche(token, giorni);
  const totale = dati.app.reduce((s, a) => s + a.pagine, 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Statistiche</h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-zinc-700">
        Visite al sito e alle app, senza cookie e senza dati personali. Vercel conserva i dati per un mese.
      </p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Periodo">
        {PERIODI.map((p) => (
          <a
            key={p.giorni}
            href={`?giorni=${p.giorni}`}
            aria-current={p.giorni === giorni ? "page" : undefined}
            className={`rounded border px-3 py-1.5 text-sm font-semibold ${p.giorni === giorni ? "border-blu bg-blu text-white" : "border-blu text-blu"}`}
          >
            {p.nome}
          </a>
        ))}
      </nav>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-300 text-zinc-500">
            <tr>
              <th className="py-2 pr-4 font-semibold">App</th>
              <th className="py-2 pr-4 text-right font-semibold">Visitatori</th>
              <th className="py-2 text-right font-semibold">Pagine viste</th>
            </tr>
          </thead>
          <tbody>
            {dati.app.map((a) => (
              <tr key={a.nome} className="border-b border-zinc-100">
                <td className="py-2 pr-4 font-semibold text-blu-scuro">{a.nome}</td>
                <td className="py-2 pr-4 text-right tabular-nums">{a.errore ? "—" : numero(a.visitatori)}</td>
                <td className="py-2 text-right tabular-nums">{a.errore ? "non disponibile" : numero(a.pagine)}</td>
              </tr>
            ))}
            <tr>
              <td className="py-2 pr-4 font-semibold">Totale</td>
              <td />
              <td className="py-2 text-right font-semibold tabular-nums">{numero(totale)}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-xs text-zinc-500">
          Chi usa più app conta come visitatore in ciascuna, per questo i visitatori non si sommano.
        </p>
      </div>

      <section className="mt-10 grid gap-8 sm:grid-cols-2">
        <Elenco titolo="Telefono o computer" voci={dati.dispositivi} nome={(v) => DISPOSITIVI[v] ?? v} />
        <Elenco titolo="Da dove arrivano" voci={dati.provenienza} />
      </section>

      <h2 className="mt-12 font-titoli text-2xl font-bold uppercase tracking-wide text-blu-scuro">Pagine più viste</h2>
      <section className="mt-4 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {dati.app.map((a) => (
          <Elenco key={a.nome} titolo={a.nome} voci={a.piuViste} />
        ))}
      </section>
    </main>
  );
}
