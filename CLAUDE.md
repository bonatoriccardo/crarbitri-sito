# CLAUDE.md — crarbitri-sito

Sito del CRA Veneto Arbitri Rugby (crarbitrirugbyveneto.eu) e login unico per tutte le app.

## Come parlare con l'utente
- L'utente è Riccardo: gestisce le app del Comitato Regionale Arbitri Rugby Veneto ed è l'unico amministratore. Non legge il codice: spiegazioni semplici, in italiano, niente gergo senza spiegarlo.
- Alla fine di ogni lavoro: cosa cambia per chi usa le app e cosa non è stato verificato.

## L'obiettivo
Un sito unico, crarbitrirugbyveneto.eu, con pagina di accesso propria (/accedi). Da lì ogni persona, con un solo account (email + codice, oppure Google), entra in tutte le app. In più un solo elenco delle persone, gestito da Riccardo, al posto dei tre elenchi da allineare a mano.

## Le app (repository GitHub di bonatoriccardo)
- Risultati: scoreboard-crv, su Neon (progetto twilight-lake-34200696). Oggi login con nome utente + PIN. Passerà su risultati.crarbitrirugbyveneto.eu e gli arbitri reinstalleranno l'app una volta (approvato).
- Quiz: quiz-arbitri-veneto, su Neon (weathered-cloud-05342366) con Neon Auth, già su quiz.crarbitrirugbyveneto.eu.
- Corsi: gestionale-corsi-arbitri, su Supabase (fiouxtvgayprhrgndcma). Oggi su corsiarbitri.crvenetorugby.it, passerà su corsi.crarbitrirugbyveneto.eu.
- Referto: referto-arbitrale, app statica offline senza account, su GitHub Pages (referto.crarbitrirugbyveneto.eu). Passerà su Vercel, riservata agli arbitri.
- Fuori dal progetto: Designazioni Rovigo, RosterUp, cra-veneto-app, gestionale-quiz-regolamento (non più in uso, esportato e in pausa dal 1° dicembre 2026).
- Hosting su Vercel (team bonatoriccardos-projects). DNS del dominio su Dynadot (non Aruba). Piani gratuiti ovunque.

## Decisioni prese (non riaprirle senza un motivo nuovo)
1. Gli account e l'elenco unico stanno in Supabase, nel progetto di Corsi. Le app tengono i loro dati dove sono. Scartati: Neon Auth al centro (Corsi usa a fondo Supabase) ed elenco dentro Risultati.
2. Il login è una pagina del sito, non di Corsi. Il sito è una piccola app Next.js che dopo l'accesso mostra a ciascuno le sue app.
3. Accesso, con quattro valori: aspirante (vede Corsi), arbitro (Risultati, Quiz, Referto, Corsi), collaboratore (addetto stampa, designatori, commissione: Risultati, Quiz, Referto, Corsi, con il ruolo che hanno in ogni app; Referto perché arbitrano ancora, deciso il 2/12), non attivo. È distinto dallo "stato di attività" che Corsi già usa per i report dei corsi.
4. Avere la tessera FIR non rende arbitro: lo stato lo decide Riccardo.
5. Una persona ha un solo account e la sua email di accesso può cambiare (aspirante che riceve la federale): cambio fatto da Riccardo, avviso a entrambi gli indirizzi. Unire due account solo con la conferma di Riccardo.
6. I ruoli delle app (admin, designatore, autore, responsabile di sezione, back-office) restano in ogni app. I capi sezione restano attivi anche se fuori ruolo.
7. Il primo caricamento parte da Risultati, l'archivio più completo. I casi dubbi li decide Riccardo uno per uno.
8. Si costruisce tutto su un ambiente di prova separato. Poi ogni app passa nel suo momento tranquillo: Corsi, Quiz tra due finestre di quiz, Risultati di martedì o mercoledì (il weekend si usa), poi Referto.
9. Metodo di accesso principale: il codice da digitare. Le email verso Gmail hanno avuto ritardi di 10-30 ore, e sull'iPhone il link apre Safari e non l'app installata.
10. Il PIN di Risultati resta come riserva e si spegne quando i dati lo permettono, non dopo un periodo fisso.

