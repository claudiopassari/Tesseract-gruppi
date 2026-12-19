// Luogo «Nelle case» (v0.79.1, «Case dei fratelli» fino alla v0.83): luogo senza indirizzo, casa scritta nell'evento, compatibilità e fusione.
// Solo dati inventati. Uso: node tests/case.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  // File precedente: i luoghi non hanno il campo e restano luoghi normali; v0.84: «Nelle case» aggiunto (id fisso 9999), non duplicabile.
  const r0 = await page.evaluate(() => { const t = window.__tesseract;
    t.caricaDati({ versione: 3, persone: [], luoghi: [{ id: 1, nome: 'Sala', ind: 'Via di prova 1, Milano', lat: 45.4, lng: 9.1 }] });
    const a = t.S.luoghi.find(l => l.id === 1).casa, c0 = t.S.luoghi.find(l => l.casa);
    const due = t.luogoCasaAggiungi();
    const f = t.datiFile().luoghi, rem = t.daFile(JSON.parse(JSON.stringify(t.datiFile()))).luoghi;
    const vec = t.daFile({ luoghi: [{ id: 3, nome: 'Case dei fratelli', casa: true }] }).luoghi;
    return { a, l: c0 && { id: c0.id, nome: c0.nome, ind: c0.ind, lat: c0.lat }, due, f: f.map(x => x.casa), rem: rem.map(x => x.casa), n: t.S.luoghi.length, vec }; });
  ok(r0.a === false, 'file precedente: luogo normale (casa: false)');
  ok(r0.l && r0.l.id === 9999 && r0.l.nome === 'Nelle case' && r0.l.ind === '' && r0.l.lat === null, 'luogo «Nelle case» aggiunto, senza indirizzo né posizione ' + JSON.stringify(r0.l));
  ok(r0.due === null && r0.n === 2, 'un solo luogo «Nelle case»');
  ok(JSON.stringify(r0.f) === '[true,false]' && JSON.stringify(r0.rem) === '[true,false]', 'campo salvato nel file e letto dalla fusione ' + JSON.stringify(r0));
  ok(r0.vec.length === 1 && r0.vec[0].id === 3 && r0.vec[0].nome === 'Nelle case', '«Case dei fratelli» rinominato, stesso identificativo');

  // Riconoscimento del testo del luogo.
  const r1 = await page.evaluate(() => { const t = window.__tesseract;
    return { a: !!t.luogoCasaDi('Nelle case') && !!t.luogoCasaDi('Case dei fratelli'), b: t.luogoCasaTesto('Case dei fratelli: Casa Bianchi'), b2: t.luogoCasaTesto('Nelle case: Casa Verdi'), c: !!t.luogoCasaDi('Nelle casette'),
      d: t.luogoTesto(t.S.luoghi[0]), e: t.portLuogo('Nelle case: Casa Bianchi'), f: t.portLuogo('Altro posto') }; });
  ok(r1.a && r1.b === 'Casa Bianchi' && r1.b2 === 'Casa Verdi' && !r1.c, 'testo del luogo riconosciuto ' + JSON.stringify(r1));
  ok(r1.d === 'Nelle case' && r1.e === 'Nelle case: Casa Bianchi' && r1.f === 'Altro posto', 'portale: luogo nelle case mostrato con la casa, altri luoghi com\'è scritto (v0.92)');

  // Evento: scelta del luogo, campo della casa, testo salvato e riaperto.
  await page.evaluate(() => window.__tesseract.apriEvento(null, { tipo: 'altro', titolo: 'Prova', data: '2027-01-10', luogo: 'Sala, Via di prova 1, Milano' }));
  await page.waitForSelector('#ev-luogo');
  ok(await page.isHidden('#ev-casa-w'), 'evento: campo della casa nascosto con un luogo normale');
  await page.selectOption('#ev-luogo', 'Sala, Via di prova 1, Milano');
  ok(await page.isHidden('#ev-casa-w'), 'evento: campo della casa nascosto con un luogo normale (2)');
  await page.selectOption('#ev-luogo', 'Nelle case');
  ok(await page.isVisible('#ev-casa-w'), 'evento: campo della casa visibile');
  await page.fill('#ev-casa', '  Casa   Bianchi ');
  ok(await page.evaluate(() => window.__tesseract.luogoLeggi('ev')) === 'Nelle case: Casa Bianchi', 'evento: luogo con la casa');
  await page.fill('#ev-casa', '');
  ok(await page.evaluate(() => window.__tesseract.luogoLeggi('ev')) === 'Nelle case', 'evento: luogo senza casa');
  await page.selectOption('#ev-luogo', '__alt');
  ok(await page.isHidden('#ev-casa-w') && await page.isVisible('#ev-alt-w'), 'evento: «Altro luogo…» nasconde la casa');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { const s = document.querySelector('#scr'); if (s) s.remove(); });
  await page.evaluate(() => { const t = window.__tesseract;
    t.S.eventi.push({ id: 'cs1', tipo: 'altro', titolo: 'Prova', inizio: '2027-01-11T21:00', fine: '2027-01-11T23:00', luogo: 'Case dei fratelli: Casa Rossi', descrizione: '' });
    t.apriEvento('cs1'); });
  await page.waitForSelector('#ev-luogo');
  const ri = await page.evaluate(() => ({ v: document.querySelector('#ev-luogo').value, c: document.querySelector('#ev-casa').value, alt: document.querySelector('#ev-alt-w').hidden }));
  ok(ri.v === 'Nelle case' && ri.c === 'Casa Rossi' && ri.alt, 'evento riaperto: luogo e casa ripresi ' + JSON.stringify(ri));
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
