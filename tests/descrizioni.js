// v0.53: descrizioni al passaggio (comparsa dopo 0,6 s, scomparsa, posizione, tastiera, tocco, interruttore).
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore();
const TABS = ['dashboard', 'fratelli', 'mappa', 'sorteggio', 'calendario', 'abbinamenti', 'impostazioni'];

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.evaluate(() => window.__tesseract.caricaDemo && window.__tesseract.caricaDemo());
  const visibile = () => page.evaluate(() => { const t = document.getElementById('tip'); return !!t && !t.hidden; });
  const testo = () => page.evaluate(() => document.getElementById('tip').textContent);

  // Nessun title nativo residuo e voci completate presenti, scheda per scheda.
  const mancanti = new Set(), trovate = new Set();
  let residui = 0, senzaNome = [];
  for (const t of TABS) {
    if (t === 'abbinamenti') await page.evaluate(() => window.__tesseract.mostra('abbinamenti')); else await page.click(`.nv[data-tab="${t}"]`);  // v0.69.1: Abbinamenti fuori dalla barra
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const M = window.__tesseract.TIP_MAPPA, ok = [], no = [];
      M.forEach(([sel]) => document.querySelectorAll(sel).forEach(e => { if (!e.getClientRects().length) return; (e.hasAttribute('data-tip') || e.closest('[data-tip]') ? ok : no).push(sel); }));
      const nome = [...document.querySelectorAll('button[data-tip]')].filter(b => b.getClientRects().length && !(b.textContent || '').trim() && !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby')).map(b => b.outerHTML.slice(0, 80));
      return { residui: document.querySelectorAll('[title]').length, ok, no, nome };
    });
    residui += r.residui; r.ok.forEach(x => trovate.add(x)); r.no.forEach(x => mancanti.add(x)); senzaNome.push(...r.nome);
  }
  c.ok(residui === 0, 'nessun attributo title residuo: ' + residui);
  c.ok(mancanti.size === 0, 'voci completate senza descrizione: ' + [...mancanti].join(' | '));
  c.ok(trovate.size >= 60, 'voci completate trovate nelle schede: ' + trovate.size);
  c.ok(senzaNome.length === 0, 'pulsanti con sola icona hanno un nome accessibile: ' + senzaNome.join(' | '));

  // title assegnato dal codice dopo l'avvio: convertito.
  const conv = await page.evaluate(async () => { const b = document.querySelector('.nv[data-tab="mappa"]'); b.title = 'Prova'; await new Promise(r => setTimeout(r, 0)); const x = [b.hasAttribute('title'), b.getAttribute('data-tip')]; b.setAttribute('data-tip', 'Mappa delle case e dei luoghi della celebrazione'); return x; });
  c.ok(conv[0] === false && conv[1] === 'Prova', 'title assegnato dal codice diventa data-tip');

  // Scorciatoia in kbd.
  const tt = await page.evaluate(() => [window.__tesseract.tipTesto(Object.assign(document.createElement('b'), { innerHTML: '' }, {})), (() => { const e = document.createElement('b'); e.setAttribute('data-tip', 'Annulla (Ctrl+Z)'); return window.__tesseract.tipTesto(e); })()]);
  c.ok(tt[1].x === 'Annulla' && tt[1].k === 'Ctrl+Z', 'scorciatoia fra parentesi separata in kbd');

  // Comparsa dopo 0,6 s e non prima.
  await page.click('.nv[data-tab="fratelli"]'); await page.mouse.move(700, 450); await page.waitForTimeout(200);
  const nav = await page.locator('.nv[data-tab="mappa"]').boundingBox();
  await page.mouse.move(nav.x + nav.width / 2, nav.y + nav.height / 2);
  await page.waitForTimeout(350);
  c.ok(!(await visibile()), 'non compare prima di 0,6 s');
  await page.waitForTimeout(450);
  c.ok(await visibile(), 'compare dopo 0,6 s');
  c.ok(/Mappa delle case/.test(await testo()) && await page.evaluate(() => document.querySelector('#tip kbd').textContent === 'F3'), 'testo e tasto F3');
  c.ok(await page.evaluate(() => document.querySelector('.nv[data-tab="mappa"]').getAttribute('aria-describedby') === 'tip'), 'aria-describedby durante la comparsa');

  // Passaggio immediato all'elemento vicino.
  const nav2 = await page.locator('.nv[data-tab="sorteggio"]').boundingBox();
  await page.mouse.move(nav2.x + nav2.width / 2, nav2.y + nav2.height / 2);
  await page.waitForTimeout(80);
  c.ok(await visibile() && /Sorteggio dei gruppi/.test(await testo()), 'elemento vicino: compare senza nuova attesa');

  // Esc la nasconde.
  await page.keyboard.press('Escape');
  c.ok(!(await visibile()), 'Esc la nasconde');

  // Il clic la nasconde e non la ripropone finché il mouse resta sull'elemento.
  await page.mouse.move(700, 450); await page.waitForTimeout(500);
  await page.mouse.move(nav.x + nav.width / 2, nav.y + nav.height / 2); await page.waitForTimeout(750);
  c.ok(await visibile(), 'ricompare dopo la sosta');
  await page.mouse.down(); await page.mouse.up();
  c.ok(!(await visibile()), 'il clic la nasconde');
  await page.mouse.move(nav.x + nav.width / 2 + 3, nav.y + nav.height / 2 + 1); await page.waitForTimeout(750);
  c.ok(!(await visibile()), 'dopo il clic non ricompare sullo stesso elemento');

  // Posizione: sopra se sotto manca lo spazio, sotto altrimenti.
  const pos = await page.evaluate(async () => {
    const mk = (css, t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'x'; b.style.cssText = 'position:fixed;z-index:5000;' + css; b.setAttribute('data-tip', t); document.body.appendChild(b); return b; };
    const giu = mk('bottom:2px;left:300px', 'Descrizione in fondo allo schermo'), su = mk('top:120px;left:300px', 'Descrizione in alto');
    return [giu.getBoundingClientRect().toJSON(), su.getBoundingClientRect().toJSON()];
  });
  const sosta = async r => { await page.mouse.move(5, 450); await page.waitForTimeout(500); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.waitForTimeout(750); return page.evaluate(() => document.getElementById('tip').getBoundingClientRect().toJSON()); };
  const tg = await sosta(pos[0]);
  c.ok(tg.bottom <= pos[0].top && tg.top >= 0, 'sopra quando sotto non c\'è spazio');
  const ts = await sosta(pos[1]);
  c.ok(ts.top >= pos[1].bottom, 'sotto quando c\'è spazio');

  // Tastiera: al fuoco visibile compare dopo la stessa attesa.
  await page.click('.nv[data-tab="fratelli"]');
  await page.mouse.move(5, 450); await page.waitForTimeout(500);
  await page.focus('#f-q'); await page.waitForTimeout(300);
  c.ok(!(await visibile()), 'fuoco: non prima di 0,6 s');
  await page.waitForTimeout(450);
  c.ok(await visibile() && /Filtra l'elenco/.test(await testo()), 'fuoco da tastiera: compare');
  await page.keyboard.type('x');
  c.ok(!(await visibile()), 'scrivendo scompare');
  await page.fill('#f-q', ''); await page.evaluate(() => document.activeElement.blur());

  // Pressione prolungata (tocco): compare e il clic non attiva il comando.
  const tocco = await page.evaluate(async () => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'T'; b.style.cssText = 'position:fixed;top:300px;left:300px;z-index:5000'; b.setAttribute('data-tip', 'Prova del tocco'); document.body.appendChild(b);
    let clic = 0; b.addEventListener('click', () => clic++);
    const ev = t => b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', clientX: 305, clientY: 305 }));
    ev('pointerdown'); await new Promise(r => setTimeout(r, 750)); const vis = !document.getElementById('tip').hidden;
    ev('pointerup'); b.click();
    ev('pointerdown'); await new Promise(r => setTimeout(r, 100)); ev('pointerup'); b.click();
    return { vis, clic };
  });
  c.ok(tocco.vis, 'pressione prolungata: compare');
  c.ok(tocco.clic === 1, 'pressione prolungata non attiva il comando, tocco breve sì: ' + tocco.clic);

  // Interruttore nelle Impostazioni.
  await page.click('.nv[data-tab="impostazioni"]'); await page.waitForTimeout(200);
  c.ok(await page.isChecked('#i-tip'), 'interruttore attivo di default');
  await page.evaluate(() => { const i = document.getElementById('i-tip'); i.checked = false; i.dispatchEvent(new Event('change')); });
  c.ok(await page.evaluate(() => window.__tesseract.tipAttivo() === false && localStorage.getItem('tesseract.descrizioni') === 'false'), 'interruttore salvato sul dispositivo');
  const nav3 = await page.locator('.nv[data-tab="mappa"]').boundingBox();
  await page.mouse.move(5, 450); await page.waitForTimeout(500);
  await page.mouse.move(nav3.x + nav3.width / 2, nav3.y + nav3.height / 2); await page.waitForTimeout(800);
  c.ok(!(await visibile()), 'disattivate: non compaiono');
  await page.reload(); await page.waitForFunction(() => window.__tesseract && document.querySelector('#ma-n')); await page.click('#ma-n');
  c.ok(!(await page.isChecked('#i-tip')), 'interruttore ricordato dopo il riavvio');

  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
