// Solo il nome del Comitato: niente stemma FIR sul sito (Riccardo, 2 gennaio 2027).
export function Marchio({ chiaro = true }: { chiaro?: boolean }) {
  return (
    <span className={`block font-titoli font-bold uppercase leading-[1.05] tracking-wide ${chiaro ? "text-white" : "text-blu-scuro"}`}>
      <span className="block text-sm opacity-80">Comitato Regionale Arbitri</span>
      <span className="block text-xl">Rugby Veneto</span>
    </span>
  );
}
