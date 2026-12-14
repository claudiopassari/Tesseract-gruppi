// Calendario, più eventi in una volta (v0.82.1): «Ripeti», modifica multipla, vista «Due mesi». Solo dati dimostrativi.
// Uso: node tests/calendario-multi.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => window.__tesseract.caricaDemo(true));
  const T = (f, a) => page.evaluate(f, a);

  // Date delle ripetizioni.
  const d = await T(() => { const r = window.__tesseract.ripDate;
    return { s1: r('2027-01-07', 'sett', 1, 4), s2: r('2027-01-07', 'sett', 2, 3), mg: r('2027-01-31', 'mg', 1, 3), ms: r('2027-01-14', 'ms', 1, 2) }; });
  ok(d.s1.join() === '2027-01-14,2027-01-21,2027-01-28,2027-02-04', 'ogni settimana ' + d.s1);
  ok(d.s2.join() === '2027-01-21,2027-02-04,2027-02-18', 'ogni 2 settimane ' + d.s2);
  ok(d.mg.join() === '2027-03-31,2027-05-31,2027-07-31', 'ogni mese, stesso giorno: saltati i mesi senza il 31 ' + d.mg);
  ok(d.ms.join() === '2027-02-11,2027-03-11', 'ogni mese, secondo giovedì ' + d.ms);

  // Evento senza gruppi, già presente in una delle date.
  await T(() => { const S = window.__tesseract.S; S.eventi = S.eventi.filter(e => !e.inizio.startsWith('2027-01'));
    const ev = (id, k) => ({ id, tipo: 'altro', titolo: 'Prova ripeti', inizio: k + 'T20:30', fine: k + 'T22:00', luogo: 'Sala', descrizione: 'Testo', membri: [], app: true, cs: '3', ss: '' });
    S.eventi.push(ev('tr1', '2027-01-07'), ev('tr2', '2027-01-14'));
    S.eventi.push({ id: 'tr3', tipo: 'sabato', titolo: 'Eucaristia', inizio: '2027-01-09T21:00', fine: '2027-01-09T23:00', luogo: 'Sala', descrizione: '', membri: [1], unita: [[1]], app: true, cs: '', ss: '' }); });
  await T(() => window.__tesseract.apriEvento('tr3'));
  await page.waitForSelector('#ev-ok');
  ok(!(await page.$('#ev-rip')), 'evento con i gruppi: niente «Ripeti»');
  await T(() => window.__tesseract.apriEvento('tr1'));
  await page.waitForSelector('#ev-rip');
  await page.click('#ev-rip');
  await page.waitForSelector('#rp-l');
  await page.fill('#rp-n', '3');
  await page.waitForFunction(() => document.querySelectorAll('#rp-l input').length === 3);
  const l = await T(() => [...document.querySelectorAll('#rp-l input')].map(x => x.value + ':' + x.checked));
  ok(l.join() === '2027-01-14:false,2027-01-21:true,2027-01-28:true', 'date proposte, quella già presente non spuntata ' + l);
  ok(await page.textContent('#rp-ok') === 'Crea 2 eventi', 'pulsante con il numero di eventi');
  await page.click('#rp-ok');
  await page.click('#cnf [data-r="si"]');
  await page.waitForFunction(() => window.__tesseract.S.eventi.filter(e => e.titolo === 'Prova ripeti').length === 4);
  const r = await T(() => window.__tesseract.S.eventi.filter(e => e.titolo === 'Prova ripeti' && !['tr1', 'tr2'].includes(e.id))
    .map(e => ({ i: e.inizio, f: e.fine, l: e.luogo, d: e.descrizione, cs: e.cs, id: e.id })).sort((a, b) => a.i.localeCompare(b.i)));
  ok(r.length === 2 && r[0].i === '2027-01-21T20:30' && r[1].f === '2027-01-28T22:00' && r.every(x => x.l === 'Sala' && x.d === 'Testo' && x.cs === '3'), 'eventi creati con orario, luogo, descrizione e colore ' + JSON.stringify(r));
  ok(new Set(r.map(x => x.id)).size === 2, 'ogni ripetizione è un evento a sé');

  // Modifica multipla dalla barra della selezione.
  await T(() => { const t = window.__tesseract; t.mostra('calendario'); t.S.cal.vista = 'mese'; t.S.cal.mese = new Date('2027-01-15T12:00:00'); t.rendiCal(); });
  await page.click('#c-sel');
  ok(await page.isDisabled('#c-mod'), '«Modifica…» disattivato senza selezione');
  await page.click('[data-e="tr1"]');
  await page.click('[data-e="tr2"]');
  await page.click('#c-mod');
  await page.waitForSelector('#mm-ok');
  ok(await page.isDisabled('#mm-ok'), 'nessun campo spuntato: «Applica» disattivato');
  await page.fill('#mm-ini', '19:00');
  await page.fill('#mm-fin', '21:15');
  ok(await page.isChecked('#mm-ora-on') && !(await page.isChecked('#mm-tit-on')), 'il campo cambiato si spunta da solo');
  await page.click('#mm-ok');
  await page.click('#cf-y');
  await page.waitForFunction(() => window.__tesseract.S.eventi.find(e => e.id === 'tr2').inizio.endsWith('19:00'));
  const m = await T(() => ['tr1', 'tr2', 'tr3'].map(id => { const e = window.__tesseract.S.eventi.find(x => x.id === id); return [e.inizio, e.fine, e.titolo, e.luogo].join('|'); }));
  ok(m[0] === '2027-01-07T19:00|2027-01-07T21:15|Prova ripeti|Sala' && m[1] === '2027-01-14T19:00|2027-01-14T21:15|Prova ripeti|Sala', 'orario cambiato, titolo e luogo invariati ' + m);
  ok(m[2] === '2027-01-09T21:00|2027-01-09T23:00|Eucaristia|Sala', 'evento non selezionato invariato');
  const o = await T(() => { const t = window.__tesseract, e = t.S.eventi.find(x => x.id === 'tr3'); return t.calModOggetto(e, { titolo: 'Nuovo', cs: '', ss: '' }); });
  ok(o.titolo === 'Nuovo' && JSON.stringify(o.unita) === '[[1]]' && o.inizio === '2027-01-09T21:00', 'evento con i gruppi: gruppi e data conservati');

  // Vista «Due mesi».
  await page.click('#c-sel');
  await page.click('#c-vista [data-v="due"]');
  ok(await page.$$eval('.cal2 .cal2m', l => l.length) === 2, 'due mesi accostati');
  ok(/^gen – feb 2027$/.test(await page.textContent('#c-tit')), 'titolo con i due mesi');
  const y = await page.$$eval('.cal2 .cal2m', l => l.map(x => x.getBoundingClientRect().y));
  ok(Math.abs(y[0] - y[1]) < 2, 'su PC i mesi stanno affiancati');
  const by = await page.$$eval('#c-nuovo, #c-sel, #c-altro', l => l.map(x => Math.round(x.getBoundingClientRect().y)));
  ok(new Set(by).size === 1, 'barra del Calendario su una riga anche con due mesi ' + by);
  ok(await T(() => { const t = window.__tesseract, m = t.S.cal.mese; t.S.cal.mese = new Date(2026, 11, 1); const x = t.calDueTit(); t.S.cal.mese = m; return x; }) === 'dic 2026 – gen 2027', 'titolo tra due anni');
  await page.click('#c-next');
  ok(/^feb – mar 2027$/.test(await page.textContent('#c-tit')), 'avanti di un mese');
  await page.click('#c-sel');
  ok(await page.textContent('#c-selall') === 'Seleziona tutti dei due mesi', 'selezione su entrambi i mesi');
  await page.click('#c-sel');
  await page.setViewportSize({ width: 390, height: 844 });
  const y2 = await page.$$eval('.cal2 .cal2m', l => l.map(x => x.getBoundingClientRect().y));
  ok(y2[1] > y2[0] + 100, 'al telefono i mesi stanno in colonna');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
