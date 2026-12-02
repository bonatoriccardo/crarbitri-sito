# Sito CRA Veneto e login unico — progetto

Data: 1 dicembre 2026 · Gestione: Riccardo (unico amministratore)

## 1. Perché

Il CRA Veneto ha quattro app nate separatamente (Risultati, Quiz, Corsi, Referto),
ognuna con il suo indirizzo e, tranne il Referto, con il suo sistema di account.
Gli arbitri devono tenere traccia di più account (PIN in Risultati, email in Quiz,
email o Google in Corsi) e chi gestisce deve tenere allineati tre elenchi di persone
a mano. Oggi gli elenchi sono già disallineati: 7 persone attive in Quiz sono
disattivate in Risultati, 33 persone sono in Quiz con un'email personale invece
della federale, in Risultati c'è un doppione.

Con il dominio `crarbitrirugbyveneto.eu` si crea un unico punto di ingresso e si
passa a **un solo account per persona** e **un solo elenco** gestito da Riccardo.

## 2. Obiettivi

1. Sito `crarbitrirugbyveneto.eu` da cui si raggiungono tutte le app.
2. Ogni app sul proprio sottodominio.
3. Un solo account per persona, con l'email come accesso (codice via email o Google):
   si entra una volta e si è dentro in tutte le app.
4. Un solo elenco delle persone, con l'accesso di ognuna (aspirante, arbitro, collaboratore,
   non attivo), aggiornato da Riccardo in un unico posto.
5. Passaggio senza lasciare mai gli arbitri senza accesso, con tutto provato prima
   su un ambiente di prova.

## 3. Cosa non si fa

- Designazioni sezione Rovigo, RosterUp, cra-veneto-app: fuori dal progetto.
- Gestionale quiz regolamento: non più in uso, va messo in pausa (non si integra).
- Permessi per sezione nella gestione dell'elenco: lo gestisce solo Riccardo.
- I ruoli specifici delle app (designatore, autore quiz, responsabile di sezione,
  back-office corsi) **non** si spostano nell'elenco: restano in ogni app.
- Nessuna riscrittura dei dati delle app: Risultati e Quiz restano su Neon,
  Corsi su Supabase.

## 4. Cosa sarebbe un fallimento anche se "funziona"

- Perdita di storico: partite, risultati dei quiz, iscrizioni ai corsi.
- Un aspirante o un esterno che entra nelle app riservate agli arbitri.
- Arbitri bloccati fuori da Risultati in un fine settimana di partite.
- Una cancellazione fatta in un'app che cancella di nascosto dati in un'altra.

## 5. Chi vede cosa

| Area | Chi | App |
|---|---|---|
| Pubblico, senza accesso | tutti | home del sito, Risultati (partite, classifiche, notifiche squadre), pagina pubblica dei corsi |
| Aspiranti | chiunque si registra con un'email | Corsi (iscrizione, area personale) |
| Arbitri | chi Riccardo segna come "arbitro" | area arbitri di Risultati, Quiz, Referto, Corsi |
| Collaboratori | attivi nel comitato ma non arbitri (addetto stampa, designatori, commissione) | Risultati, Quiz, Referto, Corsi, ciascuna con il ruolo locale che l'app gli dà; senza ruolo, l'app risponde "non abilitato". Referto perché i collaboratori arbitrano ancora (deciso da Riccardo il 2/12/2026) |
| Non attivi | fuori ruolo, smesso | nulla di riservato; lo storico resta |

Il campo **accesso** (aspirante / arbitro / collaboratore / non attivo) è distinto
dallo **stato di attività** che Corsi ha già (sconosciuto / attivo / inattivo /
ritirato, "dirige gare"): quest'ultimo resta solo per i report dei corsi.
I capi sezione di Risultati restano attivi anche se fuori ruolo (regola di Risultati).

Avere la tessera FIR **non** rende arbitro: un giocatore tesserato che fa il corso è
aspirante finché Riccardo non lo segna arbitro.

## 6. Approcci valutati

| | Approccio | Esito |
|---|---|---|
| A | Solo sito con link, ogni app tiene il suo login | scartato: non risolve "più account" |
| B | Stesso metodo di accesso (codice email) in tutte le app, account separati | scartato: l'arbitro non ricorda più nulla, ma Riccardo tiene ancora tre elenchi |
| C | Login unico con **Neon Auth** al centro | scartato: Corsi usa a fondo Supabase (55 regole di accesso ai dati, 52 funzioni, archivio file); spostarlo vorrebbe dire riscriverlo |
| D | Login unico ed elenco unico in **Risultati** (Neon) | scartato: Corsi dovrebbe leggere le persone da un altro database, rompendo le sue regole di sicurezza; login ed elenco in due posti |
| **E** | **Login unico ed elenco unico in Supabase (progetto di Corsi); le app tengono i loro dati dove sono** | **scelto** |