## Numeri verificati (1 dicembre 2026)
- Risultati: 258 persone (150 attive: 142 arbitri, 7 admin, 1 designatore; 5 capi sezione); 139 attivi con email federale; 1 doppione.
- Quiz: 118 utenti, 85 con email federale, 33 con email personale.
- Corsi: 29 account, quasi tutti aspiranti.
- Incroci: 87 persone sia in Quiz sia in Risultati; 7 attive in Quiz ma non in Risultati; circa 314 persone in tutto.
- Sezioni: Padova, Rovigo, S.U. FVG, San Donà, Treviso, Verona. S.U. FVG manca in Corsi.

## Regole da rispettare sempre
- Dati personali: in chat e nei report solo conteggi, mai email, nomi o codici fiscali.
- Mai stampare segreti (chiavi, token, password, stringhe di connessione).
- Database: si legge liberamente. Per scrivere o cancellare serve il consenso esplicito di Riccardo, e prima si fa un backup. Le migrazioni già scritte non si modificano mai: se ne aggiunge una nuova.
- Risultati ha regole proprie nel suo CLAUDE.md: branch di lavoro, merge su main solo quando lo chiede Riccardo, limite di 10 copie Neon.
- Quiz: la SOP in architecture/ si aggiorna prima del codice.

## A che punto siamo
- Progetto e piano approvati nel contenuto, dopo una revisione esterna che ha portato 13 correzioni (vedi docs/progetto.md, §14). Stima: circa 14 giorni di lavoro.
- Passo 0 finito (1 dicembre 2026): copie di prova Neon di Risultati e Quiz, vecchio gestionale quiz in pausa, progetto Supabase di prova `crarbitri-prova` con lo schema di Corsi, progetto Vercel del sito, DNS su Dynadot, anteprime di Quiz e Corsi separate dalla produzione. Dettagli in docs/piano.md, Task 0.
- Misura dei codici email: verso @federugby.it arrivano in meno di un minuto (5 prove, 1° dicembre).
- Task 1 fatto sulla prova (1° dicembre 2026): elenco unico nel database di Corsi, hook del pass attivo su crarbitri-prova; Corsi PR #17 da unire solo al passaggio in produzione.
- Task 2 e 3 fatti sulla prova (1° dicembre 2026): regole dell'elenco e schermata Persone con invio alle app (interruttori spenti). Stessa PR #17 di Corsi.
- Task 4 fatto (1° dicembre 2026): struttura del sito con sessione condivisa e ritorno sicuro.
- Task 5 (2 dicembre 2026): pagina di accesso unica fatta e provata dal vivo su prova.crarbitrirugbyveneto.eu (codice email in pochi secondi, passaggio a Corsi di prova senza nuovo codice).
- Prova dal vivo (2 dicembre 2026, mattina): sito, Corsi, Quiz, Risultati e Referto di prova funzionano col login unico, anche con Google; Risultati riconosce da solo chi è entrato dal sito. Resta il rinnovo dopo un'ora.
- Task 6 (2 dicembre 2026, notte): pagina «le mie app» e bozza dell'informativa, fatte e riviste.
- Task 8 e 9 (2 dicembre 2026): regole di sincronizzazione in Risultati e Quiz; login unico in Quiz, codice fatto e rivisto (Quiz PR #9, spento finché mancano le variabili; migrazione 009 applicata solo alla copia di prova).
- Task 10 (2 dicembre 2026, mattina): migrazione e sincronizzazione di Risultati, codice fatto e rivisto (PR #109, non unita).
- Task 11 (2 dicembre 2026, mattina): accesso a Risultati dal login unico, codice fatto e rivisto (PR #109, spento finché mancano le variabili).
- Task 12 (2 dicembre 2026, mattina): Referto riservato agli arbitri, codice fatto e rivisto (Referto PR #1, bozza; spento finché mancano le variabili su Vercel).
- Task 13 (2 dicembre 2026, mattina): script di caricamento dell'elenco con i casi dubbi, codice e prove automatiche; mai lanciato su database.
- Task 7 (2 dicembre 2026, mattina): Corsi in produzione su corsi.crarbitrirugbyveneto.eu, il vecchio indirizzo rimanda lì; email di accesso con i link nuovi. Le variabili del login unico in produzione restano per il Task 14.
- Task 14, 2 dicembre 2026 pomeriggio: sito online su crarbitrirugbyveneto.eu (codici via Brevo) e Corsi in produzione col login unico; migrazione dell'elenco e hook attivi sul Corsi vero. L'elenco vero ha ancora solo le persone di Corsi (aspiranti).
- 2 dicembre 2026 sera: l'elenco si gestisce dal sito (/gestione/persone, solo admin); l'Anagrafica di Corsi mostra solo chi segue i corsi (Corsi PR #19, sito PR #6). Elenco vero caricato dal Mac di Riccardo: 283 persone (152 arbitri, 7 collaboratori, 100 non attivi, 24 aspiranti), 258 collegate a Risultati, 96 a Quiz, 0 errori. Copia prima del caricamento nello schema `copia` del Corsi vero.
- Sito pubblico (online il 3 dicembre 2026): notizie con redazione, pagine Chi siamo, Sezioni, Contatti, Diventa arbitro; tutti i testi si modificano da Redazione → «Testi delle pagine» (tabella testo_sito). Migrazioni sito_pubblico e testi_sito applicate al Corsi vero da Riccardo (copia in copia.persona_2026_12_03_pre_sito); redattori: i 2 admin di Corsi. Informativa approvata. Instagram rimandato. Risultati e designazioni non stanno sul sito: si rimanda all'app Risultati.
- Notte tra 2 e 3 dicembre 2026: login unico acceso in produzione su Quiz, Risultati e Referto (Referto ora su Vercel). 3 dicembre mattina: acceso l'invio automatico dell'elenco da Corsi a Quiz e Risultati (ogni notte alle 4); sul sito «Aggiungi persona» (PR #7).
- 4 dicembre 2026: accesso con Face ID / impronta (passkey di Supabase, ancora beta) sul sito, proposto dopo il primo accesso col codice; acceso nel Corsi vero (RP ID crarbitrirugbyveneto.eu) e in crarbitri-prova (RP ID prova.crarbitrirugbyveneto.eu). Il codice resta come riserva; chi diventa non attivo perde le sue passkey (PR #15).
- 2 gennaio 2027: Corsi è offline «fino a nuova comunicazione», per decisione di Riccardo: lo apre solo lui. Sul sito il riquadro Corsi è nascosto a tutti gli altri e gli aspiranti non possono entrare; dalle pagine pubbliche spariscono «Diventa arbitro» e ogni frase sui corsi (i testi salvati in Redazione non cambiano, si adattano solo mentre si mostrano: `senzaCorsi` in src/lib/sospensione.ts). Nascosta anche l'informativa privacy (chiesto da Riccardo lo stesso giorno): /privacy risponde 404 finché Corsi è sospeso; il testo resta nel codice. Interruttore: variabile Vercel `SOLO_PER_UTENTE` in produzione, sia in Corsi sia nel sito; per riaprire si toglie da entrambi e si ripubblica. L'invio dell'elenco a Risultati e Quiz resta attivo.
- 2 gennaio 2027: niente loghi FIR sul sito, nemmeno nelle icone e nelle anteprime dei link: solo il nome del Comitato e un fischietto. Nelle app ogni logo FIR porta il simbolo ®.
- Prossimo passo: controllare il primo invio notturno dell'elenco; spegnere il PIN di Risultati quando i dati lo permettono; togliere Referto da GitHub Pages.
- Da decidere: come eseguire il lavoro (consigliato: revisione a ogni passo) e la data della prossima finestra di quiz ufficiale.

## File del progetto
- docs/progetto.md: il progetto completo (perché, chi vede cosa, approcci, come funziona, revisione). Se la logica cambia, si aggiorna prima questo.
- docs/piano.md: il piano di lavoro, passo per passo, con le prove. Si spuntano i passi fatti.
- Questo repository conterrà anche il codice del sito (Next.js 16: prima di scrivere codice leggere node_modules/next/dist/docs/; il middleware si chiama proxy.ts) e lo script di caricamento dell'elenco (passo 13 del piano).
- Quando cambia "A che punto siamo", aggiornarlo qui: Riccardo lo usa anche come istruzioni del Progetto claude.ai.
