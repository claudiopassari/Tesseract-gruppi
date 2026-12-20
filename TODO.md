# Piano di lavoro

Si lavora un lotto per comando, il primo non completato (sezione «Lotti»), nell'ordine sotto; regola completa e condizioni di arresto in `CLAUDE.md`, «Piano di lavoro». Regole generali in `CLAUDE.md`. Una funzione nuova ha un test; una modifica ai dati aggiorna `tests/compatibilita.js`; una modifica alla fusione tra utenti aggiorna `tests/sincronizzazione.js`. Rischio: basso, medio, alto (stime a fiducia media).

## Ordine

| Versione | Contenuto | Rischio |
|---|---|---|
| **v0.65 (fatta)** | Revisione dell'inserimento e del lessico: maschera a passi (Famiglia o Singolo, adulti, figli uno alla volta, «Salva e aggiungi un altro»), lessico «fratello/sorella» ovunque nei testi visibili e nei testi scritti nel calendario, controllo dei doppioni dopo l'inserimento, scelta delle colonne nell'esportazione PDF dell'elenco (specifica sotto). | medio |
| **v0.69 (fatta)** | Dashboard: prima scheda, aperta all'avvio; fascia «Da fare» fissa; riquadri Comunità, Dati, Programmazione (13 settimane), Ciclo, Frequenza, Compleanni, Chi siamo; impostazioni della Dashboard nel file dati (specifica sotto). | alto |
| **v0.69.1 (fatta)** | Associazioni nella Dashboard: riquadro e pannello in sola lettura (Volte; Eucaristia, Parola, Insieme; periodi 1 mese–sempre; fasce e graduatoria); la scheda Abbinamenti esce dalla barra. | medio |
| **v0.69.4 (fatta)** | Peso nel tempo in giri (T½ automatico, r) per tabella e sorteggio, con simulazione di 3 anni. | alto |
| **v0.69.5 (fatta)** | «Sposta a un'altra data» per un solo gruppo già in calendario (prima: verificare che lo storico segua la data). | medio |
| **v0.70** | Revisione grafica completa, cruscotto compreso (specifica sotto). | basso-medio |
| **v0.71 (fatta)** | Portale dei fratelli, lato Tesseract: file cifrato su Drive, cartella, Impostazioni «Portale dei fratelli», aggiornamento automatico, «Da fare». | alto |
| **v0.71.1 (fatta)** | Pagina `portale.html` (lettura dal link, codice di accesso, scelta del nome, elenco dei prossimi incontri) e test. | medio |
| **v0.73 (fatta nella v0.87)** | Contatori d'uso del programma: come, quando e quanto viene usato (specifica e domande sotto). | medio-alto |
| **v0.72.6 (fatta nella v0.82)** | «Nessun incontro» in una data di Eucaristia o di Parola: la data non risulta più scoperta, senza avvisi né allerta (specifica sotto). | medio |
| **v0.72 (fatta)** | Recupero dello storico dal calendario collegato (specifica sotto). | medio |
| **v0.71.3 (fatta)** | «Pubblica il sorteggio unico» / «Pubblica la distribuzione»; filtro «Mostra» del Calendario. | basso |

## Lotti

