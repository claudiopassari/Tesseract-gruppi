// Giorni senza incontro (v0.82): stato della data, «Da fare», segni nel Calendario, finestre. Solo dati dimostrativi.
// Uso: node tests/pause.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => window.__tesseract.caricaDemo(true));
  // Prossimo giorno del Gruppo unico ad almeno 3 giorni da oggi, scoperto.
  const k = await page.evaluate(() => { const t = window.__tesseract, S = t.S, d = new Date(); d.setDate(d.getDate() + 3);
    while (d.getDay() !== S.impost.inc.sab.dow) d.setDate(d.getDate() + 1);
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    S.eventi = S.eventi.filter(e => e.inizio.slice(0, 10) !== k); S.bozze = []; if (S.serie) S.serie.b = []; S.pause = [];
    /* le date del Gruppo unico prima di k risultano coperte: k è la prima scoperta, qualunque sia il giorno di oggi */
    const o = new Date(); o.setHours(12);
    for (const x = new Date(o); ; x.setDate(x.getDate() + 1)) { const q = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); if (q >= k) break; if (x.getDay() === S.impost.inc.sab.dow && t.dsStato('sab', q) === 'no') S.eventi.push({ id: 'cop' + q.replace(/-/g, ''), tipo: 'sabato', titolo: 'Copertura di prova', inizio: q + 'T21:00' }); }
    return k; });
  const st = () => page.evaluate(k => window.__tesseract.dsStato('sab', k), k);
  ok(await st() === 'no', 'data scoperta: da programmare');
  ok(await page.evaluate(k => window.__tesseract.dsScoperte().some(x => x.k === k), k), 'data scoperta nel «Da fare»');

  // Pausa per il solo Gruppo unico su un periodo che comprende la data.
  const p = await page.evaluate(k => window.__tesseract.pausaSalva({ t: 'sab', da: k, a: k.slice(0, 8) + '28', m: 'Vacanze' }), k);
  ok(p && p.id && p.cre, 'pausa salvata con identificativo e data di creazione');
  ok(await st() === 'ni', 'data in pausa: nessun incontro');
  ok(await page.evaluate(k => !window.__tesseract.dsScoperte().some(x => x.k === k && x.m === 'sab'), k), 'data in pausa fuori dal «Da fare»');
  ok(await page.evaluate(k => window.__tesseract.pausaDi('mar', k) === null, k), 'pausa del Gruppo unico: la Distribuzione non è toccata');
  ok(await page.evaluate(() => window.__tesseract.datiFile().pause.length === 1), 'pausa nel file dati');

  // Calendario: segno «nessun incontro» nella cella, menu con modifica e rimozione.
  await page.evaluate(k => { const t = window.__tesseract; t.mostra('calendario'); t.S.cal.vista = "mese"; t.S.cal.mese = new Date(k + "T12:00:00"); t.rendiCal(); }, k);
  const sel = `[data-dst="sab|${k}"]`;
  await page.waitForSelector(sel);
  ok(await page.$eval(sel, b => b.classList.contains('dst-ni') && /Nessun incontro/.test(b.textContent) && /Vacanze/.test(b.title || b.dataset.tip)), 'Calendario: segno «nessun incontro» con il motivo');
  await page.click(sel);
  await page.waitForSelector('[data-csa="pdel"]');
  ok(await page.isVisible('[data-csa="pmod"]'), 'Calendario: menu con modifica');
  await page.click('[data-csa="pdel"]');
  ok(await st() === 'no' && await page.evaluate(() => window.__tesseract.S.pause.length === 0), 'pausa tolta dal menu: torna da programmare');
  await page.waitForSelector(sel + '.dst-no');
  ok(true, 'Calendario: segno «da programmare» nella cella');

  // Finestra: nuova pausa dalla data, per entrambi gli incontri.
  await page.click(sel);
  await page.click('[data-csa="pnew"]');
  await page.waitForSelector('#pa-ok');
  ok(await page.inputValue('#pa-da') === k && await page.inputValue('#pa-a') === k, 'finestra: data proposta');
  await page.click('#pa-t [data-pt="ent"]');
  await page.fill('#pa-m', 'Ritiro');
  await page.click('#pa-ok');
  ok(await page.evaluate(() => { const p = window.__tesseract.S.pause[0]; return p && p.t === 'ent' && p.m === 'Ritiro'; }), 'finestra: pausa per entrambi gli incontri salvata');
  ok(await st() === 'ni', 'data di nuovo in pausa');

  // Un evento del Gruppo unico prevale sulla pausa.
  await page.evaluate(k => { window.__tesseract.S.eventi.push({ id: 'tpa1', tipo: 'sabato', titolo: 'Eucaristia', inizio: k + 'T21:00:00', fine: k + 'T22:00:00' }); }, k);
  ok(await st() === 'man', "l'evento prevale sulla pausa");
  await page.evaluate(() => { const S = window.__tesseract.S; S.eventi = S.eventi.filter(e => e.id !== 'tpa1'); });

  // v0.84.1: «Giorni senza incontro…» apre la selezione sul Calendario; l'elenco resta dalla barra.
  await page.click('#c-altro');
  await page.click('[data-cal="pause"]');
  await page.waitForSelector('#c-psbar:not([hidden])');
  ok(await page.evaluate(() => !!window.__tesseract.S.cal.ps && document.querySelector('#c-nuovo').disabled), 'selezione avviata, «Nuovo evento» disattivato');
  await page.click('#c-pse');
  await page.waitForSelector('.pa-l .pa-r');
  ok(await page.$$eval('.pa-l .pa-r', l => l.length) === 1, 'elenco: una data segnata');
  await page.click('.pa-l [data-pam="mod"]');
  await page.waitForSelector('#pa-del');
  await page.fill('#pa-m', 'Ritiro di comunità');
  await page.click('#pa-ok');
  ok(await page.evaluate(() => window.__tesseract.S.pause[0].m === 'Ritiro di comunità'), 'elenco: pausa modificata');
  await page.evaluate(() => { document.querySelector('#host').innerHTML = ''; window.__tesseract.psChiudi(); });

  // v0.84.1: selezione sul Calendario.
  const piu = (k, n) => page.evaluate(([k, n]) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return window.__tesseract.ymd(d); }, [k, n]);
  const k7 = await piu(k, 7), k14 = await piu(k, 14), k21 = await piu(k, 21), k1 = await piu(k, 1);
  await page.evaluate(k => { const t = window.__tesseract; t.S.cal.vista = 'due'; t.S.cal.mese = new Date(k + 'T12:00:00'); t.rendiCal(); t.psAvvia(); }, k);
  const cella = x => `#c-corpo .dd[data-d="${x}"]:not(.fuori)`;
  ok(await page.$eval(cella(k), el => el.classList.contains('pson')), 'giorno già senza incontro preselezionato');
  ok(await page.$eval(cella(k1), el => el.classList.contains('psno') || el.classList.contains('psok')), 'giorno senza incontro: segno di selezionabilità');
  const nPrima = await page.evaluate(() => window.__tesseract.S.cal.ps.sel.size);
  if (await page.$eval(cella(k1), el => el.classList.contains('psno'))) {
    await page.click(cella(k1));
    ok(await page.evaluate(() => window.__tesseract.S.cal.ps.sel.size) === nPrima, 'giorno non d\'incontro: non selezionabile');
  }
  await page.click(cella(k7));
  await page.click(cella(k21), { modifiers: ['Shift'] });
  ok(await page.evaluate(([a, b, c]) => { const s = window.__tesseract.S.cal.ps.sel; return s.has('sab|' + a) && s.has('sab|' + b) && s.has('sab|' + c); }, [k7, k14, k21]), 'Maiusc+clic: intervallo selezionato');
  ok(/5 da aggiungere/.test(await page.textContent('#c-psn')), 'barra: giorni da aggiungere, entrambi gli incontri nell\'intervallo ' + await page.textContent('#c-psn'));
  await page.fill('#c-psm', 'Estate');
  await page.click('#c-psok');
  const pp = await page.evaluate(() => window.__tesseract.S.pause.map(p => ({ t: p.t, da: p.da, a: p.a, m: p.m })).sort((x, y) => x.da.localeCompare(y.da)));
  ok(!(await page.evaluate(() => window.__tesseract.S.cal.ps)) && pp.length === 3 && pp[1].da === k7 && pp[1].a === k21 && pp[1].m === 'Estate' && pp[1].t === 'sab' && pp[2].t === 'mar' && pp[2].m === 'Estate' && pp[0].m === 'Ritiro di comunità', 'OK: periodo creato, pausa non toccata conservata ' + JSON.stringify(pp));
  await page.evaluate(() => window.__tesseract.psAvvia());
  await page.click(cella(k14));
  await page.click('#c-psok');
  const p2 = await page.evaluate(() => window.__tesseract.S.pause.map(p => ({ t: p.t, da: p.da, a: p.a, m: p.m })).sort((x, y) => x.da.localeCompare(y.da)));
  const ps2 = p2.filter(p => p.t === 'sab');
  ok(ps2.length === 2 && ps2[0].da === k7 && ps2[0].a === k7 && ps2[1].da === k21 && ps2[1].a === k21 && ps2[0].m === 'Estate' && ps2[1].m === 'Estate' && p2.some(p => p.t === 'mar'), 'giorno tolto: il periodo si spezza, motivo conservato ' + JSON.stringify(p2));
  ok(await page.evaluate(k => window.__tesseract.pausaDi('sab', k), k14) === null, 'giorno tolto di nuovo da programmare');
  await page.evaluate(() => window.__tesseract.psAvvia());
  await page.click('#c-psx');
  ok(await page.evaluate(() => !window.__tesseract.S.cal.ps && document.querySelector('#c-psbar').hidden && !document.querySelector('#c-nuovo').disabled), 'Annulla: selezione chiusa');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
