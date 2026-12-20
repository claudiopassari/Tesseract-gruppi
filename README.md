# Tesseract

Applicazione web per la gestione dei gruppi e del calendario di una comunità. Singolo file `index.html`, nessuna installazione, nessun server.

**Questo repository contiene soltanto il codice.** I dati delle persone (nomi, telefoni, indirizzi) non vanno mai inseriti qui: stanno in un file privato sul Drive dell'account Google che accede all'applicazione. All'apertura l'app mostra una schermata iniziale: accesso Google (apre l'ultima revisione del file su Drive), apertura di un file dal dispositivo, importazione di un CSV, oppure prosecuzione senza file. I dati dimostrativi, interamente fittizi, si caricano solo da Impostazioni e solo senza collegamento Google; non vengono mai salvati.

Versione del software: **v0.99.4** (visibile nella finestra Informazioni, icona «i» in alto). La sigla «v» indica il software, «Rev.» indicava la numerazione dei file dati, abolita dalla v0.34.

## Funzioni

- **Elenco**: tabella modificabile direttamente, una riga per famiglia (le coppie condividono casa, auto, indirizzo, figli, frequenza). Filtri per colonna, ordinamento, colonne spostabili e visibili a scelta, filtri per ruolo e frequenza, selettore singoli/tutti/coppie, scheda laterale comprimibile, annulla e ripeti, registro di sistema. Importazione ed esportazione CSV dall'icona del file. Su PC e tablet la tabella funziona a celle, come un foglio di calcolo: cella attiva, frecce, modifica con Invio, F2, doppio clic o scrivendo, selezione di righe, Canc, copia e incolla anche con Excel, riga «Aggiungi» (guida in «Altri comandi», «Tasti dell'elenco»). L'interruttore **Dettaglio / Modifica** sceglie se la tabella è in sola lettura e il tocco su una riga apre la scheda (predefinito su telefono) o se le celle si modificano (predefinito su PC); su telefono i filtri si aprono dal pulsante «Filtri».
- **Frequenza**: Assiduo, Regolare, Saltuario, Occasionale (poi Salito al Padre e Ha lasciato, esclusi dal sorteggio). Dalla v0.29 «Regolare» è il livello intermedio e «Lontano» è stato sostituito da «Occasionale»: i valori interni non cambiano, solo le etichette. Gli Occasionali sono sempre inseriti nei gruppi; l'opzione li sposta a riempimento per una struttura più solida.
- **Coppie**: una coppia è formata da un uomo e da una donna (vincolo applicato a «Forma coppia» e al cambio di sesso; le coppie esistenti dello stesso sesso sono segnalate, non modificate).
- **Incontri**: i due tipi di incontro si chiamano «Eucaristia» (Gruppo unico: preparazione e celebrazione; giorno predefinito il sabato) e «Parola» (Distribuzione; giorno predefinito il martedì); nome e giorno sono modificabili in Impostazioni → Incontri e sono salvati nel file dati.
- **Stato**: Attivo, Perso, Salito al Padre. Le persone Perse o Salite al Padre restano nell'elenco (nascoste dalla vista predefinita, visibili con il filtro «Persi e saliti al Padre»), non entrano mai nei sorteggi, non sono contate né mostrate sulla mappa. Nelle coppie lo stato è per persona.
- **Ruoli**: Responsabile e Vice (uno solo ciascuno), Corresponsabile, Catechista, Capo-cantore (sigla C-cant), Cantore, Ostiario, Didascalo, Capo-lettore (sigla C-let, dalla v0.68.3), Lettore, Presbitero, Carisma (con nota libera; di norma non partecipano: l'opzione «Includi anche i fratelli con carisma» nei parametri dei sorteggi li ammette).
- **Mappa**: fratelli e luoghi degli incontri, con interruttori di visibilità. MapLibre (WebGL), poi Leaflet, poi schema. Stile selezionabile: Standard (OpenStreetMap), Sobrio (pochi dettagli) e Scuro (entrambi OpenFreeMap, gratuito e senza chiave), Auto (segue il tema). Gli indirizzi nuovi o modificati si posizionano da soli in sottofondo (georeferenziazione automatica, v0.62), in Italia e all'estero, senza mai cambiare il testo dell'indirizzo.
- **Sorteggio**: tre schede, «Gruppo unico» (un solo gruppo), «Distribuzione» (gruppi delle case) e «Serie» (più sorteggi in sequenza, dalla v0.67), con modifica manuale. I parametri comuni (Composizione, Vincoli, Abbinamenti) hanno lo stesso ordine nelle due schede; seguono le sezioni specifiche. Il periodo del contatore (da 3 mesi a 100 anni) si regola nei parametri di «Singolo».
- **Abbinamenti**: la matrice si adatta alla larghezza disponibile e ha uno zoom proprio (pulsanti, Ctrl + rotella, pizzico su telefono) con barre di scorrimento a maniglie: il corpo scorre, le estremità ingrandiscono o riducono. «Adatta» mostra l'intera matrice, la percentuale ripristina la dimensione automatica.
- **Calendario**: vista mese e agenda sul calendario predefinito dell'account Google.
- **File**: ogni modifica è salvata subito nel file dati su Drive, senza creare revisioni (con l'accesso Google). L'indicatore in alto è verde se tutto è salvato, rosso mentre il salvataggio è in corso o non è riuscito (in tal caso è ritentato). Comandi: Salva ora, Crea backup ora, Apri da Drive o dal dispositivo, copia scaricabile. Backup automatico ogni mese (al primo accesso del mese), backup manuale a richiesta e backup di sicurezza prima di un'importazione che sostituisce l'elenco o dell'apertura di un file dal dispositivo; i backup non sono mai sovrascritti né eliminati dall'app.
- **Impostazioni**: account Google, nome della comunità, cartelle Drive (dati, backup, esportazioni), esportazione e importazione del calendario (.ics e .json), tema (predefinito: Scuro; disponibili Chiaro, Scuro, Pergamena, Scriptorium), carattere, mappa, orari.

Il file dati è unico per account e si chiama `TesserACT.json` (cartella `Tesseract / SAVE`). I file creati dalle versioni precedenti (`TesserACT_NOME-COMUNITA.json`, anche con numerazione `_Rev.N`) sono riconosciuti e mantengono il loro nome.

**Cartelle su Drive.** Con l'ambito `drive.file` l'app vede solo i file e le cartelle che ha creato o che l'utente le ha indicato con il selettore. Due modi: (1) «Percorso…» (testo `Cartella/Sottocartella`): le cartelle mancanti sono create dall'app; una cartella già esistente creata a mano non è visibile e ne verrebbe creata una omonima; (2) «Scegli…» con il selettore di Google (richiede una chiave API e il numero del progetto, facoltativi, da inserire in Impostazioni → Account Google → Selettore).

## Come funziona il sorteggio

**Eucaristia (Gruppo unico).** Candidati = tutti, meno i bloccati, gli esclusi e i forzati (questi entrano sempre). Probabilità di estrazione proporzionale a `(1 + max − contatore)^(2·equità)` per il contatore del periodo scelto, moltiplicata, se attiva l'opzione, per un fattore della frequenza (1; 0,55; 0,2; 0,04) elevato all'intensità. I Lontani entrano solo a riempimento (se l'opzione è attiva); i fratelli con carisma sono esclusi salvo l'opzione di inclusione; persi e saliti al Padre non sono mai considerati, se serve per raggiungere la dimensione. Con «Coppie unite» una coppia conta come un'unità; se uno dei due è escluso, lo è l'unità intera.
L'**indice di casualità** va da 0 (gruppo scelto interamente per priorità) a 100 (equivalente a un'estrazione senza priorità); 0 e 100 sono i due estremi calcolati sullo stesso insieme di candidati.

**Parola (Distribuzione).** Tutti i fratelli sono distribuiti in N gruppi (o gruppi da K). Un algoritmo di ricerca locale minimizza le violazioni: almeno una casa e una macchina per gruppo, almeno un fratello per ciascun ruolo scelto in «Almeno un ruolo per gruppo», un referente in coppia, dimensioni omogenee e, se attiva l'opzione, medie di frequenza omogenee. I Lontani sono sempre inseriti nei gruppi, ma non servono a soddisfare i vincoli. Se un vincolo è impossibile, il gruppo mostra un avviso.

## Accesso Google: come si configura

Da v0.4 l'ID cliente della distribuzione ufficiale è già incluso in `index.html` (`CLIENT_ID_FISSO`): chi usa il link pubblicato deve soltanto toccare «Accedi con Google». Finché l'app è in stato «Test», possono accedere solo gli utenti di prova elencati dal titolare del progetto Google Cloud. La procedura seguente serve a chi pubblica una propria copia.

1. Pubblicare l'app su GitHub Pages (vedi sotto): serve l'indirizzo `https://NOME.github.io`.
2. Nella [Google Cloud Console](https://console.cloud.google.com/) creare un progetto e abilitare **Google Calendar API** e **Google Drive API**.
3. In «Google Auth Platform»: «Branding» (nome e email di assistenza); «Destinatari» → Esterno, stato Test, aggiungere come utente di prova l'account che userà l'app; «Accesso ai dati» → ambiti `drive.file` e `calendar.events.owned`.
4. «Client» → Crea client → Applicazione web → «Origini JavaScript autorizzate»: solo l'origine (`https://NOME.github.io`), senza percorso.
5. Copiare l'ID cliente in Impostazioni → Account e dati, oppure nella costante `CLIENT_ID_FISSO` in `index.html` (l'ID cliente non è un segreto).
6. «Accedi con Google». Alla prima connessione compare «app non verificata»: Avanzate → Continua (solo per gli utenti di prova).

Guida ufficiale: [Get your Google API client ID](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid).

Note:
- L'accesso non funziona dall'anteprima integrata né da un file locale: usare la pagina pubblicata in un browser.
- Il token dura circa un'ora e non si rinnova da solo: alla scadenza compare un avviso con «Riconnetti»; le modifiche restano nella pagina e vengono salvate dopo la riconnessione.
- In stato «Test» il consenso scade dopo 7 giorni.
- Il file dati è creato dall'app (ambito `drive.file`) e ogni modifica è salvata subito, con controllo dei conflitti: se il file su Drive è stato modificato altrove, il salvataggio si ferma e l'app chiede quale versione conservare. Un vecchio `tesseract-dati.json` viene riconosciuto e convertito alla prima apertura.
- Gli eventi creati dall'app portano nascosti i gruppi (solo identificativi numerici); i contatori derivano da questi eventi. Gli eventi creati altrove sono mostrati ma non contati.

## Novità della v0.99.4

- **Elenco, modifica al primo clic**: in modalità «Modifica» il primo clic su una cella apre subito la modifica. Nei campi di testo il cursore va alla fine del testo; le colonne a elenco (sesso, frequenza) e i ruoli aprono la scelta; le colonne Sì/No cambiano valore al clic (Ctrl+Z lo annulla). Il doppio clic su una cella Sì/No la cambia una volta sola. Esc chiude il campo e lascia la cella attiva, per Canc, copia e incolla delle celle. Ctrl+clic, Maiusc+clic, Alt+trascina e il clic sul numero di riga selezionano senza modificare.
- Corretti due clic persi: su un'altra cella e su «Aggiungi» mentre una cella era in modifica (la conferma ridisegnava la tabella prima del rilascio).

## Novità della v0.99.3

- **Turni dell'Eucaristia: tolta la modalità «Automatico»**, che ignorava le marcature fatte a mano e rendeva inutile il ciclo mostrato nella Dashboard e nell'Elenco. Restano «Ciclo» (predefinito) e «Libero»; chi aveva scelto «Automatico» passa da solo al Ciclo.
- **Ciclo con precedenza**: nuova casella «Precedenza a chi non prepara da più tempo» (attiva di default, visibile solo nel Ciclo). Fra chi non ha ancora preparato nel ciclo entra prima chi aspetta da più tempo (conta anche la prossima preparazione già programmata); a parità, chi ha preparato meno volte nel tempo di riferimento. I vincoli e i presenti attesi restano prioritari: la precedenza non porta in un gruppo chi lo renderebbe rosso. Simulazione di 40 settimane sui dati dimostrativi: nessuno prepara due volte nello stesso ciclo e l'attesa massima fra due preparazioni scende da 15 a 11 settimane.
- **Marcatura di nuovo con conferma**: alla pubblicazione tornano la casella «Marca i fratelli alla pubblicazione» e la finestra «Marcatura dei fratelli», anche nelle serie. Chi è segnato a mano «Preparato nel ciclo» non è estratto fino alla chiusura del ciclo.

## Novità della v0.99.2

- **Testi più leggibili in tutti i temi**: festività del Calendario, avvisi gialli della Dashboard e targhetta gialla «≈ X su N» dei gruppi hanno un oro più scuro sui temi chiari (contrasto almeno 4,5:1); nel tema Scuro i testi in rosso (avvisi della barra in basso, «da programmare», motivi accanto ai nomi) sono più chiari. Le festività sono un po' più grandi.
- **Tasti F1–F8** della barra laterale più grandi e leggibili.
- **Dashboard**: i punti della programmazione sono di 24 pixel. Nei riquadri «Programmazione» e «Abbinamenti», che contengono altri pulsanti, da tastiera si usa «Calendario ›» e «Tabella completa ›».
- **Lettore di schermo**: le maniglie di trascinamento dei nomi, quelle per allargare le colonne e la barra di scorrimento sono ignorate (le stesse azioni si fanno dal menu del nome, da «Sostituisci» e dalla tastiera); le barre del grafico «Uso del programma» si leggono come immagini con la loro descrizione.

## Novità della v0.99.1

- **Sorteggio sul portatile**: dopo il sorteggio il riquadro «Parametri» si riduce a una striscia verticale a sinistra (tra 1001 e 1599 pixel di larghezza; sugli schermi più grandi resta aperto). Si riapre con un clic sulla striscia, o con Invio, e si richiude allo stesso modo, a ogni larghezza. I gruppi della Distribuzione stanno in tre colonne e sono interi: scorre l'intera griglia, non più ogni gruppo.
- **Parametri più brevi**: di Abbinamenti, Presenti attesi e Turni resta visibile una riga; vantaggi, limiti e funzionamento si aprono con «Vantaggi e limiti» e «Come funziona».
- **Comandi del file in un solo posto**: «Salva ora», «Crea backup ora», «Ricarica da Drive», «Apri un backup», «Apri dal dispositivo», «Scarica una copia» e il rapporto per la segnalazione stanno solo nel menu ▾ accanto a «Salva». In Impostazioni → File e salvataggi restano il nome della comunità, lo stato del file e il pulsante «Apri il menu del file».
- **Aspetto**: righe dell'elenco, scheda laterale e barra laterale si scelgono con selettori a due voci (Comode/Compatte, Espansa/Compressa, Estesa/Compatta) che mostrano la scelta attuale.
- **Coerenza**: il filtro «Mostra» del Calendario con categorie nascoste non è più nero (il nero resta a «Pubblica») e dice «1 nascosta»; nelle Bozze il filtro delle serie si chiama «Delle serie»; nelle schede Serie e Bozze la barra in basso non mostra più i numeri dell'ultimo sorteggio.

## Novità della v0.99

- **Sorteggio sul telefono, in verticale**: «Sorteggia» e «Pubblica» mostrano di nuovo l'etichetta intera (prima si riducevano a un quadrato e il testo usciva dal pulsante). Accanto restano Annulla, Ripeti e il menu «Altro», che ora contiene anche «Ribilancia». La spiegazione su come spostare i nomi è nella finestra «Come funziona il sorteggio».
- **Telefono in orizzontale**: la navigazione diventa una colonna di icone a sinistra; nel Sorteggio i comandi stanno in una colonna a destra, che resta ferma mentre scorrono i gruppi. La descrizione del tipo e la riga del ciclo lasciano spazio ai gruppi (il ciclo resta nel menu «Altro»). Prima il gruppo estratto non si vedeva affatto.
- **Bersagli al tocco**: al telefono le icone dell'intestazione (avvisi, informazioni, stato del file) sono di 44 pixel; al tocco stella e lucchetto dei nomi hanno la stessa area della maniglia; «Predefiniti» e «Casualità» sono più alti.

## Novità della v0.98.1

- **Sorteggio, pulsante «Predefiniti»**: nel riquadro «Parametri», accanto all'indice di casualità, riporta in un colpo solo le opzioni del gruppo unico e della distribuzione ai valori del primo avvio (vincoli, abbinamenti, presenti attesi, turni su Automatico, fratelli per gruppo). I gruppi già estratti restano come sono.

## Novità della v0.98

- **Sorteggio con gli scambi**: il sorteggio estrae a caso rispettando lucchetti, disponibilità, ciclo e vincoli; poi prova a scambiare fratelli (o coppie con coppie) per migliorare i gruppi, senza mai scoprire un vincolo. Ordine di importanza: vincoli, turni, presenti attesi, attesa, abbinamenti.
- **Presenti attesi al posto della frequenza media**: ogni gruppo mostra «≈ X su N», calcolato dalla frequenza (Assiduo 95%, Regolare 75%, Saltuario 45%, Occasionale 15%; senza frequenza vale Regolare). Verde dal 65%, giallo dal 50%, rosso sotto il 50% o sotto 3 presenti attesi. L'opzione «Evita i gruppi che non riescono a preparare» (accesa) scambia i fratelli finché nessun gruppo è rosso; se non si riesce compare un avviso. Tolti i livelli Lieve, Media e Forte. «Ribilancia» usa gli stessi numeri.
- **Abbinamenti Spento, Normale, Forte**: contano le volte in cui due famiglie hanno preparato insieme nel **tempo di riferimento**, il tempo perché ognuno possa preparare con tutti ((fratelli − 1) ÷ (fratelli per gruppo − 1) Parole, con un margine di una volta e mezza). Cambia da solo con il numero dei fratelli ed è indicato nella Dashboard, con la quota di famiglie incontrate.
- **Turni dell'Eucaristia: Automatico, Ciclo, Libero**: «Automatico» (predefinito) fa entrare prima chi ha preparato meno volte nel tempo di riferimento e, a parità, chi aspetta da più tempo. Le marcature del ciclo restano aggiornate in silenzio alla pubblicazione, senza domande, per poter tornare al ciclo. La scelta è una preferenza del dispositivo.
- **Valori predefiniti per tipo, non più legati**: Parola con presenti attesi e abbinamenti Normale; Eucaristia con turni automatici e presenti attesi, abbinamenti spenti. Descrizioni delle opzioni riscritte con vantaggi e limiti, anche nella finestra delle informazioni sul sorteggio.
- **Elenco**: nuova colonna «Prossima prep.» (prossima Eucaristia e prossima Parola già pubblicate) accanto a «Ultima prep.»; la «Base» sta ancora in una schermata.
- Simulazione su dati dimostrativi (test `scambi.js`): con molti fratelli poco presenti i gruppi rossi della Parola scendono da circa il 30% all'1%; le coppie di famiglie incontrate in 14 settimane passano dal 58% (Spento) al 75% (Normale) e al 77% (Forte); in 30 Eucaristie ognuno prepara da 2 a 5 volte in automatico, da 0 a 6 in libero.

## Novità della v0.97

- **Portale, festività cristiane e civili distinte**: due filtri, ⛪ «Festività cristiane» (accese all'apertura) e 🇮🇹 «Festività civili» (spente). Le cristiane in corsivo oro, le civili in blu. Nei giorni con entrambe resta una sola riga con il nome cristiano e accanto il segno della festa civile: il suo nome se è diverso («Tutti i Santi» con «Ognissanti»), altrimenti «civile» (Natale, Epifania, Pasqua, Santo Stefano). La scelta già fatta da un fratello per la vecchia «Festività» vale per le cristiane. Il portale si aggiorna alla prossima pubblicazione dall'app.
- **Calendario dell'app**: nella griglia del mese il nome di una festa solo civile è in rosso, come il numero del giorno; nell'agenda festività cristiane e «festa civile» sono due voci distinte.
- **Elenco, descrizione della Frequenza corretta**: non dà precedenza nell'estrazione; esclude chi non è attivo e serve alla frequenza media dei gruppi e a «Ribilancia».

## Novità della v0.96.1

- **Portale, nome del luogo**: il calendario riscrive spesso il luogo dell'evento (toglie la virgola tra nome e indirizzo, aggiunge «, Italia», cambia maiuscole e apostrofi), e il portale non lo riconosceva più come luogo della comunità: mostrava l'indirizzo intero. Ora il luogo si riconosce dal nome contenuto nel testo, oppure dalla via con il civico, e il portale mostra il solo nome con il link. Per un luogo che non è tra quelli della comunità resta il testo dell'evento, senza «, Italia».

## Novità della v0.96

- **Elenco, ordine definitivo delle colonne («Estesa»)**: tipo, nome, cognome; poi la preparazione (ruoli, frequenza, idoneo, casa, auto, ciclo, Eucaristia, Parola, ultima preparazione); poi i dati della persona (sesso, nascita, età, indirizzo, telefono, email, numero e nomi dei figli, nota del carisma). Nascoste, al loro posto se le si mostra: altri nomi, nome breve e di coppia subito dopo il cognome; «Sempre incluso» e «Sempre escluso» dopo la preparazione.
- **Nuova colonna «Ultima prep.»**: la data dell'ultima Eucaristia (E) e dell'ultima Parola (P) già avvenute, dagli eventi pubblicati; con l'anno se risale a più di un anno fa. Ordinabile; il passaggio del mouse mostra le date intere.
- **Vista «Base» per i sorteggi**: tutte le informazioni utili in una schermata da 20-21 pollici. Tipo, indirizzo, telefono e nota del carisma sono icone: al passaggio del mouse compare il testo; un clic sull'indirizzo apre Google Maps, sul telefono avvia la chiamata. Ci sono anche ultima preparazione, età e numero dei figli. In questa vista indirizzo e telefono si modificano nella scheda o nell'«Estesa».
- **Scheda chiusa nella «Base»**: scegliendo la «Base» la scheda laterale si chiude per dare spazio alle colonne, e un clic su una riga non la riapre; si apre con il pulsante della scheda o con Invio. Tornando a un'altra vista la scheda torna com'era. Sotto i 1000 px non cambia nulla.
- **«Sempre incluso» e «Sempre escluso»**: nascoste in tutte le viste, si cambiano nella scheda (Opzioni). Quando sono attive, accanto al nome compare «incluso» o «escluso».
- Le viste «Estesa» e «Base» salvate sul dispositivo prendono una volta il nuovo ordine; quelle personalizzate restano come sono.

## Novità della v0.95.1

- **Portale, link alla mappa e navigatore**: per un luogo della comunità si passa a Google il nome e l'indirizzo scritto (per esempio «Oratorio San Luigi, Via Tagliamento 12, 20139 Milano»), non più le coordinate dell'app. Google cerca l'indirizzo da sé e trova il civico anche dove la posizione sulla nostra mappa è imprecisa. Le coordinate restano solo come ripiego, per un indirizzo senza città né CAP. È un normale link a Google Maps: nessuna chiave, nessun costo.
- **Portale, filtri all'apertura**: accesi festività e compleanni dei fratelli; spenti compleanni dei figli e giorni da programmare (i giorni liberi, «no celebrazione», si vedono sempre). Le scelte fatte da un fratello sul suo telefono restano.

## Novità della v0.95

- **Indirizzi di Milano**: OpenStreetMap non ha molti civici di Milano (per esempio trova «Via Tagliamento 12» solo a Rozzano, Segrate e Vimodrone). Per gli indirizzi del Comune di Milano (città «Milano» o CAP 201xx senza città) la georeferenziazione interroga prima lo stradario ufficiale del Comune ([«Numeri civici coordinate»](https://dati.comune.milano.it/dataset/ds634-numeri-civici-coordinate), licenza CC BY 2.5 IT), che ha tutti i civici con le coordinate. Si inviano solo il nome della via e il numero.
  - Civico presente: posizione esatta. Civico assente (per esempio una numerazione che salta): stima tra i civici vicini dello stesso lato della via.
  - Abbreviazioni («V.le», «C.so», «P.za»), preposizioni («Corso di Porta Romana») e apostrofi («Piazza Sant'Ambrogio») sono riconosciuti; il tipo scritto (Via, Viale…) si confronta per intero.
  - Se la via non è nello stradario, o il nome è ambiguo, o il servizio del Comune non risponde, si prosegue come prima con OpenStreetMap (e per la sessione il Comune non si interroga più).
- **Sposta il punto**: nella scheda Mappa, scelto un fratello o un luogo, «Sposta il punto» (oppure «Posiziona sulla mappa» se l'indirizzo non è stato trovato) e poi un tocco sulla mappa fissano la posizione di tutta la famiglia. L'indirizzo scritto non cambia; Esc annulla l'attesa, Ctrl+Z la modifica. Non disponibile con la mappa schematica.
- **Portale**: per un luogo della comunità il link alla mappa mostra solo il nome del luogo, anche se nell'evento è scritto con l'indirizzo; il link porta comunque all'indirizzo giusto.

## Novità della v0.94

- **Portale più compatto**: ogni incontro è una scheda con la data in un riquadro a sinistra, il titolo, ora e luogo su una riga e, in alto a destra, il pulsante rotondo del navigatore (indicazioni stradali con Google Maps) al posto di «Indicazioni». I gruppi sono scritti di seguito, il proprio evidenziato.
- Mesi e settimane come separatori centrati tra due linee, scritti nello stesso colore.
- Compleanni, festività e giorni d'incontro senza evento occupano una riga sola. Il giorno dichiarato libero (segnato «nessun incontro») è evidenziato: «Parola: no celebrazione» con l'indicazione LIBERO, senza il motivo, che non si invia più al portale. Il giorno non ancora programmato resta attenuato («da programmare»); il filtro ⏸️ nasconde solo questi.
- In alto due pulsanti a scambio: «Solo io / Tutti» e «Attività / Mese»; l'etichetta dice cosa si sta vedendo. Filtri a icona centrati sulla seconda riga.
- Toccando la casella del nome si apre l'elenco di tutti i fratelli a tutto schermo, per iniziale, con la ricerca in alto e l'indice A-Z a destra (tocco o scorrimento del dito); la tastiera si apre solo toccando la ricerca.

## Novità della v0.93

- **Nome breve e nome di coppia**, senza omonimi e ricalcolati da soli a ogni inserimento, modifica o cancellazione:
  - nome breve: solo il nome, con le lettere del cognome se un altro fratello attivo si chiama uguale («Paola C.»);
  - nome di coppia: marito e moglie («Massimo e Francesca»), con le lettere del cognome sui nomi omonimi solo se un'altra coppia ha gli stessi due nomi («Massimo T. e Francesca T.»).
- Si usano nei testi del calendario, nel portale e nei bigliettini («Chi manca alla chiusura del ciclo»). Impostazioni, «Calendario della comunità»: interruttore «Nome breve e nome di coppia» (acceso); spento si usano nome e cognome.
- Elenco: colonne «Nome breve» e «Nome di coppia», nascoste per impostazione (si aggiungono dalle colonne). Il valore automatico è in grigio; se ne scrive uno a mano lo si conserva nel file, svuotando la cella torna automatico. Un nome uguale a quello di un altro fratello o di un'altra coppia è segnalato.
- La rilettura dei testi dal calendario riconosce anche i nomi di coppia e quelli scritti a mano.
- I testi già pubblicati non cambiano da soli: per aggiornarli si ripubblica l'evento.

## Novità della v0.92.2

- **Georeferenziazione più precisa sui civici** (segnalazione su Milano): se la ricerca a testo libero trova solo la via, si prova la ricerca strutturata (via e civico, CAP, città); i risultati sono chiesti in italiano; nella stima dai civici vicini la città non si confronta più per nome («Milan»/«Milano»), bastano la stessa via e la distanza.

## Novità della v0.92.1

- **Prima il nome, poi il cognome**: nell'Elenco (vista «Base», con le schede su telefono), nei Figli, nella scelta del fratello, nei compleanni, nel PDF dell'elenco («Mario e Anna Rossi»), nell'importazione dal calendario e nelle intestazioni degli abbinamenti («Mario R.»). L'ordinamento resta per cognome; la «Compatta» resta una riga per famiglia con il cognome in testa. La vista «Base» salvata sul dispositivo si riordina una volta.

## Novità della v0.92

Portale dei fratelli (`portale.html`):
- **Filtri sempre visibili, a icona**, sulla riga della ricerca e solo quelli attivabili: ⏸️ giorni senza preparazione, 🎂 compleanni dei fratelli, 🎈 compleanni dei figli (o il simbolo scelto dalla comunità), ⭐ festività. Toccati si spengono (grigi) o si riaccendono; il pulsante «Mostra» non c'è più.
- **Ricerca più corta; il nome scelto resta nella casella**, con una X a destra: la X (o cancellare il testo) toglie il nome e torna a «Tutti». Tolta la riga «Ciao … Non sei tu? Cambia nome».
- **Scorrimento orizzontale**: sul calendario del mese cambia mese; altrove passa da «Attività» a «Mese» e viceversa.
- Le righe «settimana dal …» sono nel rosso dei mesi.
- **Luogo dell'incontro** com'è scritto nell'evento, con il link che apre Google Maps e il pulsante «Indicazioni» per il navigatore (con le coordinate, se il luogo è georeferenziato nei luoghi della comunità). «Nelle case» resta senza link. Il portale va aggiornato una volta dall'app perché il luogo compaia.

## Novità della v0.91.1

- **Portale legato all'account Google**: la configurazione del portale (file, chiave di cifratura, codice) vale solo per l'account con cui è stata creata o letta. Entrando con un altro account sullo stesso browser non passa più al suo Drive e non si crea un secondo portale; tornando al primo account si ritrova la sua. Una configurazione copiata in passato nel Drive di un account che non raggiunge il file viene ignorata e tolta. La chiave API resta del dispositivo (è dell'app, uguale per ogni account).

## Novità della v0.91

- **Serie, «Programma settimane…»**: nella programmazione della serie, accanto a «Ricomincia», si indicano la data d'inizio e il numero di settimane (da 1 a 10, proposte 4): il programma aggiunge il gruppo unico in ogni giorno dell'Eucaristia e la distribuzione in ogni giorno della Parola, con il luogo predefinito. Data proposta: il primo giorno della Parola dopo l'ultima Parola in calendario (o dopo l'ultima data della serie, se è più avanti). Si saltano, con un elenco, i giorni passati, senza incontro, con l'incontro già in calendario, le settimane senza Parola secondo il ritmo delle Impostazioni e quanto supera i 20 sorteggi.
- **Serie, modello per ogni sorteggio**: in «Pubblica la serie» ogni riga ha il suo modello (predefinito: quello scelto per il tipo); il modello decide titolo, orario e tipo dell'evento e resta salvato nella serie.

## Novità della v0.90

- **Tipo di evento libero nella pubblicazione**: pubblicando il gruppo unico o la distribuzione si può scegliere qualsiasi modello (Eucaristia, Parola, Convivenza, altri). Predefiniti: «Eucaristia (di preparazione)» per il gruppo unico, «Parola (nelle case)» per la distribuzione. Il modello decide anche l'incontro per cui l'evento conta: un gruppo unico pubblicato come Parola copre il giorno della Parola nella Dashboard e nel Calendario e conta negli abbinamenti della Parola.
- Gli altri eventi con i gruppi (es. una convivenza) contano negli abbinamenti con «Entrambi», non nel peso del sorteggio, e non coprono i giorni d'incontro.
- La marcatura del ciclo resta proposta per ogni gruppo unico, qualunque sia il modello; si può togliere con la casella.
- «Nuovo evento» offre anche «Eucaristia (di preparazione)» e «Parola (nelle case)»; tutte le liste dei modelli li mostrano tutti, tranne i compleanni.
- «Pubblica la serie»: il modello scelto per ciascun tipo decide anche il tipo dell'evento (la scelta per ogni riga arriva nella v0.91).

## Novità della v0.89

- **Abbinamenti con gli incontri programmati**: gli incontri già pubblicati con data futura contano nelle tabelle degli abbinamenti (riquadro della Dashboard e scheda Abbinamenti) e nel sorteggio «Favorisci chi ha preparato meno insieme». Nelle tabelle la data futura si legge «(programmato)».
- Le tabelle degli abbinamenti sono **sempre visibili**: senza incontri tutti i valori sono 0, e si vede chi ha preparato con chi anche dopo un solo incontro.
- Scheda Abbinamenti: interruttore «Con gli incontri programmati», acceso per impostazione. Il sorteggio li conta sempre, qualunque sia l'interruttore.

## Novità della v0.88.2

Elenco, vista «Estesa» più compatta.
- Ordine: Tipo, **Nome, Cognome, Sesso**, Nascita, Età, Frequenza, Ruoli, Telefono, Email, Indirizzo, poi le colonne sì/no, N. figli, Ciclo, Figli, Nota carisma.
- «Altri nomi» è nascosta per impostazione: si mostra da «Colonne» e compare subito dopo il cognome.
- Colonne più strette, soprattutto quelle con i pulsanti sì/no (Casa, Auto, Incluso, Escluso, Idoneo, Euca., Paro., Ciclo) e N. figli: l'icona del filtro sta sopra l'intestazione e compare al passaggio del mouse o quando il filtro è attivo.
- Le colonne restano ridimensionabili (trascinando il bordo destro dell'intestazione; doppio clic per adattarla al contenuto) e spostabili (trascinando l'intestazione). Le larghezze scelte a mano restano.
- Chi ha la vista «Estesa» salvata sul dispositivo riceve una volta il nuovo ordine.

## Novità della v0.88.1

Correzione: fratelli inseriti più volte.
- Con «+ Nuovo» un fratello o una coppia poteva essere inserito due, tre o più volte: tante quante le aperture della maschera nella stessa sessione. Ogni apertura aggiungeva un nuovo gestore dei pulsanti senza togliere il precedente.
- Corretto in modo generale: i gestori agganciati da una finestra si staccano alla sua chiusura. Lo stesso difetto, con effetti minori, c'era nelle finestre del ciclo di preparazione, dello storico delle pubblicazioni, dei secondi nomi, della ricerca nel calendario e dei compleanni.
- I doppioni già inseriti si trovano con Elenco → Altro → «Cerca schede che potrebbero essere lo stesso fratello» e si uniscono o si eliminano da lì.

## Novità della v0.88

Serie: un luogo per ogni sorteggio.
- Nella programmazione ogni sorteggio ha, sotto tipo e data, il menu del luogo: «Nessun luogo», i luoghi dell'elenco, «Altro luogo…» (scritto a mano).
- Il luogo non è obbligatorio. Distribuzione: «Nelle case», che si può togliere. Gruppo unico: nessun luogo. Cambiando il tipo cambia anche il luogo, se era quello predefinito; un luogo scelto a mano resta.
- Nella finestra «Pubblica la serie» ogni sorteggio mostra il suo luogo, modificabile; un promemoria ricorda di inserire i luoghi già noti, ma si può pubblicare anche senza. Ogni evento riceve il luogo del suo sorteggio. Il luogo per tipo della v0.87.2 è stato tolto.
- File dati: nuovo campo `luogo` nei sorteggi della serie. I file precedenti si aprono con «Nelle case» per le distribuzioni e nessun luogo per i gruppi unici.

## Novità della v0.87.2

Serie: luogo per tipo di sorteggio.
- Nella finestra «Pubblica la serie» il luogo si sceglie dentro il riquadro di ciascun tipo (Gruppo unico, Distribuzione), insieme a modello, titolo e orari. Prima c'era un solo luogo per tutta la serie, preso dal modello della Parola: anche le Eucaristie uscivano «Nelle case».
- Ogni luogo parte da quello del modello scelto; se il modello non ne ha, dal primo luogo dell'elenco diverso da «Nelle case». Cambiando il modello cambia anche il luogo, se il modello ne ha uno.
- Il tipo di evento segue già il tipo di ogni sorteggio dalla v0.67: gruppo unico → Eucaristia, distribuzione → Parola.

## Novità della v0.87.1

Menu contestuale anche sulle celle della tabella e sulle bozze.
- Elenco in forma di tabella: il tasto destro su una cella la rende attiva (o conserva la selezione) e propone Modifica la cella (F2), Copia (Ctrl+C), Incolla (Ctrl+V), Svuota la cella o Elimina i fratelli selezionati (Canc), Apri la scheda, Aggiungi un fratello (Alt+Invio) e i tasti dell'elenco.
- Scheda «Bozze»: il tasto destro su una card propone Apri sulla lavagna, Pubblica…, Rinomina o cambia la data, Duplica, Copia il testo dei gruppi, PDF della bozza ed Elimina; sulla card della serie Apri la serie ed Elimina.
- «Incolla» dal menu chiede al browser il permesso di leggere gli appunti; se non lo concede resta Ctrl+V.

## Novità della v0.87

Contatori d'uso, solo su questo dispositivo.
- Nuovo riquadro «Uso del programma» nelle Impostazioni: giorni di uso, accessi e tempo attivo negli ultimi 7, 30 e 90 giorni; ore del giorno in cui si lavora; comandi usati (sorteggi, sostituzioni, ribilanciamenti, passi della serie, pubblicazioni, PDF, salvataggi a mano, menu contestuale, errori) e schede aperte; accessi da computer o da telefono.
- I conteggi restano sul dispositivo, non vengono inviati a nessuno e non contengono nomi, dati dei fratelli, date degli incontri o contenuti. Si tengono gli ultimi 90 giorni.
- Interruttore per spegnere il conteggio, «Esporta i conteggi» (.json, da mandare a mano se serve) e «Azzera».

## Novità della v0.86

Menu contestuale dell'app.
- Il tasto destro apre il menu dell'app al posto di quello del browser: in cima i comandi dell'oggetto cliccato (riga dell'Elenco, bigliettino della lavagna, giorno o evento del Calendario, giorno del calendario della serie, bozze di un giorno), sotto i comandi della scheda con i tasti funzione (Sorteggia F9, Sostituisci F7, Annulla Ctrl+Z…) e «Vai a» con F1–F8.
- Nelle caselle di testo, sui collegamenti e sul testo selezionato resta il menu del browser (Copia, Incolla). Con una finestra aperta non compare nessun menu.
- Da tastiera: tasto Menu o Maiusc+F10 aprono il menu sull'elemento attivo; frecce per scegliere, Invio per eseguire, Esc per chiudere.
- Al telefono la pressione prolungata continua a mostrare le descrizioni; sugli oggetti apre il loro menu.

## Novità della v0.85.2

Serie: giorni senza incontro dalla programmazione.
- Nel menu del tipo di ogni sorteggio c'è la voce «Nessun incontro»: il sorteggio esce dalla serie e quel giorno è segnato senza incontro per l'incontro della riga, come dal Calendario (il segno resta anche se la serie si ricomincia).
- Toccando un giorno tratteggiato nel calendario della serie, si può togliere il segno da quel giorno (in un periodo di più giorni resta il resto) e poi aggiungere un sorteggio.

## Novità della v0.85.1

Sorteggio: la descrizione di «Frequenza media dei gruppi» indica anche il vantaggio (gruppi più equilibrati, che reggono meglio le assenze con meno interventi del responsabile), accanto ai rischi.

## Novità della v0.85

Sorteggio: «Frequenza media dei gruppi» nei parametri di Gruppo unico e Distribuzione (vale anche nella serie).
- Quattro livelli: Spenta (predefinita), Lieve, Media, Forte. Durante la costruzione si scartano i gruppi la cui frequenza media si allontana da quella della comunità oltre il 20% (Lieve), il 15% (Media) o il 10% (Forte); se nessuno rientra, si tiene il più vicino e lo si dice.
- Rischi, scritti accanto al comando: il sorteggio è meno casuale e i fratelli che partecipano più assiduamente finiscono più di rado nello stesso gruppo; più è forte, più l'effetto cresce. Sui dati dimostrativi, con «Forte» le coppie di fratelli assidui nello stesso gruppo calano di circa un quinto.
- L'effetto entra nell'indice «Casualità» e nella spiegazione «Come funziona il sorteggio».
- Con il livello attivo, «Ribilancia» si ferma quando tutti i gruppi sono nella fascia (meno scambi).

## Novità della v0.84.9

Sorteggio: «Ribilancia» su tutta la serie.
- Nella serie avviata, «Ribilancia» lavora su tutti i sorteggi già estratti e non bloccati: ogni distribuzione tra i suoi gruppi; i gruppi unici tra di loro (stesso ciclo; chi chiude il ciclo resta fuori) e, se sotto la media, con chi è ancora da preparare. Nessun fratello finisce in due gruppi unici.
- L'anteprima mostra i gruppi cambiati sorteggio per sorteggio; «Annulla» della lavagna riporta com'era ciascun sorteggio.
- Nell'anteprima, un avviso: il ribilanciamento riduce la casualità e tende a separare i fratelli più assidui.

## Novità della v0.84.8

Sorteggio: comando «Ribilancia».
- Nuovo comando sulla lavagna (anche nella serie e, sul telefono, nel menu «Altro»), da usare solo se serve: confronta la frequenza media dei gruppi e propone scambi di fratelli o coppie per togliere prima i gruppi sotto la media (rossi), poi ridurre la distanza tra il gruppo più debole e il più forte.
- Distribuzione: scambi tra i gruppi della sera. Gruppo unico: solo se è sotto la media, con chi è ancora da preparare e non estratto.
- Restano rispettati vincoli (casa, auto, ruoli, referente), lucchetti, referenti e dimensioni dei gruppi; non si rimettono insieme fratelli che hanno preparato insieme di recente.
- Prima di cambiare, un'anteprima mostra con i bigliettini i gruppi cambiati e chi è stato spostato (con il gruppo di provenienza): «Applica», «Riprova» per un'altra proposta, «Annulla». Dopo l'applicazione, «Annulla» della lavagna riporta i gruppi com'erano.

## Novità della v0.84.7

Portale dei fratelli: barra più leggera.
- «Elenco» diventa una freccia verso il basso e «Mostra» l'icona del filtro (con descrizione per i lettori di schermo).
- Pulsanti, casella di ricerca e voci di «Mostra» un po' più bassi, per lasciare più spazio agli incontri.

## Novità della v0.84.6

Portale dei fratelli: barra fissa in alto.
- Prima riga: ricerca del nome (più compatta), «Elenco» e «Mostra»; seconda riga: «Personali / Tutti» e «Attività / Mese».
- La barra resta in alto mentre si scorrono gli incontri: vista e opzioni di «Mostra» (giorni senza preparazione, compleanni, festività) si cambiano senza tornare all'inizio.

## Novità della v0.84.5

Portale dei fratelli, vista «Personali».
- Gli incontri (Parola, Eucaristia e gli altri eventi) restano sempre visibili; si nascondono solo i gruppi di preparazione in cui non c'è il nome scelto. Con «Tutti» si vedono anche gli altri gruppi.
- Il proprio gruppo è evidenziato nel colore dell'evento, lo stesso della targhetta e del bordo della scheda.

## Novità della v0.84.4

Sorteggio, scheda «Serie»: programmazione dal calendario.
- Il calendario compare subito con due mesi affiancati, il corrente e il successivo; i pulsanti ‹ e › scorrono di un mese. Su PC i due mesi occupano tutto lo spazio accanto al pannello dei sorteggi; sul telefono stanno uno sotto l'altro.
- La serie parte vuota: ogni tocco su un giorno aggiunge un sorteggio. Nel giorno dell'Eucaristia è un gruppo unico, in quello della Parola una distribuzione; negli altri giorni si sceglie il tipo nella finestra.
- Non si possono scegliere i giorni passati, quelli segnati senza incontro (evidenziati nel calendario) e quelli che hanno già l'evento dello stesso incontro: compare un avviso con il motivo.
- I sorteggi sono sempre in ordine di data. Il tocco su un sorteggio lo seleziona per spostarlo; «Togli» nella riga lo elimina; «Ricomincia» svuota la serie. Tolti «+», «−», il numero dei sorteggi, il trascinamento e «Ordina per data».

## Novità della v0.84.3

Elenco: vista «Estesa» con tutte le colonne.
- La vista **Estesa**, predefinita, mostra tutte le colonne in quest'ordine: Tipo, Cognome, Nome, Altri nomi, Nascita, Età, Frequenza, Ruoli, Telefono, Email, Indirizzo, Casa, Auto, Incluso, Escluso, Idoneo, Euca., Paro., N. figli, Ciclo, Figli, Sesso, Nota carisma.
- Nuove colonne **Altri nomi** ed **Email**, una per fratello anche nelle coppie, modificabili nella tabella; l'email non valida viene rifiutata.
- Gli altri nomi si vedono ora nella scheda e in questa colonna; restano esclusi da bigliettini, lavagna, calendario e portale.
- Sui dispositivi che avevano già scelto le colonne (tranne «Base» e «Compatta») la vista passa una volta alla nuova «Estesa»; le larghezze restano.
- PDF dell'elenco: colonne facoltative «Altri nomi» ed «Email», spente.

## Novità della v0.84.2

Festività nel portale.
- Nelle Impostazioni del portale la comunità può attivare le **festività civili e cristiane** (le stesse del Calendario dell'app, in italiano): nel portale compaiono come riga sottile con il nome della festa e, nella vista Mese, come piccola etichetta nel giorno. Spente se non si attivano.
- Ogni fratello può nasconderle dal suo telefono con «Mostra».

## Novità della v0.84.1

Giorni senza incontro scelti sul Calendario.
- **Calendario → Altro → Giorni senza incontro…** non apre più una finestra per volta: il Calendario passa in **selezione**. Si cliccano i giorni d'incontro (gli altri sono attenuati); **Maiusc+clic** seleziona tutti i giorni d'incontro fino a quello cliccato, utile per le vacanze. I giorni già senza incontro partono selezionati: deselezionarli li riporta da programmare.
- Nella barra: un **motivo** facoltativo per tutta la selezione, «Elenco…» per consultare i periodi segnati, «Annulla» e «OK». Si può passare da un mese all'altro, anche con la vista «Due mesi», senza perdere la selezione.
- I giorni consecutivi dello stesso incontro diventano un periodo; togliere un giorno da un periodo lo spezza in due, con lo stesso motivo.


Modelli di evento.
- «Nuovo evento» (e il clic su un giorno del Calendario) parte dalla **scelta di un modello**: Parola (in comunità), Eucaristia (ospiti), Convivenza mensile, Convivenza lunga, Incontro con i catechisti, Evangelizzazione, Traditio, Didascali, Cantori, Altro, oppure «Evento vuoto». Il modello propone titolo, simbolo, colore e, se indicati, orario, luogo e descrizione; tutto resta modificabile, e nel pannello dell'evento si può cambiare modello.
- La **pubblicazione dal Sorteggio** e dalla serie usa il modello predefinito: «Eucaristia (di preparazione)» per il gruppo unico, «Parola (nelle case)» per la distribuzione (luogo «Nelle case»); si può scegliere un altro modello dello stesso incontro.
- Ogni modello ha **due colori**: uno libero, per l'app e il portale, e uno degli 11 di Google Calendar. Compleanni: Pavone per i fratelli, Lavanda per i figli.
- **Calendario → Altro → Modelli di evento…**: modifica, duplica, elimina e crea modelli; i 14 predefiniti si modificano ma non si eliminano. Dal pannello di un evento, **«Salva come modello»**.
- Il luogo «Case dei fratelli» si chiama ora **«Nelle case»**, c'è sempre e non si elimina.
- Nuovi simboli: ramoscello 🌿 e orsacchiotto 🧸.
- I modelli stanno nel file della comunità (campo `modelli`): i file delle versioni precedenti si aprono con i modelli predefiniti, e i colori scelti per l'Eucaristia e la Parola passano ai modelli dei sorteggi.

## Novità della v0.83.1

Solo i nomi nei testi del calendario e nei gruppi del portale.
- Il testo degli eventi pubblicati (gruppi e referenti) usa **solo i nomi**, con le lettere del cognome puntate quando servono a distinguere due fratelli con lo stesso nome («Paola C.», «Paola Co.»): lo stesso criterio delle sigle della lavagna. Gli eventi già pubblicati cambiano testo solo se si aggiornano.
- Nel **portale** i gruppi mostrano i nomi nello stesso modo; la ricerca e l'«Elenco» restano con nome e cognome per trovarsi facilmente.
- L'app continua a riconoscere i fratelli dal testo degli eventi, sia con i nomi completi sia con quelli abbreviati.

## Novità della v0.83

Portale dei fratelli rinnovato.
- Dopo il codice di accesso (se impostato) si vede subito il **calendario attività** su **Tutti**, senza dover scegliere il nome. Due viste: **Attività** (elenco per giorno, con separatori di mese e di settimana) e **Mese** (griglia; toccando un giorno se ne vedono gli eventi).
- **Ricerca per nome** sempre in alto: scelto il proprio nome, la vista passa da sola a **Personali** (il pulsante si chiama «Personali / Tutti»). Nome, vista e scelte restano sul telefono.
- Accanto alla ricerca, **Elenco**: tutti i fratelli in ordine alfabetico, divisi per iniziale, a tutto schermo, con «Chiudi» sempre visibile in fondo; toccando un nome si torna alla schermata con i propri incontri.
- Ogni evento ha il **colore e il simbolo del calendario**.
- Nelle Impostazioni del portale la comunità sceglie se mostrare i **giorni d'incontro senza preparazione** (una riga sottile, con il motivo se segnati «nessun incontro») e i **compleanni** dei fratelli e dei figli (nome, iniziale del cognome e giorno; mai anno né età). Ogni fratello, con «Mostra», decide cosa vedere sul suo telefono.
- Il file del portale passa al formato 2; la pagina legge anche quello delle versioni precedenti.

## Novità della v0.82.1

Calendario: più eventi in una volta e vista «Due mesi».
- **Ripeti…** nel pannello di un evento senza gruppi: copie dell'evento ogni N settimane, ogni N mesi nello stesso giorno, oppure ogni N mesi nello stesso giorno della settimana (per esempio il secondo giovedì), per il numero di volte scelto. Le date si vedono prima di creare e si possono togliere; quelle con un evento dello stesso titolo sono proposte non spuntate. Ogni data è un evento a sé (non una ricorrenza di Google).
- **Modifica…** nella barra della selezione: titolo, orario, luogo, colore e simbolo degli eventi selezionati, solo per i campi spuntati, con conferma. Date, descrizioni e gruppi non cambiano; compleanni ed eventi di un'intera giornata restano esclusi.
- Vista **«Due mesi»**: il mese e il successivo accostati (al telefono e sotto i 1100 px in colonna); «Seleziona tutti» vale per entrambi.

## Novità della v0.82

Giorni senza incontro e stato delle date nel Calendario.
- Ogni giorno d'incontro si considera **da programmare**: nelle celle del mese il Calendario mostra lo stato delle date di Eucaristia e Parola (**da programmare**, da sorteggiare, da pubblicare), come la Dashboard. Un clic sul segno apre il menu: Vai al Sorteggio, Nuovo evento in quella data, Nessun incontro in questa data.
- **Nessun incontro**: si segnano le eccezioni, una data o un periodo (per esempio le vacanze), per un incontro o per entrambi, con un motivo facoltativo. Quelle date non risultano scoperte: niente «Da fare» né avvisi; nel Calendario e nella Dashboard compaiono come «nessun incontro». Un evento inserito in una di quelle date prevale. Non si pubblica nulla su Google.
- Nuovo menu **«Altro»** nella barra del Calendario, con **«Giorni senza incontro…»** (elenco delle date e dei periodi segnati: Aggiungi, Modifica, Togli) e «Storico delle pubblicazioni…», che prima era un pulsante: la barra torna su una riga.
- File dati: nuovo campo `pause` (vuoto nei file precedenti), fuso tra dispositivi come le bozze.

## Novità della v0.81

Scheda «Bozze» nel Sorteggio: le bozze si vedono, si confrontano e si gestiscono in un posto solo.
- Accanto a Gruppo unico, Distribuzione e Serie c'è **«Bozze»** con il numero. La scheda nasconde parametri, lavagna e comandi, ma non cambia il tipo di sorteggio in corso; F9 e F7 non agiscono.
- Le bozze sono **card raggruppate per data** (prima le prossime, poi quelle senza data; le passate con «Mostra le passate»). Le bozze per la stessa data e lo stesso incontro sono **alternative A, B, C**, affiancate. Filtri per tipo; la serie in corso ha la sua card.
- Ogni card mostra tipo, data, fratelli, gruppi, ultima modifica, gli avvisi sui fratelli non più nell'elenco o non più attivi e un **riepilogo per gruppo** (fratelli e referente). «Mostra i fratelli» apre l'elenco completo (chiuso all'inizio).
- Comandi: **Apri sulla lavagna**, **Pubblica…** e il menu con Rinomina o cambia la data, **Duplica**, **Copia il testo dei gruppi** (lo stesso testo dell'evento), **PDF della bozza** (anche senza rete), Elimina.
- **Confronta** (con due o più alternative): le alternative in colonne, evidenziati i fratelli che non sono in tutte, quelli che cambiano compagni di gruppo e i referenti diversi.
- Sulla lavagna aperta da una bozza, una fascia ricorda quale bozza è aperta, con «Aggiorna la bozza» e «Torna alle bozze».
- La finestra «Bozze» e il pulsante della barra si tolgono: Dashboard e Calendario aprono la scheda limitata alla data. Il formato dei dati non cambia.

## Novità della v0.80

Autonomia del programma: funziona anche senza rete, da una copia sul disco (ex v0.79 pianificata).
- **PDF senza rete**: le librerie del PDF (jsPDF 4.2.1 e jspdf-autotable 5.0.9, licenza MIT) sono incorporate nel programma invece di essere scaricate da internet al primo uso. I PDF si creano anche offline e con il programma aperto da un file sul disco. `index.html` passa da circa 1,35 a 1,8 MB.
- **Zip congelato**: `node tools/zip.js` crea `dist/Tesseract_vX.Y.zip` con il programma completo (`index.html`, `modulo.html`, `portale.html`, licenze) e un `LEGGIMI.txt` che spiega come aprirlo dal disco e cosa fare se Google o GitHub non funzionano più. Da conservare nel Drive dell'autore e da dare in copia al responsabile della comunità.
- **Informazioni**: avviso di licenza allineato al file `LICENSE` (uso gratuito per le comunità autorizzate; vietati copia, modifica, ridistribuzione, vendita e uso commerciale senza permesso scritto) e nuovo paragrafo «Componenti di terzi» con le licenze di jsPDF, jspdf-autotable, MapLibre e Leaflet.
- Aperto dal disco, l'accesso a Google non funziona (Google accetta solo gli indirizzi autorizzati): si lavora con il file sul dispositivo. La mappa richiede sempre la rete.

## Novità della v0.79.1

Incontri nelle case e nuovi colori predefiniti degli eventi (ex v0.76.1 pianificata).
- **Luogo «Case dei fratelli»**: nella finestra dei luoghi (Mappa) il pulsante «Case dei fratelli» aggiunge un luogo senza indirizzo, per gli incontri che si tengono nelle case. Non si georeferenzia e non compare sulla mappa. Si sceglie come gli altri luoghi nell'evento e nella pubblicazione della serie; scelto, compare il campo facoltativo «Casa dell'incontro»: nel luogo dell'evento si scrive «Case dei fratelli: Casa Bianchi», oppure solo «Case dei fratelli». Il portale mostra il luogo con la casa.
- **Colori e simboli predefiniti**: Eucaristia verde scuro (Basilico) con la chiesa; Parola verde chiaro (Salvia) con la casa; compleanni rosso (Pomodoro) con la torta; compleanni dei figli arancione con il palloncino (invariato). Le scelte già fatte nelle Impostazioni del calendario restano; gli eventi già pubblicati cambiano solo con «Applica agli eventi già pubblicati…».
- File della comunità: ogni luogo ha il nuovo campo `casa` (falso per i luoghi esistenti); i file precedenti si aprono senza perdite.

## Novità della v0.79

Raccolta dei dati dai fratelli ridotta a una sola via: il modulo (ex v0.76 pianificata).
- «Raccolta dati» ha quattro voci: **Scarica il modulo** (file HTML da inviare, si compila sul telefono anche senza rete), **Copia il link del modulo** (la stessa pagina online, comoda su iPhone e iPad), **Carica il file di testo…** e **Incolla il testo…**. Le risposte passano sempre dal controllo prima del salvataggio nell'elenco.
- Tolti la raccolta online (ricevitore Google, link con codice e scadenza, «Controlla le risposte online») e il messaggio con i campi da compilare («Richiedi i dati a un fratello»). Lo script del ricevitore è conservato in `archivio/`, fuori dal programma.
- «Richiedi aggiornamento» (scheda del fratello e finestra «Dati incompleti») prepara il **modulo precompilato** con i dati già registrati.
- Modulo v9: in fondo restano i quattro pulsanti numerati (Condividi, Invia testo su WhatsApp, Salva file, Copia testo); tolti l'invio online, «Messaggio» (SMS) ed «Email». Le risposte dei moduli precedenti si leggono come prima.
- Le impostazioni del ricevitore salvate sul dispositivo si cancellano all'avvio; i file della comunità non cambiano.

## Novità della v0.78.1

Marito prima della moglie e portale sempre aggiornato.
- In una coppia il **marito precede sempre la moglie** («Claudio e Daniela», non «Daniela e Claudio») nei bigliettini della lavagna, nelle sigle, nei testi scritti nel calendario («Nomi a capo» e «Nomi in linea») e nel portale dei fratelli, anche se la moglie è stata inserita per prima. Coppie con lo stesso sesso o con il sesso mancante: ordine invariato. Sorteggi, storico e file dati non cambiano.
- Gli eventi già pubblicati mantengono il testo attuale finché non vengono aggiornati (per esempio riaprendoli e salvandoli).
- Il **portale** si riscrive anche dopo ogni modifica ai fratelli (nomi, frequenza, annulla e ripeti) e dopo ogni modifica che Tesseract fa al calendario di Google, compresa l'eliminazione di più eventi insieme e «Applica agli eventi già pubblicati…». Scrive solo se il contenuto è cambiato.

## Novità della v0.78

Bozze dei sorteggi: un sorteggio si conserva nel file della comunità, si discute e si pubblica dopo.
- Nel Sorteggio, dopo il Gruppo unico o la Distribuzione, **«Salva in bozza»** chiede un nome e la data prevista (proposta: il prossimo incontro; si può lasciare vuota). La bozza è salvata nel file della comunità, quindi resta anche spegnendo il computer e si apre da un altro dispositivo. Nel file stanno solo gli identificativi dei fratelli, mai i nomi.
- **«Bozze»** (con il numero) elenca le bozze: Apri (riporta i gruppi sulla lavagna), Rinomina o cambia la data, Pubblica, Elimina. Per la stessa data si possono tenere più bozze da confrontare; se ne pubblica una sola.
- **Pubblica** apre la finestra consueta dell'evento con la data della bozza; a evento salvato la bozza e le alternative della stessa data e dello stesso incontro si eliminano (con un avviso prima). Una bozza aperta sulla lavagna si aggiorna con «Aggiorna la bozza» o si duplica con «Salva come nuova».
- La **serie in corso** compare nell'elenco come riga a sé (Apri, Elimina): resta salvata come prima.
- La **Dashboard** segna le date con una bozza (pallino tratteggiato «In bozza»; la data non risulta più senza programmazione) e il clic apre le bozze di quel giorno; il **Calendario** mostra la bozza nel giorno previsto, con il clic che apre l'elenco.
- Fratelli tolti dall'elenco dopo il salvataggio escono dai gruppi all'apertura; quelli aggiunti dopo vanno nell'ultima colonna; fratelli uniti tradotti. Il registro annota salvataggio, apertura, modifica, eliminazione e pubblicazione.
- Al telefono «Salva in bozza» e «Bozze» stanno nel menu «Altro».

## Novità della v0.74.2

Backup a rotazione e «File e salvataggi» spiegato.
- Al primo accesso del giorno (e ogni 6 ore) si crea, se manca, un backup **giornaliero**, uno **settimanale** (da lunedì) e uno **mensile**. Si tengono gli ultimi 7 giornalieri, 8 settimanali, 12 mensili e 10 di sicurezza; i più vecchi vanno nel cestino di Drive (altri 30 giorni di margine). I backup manuali e i file duplicati non vengono mai eliminati.
- Nomi leggibili e ordinabili nella cartella `Tesseract/Backup`: «Comunità · giornaliero · 2026-12-14.json», «Comunità · sicurezza · 2026-12-14 10.32.05.json». I backup con i nomi precedenti sono riconosciuti («automatico» conta come mensile).
- «File e salvataggi»: file, cartella, aggancio, ultimo salvataggio, ultimo backup per tipo, ultima copia sul dispositivo con il prossimo promemoria (ogni 30 giorni); testo che spiega file della comunità, indicatore, bozza e backup; cartelle fisse elencate.
- Comandi rinominati nel menu file e nelle Impostazioni: «Ricarica da Drive», «Apri un backup…», «Scarica una copia…».

## Novità della v0.74.1

Bozza: con l'accesso a Google, i dati che arrivano da fuori non toccano il file della comunità finché non lo si decide.
- Importazione CSV o Excel (sostituzione o aggiunta), «Apri dal dispositivo» e l'apertura di un backup aprono una **bozza**: salvataggio automatico spento, indicatore blu «Bozza», fascia blu fissa «Bozza: non viene salvata in «Comunità»» con l'origine della bozza.
- Comandi della fascia: «Torna al file della comunità» (scarta la bozza e rilegge il file da Drive), «Scarica la bozza», «Sostituisci il file della comunità…» (backup di sicurezza del file attuale, due conferme, la seconda scrivendo il nome della comunità; poi «Salvataggio automatico ripreso»).
- La bozza resta sul dispositivo: al successivo accesso con lo stesso account si può riprendere o scartare.
- In bozza non partono backup, aggiornamenti del portale né controlli di sincronizzazione; Ctrl+S spiega come concludere la bozza.
- Senza Google nulla cambia.

## Novità della v0.74

Aggancio sicuro al file della comunità.
- Il file dati si chiama come la comunità (`TesserACT_<Comunità>.json`) e si rinomina subito quando il nome cambia, anche su un altro dispositivo; i backup esistenti conservano il loro nome.
- Prima di ogni salvataggio, all'apertura e a ogni controllo periodico si verifica che il file sia ancora al suo posto: se è nel cestino, eliminato o spostato, il programma si sgancia e non scrive nulla, con avviso rosso e comando «Risolvi…» («Recupera dal cestino», «Riporta nella cartella», «Ricrea il file»).
- Indicatore in alto con il nome della comunità e lo stato, sempre con icona e testo: verde «Salvato», giallo «Salvataggio…», «Da salvare» o «Nessun file», rosso «Non agganciato», «Non salvato» o «Sessione scaduta».
- Cartelle fisse `Tesseract/…`: la scelta delle cartelle personalizzate è tolta; file dati e backup rimasti nelle cartelle personalizzate vengono portati nelle cartelle fisse all'accesso. Gli identificativi delle cartelle si verificano ogni 10 minuti.
- Nella cartella dei dati si riconoscono anche le copie con un nome diverso (es. «Copia di …»), che passano dalla scelta del file da tenere.

## Novità della v0.72.7

Registro diagnostico per le segnalazioni.
- Diario tecnico sul dispositivo (ultime 500 voci, conservate anche dopo il ricaricamento), distinto dal «Registro modifiche» del file dati: richieste a Google con metodo, esito e durata; salvataggi (modo, esito, stato del file, sospensione, errori, tentativi); cambi dell'indicatore; apertura e importazione dei file; backup; fusioni con altri dispositivi; accesso e uscita; avvisi; errori della pagina; rete in linea o fuori linea.
- «Copia il rapporto per la segnalazione…» (menu file e Impostazioni): versione, dispositivo, stato del file e del salvataggio, numeri dei dati e ultime 150 voci; «Copia il rapporto», «Scarica .txt», «Svuota».
- Nessun dato personale: niente nomi, email, telefoni, indirizzi, testi degli eventi, token o chiavi; identificativi ridotti alle ultime 4 lettere.

## Novità della v0.72.4

Portale gestibile da più dispositivi.
- Il file privato `TesserACT_ChiavePortale.json` (cartella `Tesseract/Portale`, non condiviso) porta anche la configurazione del portale: identificativo del file, chiave di cifratura, codice di accesso e indirizzo della pagina.
- All'accesso, un dispositivo adotta la configurazione che trova su Drive: il portale e il link sono gli stessi su ogni dispositivo. La configurazione su Drive prevale su quella del dispositivo; la chiave API locale, se c'è già, non si sovrascrive; se su Drive manca qualcosa che il dispositivo ha, lo si scrive.
- «Crea il portale» controlla prima Drive: se il portale esiste già lo adotta e non ne crea un altro. Creazione, nuovo link, file ricreato, codice, indirizzo ed eliminazione aggiornano il file.
- Resta una limitazione: due dispositivi che cambiano il portale nello stesso momento (per esempio «Nuovo link» insieme) → vince l'ultima scrittura.

## Novità della v0.72.3

Chiave API del portale condivisa tramite Drive.
- La chiave API di Google del portale non sta nel codice né nel repository: si incolla una sola volta in Impostazioni → «Portale dei fratelli». L'app la salva anche in un piccolo file **privato** (`TesserACT_ChiavePortale.json`, non condiviso) nella cartella `Tesseract/Portale` del Drive dell'account.
- Chi accede con lo stesso account trova il file all'accesso e la chiave si compila da sola, se sul dispositivo non ne ha già una. Se il dispositivo ne ha una diversa, resta la sua; se il file non c'è ma la chiave sì, il file viene creato.
- Il file lo crea l'app (il permesso `drive.file` legge solo i file creati dall'app): non va creato a mano. Un formato non valido («AIza…») viene rifiutato; errori di Drive ignorati.

## Novità della v0.72.2

Secondi nomi: salvati, mai mostrati.
- **Campo «Altri nomi»** nella scheda di ogni fratello: «Laura Maria» si salva come nome «Laura» e altri nomi «Maria». Gli altri nomi non compaiono nell'Elenco, nei bigliettini e nella lavagna, nei testi del calendario, nel portale o nei PDF; servono solo a riconoscere il fratello: ricerca nell'Elenco, doppioni, recupero dello storico dal calendario.
- **«Separa i secondi nomi…»** (Elenco, menu «Altro»): per i fratelli già inseriti con il nome di più parole, anteprima con una casella per ciascuno (togli la spunta ai nomi composti da mostrare per intero), poi conferma. Si annulla come ogni altra modifica. Le parentesi valgono come altri nomi: «Agata (Irene)» → «Agata» + «Irene».
- **CSV ed Excel**: colonna «Altri nomi» in esportazione e in importazione. L'importazione «Sostituisci» riconosce chi era salvato con il nome intero («Laura Maria») anche se il file nuovo lo separa, e ne conserva identità e contatori. Il convertitore del sondaggio Tally separa il nome alla prima parola.
- File dati: nuovo campo `nome2`, vuoto per i file precedenti.

## Novità della v0.72.1

- **Recupero dello storico: secondi nomi.** Un fratello con più nomi («Laura Maria») si riconosce con uno qualsiasi dei suoi nomi («Laura», «Maria»), con il nome seguito da un altro nome o dall'iniziale/inizio del cognome («Maria P», «Maria Pellegrini»), anche in ordine inverso. Prima si usava solo il primo nome.

## Novità della v0.72

Recupero dello storico dal calendario.
- **«Recupera lo storico dal calendario…»** (Impostazioni, Calendario; prima «Preparazioni passate»): legge gli incontri passati già presenti nel calendario dell'account collegato (da 1 a 5 anni) e li registra nello storico, così Frequenza, Abbinamenti e peso nel tempo funzionano anche per un account che non ha mai usato Tesseract. Nessun file da importare.
- **Formato riconosciuto**: righe «Gruppo N: …» (più gruppi: Parola) e «PREPARA: …» (un elenco: Eucaristia); nomi separati da virgola, coppie «A e B», nome con l'iniziale del cognome («Nome D»), parentesi come forma alternativa; «da definire», «pane», «beta» e voci con cifre sono scartati.
- **Conferma dei nomi incerti**: ogni nome ambiguo o non trovato si chiede una sola volta (tra i probabili, tra tutti i fratelli, oppure «Ignora»). Le spunte predefinite riguardano solo i titoli degli incontri (non Credo, veglie, pane, catechesi).
- **Solo in locale e senza toccare il calendario**: gli eventi non vengono modificati, la marcatura del ciclo non cambia (voci «recuperate», marcatura non nota); gli eventi già nello storico non si ripropongono.

## Novità della v0.71.3

Dalla prova con l'account di prova.
- **«Pubblica il sorteggio unico» e «Pubblica la distribuzione»**: il comando che scrive nel calendario ha il nome del tipo di sorteggio (e «Aggiorna…» se l'evento esiste già). Al telefono resta «Pubblica» con l'icona; il nome completo è nella descrizione per i lettori di schermo.
- **Filtro «Mostra» nel Calendario**: elenco con spunte per Eucaristia, Parola (i nomi sono quelli delle Impostazioni), Altri eventi, compleanni dei fratelli, compleanni dei figli, festività civili e cristiane, e «Mostra tutto». Vale per Mese, Agenda e «Seleziona tutti»; il pulsante indica quante categorie sono nascoste. Compleanni e festività restano sincronizzati con le Impostazioni; la scelta dei tipi di evento resta sul dispositivo. Gli eventi non vengono toccati: sono solo nascosti.

## Novità della v0.71.2

Correzioni dalla prova sul telefono.
- **Testo degli eventi «Nomi in linea»**: tra un gruppo e l'altro c'è sempre una riga vuota, come in «Nomi a capo». Gli eventi già pubblicati non cambiano; il testo nuovo vale da ora, e un testo scritto nel formato precedente (senza riga vuota) si riconosce ancora.
- **Gruppo unico e Distribuzione al telefono**: «Inserisci nel calendario» (o «Aggiorna evento nel calendario») è un pulsante nella barra in basso, accanto ad Annulla e Ripeti, non più nel menu «Altro».
- **Sorteggio in serie**: durante l'esecuzione restano visibili i parametri dei gruppi del tipo del sorteggio corrente (Eucaristia o Parola), prima nascosti su ogni dispositivo. Al telefono la scheda sta in cima ed è richiudibile.
- **Ricerca dell'Elenco e della Mappa**: «×» dentro il campo per cancellare il testo, visibile solo se c'è testo; Esc svuota il campo.
- **Pagina che saliva tornando da un'altra app**: la finestra non può più scorrere (altezza `100dvh` e ritorno in cima a ogni ritorno alla pagina, ridimensionamento o focus). Da verificare sul telefono: pubblicare, aprire il calendario del telefono, tornare.

## Novità della v0.71.1

**Pagina del portale (`portale.html`).** È la pagina che si apre toccando il link del portale nel gruppo; pubblicata accanto a `index.html`, senza dati: legge il file indicato nel link e lo decifra sul telefono.
- Il fratello scrive le prime lettere del nome o del cognome e tocca il proprio nome; nome e vista restano ricordati sul telefono, per quel portale soltanto. «Non sei tu? Cambia nome» per cambiarlo.
- «Solo i miei»: i propri incontri dei prossimi 2 mesi, con il solo proprio gruppo, il proprio nome evidenziato e il referente; gli incontri senza gruppo sono visibili a tutti. «Tutti i gruppi»: tutti gli incontri, con il proprio gruppo evidenziato. «Mostra anche i mesi successivi» per il resto del periodo pubblicato.
- Codice di accesso, se impostato: chiesto una volta sola su ogni telefono.
- Testo grande, pensato per il telefono; messaggi chiari se il link è incompleto o non più valido o se manca la connessione, con il rimando al calendario della comunità. Data dell'ultimo aggiornamento in fondo.
- `portale.html#prova` mostra la pagina con dati inventati, senza file né rete.
- Prima prova consigliata: crea il portale con l'account vero, inserisci la chiave API, apri il link sul tuo telefono e tienilo per te finché non funziona.

## Novità della v0.71

**Portale dei fratelli, lato Tesseract.** Un link unico da inviare nel gruppo: ogni fratello sceglie il proprio nome e vede i suoi prossimi incontri, senza account né installazioni. La pagina che lo apre è `portale.html` (v0.71.1).
- Impostazioni → «Portale dei fratelli»: «Crea il portale» scrive su Drive il file `TesserACT_Portale.json` nella cartella `Tesseract/Portale` (modificabile in «File e salvataggi», come dati e backup), lo rende leggibile a chi ha il link e copia il link.
- Contenuto: incontri da oggi a 6 mesi (Eucaristia, Parola, eventi inseriti in Tesseract), tutti i gruppi con i soli nomi, il referente e il luogo se è tra i luoghi della comunità. Mai telefoni, email, indirizzi, figli, compleanni o descrizioni; un luogo scritto a mano non entra.
- Il file è cifrato nel browser con una chiave contenuta nel link, dopo il `#`: senza il link è illeggibile. «Nuovo link…» cambia chiave e file e rende inutile il link precedente. Limite: chi ha il link legge tutto.
- Codice di accesso facoltativo da 4 a 6 cifre, chiesto una volta su ogni telefono: protezione debole, utile solo contro chi vede il link ma non il codice.
- Aggiornamento automatico dopo ogni pubblicazione, spostamento o eliminazione di un evento e all'accesso; si scrive solo se il contenuto è cambiato. Voce in «Da fare» se la scrittura non riesce o se il file, sparito da Drive, è stato ricreato con un nuovo link.
- Lettura dalla pagina: serve una chiave API di Google (progetto di Tesseract, limitata all'API Drive e all'indirizzo della pagina), inserita nella card e inclusa nel link. Impostazioni del portale solo su questo dispositivo, non nel file dati: un solo account pubblica il portale di una comunità.

## Novità della v0.69.5

**Sposta a un'altra data.** Nella finestra di un'Eucaristia o di una Parola già in calendario, «Sposta a un'altra data…» sposta solo quell'incontro, senza far slittare gli altri.
- Eucaristia (o Parola intera): cambia la data dell'evento, con lo stesso orario e gli stessi fratelli.
- Un solo gruppo della Parola: il gruppo diventa un evento a sé alla nuova data, con lo stesso orario e luogo; l'evento originale resta con gli altri gruppi. Una sola conferma per entrambi.
- Lo storico delle pubblicazioni segue la nuova data, quindi ciclo, abbinamenti e peso nel tempo la contano; la marcatura del ciclo non cambia.
- Il sabato preparato da un'altra comunità si segna, come prima, con un evento inserito a mano senza gruppo.

## Novità della v0.69.4

**Peso degli abbinamenti nel tempo.** Conta non solo quante volte due fratelli hanno preparato insieme, ma anche quanto tempo fa.
- Il tempo si misura in **giri**, non in mesi: per la Parola un giro è un incontro davvero preparato, per l'Eucaristia un ciclo. Pausa estiva, settimane alterne, periodi senza distribuzione e sabati preparati da altre comunità non falsano il conto.
- Ogni volta insieme vale r^k · 2^(−età/T½): la più recente vale 1 se è dell'ultimo giro e dimezza ogni T½ giri; le precedenti contano r volte meno l'una dell'altra.
- **Emivita T½** automatica, (fratelli attivi − 1) ÷ (dimensione media dei gruppi − 1): circa 10 giri con 60 fratelli e gruppi da 7. Si può forzare nelle Impostazioni (sezione Dashboard), insieme al **peso delle volte precedenti** r (predefinito 50%). Entrambi sono nel file dati.
- **Abbinamenti**: nuova misura «Peso nel tempo» accanto a «Volte», in matrice, fasce (relative alla media) e vista per fratello.
- **Sorteggio**: «Favorisci chi ha preparato meno insieme» usa lo stesso peso (l'orizzonte in mesi non c'è più); per l'Eucaristia costruisce 24 gruppi possibili e tiene quello con il peso medio per coppia più basso. In una simulazione di 3 anni (120 Eucaristie, 60 fratelli dimostrativi) i fratelli mai incontrati da ciascuno scendono da circa 17 a circa 3 su 51. La casualità è ridotta: l'opzione resta facoltativa.

## Novità della v0.69.3

Correzioni grafiche dell'Elenco, emerse con la comunità dimostrativa di 70 fratelli:
- **Ruoli**: il simbolo e le targhette di ogni fratello restano sempre insieme; nella coppia con tre o più ruoli ciascun coniuge ha la sua riga. Al telefono, nella vista Compatta, chi ha più ruoli mostra il primo e «+N» (tutti nella descrizione).
- Colonne Indirizzo e Ruoli più larghe; intestazioni brevi «Escluso», «Incluso», «Idoneo» (il significato resta nella descrizione).
- La ricerca non si riduce più a poche lettere: «Scheda» mostra solo l'icona fino a 2100 px e, se non c'è posto, i selettori vanno sulla riga sotto; Annulla e Ripeti restano sempre insieme.
- **Vista Figli**: la riga con «data mancante» non ha più i bordi spezzati; al telefono niente scorrimento di lato (senza la colonna Genitori, visibile aprendo la famiglia).

## Novità della v0.69.2

- **Dati dimostrativi: una comunità di 70 fratelli.** Ai 20 di base, invariati, si aggiungono 50 fratelli fittizi in famiglie e singoli, con frequenza media vicina a «Regolare» e ruoli coerenti con la frequenza: chi partecipa sempre ha di solito due servizi (e solo tra loro ci sono capi-cantori, capi-lettori e corresponsabili), chi partecipa con regolarità uno, chi partecipa di rado nessuno o quasi. Didascali, catechisti e corresponsabili sono in coppia; ci sono un presbitero, un carisma e un fratello che ha lasciato. Pochi dati mancanti voluti, per vedere gli avvisi di completezza.
- Il calendario di esempio ha le Parole a gruppi da circa 7, con i soli fratelli attivi e il responsabile del gruppo scelto tra chi ha un ruolo di responsabilità; il titolo delle Eucaristie è «Preparazione dell'Eucaristia».
- `?demo` apre i 70 fratelli; `?demo=N` resta per altre misure (da 20 a 200). In Impostazioni il secondo pulsante diventa «Versione ridotta con 20 fratelli».

## Novità della v0.69.1

**Abbinamenti nella Dashboard.** Un riquadro mostra, per l'Eucaristia o per la Parola, le coppie di famiglie divise per numero di volte insieme e le prime coppie da abbinare (mai insieme, poi chi ha preparato meno volte e da più tempo). Toccandolo si apre la tabella completa, che non è più una scheda della barra (si apre dalla Dashboard o con F10; il pulsante «Dashboard» riporta indietro).

- Periodi: ultimo mese, 3 e 6 mesi, 1, 2, 3, 5 e 10 anni, sempre. Predefinito «sempre» per l'Eucaristia e un anno per la Parola, finché non se ne sceglie uno.
- Nuova vista **Fasce**: per l'Eucaristia mai, una volta, due volte, 3–4, 5 o più; per la Parola, dove ci si incontra spesso, fasce rispetto alla media (molto sotto, sotto, nella media, sopra), e la graduatoria delle coppie da abbinare per prime.
- Al telefono la barra in fondo torna a sei schede.

## Novità della v0.69

Nuova scheda **Dashboard**, la prima della barra (tasto F1), che si apre all'avvio: la comunità e il lavoro del responsabile a colpo d'occhio, solo da guardare. Ogni riquadro, toccato, apre il dettaglio.

- **Da fare**, fascia sempre in vista in cima: le stesse voci di «Avvisi e notifiche», più il prossimo incontro senza programmazione entro 14 giorni.
- **Fratelli, Famiglie, Figli, Dati** (percentuale di schede complete); al telefono in una sola fascia.
- **Programmazione dei prossimi 3 mesi**: una striscia di 13 settimane con l'Eucaristia e la Parola (pubblicato, sorteggiato da pubblicare, in programma nella serie, senza gruppo, senza programmazione), gli altri eventi, le festività e i compleanni; toccando una data si apre il Calendario. Al telefono, l'elenco delle prossime date.
- **Ciclo di preparazione**: percentuale, chi ha preparato e chi manca, gruppi ancora da programmare (fratelli mancanti ÷ fratelli per gruppo) e data stimata di chiusura.
- **Frequenza**, **Compleanni dei prossimi 30 giorni**, **Chi siamo** (età, ruoli, case, auto).

Un sabato in cui l'Eucaristia la prepara un'altra comunità si segna inserendo a mano un evento dell'Eucaristia senza gruppo: la data risulta coperta e non dà avvisi. Nuova sezione **Impostazioni → Dashboard**, salvata nel file dati: fratelli per gruppo (7, anche valore iniziale di «Fratelli nel gruppo»), soglia dei mesi senza preparare (12), anticipo dell'avviso (14 giorni), ritmo della Parola (ogni settimana, a settimane alterne, nessuno). I file precedenti si aprono con questi valori.

## Novità della v0.68.6

Sorteggio: **«Chi manca alla chiusura del ciclo» sempre in vista**. Accanto al selettore del tipo (Gruppo unico, Serie) una riga indica «Ciclo NN% · mancano N bigliettini» e, nella Serie, quanti sono già previsti; toccandola si apre la finestra. Al telefono sta a tutta larghezza sopra i Parametri, che restano chiusi; prima si raggiungeva solo dal menu «⋯» o aprendo i Parametri. In Distribuzione non compare.

## Novità della v0.68.5

Due ritocchi per il telefono.

- **Elenco**: i selettori della vista (Famiglie, Fratelli, Figli; «Con i figli»; Base, Compatta, Estesa; Dettaglio, Modifica) sono più bassi (32 px invece di 44) e più stretti, su una riga; nella vista Base, dove compare anche Dettaglio/Modifica, vanno a capo su una seconda riga.
- **Sorteggio, «Sostituisci con…»**: non si apre più la finestra con l'elenco dei candidati. Il fratello da sostituire resta evidenziato e la pagina scorre ai Disponibili (o ai Non assegnati), dove ci sono già frequenza e contatore: si tocca il sostituto, anche in un altro gruppo, e si conferma la sostituzione («Annulla» o «Sostituisci»). Per annullare si tocca di nuovo lo stesso fratello. Su PC «Sostituisci» (F7) resta la finestra con la ricerca.

## Novità della v0.68.4

Nomi degli incontri al posto dei giorni.

- I due incontri si chiamano «Eucaristia» (Gruppo unico) e «Parola» (Distribuzione), con il giorno scelto in Impostazioni → Incontri: una comunità che si incontra in altri giorni non vede mai «sabato» o «martedì» nell'interfaccia, nelle descrizioni o nelle finestre (verificato da un test con nomi e giorni diversi).
- I testi iniziali, mostrati prima che si applichino le Impostazioni, usano già i nomi predefiniti («Disp. Eucaristia», «Eucaristia e Parola»).
- Nessun cambiamento ai file dati né agli eventi già pubblicati: i nomi interni restano quelli di prima.

## Novità della v0.68.3

Nuovo ruolo **Capo-lettore**, sigla **C-let**, nella famiglia dei lettori come il Capo-cantore in quella dei cantori.

- Si assegna come gli altri ruoli (scheda, elenco a celle, inserimento), compare nella legenda, nei filtri dell'Elenco e della mappa, nel CSV, nell'Excel e nel PDF, con il colore del Lettore più intenso.
- Nel sorteggio, «Almeno un ruolo per gruppo» → Lettori comprende il Capo-lettore; nel filtro della mappa «Lettore» comprende il Capo-lettore, come «Cantore» comprende il Capo-cantore.
- Il Capo-cantore ha la sigla **C-cant** al posto di «Capo»; le altre sigle non cambiano.
- Importazione CSV ed Excel: «Capo-lettore», «Capo lettore» e «C-let» danno il Capo-lettore; «Capo-cantore», «C-cant» e la vecchia sigla «Capo» danno il Capo-cantore (prima ogni parola che iniziava con «capo» era letta come Capo-cantore).
- File dati: nuovo ruolo con valore predefinito «no»; i file precedenti si aprono senza modifiche. Il modulo inviato ai fratelli non contiene i ruoli e non cambia.

## Novità della v0.68.2

Sorteggio: nuova finestra **«Chi manca alla chiusura del ciclo»**, per il Gruppo unico e la Serie.

- In testa: bigliettini mancanti (le unità del sorteggio, cioè famiglie o singoli, con il dettaglio), fratelli da preparare, già preparati sul totale dei disponibili e percentuale di completamento, con una barra. I numeri sono gli stessi di «Ancora da preparare» nel riepilogo.
- L'elenco dei bigliettini mancanti, con i nomi e la data dell'ultima preparazione, dal più lontano: chi non ha mai preparato è in cima.
- Nella Serie, chi è già in un gruppo unico della serie non ancora pubblicato ha il segno «previsto il gg/mm», e in testa «di cui N già previsti nella serie». È una previsione: il gruppo può ancora essere sorteggiato di nuovo.
- In fondo, chiusa, la sezione «Non sorteggiabili» con il motivo («Sempre escluso», carisma, non disponibile); non entra nella percentuale. Le coppie con i dati del ciclo discordanti sono segnalate, con il comando «Verifica».
- «Copia l'elenco» copia il testo negli appunti, per inoltrarlo.
- Si apre dal pulsante sotto «Ciclo / Libero» nei Parametri, dal pannello della Serie, da «Ancora da preparare» nella barra di stato e, al telefono, dal menu «Altro».

## Novità della v0.68.1

Sorteggio: l'opzione «Almeno un cantore per gruppo» diventa **«Almeno un ruolo per gruppo»**.

- Spenta per impostazione predefinita, come prima. Accesa, mostra cinque ruoli, tutti spenti: **Responsabili** (responsabile, vice responsabile, corresponsabile), **Cantori** (cantore e capo-cantore), **Lettori** (lettore e, quando ci sarà, capo-lettore), **Ostiari**, **Didascali**. Catechisti, presbiteri e carisma non sono vincoli.
- Ogni ruolo scelto è un vincolo a sé: con cantori e lettori, ogni gruppo ha almeno un cantore **e** almeno un lettore. In una coppia basta che il ruolo l'abbia uno dei due.
- Vale per Gruppo unico, Distribuzione (ogni gruppo) e i sorteggi della Serie; la scelta è la stessa nei due tipi, come per le altre opzioni dei vincoli. I vincoli dei ruoli vengono dopo il referente, la casa e la macchina: con molti ruoli accesi e pochi fratelli per ruolo, gli ultimi possono restare scoperti e il gruppo lo segnala («nessun lettore»).
- Sotto l'opzione, i numeri dei ruoli scelti («Cantori 4 (2) · Ostiari 3»), in rosso quando in Distribuzione i fratelli con quel ruolo sono meno dei gruppi; nell'intestazione di ogni gruppo il numero dei fratelli con i ruoli scelti.
- Nessun cambiamento ai file dati: l'opzione non era salvata nei sorteggi né nella serie, che usano i Parametri del momento.

## Novità della v0.68

Regole grafiche comuni, applicate a tutta l'applicazione e, in particolare, alla scheda Sorteggio. Cambia solo l'aspetto dei comandi: nessuna funzione.

- **Tre misure di pulsante** (28, 32 e 36 px) al posto delle sette di prima (da 25 a 38 px), testo da 13 px, spaziature di 4, 8, 12, 16 e 24 px. Le misure seguono lo zoom del carattere scelto nelle Impostazioni.
- **Sorteggio**: tutti i comandi su una sola riga sopra la griglia, raggruppati per funzione («Sorteggia»; annulla, ripeti, «Sostituisci»; «Copia testo», «Inserisci nel calendario», informazioni). Il selettore del tipo di sorteggio è alto come un pulsante e la sua descrizione sta accanto, non più dentro i segmenti.
- **Calendario**: una sola riga, con «Nuovo evento» a sinistra.
- **Finestra dell'evento**: «Elimina» a sinistra, poi «Annulla» e il comando principale a destra, come nelle altre finestre.
- **Telefono**: ogni pulsante e segmento ha almeno 44 px di altezza. Nel Sorteggio la barra dei comandi sta in fondo, sopra le schede, sempre raggiungibile; «Sostituisci», «Copia testo», «Inserisci nel calendario» e le informazioni sono nel menu «Altro».
- Corretta una verifica di `tests/frequenza.js` che dipendeva dal sorteggio casuale (falliva tre volte su quattro).

## Novità della v0.67.8

- **«Togli tutti i compleanni…»** cancella i compleanni creati da Tesseract di tutti gli anni dal 2026 in poi, non più solo dall'anno in corso, e spegne la pubblicazione. Il comando è anche nella finestra Compleanni, accanto a «Verifica e aggiorna…».
- **Promemoria per tornare ai compleanni di Google Contatti**, nella conferma e nel messaggio finale: Tesseract non può riattivarli da solo (è un'impostazione dell'account in Google Calendar); sull'account della comunità si rimette la spunta su «Compleanni» tra «I miei calendari».

## Novità della v0.67.7

- **Compleanni nel calendario della comunità.** Con «Pubblica i compleanni» (Impostazioni → «Calendario della comunità», spento finché non lo si attiva) Tesseract scrive un evento per fratello e per anno, per l'anno in corso e il successivo: a gennaio si aggiorna l'anno nuovo e si crea il seguente, così il calendario dell'anno dopo è già consultabile. Eventi per l'intera giornata, senza promemoria, con colore e simbolo del tipo; titolo «Compleanno Paola R.» (cognome intero se due abbreviazioni coincidono), descrizione in testo semplice «Paola Rossi (45 anni)».
- **Si scrive solo dopo un riepilogo** (Da creare, Da modificare, Da togliere, Invariati). A ogni accesso con Google Tesseract confronta il calendario con l'Elenco in sola lettura: se c'è da aggiornare compare una voce in «Da fare»; a gennaio il riepilogo si apre da solo. Ogni evento ha un identificativo fisso ricavato dal fratello e dall'anno: niente doppioni, anche con più dispositivi.
- **Chi lascia la comunità** o è salito al Padre perde solo i compleanni futuri; quelli già trascorsi restano.
- **Opzioni per tutti** (nel file dati): «Mostra l'età» (accesa) e «Includi i figli» (spenta: nomi ed età dei figli, anche minorenni, diventano leggibili da chi vede il calendario). Per i figli la descrizione è «Anna Rossi di Nicolò e Paola (10 anni)».
- **«Togli tutti i compleanni…»** cancella dal calendario i compleanni creati da Tesseract e spegne la pubblicazione.
- **Date di nascita da Google Contatti.** «Recupera le date da Google Contatti (CSV)…» legge sul dispositivo il file esportato da Contatti («CSV Google»), abbina i contatti ai fratelli per cognome e nome simile, riempie solo le date mancanti e mostra quelle diverse per la scelta.
- **Finestra Compleanni:** in fondo lo stato del calendario della comunità con «Verifica e aggiorna…» e, se mancano date, il recupero da Google Contatti.
- **Da fare a mano, una volta:** sull'account Google della comunità, in Google Calendar, togliere la spunta da «Compleanni» tra «I miei calendari», così i compleanni di Contatti non compaiono due volte.

## Novità della v0.67.6

- **Colore e simbolo per tipo di evento.** Gruppo unico, Distribuzione, Compleanni dei fratelli, Compleanni dei figli ed Eventi creati a mano hanno ciascuno un colore (tra gli 11 colori per evento di Google Calendar) e un simbolo all'inizio del titolo. Si scelgono in Impostazioni → «Calendario della comunità», valgono per tutti e si salvano nel file dati. Il colore si scrive su ogni evento pubblicato da Tesseract, quindi non dipende dal colore del calendario in Google. Valori predefiniti provvisori: Pomodoro e Gruppo, Mirtillo e Pacco, Banana e Torta, Mandarino e Palloncino, Grafite e Calendario.
- **28 simboli in cinque gruppi** (Parola, preghiera e liturgia; Riunioni e comunità; Evangelizzazione e missione; Festa; Servizio e organizzazione), più «Nessun simbolo» e un campo libero per uno o due caratteri. Il simbolo non serve a riconoscere gli eventi: alla lettura Tesseract lo toglie dal titolo.
- **Colore e simbolo del singolo evento.** Nel modulo di un evento c'è il campo «Colore e simbolo», con «Predefinito del tipo» già scelto. Gli eventi creati direttamente in Google non si toccano.
- **«Applica agli eventi già pubblicati…»** riscrive colore e simbolo degli eventi di Tesseract dall'inizio dell'anno, dopo un riepilogo per tipo; gli eventi con una scelta propria la conservano.
- **Impostazioni del calendario in tre riquadri:** «Calendario della comunità» (vale per tutti), «Calendario: cosa mostrare» (questo dispositivo: festività e compleanni) ed «Esportazione e importazione».
- **Compleanni nel calendario.** La scheda Calendario e il calendario della serie mostrano i compleanni dei fratelli e, se attivati, dei figli, calcolati dai dati dell'Elenco, con colore e simbolo del tipo. Nella finestra Compleanni il conteggio parla di «fratelli».

## Novità della v0.67.5

- **Festività nel calendario.** La scheda Calendario (vista mese e agenda) e il calendario della serie mostrano le festività civili italiane e le festività cristiane, in italiano. Nei giorni festivi civili il numero è in rosso; il nome della festività è in corsivo dorato e, fermando il puntatore, la descrizione le elenca tutte (ad esempio «Natale del Signore · Festività civile: Natale»). Nell'agenda compaiono anche i giorni festivi senza eventi.
- **Civili:** Capodanno, Epifania, Pasqua, Lunedì dell'Angelo, Festa della Liberazione, Festa dei Lavoratori, Festa della Repubblica, Ferragosto, San Francesco d'Assisi (di nuovo festa nazionale dal 2026), Ognissanti, Immacolata Concezione, Natale, Santo Stefano.
- **Cristiane** (calendario liturgico cattolico in uso in Italia): Mercoledì delle Ceneri, Domenica delle Palme, Triduo pasquale, Pasqua, Divina Misericordia, Ascensione e Corpus Domini la domenica, Pentecoste, Trinità, Sacro Cuore, domeniche di Avvento, Cristo Re, solennità e feste del Signore, della Vergine Maria e dei patroni d'Italia, con gli spostamenti liturgici (ad esempio San Giuseppe e l'Annunciazione quando cadono di domenica in Quaresima o nella Settimana santa).
- **Si attivano in Impostazioni → Festività**, separatamente civili e cristiane (preferenza del dispositivo). Sono calcolate sul dispositivo per qualsiasi anno, Pasqua compresa: non si scarica nulla e non entrano né nel file dati né in Google Calendar.

## Novità della v0.67.4

- **Programmazione della serie senza date predefinite.** I due sorteggi iniziali, e quelli aggiunti con «+», non hanno data: si sceglie dalla riga oppure toccando il calendario. Il calendario compare quando si imposta la prima data; fino ad allora al suo posto c'è l'invito a farlo.
- **Calendario.** Un tocco su un giorno libero dà quella data al primo sorteggio ancora senza data, preferendo quello del tipo che corrisponde al giorno dell'incontro; se tutti hanno una data, aggiunge un sorteggio al suo posto per data. Gli eventi già in programma compaiono nei giorni con il titolo abbreviato; fermando il puntatore su un giorno per circa mezzo secondo si leggono per intero, con l'orario.
- **Ordine delle righe.** Ogni sorteggio si trascina dalla maniglia a sinistra (mouse o dito; da tastiera con le frecce su e giù) e porta con sé tipo, data e sorteggio estratto. Nella programmazione cambiare una data non riordina più le righe: le righe con una data precedente a quella di una riga sopra sono segnalate e «Ordina per data» le mette dalla più vicina alla più lontana (quelle senza data in fondo).
- **Avvio.** «Avvia la serie» chiede che tutti i sorteggi abbiano una data e, se le righe non sono in ordine di data, propone «Ordina e avvia»: i sorteggi si eseguono e si marcano in ordine di data. Durante l'esecuzione il cambio di data continua a riordinare i sorteggi con un messaggio.
- Una riga senza data si conserva anche nel file dati (dalla v0.67.3 la serie in corso è salvata lì), e l'ordine delle righe è quello scelto.

## Novità della v0.67.3

- **La serie si salva nel file dati.** La serie in corso (sorteggi, tipi, date, gruppi estratti, conferme, blocco di fine ciclo e fase) entra nel file dati insieme al resto e, con Google collegato, si salva da sola su Drive. Si può sospendere il lavoro su un dispositivo e riprenderlo su un altro: entrando in «Serie» la si ritrova com'era, con il messaggio «Ripresa la serie in corso, ultima modifica il …»; nella programmazione è indicata l'ora dell'ultima modifica. Non si salva la cronologia di annulla e ripeti.
- Una serie interamente pubblicata esce dal file dati; anche dopo «Ricomincia» il file non contiene serie finché la nuova non viene modificata. Aprire la scheda «Serie» senza modificare nulla non scrive niente nel file.
- **Più dispositivi.** Se la serie è stata modificata da una sola parte, vale quella modifica; se è stata modificata da entrambe nello stesso intervallo, si tiene la modifica più recente e un messaggio lo dice. Una serie pubblicata su un altro dispositivo sparisce anche dagli altri.
- **Elenco cambiato.** Togliere o unire fratelli non cancella più la serie: chi non è più nell'elenco viene tolto dai sorteggi, i fratelli uniti sono tradotti, e se un gruppo estratto cambia un messaggio indica i sorteggi da controllare.
- I file delle versioni precedenti si aprono senza differenze; una versione precedente dell'app che salva il file scarta la serie in corso (non le pubblicazioni): conviene aggiornare l'app su tutti i dispositivi.

## Novità della v0.67.2

- **Serie in due fasi.** La scheda «Serie» si apre nella **programmazione**: solo le righe numerate (tipo e data) e, sotto l'ultima, «+ Aggiungi un sorteggio», «− Togli l'ultimo», il numero, «Ricomincia» (torna a 2 sorteggi con le date stimate; chiede conferma solo se qualcosa è già estratto) e «Avvia la serie».
- **Calendario della serie**, sempre visibile nella programmazione (al posto della lavagna sul PC, sotto le righe sul telefono): dal mese del primo al mese dell'ultimo sorteggio, almeno due mesi; giorni colorati per tipo con il numero del sorteggio, eventi già nel calendario segnati in grigio. Un tocco su un giorno libero aggiunge un sorteggio, con il tipo dato dal giorno dell'incontro (se il giorno non è di nessun incontro, lo chiede); un tocco su un sorteggio lo seleziona, poi un tocco su un giorno libero lo sposta.
- **Esecuzione nella stessa scheda**, senza finestre: la barra compatta dei sorteggi, l'intestazione del sorteggio aperto con tipo e data modificabili, e un solo comando principale: «Sorteggia» → «Conferma e prosegui» → all'ultimo «Pubblica la serie». Accanto: «Rifai il sorteggio», «Indietro» e «Torna alla programmazione»; tornando alla programmazione i sorteggi restano, e «Riprendi la serie» riparte dal primo da estrarre.
- **Modifiche dopo il sorteggio.** Cambiare la data senza cambiare l'ordine conserva il sorteggio; se l'ordine cambia, i sorteggi si rinumerano con un messaggio, restano estratti, i conflitti si evidenziano e il blocco di fine ciclo si toglie. Cambiare il tipo di un sorteggio estratto chiede conferma e lo cancella: va rifatto.
- Tolti «Conferma l'ultimo» e il secondo «Conferma e prosegui»; nella serie il «Sorteggia» generale è nascosto. Sul telefono l'icona informativa isolata non compare più nella serie.

## Novità della v0.67.1

- **Frequenza media del gruppo.** Ogni gruppo estratto (gruppo unico, ogni gruppo della distribuzione, ogni sorteggio della serie) mostra un riquadro con la media della frequenza dei suoi fratelli e quella della comunità, ad esempio «▼ 1,9 · su 2,4». Il colore confronta il gruppo con i fratelli sorteggiabili, tenendo conto della sua dimensione (un gruppo piccolo si allontana dalla media per caso più di uno grande): rosso se un gruppo estratto a caso è così debole meno di una volta su sei, verde se è così forte meno di una volta su sei, giallo altrimenti. Sempre visibile, senza opzioni. Nella distribuzione il riepilogo indica l'intervallo delle medie dei gruppi. Livelli: Assiduo 4, Regolare 3, Saltuario 2, Occasionale 1.
- **Targhette per fratello.** Il singolo sta su una riga, la coppia su due righe, una per coniuge: simbolo del sesso, nome, ruoli propri (non più uniti per famiglia) e stanghette della frequenza. Il nome completo è nella descrizione al passaggio e in cima al menu.
- **Sigle dei nomi** sulla lavagna e in «Copia testo»: solo il nome se nessun altro fratello attivo si chiama così, altrimenti il nome con le lettere del cognome che servono («Paola C.», «Paola Co.»); per gli omonimi l'anno di nascita o un numero. Si ricalcolano a ogni modifica dell'elenco e non entrano nel file dati. I testi pubblicati nel calendario restano con i nomi completi.

## Novità della v0.67

- **Serie, il terzo tipo di sorteggio.** Nella scheda Sorteggio, accanto a «Gruppo unico» e «Distribuzione», la scheda «Serie» prepara più sorteggi in ordine di data. Le righe sono numerate (1, 2, 3…), ciascuna con il tipo (sorteggio unico o distribuzione, alternati di default) e la data (dal giorno impostato per ciascun incontro, modificabile). Predefinite 2 righe, al massimo 20, con «+», «−» o il numero scritto. Se una data cambia l'ordine, le righe si riordinano e un messaggio lo dice. Spariscono i campi «Sorteggi in serie» delle due schede.
- **Passo per passo.** Si sorteggia un passo, lo si corregge a mano (trascinamento, scambio, «Sostituisci con…»), poi «Conferma e prosegui» estrae il passo successivo; «Indietro» torna al precedente. I parametri sono quelli delle schede «Gruppo unico» e «Distribuzione». Uscendo dalla serie tornano i sorteggi singoli; rientrando la serie è ancora lì (resta in memoria, non nel file dati).
- **Marcatura provvisoria invisibile.** Chi esce in un gruppo unico della serie conta come già preparato per i passi successivi, ricalcolato su tutta la serie in ordine di data a ogni modifica. Le marcature vere si scrivono solo alla pubblicazione.
- **Modifica di un passo confermato** (opzione B): i passi successivi restano. Chi preparerebbe due volte nello stesso ciclo è segnalato in rosso sulla lavagna (con il numero e la data del sorteggio precedente), in giallo nel passo che lo ripete, nella riga del pannello e nell'avviso di pubblicazione. La pubblicazione non è mai bloccata.
- **Fine del ciclo.** In ogni gruppo unico, anche fuori dalla serie, un avviso esplicito dice che il ciclo si conclude, chi lo chiude e chi apre il nuovo ciclo. Nella serie, alla conferma del passo che chiude il ciclo, si può bloccare il lavoro fatto fino a lì (non scrive marcature): i passi bloccati sono in sola lettura; «Sblocca e modifica» scarta e fa rifare i passi successivi (opzione A).
- **Pubblicazione unica** della serie («Pubblica la serie»), con titolo e orario per tipo, luogo comune e le due conferme della v0.66: l'avviso di marcatura elenca i sorteggi per numero e data.
- **Telefono.** Il contenuto della scheda Sorteggio non torna più in cima a ogni scorrimento (la colonna dei disponibili era irraggiungibile); un tocco sul nome di un fratello apre il menu (sposta, sostituisci, blocca); la maniglia di trascinamento è più ampia. Nella serie «Indietro» e «Conferma e prosegui» sono anche sopra la lavagna.
- **Diciture**: nei testi solo «gruppo unico», «distribuzione» e i nomi degli incontri impostati dalla comunità (titolo predefinito degli eventi compreso); i luoghi sono «luoghi degli incontri».

## Novità della v0.66

- **Marcatura solo alla pubblicazione.** Il sorteggio non marca più nessuno: legge soltanto chi è già «Preparato nel ciclo» (modalità «Ciclo» o «Libero»). Spariscono l'impostazione «Registra sempre / Chiedi ogni volta / Non registrare», il pulsante «Registra nel ciclo» della lavagna e la marcatura da «Copia testo».
- **Pubblicazione in due conferme.** Nella finestra di pubblicazione di un sorteggio unico l'interruttore «Marca i fratelli alla pubblicazione» è attivo di default. Premendo «Pubblica» compare prima l'avviso di marcatura (chi sarà marcato; chi risulta già marcato nel ciclo in corso; se il gruppo conclude il ciclo), poi la conferma della pubblicazione su Google Calendar. Annullando in uno dei due passaggi non accade nulla; confermando, pubblicazione e marcatura avvengono insieme, come una sola modifica annullabile. Con l'interruttore spento compare solo la conferma, con la nota «I fratelli non verranno marcati». Lo stesso vale per la pubblicazione di una serie e per l'aggiornamento di un evento.
- **Eliminazione di un evento marcato**: il programma chiede se togliere anche la marcatura (di default sì). Si toglie solo se è l'ultima registrata e il ciclo non è cambiato da allora; altrimenti avvisa e non tocca il ciclo, che si corregge a mano nell'elenco.
- **Storico delle pubblicazioni** nel file dati: una voce per evento, con composizione, stato (pubblicato o eliminato) e marcatura. Alimenta gli Abbinamenti, gli abbinamenti del sorteggio e il contatore delle preparazioni, anche senza il calendario caricato; gli eventi eliminati restano registrati ma non sono contati. Finestra «Storico» nel Calendario (filtro per tipo) e riga «Pubblicazioni» nella scheda di ogni fratello, con lo storico personale.
- **Recupero dal calendario**: gli eventi pubblicati dalle versioni precedenti entrano nello storico alla prima lettura del calendario, come «recuperati», con marcatura non nota.
- **Formato dei dati**: schema versione 4 (campo `storico`). I file delle versioni precedenti si aprono senza perdite con lo storico vuoto; il salvataggio condiviso unisce le pubblicazioni dei diversi dispositivi.

## Novità della v0.65.4

- **Unisci come famiglia**: dalla scheda, il comando «Unisci come famiglia…» apre un elenco con ricerca (non più una tendina) dei fratelli non ancora in famiglia, di sesso opposto o non indicato; doppio clic o Invio per confermare. Nella maschera di inserimento, per il singolo, il riepilogo offre «Salva e unisci come famiglia…». I testi dicono «famiglia» (anche «Separa la famiglia»). L'operazione si annulla con Ctrl+Z.
- **Doppioni, segnale più prudente**: telefono o email uguali non bastano più da soli a proporre l'unione (genitori e figli adulti con un numero condiviso); serve anche un nome simile.

## Novità della v0.65.3

- **Vista «Compatta» rifatta** come da prova: ogni famiglia occupa sempre due righe, anche su telefono. Prima colonna: cognome, sotto casa e auto. Poi il marito sopra e la moglie sotto, seguiti da età (solo su schermi larghi), ruoli, frequenza e i sei stati (escluso, forzato, idoneo, E, P, ciclo). Le colonne si adattano alla larghezza (provata fino a 330 px); i nomi lunghi si accorciano con i puntini.
- Stati uguali tra i coniugi: una sola icona; diversi: due icone, una per riga.
- **Predefinita su smartphone** per chi non ha ancora scelto una visualizzazione (chi l'ha già scelta mantiene la propria).

## Novità della v0.65.2

- **Nuova densità «Compatta»** dell'elenco, tra Base ed Estesa (disponibile su PC e su telefono, in tutte le viste tranne Figli). Una riga di tabella è una famiglia, su due righe di testo: a sinistra il cognome e sotto casa e auto; poi il marito e sotto la moglie, ciascuno con simbolo del sesso, frequenza, ruoli ed età; a destra gli stati escluso, forzato, idoneo, E (sabato), P (martedì), ciclo.
- **Stati dei coniugi**: se coincidono c'è una sola icona (accesa o spenta); se differiscono, due icone piccole una sopra l'altra, ciascuna allineata alla riga del proprio coniuge. Per casa e auto, se è vero solo per uno, l'icona è tratteggiata e accompagnata dal simbolo del sesso.
- La vista è in sola lettura: il clic su una riga apre la scheda. Funziona con «Con i figli» e con l'ordinamento della scheda compatta. In vista Fratelli ogni riga è un fratello.

## Novità della v0.65.1

- **Maschera di inserimento**: i campi data hanno il calendario interattivo, come nelle schede. Anche il **singolo** ha il passo dei figli (può essere vedovo). Il passo dei figli non apre più un figlio vuoto: chiede «Ci sono figli da aggiungere?» con «Aggiungi un figlio» e «Avanti»; dopo ogni figlio salvato ripropone la domanda.
- **«Con i figli» sempre visibile**: nelle viste Famiglie e Fratelli (in tabella e nella scheda compatta del telefono); nella vista Figli resta visibile ma disattivato. I figli compaiono anche nella vista Famiglie e nella scheda compatta.
- **Scheda compatta** (vista Base su telefono): tutti gli stati su ogni scheda (escluso, forza, disponibile il sabato «E», il martedì «P», ciclo) e la frequenza della famiglia (un solo indicatore se uguale tra i coniugi, altrimenti uno per coniuge con il simbolo del sesso).
- **Possibile correzione**: le pagine che non scorrono tornano in cima se qualcosa le sposta, per evitare che dopo le Impostazioni barre e intestazioni restino fuori vista. Il difetto non è stato riprodotto: la correzione è preventiva.

## Novità della v0.65

- **Maschera di inserimento a passi**: «+ Nuovo» chiede prima «Famiglia» o «Singolo». Singolo: i dati di un solo fratello. Famiglia: dati comuni (cognome, indirizzo, casa, auto), poi il marito, poi la moglie, poi i figli uno alla volta («Aggiungi un altro figlio»), infine un riepilogo con «Salva» o «Salva e aggiungi un altro» (Ctrl+Invio), che riporta alla scelta iniziale. Invio passa al campo successivo, «Indietro» conserva i dati, i tasti F e S scelgono Famiglia o Singolo.
- **Colonna degli inseriti**: accanto alla maschera, l'elenco di chi è stato inserito nella sessione, così si vede a colpo d'occhio chi è già dentro.
- **Doppioni dopo l'inserimento**: nella maschera non c'è più nessun blocco né conferma; il controllo della v0.63 propone l'unione dopo il salvataggio.
- **Lessico «fratello/sorella»** in tutti i testi visibili al posto di «persona/persone» (pulsanti, avvisi, finestre, descrizioni, sorteggio, abbinamenti, calendario). «Sorella» compare dove il fratello è uno solo e di sesso femminile (ad esempio alla cancellazione). Restano invariati il foglio Excel «Persone» e gli eventi già pubblicati su Google Calendar; i testi nuovi scritti negli eventi usano «fratelli».
- **Esportazione PDF dell'elenco**: tutte le colonne sono selezionabili (telefono, indirizzo, figli, ruoli, date di nascita, sesso, età, frequenza, casa, auto, preparazioni precedenti, contatore), con «Tutte» e «Nessuna»; la scelta è ricordata sul dispositivo.

## Novità della v0.64

- **Maschera di inserimento rapido**: «+ Nuovo» apre una maschera con i campi uno sotto l'altro, nell'ordine del modulo di raccolta anagrafica. Si sceglie prima «Famiglia» (cognome della famiglia, indirizzo, casa, auto, figli, poi marito e moglie con nome, telefono e nascita) oppure «Singolo» (nome, cognome, sesso, telefono, nascita, poi i dati della casa). Obbligatori solo il cognome e almeno un nome (famiglia) oppure nome e cognome (singolo); con i nomi di marito e moglie si forma la coppia. Invio passa al campo successivo.
- **Salva e nuovo** (Ctrl+Invio) salva, svuota i campi e riparte dal primo, conservando la scelta Famiglia o Singolo; un contatore mostra quanti ne sono stati inseriti nella serie e l'ultimo. «Salva» chiude e porta alla persona inserita; Esc o «Annulla» chiedono conferma se ci sono dati scritti. Un nome e cognome già presenti sono segnalati e si inserisce solo alla seconda conferma. Ogni salvataggio è una modifica annullabile e una voce del registro; i suggerimenti dell'indirizzo mantengono il civico digitato; la georeferenziazione automatica (v0.62) e il controllo dei doppioni (v0.63) partono da soli.
- **Interruttore «Con i figli»** nella vista dei fratelli (spento di default, ricordato sul dispositivo): i figli compaiono come righe in tono attenuato, subito sotto i genitori, con nome, cognome, nascita ed età. Solo con i genitori: un figlio si vede solo se nell'elenco compare almeno un genitore (filtri e ricerca compresi; cercando il nome di un figlio si vede la famiglia), e riordinando restano con la famiglia. Sono in sola lettura, fuori da selezione, Canc, copia e incolla e numerazione «#»; un clic apre la scheda dei genitori. Il conteggio in basso comprende i figli. I figli non entrano nei sorteggi e il file dati non cambia.
- **Vista Figli**, correzioni: colonne con larghezze proprie, Cognome prima di Nome come nelle altre viste, genitori con il cognome («Paolo e Chiara Colombo»), «data mancante» al posto di «—», comandi Base/Estesa e Dettaglio/Modifica e legenda dei ruoli nascosti (la vista è in sola lettura).
- **«Membro» diventa «fratello»** nei testi visibili: vista «Fratelli» dell'elenco e degli Abbinamenti, glossario («Fratello» e «Fratelli»), testi del sorteggio e della verifica, guida «Tasti dell'elenco». I nomi interni e il testo degli eventi già pubblicati non cambiano.

## Novità della v0.63

- **Unione dei contatti simili**: il programma propone, decidi tu. Dopo ogni aggiunta o importazione (nuova persona, riga «Aggiungi», CSV/Excel, moduli applicati) le persone nuove sono confrontate con quelle esistenti. Indizio **forte**: stesso telefono o stessa email; **medio**: stesso cognome e nome simile (accenti, iniziale, nome incompleto, refuso di una lettera) oppure nome e cognome invertiti; **debole**: stesso indirizzo o stesse coordinate, che conta solo insieme a un altro indizio. Mai proposte tra i due coniugi della stessa coppia, né tra persone di sesso diverso, né per schede senza nome.
- La proposta compare nella barra di stato e in Avvisi e notifiche («Da fare»), con «Esamina»; non si apre nessuna finestra da sola. Il comando **«Cerca doppioni…»** nel menu dell'elenco (accanto a «Completezza dei dati…») ripete il confronto su tutte le schede.
- **Confronto campo per campo**: i valori diversi sono evidenziati e per ciascuno si sceglie quale tenere; per figli, ruoli e preparazioni precedenti anche l'unione dei due. La scheda tenuta è proposta in base ai dati compilati (a parità, agli eventi nel calendario, poi alla più vecchia) e si può invertire. «Unisci» oppure «Non sono la stessa persona»: la proposta respinta non ritorna e il rifiuto è salvato nel file dati, quindi vale su tutti i dispositivi.
- **Riferimenti**: l'identificativo della persona eliminata resta registrato nel file dati («unite») e viene sostituito con quello conservato negli eventi del calendario (unità e referenti dei gruppi), nei gruppi in corso e nelle coppie, senza riscrivere gli eventi su Google: così non si perdono preparazioni, contatori e storico. L'identificativo eliminato non viene mai riassegnato.
- **Famiglia**: se la scheda tenuta è singola e l'altra è in una coppia, prende il suo posto nella coppia (nessun coniuge perso); se sono in coppie diverse, il coniuge dell'altra coppia resta singolo, con un avviso.
- **Sicurezza**: con Google collegato, backup di sicurezza prima di unire; una sola voce nel registro; annullabile e ripetibile con Ctrl+Z (anche gli eventi tornano com'erano).
- **Fusione tra dispositivi**: unioni e rifiuti si fondono a tre vie. Se un dispositivo unisce due persone mentre un altro modifica quella eliminata, la modifica passa alla persona conservata e la persona eliminata non risorge.
- Nuovi campi facoltativi nel file dati: `unite` e `respinti` (vuoti nei file precedenti, che si aprono senza perdite; versione dello schema invariata).

## Novità della v0.62

- **Georeferenziazione automatica**: ogni indirizzo aggiunto o modificato su questo dispositivo (nuova persona, scheda, tabella al termine della modifica, importazione CSV/Excel, moduli applicati, luoghi di celebrazione) si posiziona sulla mappa da solo, in sottofondo, un indirizzo alla volta al ritmo richiesto dal servizio. Il programma resta utilizzabile; l'avanzamento compare nella barra di stato («Georeferenziazione dei contatti 3/70»). Non parte con i dati dimostrativi né per gli indirizzi arrivati da un altro dispositivo con la sincronizzazione: li posiziona chi li ha scritti.
- **Nessun filtro di area**: tolto il limite a Milano. La ricerca preferisce l'Italia e, se non trova nulla, cerca ovunque; anche i suggerimenti mentre si scrive l'indirizzo non scartano più i risultati esteri e privilegiano la zona dei contatti già sulla mappa.
- **Civico sempre conservato**: la georeferenziazione scrive solo le coordinate, mai il testo dell'indirizzo. Scegliendo un suggerimento senza civico, il civico digitato si conserva nel testo.
- **Cascata e stima del civico**: indirizzo completo in Italia, poi ovunque, poi senza civico. Se il servizio trova la via ma non il civico (con OpenStreetMap accade in vari comuni), la posizione si stima dai civici vicini della stessa via, sullo stesso lato (pari o dispari), interpolando tra il precedente e il successivo; senza civici vicini resta la posizione della via. Il riepilogo e il registro dicono quante posizioni sono stimate o solo sulla via.
- Un risultato si applica solo se l'indirizzo è ancora quello inviato; altrimenti si scarta e si cerca il nuovo. Una sola voce nel registro (e una sola modifica annullabile con Ctrl+Z) per gruppo di risultati. Un indirizzo non trovato non è riprovato in automatico finché non cambia.
- **Senza rete**, con troppe richieste o con chiave non valida la coda si ferma: avviso nella barra di stato con «Riprova», che resta anche in Avvisi e notifiche («Da fare») finché ci sono indirizzi in attesa. Si riprende solo a mano, con «Riprova» o con il pulsante della mappa.
- Il pulsante della mappa si chiama **«Georeferenzia indirizzi»**: accoda tutti gli indirizzi senza posizione, anche quelli non trovati prima. Nella completezza l'indirizzo non ancora sulla mappa passa da «Importante» a «Da verificare».
- **Impostazioni → Mappa**: interruttore «Georeferenzia automaticamente i nuovi indirizzi» (attivo, salvato sul dispositivo) e nota sulla riservatezza: al servizio si invia solo il testo dell'indirizzo, mai i nomi. Il file dati non cambia.

## Novità della v0.61

- **Colonna «#»** a sinistra con il numero di riga. Clic sul numero: seleziona la riga; **Ctrl+clic** aggiunge o toglie una riga; **Maiusc+clic** (o Maiusc+frecce) seleziona l'intervallo dall'ultima riga cliccata; **Alt+trascina** seleziona le righe dell'area; **Ctrl+A** tutte le righe visibili; **Esc** deseleziona. Ctrl+clic e Maiusc+clic valgono anche sulle celle, per lavorare su una colonna di più righe.
- La selezione **resta** quando si riordina; le righe nascoste dai filtri **escono** dalla selezione.
- **Canc**: con righe selezionate dal numero elimina le persone, con **una sola finestra di conferma** che le elenca (nella vista «Famiglie» una riga è la famiglia intera: per le coppie si eliminano entrambi i coniugi, ed è scritto); nella vista «Membri», eliminando un coniuge, la coppia si scioglie. Senza righe selezionate Canc **svuota la cella** (o la stessa colonna delle righe selezionate), ma non nome e cognome, che sono obbligatori. Un'unica voce di Annulla per tutta l'operazione.
- **Copia e incolla di celle** (Ctrl+C, Ctrl+V), anche da e verso Excel: un valore si incolla su tutte le righe selezionate, una colonna di valori sulle righe selezionate o dalla cella attiva in giù, più colonne a partire dalla cella attiva. I valori passano dalla stessa normalizzazione della scrittura a mano (date, telefono, sì/no, sesso, frequenza); un **riepilogo** indica le celle scartate e il motivo. Un'unica voce di Annulla per tutto l'incolla. Con righe selezionate dal numero si copiano tutte le colonne visibili.
- **Riga «Aggiungi»** in fondo alla tabella (o **Alt+Invio**): crea una riga vuota e apre il Cognome; Tab passa al Nome; la persona si crea quando entrambi sono scritti, con lo stesso controllo dei doppioni di «Nuova persona». Uscendo con nome e cognome vuoti la riga si scarta. La persona aggiunta resta visibile anche se i filtri attivi la escluderebbero, finché non si cambiano.
- Gli avvisi della tabella (cella non modificabile, nome e cognome non svuotabili, celle scartate) compaiono nella barra di stato e si tolgono alla prossima azione. La guida «Tasti dell'elenco» comprende i nuovi comandi. Il file dati non cambia.

## Novità della v0.60

- **Elenco come tabella a celle** (viste «Famiglie» e «Membri»), sul modello della tabella di VALICO. Un clic rende **attiva** una cella (bordo evidenziato) e seleziona la riga, senza entrare in modifica; la scheda laterale segue la riga attiva.
- **Frecce** per spostare la cella attiva (← e → restano nella riga e non cambiano la scheda), Home e Fine, Ctrl+Home e Ctrl+Fine, Pag↑ e Pag↓. Nelle coppie nome, sesso, telefono e nascita hanno due **sottocelle**, una per coniuge, attraversate dalle frecce come celle distinte.
- **Modifica** con Invio, F2, doppio clic, un secondo clic sulla cella attiva, oppure scrivendo direttamente (il primo carattere sostituisce il contenuto). Invio conferma e passa alla riga sotto, Maiusc+Invio conferma e resta, Tab e Maiusc+Tab confermano e passano alla cella modificabile successiva o precedente (a fine riga, la riga sotto), Esc annulla e ripristina il valore. I dati cambiano solo alla conferma e ogni conferma è una voce di Annulla (Ctrl+Z). Le date scritte a mano si normalizzano come nella scheda; nome e cognome restano obbligatori.
- **Celle sì/no** (Casa, Auto, «Sempre incluso», «Sempre escluso», …): Spazio o Invio le cambiano, S imposta sì, N imposta no. **Sesso** e **Frequenza** aprono l'elenco dei valori (frecce e Invio per scegliere, una lettera salta al valore); **Ruoli** apre la scelta dei ruoli.
- **F2**: con una cella attiva nella tabella apre la modifica di quella cella; altrove resta la scorciatoia della pagina Elenco.
- **Modalità «Dettaglio» e vista «Figli»**: solo cella attiva e frecce, senza modifica; Invio apre la scheda. Le celle calcolate (Età, Tipo, N. figli) non si modificano.
- **Salvataggio condiviso**: se durante la modifica di una cella arrivano le modifiche di un altro utente, il testo che si sta scrivendo e la cella attiva restano; alla conferma prevale il valore scritto, con Esc resta quello arrivato.
- **Accessibilità e guida**: la tabella è una griglia per i lettori di schermo (`role="grid"`, riga selezionata, cella attiva con riga, colonna e valore); ogni cella ha la descrizione al passaggio con la scorciatoia; nuova voce **«Tasti dell'elenco»** nel menu «Altri comandi». L'elenco a schede su telefono resta com'è. Il file dati non cambia.

## Novità della v0.59

- **File e salvataggi** (Impostazioni) si apre con un riepilogo: file dati, cartella, ultimo salvataggio, ultimo backup automatico, manuale e di sicurezza (con data e nome del file) e ultima copia salvata sul dispositivo. Del file aperto dal dispositivo si mostra solo il nome: il browser non rivela la cartella. Le date dei backup sono ricordate su questo dispositivo e aggiornate dall'elenco dei backup su Drive.
- **Eliminato «Ripristina dai gruppi»** nella finestra dell'evento: premendo di nuovo il formato già scelto («Nomi a capo» o «Nomi in linea») il testo si riscrive dai gruppi, con la stessa conferma se è stato modificato a mano.
- **Glossario unico.** Nella finestra Informazioni c'è il glossario dei termini del programma (membro, famiglia, referente, gruppo unico, distribuzione, sempre incluso, sempre escluso, ciclo di preparazione, marcatura, frequenza) e le etichette lo seguono ovunque:
  - «Escludi» e «Forza» diventano **«Sempre escluso»** e **«Sempre incluso»**;
  - il sorteggio «Singolo» diventa **«Gruppo unico»** (la parola «singolo» resta solo per chi non è in coppia);
  - «Idoneo capogruppo» diventa **«Idoneo come referente»**;
  - negli Abbinamenti «Persone» diventa **«Membri»**.
- Il CSV e l'Excel esportati usano le nuove intestazioni; l'importazione riconosce sia le nuove sia le vecchie, quindi i file preparati in precedenza si importano come prima. Il file dati non cambia.

## Novità della v0.58

- **Vista Figli.** Nell'elenco il selettore della vista ha ora tre voci: «Famiglie», «Membri» (prima «Persone») e «Figli». La vista Figli elenca un figlio per riga, con nome, cognome, data di nascita, età e genitori, ordinati per cognome e anno di nascita; i filtri dell'elenco valgono anche qui e un clic sulla riga apre la scheda dei genitori.
- **Luoghi di celebrazione** sulla mappa in nero con la stella bianca, distinguibili dai segnaposto delle famiglie in tutti i temi.
- **Testo degli eventi** in due formati, con nomi più chiari: «Nomi a capo» (un nome per riga) e «Nomi in linea» (i nomi di ogni gruppo sulla stessa riga). Il referente è il primo nome del gruppo, seguito da «[ref.]», senza più il maiuscolo. Gli eventi già pubblicati conservano il loro testo, e i testi nel formato precedente sono ancora riconosciuti quando si importano dal calendario.

## Novità della v0.57

- **Avvisi e notifiche.** Nuovo pulsante con la campanella nell'intestazione (anche con Alt+N, e dal riquadro dell'icona degli avvisi su telefono). Apre una sezione con due parti:
  - **Da fare**: ciò che richiede un intervento, ricalcolato dai dati e con il comando per risolverlo. Per ora: dati incompleti (con il numero di schede per gravità e «Apri» verso la finestra Completezza), sessione Google scaduta («Riconnetti»), salvataggio sospeso o non riuscito («Riprendi», «Riprova»). Una voce sparisce quando il problema è risolto e torna nuova se il problema si ripresenta.
  - **Messaggi**: la cronologia di tutto ciò che il programma ha comunicato (messaggi temporanei, avvisi e errori), con ora e pagina, dal più recente. Resta solo su questo dispositivo, non entra mai nel file dati né su Drive; al massimo 200 messaggi, con «Svuota».
- Sulla campanella un numero indica le voci nuove dall'ultima apertura, grigio, arancione o rosso secondo la gravità; aprendo la sezione si azzera. Nessuna finestra si apre da sola.
- Con una finestra aperta, i messaggi temporanei compaiono in alto, per non coprirne i pulsanti.

## Novità della v0.56

- **Dati dimostrativi con 60 persone**, per provare il programma alla scala reale: `?demo=60` nell'indirizzo (oppure un altro numero, fino a 200), o il pulsante «Versione con 60 persone» in Impostazioni. Ai 20 di base, invariati, si aggiungono famiglie e singoli fittizi generati in modo ripetibile (sempre gli stessi), con tre dati mancanti voluti in più per «Completezza dei dati». Come i 20 di base, non vengono salvati.

## Novità della v0.55

- **Prova rapida con i dati dimostrativi.** La schermata iniziale ha il pulsante «Prova con dati dimostrativi» (circa 20 persone fittizie, con alcuni dati mancanti voluti). Aggiungendo `?demo` all'indirizzo della pagina il programma si apre direttamente con quei dati, senza schermata iniziale e senza collegarsi a Google: il file su Drive non viene toccato e nulla viene salvato. Per tornare ai dati veri: «Chiudi la demo», oppure l'indirizzo senza `?demo`.

## Novità della v0.54

- **Avvisi e note in basso.** Nessuna fascia o nota si inserisce più tra i comandi e i dati. Su PC e tablet (sopra i 760 px) una sola barra di stato in fondo alla pagina riporta i conteggi della pagina e gli avvisi: «Modifica attiva» nell'Elenco, «Dati dimostrativi» con «Chiudi la demo», sessione Google scaduta con «Riconnetti» (in rosso, finché il problema c'è). Il testo completo di un avviso compare come descrizione al passaggio.
- **Telefono: icona flottante.** Sotto i 760 px gli avvisi non occupano righe dello schermo: una piccola icona rotonda in basso a destra, sopra la barra delle schede, compare solo quando c'è un avviso, ne riporta il numero ed è colorata per gravità (grigia, arancione, rossa). Un tocco apre un piccolo riquadro con gli avvisi e i loro pulsanti; un tocco fuori lo chiude. All'arrivo di un avviso nuovo pulsa una volta (non con «riduci movimento»). In fondo alla pagina resta lo spazio perché l'icona non copra l'ultima riga.
- **Note informative come descrizioni.** La nota della lavagna dei sorteggi («Trascina i nomi…») e quella del calendario sono la descrizione di un'icona «i» nella barra di stato (su telefono, per il sorteggio, accanto a «Inserisci nel calendario»). La didascalia fissa delle opzioni nella scheda è tolta: ogni icona ha la sua descrizione.
- **Messaggi impilati.** I messaggi temporanei compaiono sopra la barra di stato (su telefono accanto all'icona, senza coprire le schede) e, se ravvicinati, si impilano invece di sostituirsi. Gli errori restano finché non si chiudono con la ×.
- La barra di stato, prima solo sopra i 1000 px, c'è ora anche sui tablet.

## Novità della v0.53

- **Descrizioni al passaggio in tutto il programma.** Fermando il mouse per 0,6 s su un pulsante, un comando, un'intestazione di colonna, un'icona o una voce compare una descrizione di ciò che fa, con la scorciatoia da tastiera se esiste (per esempio «Sorteggio dei gruppi F4»). Passando subito a un elemento vicino la nuova descrizione compare senza attendere di nuovo; scompare spostando il mouse, con un clic, scorrendo, scrivendo o con Esc.
- La descrizione compare sotto l'elemento e, se sotto non c'è spazio, sopra; resta sempre dentro lo schermo.
- Con la tastiera compare anche quando un comando riceve il fuoco; su telefono con la pressione prolungata, che mostra la descrizione senza eseguire il comando.
- Sostituisce le descrizioni del browser, che comparivano in ritardo e con un aspetto diverso; i pulsanti con la sola icona mantengono il nome per i lettori di schermo.
- Completate le descrizioni che mancavano: schede di navigazione, intestazioni e filtri delle colonne dell'elenco, comandi della mappa, del sorteggio, del calendario, degli abbinamenti e delle Impostazioni.
- Interruttore «Descrizioni al passaggio» in Impostazioni › Aspetto, attivo di default, ricordato sul dispositivo.

## Novità della v0.52

- **Sesso nella coppia sempre coerente**: marito uomo, moglie donna. Cambiando il sesso di un coniuge (nella scheda o nell'elenco) l'altro si adegua; nella coppia non si può lasciare «non indicato». Quando una coppia arriva senza sesso (file, importazione, unione di due singoli), il coniuge che non lo ha prende quello opposto all'altro; se mancano entrambi, il primo inserito è il marito.
- **Sesso del singolo da dichiarare**: in «Nuova persona» va scelto (non c'è più «Uomo» preselezionato); nella scheda e nell'elenco del singolo c'è anche «—» (non indicato). L'importazione CSV non assegna più «M» quando la colonna Sesso manca o è vuota. «Completezza dei dati» segnala i singoli senza sesso (livello «Importante»).
- **Dati dimostrativi nuovi**: 5 famiglie e 10 singoli, con tutti i dati (date di nascita, email, figli con le date, coordinate) e alcuni difetti voluti per provare «Completezza dei dati»: un'email non valida, un figlio senza data, un indirizzo mancante, un anno di nascita mancante, un telefono mancante e uno non valido, un indirizzo non sulla mappa, una data di nascita mancante, un sesso non indicato. Una persona che ha lasciato la comunità e una salita al Padre mostrano l'esclusione dai controlli.
- **Colonna Età più larga**: con due coniugi («42 · 39») il valore era troncato.

## Novità della v0.51

- **Completezza dei dati** («Altri comandi» › «Completezza dei dati…»): elenca, scheda per scheda, i campi mancanti o da verificare. Si avvia a mano; nessuna finestra compare da sola.
  - *Grave*: nome o cognome mancante. *Importante*: telefono (per persona), indirizzo (una volta per famiglia), indirizzo non ancora collocato sulla mappa. *Utile*: data di nascita, anno di nascita, email (facoltativa: non contata, salvo attivare «Email»). *Da verificare*: telefono non riconosciuto, email dal formato non valido, figli senza data di nascita.
  - Di norma si controllano solo le persone attive; «Anche non attivi» include chi ha lasciato o è salito al Padre. Le scelte restano sul dispositivo.
  - Il riepilogo per campo (es. «Telefono 7») filtra le schede; un clic su una voce apre la scheda con il cursore nel campo da completare; «Richiedi aggiornamento» prepara il messaggio per la famiglia; «Copia il riepilogo» copia il testo negli appunti.
- **Indicatore discreto**: sul pulsante «…» dell'elenco un numero grigio indica quante schede sono da completare (secondo i controlli scelti); si aggiorna a ogni modifica e sparisce a zero.
- **Filtro «Dati incompleti»** nel pannello Filtri (anche da «Mostra nell'elenco»): per completare le schede direttamente nell'elenco.
- Il controllo non modifica i dati. Il sesso non è controllabile: quando manca, il programma assegna «M». I dati dimostrativi non hanno date di nascita, quindi lì l'indicatore è alto.

## Novità della v0.50

- **Finestre che non si chiudono più per errore**: una finestra si chiudeva quando un gesto iniziato al suo interno (per esempio la selezione di un testo) terminava sullo sfondo, o al contrario. Ora si chiude solo con un clic che inizia e finisce sullo sfondo, oltre che con i suoi pulsanti.
- **Eliminazione con conferma**: «Elimina» nella scheda apre una finestra che nomina la persona e, se è in coppia, avvisa che il coniuge resta nell'elenco come singolo; se sono in corso dei sorteggi, avvisa che vengono azzerati. Prima bastava un secondo clic sullo stesso pulsante. L'eliminazione si annulla con Ctrl + Z.
- **Rimossa l'importazione delle risposte di Google Moduli** dal pannello «Raccolta dati dalle persone…»: non più usata. Per la prima importazione dei dati raccolti con Tally c'è lo strumento di sviluppo `tools/tally-csv.js`, che produce un CSV da importare con «Importa ed esporta (CSV)».

## Novità della v0.49

- **Email per persona**: nuovo campo «Email» nella scheda, uno per ciascuna persona (marito e moglie hanno ciascuno il proprio; non è un dato comune della coppia). Facoltativo. Alla scrittura si tolgono gli spazi e si passa alle minuscole; un formato non valido produce un avviso, ma il valore è salvato comunque. Nessuna colonna nell'elenco.
- **CSV ed Excel**: colonna «Email» in esportazione e in importazione; sono riconosciute senza distinzione di maiuscole le intestazioni Email, E-mail e Mail (utile per importare a mano i dati raccolti con Tally). Le righe con due nomi («Mario e Lucia») non assegnano l'email, con un avviso. Nell'importazione che sostituisce l'elenco, un file senza la colonna Email conserva le email già registrate.
- **Condividi contatto**: il testo include l'email di ciascuna persona, se presente.
- L'email non compare nel registro (si annota solo «Modifica email» con il nome), non è inviata alla geocodifica né scritta negli eventi del calendario. I file delle versioni precedenti si aprono con il campo vuoto; il salvataggio condiviso unisce le modifiche alle email come gli altri campi della persona.

## Novità della v0.48

- **Modulo v8, priorità al testo**: pulsanti 1. Condividi (il file .txt con l'app scelta dal foglio di condivisione), 2. Invia testo su WhatsApp (apre la chat del responsabile con i dati già scritti, se il numero è presente; il testo è anche copiato negli appunti; oltre circa 2500 caratteri la chat si apre senza testo, che resta negli appunti), 3. Salva file, 4. Copia testo. Eliminato il vecchio «Invia con WhatsApp» (salvataggio del file e allegato a mano). Se la condivisione del file non è disponibile (per esempio su alcuni iPhone) un pannello rimanda ai pulsanti 2, 3 e 4.
- **Numero del responsabile anche nel link**: la copia del link del modulo (Raccolta dati) chiede lo stesso numero facoltativo del download del file e lo accoda al link (#n=…). L'opzione è preselezionata; il numero non è salvato in Tesseract né nel repository e va reinserito ogni volta; chi riceve file o link può leggerlo.
- **Istruzioni da inviare** riscritte (versione per il file e per il link), centrate su «1. Condividi» e, in alternativa, «2. Invia testo su WhatsApp».

## Novità della v0.47

- **Modulo v7: suggerimenti per l'indirizzo**. Mentre si scrive l'indirizzo (da 3 caratteri) compare un elenco di indirizzi italiani nel formato «via civico, CAP città», leggibile da Google Maps e dagli altri servizi di mappa; scelta una voce, il campo è compilato. Il testo digitato è inviato a Photon (servizio gratuito basato su OpenStreetMap), e l'elenco lo dichiara; se il servizio non risponde il campo funziona normalmente. Nessuna preferenza geografica (non più centrata su Milano). Il completamento automatico del browser sul campo indirizzo è disattivato per non sovrapporsi.
- **Pulsanti numerati**: 1. Invia con WhatsApp, 2. Condividi, 3. Salva file, 4. Copia testo, nell'ordine dei tentativi da fare; stessa numerazione nel pannello «Altre opzioni». Il testo introduttivo e le istruzioni da inviare alle persone (maschera «Scarica il modulo») spiegano di provare in ordine e citano l'indirizzo suggerito.
- Il modulo ha sempre il calendario su tutte le date (adulti e figli); nessuna modifica.

## Novità della v0.46

- **Modulo v6, uscite separate**: «Invia con WhatsApp», «Condividi» e «Salva file» trattano soltanto il file di testo (.txt); «Copia testo» copia il testo da incollare in un messaggio. «Invia con WhatsApp» salva il file e apre WhatsApp (nella chat del responsabile, se il numero è stato inserito): la persona tocca la graffetta, «Documento» e sceglie il file. «Condividi» apre il foglio di condivisione di sistema con il file (anche su iPhone, se il sistema lo consente; altrimenti il file è salvato e compare un pannello di aiuto).
- **Scarica il modulo**: la maschera propone l'opzione «Apri direttamente la mia chat WhatsApp all'invio» con il campo del numero di telefono. Il numero è incorporato soltanto nel file scaricato: non è salvato in Tesseract né nel repository e va reinserito a ogni download. Senza numero nulla cambia. La maschera contiene anche le **istruzioni** da inviare alle persone prima del file, copiabili con un tocco.
- **Nessun limite pratico ai figli**: tolti il tetto di 600 caratteri nell'importazione (circa 25 figli) e quello di 30 figli nel testo e nel link precompilato; ora sono ammessi circa 8000 caratteri (oltre 250 figli). Provati 0, 3, 13, 40 e 60 figli.

## Novità della v0.45

- **Menu «Altri comandi» ancorato al pulsante**: su PC compariva lontano dal pulsante; ora si apre sotto di esso, allineato al bordo destro, e si sposta se non c'è spazio (anche verso l'alto). Il menu si chiude con lo scorrimento della pagina.
- **«Raccolta dati dalle persone…»**: le sette voci sparse del gruppo «Nuovi fratelli» sono riunite in un solo pannello con due sezioni. **Invia**: messaggio a una persona, copia il link del modulo, scarica il modulo (file), raccolta online (se il ricevitore è collegato; altrimenti «Collega il link online», facoltativo). **Ricevi**: incolla una o più risposte, importa moduli o chat esportata, importa le risposte di Google Moduli, controlla le risposte online. Ogni voce ha una riga di spiegazione e in cima c'è lo stato della raccolta.
- **Incolla una o più risposte**: se il testo incollato contiene più messaggi del modulo (per esempio copiati da una chat), sono letti tutti e proposti nella schermata di approvazione; un solo messaggio si comporta come prima.
- **Importa le risposte di Google Moduli**: legge il file Excel o CSV scaricato dal foglio delle risposte, riconosce le colonne dal titolo delle domande (Cognome, Nome, Sesso, Telefono, Data di nascita, Nome/Cognome/Telefono/Data di nascita del coniuge, Indirizzo, Figli, Casa, Auto) e ogni riga diventa un modulo compilato, con la stessa schermata di controllo. Le risposte multiple della stessa persona sono riconosciute: vale la più recente. Nessun programma esterno è necessario.
- **Promemoria della copia locale**: dopo l'accesso con Google, se sono passati più di 30 giorni dall'ultima copia sul dispositivo («Salva con nome sul dispositivo…») compare la richiesta di scaricarne una; «Più tardi» rimanda di 7 giorni. Il riferimento è salvato solo nel browser.
- **Terminologia**: nel programma «fratello» è sostituito da «persona» (Nuova persona, Persone attive, ecc.), ma dalla v0.64 la vista dell'elenco e il glossario usano «fratello» al posto di «membro»; il foglio Excel esportato si chiama «Persone» (i file con il foglio «Fratelli» si importano ancora).
- **Correzione**: l'interruttore «Dettaglio / Modifica» dell'Elenco non funzionava a causa di un identificativo duplicato con il comando di scaricamento del modulo; ora funziona.

## Novità della v0.44

- **Più utenti sullo stesso account**: il file dati su Drive resta uno solo. Ad ogni salvataggio e ogni 30 secondi (e quando si torna sulla pagina) le modifiche degli altri utenti sono integrate con le tue, senza finestre di conflitto: se due persone cambiano campi diversi, restano entrambe; se cambiano lo stesso campo prevale l'ultimo salvataggio; una persona eliminata da uno e modificata da un altro resta; due persone aggiunte nello stesso momento ricevono numeri distinti. Il ripristino da backup e l'apertura di un file dal dispositivo sostituiscono invece il file senza fusione. Dopo un'integrazione la cronologia «Annulla» riparte da zero.
- **Indicatore**: nuovo stato «Sospeso» quando il salvataggio è fermo (ad esempio durante la scelta del file da adottare); ogni comunicazione con Drive ha un limite di 40 secondi, poi si ritenta da sola.
- **Backup**: tre tipi distinti dal nome del file: `_automatico` (uno al mese, al primo accesso del mese; i vecchi `_mensile` restano riconosciuti), `_manuale` (a richiesta) e `_sicurezza` (automatico, prima di sostituzioni dell'elenco).
- **Mappa su telefono**: occupa circa metà schermo (il resto della pagina si raggiunge scorrendo) e ha un pulsante per la visualizzazione a schermo intero, da cui si esce con lo stesso pulsante.

## Novità della v0.43

- **Date**: ogni campo in cui si inserisce una data (nascita, scadenza della raccolta, data dei figli, eventi e sorteggi) ha il pulsante del calendario, con scelta di mese e anno e, per la nascita, «anno non noto». La data si può anche scrivere a mano in molte forme (`5/3/75`, `5 marzo 1975`, `050375`, `nato il 5 mar 1975`, `1975-03-05`, `5/3` se manca l'anno): è normalizzata al termine della digitazione e le date impossibili sono segnalate. Nel campo «Figli» il pulsante inserisce la data nel figlio su cui si trova il cursore.
- **Righe senza nome**: «Nuovo» e «Aggiungi il coniuge» aprono un dialogo con nome e cognome obbligatori e avviso in caso di omonimo; svuotare nome o cognome di una scheda ripristina il valore precedente; le importazioni richiedono entrambi; all'accesso, se nell'elenco esistono righe prive di nome e cognome, è proposta l'eliminazione.
- **Modulo v5 (iPhone)**: su iPhone e iPad la condivisione avviene come messaggio di testo; il pulsante «Invia con WhatsApp» è in primo piano, con riserva SMS, email e copia; l'invio diretto ha un secondo tentativo e mostra il dettaglio tecnico dell'errore. Il riconoscimento delle date è più tollerante.
- **Google Calendar**: la descrizione degli eventi è inviata in testo semplice (senza tag): l'app Calendario di Apple non interpreta l'HTML e mostrava i tag. Gli eventi già pubblicati si correggono quando vengono ripubblicati o modificati.

## Novità della v0.42

- **File dati unico per account**: in `Tesseract / SAVE` esiste un solo file dati, `TesserACT.json`. La ricerca non dipende più dal nome della comunità, che diventa un'etichetta salvata nel file e quindi comune a tutti i dispositivi: chiunque acceda con lo stesso account (e lo stesso ID cliente) vede lo stesso file.
- **Nessuna creazione all'accesso**: se la cartella è vuota, l'elenco resta vuoto e il file è creato soltanto alla prima modifica; prima di crearlo la cartella viene riletta e, se nel frattempo è comparso un file, si apre quello e le modifiche locali vanno in un backup di sicurezza.
- **Più file trovati**: una finestra mostra data, dimensione e numero di persone e chiede quale tenere; gli altri non sono eliminati ma spostati in `Tesseract / Backup` come `..._duplicato.json`.
- **Recupera da backup…** (menu Salva e Impostazioni → File e salvataggi): elenco di tutti i backup per data, indipendente dal nome, con le scorciatoie «Più recente» e «Penultimo», tipo, dimensione e numero di persone (i backup vuoti sono segnalati e mai preselezionati). Il recupero chiede conferma, crea un backup di sicurezza dei dati correnti e sostituisce il contenuto del file dati.
- **Accesso con cartella dati vuota e backup presenti**: avviso con «Recupera l'ultimo», «Altri backup…» ed «Elenco vuoto».
- **Backup**: nuovo nome `TesserACT_Backup_AAAA-MM-GG_HHMMSS_tipo.json`; i nomi precedenti restano riconosciuti. Il backup mensile non è creato per un elenco vuoto.
- **ID cliente**: Impostazioni → Account Google indica se è in uso l'ID ufficiale o uno personale, con l'avviso che i file creati con ID diversi non sono visibili tra loro (limite del permesso `drive.file`).
- Rimossi la richiesta bloccante del nome della comunità e la finestra «Nessun file dati trovato».

## Novità della v0.41

- **Raccolta online**: un piccolo programma (script Google, file `Ricevitore_Tesseract.gs`) installato una sola volta nell'account della comunità riceve i moduli compilati e li conserva in `Tesseract / Raccolta anagrafiche` sul Drive. Il fratello tocca il link, compila e preme «Invia»: nessun file, nessuna condivisione, funziona anche da iPhone. Il link contiene l'indirizzo del ricevitore e un codice nella parte finale (dopo il simbolo #), che non viene inviata al sito; il repository non contiene alcun dato né indirizzo.
- **Controllo manuale**: Tesseract non controlla mai da solo. «Controlla le risposte online» (menu «Altri comandi» dell'Elenco → «Raccolta dati dalle persone…») mostra le risposte con telefono, nascita, indirizzo e figli, il confronto con la scheda esistente e due azioni: «Accetta» (inserisce in anagrafica e sposta la risposta in `Elaborate`) o «Scarta» (con conferma; la risposta va nel cestino di Drive, recuperabile per 30 giorni). Le risposte non spuntate restano in attesa.
- **Interruttore e scadenza**: «Raccolta online…» apre o chiude la raccolta, imposta o toglie la data di scadenza (compresa) e genera un nuovo codice che annulla i link già inviati. Dopo la scadenza, o a raccolta chiusa, il modulo mostra «raccolta chiusa/scaduta» e il ricevitore rifiuta l'invio. Massimo 300 risposte in attesa.
- **Modulo precompilato dalla scheda**: «Altre azioni» → «Modulo precompilato…» crea il messaggio con il link che contiene i dati già registrati (per conferma o correzione) e lo invia su WhatsApp al numero della scheda, oppure lo condivide o lo copia.
- **Modulo v4**: pulsante «Invia» (con «Altre opzioni» di riserva: condividi o salva il file, copia il testo) quando il link contiene il ricevitore; il modulo scaricato come file e il link senza ricevitore funzionano come nella v3. Corretto un ascoltatore residuo nella finestra di importazione.
- **Installazione del ricevitore**: istruzioni nell'applicazione («Raccolta online…»). L'indirizzo del ricevitore e la chiave amministratore restano solo nel browser, non nel file dati né nel repository. La chiave si sceglie e si scrive nello script, non è la password di Google.

## Novità della v0.40

- **Modulo v3**: se il modulo è aperto in un visualizzatore senza condivisione (per esempio l'allegato aperto dentro WhatsApp su iPhone), il riquadro di invio offre «Invia con WhatsApp» (si apre WhatsApp con il messaggio pronto e si sceglie il destinatario), «Copia» e «Apri la pagina online», e la frase di spiegazione è stata corretta. Un avviso in alto invita ad aprire la pagina online in Safari, dove la condivisione del file è disponibile. Il file scaricabile è `Tesseract_raccolta_anagrafica_v3.html`; la pagina `modulo.html` è aggiornata; i moduli v1 e v2 restano importabili.

## Novità della v0.39

- **Modulo v2**: la condivisione da iPhone e iPad è stata resa più robusta. Se il file di testo non si può condividere, il modulo propone l'invio come messaggio (si apre WhatsApp o un'altra app) e, in mancanza anche di questo, mostra il testo con «Copia»; indica il codice dell'errore e invita ad aprire la pagina in Safari quando il browser non consente la condivisione. Su iPhone e iPad non si salva più automaticamente un file. La pagina `modulo.html` è aggiornata; il file scaricabile è `Tesseract_raccolta_anagrafica_v2.html`. I moduli precedenti (Rev. 1) sono ancora importabili.
- **Più moduli in un solo file**: «Importa moduli compilati…» legge anche un file con più messaggi, per esempio l'esportazione di una chat di WhatsApp («Esporta chat», senza media): una riga di controllo per ogni modulo, anche quando il file contiene altri messaggi.
- **Riconoscimento delle schede esistenti**: se in elenco ci sono soltanto i nomi, un modulo con il cognome aggiorna la scheda corretta senza crearne un duplicato; con più omonimi (per esempio più «Francesco» o più «Irene») la scheda è individuata dal nome del coniuge indicato nel modulo; nel dubbio viene proposta una nuova scheda. Corretto un errore per cui due mogli con lo stesso nome e senza cognome potevano essere unite.

## Novità della v0.38

- **Modulo Rev. 1 e pagina online**: il modulo di raccolta è ora pubblicato anche come pagina del sito (`modulo.html`): il link si apre in Safari e Chrome su qualsiasi telefono, compresi iPhone e iPad, senza scaricare alcun file. Nel menu dell'Elenco «Copia il link del modulo» copia l'indirizzo; «Scarica il modulo di raccolta (file)» scarica `Tesseract_raccolta_anagrafica_Rev.1.html`. La revisione è visibile nel modulo e nel file di testo restituito («Modulo: Rev.1»); Tesseract rifiuta moduli di una revisione più recente. La pagina non contiene alcun dato.
- **Cartelle predefinite su Drive**: dati in `Tesseract/SAVE`, backup in `Tesseract/Backup`, esportazioni del calendario in `Tesseract/Esportazioni`, uguali su ogni dispositivo. Al primo accesso, se nelle cartelle predefinite non c'è il file dati, i file `TesserACT_*.json` creati da Tesseract altrove (radice o cartella «Backup») sono spostati nelle nuove cartelle. Le cartelle personalizzate impostate in un browser restano valide. Tesseract vede soltanto ciò che ha creato: una cartella «Tesseract» creata a mano non viene usata, ne viene creata un'altra con lo stesso nome.
- **Correzione**: con l'elenco vuoto («Continua senza file») su telefono la barra dei comandi risultava nascosta.

## Novità della v0.37

- **Il modulo restituisce un file di testo**: «Condividi» invia (o salva) `Modulo_Tesseract_Cognome_….txt`, molto più leggero e apribile su iPhone, iPad e Android. Su Android e PC una copia resta anche in Download; su iPhone e iPad si apre soltanto la condivisione. «Salva file» salva il file senza condividerlo; «Copia testo» resta disponibile.
- **Importa moduli compilati…** legge ora i file di testo: se ne caricano insieme 10, 15 o 20 e l'elenco di controllo funziona come nella v0.36. I file che non sono moduli compilati (altri testi, pagine HTML) sono segnalati e scartati.
- Il file `Tesseract_raccolta_anagrafica.html` (il modulo vuoto) resta lo stesso, salvo il formato di uscita.

## Novità della v0.36

- **Modulo di raccolta anagrafica**: «Scarica il modulo di raccolta» (menu Opzioni dell'Elenco) scarica il file `Tesseract_raccolta_anagrafica.html`, da inviare ai fratelli. Si apre sul telefono, senza internet: si sceglie Famiglia (coppia) o Singolo e compaiono i campi utili. Le date si scrivono in qualsiasi formato o si scelgono dal calendario. «Condividi» salva una copia nei Download con il cognome (es. `Modulo_Tesseract_Rossi_Mario_e_Giulia.html`) e apre la condivisione del file compilato; «Copia testo» produce il testo per «Incolla una risposta».
- **Importa moduli compilati…**: carica insieme tutti i file ricevuti. Il programma li legge senza eseguirli, mostra un elenco con una riga per modulo (schede nuove o esistenti, campi che cambiano, moduli non validi o non compilati, duplicati della stessa persona) e, alla conferma, crea o aggiorna le schede di entrambi i coniugi, l'indirizzo, i figli, casa e auto. Prima dell'importazione, con l'accesso Google, viene creato un backup di sicurezza.
- Il file compilato contiene dati personali: va inviato soltanto al responsabile e non va pubblicato in questo repository.

## Novità della v0.35

- **Salva con nome sul dispositivo**: nel menu del file e in Impostazioni (Ctrl + Maiusc + S) il file dati viene scaricato sul dispositivo con il nome scelto; il file su Drive e il salvataggio automatico non cambiano. Sostituisce «Scarica una copia».
- **Modulo Famiglia o Singolo**: «Richiedi i dati a un fratello» offre due moduli selezionabili. Il modulo Famiglia riporta prima i dati comuni (cognome della famiglia, che è quello del marito, indirizzo, casa, auto, figli), poi marito (nome, telefono, nascita) e moglie (nome, cognome, telefono, nascita). Il modulo Singolo riporta i dati della casa e quelli personali. La richiesta in forma di descrizione è stata eliminata.
- **Incolla una risposta**: legge entrambi i moduli con un'unica importazione; il cognome della moglie, se vuoto, resta vuoto; la moglie è riconosciuta anche tramite il marito già presente; i dati vuoti non cancellano quelli esistenti. Se mancano le intestazioni «Marito» e «Moglie», i due blocchi «Nome» sono assegnati in ordine e l'anteprima lo segnala.

## Novità della v0.34

1. **Salvataggio automatico**: ogni modifica è scritta subito nel file dati su Drive (con un'attesa di circa 0,3 secondi per riunire modifiche ravvicinate). Niente più revisioni: il file è unico e il pulsante «Revisiona» diventa «Salva» (Ctrl+S), che forza il salvataggio immediato.
2. **Backup**: uno ogni mese, creato al primo accesso del mese; uno a richiesta con «Crea backup ora» (menu del file e Impostazioni); uno di sicurezza prima di un'importazione che sostituisce l'elenco e prima dell'apertura di un file dal dispositivo. Se il backup di sicurezza non riesce, l'operazione è annullata.
3. **Errori di rete e conflitti**: se un salvataggio non riesce, l'indicatore mostra «Non salvato» e l'app ritenta con attesa crescente; se il file su Drive è stato modificato altrove, i salvataggi si fermano finché non si sceglie la versione da conservare.
4. **File esistenti**: i file con numerazione «Rev.» delle versioni precedenti continuano a funzionare e sono usati con il proprio nome.

## Novità della v0.33

1. **Compleanni** in una finestra ampia: tutto schermo sul telefono, circa il 75 % dello schermo sul PC, con «Chiudi» in alto e in basso.
2. Ogni riga riporta giorno e giorno della settimana, nominativo, età che si compie, giorni mancanti, qualifica (Fratello, Sorella, Figlio); per i fratelli anche telefono, frequenza e ruoli; per i figli «figlio di» i genitori.
3. Viste: Mese, Calendario (solo PC), Prossimi 30 giorni, Anno intero. Filtri: Tutti, Fratelli, Figli. Sul PC l'elenco è su due colonne.
4. **PDF dei compleanni**: periodo (mese, intervallo, anno), persone (fratelli e/o figli), ordine (per data o per cognome), età facoltativa; in fondo le persone senza data di nascita. A4 verticale, con data di emissione e numero di pagina.
5. **PDF dell'elenco della comunità** (da «Importa ed esporta»): una riga per famiglia in ordine alfabetico, coniugi riuniti; colonne facoltative (telefono, indirizzo, figli, ruoli, date di nascita); chi è salito al Padre o ha lasciato è escluso salvo scelta contraria. A4 orizzontale.
6. Le librerie PDF (jsPDF 4.2.1 e jspdf-autotable 5.0.9, con verifica d'integrità SRI) sono caricate da jsDelivr solo al primo uso. Se non sono raggiungibili, Tesseract apre la vista di stampa: scegliere «Salva come PDF» oppure la stampante.
7. I PDF contengono dati personali: nel piè di pagina è riportata l'avvertenza di riservatezza.

## Novità della v0.32

- **Sorteggio**: pannello Parametri più largo (fino a 40 rem) e di larghezza identica in Singolo e Distribuzione.
- **Distribuzione in serie**: da 2 a 10 distribuzioni consecutive, una per settimana. Ognuna evita, finché possibile, gli abbinamenti di famiglie già fatti nella serie e i referenti già scelti; per ogni distribuzione sono provate più soluzioni e conservata la migliore. Le schede della serie e la pubblicazione nel calendario funzionano come per il Singolo.
- **Descrizione degli eventi**: formato Esteso (una riga per persona) o Compatto («Gruppo 1: NOME COGNOME, Nome Cognome, …», referente in maiuscolo, una riga per gruppo). Il formato predefinito si sceglie in Impostazioni → Calendario Google e si cambia anche per il singolo evento. Entrambi i formati sono riconosciuti nella lettura delle preparazioni passate.
- **Richiesta dati**: modulo Famiglia (coppia) o Singolo, con Casa, Auto e figli con la data di nascita come dati comuni; «Incolla una risposta» li riconosce.
- **Impostazioni**: pannelli comprimibili per titolo (su telefono compressi, tranne l'account) e disposti su due colonne su PC.
- Il titolo della vista Agenda del calendario è «Agenda».

## Excel e CSV

Il formato consigliato è un file **Excel (.xlsx)**, generato dall'applicazione senza librerie esterne: foglio «Persone» con intestazione in grassetto, colonne dimensionate, riga e colonne iniziali bloccate, filtri, elenchi a discesa (sesso, frequenza, sì/no) e suggerimenti per ogni colonna; foglio «Istruzioni» con la spiegazione di ogni campo. «Scarica il modello Excel vuoto» produce lo stesso file senza dati, pronto da inviare a chi deve compilarlo. L'importazione accetta .xlsx (anche salvati da Excel o LibreOffice, con date vere) e CSV.

Colonne: `ID`, `Nome`, `Cognome`, `Sesso`, `Famiglia`, `Telefono`, `Indirizzo`, `Data di nascita`, `Frequenza`, `Ruoli`, `Casa`, `Auto`, `Escludi`, `Forza`, `Idoneo`, `Disponibile Singolo`, `Disponibile Distribuzione`, `Preparato nel ciclo`, `Nota carisma`, `Figli`, `Preparazioni precedenti`. Le intestazioni sono riconosciute anche in forma abbreviata o nel vecchio formato CSV (`coppia`, `frequenza`, `nota_carisma`, ...).

- **Famiglia**: i coniugi hanno due righe con lo stesso testo («Rossi»; con cognomi diversi «Bruno / Pellegrini»). Se lo stesso valore compare su più di due righe, sono abbinate a due a due con un avviso. Una riga con due nomi uniti da «e» («Claudio e Daniela») è ancora importata come coppia.
- **Frequenza**: Assiduo, Regolare, Saltuario, Occasionale, Salito al Padre, Ha lasciato (anche 4, 3, 2, 1, 0, −1; «Lontano» vale Occasionale).
- **Ruoli**: separati da `+` (ad esempio «Cantore + Lettore»).
- **Sì/no**: vuoto vale no, tranne le due disponibilità, dove vuoto vale sì.
- **ID**: serve a ordinare e, in sostituzione, a conservare l'identità del fratello anche se cambia l'ortografia del nome; per i nuovi fratelli resta vuoto.
- Se una colonna manca (ad esempio Idoneo), nella sostituzione i valori già presenti non vengono modificati.

## Comandi

| Tasto | Azione |
|---|---|
| F2 · F3 · F4 · F6 · F8 | Elenco · Mappa · Sorteggio · Calendario · Impostazioni |
| Ctrl+S · Ctrl+Maiusc+S | Salva · Salva con nome |
| F9 | Sorteggia |
| F7 | Sostituisci il fratello selezionato |
| Ctrl+Z · Ctrl+Y | Annulla · Ripeti (nel Sorteggio e nell'Elenco) |
| Ctrl + rotella | Zoom |

Barra di scorrimento: corpo per scorrere, estremità rosse per ingrandire o ridurre. Menu «Vista»: zoom, tema, carattere, densità, scheda laterale, barra laterale. Su telefono, scorrimento orizzontale sulla barra delle schede per cambiare scheda.

## Pubblicazione su GitHub Pages

1. Creare il repository pubblico `tesseract-gruppi` e caricare i file di questa cartella.
2. Settings → Pages → Deploy from a branch → `main` / root.
3. L'indirizzo sarà `https://NOME-UTENTE.github.io/tesseract-gruppi/`.

## Sviluppo

Il file `index.html` pubblicato è generato: il codice si modifica nei moduli di `src/` (`template.html`, `css/`, `js/`) e si ricompone con `node tools/build.js`, che concatena i moduli senza trasformarli e incorpora `modulo.html` e `Ricevitore_Tesseract.gs` (una sola copia di ciascuno). `index.html` va committato insieme ai sorgenti.

- Verifica: `node tools/build.js --check` (index.html coincide con i sorgenti).
- Interventi sul solo CSS: `node tools/confronta-stili.js --ref main` confronta l'aspetto con la versione pubblicata (deve dare 0 differenze).
- Test: `npm ci`, `npx playwright install chromium`, `bash tests/runall.sh` (avvio e sorteggi, fusione tra più utenti, compatibilità dei file vecchi).
- La GitHub Action `Test` esegue verifica e test a ogni push. Regole complete in `CLAUDE.md`.

## Privacy

Il modulo di raccolta non invia dati a nessun server: il fratello rimanda il file o il testo al responsabile, che li carica in Tesseract (dalla v0.79; il ricevitore Google precedente è in `archivio/`). I dati del modulo precompilato viaggiano nella parte finale del link, che non arriva al server del sito.

`.gitignore` esclude `dati/`, `*.tesseract`, `*.xlsx`, `*.csv`. Le chiavi API delle mappe si inseriscono in Impostazioni e restano sul dispositivo. Alla geocodifica si invia solo la stringa dell'indirizzo, mai i nomi. I dati dei fratelli nel file Drive non sono cifrati dall'app: sono protetti dall'account Google.
