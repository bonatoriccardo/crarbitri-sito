export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-4 py-16">
      <h1 className="font-titoli text-4xl font-bold uppercase tracking-wide text-blu-scuro sm:text-5xl">
        Comitato Regionale Arbitri Rugby Veneto
      </h1>
      <p className="text-lg text-zinc-700">Un solo accesso per tutte le app degli arbitri.</p>
      <a
        href="/accedi"
        className="w-fit rounded bg-blu px-6 py-3 font-semibold text-white hover:bg-blu-scuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro"
      >
        Accedi
      </a>
      <p className="text-sm text-zinc-500">
        <a className="underline" href="/privacy">Informativa privacy</a>
      </p>
    </main>
  );
}
