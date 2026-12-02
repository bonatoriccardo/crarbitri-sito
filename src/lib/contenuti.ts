// Vero finché i testi delle pagine di presentazione non sono quelli definitivi.
export const PROVVISORIO = true;

// L'app Risultati è pubblica: risultati, classifiche e designazioni stanno lì.
export const RISULTATI_PUBBLICO = "https://risultati.crarbitrirugbyveneto.eu";

export const SEZIONI: { id: string; nome: string; descrizione: string; referente?: string; email?: string }[] = [
  { id: "padova", nome: "Padova", descrizione: "Sezione arbitri di Padova." },
  { id: "rovigo", nome: "Rovigo", descrizione: "Sezione arbitri di Rovigo." },
  { id: "san-dona", nome: "San Donà", descrizione: "Sezione arbitri di San Donà." },
  { id: "treviso", nome: "Treviso", descrizione: "Sezione arbitri di Treviso." },
  { id: "verona", nome: "Verona", descrizione: "Sezione arbitri di Verona." },
];
