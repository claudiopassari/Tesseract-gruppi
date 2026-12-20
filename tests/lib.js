// Strumenti comuni ai test: apertura di una pagina senza rete, conteggio dei risultati.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');

function contatore() {
  const c = { pass: 0, fail: 0 };
  c.ok = (cond, msg) => { if (cond) c.pass++; else { c.fail++; console.log('FAIL ' + msg); } };
  c.fine = () => { console.log(`pass ${c.pass} fail ${c.fail}`); process.exit(c.fail ? 1 : 0); };
  return c;
}

// Apre un file del repository; ogni richiesta esterna è bloccata, salvo quelle gestite da `rete`.
async function apri(browser, file, rete) {
  const page = await browser.newPage();
  const errori = [];
  page.on('pageerror', e => errori.push(String(e)));
  await page.route(/^https?:/, r => (rete && rete(r)) || r.abort());
  await page.goto('file://' + path.join(root, file));
  return { page, errori };
}

// Apre index.html, chiude la schermata iniziale e restituisce la pagina pronta.
async function apriApp(browser, rete) {
  const a = await apri(browser, 'index.html', rete);
  await a.page.waitForFunction(() => window.__tesseract && document.querySelector('#ma-n'));
  await a.page.click('#ma-n');
  return a;
}

async function esegui(c, corpo) {
  const browser = await chromium.launch();
  try { await corpo(browser); }
  catch (e) { c.fail++; console.log('FAIL eccezione: ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  c.fine();
}

// v0.69: i test scritti per l'Elenco aprono l'Elenco (all'avvio si apre la Dashboard) e coprono con un evento le date d'incontro
// senza programmazione dei prossimi giorni, così le voci «Da fare» della Dashboard non si mescolano a quelle in prova.
async function versoElenco(page) {
  await page.evaluate(() => { const T = window.__tesseract;
    for (let i = 0; i < 8; i++) { const sc = T.dsScoperte(); if (!sc.length) break; sc.forEach((x, j) => T.S.eventi.push({ id: 'test-cop-' + i + '-' + j, tipo: x.m === 'sab' ? 'sabato' : 'martedi', titolo: 'Copertura di prova', inizio: x.k + 'T21:00:00', fine: x.k + 'T22:00:00' })); }
    T.mostra('fratelli'); });
}

// v0.98: i test scritti per il ciclo di preparazione scelgono la modalità «Ciclo» (la predefinita è «Automatico»).
async function modoCiclo(page) {
  await page.evaluate(() => document.querySelector('#s-ciclo [data-v="ciclo"]').click());
}

module.exports = { root, contatore, apri, apriApp, esegui, versoElenco, modoCiclo };
