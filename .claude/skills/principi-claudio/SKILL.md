---
name: principi-claudio
description: "Le euristiche di Claudio (manuale 1.4) per progettare, rivedere e collaudare interfacce gestionali: 16 euristiche C01–C16, 10 di Nielsen N01–N10, 8 integrative I01–I08, specifiche di interazione, metodo di revisione R1–R7 e scheda di collaudo. Usala prima di ogni revisione grafica o dei comandi, di ogni nuova vista e in ogni critica di un'interfaccia, in Tesseract come in Argo. Ha la precedenza sulle altre skill di grafica: dove un'altra skill propone uno stile, questi principi decidono."
---

# Le euristiche di Claudio · 1.4

Principio guida: **l'operatore deve poter distogliere lo sguardo, tornare e sapere con certezza che cosa è successo.**

Le sigle servono a citare una regola nelle proposte, nelle segnalazioni e nei commit (es. «C04, I02»). Ogni segnalazione di una revisione indica la regola interessata.

## Precedenza fra le skill

1. Questi principi e le regole del progetto (`CLAUDE.md`, regole grafiche comuni) decidono.
2. `impeccable` (modalità **Operate**: interfacce di lavoro, precisione e sobrietà, schemi già noti) per critica, audit, layout e rifinitura.
3. `web-design-guidelines` come lista di controllo del codice (accessibilità, focus, moduli, tocco).
4. `frontend-design` solo per l'identità visiva (caratteri, colori, motivo della barra), con moderazione: un'app gestionale non cerca l'effetto, cerca la fiducia. Il suo invito al rischio estetico vale solo dove questi principi lasciano libertà.

## Le 16 euristiche di Claudio

| Rif. | Euristica | Come riconoscerla al lavoro |
|---|---|---|
| C01 | Ogni comando si spiega | Dopo una breve sosta capisco cosa farà il comando e su cosa agirà. |
| C02 | Ogni gesto riceve risposta | Anche una semplice selezione produce un cambiamento percepibile. |
| C03 | La conferma è proporzionata alla conseguenza | Un gesto ordinario non mi interrompe. Un esito importante rimane verificabile. |
| C04 | Il comando sta dove avviene l'azione | Posso intervenire sull'oggetto senza attraversare lo schermo. |
| C05 | La disposizione racconta la sequenza | I comandi dello stesso processo sono raggruppati e si leggono nell'ordine d'uso. |
| C06 | Ogni tipo di oggetto ha un'identità | Distinguo a colpo d'occhio i tipi di oggetto (in Tesseract: fratello, coppia, famiglia, gruppo, evento, luogo). |
| C07 | La luce si adatta a chi lavora | Posso scegliere quattro livelli di luminosità mantenendo la leggibilità. |
| C08 | Il tasto destro rispetta il contesto | Nel testo ritrovo gli strumenti di scrittura. Su un oggetto vedo le operazioni pertinenti. |
| C09 | Il puntatore anticipa il gesto | Prima di agire riconosco che cosa posso aprire, spostare o ridimensionare. |
| C10 | La pratica rende più veloci | Le scorciatoie sono visibili e coerenti. Posso selezionare più oggetti o un intervallo. |
| C11 | La direzione esprime l'intenzione | Nelle viste grafiche distinguo inclusione completa e intersezione. |
| C12 | Le date si scrivono come si pensano | Posso digitare in più formati o scegliere dal calendario. Un intervallo occupa un solo campo. |
| C13 | La ricerca è anche un punto di inserimento | Se manca una voce, la aggiungo senza ricominciare il lavoro. |
| C14 | Scorrimento e zoom condividono la stessa barra | Sposto la finestra visibile dal centro e ne regolo l'ampiezza dalle estremità. |
| C15 | L'intestazione lascia spazio al lavoro | Trovo subito i comandi frequenti e vedo i dati senza superare una sequenza di barre. |
| C16 | Lo spazio disponibile determina la composizione | Dal telefono al monitor grande cresce l'area di lavoro e posso confrontare più dati. |

Esempio C02–C03: dopo il clic il comando reagisce subito; durante la scrittura compare «Salvataggio in corso»; a operazione riuscita resta un riepilogo dell'oggetto e dell'esito; se la scrittura fallisce l'operatore vede che cosa non è stato registrato, conserva i dati e può riprovare.

## Le 10 euristiche di Nielsen · verifica per schermata

