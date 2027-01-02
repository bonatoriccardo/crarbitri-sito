import { notFound } from "next/navigation";
import { corsiSospesi } from "@/lib/sospensione";

// Mentre Corsi è sospeso la pagina non si vede (Riccardo, 2 gennaio 2027): dynamic perché l'interruttore si legge a ogni visita.
export const dynamic = "force-dynamic";

export const generateMetadata = () => {
  if (corsiSospesi()) notFound();
  return { title: "Informativa privacy" };
};

const DPO = "dpo@federugby.it";

// Adattata da quella di Corsi; approvata da Riccardo il 2 dicembre 2026 (sezione «Cosa pubblica questo sito» il 3 dicembre).
export default function Privacy() {
  if (corsiSospesi()) notFound();
  const contatto = process.env.CONTATTO_EMAIL; // come /contatti: configServer() fallisce senza le variabili della posta
  const sezioni: { titolo: string; testo: string[] }[] = [
    {
      titolo: "Chi tratta i tuoi dati",
      testo: [
        "Titolare del trattamento è la Federazione Italiana Rugby — Comitato Regionale Arbitri Veneto. " +
          `Il responsabile della protezione dei dati della Federazione è raggiungibile all'indirizzo ${DPO}.`,
        "Questo sito offre un solo accesso per tutte le app del Comitato: Risultati, Quiz, Referto e Corsi. " +
          "Con lo stesso account, e lo stesso elenco di persone, ogni app mostra a ciascuno solo ciò che gli spetta.",
      ],
    },
    {
      titolo: "Un solo account per tutte le app",
      testo: [
        "Entri con la tua email (ti mandiamo un codice da digitare) oppure con Google. Il Comitato tiene un unico " +
          "elenco delle persone: nome, cognome, email, sezione e il tipo di accesso (aspirante, arbitro, collaboratore, " +
          "non attivo). Il tipo di accesso lo decide l'amministratore del Comitato e stabilisce quali app vedi.",
        "Ogni app conserva poi i propri dati (designazioni e risultati, esiti dei quiz, iscrizioni ai corsi), " +
          "trattati secondo le sezioni qui sotto.",
      ],
    },
    {
      titolo: "Quali dati raccogliamo",
      testo: [
        "Dati anagrafici e di contatto: nome, cognome, email, sezione di appartenenza e, per i corsi, codice fiscale, " +
          "luogo e data di nascita, cittadinanza, residenza e telefono: gli stessi del tesseramento federale.",
        "Per i corsi: il certificato medico sportivo con la sua scadenza (dato sulla salute), il certificato del corso " +
          "World Rugby sulle commozioni cerebrali, l'autocertificazione di assenza di condanne penali e, per i minorenni, " +
          "i dati del genitore o tutore che presta il consenso.",
        "Dati tecnici: data, ora e indirizzo di rete dei consensi prestati e degli accessi, per poterli dimostrare e per sicurezza.",
      ],
    },
    {
      titolo: "Perché li trattiamo e su quale base",
      testo: [
        "Per farti entrare nelle app, riconoscerti e mostrarti quelle a cui hai diritto, per gestire designazioni, " +
          "quiz e iscrizioni ai corsi e trasmettere alla Federazione la documentazione del tesseramento: è l'esecuzione " +
          "del rapporto associativo e degli obblighi che ne derivano.",
        "Per i dati sanitari e per l'autocertificazione penale la base è il consenso esplicito che presti, insieme " +
          "agli obblighi dei regolamenti federali e della tutela dei minori nello sport. Il consenso ti viene chiesto " +
          "separatamente, solo dove serve; quelli facoltativi puoi rifiutarli senza conseguenze.",
        "Per inviarti le comunicazioni di servizio (codici di accesso, conferme, convocazioni) non serve consenso: " +
          "sono la finalità del servizio che usi.",
      ],
    },
    {
      titolo: "Dove stanno e chi può vederli",
      testo: [
        "Gli account e l'elenco delle persone sono su server nell'Unione Europea (Germania). Le app tengono i loro dati " +
          "nei propri archivi, anch'essi in Europa, e ricevono dall'elenco solo ciò che serve a funzionare.",
        "Possono vederli solo le persone del Comitato incaricate di gestire ciascuna app, secondo il loro ruolo. I dati " +
          "necessari al tesseramento vanno alla Federazione Italiana Rugby. Non sono comunicati ad altri né diffusi.",
      ],
    },
    {
      titolo: "Chi tratta i dati per nostro conto",
      testo: [
        "Ci appoggiamo a fornitori tecnici nominati responsabili del trattamento: il servizio di banca dati e archivio " +
          "(Supabase, server in Germania), il servizio che ospita il sito e le app (Vercel, esecuzione in Europa) e, per " +
          "alcune app, Neon (banca dati) e Sentry (errori tecnici, senza dati personali). Non usano i dati per scopi propri e sono vincolati da un accordo sul trattamento.",
        "Le email con i codici di accesso partono dalla casella Gmail del Comitato (Google, servizio di posta).",
      ],
    },
    {
      titolo: "Per quanto tempo li conserviamo",
      testo: [
        "L'account e la scheda nell'elenco restano finché fai parte del Comitato o di un corso; se non sei più attivo " +
          "l'accesso alle app viene chiuso, e i dati restano per il tempo previsto dai regolamenti federali.",
        "I file di certificati medici e autocertificazione penale si cancellano alla scadenza del documento o dopo il " +
          "periodo previsto dalla conclusione del corso, quale arriva prima; resta solo la traccia amministrativa.",
      ],
    },
    {
      titolo: "I tuoi diritti",
      testo: [
        "Puoi chiedere accesso ai tuoi dati, rettifica, cancellazione, limitazione od opposizione al trattamento e " +
          "copia (artt. 15 e seguenti del Regolamento UE 2016/679), nei limiti in cui la conservazione sia imposta " +
          "dai regolamenti federali. Puoi revocare in qualsiasi momento i consensi facoltativi.",
        `Per esercitarli scrivi ${contatto ? `a ${contatto}` : "al Comitato"} oppure al responsabile della protezione dei dati (${DPO}).`,
        "Se ritieni che il trattamento violi il Regolamento puoi proporre reclamo al Garante per la protezione dei " +
          "dati personali (art. 77) o rivolgerti all'autorità giudiziaria (art. 79).",
      ],
    },
    {
      titolo: "Cookie",
      testo: [
        "Usiamo solo cookie tecnici: quello di sessione, che ti tiene collegato dopo l'accesso (con Google, anche uno " +
          "temporaneo che dura il tempo dell'accesso). Quello di sessione vale su tutto il " +
          "dominio crarbitrirugbyveneto.eu, così entri nelle app senza reinserire il codice, e viene cancellato quando " +
          "premi «Esci». Non usiamo cookie di profilazione, statistiche o pubblicità: nessun banner da accettare.",
      ],
    },
    {
      titolo: "Cosa pubblica questo sito",
      testo: [
        "Il sito pubblica le notizie del Comitato. Possono contenere nomi e foto di persone che hanno a che fare " +
          "con le partite o con le attività del Comitato.",
        "Le notizie le scrive e le pubblica la redazione del Comitato, cioè le sole persone incaricate dall'amministratore. " +
          "Chi vuole la correzione o la rimozione di un nome o di una foto può chiederla ai recapiti indicati nella sezione «I tuoi diritti».",
        "Nelle pagine Sezioni e Contatti il sito mostra il nome e l'email dei referenti, solo se la redazione li inserisce.",
      ],
    },
    {
      titolo: "Risultati",
      testo: [
        "Per gli arbitri: designazioni, disponibilità dichiarate, risultati e referti inseriti, numero di telefono " +
          "(che inserisci tu, visibile a designatori e amministratori) e, se le attivi, le notifiche sul telefono. " +
          "Risultati, classifiche e calendari delle partite sono pubblici, come oggi; degli arbitri si pubblicano solo nome e sezione dell'arbitro designato, gli altri dati personali no.",
        "Gli errori tecnici dell'app vengono registrati senza dati personali, solo per correggerli.",
      ],
    },
    {
      titolo: "Quiz",
      testo: [
        "Risposte date, data e ora di consegna, punteggi e statistiche per persona, sezione, regione e stagione. " +
          "Ogni arbitro vede i propri risultati e solo la media anonima della sua sezione; i responsabili di sezione " +
          "vedono i risultati della loro sezione, il responsabile tecnico tutti. Per autori e responsabili: le domande " +
          "scritte o approvate, con il loro nome.",
      ],
    },
    {
      titolo: "Referto",
      testo: [
        "Il referto che compili, lo storico e gli allegati restano sul tuo dispositivo: il Comitato non li riceve né li " +
          "conserva. Se scegli di collegare Google Drive, i referti vanno nella cartella «Referti arbitrali» del tuo Drive, " +
          "con un permesso che vede solo i file creati dall'app. Il sito controlla soltanto che tu sia un arbitro in attività.",
      ],
    },
  ];

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">
        Informativa sul trattamento dei dati
      </h1>
      <div className="mt-10 space-y-10">
        {sezioni.map((s) => (
          <section key={s.titolo}>
            <h2 className="font-titoli text-2xl font-bold uppercase text-blu-scuro">{s.titolo}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-zinc-700">
              {s.testo.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-14 border-t border-zinc-200 pt-4 text-sm">
        <a className="underline" href="/">Torna alla home</a>
      </p>
    </main>
  );
}
