import { PROVVISORIO } from "@/lib/contenuti";

// Nascosto quando la redazione ha già scritto il testo della pagina.
export function Provvisorio({ nascondi = false }: { nascondi?: boolean }) {
  if (!PROVVISORIO || nascondi) return null;
  return (
    <p role="note" className="mb-8 border-l-4 border-oro bg-carta px-4 py-3 text-sm font-semibold text-blu-scuro">
      Testo provvisorio, da completare
    </p>
  );
}
