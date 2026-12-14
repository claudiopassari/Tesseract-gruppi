#!/usr/bin/env node
// Formatta i moduli src/js/*.js con Prettier (configurazione in .prettierrc.json):
// righe di circa 100 caratteri, una istruzione per riga. Solo strumento di sviluppo:
// non entra nella build né nel programma, e non cambia il comportamento del codice.
//   node tools/formatta.js           riscrive i moduli
//   node tools/formatta.js --check   elenca i moduli non formattati (esce con errore)
//
// I segnaposto /*@file NOME*/ (src/js/07-condividi-modulo.js) non sono espressioni valide
// prima della build: si sostituiscono con una stringa durante la formattazione e poi si ripristinano.
'use strict';
const fs = require('fs');
const path = require('path');
const prettier = require('prettier');

const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'src', 'js');
const SEGNO = '@@segnaposto-file@@';

const nascondi = t => t.replace(/\/\*@file ([\w.\-\/]+)\*\//g, (_, f) => `'${SEGNO}${f}'`);
const ripristina = t =>
  t.replace(new RegExp(`(['"])${SEGNO}([\\w.\\-\\/]+)\\1`, 'g'), (_, q, f) => `/*@file ${f}*/`);

async function main() {
  const check = process.argv.includes('--check');
  const opzioni = await prettier.resolveConfig(path.join(dir, 'x.js'));
  const file = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
  const diversi = [];
  for (const f of file) {
    const p = path.join(dir, f);
    const prima = fs.readFileSync(p, 'utf8');
    const dopo = ripristina(await prettier.format(nascondi(prima), { ...opzioni, filepath: p }));
    if (dopo === prima) continue;
    diversi.push(f);
    if (!check) fs.writeFileSync(p, dopo);
  }
  if (check && diversi.length) {
    console.error('Moduli da formattare (node tools/formatta.js): ' + diversi.join(', '));
    process.exit(1);
  }
  console.log(check ? 'Moduli formattati.' : `Formattati: ${diversi.length} moduli.`);
}

main().catch(e => {
  console.error(e.message);
  process.exit(1);
});
