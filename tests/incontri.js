// Nomi degli incontri al posto dei giorni (v0.68.4): con nomi e giorni diversi da quelli predefiniti, nessun testo visibile, descrizione o
// finestra del programma nomina «sabato» o «martedì» (salvo la scelta del giorno nelle Impostazioni); valori iniziali coerenti con i
// nomi predefiniti. Solo dati dimostrativi. Uso: node tests/incontri.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
const GIORNI = /\b(sabat[oi]|marted[iì])\b/i;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);

  // 1. Valori iniziali (prima dell'applicazione delle Impostazioni): nomi predefiniti, nessun giorno.
  let r = await T(() => [...document.querySelectorAll('[data-inc]')].map(e => e.textContent));
  ok(r.length > 0 && r.every(x => !/\b(sabat[oi]|marted[iì])\b/i.test(x)), 'testi con data-inc senza giorni: ' + r.join(' | '));
  r = await T(() => { const t = window.__tesseract; return [t.normInc({}).sab.nome, t.normInc({}).mar.nome]; });
  ok(JSON.stringify(r) === '["Eucaristia","Parola"]', 'nomi predefiniti Eucaristia e Parola');

  // 2. Nomi e giorni diversi: nessun giorno nei testi visibili delle schede, nelle descrizioni e nelle finestre del sorteggio.
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.S.impost.inc = t.normInc({ sab: { nome: 'Messa', dow: 0 }, mar: { nome: 'Catechesi', dow: 4 } }); t.aggInc(true); });
  for (const v of ['fratelli', 'sorteggio', 'abbinamenti', 'mappa']) {
    await T(v => window.__tesseract.mostra(v), v);
    await page.waitForTimeout(150);
    r = await T(() => (document.body.innerText.match(/.{0,40}\b(sabat[oi]|marted[iì])\b.{0,30}/gi) || []));
    ok(r.length === 0, `scheda ${v}: nessun giorno nel testo ` + JSON.stringify(r));
  }
  await T(() => window.__tesseract.mostra('sorteggio'));
  for (const m of ['sab', 'mar']) {
    await page.click(`#srt-mode [data-m="${m}"]`);
    await page.click('#b-info');
    r = await T(() => document.querySelector('#host').innerText);
    ok(r.length > 50 && !GIORNI.test(r) && (/Messa/.test(r) || /Catechesi/.test(r)), `«Come funziona il sorteggio» (${m}): nomi scelti, nessun giorno`);
    await T(() => { document.querySelector('#host').innerHTML = ''; });
  }
  r = await T(() => [...document.querySelectorAll('[data-tip],[title],[aria-label],[placeholder]')].map(e => [e.getAttribute('data-tip'), e.title, e.getAttribute('aria-label'), e.getAttribute('placeholder')].join(' ')).filter(x => /\b(sabat[oi]|marted[iì])\b/i.test(x)));
  ok(r.length === 0, 'descrizioni ed etichette senza giorni ' + JSON.stringify(r.slice(0, 5)));
  r = await T(() => { const t = window.__tesseract; return [document.querySelector('[data-inc="dispS"]').textContent, document.querySelector('[data-inc="fonte-tutti"]').textContent]; });
  ok(JSON.stringify(r) === '["Disp. Messa","Messa e Catechesi"]', 'etichette con i nomi scelti ' + JSON.stringify(r));
  await T(() => window.__tesseract.apriMancanti());
  r = await T(() => document.querySelector('#host').innerText);
  ok(/«Messa»/.test(r) && !GIORNI.test(r), '«Chi manca alla chiusura del ciclo» con il nome scelto');

  ok(errori.length === 0, 'nessun errore nella pagina: ' + errori.join(' | '));
});
