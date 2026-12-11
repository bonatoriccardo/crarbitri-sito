import { IconaPosta, IconaPunto } from "@/componenti/icone";
import { Intestazione } from "@/componenti/intestazione";
import { CorpoArticolo } from "@/componenti/corpo-articolo";
import { Provvisorio } from "@/componenti/provvisorio";
import { salvato, testiSalvati, testo, descrizione } from "@/lib/testi-sito";

export const generateMetadata = async () => ({ title: "Contatti", description: await descrizione("contatti-sotto") });

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";

export const dynamic = "force-dynamic";

export default async function Contatti() {
  const t = await testiSalvati();
  const altri = testo(t, "contatti");
  // Letta direttamente: configServer() fallisce se mancano le variabili della posta, e questa pagina è pubblica.
  const email = testo(t, "contatti-email") || process.env.CONTATTO_EMAIL;
  return (
    <main>
      <Intestazione occhiello={testo(t, "contatti-occhiello")} titolo={testo(t, "contatti-titolo")} sotto={testo(t, "contatti-sotto") || undefined} />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Provvisorio nascondi={salvato(t, "contatti")} />
        <ul className="grid gap-5 md:grid-cols-2">
          <li className="rounded-sm bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <span className="grid size-12 place-items-center rounded-sm bg-blu-scuro text-oro-chiaro"><IconaPosta /></span>
            <h2 className="mt-4 font-titoli text-2xl font-bold uppercase text-blu-scuro">Comitato</h2>
            {email ? (
              <a className={`mt-1 inline-block break-all text-lg text-blu underline ${focus}`} href={`mailto:${email}`}>{email}</a>
            ) : (
              <p className="mt-1 text-zinc-700">I recapiti saranno pubblicati a breve.</p>
            )}
          </li>
          <li className="rounded-sm bg-white p-6 shadow-sm ring-1 ring-zinc-200">
            <span className="grid size-12 place-items-center rounded-sm bg-blu-scuro text-oro-chiaro"><IconaPunto /></span>
            <h2 className="mt-4 font-titoli text-2xl font-bold uppercase text-blu-scuro">Sezioni</h2>
            <p className="mt-1 text-zinc-700">
              {testo(t, "contatti-sezioni")}{" "}
              <a className={`text-blu underline ${focus}`} href="/sezioni">Vai alle sezioni</a>
            </p>
          </li>
        </ul>
        {altri && <div className="mt-8 max-w-3xl text-lg"><CorpoArticolo testo={altri} /></div>}
      </div>
    </main>
  );
}
