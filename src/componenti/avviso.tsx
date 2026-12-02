/** Riquadro di avviso con una barra colorata a sinistra. */
export function Avviso({
  tono = "neutro",
  titolo,
  children,
}: {
  tono?: "neutro" | "attenzione" | "errore" | "conferma";
  titolo?: string;
  children: React.ReactNode;
}) {
  const barra = {
    neutro: "border-zinc-300",
    attenzione: "border-oro",
    errore: "border-red-500",
    conferma: "border-blu",
  }[tono];

  return (
    <div className={`border-l-4 py-1 pl-4 ${barra}`}>
      {titolo && <p className="font-semibold text-blu-scuro">{titolo}</p>}
      <div className="text-sm leading-relaxed text-zinc-700">{children}</div>
    </div>
  );
}