Modalità di passaggio scelta: tutto costruito e provato su un **ambiente di prova**,
poi ogni app passa al nuovo login nel suo momento tranquillo (vedi §10).

## 7. Come funziona

```
              crarbitrirugbyveneto.eu/accedi
     (pagina di accesso del sito: codice via email, oppure Google;
      dopo l'accesso il sito mostra a ciascuno le sue app)
                              │
            sessione valida su tutto *.crarbitrirugbyveneto.eu
     ┌──────────────┬─────────┴───────┬────────────────┐
  corsi.          quiz.           risultati.        referto.
  Supabase        Neon            Neon              nessun dato centrale
  ruoli propri    ruoli propri    ruoli propri      solo "arbitro?"
```

### 7.1 Account (Supabase Auth, progetto `gestionale-corsi-arbitri`)
- Accesso dalla pagina del sito `crarbitrirugbyveneto.eu/accedi`, con codice via
  email (inviato dalla casella del comitato, come fa oggi Corsi) o Google. Il modulo
  di accesso di Corsi (`src/app/accedi/modulo-accesso.tsx`, `src/app/api/accesso/`,
  `src/lib/auth.ts`) si sposta nel sito; Corsi non ha più una sua pagina di accesso.
- Le app, quando serve l'accesso, rimandano a `crarbitrirugbyveneto.eu/accedi` con
  l'indirizzo a cui tornare (solo indirizzi `*.crarbitrirugbyveneto.eu` ammessi,
  per non poter essere usate come rimbalzo verso siti esterni).
- Registrazione aperta, perché gli aspiranti devono potersi iscrivere ai corsi.
- Cookie di sessione impostato sul dominio `.crarbitrirugbyveneto.eu`
  (opzione `cookieOptions.domain` di `@supabase/ssr`, verificata nel codice 0.12.4).
- Le chiavi di firma sono già asimmetriche (ES256, verificato sull'endpoint JWKS):
  Quiz e Risultati verificano il token con la chiave pubblica, senza segreti condivisi.
- Uscire da un'app fa uscire da tutte.
- Gli arbitri presenti nell'elenco hanno l'account creato in anticipo: al primo
  accesso basta la loro email, senza inviti.

### 7.2 Elenco unico delle persone (tabella `persona` di Corsi, estesa)
- Ogni persona ha un codice interno: è la sua identità. Email e tessera sono dati
  della scheda e possono cambiare senza perdere lo storico.
- Si aggiungono: accesso (`aspirante` / `arbitro` / `collaboratore` / `non_attivo`), sezione
  dalla lista unica delle sezioni, collegamento all'account.
- Lista unica delle sezioni (Padova, Rovigo, S.U. FVG, San Donà, Treviso, Verona: S.U. FVG
  esiste in Risultati e va aggiunta a Corsi), con la
  corrispondenza verso i tre modi in cui oggi le scrivono le app.
- Il "pass" di accesso (funzione *Custom Access Token*, disponibile nel piano
  gratuito) contiene: codice persona, accesso, sezione, nome, cognome. Se la funzione che
  lo prepara va in errore, il pass esce senza i dati aggiuntivi invece di bloccare
  gli accessi. Le app su Neon
  li leggono dal pass senza interrogare Supabase.
- Le app ricevono anche l'**elenco aggiornato** (serve per esempio al designatore,
  che sceglie tra arbitri mai entrati): ogni salvataggio nella gestione avvisa
  Risultati e Quiz, che aggiornano le loro righe; un controllo notturno fa da rete
  di sicurezza. L'aggiornamento tocca solo le righe con ruolo arbitro/referee.
- Il personale delle app (admin, designatore, autori, responsabili di sezione,
  back-office corsi) entra per il suo ruolo locale anche se nell'elenco non è
  arbitro.
