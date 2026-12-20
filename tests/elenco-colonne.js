// Vista «Estesa» dell'Elenco (v0.84.3): tutte le colonne nell'ordine scelto, «Altri nomi» ed «Email» per fratello,
// modifica con controllo dell'email, riallineamento una tantum delle viste salvate, PDF. Solo dati dimostrativi.
// Uso: node tests/elenco-colonne.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
// v0.88.2: prima il nome, poi il cognome; il sesso prima di nascita ed età.
// «Altri nomi» nascosta per impostazione (v0.88.2), al suo posto dopo il cognome se la si mostra.
const ORD = ['tipo', 'nome', 'cognome', 'sesso', 'nasc', 'eta', 'livello', 'ruoli', 'tel', 'email', 'indirizzo', 'casa', 'auto', 'forza', 'escludi', 'idoneo', 'dispS', 'dispM', 'nfigli', 'ciclo', 'figli', 'carismaNota'];

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1600, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('fratelli'); });
  const cols = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k]')].map(x => x.dataset.k));
  ok(JSON.stringify(cols) === JSON.stringify(ORD), 'Estesa predefinita: tutte le colonne nell\'ordine indicato ' + cols.join(','));
  await T(() => { const t = window.__tesseract; t.vista.vis.push('nome2'); t.rendiFratelli(); });
  const cols2 = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k]')].map(x => x.dataset.k));
  ok(cols2.slice(0, 4).join() === 'tipo,nome,cognome,nome2', '«Altri nomi» mostrata: subito dopo il cognome ' + cols2.slice(0, 5).join());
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

  // v0.88.2: una vista «Estesa» salvata con l'ordine precedente prende una volta il nuovo ordine; larghezze conservate.
  const VEC = ['tipo', 'cognome', 'nome', 'nome2', 'nasc', 'eta', 'livello', 'ruoli', 'tel', 'email', 'indirizzo', 'casa', 'auto', 'forza', 'escludi', 'idoneo', 'dispS', 'dispM', 'nfigli', 'ciclo', 'figli', 'sesso', 'carismaNota'];
  await T(v => { localStorage.removeItem('tesseract.estesa0882'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: v, vis: v, sort: { k: 'cognome', d: 1 }, w: { tel: 11 } })); }, VEC);
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const v2 = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { ord: s.ord.slice(0, 6), vis: s.vis.length, n2: s.vis.includes('nome2'), w: s.w.tel }; });
  ok(v2.ord.join() === 'tipo,nome,cognome,nome2,sesso,nasc' && v2.vis === ORD.length && !v2.n2 && v2.w === 11, 'Estesa salvata: nuovo ordine una volta, larghezze conservate ' + JSON.stringify(v2));

  // v0.92.1: «Base» con il nome prima del cognome; una vista «Base» salvata con l'ordine precedente si riordina una volta.
  const VB = ['cognome', 'nome', 'livello', 'ruoli', 'casa', 'auto', 'forza', 'escludi'];
  await T(v => { localStorage.removeItem('tesseract.base0921'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: v, vis: v, sort: { k: 'cognome', d: 1 }, w: { nome: 9 } })); }, VB);
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const vb = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { ord: s.ord.slice(0, 3).join(), vis: s.vis.length, w: s.w.nome, so: s.sort.k }; });
  ok(vb.ord === 'nome,cognome,livello' && vb.vis === 8 && vb.w === 9 && vb.so === 'cognome', 'Base salvata: prima il nome, larghezze e ordinamento per cognome conservati ' + JSON.stringify(vb));
  await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); s.ord = ['cognome', 'nome'].concat(s.ord.filter(k => k !== 'nome' && k !== 'cognome')); localStorage.setItem('tesseract.colonne5', JSON.stringify(s)); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.colonne5')).ord[0] === 'cognome'), 'Base: riordino una volta sola (lo spostamento fatto dopo resta)');

  // PDF: colonne «Altri nomi» ed «Email» facoltative, spente.
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.apriPdfElenco(); });
  await page.waitForSelector('#pe-alt');
  ok(await T(() => !document.querySelector('#pe-alt').checked && !document.querySelector('#pe-mail').checked), 'PDF: «Altri nomi» ed «Email» spente per impostazione');
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
