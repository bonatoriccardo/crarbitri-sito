// Stemma della FIR (lo stesso di Corsi) e nome del Comitato come testo vero.
export function Marchio({ chiaro = true }: { chiaro?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img src="/stemma-fir.svg" alt="" width={744} height={853} className="h-12 w-auto shrink-0" />
      <span className={`font-titoli font-bold uppercase leading-[1.05] tracking-wide ${chiaro ? "text-white" : "text-blu-scuro"}`}>
        <span className="block text-sm opacity-80">Comitato Regionale Arbitri</span>
        <span className="block text-xl">Rugby Veneto</span>
      </span>
    </span>
  );
}
