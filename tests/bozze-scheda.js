// Scheda «Bozze» del Sorteggio (v0.81): vista separata dalla lavagna, card raggruppate per data con alternative A/B,
// anteprima chiusa, filtri, passate, Confronta, Duplica, testo e PDF, Apri sulla lavagna con la fascia «Bozza aperta».
// Solo dati dimostrativi. Uso: node tests/bozze-scheda.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1536, height: 864 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('sorteggio'); });
  const sorteggia = async m => {
    await page.click(`#srt-mode [data-m="${m}"]`);
    await T(m => { window.__tesseract.S.board[m] = null; }, m);
    await page.click('#b-go');
    const q = await page.waitForSelector('#host [data-r="si"]', { timeout: 400 }).catch(() => null);
    if (q) await q.click();
    await page.waitForFunction(m => window.__tesseract.S.board[m], m);
  };
  const SAB = '2027-03-06', MAR = '2027-03-02';
  await sorteggia('sab');
  await T(k => window.__tesseract.bozzaSalva('sab', { titolo: 'Unico A', data: k }), SAB);
  await sorteggia('sab');
  await T(k => window.__tesseract.bozzaSalva('sab', { titolo: 'Unico B', data: k }), SAB);
  await sorteggia('mar');
  await T(k => window.__tesseract.bozzaSalva('mar', { titolo: 'Parola X', data: k }), MAR);
  const bordo = await T(() => JSON.stringify(window.__tesseract.S.board.mar.cont));

  // Apertura della scheda: lavagna e comandi nascosti, il tipo di sorteggio non cambia.
  await page.click('#srt-mode [data-m="bz"]');
  const v = await T(() => { const S = window.__tesseract.S, vis = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && !e.hidden; };
    return { pag: vis('#bz-pag'), srt: vis('#p-sorteggio .srt'), bar: vis('#p-sorteggio .bar2[role="toolbar"]'), mode: S.mode, on: document.querySelector('#srt-mode .on').dataset.m, n: document.getElementById('b-bozze-n').textContent }; });
  ok(v.pag && !v.srt && !v.bar, 'scheda visibile; parametri, lavagna e comandi nascosti ' + JSON.stringify(v));
  ok(v.mode === 'mar' && v.on === 'bz' && v.n === '3', 'S.mode invariato, pulsante «Bozze» attivo con il numero');
  await page.keyboard.press('F9');
  ok(await T(() => JSON.stringify(window.__tesseract.S.board.mar.cont)) === bordo, 'F9 non sorteggia dalla scheda «Bozze»');

  // Elenco: due gruppi di data, alternative A/B con «Confronta», anteprima chiusa con riepilogo.
  const l = await T(() => ({ card: document.querySelectorAll('#bz-pag .bz-r').length, gh: [...document.querySelectorAll('#bz-pag .bz-gh')].map(x => x.textContent.trim().slice(0, 40)),
    cfr: document.querySelectorAll('#bz-pag [data-bzc]').length, chiuse: document.querySelectorAll('#bz-pag details.bz-det:not([open])').length,
    ries: document.querySelector('#bz-pag .bz-r .bz-ries').textContent, alt: [...document.querySelectorAll('#bz-pag .bz-alt')].map(x => x.textContent).join(',') }));
  ok(l.card === 3 && l.gh.length === 2 && /^Martedì 2 marzo 2027/.test(l.gh[0]), 'tre card in due gruppi di data, in ordine ' + JSON.stringify(l.gh));
  ok(l.cfr === 1 && l.alt === 'Alternativa A,Alternativa B', '«Confronta» solo per le alternative A e B');
  ok(l.chiuse === 3 && /Gruppo 1 · \d+ fratelli/.test(l.ries), 'anteprima chiusa, riepilogo per gruppo ' + l.ries);
  await page.click('#bz-pag [data-bzf="mar"]');
  ok(await T(() => document.querySelectorAll('#bz-pag .bz-r').length) === 1, 'filtro per tipo');
  await page.click('#bz-pag [data-bzf="tutte"]');

  // Confronta.
  const cf = await T(() => { const t = window.__tesseract, S = t.S, l = S.bozze.filter(z => z.tipo === 'sab'), r = t.bozzeConfronto(l);
    const a = new Set(l[0].cont[0].unita.flat()), b = new Set(l[1].cont[0].unita.flat()), com = [...a].filter(x => b.has(x)).length;
    return { r: { comuni: r.comuni, diversi: r.diversi }, com, div: a.size + b.size - 2 * com }; });
  ok(cf.r.comuni === cf.com && cf.r.diversi === cf.div, 'confronto: fratelli comuni e diversi ' + JSON.stringify(cf));
  await page.click('#bz-pag [data-bzc]');
  await page.waitForSelector('#host .bz-cfr');
  ok(await T(() => document.querySelectorAll('#host .bz-cc').length) === 2, 'finestra del confronto a due colonne');
  ok((await T(() => document.querySelectorAll('#host li.bz-solo').length) > 0) === (cf.div > 0), 'fratelli non in tutte le alternative evidenziati');
  await page.click('#host [data-x]');

  // Duplica, testo, PDF.
  const idX = await T(() => window.__tesseract.S.bozze.find(z => z.titolo === 'Parola X').id);
  await page.click(`#bz-pag [data-bz="${idX}"] [data-bza="altro"]`);
  await page.click('#pop [data-bzm="dup"]');
  const d = await T(() => { const S = window.__tesseract.S, a = S.bozze.find(z => z.titolo === 'Parola X'), b = S.bozze.find(z => z.titolo === 'Parola X (copia)');
    return { n: S.bozze.length, ug: !!b && JSON.stringify(a.cont) === JSON.stringify(b.cont) && a.id !== b.id && a.data === b.data, card: document.querySelectorAll('#bz-pag .bz-r').length }; });
  ok(d.n === 4 && d.ug && d.card === 4, 'Duplica: nuova bozza con gli stessi gruppi, scheda aggiornata');
  const tx = await T(id => window.__tesseract.bozzaTesto(id), idX);
  ok(/^Gruppo 1\n- /.test(tx) && !/undefined/.test(tx), 'testo dei gruppi della bozza (testo dell\'evento)');
  const M = await T(id => { const t = window.__tesseract; return t.bozzaModelloPdf(t.S.bozze.find(z => z.id === id)); }, idX);
  ok(M.titolo === 'Parola X' && M.body[0].g === 'Gruppo 1' && M.body.filter(r => Array.isArray(r) && r[1] === 'sì').length === M.body.filter(r => r.g).length, 'PDF: gruppi con un referente ciascuno');
  await page.click(`#bz-pag [data-bz="${idX}"] [data-bza="altro"]`);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click('#pop [data-bzm="pdf"]')]);
  ok(/^tesseract-bozza-parola-x-.*\.pdf$/.test(dl.suggestedFilename()), 'PDF della bozza scaricato senza rete ' + dl.suggestedFilename());

  // Passate: nascoste salvo richiesta.
  await T(id => window.__tesseract.bozzaModifica(id, 'Vecchia', '2026-01-13'), idX);
  ok(await T(() => document.querySelectorAll('#bz-pag .bz-r').length) === 3, 'bozza passata nascosta');
  await page.check('#bz-pas');
  ok(await T(() => document.querySelectorAll('#bz-pag .bz-pas .bz-r').length) === 1, '«Mostra le passate»');

  // Apri sulla lavagna, fascia, ritorno alla scheda.
  const idA = await T(() => window.__tesseract.S.bozze.find(z => z.titolo === 'Unico A').id);
  await page.click(`#bz-pag [data-bz="${idA}"] [data-bza="apri"]`);
  const q = await page.waitForSelector('#cf-y', { timeout: 600 }).catch(() => null);
  if (q) await q.click();
  await page.waitForFunction(() => !window.__tesseract.S.bzVista);
  const o = await T(() => ({ mode: window.__tesseract.S.mode, on: document.querySelector('#srt-mode .on').dataset.m, f: !document.getElementById('bz-fas').hidden && /Unico A/.test(document.getElementById('bz-fas').textContent), pag: document.getElementById('bz-pag').hidden }));
  ok(o.mode === 'sab' && o.on === 'sab' && o.f && o.pag, 'bozza aperta sulla lavagna con la fascia ' + JSON.stringify(o));
  await page.click('#bz-fas-tor');
  ok(await T(id => window.__tesseract.S.bzVista && !!document.querySelector(`#bz-pag .bz-r.evid[data-bz="${id}"]`), idA), '«Torna alle bozze»: scheda con la bozza evidenziata');
  await page.click('#srt-mode [data-m="mar"]');
  ok(await T(() => !window.__tesseract.S.bzVista && window.__tesseract.S.mode === 'mar' && getComputedStyle(document.querySelector('#p-sorteggio .srt')).display !== 'none'), 'uscita dalla scheda con il selettore');

  // Telefono: niente scorrimento orizzontale.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#srt-mode [data-m="bz"]');
  ok(await T(() => { const p = document.getElementById('bz-pag'); return p.scrollWidth <= p.clientWidth + 1; }), 'telefono: scheda senza scorrimento orizzontale');
  ok(!errori.length, 'nessun errore nella pagina ' + errori.join(' | '));
});
