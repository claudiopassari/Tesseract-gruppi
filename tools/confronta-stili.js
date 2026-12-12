#!/usr/bin/env node
// Confronta gli stili calcolati di due versioni di index.html, per verificare che un intervento
// sul CSS (riordino, accorpamento) non cambi l'aspetto.
//   node tools/confronta-stili.js A.html B.html
//   node tools/confronta-stili.js --ref main        (index.html di un riferimento git contro quello attuale)
//   aggiungere --rapido per un sottoinsieme (3 larghezze, 3 temi)
// Per ogni combinazione di larghezza, tema, texture e scheda, e per le principali finestre di dialogo,
// confronta getComputedStyle di ogni elemento e dei suoi ::before/::after. Dati dimostrativi con
// casualità e data fissate; nessuna rete; il puntatore non entra mai nella pagina.
// Non copre gli stati :hover/:focus né durate e ritardi di transizioni e animazioni.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');

const arg = process.argv.slice(2), rapido = arg.includes('--rapido');
let [a, b] = arg.filter(x => x !== '--rapido');
if (a === '--ref') {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tesseract-')), 'rif.html');
  fs.writeFileSync(tmp, execFileSync('git', ['show', `${b}:index.html`], { cwd: root, maxBuffer: 1 << 26 }));
  a = tmp; b = path.join(root, 'index.html');
}
if (!a || !b) { console.error('Uso: node tools/confronta-stili.js A.html B.html | --ref RIF  [--rapido]'); process.exit(2); }

const LARGHEZZE = rapido ? [[390, 844], [1280, 800], [1700, 950]] : [[390, 844], [900, 800], [1280, 800], [1700, 950], [2300, 1200]];
const TEMI_TUTTI = [['chiaro', 'verde'], ['scuro', 'verde'], ['pergamena', 'verde'], ['pergamena', 'rossa'], ['pergamena', 'blu'], ['scriptorium', 'verde']];
const TEMI = rapido ? [TEMI_TUTTI[0], TEMI_TUTTI[1], TEMI_TUTTI[5]] : TEMI_TUTTI;
const SCHEDE = ['fratelli', 'mappa', 'sorteggio', 'calendario', 'abbinamenti', 'impostazioni'];
// Finestre di dialogo aperte sopra la scheda Elenco (nome della funzione in window.__tesseract).
const FINESTRE = ['apriRaccoltaDati', 'apriRegistro', 'apriCiclo', 'dlgPersona'];
const PARALLELE = 2;

async function prepara(browser, file, w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.route(/^https?:/, r => r.abort());
  await page.clock.setFixedTime(new Date('2026-06-15T10:00:00'));
  await page.addInitScript(() => { let s = 12345; Math.random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); localStorage.clear(); });
  await page.goto('file://' + path.resolve(file));
  await page.waitForFunction(() => window.__tesseract && document.querySelector('#ma-n'));
  await page.evaluate(() => document.querySelector('#ma-n').click());
  await page.evaluate(() => window.__tesseract.caricaDemo(true));
  // Transizioni e animazioni istantanee (in entrambe le versioni): solo durate e ritardi sono forzati.
  await page.addStyleTag({ content: '*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important}' });
  return page;
}

// Impronta per elemento, indipendente dall'ordine delle proprietà. Le custom property (--x) sono escluse:
// i loro effetti compaiono nelle proprietà che le usano, e le texture (SVG di centinaia di KB) le renderebbero lentissime.
const raccogli = () => {
  const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return x >>> 0; };
  const imp = (e, ps) => { const cs = getComputedStyle(e, ps); if (ps && (cs.content === 'none' || cs.content === 'normal')) return 0; let s = 0, x = 0; for (let k = 0; k < cs.length; k++) { const p = cs[k]; if (p.startsWith('--')) continue; let val = cs.getPropertyValue(p); if (val.length > 2000) val = val.length + val.slice(0, 500) + val.slice(-500); const v = h(p + ':' + val); s = (s + v) >>> 0; x ^= v; } return s + ':' + x; };
  const els = [document.documentElement, document.body, ...document.body.querySelectorAll('*')], out = []; // <head> escluso: non è reso
  for (const e of els) out.push(imp(e, null) + '|' + imp(e, '::before') + '|' + imp(e, '::after'));
  window.__els = els;
  return out;
};
const dettaglio = i => {
  const e = window.__els[i], r = {};
  for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(e, ps); for (let k = 0; k < cs.length; k++) if (!cs[k].startsWith('--')) r[(ps || '') + cs[k]] = cs.getPropertyValue(cs[k]); }
  return { nome: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : ''), stili: r };
};
const attendi = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60))));

