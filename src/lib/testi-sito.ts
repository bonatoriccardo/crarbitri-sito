import { SEZIONI } from "@/lib/contenuti";

// Testi delle pagine modificabili dalla redazione. «predefinito» è il testo provvisorio
// che il sito mostra finché la redazione non ne salva uno.
export type VoceTesto = { chiave: string; etichetta: string; predefinito: string; righe?: number };

export const GRUPPI_TESTI: { titolo: string; voci: VoceTesto[] }[] = [
  {
    titolo: "Chi siamo",
    voci: [{
      chiave: "chi-siamo", etichetta: "Testo della pagina", righe: 10,
      predefinito:
        "Il Comitato Regionale Arbitri Rugby Veneto cura la formazione, la designazione e la crescita degli arbitri di rugby della regione.\n\n" +
        "Opera attraverso cinque sezioni (Padova, Rovigo, San Donà, Treviso, Verona) e segue gli arbitri dai primi corsi fino alle partite dei campionati regionali.",
    }],
  },
  {
    titolo: "Diventa arbitro",
    voci: [{
      chiave: "diventa-arbitro", etichetta: "Presentazione in cima alla pagina", righe: 4,
      predefinito: "Arbitrare è un modo di vivere il rugby da dentro, con il rispetto del gioco al centro. Non serve aver giocato: servono curiosità e voglia di imparare.",
    }],
  },
  {
    titolo: "Contatti",
    voci: [{ chiave: "contatti", etichetta: "Altri recapiti (telefono, indirizzo, orari…)", righe: 5, predefinito: "" }],
  },
  ...SEZIONI.map((s) => ({
    titolo: `Sezione di ${s.nome}`,
    voci: [
      { chiave: `sezione-${s.id}`, etichetta: "Descrizione", righe: 3, predefinito: s.descrizione },
      { chiave: `sezione-${s.id}-referente`, etichetta: "Referente", predefinito: "" },
      { chiave: `sezione-${s.id}-email`, etichetta: "Email della sezione", predefinito: "" },
    ],
  })),
];

export const CHIAVI_TESTI = new Set(GRUPPI_TESTI.flatMap((g) => g.voci.map((v) => v.chiave)));
export const PREDEFINITI: Record<string, string> = Object.fromEntries(GRUPPI_TESTI.flatMap((g) => g.voci.map((v) => [v.chiave, v.predefinito])));

export type Testi = Record<string, string>;

export async function testiSalvati(): Promise<Testi> {
  try {
    const { clientServer } = await import("@/lib/supabase/server");
    const { data, error } = await (await clientServer()).from("testo_sito").select("chiave, testo");
    return error || !data ? {} : Object.fromEntries(data.map((r) => [r.chiave, r.testo]));
  } catch {
    return {}; // tabella assente o database giù: restano i testi provvisori
  }
}

// Il testo salvato se c'è, altrimenti quello provvisorio.
export const testo = (t: Testi, chiave: string) => t[chiave]?.trim() || PREDEFINITI[chiave] || "";
export const salvato = (t: Testi, chiave: string) => !!t[chiave]?.trim();
