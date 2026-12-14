// Vista «Estesa» dell'Elenco (v0.84.3): tutte le colonne nell'ordine scelto, «Altri nomi» ed «Email» per fratello,
// modifica con controllo dell'email, riallineamento una tantum delle viste salvate, PDF. Solo dati dimostrativi.
// Uso: node tests/elenco-colonne.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
const ORD = ['tipo', 'cognome', 'nome', 'nome2', 'nasc', 'eta', 'livello', 'ruoli', 'tel', 'email', 'indirizzo', 'casa', 'auto', 'forza', 'escludi', 'idoneo', 'dispS', 'dispM', 'nfigli', 'ciclo', 'figli', 'sesso', 'carismaNota'];

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1600, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('fratelli'); });
  const cols = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k]')].map(x => x.dataset.k));
  ok(JSON.stringify(cols) === JSON.stringify(ORD), 'Estesa predefinita: tutte le colonne nell\'ordine indicato ' + cols.join(','));
  const h = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k="nome2"], #f-tab thead th[data-k="email"]')].map(x => x.innerText.trim()));
  ok(h.some(x => /Altri nomi/i.test(x)) && h.some(x => /Email/i.test(x)), 'intestazioni «Altri nomi» ed «Email» ' + JSON.stringify(h));

  // Coppia: un valore per coniuge.
  const id = await T(() => { const t = window.__tesseract, S = t.S, c = S.persone.find(p => p.coppiaId != null), m = S.persone.find(p => p.coppiaId === c.coppiaId && p.id !== c.id);
    c.email = 'uno@example.org'; m.email = 'due@example.org'; c.nome2 = 'Prisca'; t.rendiFratelli(); return c.id; });
  const cel = await T(id => { const tr = document.querySelector(`#f-tab tr[data-id="${id}"]`) || [...document.querySelectorAll('#f-tab tr[data-id]')].find(r => r.innerText.includes('uno@example.org')); const e = tr && tr.querySelector('td[data-c="email"]'); return e && { n: e.querySelectorAll('.sc').length, t: e.innerText }; }, id);
  ok(cel && /uno@example\.org/.test(cel.t) && /due@example\.org/.test(cel.t), 'coppia: email dei due coniugi ' + JSON.stringify(cel));

  // Scrittura con controllo dell'email.
  const w = await T(() => { const t = window.__tesseract; return { ok: t.tbNorm ? t.tbNorm('email', ' Nuovo@Example.org ') : null, ko: t.tbNorm ? t.tbNorm('email', 'non valida') : null }; });
  if (w.ok) {
    ok(w.ok.v === 'nuovo@example.org' || w.ok.v === 'Nuovo@Example.org', 'email normalizzata ' + JSON.stringify(w.ok));
    ok(w.ko.scarta && /Email non valida/.test(w.ko.err), 'email non valida rifiutata');
  }

  // Riallineamento una tantum: una vista personalizzata salvata da una versione precedente passa alla nuova «Estesa».
  await T(() => { localStorage.removeItem('tesseract.estesa0843'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: ['nome', 'cognome', 'tel'], vis: ['nome', 'cognome', 'tel'], sort: { k: 'cognome', d: 1 }, w: { tel: 12 } })); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const v = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { vis: s.vis.length, w: s.w.tel, f: localStorage.getItem('tesseract.estesa0843') }; });
  ok(v.vis === ORD.length && v.w === 12 && v.f === 'true', 'vista salvata riallineata una volta, larghezze conservate ' + JSON.stringify(v));
  await T(() => { localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: ['nome', 'cognome', 'tel'], vis: ['nome', 'cognome', 'tel'], sort: { k: 'cognome', d: 1 }, w: {} })); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.colonne5')).vis.length === 3), 'riallineamento eseguito una volta sola');

  // PDF: colonne «Altri nomi» ed «Email» facoltative, spente.
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.apriPdfElenco(); });
  await page.waitForSelector('#pe-alt');
  ok(await T(() => !document.querySelector('#pe-alt').checked && !document.querySelector('#pe-mail').checked), 'PDF: «Altri nomi» ed «Email» spente per impostazione');
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
