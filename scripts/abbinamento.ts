// Abbinamento delle righe delle tre app in persone dell'elenco unico.
// Funzione pura: nessuna lettura di database, nessuna decisione sui dubbi.
// Regola: ogni riga finita in un dubbio, e le righe con la sua stessa email,
// non producono persone: le decide Riccardo (carica-elenco.ts --applica).

export type App = "risultati" | "quiz" | "corsi";
export type Accesso = "aspirante" | "arbitro" | "collaboratore" | "non_attivo";
export type TipoDubbio =
  | "email_personale"
  | "stato_in_disaccordo"
  | "doppione"
  | "solo_quiz"
  | "senza_email"
  | "senza_email_federale";

// ruolo: Risultati arbitro|designatore|admin; Quiz referee|author|section_manager|admin;
// Corsi aspirante. attivo: Risultati utenti.attivo; Quiz status = 'active'; Corsi sempre true.
export type Riga = {
  app: App;
  id: string;
  email: string | null;
  nome: string;
  cognome: string;
  sezione: string | null;
  attivo: boolean;
  ruolo: string;
  capo_sezione?: boolean;
};

export type PersonaDaCreare = {
  email: string;
  nome: string;
  cognome: string;
  sezione: string | null;
  accesso: Accesso;
  collegamenti: Partial<Record<App, string>>;
};

export type Dubbio = { tipo: TipoDubbio; righe: string[] };

export const chiaveRiga = (r: Pick<Riga, "app" | "id">) => `${r.app}:${r.id}`;

export const normalizzaEmail = (e: string | null) => e?.replace(/\s+/g, "").toLowerCase() || null;
const federale = (e: string) => e.endsWith("@federugby.it");
const nomeChiave = (r: Riga) =>
  `${r.nome}${r.cognome}`.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase();

/**
 * Accesso di un gruppo di righe della stessa persona. Risultati è l'archivio
 * di riferimento: se c'è, decide lui; poi Quiz; poi Corsi (aspirante).
 * Un capo sezione è arbitro anche se non attivo; un non attivo è non_attivo.
 */
export function accessoDa(righe: Riga[]): Accesso {
  const r = righe.find((x) => x.app === "risultati") ?? righe.find((x) => x.app === "quiz");
  if (!r) return "aspirante";
  if (r.capo_sezione) return "arbitro";
  if (!r.attivo) return "non_attivo";
  return r.ruolo === "arbitro" || r.ruolo === "referee" ? "arbitro" : "collaboratore";
}

/** Una persona da un gruppo di righe; email e accesso si possono imporre (decisioni di Riccardo). */
export function personaDa(righe: Riga[], email: string, accesso = accessoDa(righe)): PersonaDaCreare {
  const r = righe.find((x) => x.app === "risultati") ?? righe[0]!;
  const collegamenti: PersonaDaCreare["collegamenti"] = {};
  // Prima le righe con l'email scelta: chi ha due account Quiz resta collegato a quello federale (con lo storico).
  const ordinate = [...righe].sort((a, b) => Number(normalizzaEmail(b.email) === email) - Number(normalizzaEmail(a.email) === email));
  for (const x of ordinate) collegamenti[x.app] ??= x.id;
  return { email, nome: r.nome, cognome: r.cognome, sezione: r.sezione, accesso, collegamenti };
}

export function abbina(righe: Riga[]): { persone: PersonaDaCreare[]; dubbi: Dubbio[] } {
  const dubbi: Dubbio[] = [];
  const dubbiose = new Set<string>(); // email di gruppi esclusi
  const gruppi = new Map<string, Riga[]>();

  for (const r of righe) {
    const email = normalizzaEmail(r.email);
    if (!email) {
      dubbi.push({ tipo: "senza_email", righe: [chiaveRiga(r)] });
      continue;
    }
    gruppi.set(email, [...(gruppi.get(email) ?? []), r]);
  }

  const inRisultati = righe.filter((r) => r.app === "risultati");
  for (const [email, g] of gruppi) {
    const ris = g.filter((r) => r.app === "risultati");
    const quiz = g.filter((r) => r.app === "quiz");
    const chiavi = g.map(chiaveRiga);
    let tipo: TipoDubbio | null = null;
    let extra: string[] = [];

    if (ris.length > 1 || quiz.length > 1 || g.filter((r) => r.app === "corsi").length > 1) {
      tipo = "doppione";
    } else if (ris[0] && quiz[0] && ris[0].attivo !== quiz[0].attivo) {
      tipo = "stato_in_disaccordo";
    } else if (!ris[0] && quiz[0] && !federale(email)) {
      // Email personale in Quiz: stessa persona di una riga Risultati (stesso nome)? Altrimenti solo Quiz.
      const stessi = inRisultati.filter((x) => nomeChiave(x) === nomeChiave(quiz[0]!));
      if (stessi.length === 1) {
        tipo = "email_personale";
        // Tutto il gruppo dell'email federale, anche il suo account Quiz se c'è.
        extra = gruppi.get(normalizzaEmail(stessi[0]!.email)!)?.map(chiaveRiga) ?? [chiaveRiga(stessi[0]!)];
      } else tipo = "solo_quiz";
    } else if (!ris[0] && quiz[0]?.attivo) {
      // Attivo solo in Quiz (Quiz attiva da sola le email federali): la tessera non rende arbitro, decide Riccardo (decisione 4).
      tipo = "solo_quiz";
    } else if (ris[0] && !federale(email) && (ris[0].attivo || ris[0].capo_sezione)) {
      // Arbitro in attività con la sola email personale: Riccardo decide se tenerla.
      tipo = "senza_email_federale";
    }

    if (tipo) {
      dubbi.push({ tipo, righe: [...chiavi, ...extra] });
      dubbiose.add(email);
      for (const k of extra) dubbiose.add(normalizzaEmail(righe.find((x) => chiaveRiga(x) === k)!.email)!);
    }
  }

  const persone = [...gruppi]
    .filter(([email]) => !dubbiose.has(email))
    .map(([email, g]) => personaDa(g, email));
  return { persone, dubbi };
}
