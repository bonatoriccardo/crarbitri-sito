import { IconaEsterna } from "@/componenti/icone";
import { Marchio } from "@/componenti/marchio";
import { RISULTATI_PUBBLICO } from "@/lib/contenuti";
import { NOME_COMITATO, VOCI_MENU } from "@/lib/navigazione";
import { clientServer } from "@/lib/supabase/server";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";
const voce = `font-titoli text-lg font-semibold uppercase tracking-wide text-white/90 transition-colors hover:text-oro-chiaro ${focus}`;

export async function Testata() {
  let connesso = false;
  try {
    const supabase = await clientServer();
    // getSession legge il cookie senza rete: qui serve solo l'etichetta; i controlli di sicurezza stanno in /area (getUser).
    const { data } = await supabase.auth.getSession();
    connesso = !!data.session;
  } catch {
    // Variabili mancanti o Supabase che non risponde: la testata mostra «Accedi».
  }
  const voci = (
    <>
      {VOCI_MENU.map((v) => (
        <a key={v.href} href={v.href} className={voce}>{v.etichetta}</a>
      ))}
      <a href={RISULTATI_PUBBLICO} className={`${voce} inline-flex items-center gap-1`}>
        Risultati <IconaEsterna />
      </a>
    </>
  );
  return (
    <header className="sticky top-0 z-20 border-b-4 border-oro bg-blu-notte text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" aria-label={`${NOME_COMITATO}, pagina iniziale`} className={focus}>
          <Marchio />
        </a>
        <nav aria-label="Principale" className="hidden items-center gap-6 lg:flex">{voci}</nav>
        <div className="flex items-center gap-2">
          <a
            href={connesso ? "/area" : "/accedi"}
            className={`shrink-0 rounded-sm bg-oro px-4 py-2 font-titoli text-lg font-bold uppercase tracking-wide text-blu-notte transition-colors hover:bg-oro-chiaro ${focus}`}
          >
            {connesso ? "Le mie app" : "Accedi"}
          </a>
          <details className="group relative lg:hidden">
            <summary className={`flex size-11 cursor-pointer list-none items-center justify-center rounded-sm border border-white/30 [&::-webkit-details-marker]:hidden ${focus}`}>
              <span className="sr-only">Menù</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path className="group-open:hidden" d="M4 7h16M4 12h16M4 17h16" />
                <path className="hidden group-open:block" d="M6 6l12 12M18 6L6 18" />
              </svg>
            </summary>
            <nav aria-label="Principale (mobile)" className="absolute right-0 top-full mt-3 flex w-60 flex-col gap-1 border-t-4 [&>a]:py-2 border-oro bg-blu-notte p-5 shadow-xl">
              {voci}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
