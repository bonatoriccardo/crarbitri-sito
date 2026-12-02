import { Intestazione } from "@/componenti/intestazione";
import { SchedaNotizia } from "@/componenti/scheda-notizia";
import { ultimiArticoli } from "@/lib/articoli";

export const metadata = { title: "Notizie" };
export const dynamic = "force-dynamic";

export default async function Notizie() {
  const [prima, ...altre] = await ultimiArticoli(50);
  return (
    <main>
      <Intestazione occhiello="Dal Comitato" titolo="Notizie" sotto="Attività, iniziative e storie degli arbitri veneti." />
      <div className="mx-auto max-w-6xl px-4 py-12">
        {!prima ? (
          <p className="rounded-sm bg-carta p-8 text-center text-lg text-zinc-700">Le prime notizie arrivano presto.</p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <li className="flex md:col-span-2 lg:col-span-3"><SchedaNotizia a={prima} grande Titolo="h2" /></li>
            {altre.map((a) => <li key={a.id} className="flex"><SchedaNotizia a={a} Titolo="h2" /></li>)}
          </ul>
        )}
      </div>
    </main>
  );
}
