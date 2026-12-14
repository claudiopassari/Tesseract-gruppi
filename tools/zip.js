#!/usr/bin/env node
// Zip congelato di una versione (v0.80): dist/Tesseract_vX.Y.zip con il programma completo,
// da conservare nel Drive dell'autore e da dare in copia al responsabile della comunità.
//   node tools/zip.js            crea lo zip della versione indicata in SW_VER
// Nessuna dipendenza: formato zip senza compressione (metodo «store»), leggibile da ogni sistema.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');

const crcT = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = b => {
  let c = 0xffffffff;
  for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function zip(voci, data) {
  const dt = ((data.getFullYear() - 1980) << 9) | ((data.getMonth() + 1) << 5) | data.getDate();
  const ora = (data.getHours() << 11) | (data.getMinutes() << 5) | (data.getSeconds() >> 1);
  const loc = [], cen = [];
  let off = 0;
  for (const { nome, dati } of voci) {
    const n = Buffer.from(nome, 'utf8'), crc = crc32(dati);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6);
    h.writeUInt16LE(0, 8); h.writeUInt16LE(ora, 10); h.writeUInt16LE(dt, 12);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(dati.length, 18); h.writeUInt32LE(dati.length, 22);
    h.writeUInt16LE(n.length, 26); h.writeUInt16LE(0, 28);
    loc.push(h, n, dati);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6);
    c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10); c.writeUInt16LE(ora, 12); c.writeUInt16LE(dt, 14);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(dati.length, 20); c.writeUInt32LE(dati.length, 24);
    c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    cen.push(c, n);
    off += 30 + n.length + dati.length;
  }
  const cb = Buffer.concat(cen), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(voci.length, 8); e.writeUInt16LE(voci.length, 10);
  e.writeUInt32LE(cb.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...loc, cb, e]);
}

execFileSync(process.execPath, [path.join(root, 'tools/build.js'), '--check'], { stdio: 'inherit' });
const st = fs.readFileSync(path.join(root, 'src/js/03-stato.js'), 'utf8');
const ver = st.match(/SW_VER = '([\d.]+)'/)[1], data = st.match(/SW_DATA = '([\d/]+)'/)[1];
const cart = `Tesseract_v${ver}/`;
const file = ['index.html', 'modulo.html', 'portale.html', 'LICENSE', 'vendor/LICENSE-jspdf.txt',
  'vendor/LICENSE-jspdf-autotable.txt'];
const voci = file.map(f => ({ nome: cart + f, dati: fs.readFileSync(path.join(root, f)) }));
const leggimi = fs.readFileSync(path.join(root, 'tools/LEGGIMI-zip.txt'), 'utf8')
  .replace('{VER}', 'v' + ver).replace('{DATA}', data).replace(/\n/g, '\r\n');
voci.unshift({ nome: cart + 'LEGGIMI.txt', dati: Buffer.from(leggimi, 'utf8') });
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', `Tesseract_v${ver}.zip`);
fs.writeFileSync(out, zip(voci, new Date()));
console.log(`Scritto: ${path.relative(root, out)} (${voci.length} file)`);
