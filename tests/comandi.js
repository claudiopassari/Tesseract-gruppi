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

  // v0.99.2: sistema grafico. Contrasto calcolato dei testi dorati e rossi, bersagli, elementi decorativi nascosti.
  const lum = c => { const v = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(x => +x / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ctr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  for (const tema of ['chiaro', 'scuro', 'pergamena', 'scriptorium']) {
    await page.evaluate(t => { document.documentElement.dataset.tema = t; }, tema);
    await vista('calendario');
    const f = await ev(() => { const e = document.querySelector('.cal .dd .fest:not(.civ)'); if (!e) return null; const s = getComputedStyle(e); let b = e.parentElement; while (b && getComputedStyle(b).backgroundColor === 'rgba(0, 0, 0, 0)') b = b.parentElement; return { c: s.color, b: b ? getComputedStyle(b).backgroundColor : 'rgb(255,255,255)', fs: parseFloat(s.fontSize) }; });
    if (f) c.ok(ctr(f.c, f.b) >= 4.5 && f.fs >= 10.5, `${tema}: festività con contrasto ${ctr(f.c, f.b).toFixed(2)} e ${f.fs} px`);
  }
  await page.evaluate(() => { document.documentElement.dataset.tema = 'chiaro'; });
  await vista('dashboard');
  const ds = await ev(() => ({ dk: document.querySelector('.ds-dk') && document.querySelector('.ds-dk').getBoundingClientRect().width, pr: document.querySelector('.ds-pr') && document.querySelector('.ds-pr').getAttribute('role'), go: document.querySelector('.ds-pr .ds-go') && document.querySelector('.ds-pr .ds-go').getAttribute('role') }));
  c.ok(ds.dk >= 24 && ds.pr === null && ds.go === 'button', 'Dashboard: punti da 24 px; riquadro con pulsanti interni non è un pulsante, lo è «Calendario ›»: ' + JSON.stringify(ds));
  await page.focus('.ds-pr .ds-go'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  c.ok(await ev(() => window.__tesseract.S.tab === 'calendario'), 'Dashboard: Invio su «Calendario ›» apre il Calendario');
  await vista('sorteggio');
  c.ok(await ev(() => [...document.querySelectorAll('.grip')].every(g => g.getAttribute('aria-hidden') === 'true') && document.getElementById('sb').getAttribute('aria-hidden') === 'true'), 'maniglie e barra di scorrimento nascoste al lettore di schermo');

  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
