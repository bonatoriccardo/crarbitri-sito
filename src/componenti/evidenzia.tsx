import { pezzi } from "@/lib/testi-sito";

// Il testo *tra asterischi* in oro, come nei titoli della pagina iniziale.
export function Evidenzia({ testo }: { testo: string }) {
  return pezzi(testo).map((p, i) => (p.oro ? <span key={i} className="text-oro-chiaro">{p.testo}</span> : p.testo));
}
