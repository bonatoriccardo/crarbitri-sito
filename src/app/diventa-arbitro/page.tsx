import { IconaFreccia } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { Provvisorio } from "@/componenti/provvisorio";

export const metadata = { title: "Diventa arbitro" };

const PASSI = [
  { nome: "Iscriviti al corso", testo: "Il Comitato organizza corsi per aspiranti arbitri durante l'anno." },
  { nome: "Impara le regole", testo: "Lezioni, quiz e prove pratiche, con istruttori esperti." },
  { nome: "Scendi in campo", testo: "Le prime partite le arbitri con il sostegno della sezione più vicina." },
];

export default function DiventaArbitro() {
  // Letta direttamente: configServer() fallisce se mancano le variabili della posta, e questa pagina è pubblica.
  const corsi = process.env.CORSI_URL;
  return (
    <main>
      <Intestazione
        occhiello="Entra in squadra"
        titolo="Diventa arbitro"
        sotto="Arbitrare è un modo di vivere il rugby da dentro, con il rispetto del gioco al centro. Non serve aver giocato: servono curiosità e voglia di imparare."
      />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Provvisorio />
        <ol className="grid gap-5 md:grid-cols-3">
          {PASSI.map((p, i) => (
            <li key={p.nome} className="rounded-sm bg-white p-6 shadow-sm ring-1 ring-zinc-200">
              <span aria-hidden="true" className="font-titoli text-6xl font-extrabold italic leading-none text-oro">{i + 1}</span>
              <h2 className="mt-2 font-titoli text-2xl font-bold uppercase text-blu-scuro">{p.nome}</h2>
              <p className="mt-1 text-zinc-700">{p.testo}</p>
            </li>
          ))}
        </ol>
        {corsi && (
          <a
            href={corsi}
            className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-sm bg-oro px-6 font-titoli text-xl font-bold uppercase tracking-wide text-blu-notte transition-colors hover:bg-oro-chiaro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro"
          >
            Scopri i corsi <IconaFreccia />
          </a>
        )}
      </div>
    </main>
  );
}
