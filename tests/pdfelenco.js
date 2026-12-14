// v0.65: esportazione PDF dell'elenco con colonne selezionabili. Solo dati dimostrativi; nessuna rete.
'use strict';
const { contatore, apri, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  const ev = (f, a) => page.evaluate(f, a);
  const base = { tel: true, ind: true, fig: true, ruo: true };

  const a = await ev(b => { const M = window.__tesseract.modElenco(b); return { head: M.head, n: M.body.length, w: M.w.length, r: M.body[0].length }; }, base);
  c.ok(JSON.stringify(a.head) === JSON.stringify(['N.', 'Famiglia', 'Telefono', 'Indirizzo', 'Figli', 'Ruoli']), 'colonne predefinite come prima: ' + a.head.join(','));
  c.ok(a.w === a.head.length && a.r === a.head.length, 'intestazioni, larghezze e celle hanno lo stesso numero di colonne');

  const b = await ev(() => { const T = window.__tesseract, M = T.modElenco({ liv: true, eta: true, casa: true, auto: true, ses: true, prec: true, cont: true, nas: true });
    return { head: M.head, righe: M.body.length, r: M.body.find(r => /\d/.test(r[M.head.indexOf('Età')] || '')), liv: M.body.map(r => r[M.head.indexOf('Frequenza')]) }; });
  c.ok(JSON.stringify(b.head) === JSON.stringify(['N.', 'Famiglia', 'Date di nascita', 'Sesso', 'Età', 'Frequenza', 'Casa', 'Auto', 'Preparazioni precedenti', 'Contatore']), 'tutte le colonne sono selezionabili: ' + b.head.join(','));
  c.ok(b.liv.every(x => typeof x === 'string' && x.length > 0), 'la frequenza è scritta a parole per ogni famiglia');

  const d = await ev(() => window.__tesseract.modElenco({}).head);
  c.ok(JSON.stringify(d) === JSON.stringify(['N.', 'Famiglia']), 'nessuna colonna scelta: restano numero e famiglia');

  // La finestra: scelta delle colonne, «Tutte»/«Nessuna», ricordata sul dispositivo.
  await ev(() => window.__tesseract.apriPdfElenco());
  c.ok(await ev(() => document.querySelectorAll('.pdfo input[id^="pe-"]').length === 15), 'finestra: quattordici colonne e «fratelli inclusi»');
  await page.click('#pe-nessuna');
  c.ok(await ev(() => [...document.querySelectorAll('.pdfo input[id^="pe-"]')].filter(x => x.id !== 'pe-ina').every(x => !x.checked)), '«Nessuna» toglie tutte le colonne');
  await page.click('#pe-liv'); await page.click('#pe-tel');
  const salvata = await ev(() => { const h = document.querySelector('.pdfo'); const o = {}; ['tel','ind','fig','ruo','nas','ses','eta','liv','casa','auto','prec','cont'].forEach(k => { o[k] = h.querySelector('#pe-' + k).checked; }); return o; });
  c.ok(salvata.liv && salvata.tel && !salvata.ind, 'scelta personalizzata');
  c.ok(!/membr|persone/i.test(await ev(() => document.querySelector('.pdfo').textContent)), 'la finestra non usa «membro» né «persone»');
  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
