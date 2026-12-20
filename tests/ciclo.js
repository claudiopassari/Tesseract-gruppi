// Chi manca alla chiusura del ciclo (v0.68.2): numeri uguali al riepilogo, bigliettini (famiglie e singoli), percentuale,
// elenco ordinato dall'ultima preparazione più lontana, «Non sorteggiabili» con il motivo, segno «previsto» nella serie,
// accessi dai Parametri, dalla barra di stato e dal menu «Altro», copia dell'elenco. Solo dati dimostrativi. Uso: node tests/ciclo.js
'use strict';
const { contatore, apriApp, esegui, modoCiclo } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('sorteggio'); });
  await modoCiclo(page);

  // 1. Numeri: stessa base di «Ancora da preparare» del riepilogo.
  let r = await T(() => { const t = window.__tesseract, m = t.mancanti(), rp = t.riepilogo('sab').rows, g = k => (rp.find(x => x[0] === k) || [])[1];
    return { m: { nDa: m.nDa, nOk: m.nOk, pct: m.pct, bigl: m.bigl, fam: m.fam, sing: m.sing, voci: m.voci.length, ult: m.voci.map(v => v.ult) }, da: g('Ancora da preparare'), disp: g('Disponibili') }; });
  ok(r.m.nDa === r.da && r.m.nOk === r.disp, 'fratelli da preparare e disponibili come nel riepilogo ' + JSON.stringify([r.m.nDa, r.da, r.m.nOk, r.disp]));
  ok(r.m.bigl === r.m.voci && r.m.bigl === r.m.fam + r.m.sing && r.m.bigl > 0, 'bigliettini = famiglie + singoli = voci dell\'elenco');
  ok(r.m.pct === Math.floor((r.m.nOk - r.m.nDa) / r.m.nOk * 100), 'percentuale di completamento ' + r.m.pct);
  ok(r.m.ult.every((d, k) => !k || r.m.ult[k - 1] <= d), 'elenco dal più lontano dall\'ultima preparazione (mai per primi)');

  // 2. Dopo una marcatura i numeri seguono.
  r = await T(() => { const t = window.__tesseract, m0 = t.mancanti(), u = m0.voci[0].u; u.forEach(id => { t.S.byId.get(id).ciclo = 1; }); const m1 = t.mancanti();
    return { b: [m0.bigl, m1.bigl], n: [m0.nDa, m1.nDa, u.length], fuori: !m1.voci.some(v => v.u.join() === u.join()) }; });
  ok(r.b[1] === r.b[0] - 1 && r.n[1] === r.n[0] - r.n[2] && r.fuori, 'unità marcata: tolta dall\'elenco, numeri aggiornati ' + JSON.stringify(r));

  // 3. Non sorteggiabili con il motivo; esclusi dalla percentuale.
  r = await T(() => { const t = window.__tesseract, S = t.S, m0 = t.mancanti(), p = S.persone.find(q => q.coppiaId == null && !q.escludi && !q.ruoli.carisma && q.dispS !== false && !q.ciclo);
    p.escludi = true; const m1 = t.mancanti(); return { non: m1.non.map(x => x.mot), nOk: [m0.nOk, m1.nOk], lab: m1.non.some(x => x.u.includes(p.id) && /Escluso/.test(x.mot)) }; });
  ok(r.lab && r.nOk[1] === r.nOk[0] - 1, '«Sempre escluso» tra i non sorteggiabili con il motivo, fuori dal conteggio ' + JSON.stringify(r));

  // 4. Finestra dal pulsante dei Parametri.
  await page.click('#s-manca');
  r = await T(() => { const h = document.querySelector('#host'), m = window.__tesseract.mancanti(); return { tit: h.querySelector('h2') && h.querySelector('h2').textContent, righe: h.querySelectorAll('.mnc-l .mnc-r').length, bigl: m.bigl, testo: h.textContent, non: !!h.querySelector('details.mnc-non:not([open])'), pri: [...h.querySelectorAll('.row .btn')].map(b => b.textContent) }; });
  ok(r.tit === 'Chi manca alla chiusura del ciclo' && r.righe === r.bigl, 'finestra aperta dai Parametri con una riga per bigliettino (' + r.righe + ')');
  ok(/Bigliettini mancanti/.test(r.testo) && /Fratelli da preparare/.test(r.testo) && /Completamento del ciclo/.test(r.testo) && /Ultima preparazione|Mai preparato/.test(r.testo), 'numeri e date nella finestra');
  ok(r.non && /Non sorteggiabili \(\d+\)/.test(r.testo), 'sezione «Non sorteggiabili» chiusa per impostazione predefinita');
  ok(JSON.stringify(r.pri) === '["Copia l\'elenco","Chiudi"]', 'comandi: «Copia l\'elenco» a sinistra, «Chiudi» a destra ' + JSON.stringify(r.pri));
  r = await T(() => window.__tesseract.mancantiTesto(window.__tesseract.mancanti()));
  ok(/^Chi manca alla chiusura del ciclo/.test(r) && /Completamento: \d+%/.test(r) && (r.match(/\n- /g) || []).length === await T(() => window.__tesseract.mancanti().bigl), 'testo da copiare con una riga per bigliettino');
  await page.click('#host [data-x]');
  ok(await T(() => !document.querySelector('#host h2')), 'finestra chiusa');

  // 5. Barra di stato: «Ancora da preparare N» apre la finestra.
  await T(() => window.__tesseract.aggRiep());
  const sb = await T(() => { const b = document.querySelector('#ib-pag [data-avv="manca"]'); return b ? b.textContent : null; });
  if (sb) await page.click('#ib-pag [data-avv="manca"]');
  ok(!!sb && /Ancora da preparare/.test(sb), 'barra di stato: «Ancora da preparare» come comando (' + sb + ')');
  ok(await T(() => /Chi manca alla chiusura del ciclo/.test(document.querySelector('#host').textContent)), 'finestra aperta dalla barra di stato');
  await page.click('#host [data-x]');

  // 6. Telefono, menu «Altro»: voce presente nel Gruppo unico, assente nella Distribuzione.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  await page.click('#b-altro');
  ok(await T(() => !!document.querySelector('.pop [data-b="manca"], [data-b="manca"]')), 'menu «Altro» del Gruppo unico: voce presente');
  await page.click('[data-b="manca"]');
  ok(await T(() => /Chi manca alla chiusura del ciclo/.test(document.querySelector('#host').textContent)), 'finestra aperta dal menu «Altro»');
  await page.click('#host [data-x]');
  await page.click('#srt-mode [data-m="mar"]');
  await page.click('#b-altro');
  ok(await T(() => !document.querySelector('[data-b="manca"]')), 'menu «Altro» della Distribuzione: voce assente');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(100);

  // 7. Serie: chi è già in un gruppo unico della serie non pubblicato è «previsto»; pulsante nel pannello della serie.
  await page.click('#srt-mode [data-m="ser"]');
  r = await T(() => { const t = window.__tesseract, S = t.S, k = S.serie.b.length; t.serieAggiungi('sab', '2027-01-09');
    S.serie.b[k].board = t.genSab(Object.assign(t.parSab(), { dim: 4 }), t.statoCiclo(), { serie: true, wrap: 'si' });
    const m = t.mancanti(), ids = new Set(S.serie.b[k].board.cont[0].unita.flat()), att = m.voci.filter(v => v.u.some(id => ids.has(id))).length;
    return { nPrev: m.nPrev, att, data: (m.voci.find(v => v.prev) || {}).prev }; });
  ok(r.nPrev > 0 && r.nPrev === r.att && r.data && r.data.data === '2027-01-09', 'serie: unità del gruppo unico non pubblicato segnate come previste ' + JSON.stringify(r));
  ok(await T(() => !document.querySelector('#sx-manca').closest('[hidden]')), 'pulsante nel pannello della serie');
  await page.click('#sx-manca');
  r = await T(() => { const h = document.querySelector('#host'); return { prev: h.querySelectorAll('.mnc-prev').length, ser: (h.querySelector('.mnc-ser') || {}).textContent || '', tip: (h.querySelector('.mnc-prev') || {}).title || h.querySelector('.mnc-prev').getAttribute('data-tip') }; });
  ok(r.prev > 0 && /già previst/.test(r.ser) && /Previsione/.test(r.tip), 'finestra della serie: «previsto il 09/01», riga «di cui … già previsti», descrizione ' + JSON.stringify(r));
  await page.click('#host [data-x]');

  // 8. v0.68.6: riga «Ciclo NN% · mancano N» accanto al selettore del tipo, in Gruppo unico e Serie, non in Distribuzione; anche al telefono senza aprire i Parametri.
  const riga = () => T(() => { window.__tesseract.aggMancaTop(); const b = document.querySelector('#srt-manca'), m = window.__tesseract.mancanti(); return { vis: !!b.getClientRects().length && !b.hidden, txt: b.textContent, pct: m.pct, bigl: m.bigl, nPrev: m.nPrev }; });
  r = await riga();
  ok(r.vis && r.txt.includes(r.pct + '%') && r.txt.includes('mancano ' + r.bigl) && (!r.nPrev || r.txt.includes(r.nPrev + ' previst')), 'Serie: riga del ciclo visibile con percentuale, bigliettini e previsti «' + r.txt + '»');
  await page.click('#srt-mode [data-m="mar"]');
  ok(!(await riga()).vis, 'Distribuzione: riga del ciclo nascosta');
  await page.click('#srt-mode [data-m="sab"]');
  r = await riga();
  ok(r.vis && r.txt.includes('mancano ' + r.bigl), 'Gruppo unico: riga del ciclo visibile «' + r.txt + '»');
  await page.click('#srt-manca');
  ok(await T(() => /Chi manca alla chiusura del ciclo/.test(document.querySelector('#host').textContent)), 'la riga del ciclo apre la finestra');
  await page.click('#host [data-x]');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(150);
  r = await T(() => { const b = document.querySelector('#srt-manca').getBoundingClientRect(), p = document.querySelector('#par-sab'); return { h: Math.round(b.height), w: Math.round(b.width), top: Math.round(b.top), coll: p.classList.contains('coll'), sotto: p.getBoundingClientRect().top >= b.bottom }; });
  ok(r.h >= 31 && r.w > 300 && r.sotto, 'telefono: riga del ciclo a tutta larghezza sopra i Parametri ' + JSON.stringify(r));
  await page.setViewportSize({ width: 1280, height: 900 });

  ok(errori.length === 0, 'nessun errore nella pagina: ' + errori.join(' | '));
});
