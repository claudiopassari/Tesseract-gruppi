// Luogo «Case dei fratelli» (v0.79.1): luogo senza indirizzo, casa scritta nell'evento, compatibilità e fusione.
// Solo dati inventati. Uso: node tests/case.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  // File precedente: i luoghi non hanno il campo e restano luoghi normali.
  const r0 = await page.evaluate(() => { const t = window.__tesseract;
    t.caricaDati({ versione: 3, persone: [], luoghi: [{ id: 1, nome: 'Sala', ind: 'Via di prova 1, Milano', lat: 45.4, lng: 9.1 }] });
    const a = t.S.luoghi[0].casa;
    const l = t.luogoCasaAggiungi(), due = t.luogoCasaAggiungi();
    const f = t.datiFile().luoghi, rem = t.daFile(JSON.parse(JSON.stringify(t.datiFile()))).luoghi;
    return { a, l: l && { nome: l.nome, ind: l.ind, lat: l.lat, casa: l.casa }, due, f: f.map(x => x.casa), rem: rem.map(x => x.casa), n: t.S.luoghi.length }; });
  ok(r0.a === false, 'file precedente: luogo normale (casa: false)');
  ok(r0.l && r0.l.nome === 'Case dei fratelli' && r0.l.ind === '' && r0.l.lat === null && r0.l.casa === true, 'luogo «Case dei fratelli» senza indirizzo né posizione');
  ok(r0.due === null && r0.n === 2, 'un solo luogo «Case dei fratelli»');
  ok(JSON.stringify(r0.f) === '[false,true]' && JSON.stringify(r0.rem) === '[false,true]', 'campo salvato nel file e letto dalla fusione ' + JSON.stringify(r0));

  // Riconoscimento del testo del luogo.
  const r1 = await page.evaluate(() => { const t = window.__tesseract;
    return { a: !!t.luogoCasaDi('Case dei fratelli'), b: t.luogoCasaTesto('Case dei fratelli: Casa Bianchi'), c: !!t.luogoCasaDi('Case dei fratellini'),
      d: t.luogoTesto(t.S.luoghi[1]), e: t.portLuogo('Case dei fratelli: Casa Bianchi'), f: t.portLuogo('Altro posto') }; });
  ok(r1.a && r1.b === 'Casa Bianchi' && !r1.c, 'testo del luogo riconosciuto ' + JSON.stringify(r1));
  ok(r1.d === 'Case dei fratelli' && r1.e === 'Case dei fratelli: Casa Bianchi' && r1.f === '', 'portale: luogo nelle case mostrato con la casa');

  // Evento: scelta del luogo, campo della casa, testo salvato e riaperto.
  await page.evaluate(() => window.__tesseract.apriEvento(null, { tipo: 'altro', titolo: 'Prova', data: '2027-01-10' }));
  await page.waitForSelector('#ev-luogo');
  ok(await page.isHidden('#ev-casa-w'), 'evento: campo della casa nascosto con un luogo normale');
  await page.selectOption('#ev-luogo', 'Case dei fratelli');
  ok(await page.isVisible('#ev-casa-w'), 'evento: campo della casa visibile');
  await page.fill('#ev-casa', '  Casa   Bianchi ');
  ok(await page.evaluate(() => window.__tesseract.luogoLeggi('ev')) === 'Case dei fratelli: Casa Bianchi', 'evento: luogo con la casa');
  await page.fill('#ev-casa', '');
  ok(await page.evaluate(() => window.__tesseract.luogoLeggi('ev')) === 'Case dei fratelli', 'evento: luogo senza casa');
  await page.selectOption('#ev-luogo', '__alt');
  ok(await page.isHidden('#ev-casa-w') && await page.isVisible('#ev-alt-w'), 'evento: «Altro luogo…» nasconde la casa');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { const s = document.querySelector('#scr'); if (s) s.remove(); });
  await page.evaluate(() => { const t = window.__tesseract;
    t.S.eventi.push({ id: 'cs1', tipo: 'altro', titolo: 'Prova', inizio: '2027-01-11T21:00', fine: '2027-01-11T23:00', luogo: 'Case dei fratelli: Casa Rossi', descrizione: '' });
    t.apriEvento('cs1'); });
  await page.waitForSelector('#ev-luogo');
  const ri = await page.evaluate(() => ({ v: document.querySelector('#ev-luogo').value, c: document.querySelector('#ev-casa').value, alt: document.querySelector('#ev-alt-w').hidden }));
  ok(ri.v === 'Case dei fratelli' && ri.c === 'Casa Rossi' && ri.alt, 'evento riaperto: luogo e casa ripresi ' + JSON.stringify(ri));
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
