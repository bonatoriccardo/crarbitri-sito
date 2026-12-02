// Lettura dei dati pubblici di Risultati. Al browser arrivano solo i campi elencati qui.
export type Campionato = { id: string; nome: string; categoria?: string; stagione?: string; classificaAttiva?: boolean; inCorso?: boolean };
export type Partita = {
  id: string; campionatoId: string; campionatoNome: string; squadraCasaNome: string; squadraTrasfertaNome: string;
  data: string; ora?: string; campo?: string; stato: string; puntiCasa?: number; puntiTrasferta?: number;
  nomeArbitro?: string; sezioneArbitro?: string; fase?: string; dataOriginale?: string;
};
export type RigaClassifica = {
  squadra: string; girone: string; posizione: number; giocate: number; vinte: number; pareggiate: number; perse: number;
  puntiFatti: number; puntiSubiti: number; bonusMete: number; bonusSconfitta: number; penalita?: number; punti: number;
};

const CAMPI_PARTITA = ["id", "campionatoId", "campionatoNome", "squadraCasaNome", "squadraTrasfertaNome", "data", "ora", "campo", "stato", "puntiCasa", "puntiTrasferta", "nomeArbitro", "sezioneArbitro", "fase", "dataOriginale"] as const;
const CAMPI_RIGA = ["squadra", "girone", "posizione", "giocate", "vinte", "pareggiate", "perse", "puntiFatti", "puntiSubiti", "bonusMete", "bonusSconfitta", "penalita", "punti"] as const;

function solo<T>(o: Record<string, unknown>, campi: readonly string[]): T {
  return Object.fromEntries(campi.filter((c) => o[c] != null).map((c) => [c, o[c]])) as T;
}

export async function leggi<T>(azione: string, parametri: Record<string, string> = {}): Promise<T | null> {
  // RISULTATI_DATI_URL: da dove leggere i dati, se diverso dall'app aperta da /area
  // (sulla prova: Risultati di prova è protetto, i dati pubblici si leggono da quello vero).
  const base = process.env.RISULTATI_DATI_URL || process.env.RISULTATI_URL; // senza: «Dati non disponibili»
  if (!base) return null;
  try {
    const url = `${base.replace(/\/$/, "")}/api?${new URLSearchParams({ action: azione, ...parametri })}`;
    const r = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    const j = (await r.json()) as { success?: boolean; data?: T };
    return j.success === true ? (j.data ?? null) : null;
  } catch {
    return null;
  }
}

export async function campionati(): Promise<Campionato[] | null> {
  const d = await leggi<Record<string, unknown>[]>("championships");
  if (!Array.isArray(d)) return null;
  return d.filter((c) => c.inCorso !== false).map((c) => solo<Campionato>(c, ["id", "nome", "categoria", "stagione", "classificaAttiva", "inCorso"]));
}

export async function partite(campionatoId?: string): Promise<Partita[] | null> {
  const d = await leggi<Record<string, unknown>[]>("matches", campionatoId ? { campionatoId } : {});
  return Array.isArray(d) ? d.map((p) => solo<Partita>(p, CAMPI_PARTITA)) : null;
}

export async function classifica(campionatoId: string): Promise<RigaClassifica[] | null> {
  const d = await leggi<{ righe?: Record<string, unknown>[] }>("standings", { campionatoId });
  return Array.isArray(d?.righe) ? d.righe.map((r) => solo<RigaClassifica>({ girone: "", ...r }, CAMPI_RIGA)) : null;
}

const aRoma = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" });

export function settimana(giorno: Date): { lunedi: string; domenica: string } {
  const oggi = new Date(`${aRoma.format(giorno)}T12:00:00Z`);
  const indietro = (oggi.getUTCDay() + 6) % 7; // lunedì = 0
  const giorno_ = (extra: number) => new Date(oggi.getTime() + (extra - indietro) * 86400000).toISOString().slice(0, 10);
  return { lunedi: giorno_(0), domenica: giorno_(6) };
}

export function nellaSettimana(partite: Partita[], s: { lunedi: string; domenica: string }): Partita[] {
  return partite
    .filter((p) => p.data >= s.lunedi && p.data <= s.domenica)
    .sort((a, b) => (a.data + (a.ora ?? "")).localeCompare(b.data + (b.ora ?? "")));
}
