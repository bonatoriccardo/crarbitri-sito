import type { Partita, RigaClassifica } from "./risultati";

export function esitoPartita(p: Partita): string {
  if (p.stato === "giocata") return p.puntiCasa != null && p.puntiTrasferta != null ? `${p.puntiCasa} - ${p.puntiTrasferta}` : "";
  if (p.stato === "programmata") return p.ora ? `ore ${p.ora}` : "";
  return p.stato ? p.stato.charAt(0).toUpperCase() + p.stato.slice(1) : "";
}

export function arbitroPartita(p: Partita): string {
  if (!p.nomeArbitro) return "Da designare";
  return p.sezioneArbitro ? `${p.nomeArbitro} (${p.sezioneArbitro})` : p.nomeArbitro;
}

// Le righe arrivano già ordinate per girone e posizione.
export const perGirone = (righe: RigaClassifica[]) => raggruppa(righe, (r) => r.girone ?? "").map(([girone, righe]) => ({ girone, righe }));

const giornoIt = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const dataIt = (aaaammgg: string) => giornoIt.format(new Date(`${aaaammgg}T12:00:00Z`));

export function raggruppa<T>(voci: T[], chiave: (v: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const v of voci) m.set(chiave(v), [...(m.get(chiave(v)) ?? []), v]);
  return [...m];
}
