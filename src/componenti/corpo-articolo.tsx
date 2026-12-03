import { paragrafi } from "@/lib/testo-articolo";

// Solo elementi React: il testo dell'articolo non diventa mai HTML.
export function CorpoArticolo({ testo }: { testo: string }) {
  return (
    <div className="mt-6 grid gap-4 leading-relaxed text-zinc-800">
      {paragrafi(testo).map((parti, i) => (
        <p key={i} className="whitespace-pre-line break-words">
          {parti.map((x, j) =>
            x.tipo === "link" ? (
              <a key={j} className="text-blu underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={x.valore} rel="noopener noreferrer" target="_blank">{x.valore}</a>
            ) : (
              x.valore
            ),
          )}
        </p>
      ))}
    </div>
  );
}