- La data di nascita nella scheda diventa facoltativa (gli arbitri caricati da
  Risultati non ce l'hanno); resta obbligatoria nell'iscrizione ai corsi.
- La scheda tiene il collegamento alle righe di Risultati e Quiz, così la gestione
  sa in quali app esiste la persona.
- Gestione: una pagina "Persone" **sul sito** (`/gestione/persone`), solo per
  l'amministratore: tutto l'elenco con accesso, sezione, email di accesso, ricerca e
  invio alle app. I dati restano nel database di Corsi; il sito li legge e scrive dal
  server con la chiave di servizio. Deciso da Riccardo il 2/12/2026, dopo la prova del
  caricamento: nell'Anagrafica di Corsi gli arbitri si confondevano con chi segue i
  corsi e la segreteria li vedeva. L'Anagrafica di Corsi mostra solo chi segue i corsi
  (aspiranti, iscritti, in attesa).
- Cambio dell'email di accesso (aspirante che riceve la federale, o arbitro che
  oggi usa un'email personale): una persona ha **un solo account** e la sua email di
  accesso può cambiare. Riccardo inserisce la federale nella scheda; il sistema cambia
  l'email dell'account e avvisa **entrambi** gli indirizzi ("da oggi accedi con …").
  L'email personale resta nella scheda come recapito, non come accesso. Lo storico è
  legato alla persona, quindi non si perde nulla.
  - Se esiste già un account con l'email federale (la persona ci è entrata prima del
    cambio), la gestione lo segnala e propone di **unire** i due account (tiene quello
    con lo storico, elimina quello vuoto). Mai in automatico.
  - Scartato: accesso con due email sullo stesso account (più complesso, più casi
    che si incastrano).
  - Le caselle `@federugby.it` non sono tutte account Google: il metodo principale
    resta il codice via email; Google è un'alternativa per chi ce l'ha.
- Cancellazione definitiva (diritto all'oblio): diventa un'operazione centrale che
  prima mostra cosa esiste della persona in ogni app. Dal gestionale corsi si
  ritira un'iscrizione, non si cancella più la persona.

### 7.3 Ogni app
**Corsi** — si sposta da `corsiarbitri.crvenetorugby.it` a `corsi.crarbitrirugbyveneto.eu`
(il vecchio indirizzo resta come reindirizzamento: link e QR code già distribuiti
continuano a funzionare). Aggiornare `NEXT_PUBLIC_SITE_URL` e gli indirizzi ammessi
nel pannello Supabase. La sua pagina di accesso viene tolta e rimanda a quella del sito.

**Quiz** — sostituire Neon Auth con la verifica del pass Supabase nel punto unico
`getSessionUser` (`lib/session.ts`). La tabella `app_user` resta con i suoi id; si
aggiunge il collegamento alla persona. **Prima** va tolto il vincolo
`app_user.id → neon_auth.user ON DELETE CASCADE`, altrimenti spegnere Neon Auth
cancella utenti e risultati. La registrazione "in attesa" per le email non federali
viene sostituita dallo stato nell'elenco unico. Ruoli (`admin`, `author`,
`section_manager`, `referee`) invariati.

**Risultati** — passa a `risultati.crarbitrirugbyveneto.eu` (già collegato a Vercel).
Il backend verifica il pass nel punto unico `utenteDellaSessione`
(`backend/src/http/sessione.ts`); le pagine PIN (login, PIN dimenticato, cambio PIN,
adozione account) vengono sostituite dal login unico. La tabella `utenti` resta con
i suoi id (ci sono legati Telegram, partite, disponibilità); si aggiunge il
collegamento alla persona. Il PIN resta disponibile come riserva per qualche
settimana dopo il passaggio, poi si spegne. Il vecchio indirizzo
`scoreboard-crv.vercel.app` resta attivo per il pubblico e mostra agli arbitri un
avviso con il pulsante per installare la nuova versione (reinstallazione una
tantum, approvata). Le notifiche delle squadre già attive (20 dispositivi) restano
sul vecchio indirizzo finché chi le usa non reinstalla.

**Referto** — da GitHub Pages a Vercel, stesso indirizzo `referto.crarbitrirugbyveneto.eu`
(il client Google Drive resta valido perché l'indirizzo non cambia). All'apertura con
rete controlla che la persona sia arbitro; da lì funziona anche offline. La
protezione riguarda chi può usare l'app, non la segretezza dei file (il modulo vuoto
non è un dato riservato).
Se viene disattivata, l'app se ne accorge alla prima apertura online.

**Sito** — `crarbitrirugbyveneto.eu` (e `www`): piccola app Next.js su Vercel, stessa
tecnologia di Corsi e Quiz, collegata al progetto Supabase.
- Senza accesso: presentazione del comitato, sezione pubblica (Risultati, Corsi),
  pulsante "Accedi".
- Pagina `/accedi`: il login unico (modulo spostato da Corsi).
- Dopo l'accesso: le app della persona, in base allo stato nel pass. Arbitro attivo:
  Risultati, Quiz, Referto, Corsi. Aspirante: Corsi. Non attivo: solo la parte pubblica.
