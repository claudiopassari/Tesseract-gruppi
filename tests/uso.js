// Contatori d'uso (v0.87): solo sul dispositivo, nessun invio, nessun dato personale; accessi, minuti,
// ore, schede, comandi; interruttore, esportazione, azzeramento, ultimi 90 giorni.
// Solo dati dimostrativi. Uso: node tests/uso.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(),
  ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  const richieste = [];
  page.on('request', r => {
    if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) richieste.push(r.url());
  });
  await T(() => {
    window.__tesseract.caricaDemo(true);
    window.__tesseract.mostra('sorteggio');
  });
  await page.waitForTimeout(200);
  await T(() => document.querySelector('#b-go').click());
  await T(() => document.querySelector('#b-go').click());
  await page.waitForTimeout(200);
  let s = await T(() => window.__tesseract.usoSomma(7));
  ok(s.s === 1 && s.gg === 1, 'un accesso e un giorno di uso ' + JSON.stringify({ s: s.s, gg: s.gg }));
  ok(s.f.sorteggio === 2, 'due sorteggi contati');
  ok(s.f['v.sorteggio'] >= 1, 'scheda Sorteggio contata');
  ok((s.t.pc || 0) + (s.t.tel || 0) === 1, 'tipo di dispositivo contato');

  // Minuto attivo: conta solo con un'azione negli ultimi 2 minuti
  await page.mouse.click(5, 5);
  await T(() => window.__tesseract.usoMinuto());
  s = await T(() => window.__tesseract.usoSomma(7));
  ok(s.m === 1 && s.h[new Date().getHours()] === 1, 'minuto attivo e ora del giorno');

  // Nessun dato personale nella memoria del dispositivo
  const raw = await T(() => localStorage.getItem('tesseract.uso'));
  const nomi = await T(() => window.__tesseract.S.persone.map(p => p.cognome).filter(Boolean));
  ok(raw && !nomi.some(n => raw.includes(n)), 'nessun nome nei conteggi');
  ok(!/\d{4}-\d\d-\d\dT|@|tel/.test(raw.replace(/"t":\{"(pc|tel)"/g, '')), 'solo giorni e numeri');

  // Conservazione: giorni oltre 90 tolti
  await T(() => {
    const u = JSON.parse(localStorage.getItem('tesseract.uso'));
    u.g['2000-01-01'] = { s: 5, m: 0, h: [], f: {}, t: {} };
    localStorage.setItem('tesseract.uso', JSON.stringify(u));
    window.__tesseract.usoConta('menu');
  });
  ok(await T(() => !JSON.parse(localStorage.getItem('tesseract.uso')).g['2000-01-01']), 'giorni oltre i 90 tolti');

  // Impostazioni
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.waitForTimeout(200);
  const txt = await T(() => document.querySelector('#i-uso').textContent);
  ok(/Uso del programma/.test(txt) && /Sorteggi\s*2/.test(txt) && /Tempo attivo/.test(txt), 'riquadro nelle Impostazioni');
  ok(/Sorteggio/.test(txt) && /Schede aperte/.test(txt), 'schede aperte elencate');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#uso-esp')]);
  ok(/tesseract-uso\.json/.test(dl.suggestedFilename()), 'esportazione volontaria in .json');

  // Interruttore: spento non conta
  await page.click('#uso-on');
  await T(() => window.__tesseract.usoConta('sorteggio'));
  s = await T(() => window.__tesseract.usoSomma(7));
  ok(s.f.sorteggio === 2, 'spento non conta');
  await page.click('#uso-on');

  // Azzera con conferma
  await page.click('#uso-az');
  await page.click('#cf-y');
  await page.waitForTimeout(100);
  s = await T(() => window.__tesseract.usoSomma(0));
  ok(s.gg === 0, 'azzerato');
  ok(await T(() => document.querySelector('#uso-on').checked), 'l’interruttore resta acceso dopo l’azzeramento');

  ok(!richieste.length, 'nessuna richiesta esterna: ' + richieste.join(' '));
  ok(!errori.length, 'nessun errore JS: ' + errori.join(' | '));
});
