import { clientServer } from "@/lib/supabase/server";
import { NOME_COMITATO, VOCI_MENU } from "@/lib/navigazione";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro";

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
  const voci = VOCI_MENU.map((v) => (
    <a key={v.href} href={v.href} className={`py-1 hover:underline ${focus}`}>
      {v.etichetta}
    </a>
  ));
  return (
    <header className="bg-blu-scuro text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className={`font-titoli text-lg font-bold uppercase leading-tight tracking-wide sm:text-xl ${focus}`}>
          {NOME_COMITATO}
        </a>
        <nav aria-label="Principale" className="hidden items-center gap-5 md:flex">
          {voci}
        </nav>
        <a
          href={connesso ? "/area" : "/accedi"}
          className={`shrink-0 rounded bg-oro px-4 py-1.5 font-titoli text-xl font-bold uppercase text-blu-scuro hover:opacity-90 ${focus}`}
        >
          {connesso ? "Le mie app" : "Accedi"}
        </a>
      </div>
      <details className="border-t border-white/20 md:hidden">
        <summary className={`mx-auto max-w-5xl cursor-pointer px-4 py-2 font-semibold ${focus}`}>Menù</summary>
        <nav aria-label="Principale (mobile)" className="mx-auto flex max-w-5xl flex-col gap-1 px-4 pb-3">
          {voci}
        </nav>
      </details>
    </header>
  );
}
