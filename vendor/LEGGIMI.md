# Librerie di terzi incorporate

Copie esatte dei file pubblicati su npm, incorporate in `index.html` dalla build (`/*@file vendor/…*/` in `src/js/13-mappa-pdf.js`) perché il PDF funzioni senza rete (v0.80). Non si modificano a mano.

| File | Versione | Licenza | SRI (sha384, uguale alla copia su cdn.jsdelivr.net) |
|---|---|---|---|
| `jspdf.umd.min.js` | jsPDF 4.2.1 | MIT (`LICENSE-jspdf.txt`) | `qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3` |
| `jspdf.plugin.autotable.min.js` | jspdf-autotable 5.0.9 | MIT (`LICENSE-jspdf-autotable.txt`) | `A77YsHWitrPuAj8E0AuB033EXzymUxIajnWKPzrrzqFoYYSCEpFennDUjMG2R1L3` |

Aggiornamento: `npm pack jspdf@X jspdf-autotable@Y`, copiare i file di `dist/` e le licenze, aggiornare questa tabella e l'avviso in Informazioni.