- "Esci" chiude la sessione in tutte le app.

## 8. Primo caricamento dell'elenco

1. Base: Risultati, l'archivio più completo e coerente (258 persone, 150 attive).
2. Si aggiungono le persone di Quiz (118) e Corsi (29), abbinate per email.
3. Ogni caso dubbio finisce in una lista che Riccardo decide uno per uno, senza
   decisioni automatiche: email personali (33 in Quiz, 11 arbitri attivi in
   Risultati senza federale), stati in disaccordo (7), doppioni (1 noto), persone
   in Quiz che non si trovano in Risultati (31).
4. Chi oggi usa un'email personale passa alla federale, salvo chi non ce l'ha.

## 9. Ambiente di prova

- Indirizzi di prova sul vostro dominio (`*.prova.crarbitrirugbyveneto.eu`), perché
  il login condiviso non funziona tra indirizzi `vercel.app`. Righe DNS da aggiungere
  su Dynadot.
- Neon: copie dei database di Risultati e Quiz. Risultati è a 10 copie su 10:
  prima vanno cancellati alcuni backup vecchi, **con il consenso di Riccardo**.
- Supabase: progetto di prova gratuito; per liberare il posto si mette in pausa
  il progetto `gestionale-quiz-regolamento`.

## 10. Passaggio

Ogni app passa nel suo momento tranquillo, nell'ordine:
1. Sito e sottodomini (nessun cambiamento per gli utenti).
2. Elenco unico caricato e casi dubbi risolti.
3. Corsi (nessun corso aperto ora): fa da collaudo del login unico.
4. Quiz: tra una finestra di quiz ufficiale e la successiva.
5. Risultati: un martedì o mercoledì, con avviso di reinstallazione.
6. Referto.

Per ogni passaggio: backup, procedura già provata su una copia fresca dei dati,
pubblicazione, prova con 2-3 arbitri, poi annuncio. Il ritorno indietro vale per
il programma (versione precedente ripubblicabile in pochi minuti), non per i dati:
prima del caricamento si fa una copia completa del database Supabase, account
compresi, perché il piano gratuito non ha ripristino. La versione precedente resta
ripubblicabile in pochi minuti.

## 11. Da fare da Riccardo

- Righe DNS su Dynadot (sito, `www`, `corsi`, indirizzi di prova; `referto` verso Vercel).
- Consenso alla cancellazione di backup Neon vecchi di Risultati.
- Pausa del progetto Supabase `gestionale-quiz-regolamento`.
- Approvazione della nuova informativa privacy unica (testo preparato nel lavoro).
- Decisione dei casi dubbi nell'elenco.
- Data della prossima finestra di quiz ufficiale (per il calendario).

## 12. Scelte lasciate a chi costruisce (indicate qui come proposta)

- Formato esatto delle informazioni nel pass e nomi delle colonne.
- Il PIN di riserva in Risultati si spegne quando i dati lo permettono (tempi di
  consegna delle email verso `@federugby.it` misurati, prova su iPhone con l'app
  installata, nessun arbitro rimasto solo col PIN), non dopo un periodo fisso.

## 13. Stima

Circa 14 giorni di lavoro (rivista dopo la revisione esterna): sito con pagina di
accesso e app personali 1,5 · ambiente di prova separato 1 · elenco unico, protezioni
e caricamento 2 · gestione elenco 1 · cancellazione centrale 0,5 · spostamento di
Corsi sul nuovo dominio 0,5 · Quiz 1,5 · Risultati 3,5 · Referto 1 · prove e
passaggi 1,5.

## 14. Revisione esterna (1 dicembre 2026)

Un revisore indipendente ha attaccato il piano; le correzioni accolte sono nel piano
di lavoro (ordine dei passaggi, doppioni nella sincronizzazione, permessi della
segreteria, S.U. FVG e capi sezione, rinnovo del pass, PIN di riserva, ambiente di
prova separato, copia completa prima del caricamento, limiti delle copie Neon, email
lente e iPhone). Non accolti: login dentro Corsi (escluso da Riccardo) e togliere la
protezione del Referto (voluta da Riccardo, con il limite scritto al §7.3).

## 15. Da verificare all'inizio del lavoro

Non verificabili da questa sessione (la rete blocca i domini): come risponde oggi
`referto.crarbitrirugbyveneto.eu`; nel pannello Supabase, gli indirizzi ammessi per
il ritorno dal login e la configurazione di Google.
