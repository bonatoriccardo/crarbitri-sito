import { Provvisorio } from "@/componenti/provvisorio";

export const metadata = { title: "Diventa arbitro" };

export default function DiventaArbitro() {
  // Letta direttamente: configServer() fallisce se mancano le variabili della posta, e questa pagina è pubblica.
  const corsi = process.env.CORSI_URL;
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Provvisorio />
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Diventa arbitro</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-zinc-700">
        <p>
          Arbitrare è un modo di vivere il rugby da dentro, con il rispetto del gioco al centro. Non serve aver
          giocato: servono curiosità e voglia di imparare.
        </p>
        <p>
          Il Comitato organizza corsi per aspiranti arbitri e accompagna i nuovi arbitri nelle prime partite,
          con il sostegno della sezione più vicina.
        </p>
      </div>
      {corsi && (
        <a
          href={corsi}
          className="mt-8 inline-block rounded bg-blu px-6 py-3 font-semibold text-white hover:bg-blu-scuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro"
        >
          Scopri i corsi
        </a>
      )}
    </main>
  );
}
