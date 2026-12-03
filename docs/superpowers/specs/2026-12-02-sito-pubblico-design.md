# Sito pubblico del Comitato — progetto

Data: 2 dicembre 2026. Richiesto da Riccardo. Stato: approvato da Riccardo il 2 dicembre 2026, senza Instagram (rimandato).

## 1. Perché

Oggi crarbitrirugbyveneto.eu è solo la porta d'ingresso alle app (home minima, /accedi, /area, /privacy).
Riccardo vuole che diventi **il punto di connessione tra il mondo arbitrale e il grande pubblico**:
- dare risalto alle attività e alle iniziative del Comitato, con articoli scritti da loro;
- pubblicare i risultati, perché il lavoro di raccolta lo fanno i suoi arbitri (in Risultati);
- pubblicare le designazioni della settimana, campionati regionali e nazionali;
- integrare le pagine Instagram delle sezioni (rimandato: §9).
- avere tutte le pagine di contatto.

## 2. Obiettivi

1. Chi arriva da fuori capisce chi siamo, vede cosa facciamo, trova risultati, designazioni e contatti.
2. Gli articoli li pubblica la redazione (Riccardo e chi decide lui) da sola, senza passare da uno sviluppatore.
3. Risultati, classifiche e designazioni regionali arrivano da soli da Risultati: nessuno ricopia niente.
4. L'accesso alle app resta a un clic da ogni pagina.

## 3. Cosa non si fa

- Non si ripetono le informazioni sui corsi: sono già sulla pagina di Corsi. Il sito ha solo un richiamo breve con il link.
- La S.U. FVG non si pubblicizza: è un altro comitato. Le sezioni presentate sono le **5 venete**: Padova, Rovigo, San Donà, Treviso, Verona. Nei dati di Risultati (designazioni, risultati) i suoi arbitri e partite compaiono come sono, perché sono designati nei nostri campionati.
- Non si cambia l'app Risultati, né il suo database: il sito lo legge e basta.
- Niente commenti, newsletter, ricerca interna, più lingue.

## 4. Cosa sarebbe un fallimento anche se "funziona"

- Il sito mostra dati personali che non deve: email, telefoni, codici fiscali, utenti, PIN. Da Risultati si pubblicano solo nome e sezione dell'arbitro, squadre, campo, data, ora, punteggi.
- Se Risultati è lento o fermo, il sito si blocca. Deve invece mostrare «dati non disponibili in questo momento» e il resto della pagina.
- Il sito appesantisce Risultati il sabato pomeriggio: le letture vanno messe in cache (qualche minuto).
- La redazione non riesce a pubblicare da sola, o ha paura di farlo: la schermata deve essere semplice come scrivere un'email.

## 5. Approcci valutati

| Approccio | Pro | Contro | Scelta |
|---|---|---|---|
| **Tutto dentro il sito attuale (Next.js), articoli nel Supabase già usato per gli account** | Un solo account, un solo posto, stessa grafica, dati di Risultati letti direttamente | Lo scriviamo noi: più lavoro iniziale | **Scelto** (Riccardo, 2/12) |
| Sistema per blog a parte (WordPress o simili) | Molte funzioni pronte | Un altro account, un'altra cosa da aggiornare e proteggere, grafica e login separati | Scartato |
| Articoli inviati a Claude che li mette nel codice | Nessuna schermata da costruire | Ogni articolo dipende da uno sviluppatore | Scartato: Riccardo vuole che scrivano loro |

Per i dati di Risultati: il sito chiede i dati alle **letture pubbliche già esistenti dell'API di Risultati** (le stesse che usa la pagina pubblica dell'app: `matches`, `standings`, `championships`, `raggruppamenti`) e li mostra con la sua grafica (scelto da Riccardo, 2/12). Così le classifiche sono calcolate da Risultati, il sito non tocca il database di Risultati e non serve nessuna modifica all'app. Scartati: leggere direttamente il database Neon (servirebbe un utente nuovo in produzione e ricopiare il calcolo delle classifiche); incorporare pagine di Risultati nel sito (grafica diversa).

