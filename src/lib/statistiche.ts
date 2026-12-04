// Statistiche di visita delle 5 app, lette dall'API di Vercel Web Analytics.
// Vercel le mostra un progetto alla volta: qui si mettono insieme.

const API = "https://api.vercel.com/v1/query/web-analytics/visits";
const TEAM = "team_zDu9ZyLqGByK9qR2ASxFOWqF";

export const APP = [
  { nome: "Sito", progetto: "crarbitri-sito" },
  { nome: "Risultati", progetto: "scoreboard-crv" },
  { nome: "Corsi", progetto: "gestionale-corsi-arbitri" },
  { nome: "Quiz", progetto: "quiz-arbitri-veneto" },
  { nome: "Referto", progetto: "referto-arbitrale" },
] as const;

export type Voce = { voce: string; visitatori: number; pagine: number };
type Riga = Record<string, string | number | null> & { visitors: number; pageviews: number };

/** Somma le stesse voci di più app e tiene le prime `quante` per pagine viste. «Others» di Vercel è un resto, non una voce. */
export function unisci(elenchi: Riga[][], chiave: string, quante = 5): Voce[] {
  const somma = new Map<string, Voce>();
  for (const righe of elenchi)
    for (const r of righe) {
      const voce = String(r[chiave] ?? "");
      if (!voce || voce === "Others") continue;
      const v = somma.get(voce) ?? { voce, visitatori: 0, pagine: 0 };
      v.visitatori += r.visitors;
      v.pagine += r.pageviews;
      somma.set(voce, v);
    }
  return [...somma.values()].sort((a, b) => b.pagine - a.pagine).slice(0, quante);
}

async function leggi(token: string, progetto: string, giorni: number, per: string) {
  const fine = new Date();
  const q = new URLSearchParams({
    teamId: TEAM,
    projectId: progetto,
    since: new Date(fine.getTime() - giorni * 86_400_000).toISOString(),
    until: fine.toISOString(),
    by: per,
    limit: "10",
  });
  const r = await fetch(`${API}/aggregate?${q}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!r.ok) throw new Error(`Vercel ${r.status}`);
  return (await r.json()).data;
}

export async function statistiche(token: string, giorni: number) {
  const perApp = await Promise.all(
    APP.map(async ({ nome, progetto }) => {
      try {
        const [pagine, dispositivi, provenienza] = await Promise.all([
          leggi(token, progetto, giorni, "requestPath") as Promise<Riga[]>,
          leggi(token, progetto, giorni, "deviceType") as Promise<Riga[]>,
          leggi(token, progetto, giorni, "referrerHostname") as Promise<Riga[]>,
        ]);
        // Totali dai dispositivi: «count» di Vercel arrotonda alla mezzanotte e lascia fuori il giorno in corso.
        const somma = (k: "visitors" | "pageviews") => dispositivi.reduce((t, r) => t + r[k], 0);
        return { nome, visitatori: somma("visitors"), pagine: somma("pageviews"), piuViste: unisci([pagine], "requestPath"), dispositivi, provenienza, errore: false };
      } catch {
        return { nome, visitatori: 0, pagine: 0, piuViste: [], dispositivi: [], provenienza: [], errore: true };
      }
    }),
  );
  return {
    app: perApp,
    dispositivi: unisci(perApp.map((a) => a.dispositivi), "deviceType"),
    provenienza: unisci(perApp.map((a) => a.provenienza), "referrerHostname"),
  };
}
