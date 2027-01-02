import { Marchio } from "@/componenti/marchio";
import { RISULTATI_PUBBLICO, SEZIONI } from "@/lib/contenuti";
import { corsiSospesi } from "@/lib/sospensione";
import { testiSalvati, testo } from "@/lib/testi-sito";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";
const titolo = "font-titoli text-sm font-bold uppercase tracking-[0.2em] text-oro-chiaro";
const link = `inline-block py-1.5 text-white/85 hover:text-white hover:underline ${focus}`;

export async function PiePagina() {
  const t = await testiSalvati();
  return (
    <footer className="mt-auto bg-blu-notte text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Marchio />
          <p className="mt-4 max-w-sm text-white/75">
            {testo(t, "piede")}
          </p>
        </div>
        <div>
          <p className={titolo}>Sezioni</p>
          <ul className="mt-2 grid">
            {SEZIONI.map(({ id, nome }) => (
              <li key={id}><a className={link} href={`/sezioni#${id}`}>{nome}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <p className={titolo}>Utili</p>
          <ul className="mt-2 grid">
            <li><a className={link} href={RISULTATI_PUBBLICO}>Risultati e designazioni</a></li>
            {!corsiSospesi() && <li><a className={link} href="/diventa-arbitro">Diventa arbitro</a></li>}
            <li><a className={link} href="/contatti">Contatti</a></li>
            {!corsiSospesi() && <li><a className={link} href="/privacy">Informativa privacy</a></li>}
          </ul>
        </div>
      </div>
      <div className="h-1.5 bg-oro" />
    </footer>
  );
}