## 6. Le pagine

Menù in alto, uguale in tutte le pagine: Notizie · Risultati · Designazioni · Sezioni · Chi siamo · Contatti, più il pulsante **Accedi** (o «Le mie app» se si è già dentro). Su telefono il menù si apre con un pulsante. Piè di pagina: contatti brevi, link alle 5 sezioni, informativa privacy.

| Indirizzo | Contenuto | Da dove arrivano i dati |
|---|---|---|
| `/` | Titolo e frase del Comitato; ultimi 3 articoli; risultati dell'ultimo weekend e partite del prossimo; richiamo «Diventa arbitro» | Supabase (articoli), Risultati |
| `/notizie` | Elenco articoli, dal più recente, con foto, titolo, riassunto, data | Supabase |
| `/notizie/[indirizzo]` | Articolo completo | Supabase |
| `/risultati` | Campionati attivi della stagione | Risultati |
| `/risultati/[campionato]` | Partite per data con punteggio; classifica se il campionato ce l'ha attiva | Risultati |
| `/designazioni` | Settimana corrente (lunedì-domenica), con frecce per la precedente e la successiva. Due blocchi: **Regionali** (partita, data, ora, campo, arbitro, sezione) e **Nazionali** (partite con arbitri veneti) | Risultati; nazionali vedi §8 |
| `/sezioni` | Le 5 sezioni venete: città, referente, contatto | Testo nel codice, fornito da Riccardo |
| `/chi-siamo` | Il Comitato, cosa fa, chi fa cosa (presidente/responsabile, designatori, commissione, addetto stampa) | Testo nel codice, fornito da Riccardo |
| `/diventa-arbitro` | Poche righe: perché arbitrare, a chi rivolgersi, pulsante verso Corsi | Testo nel codice; link a corsi.crarbitrirugbyveneto.eu |
| `/contatti` | Comitato, designazioni, per le società, sezioni, stampa | Testo nel codice, fornito da Riccardo |
| `/redazione` | Riservata: elenco articoli (bozze e pubblicati), nuovo articolo, modifica, pubblica/ritira, foto | Supabase |
| `/accedi`, `/area`, `/privacy`, `/esci`, `/auth/*` | Restano come sono | — |

Testi di Chi siamo, Sezioni, Contatti: li fornisce Riccardo. Fino ad allora la pagina mostra un testo provvisorio ben visibile come tale, solo sull'anteprima di prova. Nomi e email delle persone nelle pagine di contatto si pubblicano solo se Riccardo conferma che quelle persone sono d'accordo; altrimenti si usano indirizzi di ruolo.

## 7. Articoli

- **Chi scrive**: le persone che Riccardo segna come «redazione». Nuova colonna `redattore boolean default false` sulla tabella `persona` dell'elenco unico (nuova migrazione: le vecchie non si toccano). La segna Riccardo dalla schermata Persone di Corsi o con una riga SQL; la schermata si può aggiungere dopo.
- **Tabella** `articolo` nel Supabase dell'elenco unico: id, indirizzo (dal titolo, unico), titolo, riassunto, testo, foto (percorso), stato (bozza / pubblicato), pubblicato_il, autore (persona), creato_il, aggiornato_il. Lettura pubblica solo degli articoli pubblicati; scrittura solo ai redattori (regole RLS di Supabase).
- **Foto**: una foto di copertina per articolo, nel deposito file di Supabase (`articoli`, lettura pubblica). Ridimensionata dal browser prima dell'invio a una larghezza ragionevole, per stare nei limiti gratuiti.
- **Testo**: un riquadro semplice. Paragrafi separati da una riga vuota; i link si scrivono incollando l'indirizzo. Niente editor complicato.
- **Schermata** `/redazione`: chi non è redattore vede «non hai accesso». Si scrive, si vede l'anteprima, si salva come bozza o si pubblica. Si può ritirare un articolo pubblicato.

## 8. Designazioni