| N. | Principio | Prova |
|---|---|---|
| N01 | Visibilità dello stato del sistema | Dopo un clic, distinguo attesa, successo e fallimento? |
| N02 | Corrispondenza con il lavoro reale | Riconosco i termini e l'ordine delle operazioni che uso ogni giorno? |
| N03 | Controllo e libertà dell'utente | Posso uscire, correggere o annullare senza perdere lavoro? |
| N04 | Coerenza e convenzioni | Lo stesso comando mantiene significato, nome, icona e posizione? |
| N05 | Prevenzione degli errori | Un doppio clic, un omonimo o una selezione rimasta attiva possono causare un errore? |
| N06 | Riconoscimento anziché ricordo | Vedo l'oggetto, la selezione e i dati necessari senza ricordarli da un'altra pagina? |
| N07 | Flessibilità ed efficienza | Esistono un percorso evidente per chi inizia e uno rapido per chi ripete? |
| N08 | Estetica e design minimalista | Ogni elemento visibile serve alla decisione corrente? |
| N09 | Diagnosi e recupero dagli errori | Il messaggio spiega cosa è successo, cosa è rimasto salvato e come riprovare? |
| N10 | Aiuto e documentazione | Posso capire un comando nel punto in cui lo incontro? |

## Otto euristiche integrative

| Rif. | Euristica | Prova di accettazione |
|---|---|---|
| I01 | Coerenza | In tre schermate la stessa azione conserva nome, icona, colore semantico e comportamento. |
| I02 | Prevedibilità | Quando cambiano i dati, il comando principale resta nella posizione attesa. Una conferma non prende il posto di un altro pulsante sotto il mouse. |
| I03 | Reversibilità | Si corregge un errore. Dove annullare è impossibile, si mostrano prima le conseguenze e si prevede una rettifica tracciata. |
| I04 | Densità informativa | Si leggono le informazioni per decidere senza continui cambi di pagina né caratteri troppo piccoli. |
| I05 | Continuità operativa | Interrotto e ripreso il compito, restano leggibili modalità, destinatario, ultimo esito, conteggi e prossimo passo. I dati sono protetti in caso di blocco. |
| I06 | Progressività | La procedura ordinaria resta breve. Dettagli, storico e configurazione sono raggiungibili quando servono. |
| I07 | Accessibilità e alternative | Il lavoro è possibile da tastiera, con mouse e al tocco. Nessuna decisione dipende solo da colore, trascinamento o passaggio del mouse. |
| I08 | Economia dei movimenti | Si contano clic, distanze, ricerche ripetute e passaggi fra tastiera e mouse; si tolgono quelli che non migliorano il risultato. |

## Specifiche di interazione

Dove rapidità e sicurezza entrano in conflitto, si protegge prima l'operazione e i dati. I valori scelti per ogni applicazione si documentano.

