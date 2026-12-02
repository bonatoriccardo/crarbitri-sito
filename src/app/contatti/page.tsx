import { Provvisorio } from "@/componenti/provvisorio";

export const metadata = { title: "Contatti" };

export default function Contatti() {
  // Letta direttamente: configServer() fallisce se mancano le variabili della posta, e questa pagina è pubblica.
  const email = process.env.CONTATTO_EMAIL;
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Provvisorio />
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">Contatti</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-zinc-700">
        <p>
          Per scrivere al Comitato Regionale Arbitri Rugby Veneto:{" "}
          {email ? (
            <a className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href={`mailto:${email}`}>
              {email}
            </a>
          ) : (
            "i recapiti saranno pubblicati a breve."
          )}
        </p>
        <p>
          Per questioni che riguardano una sezione, trovi i riferimenti nella pagina{" "}
          <a className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro" href="/sezioni">
            Sezioni
          </a>
          .
        </p>
      </div>
    </main>
  );
}