**Regionali**: dall'API pubblica di Risultati (`matches`), che dà già per ogni partita data, ora, campo, squadre, `nomeArbitro` e `sezioneArbitro`, escluse le cancellate: esattamente quello che mostra l'app al pubblico. Verifica al 2/12 sul database: 79 partite tra la settimana scorsa e la prossima, 45 già con arbitro.

**Nazionali** (partite con arbitri veneti) | Risultati; nazionali vedi §8 |
| `/sezioni` | Le 5 sezioni venete: città, referente, contatto | Testo nel codice, fornito da Riccardo |
| `/chi-siamo` | Il Comitato, cosa fa, chi fa cosa (presidente/responsabile, designatori, commissione, addetto stampa) | Testo nel codice, fornito da Riccardo |
| `/diventa-arbitro` | Poche righe: perché arbitrare, a chi rivolgersi, pulsante verso Corsi | Testo nel codice; link a corsi.crarbitrirugbyveneto.eu |
| `/contatti` | Comitato, designazioni, per le società, sezioni, stampa | Testo nel codice, fornito da Riccardo |
| `/redazione` | Riservata: elenco articoli (bozze e pubblicati), nuovo articolo, modifica, pubblica/ritira, foto | Supabase |
| `/accedi`, `/area`, `/privacy`, `/esci`, `/auth/*` | Restano come sono | — |

Testi di Chi siamo, Sezioni, Contatti: li fornisce Riccardo. Fino ad allora la pagina mostra un testo provvisorio ben visibile come tale, solo sull'anteprima di prova. Nomi e email delle persone nelle pagine di contatto si pubblicano solo se Riccardo conferma che quelle persone sono d'accordo; altrimenti si usano indirizzi di ruolo.

## 7. Articoli

- **Chi scrive**: le persone che Riccardo segna come «redazione». Nuova colonna `redattore boolean default false` sulla tabella `persona` dell'elenco unico (nuova migrazione: le vecchie non si toccano). La segna Riccardo dalla schermata Persone di Corsi o con una riga SQL; la schermata si può aggiungere dopo.
- **Tabella** `articolo` nel Supabase dell'elenco unico: id, indirizzo (dal titolo, unico), titolo, riassunto, testo, foto (percorso), stato (bozza / pubblicato), pubblicato_il, autore (persona), creato_il, aggiornato_il. Lettura pubblica solo degli articoli pubblicati; scrittura solo ai redattori (regole RLS di Supabase).
- **Foto**: una foto di copertina per articolo, nel deposito file di Supabase (`articoli`, lettura pubblica). Ridimensionata dal browser prima dell'invio a una larghezza ragionevole, per stare nei limiti gratuiti.
- **Testo**: un riquadro semplice. Paragrafi separati da una riga vuota; i link si scrivono incollando l'indirizzo. Niente editor complicato.
- **Schermata** `/redazione`: chi non è redattore vede «non hai accesso». Si scrive, si vede l'anteprima, si salva come bozza o si pubblica. Si può ritirare un articolo pubblicato.

## 8. Designazioni

**Regionali**: da Risultati, tabella `partite` (data, ora, campo, squadre, `nome_arbitro`, `sezione_arbitro`), escluse le partite cancellate. Verifica al 2/12: 79 partite tra la settimana scorsa e la prossima, 45 già con arbitro. Chi costruisce controlla nel codice di Risultati come l'app stessa mostra arbitro e designazioni (tabella `designazioni`, con ruolo), e usa la stessa fonte che usa l'app, così il sito dice esattamente quello che dice Risultati.

**Nazionali**: in Risultati non ci sono campionati nazionali. Sulla pagina FIR (federugby.it/campionati) gli arbitri compaiono negli articoli dopo la gara e nel riquadro «Match Centre», riempito da un archivio FIR non visibile dalla pagina. Due passi:
1. Chi costruisce cerca la fonte dati del Match Centre. Se è leggibile in modo stabile e pubblico, il sito la legge ogni qualche ora e mostra solo le partite con arbitri delle 5 sezioni venete (o il Veneto come sezione).
2. Se non lo è: una piccola schermata in `/redazione` dove un redattore inserisce a mano le designazioni nazionali degli arbitri veneti (campionato, data, partita, ruolo, arbitro, sezione). Tabella `designazione_nazionale` in Supabase.

