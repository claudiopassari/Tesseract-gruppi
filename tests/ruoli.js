// «Almeno un ruolo per gruppo» (v0.68.1): opzione spenta per impostazione predefinita, ruoli tutti spenti all'accensione,
// scelta condivisa fra Gruppo unico e Distribuzione, un vincolo per ogni ruolo scelto (famiglie: responsabili, cantori, lettori,
// ostiari, didascali), coppie con il ruolo di uno solo dei coniugi, riga con i numeri e avviso, avvisi della lavagna, serie.
// Solo dati dimostrativi. Uso: node tests/ruoli.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => window.__tesseract.caricaDemo(true));
  await T(() => window.__tesseract.mostra('sorteggio'));

  // 1. Predefiniti: opzione spenta, ruoli nascosti, nessun vincolo di ruolo.
  let r = await T(() => { const t = window.__tesseract; return { on: document.querySelector('#s-ruo').checked, nasc: document.querySelector('#s-ruo-opz').hidden, rs: t.parSab().ruoli, rm: t.parMar().ruoli, n: document.querySelectorAll('#s-ruo-opz input[data-ruo]').length, testo: document.querySelector('#s-ruo').closest('label').textContent }; });
  ok(!r.on && r.nasc && r.rs.length === 0 && r.rm.length === 0, 'opzione spenta e ruoli nascosti per impostazione predefinita');
  ok(r.n === 5 && /Almeno un ruolo per gruppo/.test(r.testo), 'cinque famiglie di ruoli, testo «Almeno un ruolo per gruppo»');
  ok(!(await T(() => !!document.querySelector('#s-cant,#m-cant'))), 'vecchia opzione «Almeno un cantore» tolta');

  // 2. Accesa: nessun ruolo selezionato, sincronizzata con la Distribuzione, nessun effetto finché non si sceglie un ruolo.
  await page.click('label:has(#s-ruo)');
  r = await T(() => { const t = window.__tesseract; return { vis: !document.querySelector('#s-ruo-opz').hidden, m: document.querySelector('#m-ruo').checked, sel: document.querySelectorAll('#s-ruo-opz input:checked').length, rs: t.parSab().ruoli, crit: t.criteri(t.parSab()).map(x => x.n) }; });
  ok(r.vis && r.m && r.sel === 0 && r.rs.length === 0 && r.crit.length === 0, 'accesa: ruoli visibili, nessuno selezionato, nessun vincolo ' + JSON.stringify(r));

  // 3. Scelta di cantori e lettori nel Gruppo unico: riportata nella Distribuzione; un vincolo per ruolo.
  await page.click('#s-ruo-opz label:has(input[data-ruo="cant"])');
  await page.click('#s-ruo-opz label:has(input[data-ruo="lett"])');
  r = await T(() => { const t = window.__tesseract; return { rs: t.parSab().ruoli, rm: t.parMar().ruoli, crit: t.criteri(t.parMar()).map(x => x.n) }; });
  ok(JSON.stringify(r.rs) === '["cant","lett"]' && JSON.stringify(r.rm) === '["cant","lett"]', 'scelta condivisa fra Gruppo unico e Distribuzione ' + JSON.stringify(r));
  ok(JSON.stringify(r.crit) === '["cantore","lettore"]', 'un vincolo per ogni ruolo scelto ' + JSON.stringify(r.crit));
  await T(() => document.querySelector('#m-ruo').click());
  r = await T(() => ({ s: document.querySelector('#s-ruo').checked, rs: window.__tesseract.parSab().ruoli }));
  ok(!r.s && r.rs.length === 0, 'spenta dalla Distribuzione: spenta anche nel Gruppo unico, nessun vincolo');
  await T(() => document.querySelector('#m-ruo').click());
  ok(JSON.stringify(await T(() => window.__tesseract.parSab().ruoli)) === '["cant","lett"]', 'riaccesa: i ruoli scelti restano');

  // 4. Famiglie: capo-cantore tra i cantori, vice e corresponsabile tra i responsabili; catechista e presbitero esclusi.
  r = await T(() => { const t = window.__tesseract, R = k => ({ ruoli: Object.assign({}, ...['resp', 'vice', 'corr', 'cat', 'capoc', 'cant', 'ost', 'did', 'lett', 'pres', 'carisma'].map(x => ({ [x]: x === k }))) });
    return { capoc: t.haFam(R('capoc'), 'cant'), vice: t.haFam(R('vice'), 'resp'), corr: t.haFam(R('corr'), 'resp'), cat: t.ruoliFam().some(f => t.haFam(R('cat'), f[0])), pres: t.ruoliFam().some(f => t.haFam(R('pres'), f[0])), capol: t.ruoliFam().find(f => f[0] === 'lett')[3].includes('capol') }; });
  ok(r.capoc && r.vice && r.corr && !r.cat && !r.pres && r.capol, 'famiglie di ruoli ' + JSON.stringify(r));

  // 5. Coppie: basta uno dei due coniugi.
  r = await T(() => { const t = window.__tesseract, S = t.S, cp = S.persone.find(p => p.coppiaId != null && S.persone.some(q => q !== p && q.coppiaId === p.coppiaId));
    const al = S.persone.find(q => q !== cp && q.coppiaId === cp.coppiaId);
    t.ruoliFam().forEach(f => f[3].forEach(k => { cp.ruoli[k] = false; al.ruoli[k] = false; })); cp.ruoli.ost = true;
    const i = t.info([cp.id, al.id]); return { ost: i.rf.ost, did: i.rf.did }; });
  ok(r.ost && !r.did, 'coppia: il ruolo di un coniuge vale per la coppia');

  // 6. Dati preparati: ai dati dimostrativi (pochi fratelli) si aggiungono 30 singoli fittizi, 6 per famiglia di ruoli; tutti i ruoli accesi.
  await T(() => { const t = window.__tesseract, S = t.S, fam = t.ruoliFam().map(f => f[0]);
    S.persone.forEach(p => t.ruoliFam().forEach(f => f[3].forEach(k => { p.ruoli[k] = false; })));
    const id0 = Math.max(...S.persone.map(p => p.id)) + 1;
    for (let j = 0; j < 30; j++) { const p = t.normP({ id: id0 + j, nome: 'Prova' + j, cognome: 'Ruolo', sesso: j % 2 ? 'F' : 'M', tel: '', livello: 3 }); p.ruoli[fam[Math.floor(j / 6)]] = true; S.persone.push(p); }
    t.riindicizza(); S.persone.forEach(p => { p.ciclo = 0; });
    document.querySelectorAll('#s-ruo-opz input[data-ruo]').forEach(x => { if (!x.checked) x.click(); }); });
  ok(JSON.stringify(await T(() => window.__tesseract.parMar().ruoli)) === '["resp","cant","lett","ost","did"]', 'tutti i ruoli accesi anche nella Distribuzione');

  // 7. Gruppo unico: in 40 estrazioni ogni ruolo è presente.
  r = await T(() => { const t = window.__tesseract, o = t.parSab(), fam = t.ruoliFam().map(f => f[0]); o.dim = 7; o.flag = false; let bad = 0, msg = 0;
    for (let k = 0; k < 40; k++) { const b = t.genSab(o, t.statoCiclo(), {}); const us = b.cont[0].unita.map(t.info); if (!fam.every(f => us.some(i => i.rf[f]))) bad++; if (b.msg.some(m => /Vincolo/.test(m))) msg++; }
    return { bad, msg }; });
  ok(r.bad === 0 && r.msg === 0, 'Gruppo unico: ogni ruolo scelto presente in 40 estrazioni ' + JSON.stringify(r));

  // 8. Distribuzione in 4 gruppi (6 fratelli per ruolo): ogni gruppo ha ogni ruolo.
  r = await T(() => { const t = window.__tesseract, o = t.parMar(), fam = t.ruoliFam().map(f => f[0]); o.modo = 'n'; o.n = 4; o.flag = false; let bad = 0;
    for (let k = 0; k < 30; k++) { const b = t.genMar(o, {}); b.cont.slice(0, -1).forEach(cn => { const us = cn.unita.map(t.info); if (!fam.every(f => us.some(i => i.rf[f]))) bad++; }); }
    return { bad }; });
  ok(r.bad === 0, 'Distribuzione: ogni gruppo ha ogni ruolo scelto in 30 estrazioni ' + JSON.stringify(r));

  // 9. Riga con i numeri sotto l'opzione; avviso quando i fratelli con il ruolo sono meno dei gruppi.
  await T(() => { document.querySelector('#m-n').value = 4; window.__tesseract.aggRiep(); });
  r = await T(() => ({ s: document.querySelector('#s-ruo-n').textContent, m: document.querySelector('#m-ruo-n').textContent, avv: document.querySelectorAll('#m-ruo-n .avv').length }));
  ok(/Responsabili 6/.test(r.s) && /Cantori 6/.test(r.s) && /Lettori 6/.test(r.s) && /Ostiari 6/.test(r.s) && /Didascali 6/.test(r.s), 'riga dei numeri: «' + r.s + '»');
  ok(r.avv === 0, 'nessun avviso con 6 fratelli per ruolo e 4 gruppi');
  await T(() => { document.querySelector('#m-n').value = 8; window.__tesseract.aggRiep(); });
  r = await T(() => ({ avv: document.querySelectorAll('#m-ruo-n .avv').length, riep: document.querySelector('#m-riep').textContent }));
  ok(r.avv === 5 && /Ostiari 6 per 8 gruppi/.test(r.riep), 'avviso con 6 fratelli per ruolo e 8 gruppi (' + r.avv + ')');

  // 10. Lavagna: avviso «nessun …» per il ruolo che manca; numero del ruolo acceso nell'intestazione del gruppo.
  await T(() => { const t = window.__tesseract; t.S.persone.forEach(p => { p.ruoli.did = false; }); document.querySelector('#s-dim').value = 6; document.querySelector('#s-flag').checked = false; document.querySelector('#srt-mode [data-m="sab"]').click(); });
  await page.click('#b-go');
  await page.waitForTimeout(150);
  r = await T(() => { const h = document.querySelector('#b-sab .col.c0 .meta'); return h ? h.textContent : ''; });
  ok(/nessun didascalo/.test(r) && /Lettori \d/.test(r) && /Cantori \d/.test(r), 'lavagna: avviso del ruolo mancante e numeri dei ruoli accesi: «' + r + '»');
  r = await T(() => window.__tesseract.S.board.sab.msg.join(' | '));
  ok(/Vincolo «didascalo» non soddisfatto/.test(r), 'messaggio del vincolo non soddisfatto: ' + r);

  // 11. Serie: i parametri restano quelli dei Parametri, quindi il vincolo vale anche nei passi della serie.
  r = await T(() => { const t = window.__tesseract, o = t.parSab(); return t.criteri(o).map(x => x.n).join(','); });
  ok(r === 'responsabile,cantore,lettore,ostiario,didascalo', 'ordine dei vincoli: ' + r);

  // 12. v0.68.3: Capo-lettore come ruolo (sigla C-let) nella famiglia dei lettori; Capo-cantore con la sigla C-cant; importazione CSV.
  r = await T(() => { const t = window.__tesseract, S = t.S, p = S.persone[0]; const R = window.__tesseract.ruoliDa;
    p.ruoli.capol = true;
    const cl = R('Capo-lettore'), cc = R('Capo-cantore'), c2 = R('C-let + C-cant'), c3 = R('Capo cantore, Lettore'), c4 = R('capo');
    return { fam: t.haFam(p, 'lett'), cl: [cl.capol, cl.capoc, cl.lett], cc: [cc.capoc, cc.capol, cc.cant], c2: [c2.capol, c2.capoc], c3: [c3.capoc, c3.lett, c3.capol], c4: [c4.capoc, c4.capol] }; });
  ok(r.fam, 'Capo-lettore nella famiglia dei lettori');
  ok(JSON.stringify(r.cl) === '[true,false,false]' && JSON.stringify(r.cc) === '[true,false,false]', 'CSV: «Capo-lettore» e «Capo-cantore» distinti ' + JSON.stringify(r));
  ok(JSON.stringify(r.c2) === '[true,true]' && JSON.stringify(r.c3) === '[true,true,false]' && JSON.stringify(r.c4) === '[true,false]', 'CSV: sigle C-let e C-cant, vecchia sigla «Capo» = Capo-cantore');
  await T(() => window.__tesseract.mostra('fratelli'));
  r = await T(() => { const leg = document.querySelector('#f-leg').textContent; return { leg, chip: !!document.querySelector('#f-ruoli-chips [data-rk="capol"]'), mappa: !!document.querySelector('#m-ruoli [data-rk="capol"]') }; });
  ok(/C-letCapo-lettore/.test(r.leg) && /C-cantCapo-cantore/.test(r.leg) && !/CapoCapo-cantore/.test(r.leg), 'legenda dei ruoli con le sigle C-let e C-cant');
  ok(r.chip && r.mappa, 'Capo-lettore nei filtri dell\'Elenco e della mappa');
  r = await T(() => getComputedStyle(document.documentElement).getPropertyValue('--rk-capol').trim());
  ok(/^#/.test(r), 'colore del Capo-lettore definito (' + r + ')');

  ok(errori.length === 0, 'nessun errore nella pagina: ' + errori.join(' | '));
});

