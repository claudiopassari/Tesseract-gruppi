# Stato per le nuove sessioni (leggere questo, non l'intero TODO.md)

Aggiornato: 14/12/2026, sessione 7. Ultima versione: v0.74.2 (lotto 21: aggancio sicuro, bozza, backup a rotazione). Lotto 20 fatto: moduli JS formattati (`node tools/formatta.js` dopo ogni modifica; la CI lo verifica).

**Avvio di una sessione**: `CLAUDE.md` (regole) si carica da solo; leggere questo file. Descrizione dei moduli e dei test: `docs/STRUTTURA.md`, solo se serve. NON leggere `TODO.md` per intero (circa 150 KB): cercare con `grep -n "^## Specifica: <argomento>" TODO.md` e leggere solo quella sezione. Non leggere `README.md` (107 KB), tranne la sezione della versione.

**Prossimo comando**: tabella «Lotti» in `TODO.md`: lotto 22 (v0.78 bozze dei sorteggi, v0.72.5 marito prima della moglie). Prima la prova a mano del lotto 21 con l'account di prova (file rinominato, cestino e «Risolvi…», importazione CSV come bozza e «Sostituisci», backup in `Tesseract/Backup`). Serve il «procedi» dell'utente. Test del salvataggio con Drive simulato: `tests/lib-drive.js`.

**Decisioni che non cambiano**: tre livelli (motore, pubblicazione, portale); nessuna apertura pubblica (app Google in prova, utenti aggiunti dall'autore); licenza «Tutti i diritti riservati» (`LICENSE`); nessun dato reale nel repository; chiave API del portale mai nel codice; lessico «fratello», incontri Eucaristia e Parola.

**Processo**: un lotto per comando; prima la build e la suite completa (`bash tests/runall.sh > LOG; echo FINE >> LOG`, attendere «FINE»), poi versione, README, `TODO.md`, commit, push; alla fine di ogni lotto controllare la CI con `gh run list --repo claudiopassari/Tesseract-gruppi`. Push: filtrare l'output con `grep -v -i "moved\|github.com/claudiopassari\|^remote: *$"`.

**Utente**: pochi token; risposte essenziali; italiano, tono diretto, niente emoji, sintesi in corsivo in apertura delle risposte aperte.