| Lotto | Versioni | Dopo il lotto |
|---|---|---|
| 1 (fatto) | v0.58 (vista Figli, luoghi, testo degli eventi), v0.59 (File e salvataggi, glossario) | — |
| 2 (fatto) | v0.60 e v0.61: elenco come tabella a celle | prova a mano su PC |
| 3 (fatto) | v0.62 (indirizzi e georeferenziazione automatica) | prova a mano con circa 60 persone; v0.62 **stabile** |
| 4 (fatto) | v0.63 (unione dei contatti) e v0.64 (maschera di inserimento rapido, figli nell'elenco, termine «fratello») | prova a mano |
| 5 (fatto) | v0.65 (revisione inserimento, lessico, colonne PDF) | prova a mano |
| 6 (fatto) | v0.66 (marcatura e storico) e v0.67 (serie) | prova a mano (3 persone, una con iPhone, poi circa 60); v0.66 **stabile** |
| 7 (fatto) | v0.67.1 (frequenza, targhette, sigle) e v0.67.2 (serie in due fasi) | prova a mano, telefono compreso |
| 8 (fatto) | v0.67.3 (serie salvata nel file dati) | prova a mano tra due dispositivi (ufficio e casa) |
| 9 (fatto) | v0.67.4 (programmazione della serie: righe senza data, trascinamento, «Ordina per data», eventi nel calendario) | prova a mano, telefono compreso |
| 10 (fatto) | v0.67.5 (festività civili italiane e cristiane nel calendario e nella serie) | controllo a mano delle festività dell'anno |
| 11 (fatto) | v0.67.6 (colori e simboli, Impostazioni del calendario, compleanni nell'app) e v0.67.7 (compleanni nel calendario della comunità, CSV di Contatti) | prova a mano con Google; spegnere i compleanni di Contatti in Google Calendar |
| 12 (fatto) | v0.68 (regole grafiche comuni, Sorteggio, Calendario, telefono) | prova a mano: Sorteggio e Calendario su PC e telefono, in tutti i temi |
| 13 (fatto) | v0.68.1 (almeno un ruolo) e v0.68.2 (chi manca alla chiusura del ciclo) | prova a mano di Gruppo unico, Distribuzione e Serie |
| 14 (fatto) | v0.68.3 (Capo-lettore) e v0.68.4 (nomi degli incontri nei testi visibili) | prova a mano: ruoli e sigle, CSV con i ruoli, Impostazioni → Incontri con nomi e giorni diversi |
| 15 (fatto) | v0.69 (Dashboard) e v0.69.1 (associazioni nella Dashboard) | prova a mano su 14", 21" e telefono |
| 16 (fatto) | v0.69.3 (difetti grafici dell'Elenco), v0.69.4 (peso in giri) e v0.69.5 (sposta un gruppo) | prova a mano dei sorteggi con il peso; Elenco su 14", 21" e telefono |
| 17 (fatto) | v0.71 (portale, lato Tesseract) e v0.71.1 (pagina `portale.html`) | prova a mano con l'account vero, link tenuto per sé finché non funziona |
| 18 (fatto) | v0.71.3 (etichette «Pubblica», filtro del Calendario) e v0.72 (recupero dello storico dal calendario) | prova a mano con l'account di prova |
| 19 (fatto) | v0.72.7 (registro diagnostico) e **verifica approfondita del salvataggio** (rapporto nella specifica della v0.74): rapporto scritto su affidabilità, funzioni, pulsanti (quali hanno senso e quali no) e punti deboli, **senza modificare il codice del salvataggio**; poi si decide cosa correggere | l'utente legge il rapporto e decide |
| 20 (fatto) | **Formattazione del codice, da fare per prima** (richiesta dell'utente: meno token per ogni lotto successivo, codice leggibile e duraturo): solo `src/js/*.js`, righe corte e una istruzione per riga con uno strumento automatico (solo di sviluppo, non entra nella build né nel programma), nessuna modifica di comportamento; `src/css/13-texture.css` escluso | build e suite completa con gli stessi risultati; `index.html` più grande di circa 15%; nuova regola in `CLAUDE.md`: righe corte |
| 21 (fatto) | **Dati al sicuro**: v0.74 (aggancio sicuro: verifica file e cartelle, nome del file = nome della comunità con rinomina, cartelle fisse, indicatore a colori verde/giallo/blu/rosso, accesso Google ricordato), v0.74.1 (bozza: CSV, «Apri dal dispositivo» e anteprima dei backup aprono una bozza blu; «Sostituisci» con due conferme; ritorno al file) e v0.74.2 (backup a rotazione 7 giornalieri, 8 settimanali, 12 mensili, 10 di sicurezza; nomi leggibili; «File e salvataggi» esplicativo; promemoria della copia sul dispositivo ogni 30 giorni) | prova a mano con l'account di prova; **zip stabile 1** |
| 22 (fatto) | **Sorteggi in bozza e nomi**: v0.78 (bozze dei sorteggi: unico, distribuzione, serie, con nome e data; Dashboard e Calendario le segnano), v0.78.1 (ex v0.72.5: marito prima della moglie, portale aggiornato con l'elenco e con ogni modifica al calendario) | prova a mano: salvare, spegnere, riaprire da un altro dispositivo |
| 23 (fatto) | **Pulizia e autonomia**: v0.79 (ex v0.76: raccolta dati ridotta al solo modulo HTML), v0.79.1 (ex v0.76.1: luogo «Case dei fratelli», colori e simboli predefiniti), v0.80 (ex v0.79: jsPDF incorporato, prova da `file://`, zip congelato, avviso di licenza in Informazioni) | prova a mano del modulo; apertura dello zip senza rete |
| 24 (fatto) | **Bozze nel Sorteggio**: v0.81 (scheda «Bozze»: card con anteprima, alternative affiancate, confronto, apri, pubblica, duplica, testo e PDF; specifica sotto). | prova a mano su PC e telefono con 3-4 bozze, alternative comprese |
| 24-bis (fatto) | **Calendario di gestione**: v0.82, ex v0.77 (date da programmare nel Calendario, logica inversa con «pausa» e giorni senza incontro (assorbe la v0.72.6), «Ripeti», selezione multipla, vista «Due mesi») | prova a mano con Google |
| 24-ter (fatto) | **Portale e modelli di evento**: v0.83 (portale: calendario attività e mensile, colori degli eventi, giorni senza preparazione, compleanni facoltativi, ricerca per nome, «Personali/Tutti»), v0.84 (modelli di evento: 14 predefiniti, colori e simboli, pubblicazione dei sorteggi con il modello), v0.84.1 (giorni senza incontro scelti sul calendario), v0.84.2 (festività nel portale); specifica «Portale e modelli di evento» sotto | prova a mano con Google e su telefono |
| 25 (in corso: v0.99 e v0.99.1 fatte) | **Comandi e grafica**: v0.75 (inventario dei comandi, Impostazioni solo preferenze, coerenza dei nomi) e v0.70 (revisione grafica), insieme per spostare i comandi una volta sola; prima bozze da approvare | bozze da approvare, prova a mano su PC e telefono |
| 26 | **Audit a strati** (mappa regola-test, test dei casi limite, lettura dei moduli critici: `15`, `19`, `36`, `37`, `22`, `24`; poi il resto solo se serve), con le segnalazioni di Angelo | **zip stabile 2** (da tenere almeno 2-3 versioni stabili) |
| in coda, senza lotto | v0.73 (contatori d'uso, solo senza dati personali e con consenso); verifiche in console Google (a cura dell'utente: chiave API limitata a Drive API e al sito, secondo proprietario del progetto, ambito Calendar, ID client inattivi); guida «Se Google non funziona più»; annulla/ripeti nell'Elenco; accessibilità; aiuto in linea. **Tolta**: chiave API nel codice per 90 responsabili (non si apre al pubblico) | decisioni dell'utente |

Prova manuale prima di ogni versione stabile: 3 persone (una con iPhone), poi circa 60.

## Specifica: lotto 25, comandi e grafica (v0.99, v0.99.1, v0.99.2)

Revisione R1–R4 del 20/12/2026, con le bozze nella pagina privata «Revisione comandi e grafica». Proposte consigliate approvate dall'utente («Fai quello che pensi sia meglio»). Decisioni prese dal programmatore: Ribilancia e Sostituisci nel menu «Altro» al telefono; i Parametri si riducono da soli dopo il sorteggio solo dove i gruppi non stanno interi (portatile), e si riaprono con un clic; i comandi del file escono dalle Impostazioni; nero riservato a «Pubblica», oro scuro per il testo; numerazione v0.99.x, la v1.0 si decide dopo il lotto 26.

- **v0.99 (fatta)**, telefono (C15, C16, I02, I07): barra del Sorteggio in verticale con Sorteggia e Pubblica a etichetta intera, Ribilancia nel menu «Altro», nota della lavagna in «Come funziona il sorteggio»; in orizzontale navigazione a sinistra e comandi in colonna a destra, ferma; bersagli da 44 px nell'intestazione, 2,2 rem per stella e lucchetto al tocco.
- **v0.99.1 (fatta)**, portatile e comandi (I04, C16, N04, N06, I06, v0.75): Parametri richiudibili in una striscia dopo il sorteggio tra 1001 e 1599 px, gruppi interi in tre colonne con lo scorrimento della pagina; azioni sul file solo nel menu Salva ▾ (in «File e salvataggi» restano nome, stato e un rimando); «Mostra» del Calendario non più nero; statistiche del sorteggio solo in Gruppo unico e Distribuzione; filtro «Delle serie» nelle Bozze; selettori a segmenti per righe dell'elenco, scheda e barra laterale; vantaggi e limiti di Abbinamenti e Presenti attesi dietro «Dettagli».
- **v0.99.2**, sistema grafico (C07 contrasto AA, C10, I04, I07): oro scuro `#7d5f12` per il testo dorato (festività, avvisi gialli della Dashboard), tasti F1–F8 in `--mut` a 11 px, punti della programmazione della Dashboard da 24 px, maniglie «Trascina» e ridimensionamento delle colonne con ruolo di pulsante; confronto degli stili su tutti i temi (le differenze attese elencate).

## Specifica: «Predefiniti» delle opzioni del sorteggio (v0.98.1, fatta)

Un pulsante «Predefiniti» nel riquadro «Parametri» del Sorteggio riporta le opzioni di creazione del gruppo unico (Eucaristia) e della distribuzione (Parola), tutte e due insieme, ai valori del primo avvio del programma: composizione, vincoli, abbinamenti (Eucaristia Spento, Parola Normale), eventi considerati, presenti attesi accesi, turni Automatico, fratelli per gruppo e modo della Parola come nel modello. Non tocca i gruppi già estratti; l'indice di casualità si ricalcola. Nessuna conferma; un messaggio breve. Valori presi dal modello HTML, non scritti due volte. Test in `scambi.js`.

## Specifica: descrizioni al passaggio (v0.53, fatta)

Modello: VALICO, `src/js/37-appearance.js` (riquadro `#tip`, attributo `data-tip`, comparsa dopo 0,6 s, scorciatoia in `kbd`, interruttore nelle preferenze).

- **Dove**: ovunque nel programma, non solo nell'elenco: pulsanti e comandi dei menu, etichette dei campi, icone (casa, auto, ruoli, frequenza), intestazioni di colonna, oggetti della lavagna dei sorteggi, eventi del calendario, voci della mappa. La descrizione dice che cosa fa il comando o che cosa significa l'oggetto, con la scorciatoia se esiste.
- **Come**: un solo gestore globale. Gli attributi `title` esistenti (circa 85, nel modello e nei moduli JS) diventano `data-tip`, oppure sono convertiti al passaggio, così il browser non mostra anche la propria descrizione sopra quella del programma. Gli elementi senza descrizione si completano uno per uno; l'elenco di quelli completati va nel test.
- **Tempi**: compare dopo 0,6 s di sosta del mouse, sparisce allo spostamento, al clic, allo scorrimento e con Esc. Passando subito a un elemento vicino, la nuova descrizione compare senza attendere di nuovo (come i menu dei sistemi operativi).
- **Miglioramenti rispetto a VALICO** (verificati nel suo codice): VALICO la mostra solo sotto l'elemento e, se manca spazio, la sovrappone. Qui la si mostra sopra quando sotto non c'è posto. VALICO la mostra solo al passaggio del mouse; qui anche quando l'elemento riceve il fuoco da tastiera (stessa attesa) e, su telefono, con la pressione prolungata (0,6 s) senza attivare il comando.
- **Impostazione**: interruttore «Descrizioni al passaggio» nel pannello Impostazioni, attivo di default, salvato sul dispositivo.
- **Aspetto**: regole CSS nuove in un file di componente (`10-finestre.css` o `11-varie.css`), leggibili in tutti e 6 i temi.
- Test `tests/descrizioni.js`: comparsa dopo 0,6 s e non prima, scomparsa al clic e con Esc, nessun `title` nativo residuo sugli elementi convertiti, posizione sopra quando sotto non c'è spazio, interruttore che le disattiva.

## Specifica: avvisi e note in basso (v0.54, fatta)

Problema: avvisi e note compaiono tra i comandi e i dati e spezzano la continuità tra pulsanti e tabella. Esempio: sotto i 1000 px, con «Modifica» attiva, la nota `#f-modnote` si inserisce tra la barra dell'elenco e la tabella. Sopra i 1000 px esiste già la barra in basso `#infobar` (`src/js/27-aggiunte-v015-v019.js`, `aggInfo`), che mostra la stessa informazione senza disturbare: è il modello da estendere.

- **Una sola barra di stato in basso** sopra i 760 px (PC e tablet). Contiene, per pagina: conteggi (righe, persone attive, fuori filtro), stato (Modifica attiva, sorteggio, calendario), avvisi.
- **Telefono (fino a 760 px): icona flottante al posto della barra.** Gli avvisi non occupano righe dello schermo. Una piccola icona rotonda flottante, in basso a destra sopra la barra delle schede, compare solo quando c'è almeno un avviso. Deve essere chiaramente estranea ai comandi del programma: forma, ombra e posizione diverse da quelle dei pulsanti. Riporta il numero degli avvisi, con colore per gravità (informazione neutra, avviso arancione, errore rosso). Un tocco apre un piccolo riquadro con gli avvisi e i loro pulsanti («Chiudi la demo», «Riconnetti»); un tocco fuori lo chiude. All'arrivo di un nuovo avviso l'icona pulsa una volta (nessuna animazione con «riduci movimento» attivo). In fondo agli elenchi resta un margine, perché l'icona non copra l'ultima riga. I conteggi dell'elenco restano dove sono oggi.
- **Da spostare nella barra** (inventario attuale):
  - `#f-modnote` (Modifica attiva, sotto i 1000 px): diventa una voce della barra, come già sopra i 1000 px.
  - `#demo-strip` in alto («Dati dimostrativi: non vengono salvati», con «Chiudi la demo»): su PC è un doppione del riquadro «DEMO» in fondo alla barra laterale. Va nella barra di stato con il suo pulsante e il riquadro laterale resta.
  - `#banner` in alto (connessione persa, «Riconnetti»): va nella barra di stato, con colore di avviso e pulsante. Resta finché il problema c'è, perché un errore di salvataggio non deve passare inosservato.
  - Nota fissa della lavagna dei sorteggi («Trascina i nomi…», `src/template.html`) e nota del calendario `#c-nota`: il testo lungo diventa la descrizione (v0.53) di un'icona «i» nella barra di stato, e la riga sopra i dati sparisce.
  - Didascalie fisse nella scheda (es. «Tocca un'icona per attivare o disattivare.»): diventano descrizioni dei controlli a cui si riferiscono.
- **Messaggi temporanei** (`toast`, oggi al centro in basso, sopra i contenuti): su PC e tablet compaiono appena sopra la barra di stato; su telefono in una riga compatta accanto all'icona flottante, senza coprire la barra delle schede. Più messaggi ravvicinati si impilano invece di sostituirsi. Gli errori restano finché non si chiudono; le conferme spariscono da sole come oggi.
- **Restano dove sono**: le note dentro le finestre di dialogo, che fanno parte della domanda posta, e i riquadri che chiedono una decisione.
- Nessuna informazione si perde: ogni testo tolto da una pagina resta nella barra o in una descrizione. Il test ne elenca la nuova collocazione.
- Aspetto: il CSS cambia di proposito. `confronta-stili` serve solo a verificare che le altre pagine non cambino: le differenze attese sono limitate alla barra, alle fasce rimosse e ai messaggi.
- Test `tests/avvisi.js`: a 390, 800 e 1280 px nessuna nota tra la barra dell'elenco e la tabella con «Modifica» attiva; a 390 px icona flottante presente solo con avvisi, riquadro che si apre e si chiude, «Riconnetti» raggiungibile; a 1280 px avviso di connessione persa nella barra con il pulsante; messaggi impilati; demo chiudibile.

## Specifica: revisione dell'inserimento e del lessico (v0.65, fatta)

Decisioni dell'utente. Non si toccano né gli eventi già pubblicati su Google Calendar né il foglio Excel «Persone» (eventuali conversioni in seguito).

- **Maschera a passi**: «+» chiede «Famiglia» o «Singolo». Singolo: i dati di un solo fratello. Famiglia: prima i dati comuni (cognome, indirizzo, casa, auto), poi il marito, poi la moglie, poi i figli uno alla volta («Aggiungi un altro figlio» finché serve). Alla fine «Salva» o «Salva e aggiungi un altro»; dopo il salvataggio la maschera torna alla scelta «Famiglia o Singolo». Resta annullabile (Ctrl+Z), con il contatore della serie e la conferma all'uscita con dati scritti.
- **Colonna degli inseriti** (aggiunta): accanto alla maschera, l'elenco dei nominativi inseriti nella sessione, per vedere chi è già dentro senza controlli.
- **Doppioni**: nessun blocco né conferma nella maschera. Al termine della serie parte il controllo della v0.63 sui nuovi inseriti e propone l'unione. Nessun intervento sul telefono condiviso tra coniugi (già escluso).
- **Lessico**: «persona/persone» diventa «fratello/fratelli» in tutti i testi visibili (pulsanti, chip, avvisi, finestre, glossario, descrizioni). «Sorella» solo dove la persona è una sola e il sesso è noto; plurale «fratelli» (misto o ignoto), «sorelle» solo se tutte donne. Prima del codice: elenco delle occorrenze, rivisto una per una. Test: nessuna occorrenza di «persona/persone/membro/membri» nei testi visibili, con elenco esplicito delle eccezioni.
- **Calendario**: i testi che il programma scrive da ora negli eventi usano fratello/fratelli/sorelle, mai membro/membri. Eventi già pubblicati non riscritti. Nomi interni invariati.
- **Esportazione PDF dell'elenco**: scelta delle colonne da includere (tutte disponibili, selezionabili; ad esempio «Frequenza» si può togliere). La scelta si ricorda sul dispositivo.

## Specifica: marcatura alla pubblicazione e storico (v0.66, fatta)

Decisioni dell'utente (dicembre 2026). Nessuno usa ancora il programma: foglio Excel «Persone» e testi degli eventi già pubblicati si possono convertire liberamente se serve.

- **Marcatura solo alla pubblicazione**: il sorteggio non scrive nulla nel ciclo (lo legge soltanto, «Ciclo / Libero»). Spariscono l'impostazione a tre stati («Registra sempre / Chiedi ogni volta / Non registrare»), il pulsante «Registra nel ciclo» della lavagna, la marcatura da «Copia testo» e ogni tasto manuale: pubblicazione e marcatura vanno sempre insieme.
- **Maschera di pubblicazione**: interruttore «Marca i fratelli alla pubblicazione», attivo di default (solo per il sorteggio unico: la distribuzione non marca). Premendo «Pubblica»: (1) se attivo, avviso di marcatura (quali e quanti fratelli, che non rientreranno nei prossimi sorteggi unici finché il ciclo non si conclude; se qualcuno risulta già marcato, l'elenco); (2) conferma della pubblicazione su Google Calendar, con la nota «I fratelli non verranno marcati» se l'interruttore è spento. Annullando in uno dei due passaggi non accade nulla; confermando entrambi, pubblicazione e marcatura avvengono insieme. Lo stesso per l'aggiornamento di un evento già pubblicato.
- **Eliminazione di un evento marcato**: domanda «eliminare anche la marcatura?», di default sì. L'annullamento è pulito solo se le marcature tolte sono le ultime registrate nello storico e il ciclo non è stato cambiato dopo; altrimenti avviso e il ciclo non si tocca (si corregge a mano nell'elenco).
- **Storico delle pubblicazioni**: lista propria nel file dati (`storico`, schema versione 4), una voce per evento con identificatore (`ev:` + id dell'evento), tipo, inizio, titolo, composizione, stato (pubblicato, eliminato), marcatura (sì, no, ignota) con lo stato del ciclo prima e dopo. Identificativi tradotti con `unAlias` alla lettura. Fusione a tre vie per voce.
- **Recupero dal calendario**: a ogni lettura del calendario gli eventi Tesseract con la composizione riconosciuta e assenti dallo storico vi entrano come «recuperati», con marcatura ignota (non annullabile); una voce nel registro.
- **Lo storico alimenta** Abbinamenti, pesi degli abbinamenti nel sorteggio e contatore delle preparazioni; storico per fratello nella scheda, storico generale in una finestra.
- Animazione della marcatura: tagliata.
- Test: prima del codice un file versione 3 in `compatibilita.js`; poi `tests/storico.js`, `sincronizzazione.js`.

## Specifica: serie (v0.67, fatta)

Decisioni dell'utente (dicembre 2026). Terminologia: «sorteggio unico» e «distribuzione», più i nomi degli incontri impostati dalla comunità; mai «Eucaristia» o «celebrazione» fissi nei testi.

- **Terzo tipo nella pagina Sorteggio**: «Singolo», «Distribuzione», «Serie». Il campo «Sorteggi in serie» delle due schede e la vecchia serie spariscono.
- **Righe numerate** 1, 2, 3…: tipo (sorteggio unico o distribuzione, alternati di default) e data (dal giorno impostato per ciascun tipo, modificabile). Si parte da 2, fino a 20, con «+», «−» e numero scritto. L'ordine segue le date: cambiando una data le righe si riordinano, con avviso.
- **Un passo alla volta**: sorteggio, modifica a mano come nei sorteggi normali (scambio e trascinamento tra gruppi nella distribuzione, sostituzione con i disponibili nel sorteggio unico), «Conferma e prosegui», «Indietro». I parametri sono quelli delle due schede.
- **Marcatura provvisoria** invisibile: ricalcolata su tutta la serie, in ordine di data, a ogni modifica; esclude dai sorteggi unici successivi chi è già uscito. Le marcature vere solo alla pubblicazione.
- **Modifica di un passo confermato (opzione B)**: i successivi restano; un fratello che preparerebbe due volte nello stesso ciclo è evidenziato (numero del sorteggio, nome, data), sulla lavagna e nell'avviso di pubblicazione. Mai bloccare.
- **Fine ciclo**: avviso esplicito in ogni sorteggio unico, anche fuori dalla serie, con chi chiude il ciclo e chi apre il nuovo. Nella serie, alla fine del ciclo si chiede di confermare che i sorteggi fino a lì non si modificano più: dopo la conferma, tornare indietro oltre quel punto ricalcola e rifà i sorteggi successivi (opzione A). La conferma non scrive marcature.
- **Pubblicazione unica** di tutta la serie, con la maschera della v0.66.
- Telefono: verificare trascinamento e sostituzione nella lavagna (segnalato non funzionante).
- Test `tests/serie.js`.

## Specifica: frequenza media, targhette e sigle (v0.67.1, fatta)

Decisioni dell'utente (dicembre 2026).

- **Riquadro della frequenza media** su ogni gruppo estratto (gruppo unico, ogni gruppo della distribuzione, ogni sorteggio della serie), sempre visibile, senza opzioni: «▼ 1,9 · su 2,4». Non su «Disponibili» né su «Esclusi dal sorteggio». Livelli: Assiduo 4, Regolare 3, Saltuario 2, Occasionale 1; media per persona (la coppia conta due).
- **Colore relativo alla comunità**: comunità = fratelli sorteggiabili sulla lavagna (in un gruppo oppure disponibili senza motivo di esclusione). Lo scarto si rapporta alla dimensione del gruppo (errore standard della media di un gruppo estratto a caso, con correzione per popolazione finita): rosso se il gruppo è tra il 15% più deboli che un'estrazione casuale produrrebbe (z < −1,04), verde tra il 15% più forti, giallo altrimenti. Triangolo ▲/▼ oltre al colore. Descrizione al passaggio con media del gruppo e della comunità.
- Distribuzione: nel riepilogo «Frequenza media: da X a Y». Sostituisce il vecchio «Frequenza» visibile solo con «Bilancia le frequenze».
- **Targhette per persona**: singolo su una riga, coppia su due righe (una per coniuge); per ciascuno sigla del nome, simbolo del sesso (♂ blu, ♀ rosa; nessun simbolo se non indicato), ruoli propri, stanghette del livello. Nome completo nella descrizione al passaggio e in cima al menu.
- **Sigle**: solo il nome se nessun altro fratello attivo ha lo stesso nome; altrimenti nome e le lettere del cognome che servono, puntate («Paola C.», «Paola Co.»); cognome intero se coincide con l'inizio di un altro; omonimi completi: anno di nascita, altrimenti numero progressivo. Nomi composti interi. Calcolate sui fratelli attivi, ricalcolate a ogni modifica dell'elenco, non nel file dati.
- Sigle anche in «Copia testo»; i testi pubblicati nel calendario restano con i nomi completi (lo storico si ricostruisce dagli identificativi, non dai nomi).
- Test `tests/frequenza.js`.

## Specifica: serie in due fasi (v0.67.2, fatta)

Decisioni dell'utente (dicembre 2026).

- **Programmazione** (scheda Serie): righe numerate con tipo e data; in fondo «+ Aggiungi un sorteggio», «− Togli l'ultimo» e il numero scritto; «Ricomincia» (2 sorteggi, date stimate; conferma solo se c'è qualcosa di estratto). Su PC il calendario occupa lo spazio della lavagna; sul telefono sta sotto le righe. Poi «Avvia la serie».
- **Calendario interattivo**: mesi dal primo all'ultimo sorteggio, almeno due; giorni colorati per tipo con il numero del sorteggio, eventi già nel calendario in grigio, sorteggio selezionato evidenziato. Tocco su un giorno libero: aggiunge un sorteggio con il tipo dell'incontro di quel giorno della settimana (altrimenti chiede il tipo); tocco su un giorno occupato: seleziona la riga; con una riga selezionata, tocco su un altro giorno: sposta quel sorteggio. Nessun trascinamento.
- **Esecuzione** nella stessa scheda, al posto della programmazione: barra compatta dei sorteggi (numero, tipo, data, stato), intestazione del sorteggio aperto con tipo e data modificabili, un solo gruppo di comandi sopra la lavagna: «Sorteggia» → «Conferma e prosegui» → all'ultimo «Pubblica la serie»; «Torna alla programmazione». Nessuna finestra sovrapposta.
- **Modifiche dopo l'estrazione (opzione A)**: cambio di data senza cambio d'ordine, il sorteggio resta; cambio di tipo, conferma e il sorteggio va rifatto; cambio d'ordine, rinumerazione con messaggio, i sorteggi restano, conflitti evidenziati, blocco di fine ciclo tolto.
- Tolti «Conferma l'ultimo» e il doppio «Conferma e prosegui».
- Test in `tests/serie.js`.

## Specifica: colori e simboli degli eventi, compleanni nel calendario (v0.67.6 e v0.67.7, fatta)

Decisioni dell'utente (dicembre 2026). Un solo calendario della comunità, condiviso con tutti i fratelli, per eventi e compleanni. I compleanni di Google Contatti si spengono a mano in Google Calendar per evitare doppioni; Contatti resta solo come riserva, senza collegamento con Tesseract.

**v0.67.6: colori, simboli, Impostazioni, compleanni nell'app (fatta)**
- **Colore e simbolo per tipo**: Gruppo unico, Distribuzione, Compleanni dei fratelli, Compleanni dei figli, Eventi creati a mano. Colori tra gli 11 di Google (`colorId`), scritti su ogni evento pubblicato da Tesseract, così l'aspetto non dipende dal colore del calendario. Valori predefiniti provvisori (si rivedono in una revisione minore): Pomodoro e Gruppo, Mirtillo e Pacco, Banana e Torta, Mandarino e Palloncino, Grafite e Calendario.
- **Simboli**: un carattere Unicode all'inizio del titolo. Set di 28 simboli in cinque gruppi (Parola, preghiera e liturgia; Riunioni e comunità; Evangelizzazione e missione; Festa; Servizio e organizzazione), più «Nessun simbolo» e un campo libero di al massimo due caratteri. Il simbolo non serve a riconoscere gli eventi: Tesseract lo memorizza nelle proprietà nascoste dell'evento e lo toglie dal titolo alla lettura.
- **Salvataggio**: nel file dati (`impost.calStile`), solo le differenze dai predefiniti (`null` = predefinito); fusione a tre vie per voce con `mergeVal`.
- **Eventi creati a mano** (nell'app): selettore di colore e simbolo nel modulo dell'evento, con «Predefinito del tipo» preselezionato. Gli eventi creati direttamente in Google non si toccano, salvo che si modifichino dall'app.
- **«Applica ai già pubblicati…»**: rilegge gli eventi di Tesseract dall'inizio dell'anno in corso, mostra quanti cambiano per tipo e, dopo la conferma, riscrive solo colore e titolo di quelli che seguono il predefinito del tipo.
- **Impostazioni** divise in tre riquadri: «Calendario della comunità» (vale per tutti, nel file dati: colori e simboli, formato del testo); «Calendario: cosa mostrare» (questo dispositivo: festività, compleanni dei fratelli e dei figli); «Esportazione e importazione» (il resto del vecchio riquadro).
- **Compleanni nell'app**: nella scheda Calendario e nel calendario della serie, calcolati sul dispositivo da Elenco e figli, con colore e simbolo del tipo; preferenza del dispositivo, fratelli attivi per impostazione predefinita, figli no.
- Finestra Compleanni: «persone» diventa «fratelli».

**v0.67.7: compleanni nel calendario della comunità (fatta)**
- **Eventi annuali, non ricorrenti**, per l'anno in corso e il successivo: a gennaio si aggiorna l'anno nuovo e si crea il seguente. Tutto il giorno, nessun promemoria. Identificativo fisso ricavato dal fratello (o dal figlio) e dall'anno: nessun doppione anche con due dispositivi. Un evento cancellato con lo stesso identificativo si ripristina invece di crearne uno nuovo.
- **Testo** (senza formattazione): titolo «[simbolo] Compleanno Paola R.» (cognome intero se l'abbreviazione coincide con quella di un altro); descrizione «Paola Rossi (45 anni)» e, per i figli, «Anna Rossi di Nicolò e Paola (10 anni)»; in coda «Evento gestito da Tesseract: le modifiche fatte qui vengono sovrascritte al prossimo aggiornamento.» Età omessa se l'opzione è spenta o manca l'anno di nascita. Nato il 29 febbraio: il 28 negli anni non bisestili.
- **Chi**: fratelli attivi (frequenza da Occasionale ad Assiduo) con data di nascita; figli delle famiglie attive se l'opzione è attiva, un solo evento per figlio anche con due genitori nell'elenco. Chi «Ha lasciato» o è «Salito al Padre»: si tolgono solo i compleanni futuri.
- **Impostazioni** nel riquadro «Calendario della comunità», nel file dati (`impost.comp`): «Pubblica i compleanni» (spento), «Mostra l'età» (acceso), «Includi i figli» (spento, con avvertenza sui dati dei minori visibili a tutti), stato e «Verifica e aggiorna…», «Togli tutti i compleanni dal calendario…». All'attivazione si ricorda di spegnere i compleanni di Contatti in Google Calendar.
- **Verifica a ogni accesso con Google**, in sola lettura; si scrive solo dopo l'anteprima (Da creare, Da modificare, Da togliere, Invariati) e la conferma. A gennaio l'anteprima si apre da sola, al più una volta al giorno; negli altri mesi compare una voce in «Da fare».
- **Recupero dal CSV di Google Contatti**, una tantum: il file resta sul dispositivo; abbinamento per somiglianza dei nomi; si riempiono solo le date mancanti; le date diverse si mostrano per la scelta; anteprima e conferma.
- I compleanni non contano come gruppi, non entrano nello storico né nelle esportazioni .ics e .json; nell'app si aprono in sola lettura.
- Finestra Compleanni: in fondo lo stato del calendario e «Verifica e aggiorna…», poi «N fratelli senza data · Recupera da Google Contatti (CSV)…».
- Test in `tests/colori.js` e `tests/compleanni.js` (Google Calendar simulato), `compatibilita.js`, `sincronizzazione.js`.
- **v0.67.8 (fatta)**, richiesta dell'utente: «Togli tutti i compleanni…» cancella tutti gli anni dal 2026 (`COMP_ANNO0`), non solo dall'anno in corso; promemoria nella conferma e nel messaggio finale per riattivare a mano i compleanni di Google Contatti (non riattivabili dal programma); comando anche nella finestra Compleanni.
- Scelte fatte senza chiedere (non cambiano la specifica): simbolo «Persone» chiamato «Gruppo» (il lessico del programma esclude «persone»); i compleanni già trascorsi dell'anno in corso si creano anch'essi, per avere l'anno completo; gli eventi non sono «occupato» nel calendario; il recupero dal CSV riguarda solo i fratelli, non i figli; nel riepilogo i compleanni di troppo per la stessa persona e lo stesso anno si tolgono come doppioni.

## Specifica: festività (v0.67.5, fatta)

Richiesta dell'utente (dicembre 2026): festività nazionali italiane e cristiane, in italiano, a scelta, nel calendario e in quello della serie. Scelta: calcolate sul dispositivo invece che scaricate (nessun servizio esterno, funzionano senza Google e con i dati dimostrativi); cristiane secondo il calendario liturgico cattolico in Italia; preferenza del dispositivo (`LS` `festivita`), non nel file dati. Modulo `39-festivita.js`, test in `tests/festivita.js`. Non incluse: santo patrono locale, festività di altre confessioni (Pasqua ortodossa).

## Specifica: programmazione della serie (v0.67.4, fatta)

Richieste dell'utente (dicembre 2026), eseguite subito: righe predefinite senza data; calendario visibile dalla prima data impostata; tutte le righe (da 2 a 20) trascinabili per cambiare l'ordine; nel calendario gli eventi già in programma, leggibili per intero nella descrizione al passaggio (circa 0,6 s); pulsante che ordina i sorteggi per data, dal più vicino al più lontano.

Scelte fatte senza chiedere (non cambiano la specifica): una riga trascinata porta con sé tipo, data e sorteggio; nella programmazione la data non riordina più le righe (le righe fuori ordine sono segnalate), nell'esecuzione sì; un tocco su un giorno libero dà la data alla prima riga senza data (preferita quella del tipo del giorno, altrimenti la prima, il cui tipo si adegua), altrimenti aggiunge un sorteggio al suo posto per data; «Avvia la serie» chiede tutte le date e propone «Ordina e avvia» se l'ordine non è cronologico; con Google si caricano gli eventi dei mesi mostrati. Test in `tests/serie.js` e `tests/compatibilita.js`.

## Specifica: serie salvata nel file dati (v0.67.3, fatta)

Decisioni dell'utente (dicembre 2026): la serie in corso si salva nel file dati principale (non in un file dedicato), così con Drive la si sospende in ufficio e la si riprende a casa.

- Campo facoltativo `serie` nel file (schema 4 invariato; i file precedenti si aprono con serie vuota): `{t, fase, i, blocco, b:[{tipo, data, board, lock, conf}]}`. Senza cronologia di annulla/ripeti né selezione. Una serie interamente pubblicata, o mai modificata (anche dopo «Ricomincia»), non si salva (campo null).
- Ripresa automatica entrando in «Serie», con messaggio e ora dell'ultima modifica nella programmazione; nessun pulsante «Riprendi» separato.
- Fusione tra utenti: blocco unico; vale la parte che l'ha modificata; se entrambe, la più recente (`t`), con messaggio; una serie pubblicata (null) prevale. Rinumerazione per collisione e alias dei fratelli uniti applicati anche alla serie.
- Elenco cambiato (fratello tolto o unito): la serie resta; il fratello si toglie dai sorteggi, con messaggio se era in un gruppo estratto.
- Test in `compatibilita.js`, `sincronizzazione.js`, `serie.js`.
- Cronologia di annulla e ripeti nel file: non inclusa (domanda dell'utente aperta: possibile con un limite di voci per sorteggio).

## Specifica: «Almeno un ruolo» nel sorteggio (v0.68.1, fatta)

Richiesta dell'utente (dicembre 2026, sessione 5). Oggi l'opzione «Almeno un cantore per gruppo» (`#s-cant`, `#m-cant`, parametro `cant` in `parSab`/`parMar`, `info(u).cant` con `eCant`) vale solo per i cantori.

- **Deciso**: l'opzione diventa «Almeno un ruolo per gruppo», spenta per impostazione predefinita. Accesa, mostra i ruoli selezionabili, **tutti spenti**: **responsabili** (Responsabile, Vice responsabile, Corresponsabile), **cantori** (Cantore e Capo-cantore), **lettori** (Lettore e Capo-lettore), **ostiari**, **didascali**. Esclusi: catechisti, presbiteri, carisma. Vale per Gruppo unico, Distribuzione (ogni gruppo) e i passi della Serie. Si usa raramente: comportamento come oggi per i cantori quando i fratelli con il ruolo sono meno dei gruppi. Il vincolo «responsabili» è distinto dal referente del gruppo (opzioni «Idoneo come referente», «Referente in coppia»).
- **Formato dei dati** (verificato nella v0.68.1: l'ipotesi non era esatta): `cant` non è salvato né nei sorteggi (`board.par` contiene solo `dim`/`tol`/`rsp` o `G`) né nei passi della serie, che usano i Parametri del momento; le opzioni dei vincoli non sono salvate neppure sul dispositivo. Nessuna conversione necessaria; `compatibilita.js` e `sincronizzazione.js` invariati. Testo originale: Conversione esplicita: `cant:true` → ruoli scelti `['cant']`; nuovo campo con valore predefinito (nessun ruolo); `compatibilita.js` e, se la serie si fonde per campo, `sincronizzazione.js`.
- **Decisioni del briefing (sessione 6)**:
  1. Più ruoli accesi: servono **tutti**, ogni ruolo è un vincolo a sé, nell'ordine dopo referente, casa e macchina.
  2. Coppie: basta che **uno dei due** coniugi abbia il ruolo (come oggi `info(u).cant`).
  3. Famiglie di ruoli, ciascuna un vincolo selezionabile: **responsabili** = Responsabile + Vice + Corresponsabile; **cantori** = Cantore + Capo-cantore; **lettori** = Lettore + Capo-lettore; ostiari; didascali. Il Capo-lettore si aggiunge come ruolo vero nella v0.68.3; la v0.68.1 predispone già la famiglia «lettori» perché lo comprenda.
  4. Riga sotto l'opzione: una voce per ruolo acceso («Cantori 4 (2) · Ostiari 3»), in colore d'avviso se in Distribuzione i fratelli con il ruolo sono meno dei gruppi.
  5. Accendendo l'opzione **nessun ruolo è selezionato**; senza ruoli l'opzione non ha effetto. Conversione dei file: `cant:true` → `['cant']`, altrimenti nessun ruolo.
- **Rischio noto**: con più ruoli accesi in Distribuzione gli ultimi vincoli in ordine di priorità sono violati più spesso (avviso sulla lavagna, non errore).

## Specifica: chi manca alla chiusura del ciclo (v0.68.2, fatta)

Richiesta dell'utente (dicembre 2026, sessione 5): nel Gruppo unico e nella Serie (i sorteggi che gestiscono il ciclo di preparazione) un pulsante apre una finestra con tutti quelli che mancano alla chiusura del ciclo. Diversa da `apriCiclo` (`16-sorteggio-verifica.js`), che elenca le coppie con dati discordanti.

- **Deciso**: la finestra dà tutte le informazioni utili: quanti bigliettini mancano (famiglie o singoli, cioè le unità del sorteggio), quante persone, percentuale di completamento del ciclo, elenco delle unità con i nomi.
- **Decisioni del briefing (sessione 6)**:
  1. Sezione separata «Non sorteggiabili» con il motivo («Sempre escluso», non disponibile, carisma), chiusa per impostazione predefinita, esclusa dalla percentuale.
  2. Serie: stato attuale più targhetta «previsto il gg/mm» su chi è già in un passo successivo; in testa «mancano N, di cui M già previsti nella serie»; descrizione al passaggio: è una previsione.
  3. Pulsante sia accanto a «Ciclo / Libero» nei Parametri sia sul numero «Ancora da preparare N»; al telefono nel menu «Altro».
  4. Per ogni voce data dell'ultima preparazione (`pubblicazioni()`), ordine dal più lontano, «mai» in cima; comando «Copia l'elenco».
  5. Base di calcolo identica al contatore «Ancora da preparare» (`idCiclo`); test nuovo `tests/ciclo.js`.

## Specifica: Capo-lettore (v0.68.3, fatta)

Decisione dell'utente (sessione 6): il Capo-lettore esiste nella comunità ed è un ruolo vero, nella famiglia «lettori». Nuova voce in `RUOLI` (sigla, colore della targhetta), CSV ed Excel, modulo (`MODULO_VER` aumentato), PDF, legenda e filtro della mappa (la famiglia «lettori» comprende il Capo-lettore come `cant` comprende `capoc`). Nel file dati nuovo campo di `p.ruoli`, predefinito falso: `compatibilita.js`. Sigle decise (sessione 6): Capo-lettore **C-let**, Capo-cantore **C-cant** (oggi «Capo»); invariate Lett, Cant, Resp, Vice, Corr (il prefisso «C-» vale «capo», quindi non si usa per i responsabili per non confonderlo con «co-»). Colore del Capo-lettore: quello del Lettore, più intenso, come Cantore/Capo-cantore. Attenzione all'importazione CSV: `RUOLI_RE` in `11-registro-csv.js` riconosce oggi `/^capo/` come Capo-cantore, quindi «Capo-lettore» e «C-let» vanno riconosciuti prima; le sigle vecchie («Capo») restano riconosciute. Lotto successivo al 13, insieme alla v0.68.4.

## Specifica: nomi degli incontri al posto di sabato e martedì (v0.68.4, fatta)

Osservazione dell'utente (sessione 6): sabato e martedì sono un uso della comunità; altre comunità hanno giorni diversi. I due incontri sono **Eucaristia** (oggi «sab») e **Parola** (oggi «mar»); «Celebrazione» è generico e non si usa (si celebrano sia l'Eucaristia sia la Parola).
- Esiste già: `S.impost.inc` (`INC0`/`normInc` in `03-stato.js`, `incT`/`aggInc` in `25-aspetto.js`) con nome e giorno configurabili nelle Impostazioni; i testi con `data-inc` e le etichette `dispS`/`dispM` li seguono. Nomi predefiniti invariati: «Eucaristia», «Parola».
- Da fare: revisione dei testi visibili ancora scritti con «sabato»/«martedì» (modello prima della sostituzione, avvisi, descrizioni, storico, README), sostituiti con `incNome('sab')`/`incNome('mar')` o con il giorno scelto.
- **Non** si rinominano gli identificatori interni (`sab`/`mar`, `parSab`/`parMar`, `#s-*`/`#m-*`, tipi di evento `sabato`/`martedi`, campi `dispS`/`dispM`): sono nel file dati, nelle proprietà nascoste degli eventi già pubblicati su Google Calendar e nella fusione. Commento in `03-stato.js` che ne spiega il significato.

## Specifica: regole grafiche comuni (v0.68, fatta) e revisione grafica completa (v0.70)

Decisione dell'utente (dicembre 2026): la revisione si divide. Prima del cruscotto (v0.68) solo le regole comuni (misure dei pulsanti, spaziature, riquadri, posizione del comando principale) con una bozza da approvare e la correzione dei casi più evidenti; dopo il cruscotto (v0.70) la revisione completa qui sotto, cruscotto compreso.


Dopo «Serie e mese» (v0.67), che cambia la pagina dei Sorteggi: rivederla prima vorrebbe dire rifarla.

**v0.68 (fatta)**, variante A («compatta») scelta dall'utente su una pagina di confronto con inventario e due bozze; l'utente ha lasciato al programmatore le scelte di dettaglio:
- Misure (`:root`, `01-base.css`): pulsanti 28/32/36 px (`.btn.sm`, `.btn`, `.btn.lg`), testo 13 px, spaziature 4/8/12/16/24 px, bersaglio al telefono 44 px. Segmenti alti come un pulsante.
- Sorteggio: comandi su una riga a tutta larghezza sopra la griglia (non più nella colonna di destra), «Sorteggia» a sinistra, gruppi separati da una linea; descrizione del tipo accanto al selettore (`#srt-desc`, `srtDesc`). Telefono: barra in fondo (sticky, classe `psrt` su `#content`), menu «Altro» con Sostituisci, Copia testo, Inserisci nel calendario, informazioni.
- Calendario: una riga, «Nuovo evento» a sinistra. Finestra dell'evento: Elimina, Annulla, principale.
- **Non fatto, rinviato alla v0.70** (revisione completa): menu «Altro» nelle Impostazioni e nella barra del Calendario al telefono (restano righe di comandi che vanno a capo), riga riassuntiva dei Parametri chiusi («3 attivi»), stile comune di tutti i riquadri (margine interno 16 px: oggi variano ancora), segmenti degli altri tipi di sorteggio, colori predefiniti (Pomodoro del Gruppo unico vicino al rosso dell'app).
- `confronta-stili`: non può dare «0 differenze» perché `.btn` e `.seg` cambiano ovunque di proposito; le differenze attese sono solo su altezze, spaziature interne, raggi e corpo del testo dei comandi.

- **Sorteggi** (osservato nelle schermate della v0.54): a 1280 px i comandi della lavagna vanno su tre righe («Sorteggia», «i», annulla, ripeti, «Sostituisci» / «Registra nel ciclo», «Copia testo» / «Inserisci nel calendario»); su telefono il pulsante di registrazione resta isolato a destra e «Copia» va a capo da solo. Obiettivo: una riga per i comandi principali, raggruppati per funzione (sorteggio, modifica, uscita verso calendario e testo), con le etichette lunghe ridotte a icona più descrizione dove manca spazio.
- **Tutte le pagine**: stessa altezza e spaziatura delle barre dei comandi, stesso ordine (azione principale a sinistra, annulla e ripeti nella stessa posizione), pulsanti segmentati della stessa misura, allineamento dei titoli dei riquadri.
- **Metodo**: schermate prima e dopo a 390, 800, 1280 e 1920 px nei 6 temi; si cambia di proposito solo l'aspetto dei comandi, nessuna funzione. `confronta-stili` sulle pagine non toccate (atteso «0 differenze»).
- Prima del codice: alcune bozze a confronto da scegliere, come per l'icona.
- **Motivo della barra d'intestazione** (richiesta della sessione 5, non urgente): non una texture ma un motivo che richiami un tessuto reale ed elegante. Tema Scriptorium (scuro): motivo floreale. Temi chiari rosso, verde e blu (pergamena): motivo regale. Da proporre in bozze a confronto, come il resto della v0.70.
- Da fare nella v0.70 perché rinviato dalla v0.68: menu «Altro» nelle Impostazioni e nella barra del Calendario al telefono, riga riassuntiva dei Parametri chiusi, stesso margine interno per tutti i riquadri, colori predefiniti degli eventi (Pomodoro vicino al rosso dell'app).

## Specifica: avvisi e notifiche (v0.57, fatta)

Una sezione unica in cui l'utente trova tutto ciò che il programma gli ha segnalato e tutto ciò che resta da fare. Si apre dalla barra di stato (PC e tablet) e dall'icona flottante (telefono) della v0.54, e da un comando con scorciatoia.

- **Da fare** (si ricalcola dai dati, sparisce quando il problema è risolto): dati incompleti per livello, con apertura della finestra Completezza; georeferenziazione interrotta o indirizzi in attesa, con «Riprova» (v0.62); proposte di unione dei contatti, con «Esamina» (v0.63); connessione persa o salvataggio sospeso, con «Riconnetti». Ogni voce ha il suo comando: la sezione porta all'azione, non la descrive soltanto.
- **Messaggi**: cronologia dei messaggi temporanei e degli avvisi, con ora e pagina d'origine, dal più recente. Conservata solo sul dispositivo (può contenere nomi: mai nel file dati né su Drive), al massimo 200 voci, con «Svuota».
- **Evidenza senza disturbo**: contatore delle voci nuove sulla barra o sull'icona, colorato per gravità; si azzera all'apertura della sezione. Nessuna finestra che si apre da sola.
- **Proposte** (da realizzare con la v0.63, quando esistono le proposte): il programma non decide mai al posto dell'utente; una proposta respinta («Non sono la stessa persona») non si ripropone e il rifiuto si salva nel file dati, perché valga per tutti i dispositivi (nuovo campo con valore predefinito, `compatibilita.js` e `sincronizzazione.js`).
- Test `tests/notifiche.js`: voce «Da fare» che compare e sparisce con il dato corretto; cronologia che conserva i messaggi dopo il riavvio e non entra nel file dati; contatore azzerato all'apertura; comandi delle voci che aprono la finestra giusta.

## Specifica: unione dei contatti simili (v0.63, fatta)

Un contatto aggiunto può essere in realtà l'integrazione di uno esistente (persona già in elenco che compila il modulo, importazione ripetuta, nome scritto diversamente). Oggi nessun controllo dei doppioni.

- **Rilevamento**: soprattutto in automatico, dopo ogni aggiunta e importazione (nuova persona, maschera di inserimento, riga «Aggiungi», CSV/Excel, moduli applicati): il confronto si fa solo tra i nominativi appena aggiunti e quelli esistenti, così i doppioni si risolvono subito e non si accumulano. A richiesta resta un comando dedicato nella barra degli strumenti dell'elenco, accanto a quello della verifica dei dati mancanti; l'obiettivo è non doverlo usare. Candidati: stesso telefono o stessa email (forte); stesso cognome e nome simile, anche con accenti, iniziali o nomi invertiti (medio); stesso indirizzo normalizzato o stesse coordinate (debole, conta solo insieme a un altro indizio). Mai proposte tra marito e moglie della stessa coppia.
- **Proposta, non decisione**: le coppie candidate vanno in Avvisi e notifiche (v0.57). «Esamina» apre un confronto campo per campo, con i valori diversi evidenziati e la scelta di quale tenere (per i figli e i ruoli anche l'unione dei due). «Unisci» oppure «Non sono la stessa persona».
- **Rischio principale: i riferimenti.** Contatori, ciclo, abbinamenti e storico derivano dagli identificativi salvati negli eventi del calendario. Unendo due persone l'identificativo eliminato va rimappato su quello conservato ovunque compaia (eventi, ciclo, gruppi, coppie), altrimenti si perdono preparazioni. Prima del codice: inventario di tutti i punti in cui si salva un identificativo di persona.
- **Annullabile** con Ctrl+Z e registrata nel registro delle modifiche; backup di sicurezza prima di unire.
- **Fusione a tre vie**: unione su un dispositivo mentre l'altro modifica una delle due persone; la modifica non deve andare persa né resuscitare la persona eliminata (`sincronizzazione.js`).
- **Persone di famiglie diverse** (deciso): la scheda tenuta è quella con più dati compilati (a parità più eventi nel calendario, poi la più vecchia), invertibile dall'utente; se è singola e l'altra è in una coppia ne prende il posto nella coppia, se sono in coppie diverse il coniuge dell'altra resta singolo con un avviso; il controllo all'aggiunta lo rende raro, perché il nominativo nuovo non ha ancora storia.
- Test `tests/unione.js`: candidati attesi sui dati dimostrativi (aggiungere un doppione voluto, segnato «DIFETTO»), nessuna proposta tra coniugi, rimappatura degli identificativi negli eventi, annullamento, proposta respinta che non ritorna.

## Specifica: maschera di inserimento rapido (v0.64, fatta)

Per inserire a mano molti contatti di seguito (da fogli, da messaggi), senza la tabella, che su telefono non è comoda.

- Il pulsante «+ Nuovo» dell'elenco apre una maschera con i campi uno sotto l'altro, nell'ordine del modulo di raccolta anagrafica: prima la scelta «Famiglia» o «Singolo», poi i dati del marito e della moglie (o del singolo), poi quelli comuni (indirizzo, figli, ecc.). Invio passa al campo successivo.
- Comandi: «Salva», «Salva e nuovo» (salva, svuota la maschera e torna al primo campo, conservando la scelta Famiglia/Singolo), «Annulla». Scorciatoie: Ctrl+Invio «Salva e nuovo», Esc «Annulla» (con conferma se ci sono dati scritti). Nella maschera un contatore «Inseriti in questa serie: N» e l'ultimo nominativo salvato, per non perdere il filo. Obbligatori solo nome e cognome; gli altri dati mancanti finiscono nella verifica della completezza.
- Al salvataggio: controllo dei doppioni della v0.63 sul nominativo nuovo e georeferenziazione automatica dell'indirizzo (v0.62).
- Ogni salvataggio è una modifica annullabile con Ctrl+Z e una voce nel registro.
- La riga «Aggiungi» della tabella resta per chi inserisce dal PC con la tastiera.
- Test in `tests/elenco.js`: «Salva e nuovo» due volte crea due voci; famiglia con coppia collegata; nome mancante che blocca il salvataggio.

## Specifica: figli nell'elenco (v0.64, fatta)

I figli non sono schede: sono il testo del campo Figli della famiglia («Pietro (21/01/2012), Anna»). Restano così; il formato dei dati non cambia. Non entrano nei sorteggi.

- **Interruttore «Con i figli»** nella vista dei fratelli (oggi «Membri»), spento di default e ricordato sul dispositivo. Ogni figlio è una riga subito sotto i genitori, rientrata e in tono attenuato, con nome, cognome della famiglia, nascita ed età; le altre colonne restano vuote.
- **Solo con i genitori**: un figlio compare solo se nell'elenco compare almeno uno dei genitori (stessi filtri, stessa ricerca). Ordinando l'elenco, i figli restano sotto la propria famiglia e non si mescolano agli adulti. La ricerca per nome trova anche i figli e mostra la famiglia.
- **Tabella a celle**: le righe dei figli sono fuori dalla griglia (non si raggiungono con le frecce, non si modificano, non si selezionano, escluse da Canc, Ctrl+A, incolla e numerazione «#»); un clic apre la scheda dei genitori; nome e nascita si correggono nel campo Figli della famiglia (descrizione al passaggio).
- **Conteggio** nella barra di stato: «20 fratelli e 8 figli».
- **Vista Figli**, correzioni: colonne con larghezze proprie, non stirate su tutta la pagina; Cognome prima di Nome come nelle altre viste; genitori con il cognome («Paolo e Chiara Colombo»); Base/Estesa e Dettaglio/Modifica nascosti o disattivati con la spiegazione (la vista è in sola lettura); legenda dei ruoli nascosta; nascita mancante scritta «data mancante», non «—».
- Test in `tests/formati.js` o `tests/elenco.js`: figli sotto i genitori con l'interruttore; figlio nascosto quando il genitore è filtrato; righe dei figli escluse da selezione e Canc; ordine e intestazioni della vista Figli.

## Specifica: termine «fratello» al posto di «membro» (v0.64, fatta)

Decisione dell'utente: nell'interfaccia «membro/membri» diventa «fratello/fratelli», più idoneo alla comunità. Sostituisce la scelta del glossario della v0.59.

- Si cambiano solo le etichette e i testi visibili: `GLOSSARIO` (`src/js/26-navigazione.js`), vista «Membri» → «Fratelli», descrizioni al passaggio, avvisi, messaggi, testi dei sorteggi e del calendario, README. Nomi interni e campi dei dati invariati (`fratelli` è già il nome interno della pagina Elenco).
- Plurale «fratelli» per tutti, uomini e donne. Singolare: «fratello» nei testi generici (glossario, descrizioni); dove il testo riguarda una persona precisa di sesso noto, «sorella» per le donne. Prima del codice: elenco di tutte le occorrenze (`grep -ri "membr"` su `src/` e `modulo.html`), da rivedere una per una, non sostituire in blocco.
- Il testo degli eventi del calendario già pubblicati non si riscrive.
- Test: `tests/salvataggi.js` (glossario nelle etichette) aggiornato; nessuna occorrenza di «membro» o «membri» nei testi visibili.

## Specifica: elenco come tabella a celle (v0.60 e v0.61, fatta)

Modello: la tabella del pannello Item di VALICO (`src/js/13-items.js`, `15-items-events.js`, `39-keyboard.js`, `37-appearance.js` per le descrizioni). Vale per la tabella dell'elenco su PC, nelle viste «Famiglie» e «Membri»; nella vista «Figli» (v0.58, dati ricavati dal campo Figli dei genitori) solo cella attiva e frecce, senza modifica, che si fa nella scheda dei genitori. La vista a schede su telefono resta com'è. Una cella di una coppia con due valori (nome, sesso, telefono, nascita) ha due sottocelle, una per coniuge, attraversate dalle frecce come celle distinte.

**v0.60, navigazione e modifica** (fatta)
- **Cella attiva**: un clic su una cella la rende attiva (bordo evidenziato) e seleziona la riga, senza entrare in modifica. La scheda laterale segue la riga attiva, come oggi.
- **Frecce**: spostano la cella attiva; ← e → non cambiano la scheda mostrata. In modifica le frecce muovono il cursore nel testo, come in VALICO.
- **Modifica**: Invio, F2, doppio clic o il primo carattere digitato (che sostituisce il contenuto) aprono la modifica della cella attiva. Le celle sì/no (Casa, Auto, ...) si cambiano con Spazio o Invio; le celle con elenco (Sesso, Frequenza) aprono l'elenco.
- **F2** (deciso): dentro la tabella, con una cella attiva, F2 apre la modifica di quella cella e il gestore della tabella ferma l'evento; altrove F2 resta la scorciatoia della pagina Elenco (descrizione in `TIP_MAPPA`). Nessun conflitto: chi è nella tabella è già nell'Elenco.
- **Conferma e uscita**: Invio conferma e passa alla riga sotto, Maiusc+Invio conferma e resta, Tab e Maiusc+Tab confermano e passano alla cella successiva o precedente, Esc annulla la modifica e ripristina il valore. Ogni conferma è una voce di Annulla (Ctrl+Z).
- **Descrizioni**: ogni cella e ogni comando della tabella mostra la descrizione della v0.53 con la scorciatoia relativa.
- **Celle sì/no**: oltre a Spazio, «s» imposta sì e «n» imposta no (in VALICO un carattere apre sempre la modifica del testo).
- **Tab a fine riga** passa alla prima cella modificabile della riga sotto; Maiusc+Tab all'inizio riga torna all'ultima della riga sopra.
- **Salvataggio condiviso**: se mentre si modifica una cella arrivano modifiche da un altro utente (`integraRemoto`), la modifica in corso non si perde e la cella attiva resta la stessa; il valore remoto della stessa cella si applica solo dopo la conferma (oggi `renderSicuro` conserva il solo fuoco). VALICO lavora su un file locale e non ha questo caso.
- **Accessibilità**: `role="grid"`, `aria-selected`, cella attiva con `aria-activedescendant`, così che un lettore di schermo legga riga, colonna e valore.
- **Guida dei tasti**: voce «Tasti dell'elenco» nel menu «Altri comandi» con l'elenco delle scorciatoie (in VALICO sono anche personalizzabili: qui non serve).
- Test `tests/tabella.js`: percorso da tastiera completo su una coppia e su un singolo, Esc che ripristina, nessuna modifica senza conferma, Annulla.

**v0.61, selezione e righe** (fatta)
- **Selezione di righe**: colonna «#» stretta a sinistra con il numero di riga; clic seleziona la riga, Ctrl+clic aggiunge o toglie, Maiusc+clic (o Maiusc+frecce) seleziona l'intervallo, Alt+trascina seleziona ad area, Ctrl+A tutte le righe visibili, Esc deseleziona.
- **Canc**: con righe selezionate elimina le persone, con una sola finestra di conferma che le elenca (la stessa della v0.50, al plurale; nella vista famiglie una riga sono entrambi i coniugi, detto esplicitamente). VALICO usa la finestra del browser (`window.confirm`) e chiede conferma solo per i gruppi: qui sempre, con la finestra del programma. Con una sola cella attiva svuota la cella, ma non nome e cognome (avviso). Un'unica voce di Annulla per tutta l'operazione.
- **Copia e incolla di celle** (Ctrl+C, Ctrl+V), come in VALICO, anche da e verso Excel: una colonna di valori si incolla sulle righe selezionate o a partire dalla cella attiva. In più rispetto a VALICO: i valori passano dalla stessa normalizzazione della scrittura a mano (email, telefono, date) e un riepilogo indica le celle scartate e il motivo; un'unica voce di Annulla per tutto l'incolla.
- **Riga «Aggiungi»** sotto l'ultima riga: clic (o Alt+Invio) crea una riga vuota e apre la modifica del Cognome; se si esce lasciando nome e cognome vuoti, la riga si scarta. Il controllo dei doppioni di «Nuova persona» resta.
- **Filtri e ordinamento**: la selezione sopravvive al riordino e ai filtri; le righe nascoste dai filtri escono dalla selezione.
- Test: selezioni Ctrl/Maiusc/Alt, Canc su più righe con conferma e annullamento, riga «Aggiungi» confermata e scartata.

## Specifica: geocodifica automatica (v0.62, fatta)

Richiesta: ogni indirizzo nuovo va posizionato sulla mappa da solo, anche 70 in una volta dopo un'importazione, senza bloccare il programma. Oggi esiste solo il pulsante «Geocodifica indirizzi» della mappa (`geocodificaMancanti`, `src/js/14-luoghi-geocodifica.js`), che già non blocca: richieste una alla volta, 1,1 s di pausa con Nominatim, risultati accettati solo dentro Milano (`dentroMilano`), ricerca limitata all'Italia. La modifica dell'indirizzo azzera già le coordinate (scheda, moduli compilati).

- **Nessun filtro di area**: si toglie il limite a Milano; i membri possono abitare in altri comuni. La ricerca preferisce l'Italia e, se non trova nulla, riprova senza limiti di Paese. Il completamento degli indirizzi non scarta più i risultati esteri e privilegia la zona dei contatti già sulla mappa, non Milano.
- **Civico sempre conservato**: la georeferenziazione scrive solo le coordinate, mai il testo dell'indirizzo, che resta quello fornito dalla persona. Nel completamento, se il suggerimento scelto non ha il civico e il testo digitato sì, il civico digitato si conserva nel testo.
- **Cascata**: (1) indirizzo completo, Italia; (2) indirizzo completo, ovunque; (3) indirizzo senza civico. Se il servizio trova la via ma non il civico (con OpenStreetMap succede in vari comuni), la posizione si stima dai civici vicini della stessa via, sullo stesso lato (pari o dispari), interpolando tra il precedente e il successivo; senza civici vicini resta la posizione della via. Il testo non cambia in nessun caso. La precisione (civico, stima, via) compare nel riepilogo e nel registro, non si salva nel file dati.
- **Servizi**: senza chiave si usano Nominatim (ricerca) e Photon (completamento e civici vicini), entrambi su dati OpenStreetMap e gratuiti. I servizi con chiave e quota gratuita (Geoapify, MapTiler, LocationIQ, OpenCage) hanno spesso più civici; il codice per Geoapify e MapTiler esiste già ma non è raggiungibile dalle Impostazioni: valutarlo dopo la prova manuale.

- **Quando parte**: ogni volta che su questo dispositivo un indirizzo è aggiunto o cambiato e resta senza coordinate: nuova persona, scheda e tabella (al termine della modifica del campo, non a ogni tasto), importazione CSV/Excel, risposte del modulo applicate. Non con i dati dimostrativi. Non per gli indirizzi arrivati da un altro dispositivo con la sincronizzazione (li posiziona chi li ha scritti; per gli altri resta il pulsante), così due dispositivi non scrivono insieme le stesse coordinate.
- **Coda in sottofondo**: una sola coda per tutto il programma, un indirizzo alla volta, stesso ritmo del pulsante (Nominatim chiede al massimo una richiesta al secondo). Il programma resta utilizzabile. Avanzamento nella barra di stato della v0.54 («Georeferenziazione dei contatti 12/70»), non in una finestra.
- **Risultato**: si applica solo se l'indirizzo è ancora quello inviato (se nel frattempo è cambiato, il risultato si scarta e l'indirizzo nuovo torna in coda). Una sola voce nel registro e un solo salvataggio per gruppo di risultati, non 70.
- **Non trovato**: l'indirizzo non è più riprovato in automatico finché non cambia; resta il pulsante manuale.
- **Senza connessione** (`navigator.onLine` falso o servizio non raggiungibile): la coda si ferma, piccolo avviso nella barra di stato (icona flottante su telefono): «Georeferenziazione dei contatti interrotta per mancanza di rete. N indirizzi in attesa», con «Riprova»; l'avviso resta anche nella sezione Avvisi e notifiche (v0.57) finché la coda non è vuota. Si riprende solo a mano, con «Riprova» o con il pulsante della mappa. Stesso comportamento per troppe richieste (429) e chiave non valida, con il messaggio corrispondente.
- **Termini**: nell'interfaccia si usa «georeferenziazione» (anche il pulsante della mappa, oggi «Geocodifica indirizzi»); «geocodifica» resta solo nei nomi interni.
- **Completezza**: la voce `geo` passa da «Importante» a «Da verificare», con testo «Indirizzo non ancora sulla mappa». L'indirizzo mancante resta «Importante».
- **Impostazione**: interruttore «Georeferenzia automaticamente i nuovi indirizzi», attivo di default, salvato sul dispositivo. Il completamento degli indirizzi invia già al servizio il testo digitato; la nota sulla riservatezza in Impostazioni va aggiornata: si invia solo l'indirizzo, mai i nomi.
- **Fusione**: verificare con `integraRemoto`/`mergeVal` che le coordinate scritte da un dispositivo mentre l'altro modifica altri campi della stessa famiglia si fondano senza conflitto (`tests/sincronizzazione.js`).
- Test `tests/geocodifica.js`, con risposte simulate intercettando le richieste: importazione di 5 indirizzi posizionati tutti mentre si usa l'elenco; indirizzo cambiato durante la richiesta (risultato scartato); rete assente (coda ferma, avviso, voce «Da verificare», «Riprova» che riparte); indirizzo non trovato non riprovato; indirizzo fuori Milano e all'estero accettato; civico stimato dai vicini; testo dell'indirizzo mai modificato; nessuna richiesta con i dati dimostrativi né con l'interruttore spento.

## Specifica: completezza dei dati (v0.51, fatta)

Scopo: con 60-70 persone tra famiglie e singoli, sapere che cosa manca e dove, per completare i dati a mano o chiedere un aggiornamento. Si fa prima dell'importazione completa e della prova con circa 60 persone della v0.62.

- **Avvio manuale, senza finestre automatiche.** Comando «Completezza dei dati…» in «Altri comandi» › Elenco. In più un indicatore discreto e sempre visibile, che non interrompe: un numero accanto al comando (es. «12 da completare»), aggiornato a ogni modifica, nascosto quando è zero. Nessun avviso all'apertura del file. Il controllo già esistente `controlloVuote` (righe senza nome né cognome, all'apertura) resta com'è.
- **Tre livelli**, ciascuno attivabile o disattivabile nella finestra; la scelta resta sul dispositivo:
  - *Grave*: nome o cognome mancante.
  - *Importante*: telefono mancante (per persona); indirizzo mancante (per famiglia, è un dato comune); indirizzo presente ma non localizzato sulla mappa (`lat` nullo).
  - *Utile*: data di nascita mancante o senza anno; email mancante (facoltativa: livello disattivato di default).
  - *Dubbi* (avvisi, non mancanze): telefono che `normNum` non riconosce; email con formato non valido (`emailOk`); figli indicati senza data di nascita.
- **Chi si controlla**: per default solo le persone con frequenza ≥ 1 (si escludono «Ha lasciato» e «Salito al Padre»), con un'opzione per includerle. I campi personali (telefono, nascita, email) si controllano su ogni coniuge; quelli comuni (indirizzo) una volta per famiglia.
- **Finestra dei risultati**: riepilogo per campo (es. «Telefono: 7 persone») che funziona da filtro, poi l'elenco per famiglia o singolo con le etichette dei campi mancanti. Clic su una voce: si chiude la finestra, si apre la scheda e il cursore va nel campo mancante. Per ogni famiglia, un pulsante «Richiedi aggiornamento» che usa la funzione esistente (testo e modulo precompilato invariati). Copia del riepilogo come testo (per l'uso personale; contiene nomi, non va salvato nel repository).
- **Nell'elenco**: un filtro «Dati incompleti» nel pannello Filtri, per lavorare sulle schede direttamente nell'elenco.
- Sesso: controllato dalla v0.52 (solo per i singoli: nella coppia è sempre dedotto).
- Nessun cambio ai dati salvati né alla sincronizzazione. Funzione pura (`completezza(persone, opzioni)`) esposta in `window.__tesseract`; test `tests/completezza.js` sui dati dimostrativi con campi svuotati: conteggi per livello, coniugi, indirizzo contato una volta per famiglia, esclusioni per frequenza, filtro dell'elenco, indicatore che si aggiorna dopo una modifica.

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

## Specifica: Dashboard (v0.69 e v0.69.1, fatta)

Decisioni e bozze nella sezione «Note per il cruscotto» qui sotto; layout «A con avvisi fissi».
- **Scheda** `dashboard`, prima nella barra (icona propria), tasto F1, aperta all'avvio, dopo l'apertura di un file, dei dati dimostrativi, dell'accesso e della disconnessione. Solo visualizzazione: ogni riquadro apre la scheda o la finestra di dettaglio. Nuovo modulo `src/js/43-dashboard.js`, stile `src/css/16-dashboard.css` (selettori `.ds-*`, nessuna sovrascrittura di altri file).
- **Fascia «Da fare · N»** fissa in cima alla scheda: le voci di `daFare()` come pastiglie (scorrevoli di lato), clic = comando della voce. Nuova voce di `daFare()` (`id` `inc-sab`/`inc-mar`): prossimo incontro senza programmazione entro l'anticipo (14 giorni), comando «Calendario» alla data.
- **Copertura di una data d'incontro** (giorno da `incDow`): evento del tipo (`sabato`/`martedi`) con gruppo = pubblicato; evento del tipo senza gruppo = coperto a mano (per esempio Eucaristia preparata da un'altra comunità; non conta nel peso); passo della serie con quella data sorteggiato = da pubblicare; passo della serie con quella data non sorteggiato = in programma; altrimenti scoperto. Parola: **ritmo** nelle Impostazioni (ogni settimana, a settimane alterne, nessuno): a settimane alterne le date attese si contano a passi di 14 giorni dall'ultima Parola in calendario; con «nessuno» la Parola non dà avvisi. L'avviso considera solo gli eventi creati dall'app o inseriti a mano del tipo dell'incontro: un evento «altro» non copre.
- **Riquadri**: Fratelli (attivi; non più attivi), Famiglie (coppie, singoli), Figli (numero, famiglie, sotto i 10 anni), Dati (percentuale di schede complete con `completezza`, voci da completare; clic = Completezza); Programmazione (13 settimane dalla settimana in corso: righe Eucaristia, Parola, Altri eventi, Festività, Compleanni; sotto 1600 px le ultime tre in una riga «Altro»; al telefono elenco delle prossime date; numeri «Eucaristie su 13», «Parole su N», «programmato fino al»); Ciclo (da `mancanti()`: percentuale, preparati, mancanti, bigliettini, gruppi da programmare = ceil(fratelli mancanti ÷ fratelli per gruppo), previsti nella serie, chiusura stimata = data dell'N-esima Eucaristia libera dopo oggi; clic = «Chi manca»); Frequenza (dalle pubblicazioni: chi ha preparato più spesso in 12 mesi; da più tempo senza preparare, con la soglia; numero sopra la soglia); Compleanni nei prossimi 30 giorni (`compLista('prox')`; clic = Compleanni); Chi siamo (istogramma delle età di fratelli e figli, ruoli per famiglia `ruoliFam`, case, auto).
- **Impostazioni → Dashboard** (file dati, `impost.dash`, `normDash`, fusione per voce, valori predefiniti per i file precedenti): fratelli per gruppo `dim` 7 (1–40; predefinito di «Fratelli nel gruppo» del Gruppo unico all'apertura), soglia `soglia` 12 mesi (1–36), anticipo `anticipo` 14 giorni (1–60), ritmo della Parola `parola` '1' (ogni settimana), '2' (alterne), '0' (nessuno).
- **Griglia**: 12 colonne; sotto 1700 px ordine A; da 1700 px Programmazione e Ciclo affiancati; da 2300 px tre riquadri per riga; al telefono una colonna con i quattro numeri in una fascia. I riquadri sono funzioni indipendenti in un elenco ordinato (`DS_RIQ`).
- **Test** `tests/dashboard.js`: avvio sulla Dashboard, numeri uguali a quelli delle altre viste (`mancanti`, completezza, compleanni), copertura delle date (evento con e senza gruppo, serie, ritmo alterno), voce «Da fare», clic che aprono il dettaglio, telefono a una colonna; `compatibilita.js` e `sincronizzazione.js` per `impost.dash`.
- **v0.69.1**: riquadro Associazioni (Eucaristia/Parola, fasce, prime coppie da abbinare) e pannello in sola lettura con matrice, fasce e vista per fratello, periodi 1, 3, 6 mesi, 1, 2, 3, 5, 10 anni, sempre (predefinito: sempre per l'Eucaristia, 1 anno per la Parola); fasce assolute per l'Eucaristia e relative al valore atteso per la Parola; data da cui è disponibile lo storico. La scheda Abbinamenti esce dalla barra (F10 apre il pannello).

## Note per il cruscotto (sessione 6)

Decisioni dell'utente (dicembre 2026, sessione 6):
- Nome **Dashboard**; prima scheda, davanti all'Elenco, **aperta all'avvio**. Serve a vedere subito la gestione della comunità, per la parte gestita da Tesseract (quello che deve fare il responsabile).
- Solo visualizzazione, con icone e piccoli grafici intuitivi; un clic su un riquadro o un'icona apre il dettaglio (scheda o pannello).
- Contenuto indicato: fratelli, coppie, figli; dati mancanti; quanta programmazione c'è sul Calendar e gli eventi dei **prossimi 3 mesi** (Eucaristia, Parola, eventi manuali, compleanni), con avviso se il prossimo incontro non ha programmazione; **stato del ciclo** (chi ha preparato, chi manca, quanti gruppi restano da programmare prima della chiusura).
- **Tabella degli abbinamenti dentro la Dashboard** (non più una scheda a sé): periodi 1, 3, 6 mesi, 1, 2, 3, 5, 10 anni, sempre; oltre al numero di volte, la vista **pesata** (conta il tempo dall'ultima preparazione), per le graduatorie; la stessa misura deve alimentare «Favorisci chi ha preparato meno insieme» del sorteggio.
- Promemoria degli eventi: li gestisce Google Calendar, con il promemoria predefinito del calendario (un'ora prima) applicato a ogni evento inserito, anche da Tesseract. Tesseract non scrive promemoria propri: la Dashboard non deve duplicarli.
- Specifica di partenza per gli abbinamenti: PDF «Specifica tecnica: frequenza degli abbinamenti e opzione abbinamenti rari» (scritto sulla v0.48; storico, matrice, vista per fratello e opzione nel sorteggio esistono già; mancano graduatoria a fasce, peso a emivita, normalizzazione, «migliore tra N» con report). Resta «fratello» (non «membro»); i nomi interni sab/mar non cambiano.
- Metodo: elenco di tutte le funzioni, poi rappresentazione e layout (bozze a confronto), poi modalità di apertura dei dettagli, poi implementazione.
- Bozze in `bozze/dashboard/dashboard.html` (`#a`, `#b`, `#tel`, `#det`, `#chiaro`; solo dati fittizi).
- **Layout scelto: «A con avvisi fissi»** (`#af`, pagina predefinita della bozza). Ordine del layout A; fascia «Da fare · N» fissa sotto la barra, con le voci come pastiglie scorrevoli di lato. Griglia a 12 colonne che si dispone secondo la larghezza: sotto 1700 px come A; da 1700 px Programmazione e Ciclo affiancati; da 2300 px tre riquadri per riga. Sotto 1600 px la striscia del calendario ha tre righe (Eucaristia, Parola, «Altro» che riunisce eventi manuali, festività e compleanni). Al telefono: i quattro numeri in una sola fascia, elenco delle prossime date al posto della striscia, Associazioni senza matrice. Misure di verifica: 1280×600 e 1536×730 (14–17"), 1920×940 (20–23"), 2560×1300 (27"), 390×760 (telefono). Vincolo: ogni riquadro è un componente indipendente, la disposizione è solo un elenco ordinato più la griglia CSS, così cambiare layout non tocca i calcoli.
- Scelte (5): fine ciclo stimata = fratelli disponibili mancanti ÷ fratelli per gruppo; **fratelli per gruppo** editabile nelle Impostazioni, default 7, salvato nel file dati (una sola fonte con `#s-dim`). Soglia «mesi dall'ultima preparazione» 12, editabile fino a 36. Avviso per incontro senza programmazione: 14 giorni prima.
- **Peso degli abbinamenti**: stessa tabella in due modalità, «Volte» e «Peso nel tempo». Formula `W = Σ_k r^k · 2^(-età_k/T½)` con le preparazioni ordinate dalla più recente (la somma pura premierebbe chi ha preparato una volta di recente rispetto a chi ha preparato più volte ma da molto tempo). **Età misurata in giri, non in mesi**: per la Parola un giro è un martedì in distribuzione davvero preparato, per l'Eucaristia un ciclo. Così pause (circa 3 mesi d'estate), settimane alterne, fasi senza distribuzione e sabati di altre comunità non falsano il peso. `T½ = (N−1)/(g−1)` giri, automatico (circa 10 con 60 fratelli e gruppi da 7), con N fratelli attivi e g dimensione media dei gruppi dallo storico (7 dalle Impostazioni se lo storico non basta); forzabile a mano. r («peso delle volte precedenti») default 50%. Ogni preparazione insieme vale 1, Eucaristia o Parola: l'Eucaristia resta «un di più» perché più rara. Lo stesso peso alimenta «Favorisci chi ha preparato meno insieme».
- Stime di riferimento (60 fratelli, gruppi da 7, sorteggio casuale): Eucaristia, dopo 3 anni 13–16 fratelli su 59 mai insieme a uno dato; Parola, nessuno. Nemmeno un sorteggio perfetto incontra tutti in meno di circa 10 cicli. Collaudo della v0.69.4 (peso in giri): simulazione di 3 anni, «mai insieme» all'Eucaristia vicino a zero con il peso (risultato: da circa 17 a circa 3).
- Fasce della tabella: «mai / 1 / 2 / 3–4 / 5+» per l'Eucaristia; per la Parola fasce relative al valore atteso.
- Sabato in cui l'Eucaristia la prepara un'altra comunità: **inserimento manuale** di un evento nel calendario, senza gruppo. La Dashboard considera coperta una data con un evento manuale (nessun avviso); non conta come occasione nel peso.
- Gruppo già in calendario per un sabato che poi non preparate: **si sposta solo quel gruppo** a un'altra data (nessuno slittamento dei successivi). Verificato (v0.69.5): lo storico segue la nuova data dell'evento pubblicato.

## Difetti grafici dell'Elenco emersi con i 70 fratelli dimostrativi (v0.69.3, fatta)

Rilevati su 1536×864 (14"), 1920×1080 (21") e 390×844 (telefono), vista Famiglie in modalità Estesa, «Con i figli» e vista Figli:
1. **Colonna Ruoli**: nelle coppie con più ruoli le targhette vanno a capo spezzando il gruppo del secondo coniuge (simbolo ♀ su una riga, targhetta sulla successiva); righe di altezza irregolare.
2. **Colonna Indirizzo** troncata anche a 21" mentre Ruoli va a capo: larghezze delle colonne da riequilibrare.
3. **Tabella più larga dello schermo** a 14" e 21" in Estesa: intestazione «Sempre escluso» tagliata, ultime colonne fuori vista.
4. **Barra dei comandi**: con «Con i figli» e i selettori Base/Compatta/Estesa e Dettaglio/Modifica, il campo di ricerca si riduce a «Cerca per nome, c…».
5. **Vista Figli**: la tabella occupa solo metà della larghezza del riquadro; nella riga con «data mancante» la cella Età vuota ha i bordi spezzati.
6. **Telefono, vista Figli**: colonna Nascita tagliata, scorrimento laterale (valutare una riga a due livelli come nella vista dei fratelli).
7. Il messaggio temporaneo all'avvio copre la legenda dei ruoli (minore).

## Specifica: portale dei fratelli (v0.71 e v0.71.1, fatta)

Richiesta dell'utente (dicembre 2026, sessione 6): un **link unico nel gruppo WhatsApp**; il fratello lo tocca, scrive o sceglie il proprio nome e vede **solo i propri incontri dei prossimi 2 mesi** (i propri gruppi), invece di aprire il calendario, scorrere tutti i gruppi e cercare il proprio nome. **Il filtro è per immediatezza, non per riservatezza tra fratelli**: tutti possono vedere le stesse cose (oggi nel calendario condiviso vedono già tutti i gruppi). Pensato anche per persone anziane: pagina interattiva, nessun account, nessuna installazione, niente foglio di calcolo.

Esaminate e scartate (sessione 6): un link per fratello (impraticabile), invii individuali, inviti Calendar (già in uso), Apps Script con accesso Google (consensi «app non verificata» per ogni fratello, fattibilità media).

Decisioni:
- **Link unico**; scelta del nome ricordata sul dispositivo; cambio nome sempre possibile.
- **Pagina**: `portale.html`, codice statico generico senza dati, su GitHub Pages come `modulo.html` (sorgente pubblicato insieme, incorporato in `index.html` come `modulo.html`? da decidere nella realizzazione); un link WhatsApp richiede un indirizzo, quindi «non ospitata» non è possibile. Nessun dato nel repository.
- **Dati**: un file JSON su Drive scritto da Tesseract a ogni pubblicazione, spostamento o eliminazione, condiviso esplicitamente con «chiunque abbia il link» (un file in cartella condivisa non è aperto).
- **Protezione dagli estranei e dalle fughe**: file cifrato con una chiave contenuta nel link, dopo il `#` (mai inviata a un server; cifratura del browser, nessuna libreria); senza il link il file è illeggibile. Il link è **sostituibile**: «Nuovo link» rigenera la chiave e il file, si invia un solo nuovo messaggio, il vecchio smette di funzionare. Limite dichiarato: chi ha il link legge tutto (accettato: i fratelli vedono già tutto nel calendario).
- **Lettura dal browser** (da provare, non verificata): API Drive `files/ID?alt=media&key=CHIAVE`, chiave ristretta al dominio della pagina; identificativo del file e chiave nel link, mai nel codice. Alternative se fallisce: foglio Google pubblicato sul web (CSV) o Apps Script. Primo passo: prova a mano con un file di dati dimostrativi.
- **Contenuto** (precisato dall'utente): l'elenco cronologico degli incontri **da oggi in poi** (la pagina esclude i passati con la data del dispositivo), **tutti i gruppi** con i nomi, referente, data, ora, tipo, luogo; il filtro per nome è solo di visualizzazione. **Mai dati personali**: telefoni, email, indirizzi dei fratelli, figli, compleanni. Luogo: il nome del luogo solo se è tra i luoghi della comunità (`S.luoghi`); un luogo scritto a mano («Altro luogo…») non entra nel file, perché può essere la casa di un fratello. Orizzonte del file: da oggi a 6 mesi; la pagina mostra i prossimi 2 mesi con «Mostra oltre».
- **Pagina**: elenco dei nomi con ricerca per le prime lettere, testo grande, schede per incontro (data in lettere, ora, luogo, tipo, «con te nel gruppo: …», referente); incontri senza gruppo (eventi manuali, Eucaristia di altre comunità) visibili a tutti; messaggio chiaro se nessun incontro riguarda il fratello o se il file non si legge (con invito a usare il calendario); data di ultimo aggiornamento; telefono come uso principale.
- **Lato Tesseract**: Impostazioni «Portale» (abilita, file su Drive, chiave API e indirizzo della pagina nel link, «Copia il link», «Nuovo link»); aggiornamento automatico alla pubblicazione; voce «Da fare» se il file è indietro; test con Drive simulato; aggiornare `compatibilita.js` e `sincronizzazione.js` se cambia il file dati; un solo account «pubblicatore» nella prima versione (limite di `drive.file`).
- **Versioni proposte**: v0.71 (file cifrato del portale e Impostazioni), v0.71.1 (pagina `portale.html` e test), poi prova a mano con dati dimostrativi, poi dati veri.
- **Cartella del portale**: stessa radice di dati e backup, come quarta cartella configurabile in «File e salvataggi» (`DEF_CART.portale='Tesseract/Portale'`, «Modifica percorso…», «Predefinita», `S.impost.drive.portale` con valore predefinito per i file precedenti, test in `compatibilita.js`); file `TesserACT_Portale.json`, uno solo per account, ricreato se manca.
- **Creazione del file da Tesseract, nessun lavoro manuale sul file**: «Crea il portale» in Impostazioni crea il file su Drive (`drive.file`), imposta «chiunque abbia il link» (permessi del file, non della cartella), costruisce il link e lo copia. Lavoro manuale una tantum: autorizzare l'indirizzo della pagina nelle restrizioni della chiave API già presente nelle Impostazioni di Google. Assistente senza accesso a Drive: la prima prova reale la fa l'utente con dati dimostrativi.
- **Codice di accesso facoltativo** (4–6 cifre, spento per impostazione predefinita): combinato con la chiave del link per cifrare; chiesto una volta e ricordato sul dispositivo. Protezione debole (4 cifre si provano tutte offline), utile solo contro chi vede il link ma non il messaggio con il codice; da non presentare come sicurezza.
- **Alternativa di riserva** se la lettura da Drive non funziona: Apps Script con accesso «chiunque» (nessun consenso per i visitatori): pagina e dati serviti dallo script, codice controllato lato server con limite ai tentativi, nessun file pubblico né chiave API; costo: installazione manuale una tantum del codice (come il Ricevitore), avvio a freddo di 1–3 s, link lungo.
- **Più comunità e più utenti di Tesseract (requisito dell'utente, sessione 6)**: ogni utente con il proprio account Google genera il proprio link; i dati di ciascuna comunità stanno solo nel suo Drive e nel suo link, senza server né database centrale. La pagina `portale.html` è unica e priva di stato: dipende solo dal link (identificativo del file, chiave di lettura, chiave di cifratura, nell'indirizzo dopo il `#`), quindi due comunità non possono interferire. Conseguenze di progetto: (1) la scelta del nome si ricorda sul dispositivo **per identificativo del file**, non in generale (un fratello in due comunità non mescola); (2) il file ha un campo `formato` e la pagina legge anche i formati precedenti, perché un cambio della pagina riguarda tutti i link già inviati; (3) la chiave API è quella delle Impostazioni di ciascun utente (progetto Google proprio, quote proprie); se più utenti usano il progetto dell'autore, restano comunque separati dal file e dalla chiave di cifratura; (4) Impostazioni «Indirizzo della pagina del portale», predefinito quello ufficiale, sostituibile da chi ospita una copia; (5) nessun nuovo ambito OAuth (`drive.file` basta anche per i permessi del file), quindi nessun peso aggiuntivo sulla verifica; (6) un solo account pubblicatore per comunità nella prima versione.

## Specifica: recupero dello storico dal calendario (v0.72, fatta)

Scopo: un account che non ha mai usato Tesseract ma ha già, nel calendario, gli incontri passati con i nomi nel testo, ottiene storico, Frequenza e Abbinamenti. Niente modelli AI esterni (i nomi non escono dal dispositivo), niente file `.ics`: si leggono gli eventi già nel calendario dell'account collegato.

- Comando: «Recupera lo storico dal calendario…» (sostituisce «Preparazioni passate», `importaPassati` in `24-calendario-scambio.js`). Periodo 1/2/3/5 anni (predefinito 5), eventi letti con `calLista(a, adesso, false)`.
- Riconoscimento del testo: righe `Gruppo N: …` (più gruppi, di regola Parola) e `PREPARA: …` (un elenco, Eucaristia); nomi separati da virgola; coppia «A e B»; nome più iniziale o cognome («Nome D»); parentesi come forma alternativa; cifre, «da definire», «pane», «beta» scartati; nomi completi come prima (`analizzaTesto`).
- Abbinamento ai fratelli: coppia cercata tra le unità `partner`; nome singolo di persona sposata = unità della coppia; se il nome è ambiguo o assente, il token va nella finestra di conferma.
- Tipo: due o più gruppi numerati → Parola; `PREPARA:` o un solo gruppo → Eucaristia. Spunta predefinita solo se il titolo corrisponde a `eucar|celebraz|parola|per le case|gruppi` ed è escluso `credo|veglia|pane|catech`.
- Finestra di conferma: elenco degli eventi con casella e tipo; per ogni token ambiguo o non trovato (una sola volta per token distinto) un menu con i «Probabili», tutti i fratelli e «Ignora».
- Scrittura: voci di `S.storico` `{id:'ev:'+id, ev, tipo, inizio, titolo, unita|gruppi, t:null, stato:'pubblicato', marc:'ignota', cic:null, rec:1}`; le voci già presenti si saltano (`stTrova`). Nessuna modifica agli eventi del calendario, nessuna marcatura del ciclo. Formato dati invariato (`rec` esiste).
- Test: nomi inventati nello stesso formato, Calendar simulato (`tests/recupero.js`).

## Specifica: marito prima della moglie, aggiornamento del portale (v0.72.5, fatta come v0.78.1)

Richiesta dell'utente (dicembre 2026): nei bigliettini e nel calendario alcune famiglie compaiono con la moglie prima del marito («Daniela e Claudio»); deve essere sempre prima il marito, poi la moglie. Da fare **dopo il «procedi»**; per ora solo in coda.

- **Causa probabile**: le unità sono liste di identificativi ordinate per numero (`unitaDa`, `costruisciUnita`); `upers(u)` le restituisce in quell'ordine, quindi se la moglie ha l'identificativo più basso (ordine di inserimento, importazioni con «Sostituisci» che conservano i vecchi) compare prima. L'ordine alfabetico non c'entra, o c'entra solo di riflesso.
- **Regola proposta**: in un'unità di due fratelli, prima chi ha `sesso==='M'`, poi `'F'`; stesso sesso o sesso mancante: ordine attuale (per identificativo). L'identificativo dell'unità (`uk`, il più basso) non cambia, quindi sorteggi, storico e file dati restano compatibili.
- **Dove**: un solo punto, `upers` in `03-stato.js` (e le funzioni che costruiscono il testo senza passarne: `unitLabel`, `testoStruttura`, lavagna, targhette, portale `portaleDati` che ordina per `nomeC`, storico). Da verificare con `grep` tutti i punti che ordinano per identificativo o per `ps[0]`/`ps[1]`.
- **Eventi già pubblicati**: il testo scritto nel calendario resta com'è finché l'evento non viene aggiornato; valutare «Applica agli eventi già pubblicati…» (già presente per colori e simboli) oppure una voce nel testo del Da fare.
- **Test**: coppia con la moglie con l'identificativo più basso (e coppia dello stesso sesso) nei testi «Nomi in linea» e «Nomi a capo», nella lavagna e nel portale.
- **Insieme, da confermare con l'utente**: il portale si riscrive dopo ogni modifica ai fratelli (nomi, frequenza), con `portaleProgramma` da `modificato` (debounce già presente; scrive solo se l'impronta cambia). Oggi si aggiorna solo dopo la pubblicazione o l'eliminazione di un evento, e a ogni accesso a Google.
- **Risposta dell'utente (14/12/2026, sessione 8)**: sì; il portale si riscrive dopo ogni modifica ai fratelli e dopo **ogni** modifica fatta da Tesseract al calendario di Google (creazione, eliminazione, modifica, spostamento di data), comprese l'eliminazione multipla e «Applica agli eventi già pubblicati…», che oggi non lo aggiornano. Numerata **v0.78.1** (la v0.72.5 è inferiore alla versione corrente 0.74.2).

## Specifica: date senza incontro (v0.72.6, fatta nella v0.82)

Richiesta dell'utente (dicembre 2026): un modo per dire al programma che in una certa data di Eucaristia o di Parola (oggi sabato e martedì) **non c'è l'incontro** (per esempio perché c'è un altro evento sostitutivo): non si deve aspettare nulla. Oggi quella data compare nella Dashboard come mancante («senza programmazione»), genera la voce «Da fare» e l'allerta, perché non è stata programmata, sorteggiata né pubblicata. Solo in coda: da fare dopo il **«procedi»**.

- **Dove oggi si decide che una data manca**: `dsStato(m,k)` e `dsAttesa(m,k)` in `43-dashboard.js` (copertura delle date d'incontro, stati `pub`, `man`, `sor`, `pro`, `no`), `dsScoperte`/`dsDaFare` (voce «Da fare» e notifiche) e il riquadro Programmazione della Dashboard.
- **Idea**: nuovo stato «nessun incontro» (`ni`) per una data e un tipo, scelto dall'utente. Una data con `ni` non è mai «scoperta»: nessuna voce «Da fare», nessuna allerta, nessun avviso nella Dashboard; compare in modo neutro («nessun incontro», con il motivo se indicato). Una data senza incontro ma con un evento già programmato o pubblicato: prevale l'evento (nessun conflitto da segnalare, o avviso lieve).
- **Dove si imposta** (da decidere, vedi domande): dalla Dashboard, sulla casella della data (menu «Nessun incontro in questa data»), e/o dal Calendario; si toglie dallo stesso punto. Opzione per più date insieme (un periodo, per esempio le vacanze).
- **Formato dati**: nuovo elenco nelle impostazioni della comunità nel file dati, per esempio `impost.dash.senza` = `[{d:'AAAA-MM-GG', t:'sab'|'mar', m:'motivo facoltativo'}]` con valore predefinito vuoto (`normDash`), fusione come elenco di impostazioni, aggiornamento di `compatibilita.js` e `sincronizzazione.js`. **Modifica del formato dei dati: da confermare prima.**
- **Domande aperte**:
  1. Vale per una singola data o anche per «tutte le date fino a…» (periodo)?
  2. Un tipo solo (Eucaristia o Parola) o entrambi nello stesso giorno?
  3. Chiedere un motivo («altro evento: …») o solo la spunta?
  4. Le date passate possono essere segnate (per far quadrare la copertura)?
  5. Il ritmo della Parola (martedì alterni) e le serie devono saltare quelle date quando si programma?
- **Test**: data segnata → nessuna voce «Da fare» né allerta, Dashboard con stato neutro; data tolta → torna scoperta; evento già pubblicato in una data segnata; serie; compatibilità del file dati.

## Specifica: contatori d'uso (v0.87, fatta: opzione 1)

Richiesta dell'utente (dicembre 2026): contatori per vedere come, quando e quanto viene usato il programma. Solo in coda: da fare dopo il **«procedi»** e dopo le risposte alle domande, perché tocca la regola «nessun dato fuori dal dispositivo» e la privacy.

- **Vincoli da rispettare**: `index.html` non contiene dati né chiama servizi propri; nomi e dati dei fratelli non escono mai dal dispositivo (GDPR art. 9); le sole richieste esterne ammesse sono quelle già elencate in `CLAUDE.md`. Con più comunità (anche 90 responsabili, ognuno con il proprio Drive) un conteggio centrale richiederebbe un servizio esterno: oggi non esiste.
- **Opzioni** (da scegliere):
  1. **Contatori sul dispositivo, visibili all'utente**: numero di accessi, giorni di uso, funzioni usate (sorteggi, pubblicazioni, serie, portale), ora del giorno, dispositivo (telefono o computer). Nessun invio; scheda «Uso» in Impostazioni con esportazione volontaria. Nessuna modifica alla regola sui dati. **Preferita come base.**
  2. **Statistiche gratuite di GitHub** (Insights → Traffic: visite e cloni del repository, 14 giorni): nessun codice, ma conta solo le aperture della pagina, non l'uso dentro l'app.
  3. **Invio anonimo e volontario di conteggi** (opt-in) a un servizio: richiede un indirizzo esterno, un'eccezione scritta a `CLAUDE.md` e un'informativa. Solo se serve davvero una visione d'insieme tra comunità.
- **Cosa si conterebbe** (senza alcun dato personale): sessioni e durata, funzioni usate, errori e avvisi mostrati, versione, tipo di dispositivo; mai nomi, indirizzi, date degli incontri, contenuto degli eventi.
- **Domande aperte**: a chi servono i dati (a ogni responsabile per la propria comunità, o all'autore per tutte)? Opt-in o sempre attivo? Conservazione (ultimi 90 giorni)? Formato nel file dati o solo sul dispositivo (se nel file dati: modifica del formato)?

## Specifica: revisione del salvataggio (v0.74, v0.74.1 e v0.74.2, fatta)

Richiesta dell'utente (dicembre 2026): con l'accesso a Google, caricando un CSV dell'elenco dei fratelli **non risulta salvato su Drive**; il sistema di salvataggio va rivisto seriamente e le Impostazioni di file e salvataggi rese più semplici e sicure. Solo in coda: **«procedi»** dopo le risposte alle domande, e **bozze da approvare** per la schermata (come per la v0.70).

**Requisiti dell'utente**
1. **Un solo file per account**: l'account punta sempre e soltanto a un unico file dati, rinominato col nome della comunità (si rinomina quando cambia il nome).
2. **Verifica dell'aggancio**: un indicatore (puntatore) dice se il programma è agganciato correttamente a quel file o no.
3. **Salvataggio automatico a ogni modifica** quando il file è agganciato; tasti di salvataggio e di sovrascrittura ben distinti.
4. **Interruttore del salvataggio automatico** (attiva/disattiva).
5. **Dopo l'importazione di un CSV esterno** il salvataggio automatico si **sospende**: l'utente sta controllando il CSV. Per usare quel CSV al posto del salvataggio serve un **tasto dedicato di sovrascrittura**.
6. **Avviso rosso in alto** («barra degli avvisi») finché il salvataggio automatico è sospeso o disattivato.

**Stato attuale (letto nel codice)**
- Salvataggio automatico già presente: `pianificaAuto` (300 ms dopo ogni modifica) → `salva('auto')`; stati dell'indicatore `#ind`: Salvato, Da salvare, Salvataggio…, Sospeso (`G.pausa`), Non salvato (`G.errSalva`, con nuovi tentativi). Non esiste un interruttore.
- File: `nomeFile()` genera il nome, `fileDati()` elenca i file JSON della cartella `Tesseract/SAVE`; se ce ne sono più di uno `riconciliaFile` chiede quale usare; `adottaFileComparso` sospende il salvataggio se compare un file nuovo. Nessuna verifica periodica dell'aggancio né rinomina quando cambia il nome della comunità.
- Prova in locale con Drive simulato: l'importazione CSV con «Sostituisci» a file agganciato **viene salvata** (PATCH sul file). Il caso dell'utente è quindi un altro (da chiarire: stato dell'indicatore dopo l'importazione, sequenza esatta, contenuto della cartella su Drive).
- Attenzione: l'importazione «Sostituisci» azzera la serie in corso e la lavagna (`serieAzzera`); non tocca luoghi, storico e impostazioni.

**Piano proposto** (tre versioni contigue, un lotto)
- **v0.74**: file unico col nome della comunità (migrazione: rinomina del file esistente, i duplicati si propongono come backup), indicatore dell'aggancio con verifica all'accesso, prima di ogni salvataggio e ogni pochi minuti (file presente, nome, account, ultima modifica), avviso rosso se non agganciato.
- **v0.74.1**: interruttore del salvataggio automatico (sul dispositivo), sospensione automatica dopo un'importazione CSV, avviso rosso persistente con i comandi «Usa questi dati e sovrascrivi» (con backup di sicurezza e conferma a due passaggi), «Annulla l'importazione» (ricarica da Drive) e «Riprendi il salvataggio automatico».
- **v0.74.2**: Impostazioni di file e salvataggi semplificate (bozze a confronto): stato, file agganciato, interruttore, comandi principali; il resto (backup, recupero, cartelle, esportazioni) in «Avanzate».

**Domande aperte**
1. Nome del file: `TesserACT_<Comunità>.json`? Se la comunità non ha un nome, `TesserACT_Comunità.json`?
2. L'interruttore vale per il dispositivo o per l'account (nel file dati: modifica del formato)? Proposta: dispositivo.
3. La sospensione dopo l'importazione vale per «Sostituisci» e «Aggiungi», o solo per «Sostituisci»? Proposta: per entrambe.
4. Per «Annulla l'importazione»: ricaricare i dati da Drive, o usare l'annullamento (`annullaDati`)? Proposta: ricaricare da Drive.
5. Gli altri file nella cartella (duplicati, copie) si spostano in `Backup` con conferma?
6. Il file locale (senza Google) resta com'è (si scarica con «Salva con nome»)?

**Verifica del salvataggio (lotto 19, 14/12/2026, solo lettura del codice; nessuna modifica)**

Causa più probabile del caso dell'utente (confidenza circa 75%): i file sono stati eliminati su Drive **mentre la pagina era aperta**. Il programma resta agganciato all'identificativo del file (`G.fileId`) e non controlla mai se il file è nel cestino: `driveMod` e `driveScrivi` funzionano anche su un file cestinato (Drive lo consente), quindi l'importazione del CSV viene scritta **nel file nel cestino** e l'indicatore mostra «Salvato». Lo stesso vale per le cartelle: gli identificativi risolti restano in memoria (`CC` in `18-google-drive.js`) per tutta la sessione, e quelli scelti a mano (`S.impost.drive`) per sempre, senza verifica; backup e file nuovi possono finire in cartelle cestinate. Con la pagina ricaricata dopo l'eliminazione il salvataggio funziona (riprodotto con Drive simulato: cartelle e file ricreati). Il registro diagnostico della v0.72.7 lo conferma o lo smentisce alla prossima prova: la richiesta `PATCH drive-upload files/…xxxx` con esito ok dopo l'eliminazione.

Punti deboli trovati
1. **Aggancio mai verificato**: nessun controllo di `trashed`, del nome, della cartella o dell'account del file agganciato; nessuna verifica periodica. Rimedio: leggere `trashed,name,parents,modifiedTime` al posto del solo `modifiedTime` prima di ogni scrittura (stessa richiesta, nessun costo in più) e all'accesso; se il file è cestinato o spostato → sgancio, avviso rosso, scelta «Ricrea il file» / «Recupera dal cestino».
2. **Cartelle in cache senza verifica** (`CC`, `S.impost.drive`): stessa verifica alla prima scrittura di ogni sessione e dopo un errore 404.
3. **«Salvato» senza file**: dopo un accesso senza file dati (elenco vuoto) l'indicatore dice «Salvato» anche se su Drive non esiste nulla; il file nasce alla prima modifica. L'indicatore deve distinguere «nessun file».
4. **Importazione CSV e «Apri dal dispositivo» scrivono subito su Drive** (con backup di sicurezza): è il contrario del requisito 5; «Apri dal dispositivo» salta anche la fusione (`G.forza`).
5. **Sessione scaduta**: dopo un'ora il token si rinnova in silenzio; se il rinnovo non riesce (telefono, finestre bloccate) i salvataggi si fermano con un banner «Riconnetti» e i tentativi continuano a vuoto ogni 60 s. Con l'app «In prova» Google chiede di nuovo il consenso ogni 7 giorni.
6. **File ignorati per nome**: `RE_NOME` considera solo `TesserACT*.json`; una copia fatta da Drive («Copia di TesserACT.json») o rinominata nella cartella dati è invisibile, quindi niente avviso di duplicato.
7. **Errore senza modifiche**: con `G.errSalva` e nessuna modifica pendente l'indicatore torna «Salvato» (caso raro, ma l'errore sparisce dalla vista).
8. **Due ingressi per gli stessi comandi**: menu file e Impostazioni ripetono 6 comandi con etichette diverse; «Carica dati dimostrativi» è in Impostazioni anche con Google (poi rifiutato).

Pulsanti: valutazione
- **Salva ora** (Ctrl+S): utile come «forza adesso» e per riprendere dopo una sospensione; tenere, solo nel menu file e nell'indicatore.
- **Crea backup ora**: tenere.
- **Apri da Drive…**: con il file unico non ha più senso come «apri»; diventa **«Ricarica da Drive»** (annulla le modifiche locali, serve anche per «Annulla l'importazione»); la scelta tra più file resta solo nella riconciliazione automatica.
- **Recupera da backup…**: tenere.
- **Apri dal dispositivo…**: tenere, ma deve passare dalla sospensione e dalla sovrascrittura esplicita (come il CSV).
- **Salva con nome sul dispositivo…**: tenere, rinominato **«Scarica una copia»** (non cambia l'aggancio).
- **Registro modifiche**, **Rapporto per la segnalazione**: tenere.
- **Cartelle personalizzate** (Impostazioni): fonte di identificativi non verificati e di confusione; proposta: togliere la scelta, cartelle fisse `Tesseract/…` cercate per percorso; in alternativa verificarle a ogni sessione.
- **Dati dimostrativi** (due pulsanti): nascondere con Google collegato; uno solo con il numero di fratelli.

Strada consigliata (lotto 20, ordine di valore)
1. **v0.74 — aggancio sicuro**: verifica del file prima di ogni scrittura e all'accesso (cestino, nome, cartella), verifica delle cartelle, indicatore a quattro stati (agganciato e salvato, modifiche da salvare, salvataggio sospeso, **non agganciato** in rosso) e avviso rosso con il comando che risolve. Risolve il caso dell'utente. Rischio basso, nessuna modifica al formato.
2. **v0.74.1 — sospensione dopo importazione**: CSV e «Apri dal dispositivo» sospendono il salvataggio automatico; avviso rosso con «Usa questi dati e sovrascrivi», «Ricarica da Drive», «Riprendi». Interruttore del salvataggio automatico sul dispositivo.
3. **v0.74.2 — file col nome della comunità e Impostazioni semplificate**: `TesserACT_<Comunità>.json` con rinomina, comandi ridotti e senza doppioni, cartelle fisse, bozze da approvare prima.
Le domande aperte sopra restano valide; si aggiunge: 7. Togliere la scelta delle cartelle personalizzate? (proposta: sì).

**Nuovo progetto dell'utente (14/12/2026): bozza, backup a rotazione, anteprima dei backup** (sostituisce i requisiti 4–5 e il piano sopra dove in conflitto; domande aperte in fondo)
- Causa dei molti backup nello stesso giorno: ogni operazione «distruttiva» crea un backup di sicurezza (`backupSicurezza`: importazione CSV «sostituisci», «Apri dal dispositivo», recupero, unione dei contatti, moduli compilati, file comparso), senza limite né pulizia. Più il manuale e il mensile.
- **Due modi di lavoro**: «File della comunità» (agganciato, salvataggio automatico) e **«Bozza»** (non agganciata). Importazione CSV, «Apri dal dispositivo» e «Apri un backup» aprono sempre una bozza: salvataggio automatico spento da solo, fascia rossa fissa «Bozza: non viene salvata in <Comunità>», bozza conservata sul dispositivo. Comandi: «Torna al file della comunità» (scarta), «Scarica la bozza», «Sostituisci il file della comunità con la bozza» (backup di sicurezza, due conferme, la seconda col nome della comunità da digitare). Ritorno al file: messaggio evidente «Salvataggio automatico ripreso su <Comunità>».
- **Indicatore in alto**: nome della comunità (= nome del file) e stato: verde salvato, giallo in corso o da salvare, rosso bozza, non agganciato o errore.
- **Backup a rotazione** (cartella `Tesseract/Backup`, nomi leggibili e ordinabili, es. `<Comunità> · giornaliero · 2026-12-14.json`): giornaliero al primo accesso del giorno (ultimi 7), settimanale (ultimi 8), mensile (ultimi 12), di sicurezza (ultimi 10); i più vecchi vanno nel cestino di Drive (30 giorni di ulteriore margine). Le versioni del file conservate da Drive restano un livello in più.
- **Backup: anteprima separata dal ripristino**: «Apri un backup» lo carica come bozza in sola consultazione; il ripristino è il comando «Sostituisci» della bozza.
- **Copia sul dispositivo**: promemoria ogni 30 giorni dall'ultima «Scarica una copia», rinviabile.
- «File e salvataggi»: file agganciato con percorso, ultimo salvataggio, backup per tipo con data, ultima copia sul dispositivo; testi esplicativi.
- **Nome del file sempre uguale al nome della comunità** (richiesta dell'utente, 14/12/2026): a ogni cambio del nome (anche per fusione con un'altra comunità) il file su Drive si rinomina subito (aggancio per identificativo, quindi la rinomina non sgancia nulla; gli altri dispositivi leggono il nome nuovo alla verifica dell'aggancio). Verifica all'accesso: se nome del file e nome della comunità differiscono, si rinomina. I backup già creati conservano il nome dell'epoca (sono storici); il cambio di nome si registra nel Registro modifiche e nel registro diagnostico. Domanda 12: rinominare anche i backup esistenti? Proposta: no.
- **Risposte dell'utente (14/12/2026)**: accettate tutte le proposte (domande 1–12): file `TesserACT_<Comunità>.json` rinominato col nome; niente interruttore manuale (decide la modalità); bozza per CSV, «Apri dal dispositivo» e backup; annullamento = «Torna al file della comunità»; duplicati spostati in Backup con conferma; file locale senza Google invariato; cartelle personalizzate tolte; giornalieri 7; conferma col nome della comunità; promemoria della copia ogni 30 giorni; backup esistenti non rinominati.
- **Colori dell'indicatore (decisione dell'utente)**: verde = tutto salvato; giallo = salvataggio in corso o modifiche in attesa; **blu/azzurro = bozza** (non si lavora sul file della comunità: non è un errore); **rosso = problema** (connessione, errore di Drive, sessione scaduta, file non agganciato). Mai il solo colore: sempre testo e icona.
- Domande: 8. giornaliero unico sovrascritto (proposta dell'utente) o ultimi 7 (proposta)? 9. conferma digitando il nome della comunità? 10. interruttore manuale del salvataggio automatico oltre alla bozza (proposta: no, lo stato lo decide la modalità)? 11. promemoria della copia: 30 o 90 giorni?

## Specifica: riordino dei comandi (v0.75, dopo la v0.74)

**Metodo del lotto 25 (21/12/2026)**: si segue la skill `principi-claudio` (manuale 1.4 dell'utente) con il metodo R1–R7: R1 revisione indipendente con schermate ai quattro profili di C16 (390×844 e 844×390, 1366×768, 1920×1080, 2560×1440) nei temi; R2 simulazione dei percorsi frequenti (sorteggio e pubblicazione della Parola, sorteggio dell'Eucaristia, modifica di un fratello, nuovo evento) e di quello più rischioso (salvataggio e file della comunità), con clic e passaggi contati; R3 skill `impeccable` (critique e audit in modalità Operate) e `web-design-guidelines`; R4 sistema grafico; R5 bozze a confronto da approvare; poi codice (R6) e collaudo (R7). Ogni criticità cita la regola (C, N, I). Scarti già noti dai principi: C01 è già a 600 ms (`TIP_MS`). **Eccezione registrata (decisione dell'utente, 21/12/2026)**: C07 (quattro livelli di luminosità) non si applica, perché i sei temi di colore bastano. Decisioni: risultati e bozze in una pagina privata scelta dal programmatore; motivo della barra d'intestazione dopo il lotto.

Richiesta dell'utente (14/12/2026): poca coerenza tra salvataggio dei dati (Drive), importazione ed esportazione dell'elenco (CSV, Excel, PDF) e del calendario; comandi sparsi tra Impostazioni, Elenco e menu file.
- Principio: **ogni comando sta dove sta il suo oggetto**. Menu file = solo il file della comunità (stato, salva, backup, bozza, copia sul dispositivo, registri). Elenco = importa ed esporta l'elenco (CSV, Excel, PDF). Calendario = importa ed esporta il calendario (ICS, Google Calendar, recupero dello storico). **Impostazioni = solo preferenze, nessuna azione** (al più un collegamento al posto giusto).
- Parole fisse: «Salva/Backup» solo per il file della comunità; «Importa/Esporta» solo per elenco e calendario; «Pubblica» solo verso Google Calendar e il portale.
- Primo passo: inventario di tutti i comandi (dove sono, cosa fanno, doppioni) da approvare; poi bozze; si valuta l'accorpamento con la revisione grafica (v0.70).

## Specifica: raccolta dati ridotta (v0.76, fatta come v0.79)

Richiesta dell'utente (14/12/2026): oggi la raccolta dei dati dai fratelli ha troppe opzioni, in parte inutilizzate. Si tiene **una sola via**: il **modulo HTML** (`modulo.html`).
- Si **scarica il modulo** da mandare al fratello; il fratello lo compila e rimanda il testo (file `.txt` o testo incollato).
- Due modi di caricare la risposta: **«Carica il file di testo»** e **«Incolla il testo»**; entrambi passano da «Analizza» e controllo prima di «Salva nell'elenco» (flusso già esistente di `07-condividi-modulo.js`).
- **Da togliere**: ricevitore Google (`Ricevitore_Tesseract.gs`, impostazioni del ricevitore, controllo delle risposte, raccolta online con link, codice e scadenza), «Copia testo» come via di invio (da confermare), le voci di menu e Impostazioni collegate, i relativi test. L'importazione da Tally resta come strumento a parte (`tools/tally-csv.js`).
- Rischi: i file dati salvati con le impostazioni del ricevitore devono continuare ad aprirsi (si ignorano i campi, nessuna perdita); `MODULO_HTML` deve restare uguale a `modulo.html`; il vincolo «nessun indirizzo del ricevitore nel codice» decade con il ricevitore.
- Domande: 1. «Copia testo» (testo del modulo incollato in un messaggio) si toglie anch'esso? Proposta: sì. 2. `Ricevitore_Tesseract.gs` si elimina dal repository o si sposta in una cartella `archivio/` fuori dalla build? Proposta: archivio, per poterlo riprendere con la raccolta futura. 3. Il fratello rimanda il testo anche per email dal modulo (apertura del programma di posta)? Proposta: solo copia e file.

## Specifica: luoghi nelle case e colori predefiniti (v0.76.1, fatta come v0.79.1)

- **Luogo «Case dei fratelli»**: un luogo speciale della comunità, **senza indirizzo**, che indica che l'incontro si tiene nelle case; la casa del singolo incontro si scrive di volta in volta (non si gestiscono case in elenco). Si sceglie come qualsiasi luogo nel sorteggio e nell'evento; nel testo dell'evento compare «Case dei fratelli» (e il testo libero della casa, se scritto). Niente geocodifica, niente pin sulla mappa. Nuovo campo nel luogo: va in `normP`/`caricaDati` con valore predefinito e in `compatibilita.js`.
- **Colori e simboli predefiniti** (`evStile0`, `40-colori-simboli.js`; oggi: sabato rosso con persone, martedì blu con pacco, compleanno giallo con torta, figli arancione con palloncino): Eucaristia (sorteggio unico) **verde scuro** (basilico) con **chiesa**; Parola **verde chiaro** (salvia) con **casa**; compleanni **rosso** (pomodoro) con **torta**; compleanni dei figli **arancione** con **palloncino**. Vale per i nuovi eventi e per quelli senza scelta della comunità; le scelte già fatte in `S.impost.calStile` non cambiano; gli eventi già pubblicati si aggiornano solo con «Applica agli eventi già pubblicati…». Nota: il rosso è anche il colore dei problemi dell'indicatore di salvataggio, ma sono schermate diverse (Google Calendar e app).
- Domanda: il simbolo della chiesa e della casa per **Eucaristia e Parola** si lega al tipo di incontro, o al luogo scelto (casa → simbolo casa)? Proposta: al tipo.

## Specifica: scheda «Bozze» nel Sorteggio (v0.81, fatta)

Richiesta dell'utente (14/12/2026, sessione 9): nel Sorteggio, accanto a Gruppo unico, Distribuzione e Serie, una scheda dedicata alle bozze salvate, con l'elenco, un'anteprima dei fratelli e tutti i comandi di gestione. Oggi (v0.78) le bozze stanno in una finestra «Bozze» con righe di testo (apri, rinomina o cambia data, pubblica, elimina): nessuna anteprima e nessun confronto.
- **Posto**: quarto pulsante del selettore `#srt-mode`, «Bozze» con il numero (la scheda non è un tipo di sorteggio: a destra, separata). Il pulsante «Bozze» della barra e i rimandi di Dashboard e Calendario aprono questa scheda (con la data filtrata e la bozza evidenziata); la finestra della v0.78 si toglie.
- **Elenco a schede (card)**, raggruppate per data prevista (prima le prossime, poi quelle senza data, poi le passate, attenuate). Le bozze dello stesso incontro e della stessa data stanno affiancate come **alternative A, B, C**. La serie compare come card a sé.
- **Card**: titolo, tipo (sigla e colore dell'incontro), data, numero di fratelli e di gruppi, «modificata il» (`t`), avvisi di `bozzaVerifica` (fratelli non più nell'elenco o non attivi). **Anteprima**: gruppi con i nomi (solo `nome`, marito prima della moglie, sigle dei ruoli come sulla lavagna), chiusa per impostazione e apribile; su schermi larghi una riga di riepilogo per gruppo (referente e numero).
- **Comandi della card**: «Apri sulla lavagna» (comando principale: passa alla scheda del tipo e carica la bozza, con la fascia «Bozza aperta: … · Aggiorna la bozza · Torna alle bozze»); «Pubblica…» (flusso esistente, con l'avviso sulle alternative); menu «Altro»: Rinomina e cambia data, Duplica, Copia il testo dei gruppi (per i corresponsabili, stesso testo dell'evento), PDF della bozza, Elimina (con conferma).
- **Confronta** (solo con due o più alternative): vista a colonne delle alternative con i fratelli che cambiano evidenziati (presenti in una sola, spostati di gruppo, referente diverso).
- **Filtri**: Tutte, Gruppo unico, Distribuzione, Serie; «Mostra le passate». Stato vuoto: spiegazione e rimando a «Salva in bozza».
- **Telefono**: una colonna, alternative una sotto l'altra con l'etichetta A, B; confronto a righe.
- **Formato dei dati**: nessuna modifica (`S.bozze` ha già titolo, data, `cre`, `t`); «Duplica» crea una bozza nuova con il flusso di `bozzaSalva`. Fusione invariata.
- Rischi: il selettore `#srt-mode` comanda oggi `S.mode` (sab, mar, serie) in molti punti: la scheda «Bozze» non deve diventare un quarto tipo di sorteggio (stato separato, nessun effetto su lavagna, pesi e pubblicazione). Coordinamento con il lotto «Comandi e grafica» (v0.75 e v0.70): i comandi delle bozze nascono già secondo le regole (comando principale a sinistra, «Altro»).
- Domande: 1. Anteprima aperta o chiusa all'apertura della scheda? Proposta: chiusa, con una riga di riepilogo per gruppo; aperta se le bozze sono al massimo 3. 2. «Confronta» in questa versione o dopo? Proposta: in questa, in forma semplice. 3. Testo e PDF della bozza per i corresponsabili? Proposta: sì (si riusano il testo dell'evento e il PDF esistente). 4. La finestra «Bozze» della v0.78 si toglie? Proposta: sì, tutto nella scheda. 5. Posto nel piano: nuovo lotto 24 subito (il Calendario di gestione passa a lotto 25, v0.82) oppure insieme al lotto «Comandi e grafica»? Proposta: lotto 24 subito, perché il codice delle bozze è recente.
- **Risposte dell'utente (14/12/2026, sessione 9)**: 1. anteprima chiusa (riga di riepilogo per gruppo). 2. «Confronta» subito, in forma semplice. 3. sì, testo dell'evento e PDF esistenti. 4. sì, la finestra si toglie. 5. lotto 24 subito.

## Specifica: programmazione della serie dal calendario (v0.84.4, fatta)

Richiesta dell'utente (14/12/2026, sessione 9). Oggi (`37-serie.js`) la serie parte con `SER_MIN` righe senza data (`serieNuova`), il calendario (`serieCal`) compare solo quando c'è almeno una data e copre i mesi delle date; il clic su un giorno dà la data alla prima riga senza data o aggiunge un sorteggio; fuori dai giorni d'incontro chiede il tipo; l'ordine si cambia trascinando o con «Ordina per data».
- **Calendario subito visibile**, dal mese corrente e il successivo; pulsanti ‹ › per i mesi precedenti e successivi. **A PC** i mesi occupano tutto lo spazio libero (quanti ne stanno, almeno 2).
- **Si parte con 0 sorteggi.** Ogni tocco su un giorno aggiunge un sorteggio in quella data: sorteggio unico nel giorno dell'Eucaristia, distribuzione nel giorno della Parola; in un altro giorno il tipo resta **vuoto** (da scegliere nella riga).
- **Giorni senza incontro** (`pause`, v0.82) evidenziati nel calendario. I giorni in cui non si può preparare non si selezionano e compare un avviso con il motivo.
- **Elenco dei sorteggi sempre in ordine di data**, riordinato da solo.
- **Risposte dell'utente**: fuori dai giorni d'incontro resta la finestra che chiede il tipo (quindi nessun sorteggio senza tipo). 1. Non selezionabili: giorni passati, giorni senza incontro, giorni con un evento dello stesso incontro. 2. Il tocco su un sorteggio lo seleziona per spostarlo; «Togli» nella riga. 3. Sempre due mesi affiancati (mese corrente e successivo), ‹ › per scorrere di un mese; a PC i due calendari grandi, su tutto lo spazio lasciato dal pannello dei sorteggi. 4. «Ricomincia» riporta a 0 sorteggi.

## Specifica: ribilanciamento della frequenza media dei gruppi (v0.84.8, fatta)

Richiesta dell'utente (14/12/2026, sessione 9). Nuova opzione per tutti i tipi di sorteggio (gruppo unico, distribuzione, serie): a sorteggio finito, il programma confronta la frequenza media dei gruppi (`fmGruppo` in `38-frequenza.js`, rosso se z < −`FM_Z`, verde se z > `FM_Z`) e prova a ribilanciare i gruppi rossi scambiando unità (fratello singolo o coppia) con i gruppi verdi, poi con quelli in linea.
- **Distribuzione**: scambi tra i gruppi della stessa sera.
- **Gruppo unico**: un solo gruppo; il «verde» è chi è ancora da preparare e non estratto: scambio di un'unità del gruppo con una di loro.
- **Serie**: scambi tra i gruppi unici della serie non bloccati a fine ciclo e, in ogni distribuzione, tra i suoi gruppi.
- Uno scambio si accetta solo se: restano soddisfatti tutti i vincoli (`criteri`: ruoli, referente, auto, ecc.; `integrita`), non tocca unità col lucchetto né il referente scelto, le dimensioni restano nella tolleranza, il peso degli abbinamenti (`pesoGruppo`) non peggiora oltre una soglia, e la dispersione delle medie diminuisce. Si ferma quando non ci sono più rossi o nessuno scambio migliora.
- Messaggio finale con il numero di scambi e le medie prima e dopo; nessun gruppo cambia se nulla migliora.
- Proposte (da confermare): opzione nei parametri di ciascun tipo, spenta per impostazione, salvata con gli altri parametri; obiettivo: prima togliere i rossi, poi ridurre lo scarto tra il gruppo più debole e il più forte.
- Rischi: nel gruppo unico, prendere i più assidui ora lascia i più deboli per la fine del ciclo (gli ultimi gruppi tendono a essere rossi); ogni scambio riduce la casualità e può rimettere insieme fratelli che hanno preparato insieme di recente (per questo il vincolo sul peso). Verifica con la simulazione di 3 anni di `peso.js`.
- Test: nuovo `tests/ribilancia.js` (nessun vincolo violato su molte estrazioni, nessun rosso quando è possibile, lucchetti e referente intatti, opzione spenta = sorteggio invariato).
- **Risposte dell'utente (14/12/2026)**: 1. niente opzione: solo un comando separato, attivato a mano quando serve. 2. entrambi gli obiettivi, nell'ordine proposto. 3. gruppo unico solo se rosso. 4. sì. In più: anteprima con gli stessi bigliettini dei gruppi cambiati e gli spostamenti evidenziati; conferma, annulla o «Riprova».

## Specifica: frequenza media nella costruzione dei gruppi (v0.85, fatta)

Richiesta dell'utente (14/12/2026, sessione 9), dopo la v0.84.9. Opzione nei parametri di Gruppo unico e Distribuzione (vale anche nella serie): durante la costruzione, i gruppi la cui frequenza media si scosta dalla media della comunità oltre una soglia scelta vengono scartati. Effetto sulla casualità misurato dall'indice «Casualità» (la verifica simula le stesse funzioni con gli stessi parametri).
- Soglie: proposta 10, 15 e 20% della media della comunità (scala 1–4, media circa 2,9: ±0,29, ±0,44, ±0,58). Stima su una comunità come quella dimostrativa, gruppo di 10 su 60: un gruppo casuale esce dalla fascia circa 1 volta su 5 con il 10%, 1 su 16 con il 15%, 1 su 100 con il 20%. L'utente aveva indicato 10/20/30%: il 30% non scarterebbe quasi nulla.
- Gruppo unico: tra i gruppi costruiti (`PESO_K`, aumentato se serve) si tengono quelli nella fascia, poi si sceglie col peso degli abbinamenti; se nessuno è nella fascia, il più vicino, con un messaggio.
- Distribuzione: più distribuzioni costruite, si tengono quelle con tutti i gruppi nella fascia, poi peso; se nessuna, quella con lo scarto minore, con un messaggio.
- Rischio comune a ogni bilanciamento (anche «Ribilancia»): i più assidui preparano meno spesso tra loro. Mitigazione: fascia invece di ottimo (dentro la fascia resta il caso), peso degli abbinamenti nel tempo; verifica con la simulazione di 3 anni (`tests/peso.js`) misurando quante coppie di assidui non preparano mai insieme, con e senza opzione.
- Domande aperte: soglie; comportamento se nessun gruppo è nella fascia; «Ribilancia» con l'opzione attiva si ferma alla fascia (meno scambi) invece di ridurre lo scarto al minimo.
- **Decisioni (14/12/2026)**: l'utente ha notato che una percentuale più bassa bilancia di più, contro l'intuito: il comando usa livelli (Spenta, Lieve 20%, Media 15%, Forte 10%), con una descrizione breve di cosa fa e dei rischi (fratelli che partecipano più assiduamente). Il resto come proposto. Misura sui dati dimostrativi: le stime iniziali erano ottimiste (gruppo unico di 7: scarto mediano 12%, con «Forte» oltre metà dei gruppi casuali scartati); coppie di assidui nello stesso gruppo della distribuzione da 5,9% a 4,7% con «Forte».

## Specifica: «Nessun incontro» dalla programmazione della serie (v0.85.2, fatta)

Richiesta dell'utente (19/12/2026). Nella programmazione della serie, il menu del tipo di ogni riga (Gruppo unico, Distribuzione) ha una terza voce «Nessun incontro»: la riga esce dai sorteggi e quel giorno diventa un giorno senza incontro (`S.pause`, v0.82), così la serie programma anche i giorni in cui non si prepara.
- Domande: 1. Il segno vale per l'incontro della riga (Eucaristia o Parola)? Proposta: sì, solo quello. 2. Il segno si scrive subito nei dati del calendario, come dal Calendario? Proposta: sì, con un messaggio; resta anche se la serie si ricomincia. 3. Tocco su un giorno tratteggiato del calendario della serie: si chiede se togliere il segno (oggi è rifiutato con un avviso). Proposta: sì. 4. Motivo del giorno senza incontro? Proposta: nessuno qui, si aggiunge dal Calendario.
- **Risposte dell'utente (19/12/2026)**: proposte 1–4 accettate («procedi»).
- Test: `tests/serie.js` e `tests/pause.js`.

## Specifica: abbinamenti con gli incontri programmati (v0.89, fatta)

Segnalazione dell'utente (19/12/2026): con gli incontri pubblicati nel futuro la tabella degli abbinamenti della Dashboard sparisce («Nessun incontro con i gruppi nel periodo…»). Oggi `calcola` (`29-abbinamenti.js`) e `coprepPesi` (`15-sorteggio-motore.js`) escludono gli eventi con data futura; la marcatura del ciclo invece li conta.
- Gli incontri pubblicati con data futura (programmati) contano negli abbinamenti e nel sorteggio pesato; nella tabella la data futura si legge «programmato il …».
- Risposta dell'utente: le tabelle degli abbinamenti (riquadro della Dashboard e scheda Abbinamenti) sono **sempre visibili**, anche senza dati utili: all'inizio poco affidabili, ma serve vedere chi ha preparato con chi anche dopo un solo incontro. Senza incontri: valori a 0.
- Interruttore «Includi gli incontri programmati» nella scheda Abbinamenti, acceso per impostazione.
- Il sorteggio conta sempre gli incontri programmati, indipendentemente dall'interruttore (proposta accettata dall'utente, 19/12/2026).
- Test: `peso.js`, `dashboard.js`, abbinamenti; evento programmato spostato o eliminato.

## Specifica: nome breve e nome di coppia (v0.93, fatta)

Richiesta dell'utente (20/12/2026): nomi abbreviati senza omonimi, ricalcolati a ogni inserimento, modifica o cancellazione, usati nei testi del calendario; per le coppie il nome di coppia («Massimo e Francesca») senza lettere del cognome se nessun'altra coppia ha gli stessi due nomi.
- Oggi: `sigleMappa` (`38-frequenza.js`) già ricalcolata sui fratelli attivi; `siglaU` unisce le sigle singole («Massimo e Francesca T.»).
- Risposte (20/12/2026): marito poi moglie (come oggi); coppia omonima: lettere del cognome sul nome omonimo, su uno o su entrambi; colonne «Nome breve» e «Nome di coppia» nascoste per impostazione e **modificabili** (valore scritto a mano conservato nel file, vuoto = automatico); solo fratelli attivi; nome di coppia anche nel portale.
- Opzione nelle Impostazioni (aggiunta dell'utente): nome breve e nome di coppia in calendario, portale e bigliettini; spenta = nomi estesi. Predefinito: **accesa** (risposta dell'utente, 20/12/2026, «Accesa, procedi»).
- Da fare insieme: riconoscimento dei nomi di coppia e dei nomi scritti a mano nella rilettura dal calendario (`analizzaTesto`); avviso se un nome scritto a mano coincide con un altro.

## Specifica: prima il nome, poi il cognome (v0.92.1, fatta)

Richiesta dell'utente (20/12/2026): nell'Elenco, vista «Base» e scheda Fratelli, prima il nome poi il cognome; in generale sempre prima il nome.
- Punti trovati: Elenco «Base» (colonne `PR_BASE`: cognome, nome) e card su telefono (`<b>cognome</b> nome`, `04-elenco.js`); Figli (colonna «Cognome della famiglia» prima del nome); scelta del fratello (`10-date.js`, `fm-r`); compleanni (`10-date.js`, `41-compleanni.js`); PDF della mappa (`13-mappa-pdf.js`); menu di importazione dal calendario (`24-calendario-scambio.js`); etichette delle tabelle degli abbinamenti (`29-abbinamenti.js`, «Rossi M.»).
- Proposta: ordinamento predefinito invariato (per cognome); «Compatta» invariata (una riga per famiglia con il cognome in testa); vista «Base» già salvata riordinata una volta.
- **Risposte dell'utente (20/12/2026)**: «Mario R.» negli abbinamenti sì; «Compatta» con il cognome della famiglia in testa sì («procedi»). Coppie: «Mario e Anna R.» con lo stesso cognome, altrimenti «Mario R. / Anna B.».

## Specifica: luogo degli incontri nel portale (v0.92, fatta)

Segnalazione dell'utente (19/12/2026): nel portale manca il luogo dell'incontro. Oggi `portLuogo` (`44-portale.js`) scrive il luogo solo se il testo coincide con un luogo della comunità (nome, nome + indirizzo, indirizzo) o è «Nelle case» (regola del portale: mai indirizzi). Casi senza luogo: luogo vuoto (gruppo unico della serie, predefinito dalla v0.88); luogo scritto a mano («Altro luogo…»); luogo cambiato in Google Calendar, che riscrive l'indirizzo per esteso; portale non ancora aggiornato.
- Proposte: riconoscere il luogo anche quando il testo comincia con il nome di un luogo della comunità o ne contiene l'indirizzo riscritto da Google (si mostra solo il nome); nella pubblicazione, avviso accanto al luogo scritto a mano: «non comparirà nel portale: aggiungilo ai luoghi» con il comando per aggiungerlo.
- Domande: quale caso; se mostrare anche i luoghi scritti a mano (rischio: indirizzi di case private nel portale).
- Precisazione dell'utente (19/12/2026): manca il luogo d'incontro che invece è pubblicato nel calendario; vuole il luogo e un link che apra Google Maps o il navigatore. Contrasta con la regola «mai indirizzi» del portale (`CLAUDE.md`): serve un'eccezione esplicita. Proposta: indirizzo e link (`https://www.google.com/maps/search/?api=1&query=…`, con le coordinate del luogo se georeferenziato) per i luoghi della comunità che non sono case private; per le case dei fratelli e i luoghi scritti a mano solo su scelta esplicita.
- **Decisione dell'utente (19/12/2026)**: nessun filtro («qui vengono messi luoghi pubblici: chiese, oratori, parrocchie»). Fatto: `portLuogo` restituisce il testo (200 caratteri), `portMappa` la ricerca per Maps (coordinate del luogo della comunità, altrimenti nome + indirizzo o il testo; nulla per «Nelle case»), campi `l` e `q`; `portale.html` `luogoHtml` con i link `maps/search` e `maps/dir`. Eccezione annotata in `CLAUDE.md`.

## Specifica: impostazioni del portale legate all'account Google (v0.91.1, fatta)

Segnalazione dell'utente (19/12/2026): portale trovato attivo nell'account della comunità senza ricordare di averlo configurato. Causa probabile: chiave API (`S.impost.google.apiKey`) e configurazione del portale (`S.impost.portale`: `fid`, chiave di cifratura, codice) stanno nelle impostazioni del browser (`localStorage`, `tesseract.impost`), uguali per ogni account. Accedendo con un secondo account sullo stesso browser, `portChiaveCarica` (`44-portale.js`) trova sul suo Drive nessun file di configurazione e vi scrive quella del dispositivo (`portCfgScrivi`); il primo aggiornamento non vede il file del portale dell'altro account (404 con `drive.file`) e ne crea uno nuovo (`portaleAggiorna`: «Il file del portale è stato ricreato»), con un link diverso.
- Proposta: configurazione del portale per account (chiave `G.email`); al cambio di account si carica quella dell'account (o nessuna), mai copiata da un account all'altro. Chiave API: resta del dispositivo (è dell'app, non dell'account) oppure anch'essa per account: da decidere.
- Da verificare anche: cartelle in memoria (`CC` in `18-google-drive.js`, 10 minuti) e `S.impost.drive` al cambio di account.
- Test: due account simulati sullo stesso browser, nessuna scrittura della configurazione dell'uno nel Drive dell'altro.
- **Risposte dell'utente (19/12/2026)**: chiave API del dispositivo, configurazione del portale per account («procedi»). Cartelle (`CC`, `18-google-drive.js`): svuotate all'uscita dall'account; nessun intervento.

## Specifica: filtri del portale esposti con le icone (v0.92, fatta)

Richiesta dell'utente (19/12/2026). Oggi (`portale.html`, `struttura`) la ricerca occupa tutta la riga e le opzioni (giorni senza preparazione, compleanni dei fratelli e dei figli, festività) sono nascoste nel pulsante «Mostra».
- Ricerca più corta; le opzioni diventano pulsanti a icona sempre visibili accanto (acceso/spento), solo quelle attivabili: compleanni dei figli 🎈, dei fratelli 🎂 (o il simbolo del modello del compleanno, se cambiato), più icone per giorni senza preparazione e festività.
- Scorrimento orizzontale (swipe) per passare dalla vista Attività alla vista Mese e viceversa (richiesta successiva, stesso giorno).
- Separatori di settimana nella vista Attività («settimana dal …», `.sett`) nel colore dei mesi (`--acc`, rosso), più evidenti; linee tratteggiate nello stesso colore, più tenue.
- Richiesta successiva (19/12/2026): il nome scelto resta nella casella di ricerca con una X a destra, che toglie la selezione; la riga «Ciao …, non sei tu? Cambia nome» non compare più. Sul calendario del mese lo scorrimento orizzontale cambia mese; fuori dal calendario cambia vista.
- **Risposte dell'utente**: icone ⏸️ e ⭐ sì; filtri per tipo di evento non decisi (non fatti). Pulsanti a icona larghi 34 px (sotto i 44 px consigliati al tocco) per lasciare spazio al nome.
- Domande aperte: icone di giorni senza preparazione e festività; filtri anche per tipo di evento (Eucaristia, Parola, altri) con il simbolo del modello; solo icona o icona con etichetta breve; posizione (stessa riga della ricerca o riga sotto).

## Specifica: tipo di evento libero nella pubblicazione (v0.90, fatta)

Richiesta dell'utente (19/12/2026): «massima flessibilità, sempre». Oggi (`51-modelli.js`, `modelliPer`) la pubblicazione del gruppo unico offre solo i modelli «dal Sorteggio» di tipo Eucaristia (`m-eu-prep`), la distribuzione solo quelli della Parola (`m-par-case`); «Nuovo evento» offre solo i modelli manuali, quindi non «Eucaristia (di preparazione)» né «Parola (nelle case)». Il tipo dell'evento (`sabato`, `martedi`, `altro`) decide i conteggi: giorni d'incontro coperti (Dashboard, Calendario, portale), ciclo, abbinamenti per incontro, peso del sorteggio; circa 40 punti del codice legano `sabato` a un gruppo (`unita`) e `martedi` a più gruppi (`gruppi`).
- Richiesta: gruppo unico predefinito «Eucaristia (di preparazione)», distribuzione predefinita «Parola (nelle case)», ma si può scegliere qualsiasi modello (Parola, Eucaristia, altri). «Nuovo evento»: anche i modelli dell'Eucaristia di preparazione e della Parola nelle case.
- Domande aperte (proposte):
  1. Il modello scelto decide anche l'incontro per cui l'evento conta (Eucaristia, Parola, altro), non solo titolo, colore, orario e luogo. Proposta: sì; un evento «altro» con i gruppi conta negli abbinamenti («Entrambi») ma non copre giorni d'incontro.
  2. Marcatura del ciclo: la casella resta per ogni gruppo unico, accesa per impostazione solo se il modello è dell'Eucaristia. Cambiando il modello di un evento già marcato, si chiede se togliere la marcatura. Proposta: sì.
  3. Serie: nella finestra «Pubblica la serie» il modello si sceglie per ogni riga, come il luogo, predefinito per tipo. Proposta: sì (fatto nella v0.91).
  4. Modelli «dal Sorteggio» e «manuali»: la distinzione resta solo per il predefinito; tutte le liste mostrano tutti i modelli (tranne i compleanni). Proposta: sì.
  5. Ordine: prima questa (v0.90), poi la programmazione di più settimane (v0.91), di seguito. Proposta: sì.
- **Risposte dell'utente (19/12/2026)**: 1, 3, 4, 5 sì. 2: la marcatura resta come per l'Eucaristia (casella accesa per ogni gruppo unico, qualunque sia il modello); al massimo la toglie il responsabile. Nessuna domanda al cambio del modello. «Procedi»: v0.90 calendario (pubblicazioni e nuovi eventi), poi v0.91 serie (modello per riga e programmazione di più settimane).
- Rischi: formato dei dati (`tipo` con struttura diversa da quella abituale) da verificare in `compatibilita.js`, `sincronizzazione.js`, storico, abbinamenti, «Sposta», «Modifica i gruppi nel sorteggio», portale.

## Specifica: programmazione di più settimane nella serie (v0.91, fatta)

Richiesta dell'utente (19/12/2026). Nella programmazione della serie, comando facoltativo che aggiunge in un colpo i sorteggi di N settimane: nei giorni d'incontro impostati (Eucaristia → gruppo unico, Parola → distribuzione), ciascuno con il luogo predefinito del tipo (v0.88). Serve a velocizzare la programmazione mensile; oggi si tocca un giorno per volta (v0.84.4).
- Limite attuale: `SER_MAX` = 20 sorteggi per serie, cioè 10 settimane con due incontri.
- Domande aperte (proposte):
  1. Dove: pulsante «Programma settimane…» accanto a «Ricomincia», con una piccola finestra (numero di settimane, predefinito 4; caselle Eucaristia e Parola, entrambe accese). Proposta: sì.
  2. Da quando: dalla settimana dopo l'ultima data già nella serie; serie vuota: dal primo giorno d'incontro dopo oggi. Proposta: sì.
  3. Giorni non preparabili (passati, «Nessun incontro», con l'evento dello stesso incontro già in calendario): saltati, con un messaggio che li elenca; le settimane si contano come settimane di calendario, non come incontri. Proposta: sì.
  4. Oltre 20 sorteggi: si aggiunge fino a 20 con un messaggio, oppure si alza `SER_MAX`. Proposta: tenere 20.
- **Risposte dell'utente (19/12/2026)**: 1. sì. 2. Nella finestra una casella con la data d'inizio (con calendario) e il numero di settimane; data predefinita: il primo giorno della Parola dopo l'ultima Parola programmata nel calendario. Precisazione proposta: si prende la più lontana tra l'ultima Parola del calendario e l'ultima data della serie (altrimenti si riproporrebbero i giorni già nella serie); senza Parole future, il primo giorno della Parola da oggi. Le settimane partono dalla data scelta (7 giorni ciascuna). 3. sì. 4. sì, limite 20.
- Test: `tests/serie.js` (numero e tipi delle righe, giorni saltati, limite, luogo predefinito).

## Specifica: luogo per ogni sorteggio della serie (v0.88, fatta)

Richiesta dell'utente (19/12/2026), dopo la v0.87.2 (luogo per tipo nella finestra «Pubblica la serie»). Ogni sorteggio della serie ha, oltre a tipo e data, il **proprio luogo**, scelto nella programmazione quando si aggiunge la data: per la distribuzione è predefinito «Nelle case»; per il gruppo unico (Eucaristia) è **vuoto, da decidere**.
- Programmazione: nella riga di ogni sorteggio (`serieRighe`, `#par-ser`) un menu del luogo: «Da decidere», i luoghi dell'elenco, «Altro luogo…» (testo libero).
- Cambio del tipo della riga: da distribuzione a gruppo unico il luogo torna «Da decidere», da gruppo unico a distribuzione «Nelle case», salvo un luogo scelto a mano.
- Pubblicazione: l'elenco dei sorteggi della finestra mostra e permette di cambiare il luogo di ciascuno; il luogo per tipo della v0.87.2 si toglie.
- Formato: nuovo campo `luogo` (testo) nel passo della serie (`serieDati`, `normSerie`, `serieDaDati`); file precedenti: «Nelle case» per la distribuzione e vuoto per il gruppo unico. Fusione: la serie resta un blocco unico (`unisciSerie`), nessuna modifica. Test: `serie.js`, `compatibilita.js`.
- Risposte dell'utente (19/12/2026): il luogo **non è obbligatorio**; si pubblica anche senza. Predefiniti: distribuzione «Nelle case» (l'utente lo può togliere), gruppo unico vuoto. Prima voce del menu: «Nessun luogo» (non «Da decidere»), nessun avviso alla pubblicazione.
- Altre risposte: nessuna delle tre proposte (niente «Da fare», niente campo casa, nessuna disposizione apposita al telefono); solo un messaggio di promemoria per inserire i luoghi, se ci sono.

## Specifica: casa in cui il gruppo prepara (tolta dall'utente il 19/12/2026)

Proposta del 14/12/2026 (strade A e B, la C sconsigliata). A: il responsabile segna per ogni gruppo il fratello o la coppia che ospita (menu nella lavagna o nell'evento); il portale mostra 🏠 accanto al nome, mai l'indirizzo; nuovo campo per gruppo nel file dati e nuovo formato del portale (la pagina legge i precedenti). B: nel portale «Comunica la casa» apre la condivisione di WhatsApp con un messaggio già scritto, senza numeri. C (scrittura dal portale) sconsigliata: servirebbe un servizio esterno o l'accesso Google di ogni fratello, e il nome nel portale non è verificato. In attesa di risposta.

## Specifica: menu contestuale dell'app (v0.86, fatta)

Richiesta dell'utente (14/12/2026, sessione 9). Il tasto destro non apre il menu contestuale del browser, salvo nelle caselle di testo (dove servono Copia/Incolla). Il menu contestuale dell'app si adatta all'oggetto cliccato (riga dell'Elenco, cella della tabella, fratello sulla lavagna, evento o giorno del Calendario, card delle bozze…) e alla scheda in cui si è, con i comandi e i tasti funzione di quell'oggetto. Da analizzare: menu contestuali già esistenti (`31-descrizioni.js` intercetta `contextmenu`; menu della tabella e della lavagna), telefono (pressione prolungata), accessibilità (tasto Menu, Maiusc+F10).

## Specifica: vista estesa dell'Elenco con tutte le colonne (v0.84.3, fatta)

Richiesta dell'utente (14/12/2026, sessione 9, con immagine dell'intestazione). La vista «Estesa» dell'Elenco, predefinita, mostra **tutte le colonne** in quest'ordine: #, Tipo, Cognome, Nome, **Altri nomi** (nuova), Nascita, Età, Frequenza, Ruoli, Telefono, **Email** (nuova), Indirizzo, Casa, Auto, Incluso, Escluso, Idoneo, Euca., Paro., N. figli, Ciclo, Figli, Sesso, Nota carisma. Oggi `PR_EST` in `04-elenco.js` non comprende tutte le colonne e l'ordine è diverso; la scelta delle colonne è salvata sul dispositivo (`colonne5`).
- **Conflitto con un vincolo**: `CLAUDE.md` vieta di mostrare `nome2` (v0.72.2), anche nell'Elenco. La colonna «Altri nomi» richiede il consenso esplicito dell'utente e la modifica del vincolo (solo Elenco; restano esclusi bigliettini, lavagna, calendario, portale, PDF?).
- Email: il campo esiste (v0.49), manca la colonna; cella modificabile con controllo del formato.
- Dispositivi con una scelta di colonne già salvata: senza intervento non vedono il nuovo ordine.
- Domande: 1. «Altri nomi» visibile e modificabile nell'Elenco, e ancora nascosto altrove (PDF dell'elenco compreso)? Proposta: sì, solo Elenco a schermo; nel PDF come colonna facoltativa, spenta. 2. Riallineare una volta le viste già salvate sui dispositivi alla nuova «Estesa»? Proposta: sì, una volta sola (le larghezze scelte restano). 3. «Prec.» e «Cont.» (colonne tecniche, oggi nascoste) restano fuori? Proposta: sì. 4. Versione: v0.84.3 da sola, prima del lotto 25? Proposta: sì.
- **Risposta dell'utente**: «procedi» alle proposte.

## Specifica: portale e modelli di evento (v0.83, v0.84, v0.84.1)

Richiesta dell'utente (14/12/2026, sessione 9). **Sostituisce l'ordine della specifica successiva**: prima il portale (v0.83), poi i modelli (v0.84), poi la selezione dei giorni senza incontro (v0.84.1, fatta; punto 1 della specifica successiva, invariato).

**v0.83, portale (`portale.html`, `portaleDati`).**
- Apertura: codice di accesso (se impostato), poi subito il **calendario attività** su **Tutti**, senza scelta obbligatoria del nome. Viste: **Attività** (predefinita, elenco per giorno) e **Mese** (griglia mensile, navigazione nei mesi pubblicati).
- **Ricerca per nome** sempre visibile, filtra mentre si scrive; scelto un nome, la vista passa da sola a **Personali**. Pulsante «Personali / Tutti» (oggi «Solo i miei / Tutti i gruppi»).
- Nella vista Attività: **separatori di mese** (intestazione) e **di settimana** (linea al cambio di settimana).
- Tutti i tipi di evento pubblicati, ciascuno con il **colore e il simbolo del calendario** (colore esadecimale calcolato nell'app e scritto nel file).
- Opzioni (Impostazioni del portale nell'app, valori nel file; il fratello le vede ma non le cambia? vedi domanda): **giorni d'incontro senza preparazione** (linea sottile con il giorno e, se c'è, «nessun incontro» e il motivo); **compleanni dei fratelli**; **compleanni dei figli**.
- Nuovo formato del file del portale (`formato: 2`: colori, simboli, giorni senza preparazione, compleanni); `portale.html` continua a leggere il formato 1. Test `portale.js`.
- **Vincolo da cambiare**: `CLAUDE.md` vieta i compleanni in `portaleDati`. Serve il consenso esplicito dell'utente (domanda 1).

**v0.84, modelli di evento** (v0.84, fatta; sostituisce il punto 2 della specifica successiva). Ogni modello: origine (sorteggio o inserimento manuale), titolo, simbolo, colore, luogo (facoltativo), descrizione; **sempre modificabile**, anche dopo la scelta. «Nuovo evento» passa dalla scelta del modello. La pubblicazione dal Sorteggio e dalla serie usa il modello predefinito del tipo (sorteggio unico → «Eucaristia (di preparazione)»; distribuzione → «Parola (nelle case)»), modificabile prima di pubblicare. I colori seguono quanto possibile quelli dei ruoli. Campo `modelli` nel file dati (**modifica del formato**), fusione con `unisciLista`, `compatibilita.js`, `sincronizzazione.js`.

| Modello | Origine | Simbolo (proposta) | Colore app e portale | Colore Google (11 disponibili) |
|---|---|---|---|---|
| Parola (nelle case) | distribuzione, serie | 📖 | verde scuro | Basilico 10 |
| Parola (in comunità) | manuale | 📖 | verde chiaro | Salvia 2 |
| Eucaristia (di preparazione) | sorteggio unico, serie | ✝️ | giallo scuro | Banana 5 |
| Eucaristia (ospiti) | manuale | ✝️ | giallo chiaro | Banana 5 |
| Convivenza mensile | manuale | 🌿 | arancione | Mandarino 6 |
| Convivenza lunga | manuale | 💬 | rosso | Pomodoro 11 |
| Compleanno | automatico | 🎂 | bianco | Pavone 7 |
| Compleanno (figlio) | automatico | 🎈 | grigio chiaro | Lavanda 1 |
| Incontro con i catechisti | manuale | 🕊️ | rosso | Pomodoro 11 |
| Evangelizzazione | manuale | 👥 | nero | Grafite 8 |
| Traditio | manuale | 🤝 | nero | Grafite 8 |
| Didascali | manuale | 🧸 | rosa | Fenicottero 4 |
| Cantori | manuale | 🎵 | blu | Mirtillo 9 |
| Altro | manuale | 📅 | viola | Vinaccia 3 |

- Luogo predefinito «Nelle case» (oggi «Case dei fratelli», v0.79.1, rinominato), sempre presente.

**v0.84.2, festività nel portale** (v0.84.2, fatta; richiesta dell'utente, sessione 9, «procedi» alle proposte). Le festività civili e cristiane in italiano, già calcolate nell'app (`39-festivita.js`, v0.67.5), entrano nel file del portale (`fe: [{d, n}]`, campo in più nel formato 2: le pagine precedenti lo ignorano) se la comunità le attiva nelle Impostazioni del portale (casella «Festività», spenta di default); il fratello le nasconde con «Mostra». Nella pagina: riga sottile come i giorni senza preparazione (nome in corsivo, nessun colore pieno né orario); nella vista Mese un'etichetta piccola nel giorno. Una sola voce per giorno (il nome principale di `festGiorno`). Nessun dato personale.
- **Risposte dell'utente (sessione 9)**: sì alle proposte: compleanni nel portale solo se pubblicati nel calendario della comunità, nome e giorno senza anno né età (si aggiorna il vincolo in `CLAUDE.md`); due colori per modello (libero per app e portale, Google tra gli 11, modificabile); catechisti rosso; opzioni del portale: la comunità decide cosa si può mostrare, il fratello cosa vedere sul suo telefono; «Eucaristia», «Traditio». Simboli: Convivenza mensile 🏕️ (un giorno, ogni mese), Convivenza lunga 🏔️ (2-4 giorni, celebrativa); per i catechisti non il libro, associato alla Parola: 🕊️. **Seconda risposta**: 📖 per la Parola (entrambi i modelli, distinti dal colore), 💬 Convivenza lunga, 🕊️ catechisti, ramoscello d'ulivo per la mensile (non esiste come emoji: 🌿; 🫒 è l'oliva, non si vede sui telefoni meno recenti); compleanni nel portale come opzione; nel portale i colori liberi dei modelli; su Google giallo per tutte le Eucaristie, grigio per Evangelizzazione e Traditio, compleanni con colori non usati da altri modelli (Pavone 7 i fratelli, Lavanda 1 i figli). I simboli mancanti (🌿, 🧸, 🎵, 🎈, 🕊️ se assente) si aggiungono al selettore `evSimL`.

## Specifica: giorni senza incontro sul calendario e modelli di evento (v0.83, v0.83.1)

Richiesta dell'utente (14/12/2026, sessione 9).
1. **v0.83, giorni senza incontro scelti sul calendario.** L'inserimento una data alla volta della v0.82 è troppo lento. «Altro → Giorni senza incontro…» apre una modalità di selezione sul Calendario (come «Seleziona» per gli eventi): si cliccano i giorni, poi «OK». Proposte: selezionabili solo i giorni d'incontro (gli altri attenuati), e l'incontro si ricava dal giorno della settimana (sabato = Eucaristia, martedì = Parola: niente scelta del tipo); Maiusc+clic seleziona l'intervallo; i giorni già senza incontro partono selezionati e deselezionarli li toglie; un solo motivo facoltativo per tutta la selezione; si naviga tra i mesi e la vista «Due mesi» senza perdere la selezione. Formato dei dati invariato (`pause`): i giorni consecutivi dello stesso incontro diventano un periodo; togliere un giorno da un periodo lo spezza. L'elenco della v0.82 resta come consultazione.
2. **v0.83.1, modelli di evento** (testo riordinato dopo le indicazioni dell'utente, sessione 9). Ogni evento nasce da un **modello** (o da «Evento vuoto»). Un modello: nome, incontro (Eucaristia, Parola, nessuno), **con i gruppi** sì/no, titolo, orario, colore e simbolo, descrizione. Il **luogo non fa parte del modello**: si sceglie a ogni evento.
   - **Quattro modelli predefiniti**: (a) Eucaristia con i gruppi (sorteggio unico): verde scuro, Basilico `10`; (b) Eucaristia senza gruppi (la comunità non prepara): verde chiaro, Salvia `2`; (c) Parola con i gruppi (distribuzione): blu scuro, Mirtillo `9`; (d) Parola senza gruppi (luogo di preghiera): azzurro, Pavone `7`. Niente «Celebrazione» nei nomi; nomi da decidere (domanda 6).
   - **Nuovo evento** (Calendario): scelta tra «Evento vuoto» e i modelli **senza gruppi**. **Pubblica** dal Sorteggio (unico, distribuzione, passo della serie): nel pannello, menu «Modello» con il modello con i gruppi dell'incontro già scelto; si possono scegliere solo i modelli **con i gruppi** dello stesso incontro (un modello senza gruppi farebbe perdere i fratelli). Per gli eventi con i gruppi la descrizione resta il testo dei gruppi; la descrizione del modello, se c'è, si mette prima.
   - Gestione da «Altro → Modelli di evento…» (nuovo, modifica, duplica, elimina; i quattro predefiniti si modificano ma non si eliminano) e «Salva come modello…» dal pannello di un evento. Campo `modelli` nel file dati (valore predefinito, fusione con `unisciLista`, `compatibilita.js`, `sincronizzazione.js`): **modifica del formato dei dati**. I colori per tipo di oggi (`impost.calStile` di sabato e martedì) diventano quelli dei modelli (a) e (c), senza perdere le scelte già fatte; gli eventi già pubblicati cambiano colore solo con «Applica agli eventi già pubblicati…».
   - L'evento da modello senza gruppi copre la data dell'incontro (niente «da programmare») ma non conta come preparazione (storico, ciclo, abbinamenti).
   - **Luoghi**: inseriti dalla comunità; «Case dei fratelli» c'è sempre (creato da solo se manca, identificativo fisso, non eliminabile).
- Proposte accettate salvo diversa indicazione: selezione solo sui giorni d'incontro con il tipo ricavato dal giorno; modelli nel file della comunità; luogo obbligatorio e senza scelta predefinita nei modelli d'incontro; lotto 24-ter prima del 25.
- Domande: 6. Nomi dei quattro modelli? Proposta: «Eucaristia preparata», «Eucaristia», «Parola nelle case», «Parola» (il titolo dell'evento resta il nome dell'incontro, uguale per entrambi). 7. Il modello scelto alla pubblicazione si ricorda per la volta dopo? Proposta: no, si riparte sempre da quello predefinito.

## Specifica: Calendario come strumento di gestione (v0.77, fatta nelle v0.82 e v0.82.1)

Richiesta dell'utente (14/12/2026): la Dashboard avvisa delle date da programmare, ma il Calendario (vista del mese e del successivo) non offre gli strumenti per gestirle. Il Calendario deve gestire Google Calendar meglio di Google.
1. **Date da programmare nel Calendario**: stessi giorni d'incontro della Dashboard (`dsStato`), mostrati nelle celle del mese con lo stato (coperta, sorteggio non pubblicato, da fare) e promemoria a inizio settimana se manca la programmazione.
2. **Più eventi in una volta**: creato un evento, «Ripeti» su più date dello stesso tipo (per esempio i prossimi 4 giovedì: numero di ripetizioni, intervallo, giorno della settimana, oppure scelta delle date nel calendario). Ogni data è un evento a sé (non una ricorrenza di Google): si modifica ed elimina singolarmente.
3. **Selezione multipla** di eventi per modificarli (luogo, ora, colore, titolo) o eliminarli insieme, con conferma.
4. **Giorni senza incontro** (assorbe la v0.72.6). Logica voluta dall'utente: **ogni giorno d'incontro si presume da programmare** (allarme di salvaguardia) e si segnano solo le **eccezioni** (date o periodi di pausa); il contrario toglierebbe l'allarme, perché lo darebbe solo chi si ricorda di darlo: singole date o **periodi di sospensione** (ferie estive) per tipo di incontro; la Dashboard e le voci «Da fare» li rispettano; mostrati nel Calendario con un segno; non vengono pubblicati su Google. Nuovo campo in `impost` del file dati (valore predefinito, fusione a tre vie, `compatibilita.js` e `sincronizzazione.js`).
- Domande: 4. Le ripetizioni creano eventi separati (proposta, coerente con l'app) o ricorrenze Google? 5. Le sospensioni valgono per tutti i tipi o per tipo? Proposta: per tipo. 6. Il promemoria a inizio settimana è una voce «Da fare» o anche una notifica? Proposta: solo «Da fare» e pallino.

## Specifica: bozze dei sorteggi (v0.78, fatta)

Richiesta dell'utente (14/12/2026): salvare in bozza ogni sorteggio (unico, distribuzione, serie) con nome e data prevista, per discuterne con i corresponsabili e pubblicare dopo.
- **Verifica dello stato attuale (lettura del codice, confidenza 85%)**: solo la **serie** è salvata nel file dati (`S.serie`, v0.67.3). La lavagna del sorteggio **unico** e della **distribuzione** (`S.board`, `S.hist`) vive solo in memoria: `datiFile()` non la scrive e `azzeraSessione()` la azzera a ogni caricamento. **Spegnendo il computer il sorteggio unico e quello per distribuzione si perdono**; il salvataggio dopo 300 ms riguarda i dati dell'elenco e la serie, non la lavagna. L'avviso della Dashboard («sorteggio non pubblicato») riguarda solo ciò che è già stato pubblicato o programmato.
- **Bozze**: elenco `S.bozze` nel file dati; una bozza = tipo di sorteggio, titolo, data prevista (anche vuota), gruppi con i fratelli, date e ora della creazione, stato (bozza, pubblicata). Comandi: «Salva in bozza» al termine di ogni sorteggio; «Bozze» (elenco: apri, rinomina, cambia data, elimina, pubblica); apertura di una bozza = ricarica la lavagna. La Dashboard e il Calendario segnano la data con una bozza (pallino) e propongono «Pubblica la bozza». La pubblicazione passa dal flusso esistente (`pubblicaLista`, storico, conferme).
- Compatibilità e fusione: nuovo campo `bozze` con valore predefinito, fusione per identificativo con ultima modifica (`mergeVal`), test in `sincronizzazione.js` e `compatibilita.js`. Le bozze non devono contenere altri dati oltre agli identificativi dei fratelli. Il registro delle modifiche annota creazione, apertura e pubblicazione.
- Domande: 7. Una bozza per data (la nuova sostituisce la precedente, con conferma) o più bozze per la stessa data (confronto di alternative)? Proposta: più bozze, una sola pubblicabile. 8. La bozza cade dopo la pubblicazione o resta come storico? Proposta: cade, resta lo storico delle pubblicazioni. 9. La serie, già salvata, diventa anch'essa una bozza dell'elenco? Proposta: no, resta com'è, ma compare nell'elenco delle bozze.
- **Risposte dell'utente (14/12/2026, sessione 8)**: 7. più bozze per la stessa data, una sola pubblicata: pubblicandone una, le alternative per la stessa data e lo stesso incontro si tolgono (con conferma se si pubblica dall'elenco). 8. la bozza cade dopo la pubblicazione. 9. la serie compare nell'elenco delle bozze (apri, elimina) **senza cambiare il formato** (`S.serie` resta com'è; niente rinomina, che richiederebbe un campo nuovo); l'unificazione del formato si valuta nell'audit (lotto 26).

## Coda delle idee (14/12/2026, da non eseguire senza «procedi»; token limitati: priorità ai dati)

Ordine suggerito: v0.74 (salvataggio sicuro, bozza, backup) → v0.78 (bozze dei sorteggi) → v0.76 (raccolta ridotta) → v0.76.1 (case, colori) → v0.77 (Calendario) → v0.75 (comandi e Impostazioni) → resto.
- **Viste del Calendario (v0.77)**: mensile come predefinita; nessuna vista settimanale; vista **«Due mesi»** con il mese in corso e il successivo accostati (si programma a due mesi per volta; a fine mese i giorni utili sono pochi). Telefono: i due mesi in colonna.
- **Impostazioni (v0.75)**: la revisione comprende l'eliminazione delle azioni dalle Impostazioni (salva, apri, backup, dati dimostrativi, ecc.) e il loro spostamento dove serve; Impostazioni = solo preferenze.
- **Verifiche emerse dalla revisione generale** (da valutare, nessuna fatta): (a) verifica di Google per l'app (oggi «In prova»: 100 utenti, accesso da riconfermare ogni 7 giorni): bloccante prima di 90 responsabili; (b) controllo della CI a fine di ogni lotto (`gh run list`), dopo i 30 push rossi non notati; (c) aiuto in linea e prima apertura guidata per i nuovi responsabili; (d) passaggio di consegne a un altro responsabile (condivisione del file e della cartella su Drive, cambio di account); (e) contatori d'uso (v0.73) con consenso e senza dati personali; (f) annulla/ripeti per le operazioni distruttive dell'Elenco; (g) uso senza rete (nessun lavoro perso se cade la connessione); (h) verifica di accessibilità (tastiera, contrasti, lettore di schermo).

## Continuità e diffusione (da decidere; nessun lavoro finché l'utente non dà il via)

Contesto (14/12/2026): il programma nasce per la comunità dell'utente; si teme la dipendenza da Google, da GitHub e dalla persona dell'autore. Possibile diffusione alle 14 comunità della parrocchia, **non** a tutte; l'utente vuole controllo su chi usa il programma e nessun rischio per il proprio account.
- **Principio**: tutto ciò che non è pubblicazione (Elenco, sorteggi, calendario interno, PDF, CSV, salvataggio sul dispositivo) deve funzionare **senza Google e senza rete**. Google (salvataggio su Drive, Calendar, portale) è un livello facoltativo.
- **Dati non prigionieri**: file JSON leggibile, esportazione CSV/Excel/PDF/ICS. Da mantenere e da documentare.
- **Verifiche da fare**: (1) `index.html` da zip aperto da disco (`file://`): l'accesso Google non funziona da `file://` (l'origine non è autorizzata); (2) PDF e mappe caricano MapLibre/Leaflet/jsPDF da rete (`RIS`): senza rete non funzionano; valutare l'incorporamento di jsPDF; (3) funzioni senza rete con il salvataggio locale.
- **Pacchetto di continuità** (documento + zip nella cartella della comunità): come aprire il programma da disco o da un sito statico qualsiasi; come ospitare una copia (fork di GitHub Pages o altro sito); come creare un proprio ID client Google e inserirlo nelle Impostazioni; formato del file dati; come eseguire la build e i test; elenco delle dipendenze. Decisione da prendere: **licenza** del codice (senza licenza nessuno può legalmente riusarlo) e persona di fiducia con accesso al repository.
- **Tre livelli di uso** (proposta): 0. senza account, per chiunque (file sul dispositivo); 1. con Google per le comunità della parrocchia, con l'app Google in prova e **elenco degli utenti di prova** gestito dall'autore (limite 100, rinnovo dell'accesso ogni 7 giorni: sotto il suo controllo; i dati restano nel Drive di ciascuno; verificare che l'ambito richiesto non dia accesso ai file altrui); 2. pubblico con verifica di Google: **non si persegue**.
- **Riservatezza**: i dati delle altre comunità non passano dall'autore; contatori d'uso (v0.73) solo senza dati personali e con consenso; nota informativa breve (dati sulla fede: art. 9 GDPR, responsabilità di ciascuna comunità).

**Decisioni e verifiche del 14/12/2026 (continuità)**
- Obiettivo dell'utente: **continuità massima per anni** per la sua comunità, con zero manutenzione richiesta; nessuna apertura attiva ad altri. Chi vuole usare il link **senza account** può farlo (sorteggi ed elenco, file sul dispositivo); chi vuole usare **Google** lo chiede all'autore, che lo aggiunge fra gli utenti di prova. Il livello pubblico è escluso.
- **Licenza (decisione dell'utente)**: codice **non riutilizzabile e non rivendibile**; uso libero e gratuito dell'applicazione ma nessuna copia, modifica, redistribuzione o uso commerciale senza permesso scritto dell'autore. Da fare: file `LICENSE` («Tutti i diritti riservati» oppure licenza non commerciale come PolyForm Noncommercial) e avviso in Informazioni (`src/`, richiede «procedi»). Limite: è un avviso legale, non una protezione tecnica (il codice del programma è leggibile da chi lo apre).
- **Verificato nel codice (14/12/2026)**: gli ambiti Google richiesti sono solo `drive.file` (il programma vede soltanto i file che crea o che l'utente gli apre; non vede gli altri file di Drive) e `calendar.events.owned` (solo gli eventi creati dal programma nei calendari dell'utente). Nessun file `LICENSE` nel repository. ID client in `CLIENT_ID_FISSO` (pubblico per natura). Chiave API del portale: nel link, non nel codice.
- **Da fare in console Google (a cura dell'utente, guida da scrivere)**: (1) limitare la chiave API del portale a «Drive API» e al sito `claudiopassari.github.io` (referrer); (2) aggiungere un **secondo proprietario** al progetto Google Cloud (se l'account dell'autore sparisce, l'accesso Google della comunità smette di funzionare); (3) controllare se `calendar.events.owned` è «sensibile» e cosa comporta lo stato «In prova» (rinnovo del consenso) per la comunità dell'autore: valutare se per pochi utenti convenga lo stato «Pubblicata, non verificata».
- **Zero manutenzione**: impossibile garantirla con Google (cambiano API e regole). Misure: livello Google facoltativo e degradazione senza errori; copia congelata di ogni versione (zip) in Drive; guida «Se Google non funziona più» (si lavora con il file sul dispositivo).

**Modello a tre livelli (decisione dell'utente, 14/12/2026)** — priorità e durata attese:
1. **Motore** (Elenco, sorteggi, calendario interno, PDF, CSV, file dati): priorità **massima**, 10-15 anni, anche **senza GitHub e senza rete**, dal file HTML (zip). Lo zip di ogni versione si conserva nel Drive **dell'autore** (non delle comunità); al responsabile della comunità si dà una copia come backup.
2. **Pubblicazione e gestione del calendario, salvataggio su Drive** (accesso Google con l'ID client): molto importante, 10 anni. Degradazione senza Google: esportazione ICS da importare a mano nel calendario (già esistente) e file sul dispositivo.
3. **Portale dei fratelli**: in più; se non funziona più, i fratelli tornano al calendario.
- **Nuova voce, autonomia del motore (v0.79, fatta come v0.80)**: verifica che il programma si apra e funzioni da `file://` (salvataggio locale, CSV, Excel, ICS); **incorporare jsPDF** (oggi caricato da rete: il PDF non funziona senza rete); procedura di zip congelato con la versione; guida «Se Google o GitHub non funzionano più». Incorporare librerie di terzi richiede di conservarne l'avviso di licenza.
- **Licenza**: file `LICENSE` aggiunto («Tutti i diritti riservati», uso gratuito come programma per le comunità autorizzate, vietati copia, modifica, ridistribuzione, vendita e uso commerciale). Avviso in Informazioni fatto nella v0.80.
- **Stato dell'app Google**: «In prova» garantisce il posto agli utenti elencati ma impone il rinnovo del consenso circa ogni 7 giorni; «Pubblicata non verificata» toglie il rinnovo ma il tetto di circa 100 utenti vale per chi arriva per primo (rischio: posti esauriti da sconosciuti se il link circola). Decisione rimandata; dato mancante: se in pratica il consenso viene richiesto di nuovo dopo circa 7 giorni con l'uso attuale. Da verificare anche: Google può eliminare gli ID client OAuth inattivi da molti mesi (confidenza bassa): il progetto va usato con regolarità o il tema controllato.

## Specifica: registro diagnostico (v0.72.7, fatta)

Richiesta dell'utente (dicembre 2026): un sistema efficiente e duraturo di log e registrazione degli eventi, così che a ogni bug l'utente **copia e incolla il testo** nella conversazione. Da fare **per primo**, perché serve a diagnosticare i problemi di salvataggio (v0.74). Solo in coda: dopo il **«procedi»**.

- **Stato attuale**: esiste solo il «Registro modifiche» (`S.registro`, fino a 1000 voci nel file dati, `apriRegistro`): è un diario delle azioni (dati, sorteggi, calendario, file, sistema), si scarica in `.txt`, ma non registra errori, esito e durata delle richieste a Drive e Calendar, stato del salvataggio, errori della pagina, versione e dispositivo.
- **Registro diagnostico**, separato e **sul dispositivo** (`localStorage`, nessuna modifica al file dati): buffer circolare delle ultime 500 voci (tetto di dimensione, circa 200 KB), che sopravvive al ricaricamento della pagina. Voce: ora, livello (info, avviso, errore), area (avvio, salvataggio, drive, calendario, importazione, portale, interfaccia), messaggio breve, dati tecnici minimi (stato HTTP, durata, esito, numero di righe).
- **Cosa registra**: ogni chiamata della funzione `api()` (metodo, tipo di richiesta senza identificativi, stato, durata, errore, nuovi tentativi); ogni salvataggio (modo, esito, indicatore, `G.pausa`, `G.sporco`, `G.errSalva`, identificativo del file abbreviato); i cambi di stato del collegamento (accesso, scadenza del token, file agganciato, file comparso); le importazioni (numero di righe, avvisi, modalità); gli avvisi e i messaggi mostrati; gli errori non gestiti (`window.onerror`, `unhandledrejection`).
- **Rapporto**: comando «Copia il rapporto per la segnalazione» (Impostazioni e menu file) che mette negli appunti un blocco di testo: intestazione (versione e data, browser, schermo, in linea, accesso Google sì/no, stato del file e dell'indicatore, tipo di dispositivo) e ultime 150 voci. Fallback: testo selezionabile in una finestra e scaricamento `.txt`.
- **Privacy** (vincolo): mai nomi, email, telefoni, indirizzi, testi degli eventi, token, chiavi API, contenuto delle richieste; identificativi di file e cartelle solo con gli ultimi 4 caratteri. Test dedicato che, con i dati dimostrativi, verifica l'assenza di nomi e chiavi nel rapporto.
- **Domande aperte**: includere anche le ultime 30 voci del Registro modifiche nel rapporto? Lunghezza predefinita (150 voci)? Un livello «dettagliato» attivabile da un interruttore per le prove?
- **Test**: `tests/diagnostica.js` (voci per salvataggio riuscito, errore di Drive, importazione; rapporto senza dati personali; tetto del buffer; persistenza al ricaricamento).

## Rimandato

Importazione dei gruppi del passato scritti a mano (eventi di Google Calendar con testo libero, non creati da Tesseract): lettura del testo, proposta del fratello più probabile per ogni nome con il confronto dei nomi simili già usato per l'unione dei contatti, conferma solo sui casi incerti; voci nello storico come «recuperate». Nessun servizio esterno di intelligenza artificiale (i nomi non escono dal dispositivo). Da decidere.

Decisioni dell'utente (dicembre 2026): prova della v0.62 con circa 60 persone rimandata; riga di intestazione con le sigle degli stati nella vista Compatta e ruoli troncati a schermo stretto rimandati; pagina «salita» dopo le Impostazioni da telefono: non più ricapitata, resta la protezione di v0.65.1.

Conversioni (eventuale, a parte): i testi già scritti negli eventi di Google Calendar con le parole vecchie («persone», «membri») e il foglio Excel «Persone» (elenco dei fratelli, con il foglio «Istruzioni») non si toccano; una conversione riscriverebbe gli eventi con anteprima e conferma e rinominerebbe il foglio facendo leggere entrambi i nomi.

Alias dei fratelli uniti (v0.63): gli eventi su Google conservano gli identificativi vecchi, tradotti in memoria da `unAlias`. Nessuna riscrittura su Google; lo storico delle pubblicazioni della v0.66 deve passare dalla stessa traduzione.

Icona dell'applicazione (bassa priorità): l'attuale è poco curata. Alcune bozze a confronto, poi la scelta definitiva; sostituirla in tutte le dimensioni (scheda del browser, schermata iniziale del telefono).

Tutta la raccolta dati: importazione diretta da Tally, rimozione del modulo interno, notifica di nuove risposte, email del coniuge dal modulo. Per ora Tally si usa a mano; per la prima importazione c'è il convertitore provvisorio `tools/tally-csv.js` (esportazione CSV di Tally → CSV di Tesseract, test in `tests/tally.js`), da sostituire con l'importazione vera. Restano invariati e da non toccare `modulo.html`, `Ricevitore_Tesseract.gs`, il testo per WhatsApp e `MODULO_VER`. Da verificare prima di riprenderla: sede e conservazione dei dati presso Tally (l'appartenenza a una comunità religiosa è dato sensibile, GDPR art. 9).

## Fatto

Struttura in moduli, build, CI, `CLAUDE.md`, test (`smoke`, `sincronizzazione`, `compatibilita`), CSS riordinato per componente. Punto di ritorno stabile prima della riorganizzazione: tag `v0.48`.

**v0.49**: email per persona (scheda, CSV/Excel, condivisione del contatto, dati dimostrativi); test in `tests/email.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.50**: finestre che non si chiudono più quando una selezione iniziata dentro finisce fuori (`tests/finestre.js`); finestra di conferma per l'eliminazione (`tests/elenco.js`); rimossa l'importazione da Google Moduli. Le descrizioni dei comandi sono passate alla v0.53, estese a tutto il programma.

**v0.51**: completezza dei dati (finestra, indicatore discreto sul pulsante «…», filtro «Dati incompleti»); test `tests/completezza.js`.

**v0.52**: sesso (coppia: sempre marito uomo e moglie donna, cambiandone uno si adegua l'altro; singolo: va scelto, può restare «non indicato» ed è segnalato dalla completezza); dati dimostrativi riscritti (5 famiglie, 10 singoli, difetti voluti commentati in `src/js/02-dati-fittizi.js`); colonna Età più larga.

**v0.53**: descrizioni al passaggio (`src/js/31-descrizioni.js`: un solo gestore, title convertiti in data-tip, elenco `TIP_MAPPA` delle descrizioni completate, tastiera e pressione prolungata, posizione sopra se manca spazio, interruttore in Impostazioni); test `tests/descrizioni.js`.

**v0.54**: avvisi in basso (registro `avviso()` e messaggi impilati in `src/js/01-base.js`; barra di stato anche tra 761 e 1000 px; icona flottante su telefono; note della lavagna e del calendario come descrizioni di un'icona «i»); test `tests/avvisi.js`.

**v0.55**: prova rapida con i dati dimostrativi (pulsante nella schermata iniziale, `?demo` nell'indirizzo); test in `tests/smoke.js`.

**v0.56**: dati dimostrativi con 60 persone (`?demo=60`, pulsante in Impostazioni; generatore ripetibile `aggiuntive` in `src/js/02-dati-fittizi.js`); test in `tests/smoke.js`.

**v0.57**: Avvisi e notifiche (`src/js/32-notifiche.js`: «Da fare» con dati incompleti, sessione e salvataggio; cronologia dei messaggi sul dispositivo; campanella con contatore, Alt+N); test `tests/notifiche.js`. Il rifiuto delle proposte, salvato nel file dati, arriva con la v0.63.

**v0.58**: vista Figli nell'elenco («Famiglie», «Membri», «Figli»); luoghi di celebrazione sulla mappa in nero con stella bianca; testo degli eventi in due formati, «Nomi a capo» e «Nomi in linea», con «[ref.]» dopo il primo nome e senza maiuscolo (il testo vecchio resta riconosciuto); test `tests/formati.js`.

**v0.59**: «File e salvataggi» con riepilogo (file dati, cartella, ultimo salvataggio, ultimo backup automatico, manuale e di sicurezza, ultima copia sul dispositivo; registro `ultBackup` sul dispositivo, aggiornato dall'elenco dei backup su Drive); eliminato «Ripristina dai gruppi» (il formato attivo, premuto di nuovo, riscrive il testo); glossario unico (`GLOSSARIO` in `src/js/26-navigazione.js`, mostrato in Informazioni) applicato alle etichette: «Sempre incluso», «Sempre escluso», «Gruppo unico», «Idoneo come referente», «Membri»; l'importazione riconosce le intestazioni vecchie e nuove; test `tests/salvataggi.js`.

**v0.60**: elenco come tabella a celle, parte 1 (`src/js/33-tabella.js`: cella attiva, sottocelle delle coppie, frecce, modifica con Invio, F2, doppio clic o scrittura diretta, conferma con Invio, Maiusc+Invio e Tab, Esc, celle sì/no con Spazio, S e N, elenchi di Sesso e Frequenza, F2 solo nella tabella, Dettaglio e Figli in sola lettura, modifica che resta durante l'integrazione delle modifiche di un altro utente, griglia accessibile, guida «Tasti dell'elenco»); test `tests/tabella.js`.

**v0.61**: elenco come tabella a celle, parte 2 (colonna «#», selezione di righe con clic, Ctrl, Maiusc, Alt+trascina e Ctrl+A, che resta al riordino e perde le righe filtrate; Canc che elimina le righe selezionate con una conferma o svuota la cella; copia e incolla di celle anche con Excel, con la normalizzazione della scrittura a mano e il riepilogo degli scarti; riga «Aggiungi» e Alt+Invio con il controllo dei doppioni; una voce di Annulla per operazione); test in `tests/tabella.js`.

**v0.62**: georeferenziazione automatica in sottofondo (`src/js/14-luoghi-geocodifica.js`: coda unica `GQ`, indirizzi osservati a ogni `modificato`, esclusi dati dimostrativi e indirizzi arrivati con la sincronizzazione; nessun filtro di area, Italia preferita; cascata e stima del civico dai civici vicini con Photon; testo dell'indirizzo mai modificato, civico conservato nel completamento; coda ferma senza rete con «Riprova» in barra e in «Da fare»; completezza `geo` «Da verificare»; interruttore in Impostazioni → Mappa); test in `tests/geocodifica.js` e `tests/sincronizzazione.js`. Da provare con il servizio vero e circa 60 persone prima di dichiararla **stabile**.

**v0.63**: unione dei contatti simili (`src/js/34-unione.js`: rilevamento forte, medio e debole sulle sole persone nuove, comando «Cerca doppioni…» nel menu dell'elenco, finestra di confronto campo per campo, rimappatura degli identificativi con la tabella `unite` nel file dati e `e.orig` negli eventi, rifiuti in `respinti`, fusione a tre vie con `unisciChiavi` e `fondiUnite`); test in `tests/unione.js`, `tests/sincronizzazione.js` e `tests/compatibilita.js`.

**v0.64**: maschera di inserimento rapido (`src/js/35-inserimento.js`, «+ Nuovo»: Famiglia o Singolo, «Salva e nuovo», Ctrl+Invio, contatore della serie), interruttore «Con i figli» nella vista dei fratelli (`figliRighe` in `04-elenco.js`), correzioni della vista Figli, «membro» → «fratello» nei testi visibili; test in `tests/inserimento.js`, `tests/formati.js`, `tests/salvataggi.js`.

**v0.65**: maschera a passi (`35-inserimento.js`: Famiglia/Singolo, figli uno alla volta, riepilogo, «Salva e aggiungi un altro», colonna degli inseriti, nessun controllo dei doppioni), lessico «fratello/sorella» al posto di «persona/persone» nei testi visibili (foglio Excel «Persone» e eventi già pubblicati invariati), colonne selezionabili nell'esportazione PDF dell'elenco (`PDF_COL` in `13-mappa-pdf.js`); test in `tests/inserimento.js`, `tests/pdfelenco.js`, `tests/salvataggi.js`.

**v0.65.1**: maschera (calendario nelle date, figli anche per il singolo, passo dei figli con «Aggiungi un figlio»/«Avanti»), «Con i figli» sempre visibile e attivo in Famiglie e nella scheda compatta, scheda compatta con tutti gli stati e frequenza della famiglia (`fqCard`, `ST_CARD`, `cardFigli` in `04-elenco.js`), guardia sullo scorrimento in `26-navigazione.js`; test in `tests/inserimento.js` e `tests/formati.js`.

**v0.65.2**: densità «Compatta» tra Base ed Estesa (`PR_COMP`, `modoComp`, `cptRiga`, `cptStato` in `04-elenco.js`; stili `.compm` in `15-sovrapposizioni.css`), sola lettura, stati dei coniugi a icona unica o doppia; test in `tests/formati.js`.

**v0.65.3**: vista Compatta con colonne fluide a due righe (`cptRiga` in `04-elenco.js`, stili `.mk` in `15-sovrapposizioni.css`), predefinita su smartphone per chi non ha una scelta salvata.

**v0.65.4**: «Unisci come famiglia» con elenco e ricerca (`dlgFamiglia`, `unisciFamiglia` in `10-date.js`), «Salva e unisci come famiglia…» nella maschera per il singolo, segnale forte dei doppioni non più sufficiente da solo; test in `tests/inserimento.js` e `tests/unione.js`.

**v0.66**: marcatura solo alla pubblicazione, con due conferme (marcatura e pubblicazione) e interruttore nella maschera; eliminazione di un evento marcato con domanda sulla marcatura (`stChiediElimina`, `stAnnullabile`); storico delle pubblicazioni nel file dati, schema 4 (`src/js/36-storico.js`: `normStorico`, `pubblicazioni`, `stRecupera`, `marcaGruppo`, `stMarca`, `pubblicaLista`), finestra «Storico» e riga nella scheda; Abbinamenti, pesi e contatore dallo storico; test `tests/storico.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.67**: serie come terzo tipo di sorteggio (`37-serie.js`: righe numerate con tipo e data, passo per passo con «Conferma e prosegui», marcatura provvisoria ricalcolata da `serieAnalisi`, conflitti evidenziati con `segniSab`, blocco a fine ciclo e «Sblocca e modifica», pubblicazione unica con `pubblicaSerieX` → `pubblicaLista`); avviso di fine ciclo anche nel gruppo unico singolo; tolti i campi «Sorteggi in serie» e la vecchia serie; telefono: lo scorrimento di `#content` non torna più in cima sotto i 1001 px (`26-navigazione.js`), tocco sul fratello → menu, maniglia più ampia; diciture senza «Eucaristia» o «celebrazione» fissi; test `tests/serie.js`.

**v0.67.1**: frequenza media del gruppo con colore relativo alla comunità e rapportato alla dimensione del gruppo (`38-frequenza.js`: `fmCom`, `fmGruppo`, `fmHtml`, `fmRiep`), targhette con una riga per fratello (`chipPers`), sigle dei nomi (`sigleMappa`, `sigla`, `siglaU`) sulla lavagna e in «Copia testo» (`testoStruttura(e,fmt,true)`); test `tests/frequenza.js`.

**v0.67.2**: serie in due fasi in `37-serie.js`: programmazione (righe, «+ Aggiungi un sorteggio», «− Togli l'ultimo», «Ricomincia», «Avvia la serie») con calendario interattivo `serieCal`/`serieCalClick` (aggiunta con tipo dal giorno dell'incontro, selezione, spostamento); esecuzione nella stessa scheda con barra dei sorteggi, intestazione con tipo e data modificabili e un solo comando principale `serieAvanti` (Sorteggia → Conferma e prosegui → Pubblica la serie), «Rifai il sorteggio», «Torna alla programmazione»; cambio di tipo con conferma e sorteggio da rifare, rinumerazione con messaggio, date occupate rifiutate; tolti «Conferma l'ultimo» e il secondo «Conferma e prosegui». Test in `tests/serie.js`.

**v0.67.3**: serie in corso nel file dati (campo `serie`, `serieFile`/`normSerie`/`serieDaDati` in `37-serie.js`), ripresa automatica con ora dell'ultima modifica, fusione a tre vie come blocco unico (`unisciSerie`, `rimappaSerie`), fratelli tolti o uniti tradotti senza perdere la serie (`serieVerifica`); `serieAzzera` non cancella più la serie. Test in `compatibilita.js`, `sincronizzazione.js`, `serie.js`.

**v0.67.4**: programmazione della serie in `37-serie.js`: righe senza data (`data` null, conservata nel file), calendario dalla prima data con gli eventi già in programma (`serieCal`, caricamento dei mesi da Google con `serCalCarica`), trascinamento delle righe (`serRigaDrag`, `serieSposta`, frecce da tastiera), «Ordina per data» (`serieOrdina`, `serInOrdine`), assegnazione della data dal calendario alle righe senza data, controlli all'avvio. Test in `tests/serie.js`, `tests/compatibilita.js`.

**v0.67.5**: festività civili italiane e cristiane in `39-festivita.js` (`festPasqua`, `festivita`, `festGiorno`, preferenze `festPref` in Impostazioni), mostrate nella scheda Calendario (mese, agenda) e nel calendario della serie. Test in `tests/festivita.js`.

**v0.67.6**: colori e simboli degli eventi per tipo in `40-stile-eventi.js` (predefiniti `evStile0`, scelte in `impost.calStile` nel file dati con fusione per voce, selettore `apriStilePick`, `perG`/`daG` con `colorId` e simbolo nelle proprietà nascoste, «Applica agli eventi già pubblicati…»); Impostazioni del calendario in tre riquadri; compleanni calcolati nel calendario dell'app e della serie in `41-compleanni.js`. Test in `tests/colori.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.67.7**: compleanni pubblicati nel calendario della comunità in `41-compleanni.js`: eventi annuali per l'anno in corso e il successivo con identificativo fisso, verifica in sola lettura all'accesso, riepilogo prima di scrivere (aperto da solo a gennaio), voce «Da fare», opzioni `impost.comp` nel file dati (pubblicazione, età, figli), «Togli tutti i compleanni…», recupero delle date dal CSV di Google Contatti. Test in `tests/compleanni.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.67.8**: «Togli tutti i compleanni…» su tutti gli anni dal 2026, promemoria per riattivare i compleanni di Google Contatti, comando anche nella finestra Compleanni. Test in `tests/compleanni.js`.

**v0.68**: regole grafiche comuni (token in `01-base.css`, `.btn`/`.btn.sm`/`.btn.lg`, `.seg`, blocco finale di `15-sovrapposizioni.css` per il telefono), barra dei comandi del Sorteggio a tutta larghezza e su una riga, `srtDesc`, menu «Altro» al telefono, barra del Calendario con «Nuovo evento» a sinistra, piede della finestra dell'evento riordinato. Test in `tests/grafica.js` (19 verifiche); corretta una verifica di `tests/frequenza.js` che dipendeva dal sorteggio casuale.

**v0.68.1**: «Almeno un cantore per gruppo» diventa «Almeno un ruolo per gruppo» (responsabili, cantori, lettori, ostiari, didascali; ogni ruolo un vincolo; coppie con il ruolo di un coniuge; numeri e avviso sotto l'opzione; avvisi e numeri nella lavagna); nessuna modifica al file dati; test in `tests/ruoli.js`.

**v0.68.2**: finestra «Chi manca alla chiusura del ciclo» (`42-mancanti.js`: `mancanti`, `apriMancanti`, `mancantiTesto`): bigliettini, fratelli, percentuale, elenco dall'ultima preparazione più lontana, «previsto» nella serie, «Non sorteggiabili»; accessi da Parametri, pannello della Serie, barra di stato, menu «Altro» al telefono; test in `tests/ciclo.js`.

**v0.68.3**: ruolo Capo-lettore (`capol`, sigla C-let, colore `--rk-capol`) nella famiglia «lettori» (sorteggio e filtro della mappa); Capo-cantore con sigla C-cant; `RUOLI_RE` del CSV con «capo» non più ambiguo; sigle senza a capo (`.bd` nowrap); modulo invariato; test in `tests/ruoli.js` e `compatibilita.js`.

**v0.68.4**: verificato che con nomi e giorni diversi nessun testo visibile nomina «sabato» o «martedì» (i testi seguivano già `S.impost.inc`); valori iniziali del modello e di `FLAGS`/`COLT`/`COLS` con i nomi predefiniti; commento in `03-stato.js` sui nomi interni `sab`/`mar`, non rinominati; README; test in `tests/incontri.js`.

**v0.68.5** (richiesta dell'utente, sessione 6): Elenco al telefono con i selettori della vista alti 32 px e stretti, su una riga (due nella vista Base); Sorteggio al telefono, «Sostituisci con…» senza finestra: evidenziazione (`SOST`, `sostInizia`/`sostScelto`/`sostFine` in `17-lavagna.js`), tocco sul sostituto sulla lavagna, conferma con `chiediScelta`; su PC resta la finestra. Test in `tests/serie.js` e `tests/grafica.js` (la regola dei 44 px non vale più per questi selettori).

**v0.69.1** (sessione 6): riquadro Abbinamenti nella Dashboard (`DS_AS`, `window.__abb.stat`), vista «Fasce» (`fasceDi`: assolute per l'Eucaristia, relative alla media per la Parola) e graduatoria, periodi da 1 mese a sempre con predefinito per incontro (`perDef`), scheda Abbinamenti fuori dalla barra (pulsante `#ab-back`, F10). Nome usato: «Abbinamenti» (come le opzioni del sorteggio). Test in `tests/dashboard.js` e `descrizioni.js`.

**v0.69** (sessione 6): Dashboard, prima scheda aperta all'avvio (`43-dashboard.js`, `16-dashboard.css`, riquadri in `DS_RIQ`, copertura delle date `dsStato`, voce «Da fare» `dsDaFare`), impostazioni `impost.dash` (`normDash`) con ritmo della Parola; al telefono la scheda Abbinamenti è nascosta dalla barra fino alla v0.69.1. Test `tests/dashboard.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.69.2**: dati dimostrativi con una comunità di 70 fratelli (i 20 fissi più 50 generati in modo ripetibile): frequenza media vicina a «Regolare», ruoli coerenti con la frequenza (chi partecipa di più ha più ruoli; capi e corresponsabili solo tra gli assidui; didascali, catechisti e corresponsabili in coppia), pochi dati mancanti voluti; Parola di esempio a gruppi da circa 7 con soli fratelli attivi e responsabile scelto tra chi ha un ruolo di responsabilità; «Versione ridotta con 20 fratelli» in Impostazioni; test in `smoke.js` e `completezza.js` (aggiornati `notifiche.js` e `unione.js`).

**v0.69.3**: difetti grafici dell'Elenco con i 70 fratelli: ruoli come gruppo indivisibile per fratello (`ruoliCella`, coppie con tre o più ruoli su due righe), forma breve «+N» nella vista Compatta al telefono (`ruoliBrevi`), Indirizzo 18rem e Ruoli 11rem, intestazioni brevi `COLH` (Escluso, Incluso, Idoneo), ricerca larga almeno 13rem con «Scheda» solo icona fino a 2100 px, Annulla e Ripeti in un blocco unico (`.f-ur`), vista Figli con la cella Età senza `.rd` (le colonne restano a larghezza propria, scelta della v0.64) e al telefono senza Genitori; test in `grafica.js`. Il punto 7 (messaggio temporaneo sopra la legenda) resta: dura pochi secondi.

**v0.69.4**: peso degli abbinamenti nel tempo con l'età in giri: `pesoGiri` (funzione pura) in `15-sorteggio-motore.js`, W = Σ r^k · 2^(−età/T½); Parola: un giro per incontro preparato; Eucaristia: un giro per ciclo (Eucaristie ÷ Eucaristie per ciclo, stimate come fratelli disponibili ÷ dimensione media dei gruppi); T½ automatica (N−1)/(g−1) o forzata, r predefinito 50%, entrambi in `impost.dash` (`th`, `r`) e nelle Impostazioni (sezione Dashboard). Abbinamenti: misura «Volte» / «Peso nel tempo» (`#ab-mis`). Sorteggio: «Favorisci chi ha preparato meno insieme» senza orizzonte in mesi, estrazione e^(−40·Δpeso) e, per l'Eucaristia, migliore tra 24 gruppi per peso medio per coppia. Simulazione di 3 anni (120 Eucaristie, demo da 60): «mai insieme» da circa 17 a circa 3 fratelli su 51. Test `tests/peso.js`, `compatibilita.js`.

Nota della simulazione: zero esatto non è raggiungibile in 3 anni con i vincoli e le coppie (le coppie di sposi riducono le coppie di unità per gruppo); con la sola estrazione pesata il risultato era circa 6, con il «migliore tra K» per somma dei pesi circa 8 (premiava i gruppi con più sposi), con il peso medio per coppia circa 3.

**v0.69.5**: «Sposta a un'altra data…» nella finestra dell'evento (Eucaristia e Parola, `spostaHtml`/`spostaInit` in `22-calendario.js`): Eucaristia o Parola intera cambia solo la data dell'evento; un solo gruppo della Parola diventa un evento a sé alla nuova data (stesso orario e luogo, testo dei gruppi rigenerato) e l'originale resta con gli altri, in una sola pubblicazione (`pubblicaLista` con `opz.cosa`). Verificato prima: lo storico segue la data (`stPubblicati` aggiorna la voce), quindi ciclo, abbinamenti e peso contano la nuova data; la marcatura non cambia. Test `tests/sposta.js`.

**v0.68.6** (richiesta dell'utente, sessione 6): riga «Ciclo NN% · mancano N» (`#srt-manca`, `aggMancaTop` in `42-mancanti.js`, aggiornata da `stato`, `aggModoVis`, `aggRiep`) accanto al selettore del tipo in Gruppo unico e Serie, a tutta larghezza al telefono; test in `tests/ciclo.js`.

**v0.71** (lotto 17): portale dei fratelli, lato Tesseract (`44-portale.js`): `portaleDati` (incontri da oggi a 6 mesi, solo eventi di Tesseract, niente compleanni; fratelli attivi e presenti con identificativi rimappati; referente per indice dell'unità; luogo solo da `S.luoghi`, senza indirizzo), cifratura AES-GCM con chiave di 32 byte nel link e PBKDF2 per il codice facoltativo (`portCifra`/`portDecifra`), file `TesserACT_Portale.json` in `DEF_CART.portale` con permesso «chiunque abbia il link» (`portaleCrea`), aggiornamento con impronta dopo `salvaEvento`/`eliminaEvento` e dopo `caricaStorico` (`portaleProgramma`, `portalePronto`), file sparito ricreato con avviso, «Nuovo link…», «Elimina il portale…», card nelle Impostazioni con chiave API e indirizzo della pagina, voci «Da fare» (`portDaFare`); impostazioni in `S.impost.portale` sul dispositivo, non nel file dati. Test `tests/portale.js` (37 verifiche) e `compatibilita.js`.

**v0.71.1** (lotto 17): pagina `portale.html` alla radice, pubblicata accanto a `index.html` e non incorporata: lettura del frammento (`f`, `k`, `a`), lettura da Drive con la chiave API, decifratura WebCrypto con codice di accesso facoltativo ricordato per file, scelta del nome con le prime lettere (ricordato per file, per nome e non per identificativo, che cambia a ogni scrittura), «Solo i miei»/«Tutti i gruppi», 2 mesi e «Mostra anche i mesi successivi», messaggi di errore con rimando al calendario, `#prova` con dati inventati. Test in `tests/portale.js` (54 verifiche in tutto). Da provare a mano: lettura reale da Drive con la chiave API limitata all'indirizzo della pagina (incognita principale; riserva: Apps Script).

**v0.71.2** (richiesta dell'utente dopo la prova sul telefono): «Nomi in linea» con riga vuota tra i gruppi (`testoStruttura`); «Inserisci nel calendario» nella barra in basso del Gruppo unico e della Distribuzione al telefono (tolto dal menu «Altro»); parametri del tipo corrente visibili nell'esecuzione della serie (`aggModoVis`, tolta la colonna unica `.sxe`); «×» e Esc nelle ricerche di Elenco e Mappa (`.srch .sx`, mostrata con `:placeholder-shown`); finestra che non scorre (`100dvh`, ritorno in cima in `26-navigazione.js`, causa solo probabile: da verificare sul telefono). Test in `grafica.js` (sezione 9), `formati.js`, `serie.js`.

**v0.71.3** (richiesta dell'utente dopo la prova con l'account di prova): etichette «Pubblica il sorteggio unico»/«Pubblica la distribuzione» su `#b-cal` (`17-lavagna.js`, al telefono solo «Pubblica»); filtro «Mostra» del Calendario (`calFiltro*` in `22-calendario.js`: tipi di evento su LS `calFiltro`, compleanni e festività sulle preferenze esistenti, applicato a Mese, Agenda e `calVisibili`; `evVisibile` non modificata perché la usa anche la serie); `tests/filtro.js`, `tests/grafica.js`.

**v0.72** (richiesta dell'utente: il calendario collegato contiene già gli eventi passati): `importaPassati` riscritta in `24-calendario-scambio.js` (`recParse`, `recRisolvi`, `recCand`, conferma dei nomi incerti per nome distinto); scrive solo `S.storico` (`rec:1`, marcatura non nota), non modifica gli eventi; `tests/recupero.js`. Da provare a mano con il calendario vero.

**v0.72.1** (segnalazione dell'utente): recupero dello storico con i secondi nomi (`recCand` accetta qualsiasi nome di battesimo; altre parole = altro nome o inizio del cognome); `tests/recupero.js`.

**v0.72.2** (richiesta dell'utente: i secondi nomi vanno salvati ma mai mostrati): campo `nome2` (`normP`, predefinito vuoto; `separaNome` in `03-stato.js`); scheda «Altri nomi»; ricerca dell'Elenco; CSV/Excel colonna «Altri nomi» e `chiaveP2` nell'importazione; unione dei contatti (`UN_CAMPI`); recupero dello storico (`recIX`); «Separa i secondi nomi…» (`apriSeparaNomi` in `34-unione.js`); `tools/tally-csv.js` separa il nome; il modulo di raccolta resta invariato. Test: `tests/nomi.js`, `compatibilita.js`, `sincronizzazione.js`, `tally.js`.

**v0.72.3** (richiesta dell'utente: la chiave API del portale non nel codice, distribuita tramite un file su Drive): `portChiaveCarica`/`portChiaveScrivi` in `44-portale.js`, chiamata dopo l'accesso (`20-file-backup.js`); file privato `TesserACT_ChiavePortale.json` in `Tesseract/Portale`; nessuna modifica al formato dati né eccezione a `CLAUDE.md`. Resta da provare con Drive vero. Limite noto: l'identificativo del file del portale e la chiave di cifratura (`S.impost.portale`) restano sul dispositivo; un secondo dispositivo creerebbe un nuovo portale (da valutare).  Test: `tests/chiaveportale.js`.

**v0.72.7**: registro diagnostico sul dispositivo (`src/js/00-diagnostica.js`, primo modulo: avvolge `api`, `salva`, apertura, importazione, backup, fusione, accesso, avvisi, indicatore ed errori), rapporto «Copia il rapporto per la segnalazione…» nel menu file e nelle Impostazioni, nessun dato personale; test `tests/diagnostica.js`. Risposte alle domande aperte: il Registro modifiche non entra nel rapporto (contiene nomi); 150 voci; nessun livello «dettagliato».

**v0.78.1** (lotto 22, ex v0.72.5): `upers` in `03-stato.js` mette il marito prima della moglie nelle coppie di sesso diverso (lavagna, `unitLabel`, `testoStruttura`, `siglaU`); `portaleDati` ordina gli indici delle unità con `upers`; `portaleProgramma` anche da `modificato`, `applicaStato` (annulla/ripeti), eliminazione multipla nel Calendario e `stileApplica`. `famiglie()` aveva già l'ordine giusto. Test `tests/marito.js`, `portale.js`.

**v0.78** (lotto 22): bozze dei sorteggi (`src/js/47-bozze-sorteggi.js`): campo `bozze` nel file dati (`normBozze`, solo identificativi e parametri numerici), `contenuto` (`y`), fusione con `unisciLista` e `rimappaBozze` per le collisioni; «Salva in bozza» e «Bozze» nella barra del Sorteggio (al telefono in «Altro»); lavagna collegata con `S.board[m].bozza` (anche dopo annulla/ripeti); `pubblicaDaBoard` usa la data della bozza, `bozzaPubblicata` toglie la bozza e le alternative della stessa data dopo `pubblicaLista`; serie nell'elenco senza cambio di formato; stato `boz` in `dsStato` (Dashboard) e segno `.bzc` nel Calendario (mese e agenda). Test `tests/bozze.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.74.2** (lotto 21): backup a rotazione in `20-file-backup.js` (`backupRotazione`: giornaliero, settimanale, mensile al primo accesso del giorno; ultimi 7, 8, 12 e 10 di sicurezza; i più vecchi nel cestino; manuali e duplicati mai eliminati), nomi «Comunità · tipo · data» (`nomeBackup`, `bkTipo`, nomi precedenti riconosciuti), «File e salvataggi» con backup per tipo, promemoria della copia e testo esplicativo; comandi «Ricarica da Drive», «Apri un backup…», «Scarica una copia…»; test `backup.js`.

**v0.74.1** (lotto 21): bozza (`src/js/46-bozza.js`) per importazione CSV/Excel, «Apri dal dispositivo» e backup; fascia blu con «Torna al file della comunità», «Scarica la bozza», «Sostituisci…» (backup di sicurezza del file attuale, due conferme col nome della comunità); bozza conservata sul dispositivo e ripresa all'accesso; test `bozza.js`.

**v0.74** (lotto 21): aggancio sicuro (`src/js/45-aggancio.js`): file `TesserACT_<Comunità>.json` rinominato al cambio del nome, verifica di cestino, eliminazione e cartella prima di ogni scrittura e nei controlli periodici, sgancio con avviso rosso e «Risolvi…» (recupera dal cestino, riporta nella cartella, ricrea), indicatore verde/giallo/rosso con nome della comunità, cartelle fisse (personalizzate tolte, file migrati), copie con nome diverso riconosciute; test `aggancio.js` con il Drive simulato `tests/lib-drive.js`.

**Lotto 20** (formattazione, senza nuova versione): `src/js/*.js` formattati con Prettier 3.10.3 (`tools/formatta.js`, `.prettierrc.json`: 100 caratteri, apici singoli, senza virgole finali); controllo di equivalenza dell'albero sintattico superato su tutti i moduli; righe 5.606 → 25.625, righe oltre 100 caratteri 3.180 → 1.011 (solo stringhe e modelli HTML, non spezzabili senza cambiare il testo prodotto); `index.html` +14,8%; CI: passo `formatta.js --check`.

**v0.72.4** (richiesta dell'utente: portale gestito da più dispositivi): il file privato porta anche `portale` (`fid`, `k`, `pin`, `url`); `portChiaveCarica` adotta (Drive prevale), scrive ciò che manca; `portaleCrea` adotta se esiste; `portCfgSalva` dopo crea, file ricreato, elimina, codice, indirizzo. Nessun cambio al formato dati. Test: `tests/chiaveportale.js`. Da provare con Drive vero da due dispositivi.

**v0.79** (ex v0.76, lotto 23): raccolta dati ridotta al modulo HTML (scarica il modulo, link del modulo, carica il file di testo, incolla il testo); tolti ricevitore Google (spostato in `archivio/`), raccolta online e messaggio con i campi; «Richiedi aggiornamento» apre il modulo precompilato; modulo v9 senza invio online, SMS ed email; impostazioni del ricevitore cancellate dal dispositivo. Scelte (proposte della specifica): «Copia testo» tolto; ricevitore in archivio; ritorno dal modulo solo con condivisione, WhatsApp, file e copia (niente email). Tenuto il link del modulo (stessa pagina, utile su iPhone). Test: `tests/raccolta.js`.

**v0.79.1** (ex v0.76.1, lotto 23): luogo «Case dei fratelli» (`casa: true`, senza indirizzo, niente geocodifica né pin; nell'evento e nella serie campo facoltativo della casa, luogo scritto «Case dei fratelli: <casa>»; portale con la casa; funzioni in `src/js/48-luoghi-case.js`); colori e simboli predefiniti: Eucaristia Basilico con chiesa, Parola Salvia con casa, compleanni Pomodoro con torta, figli Mandarino con palloncino; simbolo legato al tipo di incontro (proposta della specifica). Test: `tests/case.js`; predefiniti aggiornati in `colori.js`, `compleanni.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.80** (ex v0.79, lotto 23): jsPDF 4.2.1 e jspdf-autotable 5.0.9 incorporati (`vendor/`, copie npm con lo stesso SRI del CDN, eseguite al primo PDF; tolte da `RIS`); `tools/zip.js` (zip «store» senza dipendenze, `dist/` escluso da git) con `LEGGIMI.txt` (apertura dal disco, cosa funziona senza rete, «Se Google o GitHub non funzionano più»); Informazioni: licenza allineata a `LICENSE` e «Componenti di terzi». Test: `tests/autonomia.js`. Restano manuali: apertura dello zip su un PC senza rete; MapLibre e Leaflet restano da rete (la mappa non è parte del motore).

**v0.99.1**: portatile e comandi (lotto 25): `parChiudi`/`parAuto` in `17-lavagna.js` (Parametri `.coll` anche sul computer, striscia verticale tra 1001 e 1599 px dopo il sorteggio, intestazione con `tabIndex`, `aria-expanded` e Invio), `.margrid` con righe `auto` e `.col{min-height:auto}` tra 1001 e 1599 px; `aggInfo` senza statistiche nelle Bozze e nella programmazione della serie; azioni sul file tolte da `rendiFileImp` (`data-fa="menu"` apre `#menu-file`); `aggVista` e `vistaCmd` in `26-navigazione.js` con i selettori `.vseg`; `descDett` in `27` per Turni e Abbinamenti, `details.opz-x` nel modello; `#c-filtro.on` col colore della selezione, «nascosta/nascoste»; filtro «Delle serie». Test: nuovo `comandi.js`; `filtro.js`, `backup.js`.

**v0.99**: Sorteggio al telefono (lotto 25): regole in coda a `15-sovrapposizioni.css` (`max-width:760px`; `orientation:landscape` con griglia di `#p-sorteggio` a due colonne e barra `sticky`, `.rail` in colonna, `padding-bottom` dell'icona degli avvisi tolto nel Sorteggio); voce «Spostare i nomi» (`NOTA_LAV`) in `infoSorteggio`; bersagli da 44 px nell'intestazione. Test: nuovo `telefono.js`, `avvisi.js` (icona «i» nascosta in verticale), `peso.js` (soglia della simulazione casuale da 6 a 7).

**v0.98.1**: pulsante «Predefiniti» (`predefinitiSorteggio` in `30-finale.js`): caselle e campi ai valori del modello HTML (`defaultChecked`, `defaultValue`, `defaultSelected`), selettori a pulsanti a `SEG0` (letto in `15` prima dell'avvio), con gli eventi dei gestori esistenti (turni salvati su Automatico). Test: `scambi.js`.

**v0.98**: sorteggio con gli scambi di miglioramento (nuovo modulo `56-scambi.js`): presenti attesi (`presP`, `presCls`, `presSoglia` in `38`) al posto della frequenza media e della fascia (`fmScarto`, `genFascia`, `fmb` tolti), abbinamenti a livelli `abbL` con i conteggi del tempo di riferimento (`tempoRif`, `abbConteggi`; estrazione pesata e «migliore tra K» tolti), turni dell'Eucaristia `turno` auto/ciclo/libero come preferenza del dispositivo (LS `turnoEu`, non nel file dati), marcatura silenziosa in automatico, valori predefiniti per tipo senza sincronia, descrizioni con vantaggi e limiti, colonna «Prossima prep.» (migrazione `colonne098`), tempo di riferimento e copertura nella Dashboard. Test: nuovo `scambi.js` (al posto di `fascia.js`), `frequenza.js`, `peso.js`, `ribilancia.js`, `elenco-colonne.js`; `modoCiclo` in `lib.js` per i test del ciclo.

**v0.97**: festività cristiane e civili distinte. `festGiorno` restituisce anche `cr` e `cv`; `portFeste` invia `r` (cristiane), `v` (civile), `s` (nome civile già nel cristiano, `festStesso`), `n` per i portali precedenti; `portale.html`: filtri `e` ⛪ e `k` 🇮🇹 (predefiniti acceso e spento, `feR` legge anche i file precedenti), riga civile `.fes.civ` (colore `--civ`), segno `.lc`; Calendario: `.fest.civ` nella griglia, due voci nell'agenda. Descrizione di `livello` in `COLD` corretta. Test: `portale.js`.

**v0.96.1**: portale, `portLuogoCom` riconosce il luogo della comunità anche nel testo riscritto dal calendario (`lgNorm`: accenti, punteggiatura, maiuscole, «Italia»; prima il nome contenuto nel testo, il più lungo, poi via e civico dell'indirizzo); `portLuogo` toglie «, Italia» dai luoghi non riconosciuti. Test: `portale.js`.

**v0.96**: Elenco, ordine definitivo dell'«Estesa» (`ORD_EST`, `EST_NASC`: nascoste nome2, nb, nc, forza, escludi, prec, cont); nuova colonna `ultima` (`ultimePrep` da `pubblicazioni()`, solo eventi passati, `cellaUltima` su due righe); «Base» compressa per i sorteggi (`PR_BASE`, `modoBase`, `COLB` larghezze fisse, `cellaIcona` per tipo, indirizzo con link a Google Maps, telefono `tel:`, nota del carisma; intestazioni a icona `thTesto`; non modificabili in tabella, `tbPerche` lo spiega); `applicaPreset` chiude la scheda entrando nella «Base» e la ripristina uscendo (`pannelloPrimaBase`), il clic sulla riga non la riapre nella «Base»; segno «incluso/escluso» accanto al nome (`segnoIE`); migrazione una tantum `colonne096`; icone `i-user`, `i-tel`, `i-nota`. Test: `elenco-colonne.js`, `grafica.js`.

**v0.95.1**: portale, `portMappa`: per i luoghi della comunità con città o CAP (`portIndCompleto`, con `geoParti`/`geoCitta`) la ricerca di Google Maps è «nome, indirizzo», non le coordinate; coordinate solo per indirizzi senza città né CAP; filtri predefiniti del portale `OPZ` (festività e compleanni dei fratelli accesi, figli e giorni da programmare spenti; scelte salvate rispettate). Test: `portale.js`.

**v0.95**: geocodifica di Milano con lo stradario del Comune (dataset ds634, API CKAN `datastore_search_sql`, tabella da `package_show` una volta per sessione): `geoMiDentro`, `geoMiVia`, `geoMiRisorsa`, `geoMilano` (civico esatto o stima sullo stesso lato, vie ambigue scartate, solo lettere e cifre nella query), primo passo di `geocodifica` per Milano, `GEO_MI_KO` dopo un errore; «Sposta il punto» / «Posiziona sulla mappa» (`Mappa.inizioSposta`, `fineSposta`, `clic`; `spostaBtn`, `spostaNota` in `rendiMapLista`; mirino `.mapbox.spo`); portale: nome del luogo della comunità (`portLuogoCom`, `portLuogo`). Test: `geocodifica.js`, `portale.js`.

**v0.94**: portale (`portale.html`) compatto, dal mock-up approvato dall'utente (Proposta A con compleanni): schede `.ev` con riquadro data `.dq` (`dCorta`), `.rg` con ora e luogo (`a.lu`, senza puntino), pulsante `a.nav` con l'icona del navigatore (`mapsUrl`); gruppi in testo continuo (`.un`, «ref.»); `.mese` e `.sett` centrati e dello stesso colore; righe `.rw` (`rigaHtml`) per compleanni, festività e giorni senza evento; giorno libero `.vuoto.lib` («no celebrazione», LIBERO, senza motivo; `portVuoti` non invia più il motivo), filtro ⏸️ solo sui giorni da programmare; pulsanti a scambio `#t-vis`, `#t-modo`; casella `#nome` che apre l'elenco `#lista` con ricerca `#cerca`, indice `#az` e Invio sull'unico nome trovato; tolti `#nomi`, `#b-elenco`, `#s-vis`, `#s-modo`. Test: `tests/portale.js`.

**v0.93**: nome breve e nome di coppia: `sigla` con `p.nb`, `coppieMappa`/`nomeCoppia`/`partiCoppia`/`siglaU`/`nomeUnita`/`nomiDoppi` (`38-frequenza.js`); campi `nb`, `nc` (`normP`, `COMUNI`, `sincronizzaCoppie`); opzione `S.impost.nomiBrevi` (file dati, fusione, `#i-nbr`); colonne `nb`, `nc` (`cellaNomeBreve`, `tbScrivi`, segnaposto dell'editor, nome di coppia non modificabile per i singoli); `testoStruttura` e bigliettini con `nomeUnita`; `riconosciRiga` con nomi di coppia come frase intera; portale `k`/`K` (`portPersona`, `unita` in `portale.html`). Test: `nomibrevi.js`, `portale.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.92.2**: geocodifica: ricerca strutturata di Nominatim (`geoCitta`, `street`/`city`/`postalcode`) quando il testo libero non trova il civico, `accept-language=it`, `geoStima` senza confronto della città. Esempio dell'utente: «Via Tagliamento 12, 20139 Milano» (non verificabile da qui: rete). Il fornitore è sempre Nominatim (`28-avvio.js` lo imposta all'avvio; nessuna scelta nell'interfaccia). Test: `geocodifica.js`.

**v0.92.1**: prima il nome, poi il cognome: `PR_BASE` (nome, cognome) con riordino una volta (`base0921`), card `.cmn`, Figli (colonne Nome, Cognome), `fm-r`, compleanni (`10-date.js`, `41-compleanni.js`), PDF (`13-mappa-pdf.js`), opzioni dell'importazione (`24`), intestazioni degli abbinamenti (`inC`, `29`). Test: `elenco-colonne.js`, `abbinamenti.js`, `formati.js`.

**v0.92**: Portale dei fratelli (`portale.html`): filtri a icona `#fis .fi` (al posto di `#b-opz`/`#opz`), nome scelto nella ricerca con la X `#cx` (tolta la riga `.io-c`), scorrimento orizzontale su `#corpo` (sul calendario `#mg` cambia mese), `.sett` nel colore `--acc`; luogo dell'evento senza filtro con i link a Google Maps (`portLuogo`, `portMappa`, campo `q`, `luogoHtml`). Test: `portale.js`.

**v0.91.1**: Portale per account: `P.acc`, `portAccVerifica` (configurazioni degli altri account messe da parte in `tesseract.portAcc`), `portAccOk` blocca le scritture su Drive finché la verifica non è fatta; configurazione su Drive con un file non raggiungibile ignorata e tolta (`portFileRaggiungibile`). Test: `chiaveportale.js`.

**v0.91**: Serie: «Programma settimane…» (`serieSettimane`, `serSettData`, `serSettCalc` in `37-serie.js`; giorni saltati con `serGiornoNo` e `dsAttesa`, limite `SER_MAX`); modello per riga in «Pubblica la serie» (`mod` nel passo, in `serieDati`/`normSerie`/`serieDaDati`, i file precedenti hanno ''). Test: `serie.js`.

**v0.90**: Tipo di evento libero nella pubblicazione: `modelliPer` (`51-modelli.js`) restituisce tutti i modelli tranne i compleanni, con prima quelli del caso; nella finestra dell'evento il modello decide il tipo anche con i gruppi (`22-calendario.js`); la forma (`unita` per un gruppo, `gruppi` per più gruppi) non dipende più dal tipo in `testoStruttura`, `gruppiEvento`, storico (`normStorico`, `stDaEvento`, marcatura sui gruppi unici), portale, mancanti, `caricaEvento`, «Sposta», lettura da Google (`daG`); il tipo `altro` con i gruppi entra nello storico e negli abbinamenti con «Entrambi». Test: `modelli.js`, `storico.js`, `abbinamenti.js`.

**v0.89**: Abbinamenti con gli incontri programmati: `calcola` (`29-abbinamenti.js`) conta gli eventi pubblicati con data futura (`AB.prog`, interruttore `#ab-prog`, contatore `nf`, «(programmato)» in matrice, graduatoria e vista per fratello); `coprepPesi` (`15-sorteggio-motore.js`) non filtra più per data; tabelle sempre disegnate, anche a 0 (scheda e riquadro della Dashboard). Test: nuovo `abbinamenti.js`, `peso.js`, `dashboard.js`.

**v0.88.2**: Elenco, «Estesa»: ordine nome, cognome, sesso (`PR_EST`), «Altri nomi» nascosta ma al suo posto in `ORD_EST`; larghezze predefinite ridotte in `COLS`; colonne strette `colStretta` con classe `th.hb` e filtro sovrapposto (`15-sovrapposizioni.css`); riallineamento una tantum `estesa0882`. Test: `elenco-colonne.js`, `nomi.js`.
**v0.88.1**: correzione dei fratelli inseriti più volte: `modale` registra i gestori che la funzione della finestra aggancia a `#host` (`hostAsc`) e `hostStacca` li toglie in `chiudiHost`, `modale` e `apriEvento`; prima si sommavano a ogni apertura (`35-inserimento.js`, e le finestre di `16`, `36`, `34`, `24`, `10`). Test: `inserimento.js` (quattro aperture, un solo inserimento), `finestre.js`.
**v0.88**: luogo per ogni sorteggio della serie: campo `luogo` del passo (`serPasso`, `serLuogo0`: «Nelle case» per la distribuzione, vuoto per il gruppo unico; `serLuogoTipo` al cambio del tipo), menu nella riga `[data-sxl]` con «Nessun luogo» e «Altro luogo…» (`serLuogoAltro`), nella finestra di pubblicazione `[data-spl]` con campo in riga `[data-spa]` e promemoria `#sp-mem`; tolto il luogo per tipo della v0.87.2. Formato: `luogo` in `serieDati`/`normSerie`/`serieDaDati` (file precedenti: predefinito del tipo); fusione invariata (blocco unico). Test: `serie.js`, `compatibilita.js`.
**v0.87.2**: «Pubblica la serie» con un luogo per tipo (`sp-sab-luogo`, `sp-mar-luogo`, con «Altro luogo…» e la casa), dal modello del tipo o dal primo luogo che non è «Nelle case» (`luoghiNonCasa`); il cambio di modello aggiorna il luogo. Verificato che il tipo dell'evento segue il tipo di ogni sorteggio dalla v0.67. Test: `serie.js`.
**v0.87.1**: menu contestuale sulle celle della tabella dell'Elenco (`mcCella`: cella attivata salvo dentro la selezione, Modifica, Copia, Incolla con `navigator.clipboard`, Svuota o Elimina, Apri la scheda, Aggiungi, Tasti) e sulle card della scheda «Bozze» (`mcBozza`, stesse voci di «Altro» più Apri e Pubblica; serie: Apri ed Elimina). Test: `menu.js`.
**v0.87**: contatori d'uso, opzione 1 (`55-uso.js`): solo sul dispositivo (LS `uso`, nessuna modifica del file dati, nessun invio), per giorno accessi, minuti attivi (azione negli ultimi 2 minuti), ore, tipo di dispositivo, schede (`mostra`) e comandi (`usoConta` in sorteggia, apriSostituisci, ribilancia, serieAvanti, pubblicaLista, portaleAggiorna a mano, pdfEsporta, salva a mano, menu contestuale, errori di `dg`); ultimi 90 giorni; riquadro «Uso del programma» in Impostazioni con interruttore, esportazione .json e «Azzera». L'opzione 3 (invio) resta esclusa: servirebbe un'eccezione scritta a `CLAUDE.md`. Test: `uso.js`.
**v0.86**: menu contestuale dell'app (`54-menu-contestuale.js`): `contextmenu` sul documento, menu del browser solo in caselle di testo, collegamenti e testo selezionato; voci dell'oggetto `mcOggetto` (riga dell'Elenco, giorno ed evento del Calendario, giorno della serie, bozze) e della scheda `mcPagina` (pulsanti visibili e attivi, «Vai a» con F1–F8); bigliettino con il menu esistente `apriMenu`; tasto Menu e Maiusc+F10 ancorati all'elemento attivo con fuoco sulla prima voce; finestra aperta: nessun menu; al tocco solo sugli oggetti. Test: `menu.js`.
**v0.85.2**: Serie, voce «Nessun incontro» nel menu del tipo delle righe (`serieNessuno`: `pausaSalva` per l'incontro della riga, riga tolta); tocco su un giorno tratteggiato `serieTogliPausa` (toglie solo quel giorno, divide i periodi); tratteggio anche nei giorni non d'incontro con un segno di quel giorno. Test: `serie.js`; `pause.js` reso indipendente dal giorno della settimana.

**v0.85.1**: descrizione di «Frequenza media dei gruppi» con i vantaggi (gruppi più equilibrati, meno interventi del responsabile in caso di assenze), anche in «Come funziona». Richiesta dell'utente del 14/12/2026.

**v0.85**: Sorteggio, «Frequenza media dei gruppi» (`#s-fmb`/`#m-fmb`, `fmb` in `parSab`/`parMar`): `genFascia` e `fmScarto` in `38-frequenza.js` (fino a `FM_TENT` costruzioni, il primo nella fascia o, col peso degli abbinamenti nel gruppo unico, il migliore fra quelli nella fascia; altrimenti il più vicino con un messaggio); voce in «Come funziona»; `rbPunti` con la fascia attiva misura solo l'uscita dalla fascia. Parametri non salvati, come gli altri. Test: `tests/fascia.js`.

**v0.84.9**: «Ribilancia» su tutta la serie (`53-ribilancia.js` riscritto con un motore unico `rbPiano`/`rbMotore`/`rbPunti` su più lavagne: distribuzioni per sorteggio, gruppi unici tra loro nello stesso ciclo (`seg` da `serieAnalisi`, escluso il sorteggio che chiude il ciclo), solo unità presenti in un solo gruppo unico; resto del gruppo unico ricostruito; applicazione con la cronologia di ogni passo); avviso sulla casualità nell'anteprima. Test: `tests/ribilancia.js` (serie).

**v0.84.8**: Sorteggio, comando «Ribilancia» (`#b-bil`, nuovo modulo `53-ribilancia.js`: `rbCalcola` ricerca locale a scambi di unità della stessa dimensione, scelta casuale tra i 3 migliori per «Riprova»; obiettivo lessicografico deficit dei rossi `R`, poi scarto `D`; vincoli: `avvisi`/`avvisiSab` non aumentano, `rbFissi` (lucchetti, referenti, inseriti d'ufficio), peso degli abbinamenti `pesoGruppo` + `RB_PESO`; gruppo unico solo se rosso, entrate da `rbEntraSab` con `statoCiclo`/`serStatoPrima`; anteprima `rbAnteprima` con `colHTML`, `rbApplica` con `snap`). Nessuna modifica al formato dei dati. Test: `tests/ribilancia.js`.

**v0.84.7**: Portale: «Elenco» e «Mostra» come icone SVG (freccia, filtro) con `aria-label`; pulsanti, ricerca e voci delle opzioni da 44 a 40 px (36 le voci). Richiesta dell'utente del 14/12/2026.

**v0.84.6**: Portale (`portale.html`): barra `.barra` fissa (`position:sticky`); «Mostra» (`#b-opz`) spostato nella prima riga accanto a «Elenco», ricerca più compatta, filtri sulla seconda riga; pannello delle opzioni dentro la barra. Richiesta dell'utente del 14/12/2026. Test: `tests/portale.js`.

**v0.84.5**: Portale (`portale.html`), «Personali»: tutti gli eventi visibili, nascosti solo i gruppi senza il nome scelto (`voci` non filtra più, `evHtml` mostra solo il proprio gruppo); evidenziazione del proprio gruppo e della scheda nel colore dell'evento (variabile `--ec` sulla scheda); messaggio «Nessun gruppo di preparazione con il tuo nome». Richiesta dell'utente del 14/12/2026. Test: `tests/portale.js`.

**v0.84.4**: Serie, programmazione dal calendario (`37-serie.js`): `SER_MIN` = 0, serie vuota; calendario sempre visibile con due mesi (`serCalMesi`, `SER_CAL.m`, ‹ › `[data-scm]`, `serCalSposta`), grande su PC; giorni senza incontro evidenziati (`.scno`); giorni rifiutati con avviso `serGiornoNo`/`serGiornoOk` (passati, `pausaDi`, evento dello stesso incontro); «Togli» per riga `serieTogli` (`[data-sxx]`); ordine di data automatico (`serRiordina` in `serieData` e `serieCalClick`); tolti `serieSposta`, `serRigaDrag`, `serieNumero`, «+», «−», numero e «Ordina per data». Test: `tests/serie.js`.

**v0.84.3**: Elenco, «Estesa» predefinita con tutte le colonne nell'ordine dell'utente (`PR_EST`, ordine iniziale della vista); colonne `nome2` («Altri nomi») ed `email` di tipo `pp` (per fratello, in `SUBK`, controllo con `normEmail`/`emailOk` in `tbNorm`); riallineamento una tantum delle viste salvate (LS `estesa0843`, salvo «Base» e «Compatta»); PDF: colonne `alt` e `mail` spente. Vincolo su `nome2` aggiornato in `CLAUDE.md` col consenso dell'utente. Nota: la prima colonna fissa è ora «Tipo». Test: `tests/elenco-colonne.js`, `nomi.js`, `pdfelenco.js`.

**v0.84.2** (lotto 24-ter): festività nel portale: `portFeste` (`festGiorno` con civili e cristiane, nome principale), campo `fe: [{d, n}]` nel formato 2 se `P.mo.e` (`portMo`, casella `#po-me` nelle Impostazioni del portale, spenta per impostazione); pagina: riga `.fes`, etichetta `.xf` nella vista Mese, opzione «Festività» in «Mostra». Test: `tests/portale.js`.

**v0.84.1** (lotto 24-ter): `52-pause-selezione.js`: «Altro → Giorni senza incontro…» apre la selezione sul Calendario (`S.cal.ps`, solo in memoria; `psAvvia`, `psClick`, `psApplica`, `psChiudi`; barra `#c-psbar` con motivo, «Elenco…», «Annulla», «OK»; celle `.psok`/`.pson`/`.psno` da `psCls` in `calMeseHtml`). Incontro dal giorno della settimana (`psTipi`); Maiusc+clic seleziona l'intervallo con entrambi gli incontri; «OK» riscrive solo le pause toccate (`t` per incontro, periodi di giorni d'incontro consecutivi, motivo della selezione o di quella toccata). Formato dei dati invariato. Test: `tests/pause.js`.

**v0.84** (lotto 24-ter): modelli di evento, `51-modelli.js`: campo `modelli` di primo livello nel file dati, `[{id,titolo,tipo,orig,s,hex,g,ora,fin,luogo,desc,pred,t}]`, `normModelli` (aggiunge i 14 predefiniti mancanti con identificativi fissi `m-…`, blocca tipo e origine dei predefiniti; file senza modelli: i colori di `impost.calStile` di sabato e martedì passano a «Eucaristia (di preparazione)» e «Parola (nelle case)»), fusione con `unisciLista`. Evento: `mod` nelle proprietà nascoste (`perG`/`daG`); `modelloEv` (senza `mod`: sorteggio unico, distribuzione e compleanni prendono il predefinito); `evStileCalc` parte dal modello; colore libero `evHexEv` per celle del Calendario e portale (testo scuro sui colori chiari). Scelta del modello `nuovoEventoScegli` («Nuovo evento», clic sul giorno), menu «Modello» nel pannello, «Salva come modello», `modelliElenco`/`modelloDlg` in «Altro», modello nella pubblicazione dal Sorteggio (`pubblicaDaBoard`) e dalla serie; menu dello stato della data: «Eucaristia (ospiti)» e «Parola (in comunità)». Colori per tipo delle Impostazioni: per Gruppo unico, Distribuzione e compleanni cambiano il modello predefinito (`stileTipoCambia`). Luogo «Nelle case» (`luoghiCasaNorm`: rinomina «Case dei fratelli», aggiunge id 9999 se manca, non eliminabile). Non fatto: la descrizione del modello non si riscrive quando l'app rigenera il testo dei gruppi (modifica dei gruppi, «Sposta»). Test: `tests/modelli.js`, `case.js`, `colori.js`, `compleanni.js`, `compatibilita.js`, `sincronizzazione.js`, `portale.js`, `serie.js`, `grafica.js`.

**v0.83.1** (lotto 24-ter): indicazione dell'utente: nel calendario e nel calendario del portale solo i nomi, cognomi puntati se serve; nella ricerca e nell'«Elenco» del portale i nomi completi. `testoStruttura` usa sempre `siglaU` (il terzo argomento non cambia più nulla); `portPersona`: `n` completo, `s` sigla, la pagina mostra `s` nei gruppi; `riconosciRiga` riconosce anche le sigle dei fratelli attivi se nome e cognome non bastano; `sigleMappa` chiamabile prima dell'esecuzione del modulo. Test: `frequenza.js`, `portale.js`.

**v0.83** (lotto 24-ter): portale, formato 2 (`c`, `s` negli eventi; `vuoti` con `portVuoti`: giorni d'incontro senza eventi dell'incontro né programmazione, `m` se «nessun incontro»; `comp` con `portComp`: titolo breve e giorno). Scelte della comunità `P.mo` (`portMo`, nel file privato su Drive con la configurazione). Pagina: viste Attività (separatori di mese e settimana) e Mese, ricerca sempre visibile con «Elenco» (tutti i fratelli in ordine alfabetico, «Chiudi» fisso in fondo; richiesta dell'utente durante la versione), «Personali/Tutti», «Mostra» per il fratello; apertura su «Tutti», su «Personali» se il nome è già scelto sul telefono. Barra non fissa (al telefono occupava un terzo dello schermo). Vincolo del portale aggiornato in `CLAUDE.md`. Test: `tests/portale.js`.

**v0.82.1** (lotto 24-bis): `50-calendario-multi.js`: «Ripeti…» (`#ev-rip`, `ripetiDlg`, `ripDate`: settimane, mese stesso giorno, mese stesso giorno della settimana; solo eventi senza gruppi né intera giornata; pubblicazione con `pubblicaLista`); «Modifica…» (`#c-mod`, `calModSel`, `calModOggetto`, `calModApplica`: titolo, orario, luogo, colore e simbolo, solo i campi spuntati; esclusi compleanni ed eventi di un'intera giornata); vista «Due mesi» (`S.cal.vista = 'due'`, `calMeseHtml` estratta da `rendiCal`, `calMesi`, titolo breve `calDueTit`). Nessuna modifica dei dati. Non fatto: scelta delle date nel calendario per «Ripeti» (si tolgono dall'elenco proposto). Test: `tests/calendario-multi.js`.

**v0.82** (lotto 24-bis): giorni senza incontro, `49-pause.js`: campo `pause` di primo livello nel file dati (non in `impost`, come proponeva la specifica: è un elenco con identificativi e si fonde con `unisciLista` come le bozze), `[{id,t:'sab'|'mar'|'ent',da,a,m,cre}]`, `normPause`; stato `ni` in `dsStato` (dopo evento, serie e bozza: l'evento prevale; sui martedì alterni solo nelle settimane attese o se segnato per quel giorno); segni di stato nelle celle del mese (`calStatiGiorno`, menu `calStatoMenu`); finestre `pausaDlg`, `pauseElenco`, nel nuovo menu «Altro» del Calendario `#c-altro` (che assorbe il pulsante «Storico» `#c-storico`). Promemoria a inizio settimana = voce «Da fare» esistente. Non fatto: comando dalla casella della Dashboard. Test: `tests/pause.js`, `compatibilita.js`, `sincronizzazione.js`.

**v0.81** (lotto 24): scheda «Bozze» nel Sorteggio (`S.bzVista` solo in memoria, classe `.bzv` su `#p-sorteggio`, `#bz-pag`; `S.mode` invariato, F9/F7 inattivi); card per data con alternative A/B/C, riepilogo per gruppo e anteprima chiusa, avvisi (tolti, non attivi), filtri e passate; Apri, Pubblica, Rinomina, Duplica, testo (`testoStruttura`), PDF (`creaDoc`), Elimina; Confronta (non in tutte, compagni diversi, referente); fascia «Bozza aperta» sulla lavagna; tolti la finestra e il pulsante «Bozze» della barra (`bozzeElenco` apre la scheda). Nessuna modifica dei dati. Non fatto: sigle dei ruoli nell'anteprima. Test: `tests/bozze-scheda.js`, `tests/bozze.js` adeguato.