- **Gerarchia.** Tipi di oggetto distinti con intestazioni, icone e pannelli riconoscibili; colore sempre affiancato da testo o forma. Comandi nell'ordine del lavoro, vicino all'oggetto. Un'azione su una selezione dice quanti elementi coinvolge. Azioni distruttive separate.
- **Aiuto contestuale (C01).** Ogni elemento interattivo ha una spiegazione breve: effetto, conseguenze, scorciatoia. Compare dopo circa 600 ms (intervallo 500–600) di sosta del mouse e con il focus da tastiera; si chiude con Esc; resta leggibile passandoci sopra. Al tocco un comando di aiuto visibile (la pressione prolungata può integrarlo). Le informazioni indispensabili restano sempre visibili, mai solo nel suggerimento.
- **Feedback proporzionato (C02–C03), quattro livelli.** 1. evidenziazione della selezione; 2. movimento breve e contatori aggiornati; 3. notifica temporanea (toast) **e** riepilogo persistente; 4. avviso persistente per gli errori o conferma preventiva per le operazioni critiche. Salvataggio: indicare l'attesa, impedire invii doppi, confermare solo a scrittura riuscita, riportare oggetto ed esito anche nel pannello. Errore: conservare i campi, messaggio persistente con rimedio; prima di un'azione irreversibile riepilogarne l'effetto. Una notifica temporanea può sfuggire: chi torna dopo un minuto deve poter verificare l'esito. Niente conferme ripetitive nelle operazioni in serie. Rispettare il movimento ridotto.
- **Composizione (C04–C06).** Azioni in sequenza verticale o orizzontale nel pannello pertinente; comandi frequenti vicini e facili da raggiungere (legge di Fitts); gruppi suggeriti da prossimità, somiglianza e regioni comuni (Gestalt). Azione primaria, alternativa e distruttiva distinte a vista. Icone esplicative accanto a testi leggibili.
- **Mouse e menu contestuale (C08–C09).** Menu nativo nei campi di testo; sugli oggetti le azioni applicabili al loro stato, dicendo se valgono per uno o più elementi; sempre anche un pulsante visibile e l'accesso da tastiera; sullo sfondo nessun menu inutile e funzioni del browser conservate. Puntatori: freccia = consultare; mano con indice = attivare o aprire; cursore a I = testo; mano aperta = afferrare; mano chiusa = spostare; divieto = destinazione non ammessa; doppia freccia = ridimensionare; croce = delimitare un'area.
- **Tastiera (C10).** Scorciatoie mostrate nei menu e nell'aiuto, convenzioni di Windows e macOS, modifica nativa del testo, conflitti col browser verificati. Ctrl/Cmd+clic aggiunge o toglie dalla selezione; Shift+clic seleziona un intervallo nell'ordine visibile; Ctrl/Cmd+A seleziona nel pannello attivo con ambito e conteggio espliciti; Ctrl/Cmd+C, V, Z; F2 modifica, Esc esce, Invio conferma quando sicuro; Tab e Shift+Tab in ordine logico; Canc richiede l'eliminazione, Shift+F10 apre il menu contestuale.
- **Selezione grafica (C10–C11, facoltativa).** Nelle viste spaziali, da sinistra a destra gli oggetti interamente inclusi (bordo blu continuo), da destra a sinistra quelli intercettati (bordo verde tratteggiato); evidenziazione anticipata; trascinamento di un oggetto distinto dalla selezione sullo sfondo; sempre un'alternativa senza trascinamento; conteggio visibile; si toglie un elemento senza perdere gli altri.
- **Barra con zoom a due maniglie (C14).** Solo in linee temporali e grafici con passaggi frequenti fra panoramica e dettaglio; negli elenchi e nei testi basta lo scorrimento ordinario. Centro = sposta a zoom costante; maniglia verso il centro = restringe, l'estremo opposto resta fisso; verso l'esterno = allarga. Estremi mostrati durante il trascinamento, maniglie che non si incrociano, comandi da tastiera, pulsanti di zoom e «Mostra tutto».
- **Ricerca e inserimento contestuale (C13).** Suggerimenti dal secondo carattere utile (tre se troppo rumorosi), ricerca in corso distinta da «nessun risultato». Tolleranza a maiuscole, accenti, apostrofi e spazi; prima le corrispondenze esatte, poi le parziali; dai quattro caratteri «Nomi simili» con piccoli refusi (anche due lettere invertite); grafia originale conservata; nessuna correzione automatica di identificativi, telefoni e codici. Tipi di oggetto distinti con icona ed etichetta, dati per distinguere gli omonimi, comandi di inserimento separati dai risultati e presenti anche senza risultati. Inserimento: scheda precompilata, segnalazione dei possibili doppioni (anche storici) con l'offerta di aprirli o riattivarli, vero omonimo ammesso, conferma esplicita, nuova voce selezionata nel flusso di partenza; se si annulla, ricerca e dati restano. Frecce, Invio, Tab, Esc; numero di risultati annunciato; voce attiva evidente. Mai dedurre un legame familiare dalla sola somiglianza dei cognomi.
- **Date e intervalli (C12).** Giorno, mese, anno. Accettati barra, trattino, punto, spazio e forma compatta (181226, 18 12 26, 18/12/26, 18-12-26, 18.12.26, 18122026); risultato mostrato in GG/MM/AAAA prima del salvataggio. Data impossibile (29/02/2025) segnalata, mai corretta. Anno a due cifre con due secoli plausibili: chiedere l'anno completo, mai indovinare una data di nascita. Intervalli con estremi inclusi («18 giorni selezionati · estremi inclusi»), in un solo campo modificabile anche da tastiera. Calendario leggibile e toccabile, Oggi, Cancella per i campi facoltativi, scelta diretta di mese e anno. Giorni civili anche al cambio dell'ora. Due date indipendenti non sono un intervallo.
- **Leggibilità e accessibilità (C07).** Quattro livelli di luminosità (chiaro, grigio medio, grigio scuro, scuro), preferenza ricordata. Contrasto WCAG AA in ogni tema: 4,5:1 testo normale, 3:1 testo grande ed elementi grafici necessari a riconoscere controlli e stati. Prove: tastiera, focus visibile, zoom al 200%, tocco, lettore di schermo, orientamento orizzontale; il focus torna al comando di origine alla chiusura di una finestra. Nomi accessibili ai pulsanti, esiti importanti annunciati.
- **Intestazione (C15).** Marchio, titolo, navigazione, comandi, filtri e messaggi si considerano insieme; ogni riga ha una funzione precisa; se la scheda attiva identifica già la pagina, il titolo può stare nella stessa fascia; comandi correlati accostati, occasionali in un menu riconoscibile; strumenti di un solo pannello dentro quel pannello; sempre visibili modalità, destinatario, selezione ed errori. Si misurano la distanza dal bordo superiore al primo dato utile e al primo comando frequente, e le righe complete visibili.
- **Composizione per spazio (C16).** Quattro profili, in pixel CSS effettivi (zoom, scala, orientamento, finestre affiancate):
  - Telefono 390×844 e 844×390: precedenza all'azione corrente; in orizzontale poche righe fisse; verificare con la tastiera aperta.
  - Portatile 14–15″, 1280×720 e 1366×768: altezza utile; ricerca, azione principale e ultimo esito visibili.
  - Monitor 20–23″, 1600×900 e 1920×1080: pannelli collegati affiancati, più righe e colonne, comandi vicini.
  - Monitor 26–32″, 1920×1080 e 2560×1440: tabelle e viste espanse, dettagli in parallelo quando riducono i passaggi, righe di testo brevi, conferme semplici compatte.
  Il passaggio fra composizioni si sceglie quando i contenuti perdono leggibilità o un pannello in più diventa utile; si provano anche larghezze intermedie e mezzo schermo. Prova comune C15–C16: elenco e scheda con molti dati, finestra ridimensionata con una selezione attiva; il lavoro resta intatto, i comandi raggiungibili, lo spazio in più mostra più dati o toglie passaggi.

