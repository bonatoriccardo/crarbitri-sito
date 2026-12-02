import { PROVVISORIO } from "@/lib/contenuti";

export function Provvisorio() {
  if (!PROVVISORIO) return null;
  return (
    <p role="note" className="mb-6 rounded border border-oro bg-oro/10 px-4 py-2 text-sm font-semibold text-blu-scuro">
      Testo provvisorio, da completare
    </p>
  );
}
