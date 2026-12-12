# Tesseract

Applicazione web per i gruppi e il calendario di una comunità: un **unico file `index.html`** pubblicato da GitHub Pages (`main`, radice), più `modulo.html` (modulo di raccolta anagrafica inviato alle persone) e `Ricevitore_Tesseract.gs` (script Google installato dalla comunità). Autore: Claudio Passari. Lingua del progetto: italiano (interfaccia, commenti, README, messaggi di commit).

## Vincoli che non si violano

- **Nessun dato reale nel repository**: nomi, telefoni, indirizzi, file `.tesseract`/`.json`/`.csv`/`.xlsx` delle persone non si scrivono, non si committano e non si usano nei test (vedi `.gitignore`). I test usano solo i dati dimostrativi (`caricaDemo`).
- `index.html` resta **unico e autonomo**: nessuna fase di build che trasformi il codice, nessun `import`. Le sole risorse esterne ammesse sono quelle già caricate al bisogno con SRI (`RIS` in `src/js/13-mappa-pdf.js`: MapLibre, Leaflet, jsPDF) e i servizi attivati dall'utente (Google, geocodifica, tile delle mappe). Alla geocodifica si invia solo l'indirizzo, mai i nomi.
- Nessuna chiave, ID client reale, indirizzo del ricevitore o codice del link nel codice: si inseriscono nelle Impostazioni e restano sul dispositivo.
- Compatibilità dei file dati: un file salvato con una versione precedente deve aprirsi senza perdite. Ogni nuovo campo ha un valore predefinito in `normP`/`caricaDati` (`src/js/03-stato.js`); le migrazioni di schema sono esplicite e registrate.
- Salvataggio condiviso (`src/js/19-sincronizzazione.js`): fusione a tre vie; qualsiasi modifica al formato va verificata anche contro `integraRemoto`/`mergeVal`.

## Struttura

- `src/template.html`: HTML, `<svg>` delle icone, segnaposto `/*@css*/` e `/*@js*/`.
- `src/css/NN-nome.css` e `src/js/NN-nome.js`: moduli concatenati **in ordine di prefisso numerico**. Tutti i moduli JS stanno dentro un'unica funzione esterna `(()=>{'use strict'; ... })();` definita nel modello: condividono lo stesso ambito, non sono eseguibili da soli, e una funzione dichiarata in un modulo è visibile negli altri. L'ordine conta per `const`/`let` usati al caricamento.
- `modulo.html` e `Ricevitore_Tesseract.gs` sono **sorgenti e file pubblicati insieme**: si modificano direttamente; la build li incorpora in `index.html` al posto di `/*@file modulo.html*/` e `/*@file Ricevitore_Tesseract.gs*/` (`src/js/07-condividi-modulo.js`). Se cambia il modulo, aumentare `MODULO_VER` nello stesso file.
- CSS per componente: `01-base` … `10-finestre`, `11-varie` (regole senza un componente chiaro), `12-temi` (selettori `html[data-tema|data-pv]`), `13-texture` (~190 KB di SVG incorporati: non leggerlo per intero), `14-stampa`, e infine `15-sovrapposizioni.css`: regole che a parità di specificità sovrascrivono proprietà di regole di altri file e quindi devono restare dopo di esse (ordine storico). Una regola nuova va nel file del suo componente; se deve prevalere su una regola di un altro file con la stessa specificità, va in coda a `15-sovrapposizioni.css` oppure si aumenta la specificità. Prima di cambiare l'aspetto, cercare con `grep` tutte le regole sul selettore: può esserci una sovrascrittura in `15`.
- `tools/build.js`: concatenazione senza trasformazioni → `index.html`. `--check` verifica che coincida con i sorgenti.
- `tools/confronta-stili.js`: confronta gli stili calcolati di due versioni (`node tools/confronta-stili.js --ref main`) su 5 larghezze, 6 temi, texture, 6 schede e 4 finestre (circa 30 minuti; `--rapido` circa 10). Obbligatorio per ogni intervento sul CSS che non deve cambiare l'aspetto (riordini, accorpamenti, pulizie): il risultato atteso è `0 differenze`.
- `tests/` (Playwright, Chromium, rete bloccata; `lib.js` ha gli strumenti comuni): `pdfelenco.js` (colonne dell'esportazione PDF), `smoke.js` (avvio senza errori, dati dimostrativi, integrità dei sorteggi sabato/martedì, `normNum`, `MODULO_HTML` uguale a `modulo.html`, apertura di `modulo.html`), `sincronizzazione.js` (fusione a tre vie tra due utenti, con Drive simulato intercettando la richiesta di lettura), `compatibilita.js` (file nel formato della versione 1: conversioni e nessuna perdita), `completezza.js` (dati mancanti), `elenco.js` (comandi dell'elenco), `finestre.js` (chiusura delle finestre), `email.js` (email per persona), `tally.js` (convertitore provvisorio `tools/tally-csv.js`), `descrizioni.js` (descrizioni al passaggio), `avvisi.js` (barra di stato, icona flottante, messaggi), `notifiche.js` (Avvisi e notifiche), `formati.js` (vista Figli, luoghi sulla mappa, formati del testo degli eventi), `salvataggi.js` (riepilogo di «File e salvataggi», glossario nelle etichette), `tabella.js` (elenco come tabella a celle), `geocodifica.js` (georeferenziazione in sottofondo, con Nominatim e Photon simulati), `unione.js` (unione dei contatti simili), `inserimento.js` (maschera di inserimento rapido). Gli agganci per i test sono in `window.__tesseract` (`src/js/30-finale.js`) e `window.__abb` (`src/js/29-abbinamenti.js`): una funzione da testare va aggiunta lì.

