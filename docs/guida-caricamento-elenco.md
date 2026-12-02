# Guida: caricamento dell'elenco dal PC di Riccardo

Serve una volta sola (Task 14, step 1). Si fa con Claude accanto in chat, sul PC personale di Riccardo.
Tempo: circa mezz'ora, più quello per decidere i casi dubbi.

## 1. Programmi da installare (una volta)

- **Node.js**: da nodejs.org, la versione «LTS» (va bene dalla 22.18 in su). Installazione normale, avanti-avanti.
- **Git**: da git-scm.com (su Mac c'è già).

Per controllare, apri il Terminale (su Windows: «PowerShell») e scrivi `node --version`: deve rispondere v22.18 o superiore.

## 2. Scaricare il progetto (una volta)

Nel Terminale:

```
git clone https://github.com/bonatoriccardo/crarbitri-sito.git
cd crarbitri-sito
npm install
```

Se `git clone` chiede l'accesso a GitHub, entra con il tuo account.

## 3. Il file con le chiavi (`.env`)

Nella cartella `crarbitri-sito` crea un file chiamato esattamente `.env` (con il punto davanti) e scrivici
queste righe, ognuna seguita dal valore. **Le chiavi non vanno mai mandate in chat.**

```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SECRET_KEY=
RISULTATI_DATABASE_URL=
QUIZ_DATABASE_URL=
```

Dove trovare i valori:

- `RISULTATI_DATABASE_URL`: Neon → progetto di Risultati → **Connect** → ramo `main` → copia la stringa di connessione.
- `QUIZ_DATABASE_URL`: stessa cosa nel progetto Neon di Quiz, ramo `main`.
  Lo script li **legge soltanto**: non scrive mai in Risultati né in Quiz.
- Per la **prova generale**: `NEXT_PUBLIC_SUPABASE_URL=https://ifvtcfjwvqkmicyoyylv.supabase.co` e la chiave segreta
  del progetto Supabase `crarbitri-prova` (Project Settings → API Keys).
- Per il **caricamento vero**: `NEXT_PUBLIC_SUPABASE_URL=https://fiouxtvgayprhrgndcma.supabase.co` e la chiave segreta
  del Corsi vero.

## 4. Prova generale (sulla copia di prova)

Con il `.env` della prova:

```
npm run carica-elenco -- --prepara
```

A schermo compaiono solo numeri: quante righe ha letto da ogni app, quante persone senza dubbi, quanti dubbi.
Nella cartella `.tmp` trovi `dubbi.csv`, con nomi ed email: **resta sul tuo PC**, non va in chat.

Si apre con Excel. Per ogni riga compili le ultime colonne:

- `azione`: `crea` oppure `ignora`;
- `riga`: solo per i doppioni, quale delle righe tenere (es. `risultati:abc`);
- `email`: obbligatoria se la persona non ce l'ha;
- `accesso`: `aspirante`, `arbitro`, `collaboratore` o `non_attivo` (vuoto = lo decide l'archivio).

Salva come **CSV UTF-8 (delimitato da virgole)** con il nome `.tmp/decisioni.csv`, poi:

```
npm run carica-elenco -- --applica .tmp/decisioni.csv
```

Controlliamo insieme i numeri e la schermata Persone del Corsi di prova.

## 5. Caricamento vero

Prima Claude fa una copia del database di Corsi. Poi cambi nel `.env` le due righe Supabase con i valori del Corsi
vero e rilanci gli stessi due comandi (le decisioni già prese valgono ancora, se i dati non sono cambiati).

## 6. Alla fine

Cancella il file `.env` e la cartella `.tmp`: dentro ci sono chiavi e dati personali.
