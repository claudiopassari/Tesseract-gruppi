// v0.99 (lotto 25): Sorteggio al telefono. In verticale Sorteggia e Pubblica restano leggibili e Ribilancia è nel menu «Altro»;
// in orizzontale la navigazione sta in una colonna a sinistra, i comandi in una colonna a destra e il gruppo estratto si vede.
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const ev = f => page.evaluate(f);
  const vista = async t => { await page.evaluate(t => document.querySelector(`.nv[data-tab="${t}"]`).click(), t); await page.waitForTimeout(150); };
  const tipo = async m => { await page.evaluate(m => document.querySelector(`#srt-mode [data-m="${m}"]`).click(), m); await page.waitForTimeout(150); };
  const barra = () => ev(() => {
    const r = id => { const e = document.getElementById(id); const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, vis: e.getClientRects().length > 0, ovf: e.scrollWidth > e.clientWidth + 1 }; };
    const t = document.querySelector('#p-sorteggio>.bar2[role=toolbar]').getBoundingClientRect();
    return { go: r('b-go'), cal: r('b-cal'), bil: r('b-bil'), altro: r('b-altro'), undo: r('b-undo'), bar: { x: t.x, y: t.y, w: t.width, r: t.right }, vw: innerWidth, sw: document.documentElement.scrollWidth };
  });

  await ev(() => window.__tesseract.caricaDemo(true));

  // Verticale, 390×844.
  await page.setViewportSize({ width: 390, height: 844 });
  await vista('sorteggio');
  for (const m of ['sab', 'mar']) {
    await tipo(m);
    await page.click('#b-go'); await page.waitForTimeout(400);
    const b = await barra();
    c.ok(!b.go.ovf && !b.cal.ovf && b.go.w >= 90 && b.cal.w >= 90, `verticale ${m}: Sorteggia e Pubblica con l'etichetta intera: ${JSON.stringify([b.go, b.cal])}`);
    c.ok(!b.bil.vis && b.altro.vis && b.undo.vis, `verticale ${m}: Ribilancia nascosto, Annulla e Altro visibili`);
    c.ok(b.altro.x + b.altro.w <= b.vw + 1 && b.sw <= b.vw, `verticale ${m}: la barra non esce dallo schermo`);
    c.ok([b.go, b.undo, b.cal, b.altro].every(x => x.h >= 44 && x.w >= 44), `verticale ${m}: comandi da almeno 44 px`);
  }
  await page.click('#b-altro'); await page.waitForTimeout(150);
  c.ok(await ev(() => !!document.querySelector('.pop.alt [data-b="b-bil"]')), 'verticale: Ribilancia nel menu «Altro»');
  await page.keyboard.press('Escape'); await page.mouse.click(200, 300);
  // Bersagli dell'intestazione.
  const hd = await ev(() => ['btn-notif', 'btn-info', 'ind'].map(id => { const b = document.getElementById(id).getBoundingClientRect(); return Math.min(b.width, b.height); }));
  c.ok(hd.every(x => x >= 44), 'verticale: icone dell\'intestazione da 44 px: ' + hd);

  // Orizzontale, 750×340 (iPhone 13 con le barre del browser).
  await page.setViewportSize({ width: 750, height: 340 });
  await page.waitForTimeout(200);
  await tipo('sab');
  await page.click('#b-go'); await page.waitForTimeout(400);
  const o = await ev(() => {
    const ra = document.querySelector('.rail').getBoundingClientRect(), nv = document.querySelector('.nv[data-tab="impostazioni"]').getBoundingClientRect();
    const t = document.querySelector('#p-sorteggio>.bar2[role=toolbar]').getBoundingClientRect();
    const u = document.querySelector('#p-sorteggio .uchip'); const ub = u ? u.getBoundingClientRect() : null;
    return { rail: { x: ra.x, w: ra.width, h: ra.height }, nvb: nv.bottom, tb: { x: t.x, r: t.right, y: t.y, h: t.height }, u: ub && { y: ub.y, r: ub.right }, vh: innerHeight, vw: innerWidth };
  });
  c.ok(o.rail.x === 0 && o.rail.w < 70 && o.nvb <= o.vh, 'orizzontale: navigazione in colonna a sinistra: ' + JSON.stringify(o.rail));
  c.ok(o.tb.r <= o.vw + 1 && o.tb.x > o.vw * .7 && o.tb.h < o.vh, 'orizzontale: comandi in colonna a destra: ' + JSON.stringify(o.tb));
  c.ok(o.u && o.u.y < o.vh - 30 && o.u.r <= o.tb.x, 'orizzontale: il primo nome del gruppo è visibile, a sinistra dei comandi: ' + JSON.stringify(o.u));
  // La colonna dei comandi resta ferma mentre scorrono i gruppi.
  await ev(() => { document.getElementById('content').scrollTop = 400; });
  await page.waitForTimeout(100);
  const y2 = await ev(() => document.getElementById('b-go').getBoundingClientRect().y);
  c.ok(y2 >= 0 && y2 < 120, 'orizzontale: Sorteggia resta visibile scorrendo: ' + y2);
  // Bozze: senza comandi, una sola colonna.
  await tipo('bz');
  const bz = await ev(() => getComputedStyle(document.getElementById('p-sorteggio')).gridTemplateColumns.split(' ').length);
  c.ok(bz === 1, 'orizzontale: nelle Bozze nessuna colonna vuota dei comandi');
  // Altre pagine: la navigazione resta a sinistra.
  await vista('fratelli');
  c.ok(await ev(() => document.querySelector('.rail').getBoundingClientRect().x === 0 && document.querySelector('.rail').getBoundingClientRect().width < 70), 'orizzontale: Elenco con la navigazione a sinistra');

  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
