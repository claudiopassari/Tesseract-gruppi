#!/usr/bin/env node
// Costruisce index.html (pubblicato da GitHub Pages dalla radice del repository) dai moduli in src/.
//   node tools/build.js           scrive index.html
//   node tools/build.js --check   verifica che index.html sia aggiornato (usato dalla CI)
//
// Nessuna trasformazione del codice:
//   - i segnaposto @css, @css-v21 e @js di src/template.html sono sostituiti dalla concatenazione
//     dei file di src/css, src/css-v21 e src/js in ordine alfabetico (prefisso numerico);
//   - il segnaposto @file NOME nei moduli JS è sostituito dal contenuto del file NOME (radice del
//     repository) come stringa JavaScript: modulo.html e Ricevitore_Tesseract.gs hanno una sola copia.
// Tutti i moduli JS condividono la funzione esterna definita in src/template.html.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
const target = path.join(root, 'index.html');

function read(p) {
  const t = fs.readFileSync(p, 'utf8');
  if (!t.endsWith('\n')) throw new Error(`${path.relative(root, p)}: il file deve terminare con un a capo`);
  return t;
}

function concat(dir, ext) {
  const d = path.join(src, dir);
  return fs.readdirSync(d).filter(f => f.endsWith(ext)).sort().map(f => read(path.join(d, f))).join('');
}

/* Stringa JS sicura dentro <script>: JSON con "</" scritto "<\/". */
const jsString = s => JSON.stringify(s).replace(/<\//g, '<\\/');

function build() {
  const js = concat('js', '.js').replace(/\/\*@file ([\w.\-]+)\*\//g, (_, f) => jsString(fs.readFileSync(path.join(root, f), 'utf8')));
  const parts = { '/*@css*/\n': concat('css', '.css'), '/*@css-v21*/\n': concat('css-v21', '.css'), '/*@js*/\n': js };
  let out = read(path.join(src, 'template.html'));
  for (const [mark, body] of Object.entries(parts)) {
    if (out.split(mark).length !== 2) throw new Error(`segnaposto ${mark.trim()} assente o ripetuto in template.html`);
    out = out.replace(mark, () => body);
  }
  if (/\/\*@[\w-]/.test(out)) throw new Error('segnaposto non risolto: ' + out.match(/\/\*@[^*]*\*\//)[0]);
  return out;
}

const html = build();
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== html) {
    console.error('index.html non coincide con src/. Esegui: node tools/build.js');
    process.exit(1);
  }
  console.log('Build aggiornata.');
} else {
  fs.writeFileSync(target, html);
  console.log(`Scritto: index.html (${html.length} caratteri)`);
}