Il sito del Comitato regionale (crvenetorugby.it) Risultati lo legge già per i comunicati: per le designazioni regionali la fonte è Risultati, non serve leggerlo di nuovo.

## 9. Instagram

Rimandato (Riccardo, 2/12): in questa fase il sito non ha nulla di Instagram. Quando si riprende: schede verso i profili delle sezioni, poi eventualmente gli ultimi post in automatico (account professionali, app gratuita sul portale sviluppatori di Meta, collegamento una volta per sezione, permesso di 60 giorni rinnovato dal sito).

## 10. Dati e sicurezza

- Risultati si legge dalla sua API pubblica (`{RISULTATI_URL}/api`, la variabile che il sito ha già, lato server). Si usano solo i campi elencati al §4, anche se l'API ne desse altri.
- Cache delle pagine con dati di Risultati: alcuni minuti, così il sabato il sito non pesa su Risultati.
- Nessun dato oltre a quelli elencati al §4 lascia il server.
- La nuova tabella e la colonna in Supabase si provano prima su `crarbitri-prova`; in produzione con consenso di Riccardo e backup prima.
- **Informativa privacy**: va aggiornata per dire che il sito pubblica nome e sezione degli arbitri designati e i risultati, e foto e nomi negli articoli. Riccardo la approva prima della pubblicazione.

## 11. Grafica

Quella già in uso: blu scuro #002060, blu #025FA8, oro #9F8946, Barlow e Barlow Condensed, stile delle pagine esistenti. Deve funzionare bene su telefono, dove arriverà la maggior parte delle visite. Nessuna libreria grafica nuova. Il logo del Comitato, se Riccardo lo fornisce.

## 12. Ordine di lavoro

1. Struttura comune (menù, piè di pagina) e pagine di testo (Chi siamo, Sezioni, Contatti, Diventa arbitro) con testi provvisori.
2. Risultati, classifiche e designazioni regionali dall'API pubblica di Risultati.
3. Articoli: tabella, regole, redazione, pagine pubbliche (su `crarbitri-prova`).
4. Home con tutto insieme; informativa aggiornata.
5. Designazioni nazionali (fonte FIR o inserimento a mano).
6. Tutto su prova.crarbitrirugbyveneto.eu per Riccardo; produzione solo col suo via.

## 13. Da fornire da Riccardo

- Testi e contatti di Chi siamo, Sezioni, Contatti, Diventa arbitro (si parte con testi provvisori).
- Chi fa parte della redazione.
- Logo e qualche foto, se ci sono.
- Consenso per la tabella articoli in produzione.

## 14. Scelte prese scrivendo il progetto (Riccardo può cambiarle)

- **Letture pubbliche degli articoli** con il client Supabase già in uso (chiave pubblica), le regole RLS fanno vedere solo i pubblicati. Nessuna chiave di servizio nelle pagine pubbliche.
- **Chi è redattore**: si riconosce dalla sessione. La regola RLS lega l'utente alla persona con `persona.utente_id = auth.uid()` (il legame che il sito crea già al primo accesso) e controlla `persona.redattore`.
- **Classifiche e arbitri**: li dà già calcolati l'API pubblica di Risultati (`standings`, `matches`). Il sito non ricalcola niente.
- **Designazioni nazionali**: la ricerca della fonte FIR dura al massimo mezza giornata, poi si passa all'inserimento a mano. Le inserisce qualsiasi redattore.
- **Foto**: ridimensionate a 1600 pixel di larghezza al massimo.
- **Indirizzo di un articolo**: si fissa alla prima pubblicazione e non cambia se poi si modifica il titolo.
- **Ordine**: tutto prima sulla prova; la produzione (tabella articoli e colonna redattore nel Supabase vero) è un passo separato col consenso di Riccardo e backup prima.

## 15. Lasciato a chi costruisce

- La forma esatta delle tabelle e delle regole RLS, nel rispetto del §7.
- Come si gestisce la stagione corrente in `/risultati` (campo `stagione` dei campionati).
