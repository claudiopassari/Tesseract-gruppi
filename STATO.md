# Stato per le nuove sessioni (leggere questo, non l'intero TODO.md)

Aggiornato: 14/12/2026, sessione 8. Ultima versione: v0.78.1 (lotto 22: bozze dei sorteggi; marito prima della moglie e portale aggiornato a ogni modifica). Lotto 21 fatto (aggancio sicuro, bozza del file, backup a rotazione). Lotto 20 fatto: moduli JS formattati (`node tools/formatta.js` dopo ogni modifica; la CI lo verifica).

**Avvio di una sessione**: `CLAUDE.md` (regole) si carica da solo; leggere questo file. Descrizione dei moduli e dei test: `docs/STRUTTURA.md`, solo se serve. NON leggere `TODO.md` per intero (circa 150 KB): cercare con `grep -n "^## Specifica: <argomento>" TODO.md` e leggere solo quella sezione. Non leggere `README.md` (110 KB), tranne la sezione della versione.

**Prossimo comando**: tabella «Lotti» in `TODO.md`: lotto 23 (v0.76 raccolta dati ridotta, v0.76.1 case e colori predefiniti, v0.79 jsPDF incorporato e zip, avviso di licenza). Prima le prove a mano dei lotti 21 e 22 con l'account di prova: lotto 21 (file rinominato, cestino e «Risolvi…», CSV come bozza e «Sostituisci», backup in `Tesseract/Backup`); lotto 22 (salvare un sorteggio in bozza, spegnere, riaprire da un altro dispositivo, pubblicarlo dall'elenco; coppia con la moglie inserita prima; portale dopo una modifica a un fratello). Serve il «procedi» dell'utente. Test del salvataggio con Drive simulato: `tests/lib-drive.js`.

**Decisioni che non cambiano**: tre livelli (motore, pubblicazione, portale); nessuna apertura pubblica (app Google in prova, utenti aggiunti dall'autore); licenza «Tutti i diritti riservati» (`LICENSE`); nessun dato reale nel repository; chiave API del portale mai nel codice; lessico «fratello», incontri Eucaristia e Parola. Versioni: numerazione sempre crescente (una versione pianificata con un numero già superato si rinumera, come v0.72.5 → v0.78.1). Serie: resta in `S.serie`, unificazione con le bozze da valutare nell'audit (lotto 26).

**Processo**: un lotto per comando; prima la build e la suite completa (`bash tests/runall.sh > LOG; echo FINE >> LOG`, attendere «FINE»), poi versione, README, `TODO.md`, commit, push; alla fine di ogni lotto controllare la CI con `gh run list --repo claudiopassari/Tesseract-gruppi`. Push: filtrare l'output con `grep -v -i "moved\|github.com/claudiopassari\|^remote: *$"`. Autore dei commit: `Claude <noreply@anthropic.com>`.

**Utente**: pochi token; risposte essenziali; italiano, tono diretto, niente emoji, sintesi in corsivo in apertura delle risposte aperte.
