# Piano di lavoro

Si lavora una sola versione per sessione, la prima non completata, nell'ordine sotto. Regole generali in `CLAUDE.md`. Una funzione nuova ha un test; una modifica ai dati aggiorna `tests/compatibilita.js`; una modifica alla fusione tra utenti aggiorna `tests/sincronizzazione.js`. Rischio: basso, medio, alto (stime a fiducia media).

## Ordine

| Versione | Contenuto | Rischio |
|---|---|---|
| **v0.50** | Comandi dell'elenco sul modello del pannello Item di Valico: tooltip, conferma di eliminazione. Bug della finestra che non si chiude (prima va riprodotto, con un test che fallisce). Nelle note di rilascio anche la rimozione di «Importa le risposte di Google Moduli» (già fatta nel codice dopo la v0.49). Stato: conferma di eliminazione fatta (finestra che nomina persona e coniuge, test `tests/elenco.js`); da decidere quanto riprendere della barra di VALICO e quale finestra non si chiude. | medio |
| **v0.51** | Vista figli («famiglie, membri, figli»). Luoghi di celebrazione in nero con stella bianca. Testo degli eventi nel calendario: due soli layout (nomi a capo, nomi in linea), «[ref.]» dopo il primo nome; gli eventi già pubblicati su Google Calendar conservano il testo vecchio. | medio |
| **v0.52** | Pannello «File e salvataggi»: ultimo backup automatico e manuale, nome del file e della cartella (non il percorso: il browser non lo vede). Poi, e solo dopo, eliminazione di «Ripristina dai gruppi». Glossario unico nell'interfaccia (membro, referente, marcatura, «Gruppo unico», «Sempre incluso/escluso»): si cambiano solo le etichette, mai i nomi interni (`forza`, `escludi`). | medio |
| **v0.53** | Indirizzi: geocodifica a cascata, completamento, civico sempre conservato. Preferenza per un Paese predefinito con ripiego, non «senza filtri geografici». Alla geocodifica si invia solo l'indirizzo. Cascata testata con risposte simulate; servizio vero provato a mano. **Stabile** dopo la prova con circa 60 persone. | medio-alto |
| **v0.54** | Marcatura alla pubblicazione nel calendario (interruttore attivo di default, conferma, annullamento, tasto manuale). Storico delle pubblicazioni, per membro e generale, che alimenta gli Abbinamenti: lista propria con identificatore su ogni voce (non il registro, limitato a 500), schema dati nuovo con conversione e test su un file vecchio prima del codice. Animazione della marcatura per ultima (si può tagliare). **Stabile.** | medio-alto |
| **v0.55** | Serie e mese: un gruppo alla volta, scambio tra gruppi, fine ciclo. Modifica il motore dei sorteggi: test nuovi sullo scambio. | alto |
| **v0.56** | Cruscotto a due livelli (Preparazioni; Calendario; Comunità con compleanni). | alto |
| **v0.57** | Portale dei membri. Condizionato: non si pubblica nel repository (pubblico, vietati i dati reali); prima si decide dove ospitarlo. | alto |

Prova manuale prima di ogni versione stabile: 3 persone (una con iPhone), poi circa 60.

## Specifica: email per persona (v0.49, fatta)

- Campo `email` sulla singola persona, facoltativo, predefinito `''` in `normP` (`src/js/03-stato.js`). Marito e moglie hanno ciascuno la propria. **Non** va in `COMUNI` (dati sincronizzati tra coniugi). Nessun cambio di schema: i file senza il campo si aprono con valore vuoto.
- Scrittura: spazi tolti, minuscole; controllo del formato che avvisa ma non blocca.
- Interfaccia: campo nella scheda dell'elenco e nel dettaglio persona. Colonna visibile nell'elenco non necessaria.
- CSV ed Excel: colonna «Email» in importazione ed esportazione (intestazioni riconosciute senza distinzione di maiuscole: Email, E-mail, Mail). Serve perché i dati raccolti con Tally si importano a mano: verificare in `csvLeggi` e `applicaImport` come sono mappate le colonne. Nessuna modifica alla raccolta dati.
- Condivisione del contatto: includere l'email se la funzione produce un testo o una scheda del contatto (da verificare).
- L'email non va nel registro delle modifiche, nella geocodifica, né nelle descrizioni degli eventi del calendario.
- Dati dimostrativi: indirizzi `@example.com` su alcune persone. Nessun indirizzo reale nei test.
- Test: file vecchio senza email → valore vuoto (`compatibilita.js`); due utenti che modificano le email dei due coniugi nello stesso intervallo (`sincronizzazione.js`); importazione con colonna Email; normalizzazione.
- Rilascio: `SW_VER` 0.49 e `SW_DATA`, sezione «Novità della v0.49» nel README.

## Rimandato

Tutta la raccolta dati: importazione diretta da Tally, rimozione del modulo interno, notifica di nuove risposte, email del coniuge dal modulo. Per ora Tally si usa a mano; per la prima importazione c'è il convertitore provvisorio `tools/tally-csv.js` (esportazione CSV di Tally → CSV di Tesseract, test in `tests/tally.js`), da sostituire con l'importazione vera. Restano invariati e da non toccare `modulo.html`, `Ricevitore_Tesseract.gs`, il testo per WhatsApp e `MODULO_VER`. Da verificare prima di riprenderla: sede e conservazione dei dati presso Tally (l'appartenenza a una comunità religiosa è dato sensibile, GDPR art. 9).

## Fatto

Struttura in moduli, build, CI, `CLAUDE.md`, test (`smoke`, `sincronizzazione`, `compatibilita`), CSS riordinato per componente. Punto di ritorno stabile prima della riorganizzazione: tag `v0.48`.

**v0.49**: email per persona (scheda, CSV/Excel, condivisione del contatto, dati dimostrativi); test in `tests/email.js`, `compatibilita.js`, `sincronizzazione.js`.