Moduli JS principali: `01-base` (`$`, `esc`, `LS`, `toast`, `avviso`: ogni avviso o nota per l'utente passa da `avviso(id,{liv,t,d,b,fn,pag})`, mai da fasce o note nella pagina), `03-stato` (`S`, `SW_VER`, `normP`, `caricaDati`, `init`, `modificato`), `04..06` (elenco e scheda), `07..09` (modulo, raccolta dati, moduli compilati), `11/12` (CSV, Excel), `13/14` (mappa, PDF, georeferenziazione: coda in sottofondo `GQ`, alimentata da `geoScan` dopo ogni `modificato`; si scrivono solo le coordinate, mai il testo dell'indirizzo), `15/16` (motore dei sorteggi, simulazione e verifica), `17` (lavagna), `18..21` (Google Drive, sincronizzazione, backup, Calendar), `22/24` (calendario, ICS), `23` (finestre, account, salvataggi), `25` (temi, font, pannello Impostazioni), `26` (navigazione), `28` (avvio), `29` (abbinamenti), `31` (descrizioni al passaggio: ogni `title` diventa `data-tip`; una descrizione nuova si scrive come `title` o `data-tip`, oppure in `TIP_MAPPA`; i suoi agganci per i test si aggiungono in coda al modulo, che è caricato dopo `30-finale`), `32` (Avvisi e notifiche: una nuova voce «Da fare» si aggiunge in `daFare()`, con un comando che risolve il problema), `33` (elenco come tabella a celle: stato `TB` in `04-elenco.js`, celle disegnate in sola lettura da `celleSola`, modifica scritta solo alla conferma; le funzioni chiamate da `rendiFratelli` sono dichiarate con `function`, non `const`, perché servono già durante il caricamento), `34` (unione dei contatti simili: `S.unite` e `S.respinti` nel file dati; gli identificativi eliminati si risolvono con `unAlias`, quindi ogni nuovo luogo in cui si salva un identificativo di persona deve passare da `unRimappaEv`/`unAlias`), `35` (maschera di inserimento rapido, aperta da «+ Nuovo»; il termine per le persone nei testi visibili è «fratello», plurale «fratelli», «sorella» solo per una donna precisa).

## Flusso di lavoro

1. Modifica solo `src/`, `modulo.html` e `Ricevitore_Tesseract.gs`. Mai `index.html` a mano.
2. `node tools/build.js` dopo ogni modifica; `index.html` va nello stesso commit dei sorgenti (la CI fallisce se non coincidono).
3. Test: `bash tests/runall.sh` (ricostruisce e li esegue tutti) oppure `bash tests/runall.sh sincronizzazione` (solo quelli indicati). Ogni test stampa `pass N fail M`. Dipendenze: `npm ci`, `npx playwright install chromium`.
4. Ogni nuova funzione rilevante ha un controllo in un test esistente o in un nuovo `tests/nome.js` costruito con `tests/lib.js` (`runall.sh` e la GitHub Action lo eseguono da soli). Ogni modifica al formato dei dati aggiorna `compatibilita.js`; ogni modifica alla fusione aggiorna `sincronizzazione.js`.
5. Le righe dei moduli sono spesso lunghissime: cercare con `grep -n "function nome" src/js/*.js` e leggere solo l'intervallo necessario (`sed -n 'a,bp'` con `cut -c1-300`).

## Versioni

Per ogni rilascio, nello stesso commit:
- `SW_VER` e `SW_DATA` (gg/mm/aaaa) in `src/js/03-stato.js`;
- in `README.md`: riga «Versione del software» e nuova sezione `## Novità della vX.Y` in testa alle altre;
- messaggio di commit `vX.Y: sintesi delle novità`.

Modifiche che non cambiano il programma (test, documentazione, strumenti) non cambiano versione; messaggio di commit con prefisso descrittivo (es. `Test:`, `Sviluppo:`).

## Piano di lavoro

`TODO.md` contiene l'ordine delle versioni, i **lotti** e le specifiche. Regola: **un lotto per comando**. Un lotto è una sequenza di versioni contigue che si eseguono di seguito, senza chiedere conferma tra l'una e l'altra; non si fa altro.

- Ogni versione del lotto si rilascia da sola: build, tutti i test verdi, documenti (sezione «Versioni»), commit, push. Poi si passa alla successiva.
- Ci si ferma e si chiede solo se: (1) un test fallisce e non si corregge senza cambiare la specifica; (2) un'ambiguità della specifica cambia il risultato; (3) serve una modifica del formato dei dati non prevista dalla specifica.
- A versione rilasciata si toglie la riga da «Ordine», si aggiunge la voce in «Fatto» e si segna la specifica «(vX.Y, fatta)». A fine lotto si aggiorna «Lotti» in `TODO.md` e si riassume all'utente cosa è stato fatto e cosa resta da provare a mano.
