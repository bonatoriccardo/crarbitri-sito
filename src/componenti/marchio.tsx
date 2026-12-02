// Marchio tipografico provvisorio, finché non arriva il logo del Comitato.
export function Marchio({ chiaro = true }: { chiaro?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-sm bg-oro font-titoli text-lg font-extrabold italic leading-none text-blu-notte">
        CRA
      </span>
      <span className={`font-titoli font-bold uppercase leading-[1.05] tracking-wide ${chiaro ? "text-white" : "text-blu-scuro"}`}>
        <span className="block text-sm opacity-80">Comitato Regionale Arbitri</span>
        <span className="block text-xl">Rugby Veneto</span>
      </span>
    </span>
  );
}
