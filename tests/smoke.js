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

  // ---- prova rapida: ?demo nell'indirizzo e pulsante della schermata iniziale ----
  for (const q of ['?demo', '#demo']) {
    const d = await apri(browser, 'index.html' + q);
    await d.page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
    const r = await d.page.evaluate(() => ({ n: window.__tesseract.S.persone.length, modale: !!document.querySelector('#ma-n'), demo: window.__tesseract.AVV.has('demo') }));
    ok(r.n >= 20 && !r.modale && r.demo, `${q}: dati dimostrativi senza schermata iniziale ` + JSON.stringify(r));
    ok(d.errori.length === 0, `${q}: senza errori ` + d.errori.join(' | '));
    await d.page.close();
  }
  {
    const d = await apri(browser, 'index.html?demo=60');
    await d.page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
    const r = await d.page.evaluate(() => { const T = window.__tesseract, P = T.S.persone, cp = T.completezza(P, T.complOpz());
      return { n: P.length, coppie: P.filter(p => p.coppiaId != null).length / 2, schede: cp.schede.length, cogn: cp.schede.map(s => s.ps[0].cognome).sort().join(','),
        ver: ['sab', 'mar'].map(m => { const v = T.verifica(m, 30); return v.omessi + v.dup; }) }; });
    ok(r.n === 60 && r.coppie >= 15, '?demo=60: 60 persone, con coppie ' + JSON.stringify([r.n, r.coppie]));
    ok(r.schede === 11 && /Morelli/.test(r.cogn) && /Orlando/.test(r.cogn) && /Vitale/.test(r.cogn), '?demo=60: difetti voluti dei primi 20 più 3 nuovi: ' + r.cogn);
    ok(r.ver.every(x => x === 0), '?demo=60: integrità dei sorteggi');
    ok(d.errori.length === 0, '?demo=60: senza errori ' + d.errori.join(' | '));
    await d.page.close();
  }
  {
    const d = await apri(browser, 'index.html');
    await d.page.waitForFunction(() => document.querySelector('#ma-d'));
    await d.page.click('#ma-d'); await d.page.waitForTimeout(200);
    const r = await d.page.evaluate(() => ({ n: window.__tesseract.S.persone.length, modale: !!document.querySelector('#ma-n') }));
    ok(r.n >= 20 && !r.modale, 'pulsante «Prova con dati dimostrativi» ' + JSON.stringify(r));
    await d.page.close();
  }

  // ---- modulo.html ----
  const mod = await apri(browser, 'modulo.html');
  await mod.page.waitForLoadState('load');
  ok(await mod.page.evaluate(() => document.querySelectorAll('input,select,textarea').length) > 5, 'modulo.html: campi presenti');
  ok(mod.errori.length === 0, 'modulo.html senza errori: ' + mod.errori.join(' | '));
});
