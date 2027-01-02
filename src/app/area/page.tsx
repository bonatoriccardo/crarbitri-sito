import { redirect } from "next/navigation";
import { appPerAccesso, type Accesso } from "@/lib/app-personali";
import { configServer } from "@/lib/config";
import { corsiVisibile } from "@/lib/sospensione";
import { clientServer } from "@/lib/supabase/server";

export const metadata = { title: "Le mie app", robots: { index: false, follow: false } };

export default async function Area() {
  const conf = configServer();
  const supabase = await clientServer();
  // getUser come in /accedi: se la sessione è revocata si va all'accesso, mai in loop.
  // Senza ritorno, dopo l'accesso si torna qui (ritornoSicuro).
  const { data: utente } = await supabase.auth.getUser();
  if (!utente.user) redirect("/accedi");

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as { nome?: string; accesso?: Accesso } | undefined;
  const app = appPerAccesso(claims?.accesso ?? null, {
    ...conf,
    CORSI_URL: corsiVisibile(utente.user.id) ? conf.CORSI_URL : undefined,
  });
  const [{ data: redattore }, { data: ruolo }] = await Promise.all([supabase.rpc("sono_redattore"), supabase.rpc("ruolo_corrente")]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-oro" />
      <h1 className="mt-3 font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro">
        Ciao{claims?.nome ? ` ${claims.nome}` : ""}
      </h1>

      {redattore === true && (
        <a href="/redazione" className="mt-8 block rounded border border-zinc-300 p-4 hover:border-blu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
          <span className="font-titoli text-2xl font-bold uppercase text-blu-scuro">Redazione</span>
          <span className="mt-1 block text-zinc-600">Scrivi e pubblica le notizie del sito.</span>
        </a>
      )}

      {app.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {app.map((a) => (
            <li key={a.nome}>
              <a
                href={a.url}
                className="block rounded border border-zinc-300 p-4 hover:border-blu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro"
              >
                <span className="font-titoli text-2xl font-bold uppercase text-blu-scuro">{a.nome}</span>
                <span className="mt-1 block text-zinc-600">{a.descrizione}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 leading-relaxed text-zinc-700">
          Il tuo account non ha app riservate: se pensi sia un errore scrivi a{" "}
          {conf.CONTATTO_EMAIL ? (
            <a className="underline" href={`mailto:${conf.CONTATTO_EMAIL}`}>{conf.CONTATTO_EMAIL}</a>
          ) : (
            "chi gestisce il Comitato"
          )}
          .
        </p>
      )}

      {ruolo === "admin" && (
        <p className="mt-8">
          <a className="font-semibold text-blu underline underline-offset-2" href="/gestione/persone">
            Gestisci l&apos;elenco delle persone
          </a>
          {" · "}
          <a className="font-semibold text-blu underline underline-offset-2" href="/gestione/statistiche">
            Statistiche di visita
          </a>
        </p>
      )}

      <form action="/esci" method="post" className="mt-10">
        <button className="rounded border border-blu px-5 py-2 font-semibold text-blu hover:bg-blu hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro">
          Esci
        </button>
      </form>
    </main>
  );
}
