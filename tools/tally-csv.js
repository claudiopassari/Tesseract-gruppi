// Convertitore provvisorio per la prima importazione: esportazione CSV delle risposte di Tally
// (modulo «Anagrafica della comunità») → CSV di importazione di Tesseract (una riga per persona).
// Va sostituito da un'importazione vera (vedi «Rimandato» in TODO.md). Il file prodotto contiene dati reali:
// non salvarlo nel repository.
// Uso: node tools/tally-csv.js risposte-tally.csv tesseract.csv
'use strict';
const fs = require('fs');

// CSV con separatore rilevato dalla prima riga (Tally usa la virgola).
function leggiCSV(t) {
  t = t.replace(/^﻿/, '');
  const prima = t.split(/\r?\n/)[0] || '', sep = [',', ';', '\t'].map(c => [c, prima.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const R = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; R.push(r); r = []; }
    else c += ch;
  }
  if (c !== '' || r.length) { r.push(c); R.push(r); }
  return R.filter(x => x.some(v => v.trim()));
}

function converti(testo) {
  const [H, ...righe] = leggiCSV(testo);
  if (!H) throw new Error('File vuoto.');
  const norm = s => String(s || '').trim().toLowerCase();
  const Hn = H.map(norm);
  // Le domande si ripetono (indirizzo del singolo e della famiglia): n = occorrenza (0 = prima).
  const col = (r, lab, n = 0) => { let k = -1; for (let i = 0; i <= n; i++) { k = Hn.indexOf(norm(lab), k + 1); if (k < 0) return ''; } return String(r[k] || '').trim(); };
  if (Hn.indexOf(norm('Nome del marito')) < 0 && Hn.indexOf(norm('Nome')) < 0) throw new Error('Intestazione non riconosciuta: non sembra l\'esportazione del modulo Tally.');
  const dt = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); return m ? `${m[3]}/${m[2]}/${m[1]}` : s; };
  const sn = s => /^s[iì]/i.test(s) ? 'sì' : '';
  const ind = (v, n, cap, com) => [[v, n].filter(Boolean).join(' '), [cap, com].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const figli = r => { const o = []; for (let i = 1; i <= 15; i++) { const n = col(r, `Nome del figlio ${i}`); if (!n) continue; const d = dt(col(r, `Data di nascita del figlio ${i}`)); o.push(d ? `${n} (${d})` : n); } return o.join(', '); };
  const EM = 'Email Gmail per il calendario condiviso (facoltativa)';
  // v0.72.2: «Laura Maria» → nome «Laura», altri nomi «Maria» (salvati in Tesseract, mai mostrati); le parentesi valgono come altri nomi.
  const sep = n => { const al = []; const b = String(n || '').replace(/\(([^)]*)\)/g, (_, a) => { if (a.trim()) al.push(a.trim()); return ' '; }).replace(/\s+/g, ' ').trim(); const w = b.split(' ').filter(Boolean); return [w[0] || '', [...w.slice(1), ...al].join(' ')]; };
  const out = [['Nome', 'Altri nomi', 'Cognome', 'Sesso', 'Famiglia', 'Telefono', 'Email', 'Indirizzo', 'Data di nascita', 'Casa', 'Auto', 'Figli']];
  let nf = 0;
  righe.forEach((r, i) => {
    const fam = /famiglia/i.test(col(r, 'Come ti iscrivi?')) || !!col(r, 'Nome del marito');
    if (fam) {
      // Per le famiglie valgono le domande «della famiglia» (le domande del singolo possono avere valori residui).
      const cg = col(r, 'Cognome della famiglia (cognome del marito)'), I = ind(col(r, 'Via o piazza', 1), col(r, 'Numero civico', 1), col(r, 'CAP', 1), col(r, 'Comune', 1));
      const ca = sn(col(r, 'La famiglia mette a disposizione la casa per i gruppi?')), au = sn(col(r, "La famiglia ha un'automobile a disposizione?")), fi = figli(r), k = `${cg || 'Famiglia'} ${++nf}`;
      out.push([...sep(col(r, 'Nome del marito')), cg, 'M', k, col(r, 'Telefono del marito'), col(r, EM.replace('Gmail', 'Gmail del marito')), I, dt(col(r, 'Data di nascita del marito')), ca, au, fi]);
      out.push([...sep(col(r, 'Nome della moglie')), col(r, 'Cognome della moglie') || cg, 'F', k, col(r, 'Telefono della moglie'), col(r, EM.replace('Gmail', 'Gmail della moglie')), I, dt(col(r, 'Data di nascita della moglie')), ca, au, fi]);
    } else {
      out.push([...sep(col(r, 'Nome')), col(r, 'Cognome'), /^(d|f)/i.test(col(r, 'Sesso')) ? 'F' : 'M', '', col(r, 'Telefono'), col(r, EM),
        ind(col(r, 'Via o piazza'), col(r, 'Numero civico'), col(r, 'CAP'), col(r, 'Comune')), dt(col(r, 'Data di nascita')),
        sn(col(r, 'Metti a disposizione la tua casa per i gruppi?')), sn(col(r, "Hai un'automobile a disposizione?")), figli(r)]);
    }
  });
  const cel = v => /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  return { csv: '﻿' + out.map(r => r.map(cel).join(';')).join('\r\n'), risposte: righe.length, persone: out.length - 1 };
}

if (require.main === module) {
  const [da, a] = process.argv.slice(2);
  if (!da || !a) { console.error('Uso: node tools/tally-csv.js risposte-tally.csv tesseract.csv'); process.exit(2); }
  const r = converti(fs.readFileSync(da, 'utf8'));
  fs.writeFileSync(a, r.csv);
  console.log(`${r.risposte} risposte → ${r.persone} persone: ${a}`);
}
module.exports = { converti, leggiCSV };
