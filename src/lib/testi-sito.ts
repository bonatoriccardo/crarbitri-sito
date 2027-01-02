import { cache } from "react";
import { SEZIONI } from "@/lib/contenuti";
import { senzaCorsi } from "@/lib/sospensione";

// Testi del sito modificabili dalla redazione. «predefinito» è il testo che il sito
// mostra finché la redazione non ne salva uno. Nei titoli, il testo *tra asterischi* va in oro.
export type VoceTesto = { chiave: string; etichetta: string; predefinito: string; righe?: number };

const v = (chiave: string, etichetta: string, predefinito: string, righe?: number): VoceTesto => ({ chiave, etichetta, predefinito, righe });
// Occhiello, titolo e sottotitolo della fascia blu in cima a una pagina.
const fascia = (p: string, occhiello: string, titolo: string, sotto = "") => [
  v(`${p}-occhiello`, "Scritta piccola sopra il titolo", occhiello),
  v(`${p}-titolo`, "Titolo della pagina", titolo),
  v(`${p}-sotto`, "Frase sotto il titolo", sotto, 2),
];

export const GRUPPI_TESTI: { titolo: string; voci: VoceTesto[] }[] = [
  {
    titolo: "Pagina iniziale: apertura",
    voci: [
      v("home-occhiello", "Scritta piccola sopra il titolo", "Comitato Regionale Arbitri · Veneto"),
      v("home-titolo", "Titolo grande", "Il rugby *si arbitra* qui"),
      v("home-sotto", "Frase sotto il titolo", "Gli arbitri di rugby del Veneto: chi siamo, cosa facciamo e come entrare in squadra con noi.", 2),
      v("home-bottone-diventa", "Bottone verso «Diventa arbitro»", "Diventa arbitro"),
      v("home-bottone-risultati", "Bottone verso l'app Risultati", "Risultati e designazioni"),
    ],
  },
  {
    titolo: "Pagina iniziale: cosa facciamo",
    voci: [
      v("home-cosa-1-titolo", "Riquadro 1: titolo", "Formazione"),
      v("home-cosa-1-testo", "Riquadro 1: testo", "Corsi per aspiranti arbitri e aggiornamento continuo per chi arbitra già.", 2),
      v("home-cosa-2-titolo", "Riquadro 2: titolo", "Designazioni"),
      v("home-cosa-2-testo", "Riquadro 2: testo", "Gli arbitri per le partite dei campionati regionali, settimana dopo settimana.", 2),
      v("home-cosa-3-titolo", "Riquadro 3: titolo", "Sezioni"),
      v("home-cosa-3-testo", "Riquadro 3: testo", "Cinque sezioni sul territorio che seguono da vicino ogni arbitro.", 2),
    ],
  },
  {
    titolo: "Pagina iniziale: altre fasce",
    voci: [
      v("home-notizie-occhiello", "Notizie: scritta piccola", "Dal Comitato"),
      v("home-notizie-titolo", "Notizie: titolo", "Ultime notizie"),
      v("home-risultati-occhiello", "Risultati: scritta piccola", "Ogni weekend"),
      v("home-risultati-titolo", "Risultati: titolo", "Risultati, classifiche e designazioni"),
      v("home-risultati-testo", "Risultati: testo", "Li raccolgono i nostri arbitri a fine partita e li trovi aggiornati nell'app Risultati, aperta a tutti.", 2),
      v("home-risultati-bottone", "Risultati: bottone", "Apri Risultati"),
      v("home-sezioni-occhiello", "Sezioni: scritta piccola", "Sul territorio"),
      v("home-sezioni-titolo", "Sezioni: titolo", "Le sezioni"),
      v("home-diventa-titolo", "Fascia finale: titolo", "Non serve aver giocato. *Serve voglia di imparare.*", 2),
      v("home-diventa-testo", "Fascia finale: testo", "Ti accompagniamo dal primo corso alla prima partita."),
      v("home-diventa-bottone", "Fascia finale: bottone", "Scopri come iniziare"),
    ],
  },
  {
    titolo: "Notizie",
    voci: [
      ...fascia("notizie", "Dal Comitato", "Notizie", "Attività, iniziative e storie degli arbitri veneti."),
      v("notizie-vuoto", "Messaggio quando non ci sono notizie", "Le prime notizie arrivano presto."),
    ],
  },
  {
    titolo: "Chi siamo",
    voci: [
      ...fascia("chi-siamo", "Il Comitato", "Chi siamo"),
      v("chi-siamo", "Testo della pagina", 
        "Il Comitato Regionale Arbitri Rugby Veneto cura la formazione, la designazione e la crescita degli arbitri di rugby della regione.\n\n" +
        "Opera attraverso cinque sezioni (Padova, Rovigo, San Donà, Treviso, Verona) e segue gli arbitri dai primi corsi fino alle partite dei campionati regionali.", 10),
      v("chi-siamo-link", "Link in fondo alla pagina", "Scopri come diventare arbitro"),
    ],
  },
  {
    titolo: "Diventa arbitro",
    voci: [
      v("diventa-arbitro-occhiello", "Scritta piccola sopra il titolo", "Entra in squadra"),
      v("diventa-arbitro-titolo", "Titolo della pagina", "Diventa arbitro"),
      v("diventa-arbitro", "Presentazione in cima alla pagina",
        "Arbitrare è un modo di vivere il rugby da dentro, con il rispetto del gioco al centro. Non serve aver giocato: servono curiosità e voglia di imparare.", 4),
      v("diventa-passo-1-titolo", "Passo 1: titolo", "Iscriviti al corso"),
      v("diventa-passo-1-testo", "Passo 1: testo", "Il Comitato organizza corsi per aspiranti arbitri durante l'anno.", 2),
      v("diventa-passo-2-titolo", "Passo 2: titolo", "Impara le regole"),
      v("diventa-passo-2-testo", "Passo 2: testo", "Lezioni, quiz e prove pratiche, con istruttori esperti.", 2),
      v("diventa-passo-3-titolo", "Passo 3: titolo", "Scendi in campo"),
      v("diventa-passo-3-testo", "Passo 3: testo", "Le prime partite le arbitri con il sostegno della sezione più vicina.", 2),
      v("diventa-bottone", "Bottone verso i corsi", "Scopri i corsi"),
    ],
  },
  {
    titolo: "Contatti",
    voci: [
      ...fascia("contatti", "Scrivici", "Contatti"),
      v("contatti-email", "Email del Comitato (vuota: quella impostata nel sito)", ""),
      v("contatti-sezioni", "Riquadro Sezioni: testo", "Per questioni che riguardano una sezione, trovi i riferimenti nella pagina Sezioni.", 2),
      v("contatti", "Altri recapiti (telefono, indirizzo, orari…)", "", 5),
    ],
  },
  {
    titolo: "Sezioni",
    voci: fascia("sezioni", "Sul territorio", "Le sezioni", "Cinque sezioni, vicine agli arbitri e alle società di tutta la regione."),
  },
  ...SEZIONI.map((s) => ({
    titolo: `Sezione di ${s.nome}`,
    voci: [
      v(`sezione-${s.id}`, "Descrizione", s.descrizione, 3),
      v(`sezione-${s.id}-referente`, "Referente", ""),
      v(`sezione-${s.id}-email`, "Email della sezione", ""),
    ],
  })),
  {
    titolo: "Piè di pagina",
    voci: [v("piede", "Frase sotto il nome del Comitato", "Formiamo, designiamo e accompagniamo gli arbitri di rugby del Veneto.", 2)],
  },
];

