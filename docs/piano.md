# Sito CRA Veneto e login unico — piano di lavoro

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** un sito `crarbitrirugbyveneto.eu` con login unico (Supabase) ed elenco unico delle persone, usato da Corsi, Quiz, Risultati e Referto.

**Architecture:** Supabase Auth del progetto `gestionale-corsi-arbitri` è l'unico sistema di account; la sessione vive in un cookie sul dominio `.crarbitrirugbyveneto.eu`. Il sito (nuova app Next.js) ospita la pagina di accesso e mostra a ciascuno le sue app. L'elenco unico è la tabella `persona` di Corsi; un "pass" (JWT con claim aggiuntivi) porta accesso e sezione alle app su Neon, e una sincronizzazione inviata da Corsi tiene aggiornate le loro righe utente.

**Tech Stack:** Next.js 16 (Corsi, Quiz, sito), Supabase (`@supabase/ssr` 0.12.x, `@supabase/supabase-js`), Neon Postgres, Vite + React (frontend Risultati), funzioni Vercel (backend Risultati), `jose` per verificare i JWT fuori da Supabase, sito statico con service worker (Referto).

**Spec:** `docs/progetto.md` (rivista dopo la revisione esterna del 1° dicembre 2026, §14)

## Global Constraints

- Lingua: italiano in interfaccia, email, commenti e commit (Quiz: chiavi in inglese, testi in italiano).
- `NEXT_PUBLIC_COOKIE_DOMAIN` (letto anche dal browser, per questo il prefisso) = `.crarbitrirugbyveneto.eu` (produzione) / `.prova.crarbitrirugbyveneto.eu` (prova). `SITO_URL` = `https://crarbitrirugbyveneto.eu` / `https://prova.crarbitrirugbyveneto.eu`. Mai valori scritti nel codice.
- **Prova e produzione separate:** ogni variabile ha un valore diverso per Preview e Production in tutti i progetti Vercel; nessun deploy di prova parla con Supabase o Neon di produzione.
- Accesso: `${SITO_URL}/accedi?ritorno=<url assoluto codificato>`. Se la sessione è valida o rinnovabile, `/accedi` rimanda subito al ritorno senza mostrare il modulo. Ritorno ammesso solo `https://` su `crarbitrirugbyveneto.eu` o suoi sottodomini; altrimenti `${SITO_URL}/area` («le mie app», dal Task 6).
- Uscita: `POST ${SITO_URL}/esci`, `signOut({ scope: "local" })` (solo quel dispositivo).
- Supabase, indirizzi di ritorno ammessi: solo i callback esatti (`${SITO_URL}/auth/entra`, `${SITO_URL}/auth/callback`).
- Claim del pass (oltre a `sub`, `email`): `persona_id` (uuid string), `accesso` (`"aspirante" | "arbitro" | "collaboratore" | "non_attivo"`), `sezione` (`"Padova" | "Rovigo" | "S.U. FVG" | "San Donà" | "Treviso" | "Verona" | null`), `nome`, `cognome`. Se la funzione del pass va in errore, restituisce l'evento senza claim aggiuntivi (mai bloccare l'accesso).
- `persona.accesso` è distinto da `persona.stato_attivita` (che resta solo per i report dei corsi e non si tocca).
- Verifica JWT fuori da Supabase: JWKS `${SUPABASE_URL}/auth/v1/.well-known/jwks.json` (ES256), issuer `${SUPABASE_URL}/auth/v1`, audience `authenticated`.
- Sincronizzazione: `POST /api/sincronizza-persone` su Risultati e Quiz; segreti distinti `SYNC_SECRET_RISULTATI`, `SYNC_SECRET_QUIZ` (confronto a tempo costante); interruttori in Corsi `SYNC_RISULTATI_ATTIVA`, `SYNC_QUIZ_ATTIVA` (spenti finché l'app non è passata al login unico).
  - Corpo `{ persone: PersonaSync[] }`; risposta `{ esiti: { persona_id: string; esito: "inserita" | "collegata" | "aggiornata" | "invariata" | "dubbio"; id_locale?: string; motivo?: string }[] }`.
  - `PersonaSync = { persona_id: string; email: string; nome: string; cognome: string; sezione: string | null; accesso: "aspirante" | "arbitro" | "collaboratore" | "non_attivo"; id_locale: string | null }`. `id_locale` è la riga che l'app ha già per la persona, nota a Corsi (`null` se nessuna): l'app la usa prima dell'email.
- Regole della sincronizzazione (uguali nelle due app):
  1. riga locale con lo stesso `persona_id` → aggiorna;
  2. altrimenti riga locale con la stessa email (senza maiuscole) e `persona_id` vuoto → **collega** (scrive `persona_id`) e aggiorna;
  3. altrimenti riga con la stessa email ma un altro `persona_id` → **dubbio**, nessuna scrittura;
  4. altrimenti, solo se `accesso = "arbitro"` → inserisce una riga arbitro (`ON CONFLICT DO NOTHING`); collaboratori e aspiranti non si inseriscono mai;
  5. mai cancellare righe; mai mettere `sezione` a `null` sopra una sezione presente; `attivo`/`status` cambiano solo per righe `arbitro`/`referee` **non** capo sezione (Risultati: `capo_sezione = false`); personale (admin, designatore, author, section_manager) mai disattivato;
  6. esito riga per riga: un errore su una persona non ferma le altre.
- Accesso, email di accesso, `utente_id` e collegamenti di `persona` modificabili solo da `e_admin()` (protezione nel database).
- Risultati (`scoreboard-crv/CLAUDE.md`): branch `claude/tender-albattani-r5emnz`; migrazioni nuove col numero successivo, mai modificare le esistenti; scritture su Neon solo con consenso e backup; merge su main solo su richiesta.
- Quiz (`quiz-arbitri-veneto/CLAUDE.md`): SOP in `architecture/` aggiornata **prima** del codice; logica pura in `execution/domain/`, dati in `execution/db/`.
- Corsi e sito: leggere `node_modules/next/dist/docs/` prima di scrivere codice Next.js (Next 16: il middleware è `proxy.ts`).
- Copie Neon: una sola branch di prova per progetto, rinfrescata con `reset_from_parent`; Risultati non deve superare 10 branch (contarle prima di crearne).
- Dati personali: nei report e in chat solo conteggi.

## Review Focus

1. **Ritorno verso un sito esterno** (`https://evil.example`, `//evil.example`, `https://crarbitrirugbyveneto.eu.evil.example`): si torna a `${SITO_URL}/area`. → Task 4.
2. **Arbitro disattivato con pass ancora valido** (claim `arbitro`, riga locale non attiva): Risultati e Quiz rifiutano. → Task 9, Task 11.
3. **Doppione nella sincronizzazione** (arbitro non collegato con la stessa email di una riga locale; stessa email con altro `persona_id`): collega o segnala dubbio, mai inserisce. → Task 8.
4. **Personale e capi sezione** (admin con `accesso = collaboratore`; capo sezione fuori ruolo): entrano e non vengono disattivati. → Task 8, Task 11.
5. **Segreteria di Corsi che prova a cambiare accesso o email di una persona** (anche dal browser con la chiave pubblica): rifiutato dal database. → Task 1.

---

## Task 0: Preparativi (Riccardo, con supporto)

Nessun codice. Ogni voce si spunta quando è verificata. Stato al 1° dicembre 2026, sera.

- [x] **Step 1 — Copie Neon:** con il consenso di Riccardo cancellati i 7 backup archiviati di Risultati del 5-13 novembre; tenuti `backup-pre-u16-fase2-2026-11-20` e lo snapshot del 30 settembre. Risultati ora ha 4 branch su 10 (`main`, `preview/claude/tender-albattani-r5emnz` creata da Vercel, il backup del 20/11, `prova-login-unico`). Create `prova-login-unico` per Risultati (`br-misty-surf-b1f12cqy`) e per Quiz (`br-rough-lake-b2et9vdj`). La vecchia branch di Quiz `prova-migrazione-008` è stata cancellata il 1/12 con il consenso di Riccardo: Quiz ora ha `main` e `prova-login-unico`.
- [x] **Step 2 — Supabase:** `gestionale-quiz-regolamento` esportato (copia verificata valore per valore in `/mnt/project-files/backup/gestionale-quiz-regolamento-2026-12-01/`) e messo in pausa il 1/12 (riattivabile dal pannello per 90 giorni). Creato `crarbitri-prova` (`ifvtcfjwvqkmicyoyylv`, eu-central-1, gratuito). Schema di Corsi applicato: 59 migrazioni dal repository (le prime 2 via MCP, le altre con `corsi-prova-parte-1.sql` e `-2.sql` nel SQL Editor, perché l'MCP si blocca sulle istruzioni "distruttive"). Verifica: colonne, vincoli, policy, funzioni, trigger, indici, enum, bucket coincidono con la produzione (unica differenza: fine riga `\r\n` in `sincronizza_giornate`); le 59 migrazioni hanno gli stessi nomi e, dopo un riallineamento, gli stessi numeri di versione.
- [x] **Step 3 — Repository e Vercel:** repository privato `bonatoriccardo/crarbitri-sito` e progetto Vercel `crarbitri-sito` (`prj_rA5bW6MZmcaA2fZKtcYKCud3dxpY`) collegato, nessun deploy finché non c'è codice. Domini `crarbitrirugbyveneto.eu` e `www` (redirect 308) collegati e verificati.
- [ ] **Step 4 — Separare prova e produzione:**
  - [x] Quiz: `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` con record production+development (invariati) e record solo Preview verso `prova-login-unico`. `ADMIN_EMAILS` resta condivisa. Il Neon Auth della prova ha ereditato dalla produzione i domini fidati (apex, www, quiz, vercel.app). Prima di usare le anteprime (Task 9): nel Neon Auth della prova aggiungere `quiz.prova.*` ai domini fidati e decidere sull'SMTP reale copiato dalla produzione.
  - [x] Corsi: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (= `https://corsi.prova.crarbitrirugbyveneto.eu`), `CRON_SECRET` separati; Preview verso `crarbitri-prova`. `SUPABASE_SECRET_KEY` ora solo Production. **Non rilanciare `scripts/configura-vercel.sh` di Corsi**: rimette in Preview i valori di produzione (va corretto quando si lavora su Corsi).
  - [x] Corsi: in Preview aggiunte da Riccardo (1/12) `SUPABASE_SECRET_KEY` (chiave segreta di `crarbitri-prova`) e `SMTP_PASSWORD` (nuova password per app "Corsi anteprime" della casella federale; quella di produzione non è stata toccata). Entrambe Sensitive, solo Preview: verificato.
  - Verificati leggendo i valori: URL e chiave pubblica di Corsi. Verificati solo dalla procedura (valori cifrati): `NEXT_PUBLIC_SITE_URL` di Corsi in Preview e i tre record Preview di Quiz. Controllare il primo deploy di produzione di Quiz e di Corsi dopo il 1/12.
  - [ ] Risultati: le variabili Neon arrivano dall'integrazione Vercel-Neon (record unico production+preview); per ogni branch Git di anteprima l'integrazione crea una branch Neon `preview/...` dalla produzione. Da decidere nel Task 10 se puntare le anteprime a `prova-login-unico` e verificarlo per scritto prima del primo deploy di anteprima (il build lancia `migra:deploy`).
  - [ ] Sito: variabili da creare con il codice (Task 4), già distinte per Preview e Production.
- [x] **Step 5 — DNS su Dynadot** (il dominio è su Dynadot, non su Aruba): inserite il 1/12 A `@` → 76.76.21.21 e CNAME → `cname.vercel-dns.com` per `www`, `corsi`, `prova`, `corsi.prova`, `quiz.prova`, `risultati.prova`, `referto.prova`. Già presenti e lasciati: `referto` → GitHub Pages, `quiz` e `risultati` → Vercel. Gli indirizzi `corsi` e `*.prova` si collegano ai progetti Vercel nei task che li usano (servono le branch Git di prova).
- [ ] **Step 6 — Pannello Supabase:**
  - [x] Prova (1/12): Site URL = `https://prova.crarbitrirugbyveneto.eu`; Redirect URLs = solo `/auth/entra` e `/auth/callback` di quell'indirizzo; impostazioni email uguali a Corsi (codice di 8 cifre), tranne la durata del codice: 24 ore, perché il pannello oggi non accetta più di 86400 secondi (Corsi in produzione ha 48 ore, impostate prima del limite). Da decidere nel Task 5 se 24 ore bastano (ritardi Gmail di 10-30 ore).
  - [x] Prova: Google attivo (stesso client OAuth di Corsi, nel progetto Google Cloud `gestionale-corsi-arbitri`, con il ritorno `https://ifvtcfjwvqkmicyoyylv.supabase.co/auth/v1/callback` aggiunto). SMTP nel pannello Supabase non serve: anche Corsi in produzione lo ha spento, perché manda le email da sé. I testi delle email si copiano nel Task 5.
  - Produzione: **solo il giorno del passaggio di Corsi** (cambiare ora il Site URL bloccherebbe l'accesso di oggi).
- [ ] **Step 7 — Segreti:** rimandati al Task 8: `SYNC_SECRET_RISULTATI` e `SYNC_SECRET_QUIZ` si generano e si salvano direttamente su Vercel (tipo sensitive, distinti per Preview e Production), senza passare in chiaro.
- [x] **Step 8 — Misure:** 5 codici chiesti dalla pagina di accesso di Corsi verso una casella `@federugby.it` (1/12, ore 22:09, 22:10, 23:24, 23:25, 23:26): tutti arrivati nello stesso minuto dell'invio, quindi meno di un minuto di attesa. Il server impiega qualche secondo (5-8) a spedire. I ritardi di 10-30 ore riguardavano Gmail, non le caselle federali. iPhone per le prove: disponibile (Riccardo, 1/12). Fatto: `referto.crarbitrirugbyveneto.eu` risponde e mostra il Referto (GitHub Pages); il dominio principale prima di oggi non mostrava nessun sito.

---

## Task 1: Elenco unico nel database di Corsi

**Files:**
- Create: `gestionale-corsi-arbitri/supabase/migrations/20261202120000_elenco_unico.sql`, `scripts/prova-pass.mts`, `scripts/prova-protezioni.mts`

**Interfaces:**
- Produces: tipo `accesso_persona ('aspirante','arbitro','collaboratore','non_attivo')`; colonne `persona.accesso accesso_persona not null default 'aspirante'`, `persona.email_personale text`, `persona.risultati_utente_id text unique`, `persona.quiz_utente_id uuid unique`; `persona.data_nascita` facoltativa; sezione `S.U. FVG` in `sezione`; funzione `public.custom_access_token_hook(event jsonb) returns jsonb`; trigger `proteggi_accesso_persona` (BEFORE UPDATE su `persona`).

- [x] **Step 1 (fatto come prova SQL, vedi nota):** `scripts/prova-pass.mts` (progetto di prova): persona `arbitro`, sezione Rovigo → l'hook produce `persona_id`, `accesso = 'arbitro'`, `sezione = 'Rovigo'`, `nome`, `cognome`; utente senza persona → `accesso = 'aspirante'`, niente `persona_id`, `sezione = null`; hook con una persona la cui sezione è stata cancellata a mano → nessuna eccezione, evento restituito.
- [x] **Step 2 (fatto come prova SQL):** `scripts/prova-protezioni.mts`: con un utente `segreteria` (client con chiave pubblica, sessione vera) un `update persona set accesso='arbitro'` su sé stesso e su un altro → errore; lo stesso per `email`, `utente_id`, `risultati_utente_id`; un update di `telefono` → riesce. Con un utente `admin` → tutto riesce.
- [x] **Step 3:** lanciare entrambi (`npx tsx --conditions=react-server --env-file=.env.prova scripts/<nome>.mts`). Atteso: falliscono (oggetti mancanti).
- [x] **Step 4: Migrazione:** tipo, colonne, `data_nascita` facoltativa, `insert into sezione (nome, ordine) values ('S.U. FVG', 25) on conflict do nothing`. Hook: legge la persona per `utente_id`, imposta i claim, intero corpo dentro `begin … exception when others then return event; end`; grant come da documentazione Supabase (`execute` a `supabase_auth_admin`, revoke da `authenticated, anon, public`, policy di lettura su `persona`/`sezione` per `supabase_auth_admin`). Trigger: se cambia uno tra `accesso`, `email`, `utente_id`, `risultati_utente_id`, `quiz_utente_id` e la sessione non è `service_role` né `e_admin()` → `raise exception`.
- [x] **Step 5:** applicare al progetto di prova, attivare l'hook (*Authentication → Hooks → Custom Access Token*), rilanciare le due prove. Atteso: passano.
- [x] **Step 6:** `npm test && npx tsc --noEmit && npm run build`. In `src/lib/validazione.test.ts` aggiungere: iscrizione senza data di nascita → errore (resta obbligatoria lì).
- [x] **Step 7: Commit** `feat: elenco unico — accesso, pass e protezioni`.

**Stato (1/12, Corsi PR #17, da non unire prima del Task 14):** migrazione applicata a `crarbitri-prova` e hook attivato nel pannello; produzione non toccata. Le prove degli step 1-2 sono SQL (`supabase/prove/elenco_unico.sql`, da lanciare dopo la migrazione dentro `begin … rollback`) e non script TS, perché la chiave segreta della prova non è disponibile all'assistente: tutte passano. La revisione ha aggiunto il controllo anche sull'inserimento (la segreteria poteva creare una persona «arbitro» collegata al proprio account). Non ancora verificato: un accesso vero che mostri i dati nel pass (arriva con il sito). Per il Task 2: le API di gestione usano la chiave di servizio, che il trigger lascia passare, quindi il cambio email da parte della segreteria va chiuso anche lì; S.U. FVG è stata inserita come sezione attiva (compare nel modulo di iscrizione: da confermare con Riccardo); arbitri senza codice fiscale che poi si iscrivono a un corso urtano `persona_email_unica` (Task 13).

---

## Task 2: Regole dell'elenco (cambio email, cancellazioni)

**Files:**
- Create: `gestionale-corsi-arbitri/src/lib/elenco-unico.ts`, `.test.ts`
- Modify: `src/lib/cancellazione.ts` (`cancellaPersona`, `cancellaAccesso` :186-201, `cancellaUtenza` :124-141), `src/app/api/gestione/persone/[id]/route.ts` (:30 schema, :131-136 cambio email)

**Interfaces:**
- Produces:
  - `decidiCambioEmail(a: { nuova: string; attuale: string; accountEsistente: { id: string; haStorico: boolean } | null }): { esito: "invariata" } | { esito: "cambia" } | { esito: "unisci"; accountDaEliminare: string } | { esito: "bloccato"; motivo: string }`
  - `motiviPerNonCancellare(p: { risultati_utente_id: string | null; quiz_utente_id: string | null }): string[]`
  - `cambiaEmailAccesso(personaId: string, nuovaEmail: string, conferma: { unisci: boolean }): Promise<{ ok: true } | { ok: false; motivo: string; serveConferma?: true }>`: con `unisci` serve `conferma.unisci = true` (mai in automatico); usa `updateUserById(utente_id, { email, email_confirm: true })`, aggiorna `persona.email`, sposta la vecchia in `email_personale` se vuota, avvisa entrambi gli indirizzi con `inviaEmail`.
  - `trovaAccountPerEmail(email: string): Promise<{ id: string } | null>` (lettura a pagine; sostituisce `listUsers` limitato a 1000 in `cancellaUtenza`).

- [x] **Step 1: Test** (`elenco-unico.test.ts`): stessa email con maiuscole diverse → `invariata`; nessun account → `cambia`; account senza storico → `unisci`; account con storico → `bloccato`; `motiviPerNonCancellare({ risultati_utente_id: "u1", quiz_utente_id: null })` → `["presente in Risultati"]`; entrambi nulli → `[]`.
- [x] **Step 2:** `npm test` → falliscono.
- [x] **Step 3:** implementare. Ogni eliminazione di account o persona (`cancellaPersona`, `cancellaAccesso`, `cancellaUtenza`, l'unione) rifiuta se `motiviPerNonCancellare` non è vuoto: "Questa persona esiste anche in: … Cancellala prima lì." Nella route `PATCH` delle persone, un cambio di email passa da `cambiaEmailAccesso` (solo admin); la segreteria riceve "Il cambio dell'email di accesso lo fa l'amministratore." `data_nascita` facoltativa nello schema della route (resta obbligatoria nell'iscrizione).
- [x] **Step 4:** `npm test && npx tsc --noEmit` → passano.
- [x] **Step 5: Commit** `feat: cambio email di accesso e cancellazioni protette`.

**Stato (1/12, sulla stessa PR #17 di Corsi):** fatto e rivisto. «Storico» di un account = ha un profilo di back-office o una persona collegata: l'unione vale solo per account vuoti, sempre con conferma esplicita. Le cancellazioni rifiutano se la persona è collegata a Risultati o Quiz (tutti i percorsi). La segreteria può ancora salvare l'anagrafica; se cambia l'email riceve «lo fa l'amministratore». Da fare nel Task 3: il pulsante «Confermi l'unione?» nella schermata (oggi il server chiede la conferma ma il modulo non ha il pulsante). Da decidere: testo definitivo dell'avviso di cambio email; con `data_nascita` vuota l'età risulta maggiorenne (nessun errore). Non verificato con account veri.

---

## Task 3: Gestione dell'elenco e invio alle app

**Files:**
- Modify: `gestionale-corsi-arbitri/src/app/gestione/persone/page.tsx`, `elenco-persone.tsx`, `src/app/api/gestione/persone/[id]/route.ts`, `vercel.json`
- Create: `src/lib/sincronizzazione.ts`, `.test.ts`, `src/app/api/sincronizza/route.ts`

**Interfaces:**
- Consumes: `cambiaEmailAccesso` (Task 2).
- Produces:
  - `aPersonaSync(riga: { id: string; email: string; nome: string; cognome: string; accesso: string; sezione: { nome: string } | null; risultati_utente_id: string | null; quiz_utente_id: string | null }, idLocale: string | null): PersonaSync`
  - `inviaElencoAlleApp(): Promise<{ app: "risultati" | "quiz"; inviato: boolean; esiti?: Esito[]; errore?: string }[]>`: invia solo alle app con l'interruttore acceso; manda le persone con `accesso <> 'aspirante'` o con un collegamento; salva `id_locale` di ogni esito che ne ha uno, tranne `dubbio`; restituisce i dubbi.
  - `GET /api/sincronizza`: cron giornaliero `0 3 * * *`, protetto da `CRON_SECRET` come gli altri lavori di Corsi.

- [x] **Step 1: Test:** `aPersonaSync` copia i campi; sezione mancante → `null`.
- [x] **Step 2:** `npm test` → fallisce.
- [x] **Step 3:** implementare. Schermata Persone: filtro e colonna "Accesso", modifica di accesso, sezione ed email di accesso (con la conferma esplicita per l'unione), "Presente in: Risultati / Quiz", pulsante "Invia ora alle app" con l'elenco dei dubbi restituiti. Dopo ogni salvataggio, `after(() => inviaElencoAlleApp())`. Modifica di accesso ed email solo per `admin`.
- [x] **Step 4:** `npm test && npx tsc --noEmit && npm run build`.
- [x] **Step 5: Commit** `feat: gestione elenco unico e invio alle app`.

**Stato (1/12, sulla stessa PR #17 di Corsi):** fatto e rivisto. Schermata Persone con filtro e colonna «Accesso», modifica di accesso/sezione/email (solo admin, con pulsante di conferma per l'unione), «Presente in: Risultati / Quiz», pulsante «Invia ora alle app». L'invio parte solo se un salvataggio cambia qualcosa; un collegamento già salvato non viene mai sovrascritto da una risposta delle app, e si accettano solo id di persone davvero inviate. Interruttori `SYNC_RISULTATI_ATTIVA` e `SYNC_QUIZ_ATTIVA` spenti: nulla parte finché le app non hanno la loro parte (Task 9-10). Variabili da aggiungere allora su Vercel: `RISULTATI_URL`, `QUIZ_URL`, `SYNC_SECRET_RISULTATI`, `SYNC_SECRET_QUIZ`. Build locale non eseguibile senza `.env` (compila, si ferma alla configurazione); le anteprime Vercel della PR risultano pronte. Deciso da Riccardo (2/12): la segreteria può cambiare la sezione, come oggi. Il registro del cambio email non dice quale admin l'ha fatto. Non verificato: invio reale alle app.

---

## Task 4: Sito — struttura, sessione condivisa, ritorno sicuro

**Files (repo `crarbitri-sito`):** `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/lib/supabase/{server,client,admin}.ts` (da Corsi), `src/lib/config.ts`, `src/lib/ritorno.ts`, `.test.ts`, `src/proxy.ts` (rinnovo sessione + politica dei contenuti come Corsi)

**Interfaces:**
- Produces: `ritornoSicuro(valore: string | null, sitoUrl: string): string`; client Supabase con `cookieOptions: { domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN }`.

- [x] **Step 1: Test** (`node --test`), `sitoUrl = "https://crarbitrirugbyveneto.eu"`: `"https://quiz.crarbitrirugbyveneto.eu/quiz/12"` e `"https://crarbitrirugbyveneto.eu/area"` → invariati; `null` → `"https://crarbitrirugbyveneto.eu/"`; `"https://evil.example"`, `"//evil.example"`, `"https://crarbitrirugbyveneto.eu.evil.example"`, `"http://quiz.crarbitrirugbyveneto.eu"`, `"javascript:alert(1)"` → `"https://crarbitrirugbyveneto.eu/"`; con `sitoUrl` di prova, `"https://quiz.prova.crarbitrirugbyveneto.eu/"` → invariato.
- [x] **Step 2:** `npm test` → fallisce.
- [x] **Step 3:** implementare (`new URL`, solo `https:`, hostname uguale al dominio di `sitoUrl` o che finisce con `"." + dominio`). Home pubblica con palette e font di Quiz (SOP 02: `#002060`, `#025FA8`, `#9F8946`, Barlow / Barlow Condensed).
- [x] **Step 4:** `npm test && npx tsc --noEmit && npm run build`.
- [x] **Step 5: Commit** `feat: sito — struttura, sessione condivisa, ritorno sicuro`.

**Stato (1/12):** fatto e rivisto. Il dominio del cookie si chiama `NEXT_PUBLIC_COOKIE_DOMAIN` (il browser deve leggerlo; Corsi userà lo stesso nome). Con il dominio di prova impostato, l'accesso funziona solo su `prova.crarbitrirugbyveneto.eu`, non sugli indirizzi `*.vercel.app`. Da ricordare al Task 12: il cookie arriva a ogni sottodominio, quindi il record `referto` va spostato su Vercel o tolto appena lascia GitHub Pages. Non verificato: grafica nel browser, rinnovo reale della sessione.

---

## Task 5: Sito — pagina di accesso unica

**Files:**
- Create in `crarbitri-sito` (spostati da Corsi): `src/app/accedi/{page,modulo-accesso}.tsx`, `src/app/api/accesso/route.ts`, `src/app/api/accesso/codice/route.ts`, `src/app/auth/entra/page.tsx`, `src/app/auth/callback/route.ts`, `src/lib/{auth,email,colori}.ts`, `src/app/esci/route.ts`
- Modify in Corsi: `src/app/accedi/page.tsx` (redirect al sito), `src/proxy.ts`, `src/lib/supabase/{server,client}.ts` (dominio del cookie); rimuovere `src/app/accedi/modulo-accesso.tsx`, `src/app/api/accesso*`

**Interfaces:**
- Consumes: `ritornoSicuro` (Task 4).
- Produces: `GET /accedi?ritorno=…` (con sessione valida o rinnovabile → redirect immediato al ritorno); `POST /esci` (`signOut({ scope: "local" })`, redirect a `/`).

- [ ] **Step 1: Test** (`src/lib/auth.test.ts`): `generaLinkAccesso("Mario@Esempio.it", "https://quiz.crarbitrirugbyveneto.eu/")` → URL `/auth/entra` sul `SITO_URL` con `destinazione` già filtrata; con destinazione esterna → `destinazione` = `SITO_URL/`. Client admin finto come nei test di Corsi.
- [ ] **Step 2:** `npm test` → fallisce.
- [ ] **Step 3:** spostare il codice mantenendo commenti, freno agli invii, codice a 8 cifre, `DURATA_LINK = "48 ore"`, casella mittente. Nella pagina il **codice da digitare** è il metodo principale e il link è secondario; testo che spiega che l'email può tardare. `/accedi` prima prova `getClaims()` e, se valida, rimanda subito.
- [ ] **Step 4:** test, typecheck, build in entrambi i repo. Prova in prova: da `corsi.prova…/area` → sito → codice → di nuovo in `corsi.prova…/area`; poi apertura di `quiz.prova…` senza chiedere un nuovo codice; poi, dopo un'ora (pass scaduto, sessione rinnovabile), riapertura senza nuovo codice. Lo stesso con Google.
- [ ] **Step 5: Commit** (sito) `feat: pagina di accesso unica`; (Corsi) `feat: accesso dal sito del comitato`.

**Stato (2/12, notte):** codice fatto e rivisto (sito e Corsi PR #17); Step 4, la prova dal vivo, non ancora. Scelte: `/accedi` del sito usa `getUser()` e non `getClaims()` (evita rimbalzi infiniti se una sessione è revocata); le API di accesso accettano solo JSON; in Corsi restano `/auth/entra` e `/auth/conferma` per le email già spedite e per iscrizioni e attività; `SITO_URL` è obbligatoria in Corsi, quindi va impostata in produzione prima di unire la PR #17, e la PR si unisce solo con Corsi già su `corsi.crarbitrirugbyveneto.eu`. Su Vercel (solo Preview): sito con URL e chiave pubblica di `crarbitri-prova`, `SITO_URL`, `NEXT_PUBLIC_COOKIE_DOMAIN`; Corsi con `SITO_URL` e `NEXT_PUBLIC_COOKIE_DOMAIN`; domini `prova.` (sito) e `corsi.prova.` (Corsi) collegati alla branch `claude/project-thread-oircss`. Mancano, da inserire da Riccardo nel Preview del sito: `SUPABASE_SECRET_KEY` di prova, `SMTP_USER`, `SMTP_PASSWORD` (ed eventualmente `EMAIL_MITTENTE`, `SMTP_HOST`, `SMTP_PORT`). Deciso da Riccardo (2/12): l'email dice 24 ore (in produzione il codice vale di più, quindi resta vero); funzioni Vercel fissate a Francoforte (`regions: fra1`) in sito, Quiz e Corsi, come già Risultati. Da decidere: la risposta di accesso rivela se un'email ha già un account (come oggi in Corsi).

**Prova dal vivo (2/12, mattina), parziale:** email con codice dalla Gmail del Comitato arrivata quasi subito su @federugby.it; accesso su `prova.` riuscito; da «le mie app» a `corsi.prova.` senza nuovo codice (sessione condivisa ok). Nella prova Corsi è vuota: Riccardo è stato reso admin solo lì con una riga in `profilo_utente`. Restano: partenza da `corsi.prova…/area`, Quiz di prova, rinnovo dopo un'ora, Google. Inciampi risolti: su Dynadot mancavano apex, www, corsi, prova, *.prova (rimessi; il modulo salva tutta la lista, quindi chiudere senza salvare se si guarda soltanto); certificati emessi a mano da Vercel; prima password per app rifiutata da Gmail (rifatta). Le anteprime Vercel chiedono il login Vercel: lasciato così, i dati di prova sono veri.

**Prova dal vivo (2/12, tarda mattina), completata:** Quiz di prova: entrata dal login unico, Riccardo collegato nella copia Neon di prova. Risultati di prova (`risultati.prova.`): l'integrazione Neon-Vercel collega sempre l'anteprima al suo branch Neon `preview/claude/tender-albattani-r5emnz` (le variabili per branch non lo scavalcano); quel branch è stato riportato ai dati del giorno, con la 041 e Riccardo collegato. Entrata automatica: chi è già entrato dal sito è riconosciuto all'apertura, senza premere «Accedi» (richiesta di Riccardo, PR #109). Accesso con Google: riuscito, agganciato allo stesso account (nessun doppione). Referto di prova (`referto.prova.`, nuovo progetto Vercel `referto-arbitrale`): si apre per il collaboratore; senza pass rimanda a `/accedi`. Resta da provare: il rinnovo dopo un'ora.

---

## Task 6: Sito — le mie app, informativa

**Files:** `src/lib/app-personali.ts`, `.test.ts`, `src/app/area/page.tsx`, `src/app/privacy/page.tsx` (repo sito)

**Interfaces:**
- Produces: `appPerAccesso(accesso: "aspirante" | "arbitro" | "collaboratore" | "non_attivo" | null): { nome: string; url: string; descrizione: string }[]` (URL da `RISULTATI_URL`, `QUIZ_URL`, `CORSI_URL`, `REFERTO_URL`).

- [x] **Step 1: Test:** `arbitro` → Risultati, Quiz, Referto, Corsi; `collaboratore` → Risultati, Quiz, Corsi; `aspirante` → Corsi; `non_attivo`, `null` → `[]`.
- [x] **Step 2:** `npm test` → fallisce.
- [x] **Step 3:** implementare. `/area`: nome e app da `getClaims()`; elenco vuoto → parte pubblica e "Il tuo account non ha app riservate: se pensi sia un errore scrivi a …". `/privacy`: testo unico che unisce le informative di Quiz e Corsi, da approvare da Riccardo.
- [x] **Step 4:** test, typecheck, build.
- [x] **Step 5: Commit** `feat: le mie app e informativa`.

**Stato (2/12):** fatto; test 50/50, typecheck e build ok con valori finti. Scelte: indirizzi delle app da `RISULTATI_URL`, `QUIZ_URL`, `CORSI_URL`, `REFERTO_URL` (opzionali: un'app senza indirizzo non compare); contatto in `CONTATTO_EMAIL` (opzionale: Corsi tiene il referente nel database, non in una variabile); il ritorno predefinito dopo l'accesso è ora `/area` (`ritornoSicuro`). L'informativa è una bozza con banner e una sezione segnaposto per Quiz. Non verificato: accesso vero e dati del pass in `/area`, grafica nel browser.

---

## Task 7: Corsi sul nuovo dominio

- [x] **Step 1:** aggiungere `corsi.crarbitrirugbyveneto.eu` come dominio principale del progetto Vercel; `corsiarbitri.crvenetorugby.it` → redirect 308.
- [x] **Step 2:** variabili di produzione `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_COOKIE_DOMAIN`, `SITO_URL`; nella politica dei contenuti di `src/proxy.ts`, `form-action` ammette `SITO_URL`; ripubblicare.
- [x] **Step 3: Verifica:** un link `corsiarbitri.crvenetorugby.it/iscrizione/<codice>` porta alla stessa pagina sul nuovo dominio; un'email di prova contiene link `corsi.crarbitrirugbyveneto.eu`.
- Note (2/12): le email di Corsi (Brevo) partono dal dominio vecchio `postacraveneto.crvenetorugby.it`, che resta autenticato su Brevo: il cambio di dominio non le tocca, cambiano solo i link (da `NEXT_PUBLIC_SITE_URL`). Da aggiornare a mano: il testo `corsiarbitri.crvenetorugby.it` scritto nell'immagine social dei corsi (`src/app/corsi/[codice]/social/route.tsx`). Spostare anche il mittente sul dominio nuovo è possibile ma richiede i record Brevo su Dynadot: non serve ora.
- Fatto il 2/12 (mattina): dominio nuovo in produzione con certificato, vecchio dominio in redirect 308, Site URL e redirect di Supabase prod aggiornati da Riccardo, `NEXT_PUBLIC_SITE_URL` nuovo e ripubblicazione (deploy precedente tenuto come ritorno indietro). Verificato: vecchio `/accedi` → 308, nuovo → 200, email di accesso con link e codice su `corsi.crarbitrirugbyveneto.eu`. Rimandati al Task 14 con la PR #17: `SITO_URL`, `NEXT_PUBLIC_COOKIE_DOMAIN` e `form-action` (servono solo al login unico, non ancora acceso in produzione).

---

## Task 8: Regole della sincronizzazione (Risultati e Quiz)

Stessa regola in due repo (non condividono codice), stessi test.

**Files:** `scoreboard-crv/backend/src/auth/sincronizzaPersone.ts`, `.test.ts`; `quiz-arbitri-veneto/execution/domain/syncPeople.ts`, `.test.ts`

**Interfaces:**
- Produces (Risultati): `pianoSincronizzazione(locali: { id: string; persona_id: string | null; ruolo: "arbitro" | "designatore" | "admin"; capo_sezione: boolean; attivo: boolean; email: string | null; nome: string; cognome: string; sezione: string | null }[], persone: PersonaSync[]): { persona_id: string; azione: "inserisci" | "collega" | "aggiorna" | "invariata" | "dubbio"; id?: string; campi?: Partial<{ persona_id: string; email: string; nome: string; cognome: string; sezione: string; attivo: boolean }>; motivo?: string }[]`
- Produces (Quiz): `planSync(local: { id: string; persona_id: string | null; role: "admin" | "author" | "section_manager" | "referee"; status: "active" | "pending" | "disabled"; email: string; full_name: string; section_name: string | null }[], people: PersonaSync[])`, stessa forma di uscita con `fields` (`email`, `full_name`, `section_name`, `status: "active" | "disabled"`).
- In entrambi: `normalizzaSezione(s: string | null)` → uno dei sei nomi di sezione o `null` (confronto senza maiuscole né accenti).

- [ ] **Step 1: Test** (stessi casi, nomi adattati):
  - `arbitro` senza riga locale né email uguale → `inserisci`
  - `arbitro` con riga locale stessa email (`MARIO@x.it` / `mario@x.it`) e `persona_id` vuoto → `collega`
  - stessa email ma riga con altro `persona_id` → `dubbio` (Review Focus 3)
  - `collaboratore` o `aspirante` senza riga → nessuna azione
  - riga `arbitro` collegata, `non_attivo` → `attivo: false` / `status: "disabled"`
  - riga `arbitro` con `capo_sezione = true`, `non_attivo` → nessun cambio di `attivo` (Review Focus 4)
  - riga `admin` collegata, `collaboratore` o `non_attivo` → nessun cambio di `attivo`; email e nome sì
  - persona con `sezione: null` e riga con `"Rovigo"` → sezione non toccata
  - `"s.u. fvg"` → `"S.U. FVG"`; `"san dona"` → `"San Donà"`; `"Vicenza"` → `null`
  - riga locale assente dall'elenco ricevuto → nessuna azione
  - nessuna differenza → `invariata`
  - `id_locale` su riga libera con email diversa → `collega` (e aggiorna l'email)
  - `id_locale` su riga collegata a un'altra persona → `dubbio`
  - `id_locale` su riga inesistente → si torna alle regole dell'email
- [x] **Step 2:** `npx vitest run` (in `backend/` e in Quiz) → falliscono.
- [x] **Step 3:** implementare.
- [x] **Step 4:** test → passano.
- [x] **Step 5: Commit** in entrambi `feat: regole di sincronizzazione con l'elenco unico` (poi `feat: abbinamento per collegamento già noto`).

**Stato (2/12):** fatto e rivisto in entrambe le app. L'abbinamento procede così: `persona_id`, poi collegamento già noto, poi email; se nessuno dei tre trova la riga ma esiste una riga libera con lo stesso nome e cognome, esce «dubbio» invece di creare un doppione. S.U. FVG manca nella tabella sezioni di Quiz: da aggiungere nella migrazione 009 del Task 9. Da decidere: un arbitro diventato collaboratore la cui riga nelle app resta «arbitro».

---

## Task 9: Quiz — login unico e sincronizzazione

**Files:**
- Modify first: `quiz-arbitri-veneto/architecture/01_account_ruoli_sezioni.md`
- Create: `execution/db/migrations/009_elenco_unico.sql`, `app/api/sincronizza-persone/route.ts`, `lib/supabase/server.ts`, `execution/domain/accessFromClaims.ts`, `.test.ts`, `app/non-abilitato/page.tsx`
- Modify: `lib/session.ts:17`, `proxy.ts` (matcher), `execution/db/users.ts`, `app/statistiche/export/route.ts:16`, `app/domande/importa/modello/route.ts:13`, `package.json` (`@supabase/ssr`, `@supabase/supabase-js`, `jose`)
- Remove (al passaggio, Task 14 step 4): `app/profilo/completa/*`, `app/in-attesa/*`, percorso inviti (`createInvite`/`getInvite`/`deleteInvite` e le pagine che li usano), `lib/auth/server.ts`, `app/accedi/*`, dipendenza `@neondatabase/auth`

**Interfaces:**
- Consumes: `planSync` (Task 8).
- Produces: `accessFromClaims(claims: { accesso?: string } | null, profile: Profile | null): "ok" | "accedi" | "/non-abilitato"`; `getSessionUser(): Promise<{ id: string; email: string; personaId: string } | null>` dove `id` è l'id di `app_user` trovato per `persona_id` (tutti i chiamanti continuano a usare `user.id` come id del profilo); `getProfileByPersonaId(personaId: string): Promise<Profile | null>`.

- [ ] **Step 1:** SOP 01: accesso dal sito; profilo per `persona_id`; niente più registrazione "in attesa" né inviti (gli utenti arrivano dall'elenco); ruoli invariati.
- [ ] **Step 2: Test** `accessFromClaims`: nessun claim → `"accedi"`; `arbitro` + `referee active` → `"ok"`; `arbitro` + `referee disabled` → `"/non-abilitato"` (Review Focus 2); `collaboratore` + `admin active` → `"ok"`; `non_attivo` + `admin active` → `"ok"`; `aspirante` senza profilo → `"/non-abilitato"`; `collaboratore` senza profilo → `"/non-abilitato"`.
- [ ] **Step 3:** test → falliscono.
- [ ] **Step 4: Migrazione 009** (sulla branch di prova): `alter table app_user drop constraint app_user_id_fkey;` `alter table app_user add column persona_id uuid unique;` `alter table app_user alter column id set default gen_random_uuid();`. Verifica: il vincolo `app_user_id_fkey` non esiste più.
- [ ] **Step 5:** implementare. `getSessionUser` con `createServerClient` (`cookieOptions.domain`) e `getClaims()`, poi `getProfileByPersonaId`. `proxy.ts`: senza sessione → `${SITO_URL}/accedi?ritorno=<url>`; il matcher esclude `api/sincronizza-persone`. Endpoint: `SYNC_SECRET_QUIZ`, `planSync`, scritture riga per riga (`insert … on conflict (persona_id) do nothing`, `role='referee'`, `status='active'`, `section_id` dal nome), risposta con gli esiti.
- [ ] **Step 6:** `npm test && npm run typecheck && npm run build`. Prova in prova: accesso dal sito e ritorno; export statistiche e modello di importazione funzionano con il nuovo id; `curl -X POST …/api/sincronizza-persone` senza segreto → `401`.
- [ ] **Step 7: Commit** `feat: accesso dal login unico e sincronizzazione con l'elenco`.

**Stato (2/12):** codice fatto e rivisto (Quiz PR #9). Il nuovo accesso si accende solo quando su Vercel ci sono `NEXT_PUBLIC_SUPABASE_URL` e `SITO_URL`: in produzione mancano, quindi Quiz resta com'è. La migrazione 009 aggiunge anche la sezione S.U. FVG. Ordine obbligato al passaggio (Task 14): migrazione 009 → `SYNC_SECRET_QUIZ` → «Invia ora alle app» da Corsi → solo dopo le due variabili e un nuovo deploy; al contrario tutti finirebbero su «non abilitato». Scelte: pass senza `accesso` → «non abilitato» (evita giri infiniti); `aspirante` non entra mai in Quiz; `non_attivo` resta fuori solo se arbitro (personale e capi sezione entrano). La 009 è applicata alla copia di prova (2/12, con il sì di Riccardo e backup `backup-prova-pre-009-2026-12-02`): vincolo tolto, `persona_id` unico, nuovo id automatico, S.U. FVG presente, 118 utenti invariati. Manca la prova dal vivo.

---

## Task 10: Risultati — migrazione e sincronizzazione

**Files:** `scoreboard-crv/backend/src/migrazioni/041_elenco_unico.sql`, `scoreboard-crv/api/sincronizza-persone.ts`, `backend/src/auth/sincronizzaPersone.ts` (parte con database)

**Interfaces:**
- Consumes: `pianoSincronizzazione` (Task 8).
- Produces: `utenti.persona_id uuid unique`; `sessioni.origine text not null default 'pin' check (origine in ('pin','unico'))`; `applicaSincronizzazione(db: Esecutore, persone: PersonaSync[]): Promise<Esito[]>`.

- [x] **Step 1: Test** (db di test del backend): `arbitro` nuovo → riga `utenti` con `ruolo='arbitro'`, `username` = email, `attivo=true`, PIN inutilizzabile (hash casuale); seconda chiamata identica → nessuna riga in più; una persona che fallisce (email già usata da altra riga collegata) non impedisce l'inserimento della successiva.
- [x] **Step 2:** `npx vitest run` in `backend/` → fallisce.
- [x] **Step 3:** migrazione 041 (le due colonne) e `applicaSincronizzazione` (ogni persona nella sua transazione, `ON CONFLICT DO NOTHING`). `api/sincronizza-persone.ts`: funzione separata da `api/index.ts`, `POST` con `SYNC_SECRET_RISULTATI`, JSON con stato HTTP vero.
- [x] **Step 4:** `npx vitest run && npx tsc --noEmit -p .` in `backend/`; l'agente `revisore-migrazioni` rilegge la 041.
- [x] **Step 5: Commit** `feat: collegamento all'elenco unico e sincronizzazione`.

**Stato (2/12):** codice fatto e rivisto (Risultati PR #109, branch `claude/tender-albattani-r5emnz`); test 106/106 su accesso e migrazioni. La 041 non tocca le righe di oggi (`persona_id` vuoto, sessioni già aperte = `'pin'`). Le migrazioni girano solo in produzione (`VERCEL_ENV=production`), quindi l'anteprima non applica la 041 e `/api/sincronizza-persone` lì risponde errore finché la colonna non c'è: la prova dal vivo va fatta sulla branch Neon `prova-login-unico` o dopo l'unione. Le anteprime di Risultati usano una branch Neon propria (`preview/claude/tender-albattani-r5emnz`), non la produzione. Scelte dalla revisione: `persona_id` deve essere un uuid (portato in minuscolo); nome e cognome seguono la stessa regola dell'inserimento a mano (ROSSI → Rossi), così le correzioni non si riscrivono a ogni giro; il motivo di un errore inviato a Corsi è fisso (l'errore del database può contenere l'email). `maxDuration` 60 s per la funzione (ogni arbitro nuovo calcola un PIN casuale). Variabile nuova: `SYNC_SECRET_RISULTATI` (non metterla su Preview finché la prova non punta a `prova-login-unico`). Da sapere: se Corsi dice «arbitro», un arbitro semplice spento a mano in Risultati torna attivo (decisione 3). Non verificato: chiamate HTTP vere, comportamento su Neon (provato su PGlite).

---

## Task 11: Risultati — accesso dal login unico

**Files:**
- Create: `backend/src/auth/passUnico.ts`, `.test.ts`, `backend/src/azioni/accessoUnico.ts`, `.test.ts`, `frontend/src/sessioneUnica.js`, `frontend/src/components/AvvisoNuovoIndirizzo.jsx`
- Modify: `backend/src/http/registro.ts`, `backend/src/http/permessi.ts` (`accessoUnico` tra le scritture pubbliche), `backend/src/auth/sessioni.ts` (`creaSessione` accetta `origine`), `backend/package.json` (`jose`), `frontend/src/pages/Login.jsx`, `frontend/src/context/AuthContext.jsx`, `frontend/src/api/client.js`, `frontend/package.json`, `vercel.json` (CSP: `connect-src` aggiunge l'URL Supabase), variabili `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_COOKIE_DOMAIN`, `VITE_SITO_URL` (Preview e Production distinte), indirizzi scritti nel codice (`Incorpora.jsx`, `RaccoltaDisponibilita.jsx`, `AdozioneArbitri.jsx`, `public/sitemap.xml`), `e2e/`

**Interfaces:**
- Produces:
  - `verificaPass(token: string, conf: { supabaseUrl: string }): Promise<{ sub: string; persona_id: string | null; accesso: string } | null>` (`createRemoteJWKSet` a livello di modulo)
  - `puoEntrare(utente: { ruolo: string; attivo: boolean; capo_sezione: boolean } | null, accesso: string): boolean`
  - azione `accessoUnico` `{ accessToken: string }` → stessa risposta del `login` attuale; sessione con `origine = 'unico'`
  - frontend `leggiPassCondiviso(): Promise<string | null>` (client browser `@supabase/ssr` con `cookieOptions.domain`, che rinnova da solo)

- [x] **Step 1: Test** `puoEntrare`: `arbitro` attivo + `arbitro` → `true`; `arbitro` non attivo + `arbitro` → `false` (Review Focus 2); `arbitro` attivo + `non_attivo` → `false`; `arbitro` capo sezione attivo + `non_attivo` → `true`; `admin` attivo + `collaboratore` → `true`; `designatore` attivo + `non_attivo` → `true` (Review Focus 4); `null` → `false`.
- [x] **Step 2: Test** `accessoUnico`: pass valido di persona collegata → token e riga `sessioni` con `origine='unico'`; pass non valido → `UNAUTHORIZED` nel formato di oggi.
- [x] **Step 3:** test → falliscono.
- [x] **Step 4:** implementare. Su `risultati.crarbitrirugbyveneto.eu`: Login chiama `leggiPassCondiviso()`; con pass → `accessoUnico` → sessione salvata come oggi; senza → redirect a `${VITE_SITO_URL}/accedi?ritorno=…`. Link secondario "Accedi con il PIN". All'avvio chiude la sessione locale solo se è `origine='unico'` e il pass condiviso non c'è più. Su `scoreboard-crv.vercel.app`: Login mostra `AvvisoNuovoIndirizzo` (pulsante a `risultati.crarbitrirugbyveneto.eu/installa`) e il PIN; pagine pubbliche invariate.
- [x] **Step 5:** `npx vitest run` (frontend e backend), `npx oxlint src`, `npx tsc --noEmit -p .`, `npx playwright test` (`executablePath: '/opt/pw-browsers/chromium'`), con due prove nuove: "accesso con pass condiviso" e "pass scaduto, sessione rinnovabile → si resta dentro".
- [ ] **Step 6:** prova su iPhone vero: app installata da `risultati.prova…`, primo accesso col **codice**, chiusura e riapertura dell'app → si resta dentro.
- [x] **Step 7: Commit** `feat: accesso con il login unico del comitato`.

**Stato (2/12):** codice fatto e rivisto (Risultati PR #109), Step 6 (iPhone) no. Test: backend 1527, frontend 642, browser 70, tutti verdi. Senza le variabili `VITE_` nuove il Login è identico a oggi (solo PIN): così resta la produzione finché non si accende. Variabili: backend `SUPABASE_URL`; frontend `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_COOKIE_DOMAIN`, `VITE_SITO_URL` (Preview = crarbitri-prova, Production = Corsi). La CSP ammette i due indirizzi Supabase precisi (Corsi e crarbitri-prova). Scelte: con pass rifiutato si resta sul PIN con il messaggio; un solo rinvio al sito per scheda (se si torna ancora senza pass, cookie non condiviso, compare il PIN invece di un giro infinito); la sessione nata dal login unico dura come quella col PIN (30 giorni arbitri, 8 ore gli altri) e si chiude all'avvio se il pass condiviso non c'è più. Deciso da Riccardo (2/12): «Esci» in Risultati chiude anche il pass condiviso ed esce da tutte le app (il limite di circa 500 invii al giorno di Gmail basta anche nel caso peggiore). Verificato il 2/12 nel pannello: Corsi e crarbitri-prova firmano i pass con una chiave asimmetrica (ECC P-256), quindi la verifica con la lista pubblica delle chiavi funziona. Non verificato: cookie vero su `.crarbitrirugbyveneto.eu`, ritorno dal sito, esistenza di `/installa` sul dominio nuovo.

---

## Task 12: Referto — su Vercel, riservato agli arbitri

**Files:** `referto-arbitrale/vercel.json`, `middleware.js`, `tools/pass.js`, `test/pass.test.js`; modify `sw.js`, `package.json` (`jose`); delete al passaggio `CNAME`

**Interfaces:**
- Produces: `leggiAccessToken(cookieHeader: string, ref: string): string | null` (cookie `sb-<ref>-auth-token`, anche a pezzi `.0`, `.1`…, con prefisso `base64-`).

- [x] **Step 1: Test:** cookie intero; a due pezzi; prefisso `base64-`; assente → `null`; JSON rotto → `null`.
- [ ] **Step 2:** `npm test` → fallisce.
- [x] **Step 3:** `middleware.js` (Vercel Routing Middleware) su `/` e `/index.html`: verifica il pass con jose; non `arbitro` → `${SITO_URL}/accedi?ritorno=…` (o messaggio se `non_attivo`). `sw.js` con `VERSION = 'referto-v17'`: le navigazioni vanno prima in rete; la copia di `index.html` in cache si aggiorna solo con risposte `ok` e non reindirizzate; offline si apre la copia in cache. `./` esce dalla lista dei file salvati all'installazione.
- [ ] **Step 4:** `npm test` e `node tools/e2e.mjs /tmp`. Prova manuale in prova: online senza accesso → sito; con accesso → referto; offline → referto dalla cache; con un telefono che aveva la v16, alla prima apertura online la v17 si installa e la protezione vale.
- [x] **Step 5: Commit** `feat: referto riservato agli arbitri, ospitato su Vercel`.

**Stato (2/12):** codice fatto e rivisto (Referto PR #1, bozza, da unire solo al passaggio); `npm test` 45/45 (11 nuove, con una lista di chiavi finta), `tools/e2e.mjs` OK. Manca la prova manuale dello Step 4 (Vercel vero, offline, telefono con la v16). Variabili sul progetto Vercel del Referto: `SUPABASE_URL`, `SITO_URL`; senza, il middleware lascia passare tutto (spento come Risultati e Quiz). Scelte: `non_attivo` vede una pagina «riservato agli arbitri in attività»; aspiranti e collaboratori tornano a `/area` del sito; il resto dei file (script, modulo PDF) resta pubblico, protetta è la pagina principale. Da sapere: il pass dura un'ora, quindi a quasi ogni apertura online l'app passa un attimo dal sito, che lo rinnova e rimanda indietro; se il sito o Supabase sono giù con la rete attiva, il Referto non si apre finché non si torna offline o il servizio riparte (offline si apre sempre la copia salvata). `CNAME` resta finché il dominio non si sposta.

---

## Task 13: Caricamento dell'elenco e casi dubbi

**Files (repo sito):** `scripts/carica-elenco.ts`, `scripts/abbinamento.ts`, `.test.ts`

**Interfaces:**
- Produces: `abbina(righe: Riga[]): { persone: PersonaDaCreare[]; dubbi: { tipo: "email_personale" | "stato_in_disaccordo" | "doppione" | "solo_quiz" | "senza_email" | "senza_email_federale"; righe: string[] }[] }`, con `Riga = { app: "risultati" | "quiz" | "corsi"; id: string; email: string | null; nome: string; cognome: string; sezione: string | null; attivo: boolean; ruolo: string; capo_sezione?: boolean }`; `PersonaDaCreare` ha `accesso` = `arbitro` (riga arbitro attiva o capo sezione), `collaboratore` (personale), `non_attivo` (arbitro non attivo), `aspirante` (solo Corsi).

- [x] **Step 1: Test:** stessa email (maiuscole diverse) in Risultati e Quiz → una persona con due collegamenti; attivo in Quiz e non in Risultati → `stato_in_disaccordo`; due righe Risultati con la stessa email → `doppione`; riga solo Quiz con email non `@federugby.it` → `solo_quiz`; riga senza email → `senza_email` (nessuna persona creata); admin di Risultati → `collaboratore`; capo sezione non attivo → `arbitro`; nessuna decisione automatica sui dubbi.
- [ ] **Step 2:** test → falliscono.
- [x] **Step 3:** implementare. `--prepara`: legge i tre database in sola lettura e scrive `.tmp/dubbi.csv` (fuori dal repo, mai in chat). `--applica decisioni.csv`: crea persone e account (`createUser({ email, email_confirm: true })`, `persona.utente_id`), imposta `accesso`, scrive **solo** in Supabase i collegamenti `risultati_utente_id`/`quiz_utente_id` (le app scrivono il loro `persona_id` alla prima sincronizzazione). Rilanciato, non duplica nulla.
- [ ] **Step 4:** test → passano. Prova completa su copie fresche: conteggi (persone per accesso, collegamenti, dubbi per tipo), nessun errore.
- [x] **Step 5: Commit** `feat: caricamento dell'elenco unico`.

**Stato (2/12):** codice fatto e rivisto (sito PR #2); test 59/59. Nessun database toccato: lo Step 4 (prova su copie fresche) resta da fare, con le variabili `RISULTATI_DATABASE_URL`, `QUIZ_DATABASE_URL` (nuove) e quelle di Supabase del sito. Si lancia con `npm run carica-elenco -- --prepara` (scrive `.tmp/dubbi.csv`, a schermo solo conteggi) e `-- --applica decisioni.csv` (formato in testa allo script). Accesso: decide Risultati se c'è la riga, poi Quiz, poi Corsi; admin e designatori → collaboratore; capo sezione → arbitro anche se non attivo; Quiz conta attivo solo `active`. Dubbi: oltre a quelli del piano, chiunque sia attivo solo in Quiz (anche con email federale: la tessera non rende arbitro, decisione 4) e le righe Quiz con email personale e stesso nome di una riga Risultati (`email_personale`). Rilanciato non duplica e non cambia un accesso già deciso (cambia solo `aspirante`). Da sapere: per chi è solo in Quiz il cognome è stimato (Quiz ha un solo campo nome). Non verificato: query reali e `createUser` dal vivo.

---

## Task 14: Passaggi in produzione

Una app alla volta, nel suo momento tranquillo. Prima di ogni passaggio: prova generale sulla branch di prova rinfrescata (`reset_from_parent`).

- [ ] **Step 1 — Elenco:** migrazione di Corsi (Task 1) in produzione e hook attivo; copia completa Supabase (`pg_dump` degli schemi `auth` e `public`, file fuori dal repo); `carica-elenco --prepara`; Riccardo decide i dubbi; `--applica`. Verifica: persone `arbitro` = arbitri attivi + capi sezione di Risultati ± dubbi decisi. Interruttori di sincronizzazione **spenti**.
- [ ] **Step 2 — Sito e Corsi:** sito su `crarbitrirugbyveneto.eu`; Task 7; Riccardo entra dal sito e arriva in Corsi; la segreteria prova a cambiare un accesso e viene rifiutata.
  - Fatto il 2/12 (pomeriggio), con Riccardo: copia di `persona` e `sezione` nello schema `copia` del database di Corsi (non esposto); migrazione `elenco_unico` applicata a Corsi prod (con S.U. FVG, versione registrata); hook attivato da Riccardo; redirect `https://crarbitrirugbyveneto.eu/**` su Supabase; sito in produzione (PR #2, chiavi e Brevo messi da Riccardo); Corsi PR #17 unita. Provati da Riccardo: accesso al sito con codice e Google, ingresso in Corsi dal sito, schermata Persone. Manca: la prova della segreteria rifiutata, e il caricamento dell'elenco (step 1) dal PC di Riccardo.
- [ ] **Step 3 — Quiz** (tra due finestre di quiz ufficiale): backup Neon; migrazione 009; deploy; `SYNC_QUIZ_ATTIVA=true` e "Invia ora" (verifica: tutti `collegata`/`invariata`, dubbi risolti); 2-3 arbitri provano; poi rimozioni del Task 9 in un commit separato.
- [ ] **Step 4 — Risultati** (martedì o mercoledì): backup Neon; merge su main su richiesta (skill `/chiudi-pr`); 041 applicata in `migrazioni`; `SYNC_RISULTATI_ATTIVA=true` e "Invia ora"; 2-3 arbitri provano (uno con iPhone); annuncio con istruzioni per reinstallare.
- [ ] **Step 5 — Referto:** CNAME `referto` da GitHub Pages a Vercel; togliere `CNAME` dal repo; prova online/offline su telefono.
- [ ] **Step 6 — Spegnimento del PIN** (piano separato): quando le misure del Task 0 step 8 sono buone, la prova su iPhone è passata e nessun arbitro attivo entra più solo col PIN (conteggio delle sessioni `origine='pin'` negli ultimi 14 giorni).

**Ritorno indietro:** vale per il **programma** (*Instant Rollback* di Vercel, pochi minuti). Per i **dati**: le migrazioni 009/041 aggiungono colonne e la versione precedente continua a funzionare; Quiz, dopo le rimozioni del Task 9, non torna più a Neon Auth; account creati, email cambiate e righe inserite dalla sincronizzazione si annullano solo dalla copia completa dello step 1.
