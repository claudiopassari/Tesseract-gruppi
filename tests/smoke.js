// Test di regressione di base: index.html si apre senza errori, il motore dei sorteggi supera
// il controllo di integrità sui dati dimostrativi, le copie incorporate coincidono con i file.
// Uso: node tests/smoke.js   (stampa "pass N fail M", codice di uscita 1 se M > 0)
'use strict';
const fs = require('fs'), path = require('path');
const { root, contatore, apri, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  // ---- index.html ----
  const { page, errori } = await apriApp(browser);
  ok(await page.evaluate(() => window.__tesseract.caricaDemo(true)) === true, 'caricaDemo');
  ok(await page.evaluate(() => window.__tesseract.S.persone.length) > 10, 'persone dimostrative presenti');

  for (const m of ['sab', 'mar']) {
    const r = await page.evaluate(m => { const v = window.__tesseract.verifica(m, 40); return { omessi: v.omessi, dup: v.dup, gruppi: v.gruppi }; }, m);
    ok(r.gruppi > 0, `${m}: gruppi generati`);
    ok(r.omessi === 0 && r.dup === 0, `${m}: integrità (omessi ${r.omessi}, duplicati ${r.dup})`);
  }

  const num = await page.evaluate(() => { const n = window.__tesseract.normNum; return [n('333 1234567'), n('+39 333 1234567'), n('0044 20 7946 0958'), n(''), n('12')]; });
  ok(JSON.stringify(num) === JSON.stringify(['393331234567', '393331234567', '442079460958', '', null]), 'normNum ' + JSON.stringify(num));

  for (const v of ['sorteggio', 'fratelli']) {
    await page.evaluate(v => window.__tesseract.mostra(v), v);
    ok(true, 'vista ' + v);
  }

  const incorporato = await page.evaluate(() => window.__tesseract.MODULO_HTML());
  ok(incorporato === fs.readFileSync(path.join(root, 'modulo.html'), 'utf8'), 'MODULO_HTML coincide con modulo.html');
  ok(errori.length === 0, 'index.html senza errori: ' + errori.join(' | '));

  // ---- modulo.html ----
  const mod = await apri(browser, 'modulo.html');
  await mod.page.waitForLoadState('load');
  ok(await mod.page.evaluate(() => document.querySelectorAll('input,select,textarea').length) > 5, 'modulo.html: campi presenti');
  ok(mod.errori.length === 0, 'modulo.html senza errori: ' + mod.errori.join(' | '));
});