export const CHIAVI_TESTI = new Set(GRUPPI_TESTI.flatMap((g) => g.voci.map((x) => x.chiave)));
export const PREDEFINITI: Record<string, string> = Object.fromEntries(GRUPPI_TESTI.flatMap((g) => g.voci.map((x) => [x.chiave, x.predefinito])));

export type Testi = Record<string, string>;

// Una sola lettura per richiesta, anche se la chiedono la pagina e il piè di pagina.
export const testiSalvati = cache(async (): Promise<Testi> => {
  try {
    const { clientServer } = await import("@/lib/supabase/server");
    const { data, error } = await (await clientServer()).from("testo_sito").select("chiave, testo");
    return error || !data ? {} : Object.fromEntries(data.map((r) => [r.chiave, r.testo]));
  } catch {
    return {}; // tabella assente o database giù: restano i testi provvisori
  }
});

// Il testo salvato se c'è, altrimenti quello provvisorio.
export const testo = (t: Testi, chiave: string) => senzaCorsi(t[chiave]?.trim() || PREDEFINITI[chiave] || "");
export const salvato = (t: Testi, chiave: string) => !!t[chiave]?.trim();

// «Il rugby *si arbitra* qui» → pezzi alterni normale / in evidenza.
export const pezzi = (s: string) => s.split("*").map((testo, i) => ({ testo, oro: i % 2 === 1 })).filter((p) => p.testo);

// Frase per l'anteprima dei link (WhatsApp, Facebook): il primo testo non vuoto tra le
// chiavi, senza asterischi, tagliato a fine parola. Vuoto: resta quella generale del sito.
export const descrizione = async (...chiavi: string[]) => {
  const t = await testiSalvati();
  const s = chiavi.map((k) => testo(t, k).replaceAll("*", "").replace(/\s+/g, " ").trim()).find(Boolean);
  if (!s) return undefined;
  return s.length <= 200 ? s : s.slice(0, s.lastIndexOf(" ", 197)) + "…";
};
