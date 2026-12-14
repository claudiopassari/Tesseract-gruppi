# Stato per le nuove sessioni (leggere questo, non l'intero TODO.md)

Aggiornato: 14/12/2026, fine sessione 6. Ultima versione: v0.72.7 (registro diagnostico), CI verde alla v0.72.4.

**Avvio di una sessione**: `CLAUDE.md` (regole) si carica da solo; leggere questo file. Descrizione dei moduli e dei test: `docs/STRUTTURA.md`, solo se serve. NON leggere `TODO.md` per intero (circa 150 KB): cercare con `grep -n "^## Specifica: <argomento>" TODO.md` e leggere solo quella sezione. Non leggere `README.md` (107 KB), tranne la sezione della versione.

**Prossimo comando**: tabella «Lotti» in `TODO.md`: lotto 20 (formattazione del codice: righe corte, nessun cambiamento di comportamento; breve e quasi tutto automatico), poi lotto 21 (v0.74, v0.74.1, v0.74.2: salvataggio sicuro, bozza, backup a rotazione). Specifica: «Specifica: revisione del salvataggio (v0.74)», con rapporto di verifica, nuovo progetto (bozza e backup), colori dell'indicatore (verde salvato, giallo in corso, blu bozza, rosso problema), nome del file = nome della comunità. Serve il «procedi» dell'utente.

**Decisioni che non cambiano**: tre livelli (motore, pubblicazione, portale); nessuna apertura pubblica (app Google in prova, utenti aggiunti dall'autore); licenza «Tutti i diritti riservati» (`LICENSE`); nessun dato reale nel repository; chiave API del portale mai nel codice; lessico «fratello», incontri Eucaristia e Parola.

**Processo**: un lotto per comando; prima la build e la suite completa (`bash tests/runall.sh > LOG; echo FINE >> LOG`, attendere «FINE»), poi versione, README, `TODO.md`, commit, push; alla fine di ogni lotto controllare la CI con `gh run list --repo claudiopassari/Tesseract-gruppi`. Push: filtrare l'output con `grep -v -i "moved\|github.com/claudiopassari\|^remote: *$"`.

**Utente**: pochi token; risposte essenziali; italiano, tono diretto, niente emoji, sintesi in corsivo in apertura delle risposte aperte.
