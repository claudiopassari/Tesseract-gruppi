// v0.99.1 (lotto 25): portatile e comandi. Parametri richiudibili in una striscia, gruppi interi, barra in basso coerente con la
// scheda, «Mostra» del Calendario non nero, azioni sul file solo nel menu di «Salva», selettori a due voci, dettagli delle opzioni.
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const ev = f => page.evaluate(f);
  const vista = async t => { await page.evaluate(t => document.querySelector(`.nv[data-tab="${t}"]`).click(), t); await page.waitForTimeout(150); };
  const tipo = async m => { await page.evaluate(m => document.querySelector(`#srt-mode [data-m="${m}"]`).click(), m); await page.waitForTimeout(150); };
  const coll = () => ev(() => document.getElementById('par-mar').classList.contains('coll'));

  await ev(() => window.__tesseract.caricaDemo(true));

  // Portatile: dopo il sorteggio i Parametri si riducono; i gruppi sono interi.
  await page.setViewportSize({ width: 1366, height: 768 });
  await vista('sorteggio');
  await tipo('mar');
  c.ok(!(await coll()), '1366: Parametri aperti prima del sorteggio');
  await page.click('#b-go'); await page.waitForTimeout(400);
  c.ok(await coll(), '1366: Parametri ridotti dopo il sorteggio');
  const g = await ev(() => {
    const p = document.getElementById('par-mar').getBoundingClientRect();
    const cl = [...document.querySelectorAll('.margrid .col .cl')];
    return { pw: p.width, nc: getComputedStyle(document.querySelector('.margrid')).gridTemplateColumns.split(' ').length, tagliati: cl.filter(x => x.scrollHeight > x.clientHeight + 1).length, sovr: (() => { const r = [...document.querySelectorAll('.margrid .col')].map(x => x.getBoundingClientRect()); return r.some((a, i) => r.some((b, j) => i !== j && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)); })() };
  });
  c.ok(g.pw < 50 && g.nc === 3, '1366: striscia stretta e tre colonne di gruppi: ' + JSON.stringify(g));
  c.ok(g.tagliati === 0 && !g.sovr, '1366: ogni gruppo è intero e nessuno copre l\'altro: ' + JSON.stringify(g));
  // Clic sull'intestazione: si riapre; Invio la richiude; Predefiniti non la tocca.
  await page.click('#par-mar>h2', { position: { x: 10, y: 10 } }); await page.waitForTimeout(150);
  c.ok(!(await coll()) && await ev(() => document.querySelector('#par-mar>h2').getAttribute('aria-expanded') === 'true'), '1366: clic sull\'intestazione riapre i Parametri');
  await page.click('#par-mar [data-pdef]'); await page.waitForTimeout(150);
  c.ok(!(await coll()), '1366: «Predefiniti» non richiude i Parametri');
  await page.focus('#par-mar>h2'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  c.ok(await coll(), '1366: Invio sull\'intestazione richiude i Parametri');
  await page.click('#par-mar>h2'); await page.waitForTimeout(150);

  // Monitor: i Parametri restano aperti dopo il sorteggio.
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(300);
  await page.click('#b-go'); await page.waitForTimeout(400);
  c.ok(!(await coll()), '1920: Parametri aperti anche dopo il sorteggio');

  // Barra in basso: niente statistiche del sorteggio nelle Bozze.
  c.ok(await ev(() => /Gruppi:/.test(document.getElementById('ib-pag').textContent)), 'barra in basso: statistiche nella Distribuzione');
  await tipo('bz'); await page.waitForTimeout(150);
  c.ok(await ev(() => !/Gruppi:/.test(document.getElementById('ib-pag').textContent)), 'barra in basso: nessuna statistica nelle Bozze');
  c.ok(await ev(() => [...document.querySelectorAll('#bz-pag button, #bz-pag [data-t]')].some(b => b.textContent.trim() === 'Delle serie') || document.getElementById('bz-pag').textContent.includes('Delle serie')), 'Bozze: filtro «Delle serie»');
  await tipo('mar');

  // Calendario: «Mostra» con una categoria nascosta non è nero come «Pubblica».
  await vista('calendario');
  const cf = await ev(() => { const f = getComputedStyle(document.getElementById('c-filtro')), p = getComputedStyle(document.getElementById('b-cal')); return { on: document.getElementById('c-filtro').classList.contains('on'), f: f.backgroundColor, p: p.backgroundColor, t: document.getElementById('c-filtro').textContent.trim() }; });
  c.ok(cf.on && cf.f !== cf.p && /nascosta/.test(cf.t), 'Calendario: «Mostra» attivo con il colore della selezione: ' + JSON.stringify(cf));

  // Impostazioni: nessuna azione sul file; rimando al menu.
  await vista('impostazioni');
  c.ok(await ev(() => !document.querySelector('#i-file [data-fa="sov"],#i-file [data-fa="bk"],#i-file [data-fa="drive"],#i-file [data-fa="recupera"],#i-file [data-fa="loc"],#i-file [data-fa="copia"],#i-file [data-fa="diag"]')), 'Impostazioni: azioni sul file tolte');
  await page.click('#i-file [data-fa="menu"]'); await page.waitForTimeout(150);
  c.ok(await ev(() => !document.getElementById('menu-file').hidden), 'Impostazioni: «Apri il menu del file» apre il menu di «Salva»');
  await page.mouse.click(700, 500); await page.waitForTimeout(100);

  // Selettori a due voci: la voce accesa segue lo stato.
  const vs = () => ev(() => [...document.querySelectorAll('#menu-vista [data-v].on')].map(b => b.dataset.cmd + b.dataset.v).join(','));
  const v0 = await vs();
  c.ok(/densita0/.test(v0) && /barra[01]/.test(v0) && /dettaglio[01]/.test(v0), 'Aspetto: una voce accesa per selettore: ' + v0);
  await page.click('#menu-vista [data-cmd="densita"][data-v="1"]'); await page.waitForTimeout(100);
  c.ok(await ev(() => document.body.classList.contains('compatta')) && /densita1/.test(await vs()), 'Aspetto: «Compatte» rende compatte le righe');
  await page.click('#menu-vista [data-cmd="densita"][data-v="1"]'); await page.waitForTimeout(100);
  c.ok(await ev(() => document.body.classList.contains('compatta')), 'Aspetto: un secondo clic sulla voce accesa non cambia nulla');
  await page.click('#menu-vista [data-cmd="densita"][data-v="0"]'); await page.waitForTimeout(100);
  c.ok(!(await ev(() => document.body.classList.contains('compatta'))), 'Aspetto: «Comode» torna alle righe comode');

  // Dettagli delle opzioni: chiusi, con vantaggi e limiti nel testo.
  await vista('sorteggio');
  const d = await ev(() => { const x = document.querySelector('#m-abb-d details'); return { c: x && !x.open, t: document.getElementById('m-abb-d').textContent, n: document.querySelectorAll('#par-mar details.opz-x').length }; });
  c.ok(d.c && /Vantaggi/.test(d.t) && d.n >= 3, 'Parametri: vantaggi e limiti dietro «Dettagli», chiusi: ' + JSON.stringify(d));

  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
