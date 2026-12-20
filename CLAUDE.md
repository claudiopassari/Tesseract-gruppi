# Tesseract

Applicazione web per i gruppi e il calendario di una comunità: un **unico file `index.html`** pubblicato da GitHub Pages (`main`, radice), più `modulo.html` (modulo di raccolta anagrafica inviato alle persone), `portale.html` (pagina del portale dei fratelli, v0.71.1: autonoma, senza dati né risorse esterne, legge e decifra il file indicato nel link; non incorporata in `index.html`; il formato del file è `formato` di `portaleDati` e la pagina deve continuare a leggere i formati precedenti). Autore: Claudio Passari. Lingua del progetto: italiano (interfaccia, commenti, README, messaggi di commit).

## Vincoli che non si violano

- **Nessun dato reale nel repository**: nomi, telefoni, indirizzi, file `.tesseract`/`.json`/`.csv`/`.xlsx` delle persone non si scrivono, non si committano e non si usano nei test (vedi `.gitignore`). I test usano solo i dati dimostrativi (`caricaDemo`).
- `index.html` resta **unico e autonomo**: nessuna fase di build che trasformi il codice, nessun `import`. Le sole risorse esterne ammesse sono quelle già caricate al bisogno con SRI (`RIS` in `src/js/13-mappa-pdf.js`: MapLibre, Leaflet) e i servizi attivati dall'utente (Google, geocodifica, tile delle mappe). Alla geocodifica si invia solo l'indirizzo, mai i nomi.
- Nessuna chiave, ID client reale o codice del link nel codice: si inseriscono nelle Impostazioni e restano sul dispositivo.
- Portale (`portaleDati`, `src/js/44-portale.js`): mai telefoni, email, indirizzi dei fratelli, date di nascita, età o descrizioni degli eventi. Eccezione (decisione dell'utente, 19/12/2026, v0.92): il luogo dell'evento compare com'è scritto, senza filtro, con i link a Google Maps e alle indicazioni (luoghi pubblici: chiese, oratori, parrocchie). I compleanni (v0.83) entrano solo se la comunità li attiva nelle Impostazioni del portale, con il titolo breve e il giorno.
- Gli altri nomi di battesimo (`nome2`, v0.72.2) **non si mostrano** nei bigliettini, sulla lavagna, nei testi del calendario, nel portale e nelle altre viste: si usano per riconoscere il fratello. Eccezioni decise dall'utente: la scheda del fratello (campo «Altri nomi»), la colonna «Altri nomi» dell'Elenco (v0.84.3) e, se scelta, la colonna del PDF dell'elenco (spenta per impostazione). Ogni nuova vista usa `nome`, mai `nome2`.
- Nomi nei testi pubblicati (v0.93): calendario, portale e bigliettini usano `nomeUnita`/`sigla` (nome breve e nome di coppia, `38-frequenza.js`), oppure nome e cognome se `S.impost.nomiBrevi` è spenta; mai nomi composti a mano.
- Compatibilità dei file dati: un file salvato con una versione precedente deve aprirsi senza perdite. Ogni nuovo campo ha un valore predefinito in `normP`/`caricaDati` (`src/js/03-stato.js`); le migrazioni di schema sono esplicite e registrate.
- Salvataggio condiviso (`src/js/19-sincronizzazione.js`): fusione a tre vie; qualsiasi modifica al formato va verificata anche contro `integraRemoto`/`mergeVal`.

## Struttura

- `src/template.html`: HTML, `<svg>` delle icone, segnaposto `/*@css*/` e `/*@js*/`.
- `src/css/NN-nome.css` e `src/js/NN-nome.js`: moduli concatenati **in ordine di prefisso numerico**. Tutti i moduli JS stanno dentro un'unica funzione esterna `(()=>{'use strict'; ... })();` definita nel modello: condividono lo stesso ambito, non sono eseguibili da soli, e una funzione dichiarata in un modulo è visibile negli altri. L'ordine conta per `const`/`let` usati al caricamento.
- `modulo.html` è **sorgente e file pubblicato insieme**: si modifica direttamente; la build lo incorpora in `index.html` al posto di `/*@file modulo.html*/` (`src/js/07-condividi-modulo.js`). Se cambia il modulo, aumentare `MODULO_VER` nello stesso file.
- CSS per componente: `01-base` … `10-finestre`, `11-varie` (regole senza un componente chiaro), `12-temi` (selettori `html[data-tema|data-pv]`), `13-texture` (~190 KB di SVG incorporati: non leggerlo per intero), `14-stampa`, `15-sovrapposizioni.css` e, dopo, `16-dashboard.css` (solo selettori propri della Dashboard). `15-sovrapposizioni.css` contiene regole che a parità di specificità sovrascrivono proprietà di regole di altri file e quindi devono restare dopo di esse (ordine storico). Una regola nuova va nel file del suo componente; se deve prevalere su una regola di un altro file con la stessa specificità, va in coda a `15-sovrapposizioni.css` oppure si aumenta la specificità. Prima di cambiare l'aspetto, cercare con `grep` tutte le regole sul selettore: può esserci una sovrascrittura in `15`.
- Regole grafiche comuni (v0.68, `:root` in `01-base.css`): pulsanti S/M/L `--bh-s`/`--bh-m`/`--bh-l` (28/32/36 px) con classi `.btn.sm`, `.btn`, `.btn.lg`; bersaglio al telefono `--bh-t` (44 px, in `15-sovrapposizioni.css`, `@media (max-width:760px)`); spaziature `--sp1`…`--sp5` (4, 8, 12, 16, 24 px); testo dei pulsanti `--fb` (13 px). Misure in rem, quindi seguono lo zoom. Nelle finestre «Annulla» sta a sinistra del comando principale (a destra); nelle barre di pagina il comando principale sta a sinistra, su una riga, con i comandi raramente usati in un menu «Altro». Una regola nuova non introduce altezze o spaziature fuori da queste scale.
- Grafica e comandi: prima di ogni revisione dell'interfaccia, nuova vista o critica si usa la skill `principi-claudio` (`.claude/skills/`, euristiche C01–C16, N01–N10, I01–I08, metodo R1–R7), che ha la precedenza; poi `impeccable` (modalità Operate; senza il programma binario, si leggono i suoi `reference/`), `web-design-guidelines` come lista di controllo e `frontend-design` solo per l'identità visiva. Provenienza e licenze in `.claude/skills/PROVENIENZA.md`. Ogni segnalazione o proposta cita la regola interessata.
- `tools/build.js`: concatenazione senza trasformazioni → `index.html`. `--check` verifica che coincida con i sorgenti. Le librerie del PDF (jsPDF, jspdf-autotable, licenza MIT) sono copie esatte in `vendor/` (v0.80), incorporate come stringhe con `/*@file vendor/…*/`: si aggiornano solo come descritto in `vendor/LEGGIMI.md`, conservando l'avviso di licenza in Informazioni.
- `tools/zip.js`: zip congelato della versione (`dist/Tesseract_vX.Y.zip`, escluso da git) con `index.html`, `modulo.html`, `portale.html`, licenze e `LEGGIMI.txt` (`tools/LEGGIMI-zip.txt`); si crea a ogni versione stabile.
- `tools/formatta.js`: formatta `src/js/*.js` con Prettier (righe di circa 100 caratteri); `--check` elenca i moduli non formattati. Protegge i segnaposto `/*@file …*/`.
- `tools/confronta-stili.js`: confronta gli stili calcolati di due versioni (`node tools/confronta-stili.js --ref main`) su 5 larghezze, 6 temi, texture, 6 schede e 4 finestre (circa 30 minuti; `--rapido` circa 10). Obbligatorio per ogni intervento sul CSS che non deve cambiare l'aspetto (riordini, accorpamenti, pulizie): il risultato atteso è `0 differenze`.
- `tests/` (Playwright, Chromium, rete bloccata; `lib.js` ha gli strumenti comuni): un file per argomento, elenco e contenuto in `docs/STRUTTURA.md`. Gli agganci per i test sono in `window.__tesseract` (`src/js/30-finale.js`) e `window.__abb` (`src/js/29-abbinamenti.js`): una funzione da testare va aggiunta lì.

Moduli JS: `src/js/NN-nome.js`, uno per argomento (elenco, scheda, sorteggi, Google, calendario, finestre, impostazioni, Dashboard, portale, registro diagnostico `00-diagnostica`, ecc.). **Descrizione di ogni modulo e delle sue regole particolari in `docs/STRUTTURA.md`: leggerla (con `grep -n` sul nome del modulo) prima di toccarlo.** Regola generale: i moduli `39`–`46` possono essere chiamati prima di essere eseguiti, quindi contengono solo `function` e `var` (inizializzati al primo uso), mai `const`/`let` usati al caricamento.

## Flusso di lavoro

0. Codice: **righe corte**, una istruzione per riga, circa 100 caratteri (lotto 20). Dopo ogni modifica a `src/js/` eseguire `node tools/formatta.js` (Prettier, `.prettierrc.json`; solo sviluppo, non entra nella build): la CI lo verifica con `--check`. Restano lunghe solo le stringhe e i modelli HTML, che non si spezzano a mano (cambierebbero il testo prodotto).

1. Modifica solo `src/` e `modulo.html`. Il ricevitore Google (tolto nella v0.79) è in `archivio/`, fuori dalla build. Mai `index.html` a mano.
2. `node tools/build.js` dopo ogni modifica; `index.html` va nello stesso commit dei sorgenti (la CI fallisce se non coincidono).
3. Test: `bash tests/runall.sh` (ricostruisce e li esegue tutti) oppure `bash tests/runall.sh sincronizzazione` (solo quelli indicati). Ogni test stampa `pass N fail M`. Dipendenze: `npm ci`, `npx playwright install chromium`.
4. Ogni nuova funzione rilevante ha un controllo in un test esistente o in un nuovo `tests/nome.js` costruito con `tests/lib.js` (`runall.sh` e la GitHub Action lo eseguono da soli). Ogni modifica al formato dei dati aggiorna `compatibilita.js`; ogni modifica alla fusione aggiorna `sincronizzazione.js`.
5. Cercare con `grep -n "function nome" src/js/*.js` e leggere solo l'intervallo necessario (`sed -n 'a,bp'`; `cut -c1-300` per i modelli HTML lunghi).

## Versioni

Per ogni rilascio, nello stesso commit:
- `SW_VER` e `SW_DATA` (gg/mm/aaaa) in `src/js/03-stato.js`;
- in `README.md`: riga «Versione del software» e nuova sezione `## Novità della vX.Y` in testa alle altre;
- messaggio di commit `vX.Y: sintesi delle novità`.

Modifiche che non cambiano il programma (test, documentazione, strumenti) non cambiano versione; messaggio di commit con prefisso descrittivo (es. `Test:`, `Sviluppo:`).

## Piano di lavoro

**Prima il briefing, poi il codice.** Per ogni nuovo lavoro: si legge la specifica in `TODO.md`, si riassume all'utente cosa si farà, si pongono le domande aperte (domanda, breve contesto, opzioni, proposta) e si aspetta un **«procedi» esplicito**. Frasi come «fai come credi» valgono per le scelte di dettaglio, non come via libera al codice. Bozze, documenti e `TODO.md` si possono aggiornare senza via libera; `src/` no.

`TODO.md` contiene l'ordine delle versioni, i **lotti** e le specifiche. Regola: **un lotto per comando**. Un lotto è una sequenza di versioni contigue che si eseguono di seguito, senza chiedere conferma tra l'una e l'altra; non si fa altro.

- Ogni versione del lotto si rilascia da sola: build, tutti i test verdi, documenti (sezione «Versioni»), commit, push. Poi si passa alla successiva.
- Ci si ferma e si chiede solo se: (1) un test fallisce e non si corregge senza cambiare la specifica; (2) un'ambiguità della specifica cambia il risultato; (3) serve una modifica del formato dei dati non prevista dalla specifica.
- A versione rilasciata si toglie la riga da «Ordine», si aggiunge la voce in «Fatto» e si segna la specifica «(vX.Y, fatta)». A fine lotto si aggiorna «Lotti» in `TODO.md` e si riassume all'utente cosa è stato fatto e cosa resta da provare a mano.