## Metodo di revisione

1. **R1 · Revisione indipendente.** Schermate, finestre, pulsanti e stati vuoti; criticità registrate prima del confronto con chi ha progettato.
2. **R2 · Simulazione del lavoro.** Percorsi frequenti e rischiosi: clic, passaggi, tempi, errori, interruzioni, funzioni ridondanti e mancanti.
3. **R3 · Strumenti e skill.** Competenze di progettazione frontend, UX/UI, design system e accessibilità, valutate sullo stesso compito.
4. **R4 · Sistema grafico.** Caratteri, spaziature, dimensioni, temi, colori semantici, icone, targhette, pannelli, tabelle, moduli, finestre, animazioni; stati di attesa, errore e disabilitazione.
5. **R5 · Proposta.** Alternative confrontate sugli stessi scenari; soluzione concordata prima del codice.
6. **R6 · Realizzazione.** Modifiche coerenti raggruppate, dati protetti, percorso di ritorno alla versione precedente.
7. **R7 · Collaudo.** Prove iniziali ripetute, risultati confrontati, residui registrati.

Prima di scrivere codice: descrivere le tre operazioni più frequenti e quella in cui un errore costerebbe di più, con utente, dispositivo, risultato atteso e prova di riuscita. Le eccezioni alle regole si registrano con una motivazione.

## Scheda di collaudo

Per ogni compito tre prove: ordinaria, con interruzione, con errore. Dati fittizi realistici (in Tesseract solo i dati dimostrativi). Vecchia e nuova versione a parità di dispositivo e scenario. Si misurano tempo, clic, cambi di schermata, errori e richieste di aiuto; i risultati osservati si separano dalle ipotesi.

Campi: versione, dispositivo e scenario · risultato atteso e osservato · passi per riprodurre · evidenza e regola interessata · frequenza e gravità · correzione proposta · prova di accettazione e risultato dopo la modifica.

**Priorità:** prima i rischi per dati, persone e operazioni errate; poi blocchi e rallentamenti ricorrenti; infine le rifiniture visive. Un compito più rapido che aumenta gli errori va riprogettato. Accuratezza e sicurezza prima della velocità.

## Riferimenti

- [Nielsen Norman Group · 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [W3C · ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
