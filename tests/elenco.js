// Comandi dell'elenco (v0.50): eliminazione di una persona con finestra di conferma.
// Solo dati dimostrativi. Uso: node tests/elenco.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.evaluate(() => window.__tesseract.caricaDemo(true));
  // Seleziona una coppia e apre la scheda (compressa all'avvio).
  const ids = await page.evaluate(() => { const t = window.__tesseract, f = t.famiglie().find(x => x.ps.length === 2);
    t.mostra('fratelli'); document.querySelector(`#f-tab tr[data-id="${f.ps[0].id}"]`).click();
    document.querySelector('#split-fr').classList.remove('coll'); return f.ps.map(p => p.id); });
  const [id, idc] = ids;
  const n0 = await page.evaluate(() => window.__tesseract.S.persone.length);
  const bott = () => page.locator(`#detail-body [data-act="elimina"][data-pid="${id}"]`);
  const apri = async () => { await page.click('#detail-body details.mn2 summary'); await bott().click(); };

  // Annulla: nessuna modifica.
  await apri();
  ok(await page.locator('#host .modal h2', { hasText: 'Elimina persona' }).count() === 1, 'finestra di conferma aperta');
  const testo = await page.locator('#host .modal p').innerText();
  const nomi = await page.evaluate(([a, b]) => { const { S } = window.__tesseract; return [S.byId.get(a), S.byId.get(b)].map(p => p.nome + ' ' + p.cognome); }, ids);
  ok(testo.includes(nomi[0]) && testo.includes(nomi[1]) && /coppia viene sciolta/.test(testo), 'il testo nomina la persona e il coniuge: ' + testo);
  await page.click('#cf-n');
  ok(await page.evaluate(() => window.__tesseract.S.persone.length) === n0, 'Annulla: persona non eliminata');
  ok(await page.locator('#host .modal').count() === 0, 'Annulla: finestra chiusa');

  // Conferma: persona eliminata, coniuge singolo.
  if (!(await page.locator('#detail-body details.mn2').getAttribute('open') !== null)) await page.click('#detail-body details.mn2 summary');
  await bott().click();
  await page.click('#cf-y');
  const r = await page.evaluate(([a, b]) => { const { S } = window.__tesseract; return { n: S.persone.length, c: S.byId.has(a), cp: S.byId.get(b).coppiaId }; }, ids);
  ok(r.n === n0 - 1 && !r.c, 'Elimina: persona rimossa');
  ok(r.cp == null, 'Elimina: il coniuge resta come singolo');

  // Annulla (Ctrl + Z): la persona torna.
  await page.evaluate(() => window.__tesseract.annullaDati());
  ok(await page.evaluate(a => window.__tesseract.S.byId.has(a), id), 'annullamento: persona ripristinata');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
