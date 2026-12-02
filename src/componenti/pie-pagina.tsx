import { NOME_COMITATO } from "@/lib/navigazione";

const SEZIONI = [
  ["padova", "Padova"],
  ["rovigo", "Rovigo"],
  ["san-dona", "San Donà"],
  ["treviso", "Treviso"],
  ["verona", "Verona"],
];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";

export function PiePagina() {
  return (
    <footer className="mt-12 bg-blu-scuro text-white">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="font-titoli text-xl font-bold uppercase tracking-wide">{NOME_COMITATO}</p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
          {SEZIONI.map(([id, nome]) => (
            <li key={id}>
              <a className={`hover:underline ${focus}`} href={`/sezioni#${id}`}>{nome}</a>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <a className={`underline ${focus}`} href="/contatti">Contatti</a>
          <a className={`underline ${focus}`} href="/privacy">Informativa privacy</a>
        </p>
      </div>
    </footer>
  );
}
