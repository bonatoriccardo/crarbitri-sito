// Fascia blu in cima alle pagine interne.
export function Intestazione({ occhiello, titolo, sotto }: { occhiello?: string; titolo: string; sotto?: React.ReactNode }) {
  return (
    <div className="campo scalino text-white">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:pt-16">
        {occhiello && <p className="font-titoli text-sm font-bold uppercase tracking-[0.25em] text-oro-chiaro">{occhiello}</p>}
        <h1 className="mt-2 max-w-4xl break-words font-titoli text-5xl font-extrabold uppercase leading-[0.95] sm:text-6xl">{titolo}</h1>
        {sotto && <div className="mt-4 max-w-2xl text-lg text-white/80">{sotto}</div>}
      </div>
    </div>
  );
}
