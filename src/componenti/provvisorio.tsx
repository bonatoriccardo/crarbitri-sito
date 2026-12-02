import { PROVVISORIO } from "@/lib/contenuti";

export function Provvisorio() {
  if (!PROVVISORIO) return null;
  return (
    <p role="note" className="mb-8 border-l-4 border-oro bg-carta px-4 py-3 text-sm font-semibold text-blu-scuro">
      Testo provvisorio, da completare
    </p>
  );
}
