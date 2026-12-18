// Autonomia del motore (v0.80): PDF senza rete da file aperto dal disco, zip congelato della versione.
// Uso: node tests/autonomia.js
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { root, contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const rich = [];
  const { page, errori } = await apriApp(browser, r => { rich.push(r.request().url()); return false; });
  ok(page.url().startsWith('file://'), 'programma aperto dal disco (file://)');
  const r = await page.evaluate(async () => {
    await window.__tesseract.libPdf();
    const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.text('Prova', 10, 10);
    doc.autoTable({ head: [['Nome', 'Gruppo']], body: [['Fratello di prova', '1']] });
    const s = doc.output();
    return { pdf: s.slice(0, 5), auto: typeof doc.autoTable, n: s.length };
  });
  ok(r.pdf === '%PDF-' && r.auto === 'function' && r.n > 500, 'PDF generato senza rete con tabella ' + JSON.stringify(r));
  ok(!rich.some(u => /jspdf/i.test(u)), 'nessuna richiesta di rete per jsPDF');
  ok(await page.evaluate(() => { document.querySelector('#btn-info').click(); const t = document.querySelector('#inf-terzi'); return !!t && /jsPDF 4\.2\.1/.test(t.textContent) && /MIT/.test(t.textContent); }), 'Informazioni: avviso dei componenti di terzi');
  const contatto = page.locator('#inf-contatti a');
  ok(await contatto.isVisible() && await contatto.textContent() === 'passari.lab@gmail.com' && await contatto.getAttribute('href') === 'mailto:passari.lab@gmail.com', 'Informazioni: contatto email');
  ok(await page.evaluate(() => /Tutti i diritti riservati/.test(document.querySelector('#host').textContent) && /uso commerciale/.test(document.querySelector('#host').textContent)), 'Informazioni: avviso di licenza');
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));

  // Zip congelato: contenuto e integrità (CRC) verificati con lo zip di Python.
  const out = execFileSync(process.execPath, [path.join(root, 'tools/zip.js')], { encoding: 'utf8' });
  const ver = out.match(/Tesseract_v([\d.]+)\.zip/)[1], z = path.join(root, 'dist', `Tesseract_v${ver}.zip`);
  const el = execFileSync('python3', ['-I', '-c', 'import sys,zipfile;f=zipfile.ZipFile(sys.argv[1]);print(f.testzip());print("\\n".join(f.namelist()))', z], { encoding: 'utf8' }).trim().split('\n');
  ok(el[0] === 'None', 'zip integro');
  const att = ['LEGGIMI.txt', 'index.html', 'modulo.html', 'portale.html', 'LICENSE', 'vendor/LICENSE-jspdf.txt', 'vendor/LICENSE-jspdf-autotable.txt'].map(f => `Tesseract_v${ver}/${f}`);
  ok(JSON.stringify(el.slice(1)) === JSON.stringify(att), 'zip: file attesi ' + el.slice(1).join(','));
  const idx = execFileSync('python3', ['-I', '-c', 'import sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))', z, `Tesseract_v${ver}/index.html`], { maxBuffer: 64e6 });
  ok(idx.equals(fs.readFileSync(path.join(root, 'index.html'))), 'zip: index.html identico');
});
