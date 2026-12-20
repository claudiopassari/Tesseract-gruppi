// Abbinamenti con gli incontri programmati (v0.89): gli incontri pubblicati con data futura contano nelle
// tabelle e nel sorteggio pesato; tabelle sempre visibili, anche senza incontri (valori a 0); interruttore della scheda.
// Solo dati dimostrativi. Uso: node tests/abbinamenti.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(),
  ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1400, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  // Demo senza storico: nessun incontro pubblicato.
  const fam = await T(() => {
    const t = window.__tesseract, S = t.S;
    t.caricaDemo(true);
    S.storico = [];
    S.eventi = S.eventi.filter(e => e.tipo !== 'sabato' && e.tipo !== 'martedi');
    t.stCambiato();
    const sing = S.persone.filter(p => p.coppiaId == null && t.attiva(p)).slice(0, 3).map(p => p.id);
    return sing;
  });

  // ---- Nessun incontro: tabelle visibili, valori a 0 ----
  await T(() => window.__tesseract.mostra('dashboard'));
  await page.waitForTimeout(200);
  const d0 = await T(() => { const c = document.querySelector('.ds-as'); return { tab: !!c.querySelector('.ds-as2'), nota: /tutti a 0/.test(c.textContent), mai: /mai insieme/.test(c.textContent) }; });
  ok(d0.tab && d0.nota && d0.mai, 'Dashboard senza incontri: riquadro visibile con i valori a 0 ' + JSON.stringify(d0));
  await T(() => window.__tesseract.mostra('abbinamenti'));
  await page.waitForTimeout(200);
  ok(await T(() => !!document.querySelector('#ab-corpo .abt') && /tutti i valori sono 0/.test(document.querySelector('#ab-info').textContent)), 'scheda Abbinamenti senza incontri: matrice visibile, valori a 0');
  ok(await T(() => { const S = window.__tesseract.S, h = [...document.querySelectorAll('#ab-corpo .abt th.ab-h span')].map(x => x.textContent); return h.length > 0 && h.every(t => S.persone.some(p => t.startsWith(p.nome + ' ') || t.startsWith(p.nome + ' e '))) && h.every(t => /[A-Z]\.$/.test(t)); }), 'v0.92.1: intestazioni con il nome prima dell\'iniziale del cognome («Mario R.»)');

  // ---- Un incontro programmato (data futura) ----
  const fut = await T(ids => {
    const t = window.__tesseract, S = t.S, d = new Date(Date.now() + 20 * 864e5);
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    S.storico.push({ id: 'ev:pf1', ev: 'pf1', tipo: 'sabato', inizio: k + 'T21:00', titolo: 'Eucaristia', unita: ids.map(i => [i]), stato: 'pubblicato', marc: 'no' });
    t.stCambiato();
    return k;
  }, fam);
  await T(() => window.__abb.rendi());
  const r = await T(ids => {
    const A = window.__abb, D = A.calcola(), pv = A.pv(D, 'p' + ids[0], 'p' + ids[1]);
    return { n: D.n, nf: D.nf, info: document.querySelector('#ab-info').textContent };
  }, fam);
  ok(r.n === 1 && r.nf === 1 && /1 programmati/.test(r.info), 'incontro programmato contato nella scheda ' + JSON.stringify(r));
  const k3 = await T(ids => {
    const S = window.__tesseract.S, hk = id => { const p = S.byId.get(id); return p.coppiaId == null ? 's' + p.id : 'c' + p.coppiaId; };
    const D = window.__abb.calcola();
    return [...D.par.keys()].length;
  }, fam);
  ok(k3 === 3, 'tre famiglie insieme: tre coppie con una volta ' + k3);
  const w = await T(() => window.__tesseract.coprepPesi('tutti').size);
  ok(w === 3, 'il sorteggio pesato conta l\'incontro programmato: ' + w + ' coppie con peso');
  ok(await T(() => /\(programmato\)/.test(document.querySelector('#ab-corpo').innerHTML)), 'matrice: data futura indicata come programmata');

  // ---- Interruttore: senza gli incontri programmati la tabella resta, a 0; il sorteggio li conta sempre ----
  await page.click('#ab-prog');
  const sp = await T(() => ({ p: document.querySelector('#ab-prog').getAttribute('aria-pressed'), n: window.__abb.calcola().n, tab: !!document.querySelector('#ab-corpo .abt') }));
  ok(sp.p === 'false' && sp.n === 0 && sp.tab, 'interruttore spento: solo gli incontri già tenuti, matrice ancora visibile ' + JSON.stringify(sp));
  ok(await T(() => window.__tesseract.coprepPesi('tutti').size === 3), 'il sorteggio conta sempre gli incontri programmati');
  await page.click('#ab-prog');

  // ---- Dashboard con l'incontro programmato ----
  await T(() => window.__tesseract.mostra('dashboard'));
  await page.waitForTimeout(200);
  const d1 = await T(() => document.querySelector('.ds-as').textContent);
  ok(/1 programmato/.test(d1) && !/tutti a 0/.test(d1), 'Dashboard: incontro programmato contato ' + d1.slice(0, 160));

  // ---- Incontro programmato eliminato: non conta più ----
  await T(() => { const t = window.__tesseract; t.S.storico = t.S.storico.filter(v => v.ev !== 'pf1'); t.stCambiato(); });
  ok(await T(() => window.__abb.calcola().n === 0 && window.__tesseract.coprepPesi('tutti').size === 0), 'incontro tolto dallo storico: non conta più');

  // ---- v0.90: un altro evento con i gruppi conta solo in «Entrambi»; la Parola con un solo gruppo conta per la Parola ----
  const alt = await T(ids => {
    const t = window.__tesseract, S = t.S;
    S.storico.push({ id: 'ev:pa1', ev: 'pa1', tipo: 'altro', inizio: '2026-01-10T21:00', titolo: 'Convivenza', gruppi: [{ unita: ids.map(i => [i]), resp: null }], stato: 'pubblicato', marc: 'no' });
    S.storico.push({ id: 'ev:pm1', ev: 'pm1', tipo: 'martedi', inizio: '2026-01-13T21:00', titolo: 'Parola', unita: ids.slice(0, 2).map(i => [i]), stato: 'pubblicato', marc: 'no' });
    t.stCambiato();
    const A = window.__abb, c = o => A.calcola(Object.assign({}, A.AB, o)).n;
    const r = { tutti: c({ tipo: 'tutti' }), sab: c({ tipo: 'sabato' }), mar: c({ tipo: 'martedi' }) };
    S.storico = S.storico.filter(v => v.ev !== 'pa1' && v.ev !== 'pm1');
    t.stCambiato();
    return r;
  }, fam);
  ok(alt.tutti === 2 && alt.sab === 0 && alt.mar === 1, 'v0.90: altro evento solo in «Entrambi», Parola con un gruppo nella Parola ' + JSON.stringify(alt));

  ok(!errori.length, 'nessun errore JS: ' + errori.join(' | '));
});