// Raccoglie finché due letture consecutive coincidono (rendering asincrono, es. mappa senza rete).
async function stabile(page) {
  let prima = null;
  for (let k = 0; k < 20; k++) {
    await page.evaluate(attendi);
    const ora = await page.evaluate(raccogli);
    if (prima && prima.length === ora.length && prima.every((v, i) => v === ora[i])) return ora;
    prima = ora;
    await page.waitForTimeout(120);
  }
  throw new Error('la pagina non si stabilizza');
}

let stati = 0, diff = 0;
async function confronta(pa, pb, nome) {
  const uguali = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
  // Lettura singola dopo il rendering; solo se differiscono si attende che ciascuna pagina si stabilizzi.
  await Promise.all([pa.evaluate(attendi), pb.evaluate(attendi)]);
  let [ra, rb] = await Promise.all([pa.evaluate(raccogli), pb.evaluate(raccogli)]);
  if (!uguali(ra, rb)) [ra, rb] = await Promise.all([stabile(pa), stabile(pb)]);
  if (++stati % 50 === 0) console.error(`... ${stati} stati`);
  if (ra.length !== rb.length) { diff++; console.log(`DIVERSO ${nome}: numero di elementi ${ra.length} / ${rb.length}`); return; }
  for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) {
    diff++;
    const [da, db] = await Promise.all([pa.evaluate(dettaglio, i), pb.evaluate(dettaglio, i)]);
    const props = [...new Set([...Object.keys(da.stili), ...Object.keys(db.stili)])].filter(k => da.stili[k] !== db.stili[k]).slice(0, 4);
    console.log(`DIVERSO ${nome}: ${da.nome} ` + props.map(k => `${k}: ${String(da.stili[k]).slice(0, 60)} -> ${String(db.stili[k]).slice(0, 60)}`).join('; '));
    if (diff > 40) throw new Error('troppe differenze');
  }
}

async function larghezza(browser, w, h) {
  const [pa, pb] = await Promise.all([prepara(browser, a, w, h), prepara(browser, b, w, h)]);
  const entrambe = (f, x) => Promise.all([pa.evaluate(f, x), pb.evaluate(f, x)]);
  const imposta = ({ tema, pv, tex, scheda }) => { const r = document.documentElement; r.dataset.tema = tema; r.dataset.pv = pv; r.dataset.tex = tex; window.__tesseract.mostra(scheda); };
  for (const [tema, pv] of TEMI) for (const tex of ['0', '1']) {
    for (const scheda of SCHEDE) {
      await entrambe(imposta, { tema, pv, tex, scheda });
      await confronta(pa, pb, `${w}px ${tema}/${pv} tex=${tex} ${scheda}`);
    }
    await entrambe(imposta, { tema, pv, tex, scheda: 'fratelli' });
    for (const f of FINESTRE) {
      await entrambe(f => { window.__tesseract[f]({}); }, f);
      await confronta(pa, pb, `${w}px ${tema}/${pv} tex=${tex} finestra ${f}`);
      await entrambe(() => { document.querySelector('#host').innerHTML = ''; });
    }
  }
  await pa.close(); await pb.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    const coda = [...LARGHEZZE];
    await Promise.all(Array.from({ length: PARALLELE }, async () => { while (coda.length) { const [w, h] = coda.shift(); await larghezza(browser, w, h); } }));
  } finally { await browser.close(); }
  console.log(`${stati} stati confrontati, ${diff} differenze`);
  process.exit(diff ? 1 : 0);
})().catch(e => { console.log('ERRORE ' + (e && e.message || e)); process.exit(1); });
