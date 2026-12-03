# Sito pubblico del Comitato — piano di lavoro

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trasformare crarbitrirugbyveneto.eu da pagina di accesso a sito pubblico del Comitato: notizie scritte dalla redazione, risultati, classifiche, designazioni, sezioni, contatti.

**Architecture:** tutto nell'app Next.js esistente. Risultati, classifiche e designazioni regionali si leggono lato server dall'API pubblica GET di Risultati (`{RISULTATI_URL}/api?action=...`), con cache di 5 minuti. Articoli, redattori e designazioni nazionali stanno nel Supabase dell'elenco unico (progetto di Corsi), protetti da RLS; la migrazione vive nel repo di Corsi come le precedenti.

**Tech Stack:** Next.js 16 (App Router, `src/proxy.ts`), React 19, Tailwind 4, `@supabase/ssr`, zod, test con `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-02-sito-pubblico-design.md`

## Global Constraints

- Prima di scrivere codice Next leggere `node_modules/next/dist/docs/` per l'API usata (Next 16: il middleware è `src/proxy.ts`).
- Stile ponytail: cambio minimo completo, niente astrazioni non richieste, niente nuove dipendenze se non indispensabili (nessuna libreria grafica, nessun editor, nessun markdown).
- Grafica: `blu-scuro` #002060, `blu` #025FA8, `oro` #9F8946, `font-titoli` Barlow Condensed, `font-testo` Barlow (già in `globals.css`); stile delle pagine esistenti; deve funzionare a 360 px di larghezza.
- Testi del sito in italiano semplice. Nomi di file, funzioni e variabili in italiano come nel resto del codice.
- Sezioni presentate: **solo 5** — Padova, Rovigo, San Donà, Treviso, Verona. S.U. FVG mai nelle pagine di presentazione (nei dati di Risultati compare com'è).
- Instagram: niente in questa fase.
- Da Risultati si mostrano solo: campionato, data, ora, campo, squadre, punteggi, stato, nome e sezione dell'arbitro, righe di classifica. Nessun altro campo arriva al browser.
- Se Risultati non risponde la pagina mostra «Dati non disponibili in questo momento» e il resto; mai un errore 500.
- Dati personali e segreti mai in chat, log o commit. Database: scritture solo su `crarbitri-prova`; produzione solo col consenso di Riccardo e backup prima. Le migrazioni già scritte non si modificano.
- Lavoro sul branch `claude/project-thread-uw36py`; non toccare `claude/project-thread-oircss`.
- Verifica di ogni task: `npm test && npx tsc --noEmit && npm run build` verdi.

## Review Focus

1. Partita senza arbitro (`nomeArbitro` assente: l'API toglie i campi nulli) → «da designare», non «undefined».
2. Partita rinviata (`stato` ≠ `giocata`/`programmata`, o `dataOriginale` presente) → si vede lo stato, non un punteggio 0-0.
3. Campionato a gironi (`girone` non vuoto nelle righe di classifica) → una tabella per girone.
4. Testo di articolo con `<script>` o HTML → mostrato come testo, mai eseguito.
5. Redattore che perde il ruolo, o utente non redattore che chiama direttamente le azioni server → rifiutato dal database (RLS), non solo nascosto in pagina.

Ogni voce ha il suo test nel task che possiede il codice (indicato lì).

---

### Task 1: Testata e piè di pagina comuni

**Files:**
- Create: `src/componenti/testata.tsx`, `src/componenti/pie-pagina.tsx`, `src/lib/navigazione.ts`
- Modify: `src/app/layout.tsx`, `src/app/area/page.tsx` (togliere il footer privacy doppio), `src/app/page.tsx` (togliere il link privacy doppio)

**Interfaces:**
- Produces: `VOCI_MENU: { etichetta: string; href: string }[]` in `src/lib/navigazione.ts`, nell'ordine Notizie `/notizie`, Risultati `/risultati`, Designazioni `/designazioni`, Sezioni `/sezioni`, Chi siamo `/chi-siamo`, Contatti `/contatti`.
- `<Testata />` (server component): nome del Comitato a sinistra (link `/`), voci del menù, a destra «Accedi» (`/accedi`) o «Le mie app» (`/area`) se `supabase.auth.getUser()` dà un utente. Su schermi stretti il menù sta in un `<details>` (niente JavaScript). Voce corrente con `aria-current="page"` non serve (server component senza percorso): saltarla.
- `<PiePagina />`: nome del Comitato, link alle 5 sezioni (`/sezioni#<id>`), Contatti, Informativa privacy.

- [ ] Step 1: test `src/lib/navigazione.test.ts`: `VOCI_MENU.map(v => v.href)` uguale all'elenco sopra.
- [ ] Step 2: implementare i tre file e inserire `<Testata />` sopra e `<PiePagina />` sotto `{children}` nel layout.
- [ ] Step 3: verifica globale; controllare a mano con `npm run dev` che `/accedi`, `/area`, `/privacy` restino usabili.
- [ ] Step 4: commit «Sito: testata e piè di pagina comuni».

### Task 2: Pagine di presentazione

**Files:**
- Create: `src/lib/contenuti.ts`, `src/lib/contenuti.test.ts`, `src/app/chi-siamo/page.tsx`, `src/app/sezioni/page.tsx`, `src/app/contatti/page.tsx`, `src/app/diventa-arbitro/page.tsx`

**Interfaces:**
- Produces: `SEZIONI: { id: string; nome: string; descrizione: string; referente?: string; email?: string }[]` con id `padova`, `rovigo`, `san-dona`, `treviso`, `verona`.
- Produces: `PROVVISORIO: boolean` (vero finché Riccardo non fornisce i testi): quando è vero ogni pagina mostra in alto un riquadro oro «Testo provvisorio, da completare».

- [ ] Step 1: test: `SEZIONI.length === 5`; nessun `nome` o `id` contiene «FVG» o «Friuli».
- [ ] Step 2: pagine con testi provvisori brevi e credibili (senza inventare nomi o email di persone: dove serve un contatto, `CONTATTO_EMAIL` della configurazione). `/diventa-arbitro`: poche righe e pulsante «Scopri i corsi» verso `CORSI_URL` (se manca, il pulsante non c'è). `/sezioni`: una scheda per sezione con `id` come ancora.
- [ ] Step 3: verifica globale; commit «Sito: pagine Chi siamo, Sezioni, Contatti, Diventa arbitro».

### Task 3: Lettura dei dati di Risultati

**Files:**
- Create: `src/lib/risultati.ts`, `src/lib/risultati.test.ts`

**Interfaces:**
- Fonte: `GET ${RISULTATI_URL}/api?action=<azione>&<parametri>`, risposta `{ success: true, data } | { success: false, error, code }`. I campi nulli non arrivano (sono tolti dall'API).
- Produces (tipi, solo i campi ammessi):
  - `Campionato = { id: string; nome: string; categoria?: string; stagione?: string; classificaAttiva?: boolean; inCorso?: boolean }`
  - `Partita = { id: string; campionatoId: string; campionatoNome: string; squadraCasaNome: string; squadraTrasfertaNome: string; data: string /* AAAA-MM-GG */; ora?: string; campo?: string; stato: string; puntiCasa?: number; puntiTrasferta?: number; nomeArbitro?: string; sezioneArbitro?: string; fase?: string; dataOriginale?: string }`
  - `RigaClassifica = { squadra: string; girone: string; posizione: number; giocate: number; vinte: number; pareggiate: number; perse: number; puntiFatti: number; puntiSubiti: number; bonusMete: number; bonusSconfitta: number; penalita?: number; punti: number }`
- Produces (funzioni):
  - `leggi<T>(azione: string, parametri?: Record<string, string>): Promise<T | null>` — `fetch` con `next: { revalidate: 300 }` e timeout 8 s; `null` se manca `RISULTATI_URL`, errore di rete, risposta non JSON o `success: false`.
  - `campionati(): Promise<Campionato[] | null>` → azione `championships`, solo `inCorso !== false`.
  - `partite(campionatoId?: string): Promise<Partita[] | null>` → azione `matches`; ogni oggetto ridotto ai campi di `Partita` (scarta il resto).
  - `classifica(campionatoId: string): Promise<RigaClassifica[] | null>` → azione `standings`, campo `data.righe`.
  - `settimana(giorno: Date): { lunedi: string; domenica: string }` in fuso Europe/Rome, date AAAA-MM-GG.
  - `nellaSettimana(partite: Partita[], s: { lunedi: string; domenica: string }): Partita[]` ordinate per data e ora.

- [ ] Step 1: test (con `fetch` sostituito): `leggi` restituisce `null` per rete giù, testo non JSON, `{success:false}`; `partite()` scarta un campo estraneo (`emailArbitro`); `settimana(new Date("2026-12-06T22:30:00Z"))` → `{lunedi:"2026-11-30", domenica:"2026-12-06"}` e `settimana(new Date("2026-12-06T23:30:00Z"))` (00:30 di lunedì 7 a Roma) → `{lunedi:"2026-12-07", domenica:"2026-12-13"}`; `nellaSettimana` esclude i giorni fuori e ordina.
- [ ] Step 2: far fallire, implementare, far passare. Commit «Sito: lettura dei dati pubblici di Risultati».

### Task 4: Pagine Risultati e Designazioni regionali

**Files:**
- Create: `src/app/risultati/page.tsx`, `src/app/risultati/[campionato]/page.tsx`, `src/app/designazioni/page.tsx`, `src/componenti/riga-partita.tsx`, `src/componenti/dati-non-disponibili.tsx`, `src/lib/partita.ts`, `src/lib/partita.test.ts`

**Interfaces:**
- Consumes: Task 3.
- Produces: `esitoPartita(p: Partita): string` in `src/lib/partita.ts`: `"24 - 10"` se `stato === "giocata"` con entrambi i punti; `"Rinviata"` / `"Annullata"` / altro stato leggibile; `"ore 15:30"` se programmata con ora; `""` altrimenti. `arbitroPartita(p): string` → `"Mario Rossi (Padova)"`, `"Mario Rossi"` senza sezione, `"Da designare"` senza nome.
- `/risultati`: campionati in corso raggruppati per `categoria`, link a `/risultati/[id]`.
- `/risultati/[campionato]`: titolo, classifica (se `classificaAttiva`; una tabella per girone, intestazione «Girone X» solo se il girone non è vuoto; colonne Pos, Squadra, G, V, N, P, Punti, con le altre su schermi larghi), poi partite per data decrescente. Campionato inesistente → `notFound()`.
- `/designazioni?settimana=AAAA-MM-GG` (un lunedì; senza parametro la settimana corrente; parametro non valido → corrente): titolo con le date, frecce settimana precedente/successiva, blocco **Regionali** raggruppato per giorno: campionato, squadre, ora, campo, arbitro. Blocco **Nazionali** arriva nel Task 8.

- [ ] Step 1: test di `esitoPartita` e `arbitroPartita` (Review Focus 1 e 2) e di una funzione `perGirone(righe)` che separa i gironi (Review Focus 3), messa in `src/lib/partita.ts`.
- [ ] Step 2: implementare funzioni e pagine; `dati-non-disponibili.tsx` quando una lettura dà `null`.
- [ ] Step 3: verifica globale; commit «Sito: risultati, classifiche e designazioni regionali».

### Task 5: Database per articoli, redazione e designazioni nazionali

**Files:**
- Create (repo `bonatoriccardo/gestionale-corsi-arbitri`, branch nuovo, PR in bozza da unire solo al passaggio in produzione): `supabase/migrations/20261203090000_sito_pubblico.sql`
- Create (questo repo): `docs/sql/prove-sito-pubblico.sql` (prove dentro `begin … rollback`)

**Interfaces (schema):**
- `alter table persona add column redattore boolean not null default false;` Solo il personale che già gestisce `persona` può cambiarla (stesse protezioni delle altre colonne riservate dell'elenco unico: guardare la migrazione `20261202120000_elenco_unico.sql` e seguirne lo schema).
- Funzione `public.sono_redattore() returns boolean` (security definer, `search_path` fisso): `exists (select 1 from persona where utente_id = auth.uid() and redattore)`.
- `articolo(id uuid pk default gen_random_uuid(), indirizzo text unique not null check (indirizzo ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), titolo text not null check (length between 3 and 200), riassunto text not null default '' check (length <= 400), testo text not null default '', foto text, stato text not null default 'bozza' check (stato in ('bozza','pubblicato')), pubblicato_il timestamptz, autore uuid references persona(id), creato_il timestamptz default now(), aggiornato_il timestamptz default now())`.
- `designazione_nazionale(id uuid pk, data date not null, campionato text not null, partita text not null, ruolo text not null default 'Arbitro', arbitro text not null, sezione text not null, creato_il timestamptz default now())`.
- RLS: `articolo` select per tutti dove `stato = 'pubblicato'`, select/insert/update/delete per `sono_redattore()`; `designazione_nazionale` select per tutti, scrittura per `sono_redattore()`.
- Bucket storage `articoli` pubblico in lettura, scrittura per `sono_redattore()`, file ≤ 2 MB, solo `image/jpeg`, `image/webp`.

- [ ] Step 1: scrivere le prove SQL: anonimo vede solo pubblicati; utente non redattore non può inserire (Review Focus 5); redattore sì; un utente non può mettersi `redattore = true` da solo.
- [ ] Step 2: scrivere la migrazione; applicarla a `crarbitri-prova` (Supabase MCP `apply_migration`, project `ifvtcfjwvqkmicyoyylv`); lanciare le prove, tutte passano.
- [ ] Step 3: segnare Riccardo redattore sulla prova (`update persona set redattore = true` sulla sua riga, unica persona dell'elenco di prova).
- [ ] Step 4: commit e PR in bozza nel repo di Corsi; commit delle prove qui.

### Task 6: Notizie pubbliche

**Files:**
- Create: `src/lib/articoli.ts`, `src/lib/articoli.test.ts`, `src/app/notizie/page.tsx`, `src/app/notizie/[indirizzo]/page.tsx`

**Interfaces:**
- Consumes: tabella `articolo` (Task 5) con `clientServer()` (chiave pubblica: RLS dà solo i pubblicati).
- Produces: `type Articolo = { id; indirizzo; titolo; riassunto; testo; foto: string | null; stato: "bozza" | "pubblicato"; pubblicato_il: string | null }`.
- `indirizzoDaTitolo(titolo: string): string` — minuscole, accenti tolti (`normalize("NFD")`), non alfanumerici → `-`, massimo 80 caratteri, mai vuoto (`"articolo"`).
- `paragrafi(testo: string): { tipo: "testo" | "link"; valore: string }[][]` — paragrafi separati da riga vuota; indirizzi `https?://…` diventano parti `link`. Il rendering usa solo elementi React (niente `dangerouslySetInnerHTML`).
- `urlFoto(percorso: string): string` → URL pubblico del bucket `articoli`.
- `ultimiArticoli(n: number): Promise<Articolo[]>` (vuoto se errore), `articoloDa(indirizzo: string): Promise<Articolo | null>`.
- `/notizie`: elenco con foto, titolo, data in italiano, riassunto. `/notizie/[indirizzo]`: articolo, `notFound()` se assente; `generateMetadata` con titolo e riassunto.
- `next.config.ts`: niente `next/image` per le foto (si usa `<img>` con `loading="lazy"`), così non serve configurare domini; aggiungere l'host Supabase a `img-src` in `src/proxy.ts`.

- [ ] Step 1: test: `indirizzoDaTitolo("Più arbitri a Rovigo!") === "piu-arbitri-a-rovigo"`; `paragrafi("a\n\nvedi https://x.it/p fine")` → due paragrafi, il secondo con una parte `link`; un testo `<script>alert(1)</script>` resta una parte `testo` con quel valore (Review Focus 4).
- [ ] Step 2: implementare; verifica globale; commit «Sito: notizie».

### Task 7: Redazione

**Files:**
- Create: `src/app/redazione/page.tsx`, `src/app/redazione/articolo/[id]/page.tsx` (`id` = `nuovo` per un articolo nuovo), `src/app/redazione/azioni.ts` (server actions), `src/app/redazione/modulo-articolo.tsx` (client), `src/lib/foto.ts` (client: ridimensiona)

**Interfaces:**
- Consumes: Task 5 e 6.
- Accesso: utente non entrato → `redirect("/accedi?ritorno=/redazione")`; entrato ma `sono_redattore()` falso (chiamata `rpc`) → pagina «Non fai parte della redazione. Chiedi a Riccardo.» Il menù «Le mie app» in `/area` mostra un link «Redazione» solo ai redattori.
- `/redazione`: elenco articoli (bozze e pubblicati, dal più recente), pulsante «Nuovo articolo»; sotto, il blocco designazioni nazionali del Task 8.
- Modulo: titolo, riassunto, testo (textarea grande), foto (input file `accept="image/*"`), anteprima dal vivo con lo stesso componente di `/notizie/[indirizzo]`, pulsanti «Salva bozza», «Pubblica», e su un pubblicato «Ritira» (torna bozza).
- `salvaArticolo(dati: FormData): Promise<{ errore?: string; id?: string }>` con validazione zod (stessi limiti della tabella). `indirizzo` calcolato alla prima pubblicazione e poi mai cambiato; collisione → suffisso `-2`, `-3`. `pubblicato_il` impostato alla prima pubblicazione. `eliminaArticolo(id)` solo su bozze, con conferma nel modulo. Dopo ogni scrittura `revalidatePath("/notizie")` e `revalidatePath("/")`.
- `ridimensiona(file: File): Promise<Blob>` in `src/lib/foto.ts`: canvas, lato lungo ≤ 1600 px, `image/webp` qualità 0.82. Upload dal browser con il client Supabase dell'utente in `articoli/<id-articolo>/<timestamp>.webp`.

- [ ] Step 1: test di una funzione pura `prossimoIndirizzo(base: string, esistenti: string[]): string` (in `src/lib/articoli.ts`): `("a", [])→"a"`, `("a",["a"])→"a-2"`, `("a",["a","a-2"])→"a-3"`.
- [ ] Step 2: implementare; prova a mano su `npm run dev` collegato a `crarbitri-prova` se le chiavi sono disponibili, altrimenti sull'anteprima Vercel (Task 10).
- [ ] Step 3: verifica globale; commit «Sito: redazione per scrivere le notizie».

### Task 8: Designazioni nazionali

**Files:**
- Modify: `src/app/designazioni/page.tsx`, `src/app/redazione/page.tsx`, `src/app/redazione/azioni.ts`
- Create: `src/lib/nazionali.ts`, `src/lib/nazionali.test.ts`

- [ ] Step 1 (massimo mezza giornata): cercare la fonte dati del «Match Centre» di federugby.it (file JS sotto `/matchcentre/`, chiamate di rete della pagina con Playwright dall'anteprima o dal container se raggiungibile). Scrivere in `docs/superpowers/specs/2026-12-02-sito-pubblico-design.md` §8 cosa si è trovato. Se c'è una fonte pubblica e stabile con arbitro e sezione, implementare `nazionaliDaFir(s): Promise<DesignazioneNazionale[] | null>` con cache 6 ore e filtro sulle 5 sezioni venete, e saltare lo Step 2.
- [ ] Step 2 (altrimenti): in `/redazione` un piccolo modulo (data, campionato, partita, ruolo, arbitro, sezione con scelta fra le 5) e l'elenco della settimana con «Elimina». Azioni `salvaNazionale(FormData)`, `eliminaNazionale(id)`, validate con zod.
- [ ] Step 3: `/designazioni` mostra il blocco **Nazionali** della settimana, o «Nessuna designazione nazionale questa settimana».
- [ ] Step 4: test della funzione di filtro/ordinamento usata; verifica globale; commit.

### Task 9: Home e informativa

**Files:**
- Modify: `src/app/page.tsx`, `src/app/privacy/page.tsx`, `src/app/layout.tsx` (descrizione del sito)

- [ ] Step 1: home: titolo e frase del Comitato, «Ultime notizie» (3, da `ultimiArticoli`), «Questo weekend» (partite della settimana corrente da Task 3, massimo 8, link a `/designazioni`), «Ultimi risultati» (partite giocate della settimana precedente, massimo 8, link a `/risultati`), richiamo «Diventa arbitro», blocco Sezioni. Ogni blocco sparisce o mostra «Dati non disponibili» da solo se la sua fonte manca.
- [ ] Step 2: informativa: aggiungere un paragrafo su cosa pubblica il sito (nome e sezione degli arbitri designati, risultati, nomi e foto negli articoli, fonte Risultati) e sulla redazione. Il testo va approvato da Riccardo: segnarlo nel messaggio finale.
- [ ] Step 3: `metadata.description` del layout: «Il Comitato Regionale Arbitri Rugby Veneto: notizie, risultati, designazioni e contatti.»
- [ ] Step 4: verifica globale; commit.

### Task 10: Anteprima su prova e revisione

- [ ] Step 1: pubblicare il branch su Vercel come anteprima; legare `prova.crarbitrirugbyveneto.eu` al branch `claude/project-thread-uw36py` **solo se** non è usato in quel momento dall'altro thread (controllare a quale branch è legato; se è `claude/project-thread-oircss`, chiedere al coordinatore prima di spostarlo, intanto usare l'URL di anteprima del branch). Variabili di Preview per il branch: quelle già usate dalla prova più `RISULTATI_URL` = URL di produzione di Risultati (sola lettura pubblica).
- [ ] Step 2: controllo con Playwright a 390 px e 1280 px di tutte le pagine; screenshot per Riccardo.
- [ ] Step 3: revisione finale dell'intero branch (Opus); correggere.
- [ ] Step 4: PR verso `main` in bozza con descrizione; produzione solo col via di Riccardo (unione PR, migrazione Corsi in produzione con backup e consenso, `RISULTATI_URL` già presente in produzione).
