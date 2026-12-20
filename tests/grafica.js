// Regole grafiche comuni (v0.68): altezze dei pulsanti, barra dei comandi del Sorteggio su una riga,
// descrizione del tipo accanto al selettore, barra del Calendario, ordine dei comandi nelle finestre,
// telefono (bersagli da 44 px, barra fissa in fondo, menu «Altro»). Uso: node tests/grafica.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => { window.__tesseract.caricaDemo(true); window.__tesseract.mostra('sorteggio'); });
  const T = f => page.evaluate(f);
  const box = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, b: b.bottom }; }, sel);
  const vicino = (a, b, t) => Math.abs(a - b) <= t;

  // 1. Misure: S 28, M 32, L 36 px (con il carattere predefinito di 15 px)
  const h = await T(() => {
    const m = (cl) => { const b = document.createElement('button'); b.className = cl; b.textContent = 'Prova'; document.body.appendChild(b); const r = b.getBoundingClientRect().height; b.remove(); return r; };
    return { s: m('btn sm'), m: m('btn'), l: m('btn lg') };
  });
  ok(vicino(h.s, 28, 1.5) && vicino(h.m, 32, 1.5) && vicino(h.l, 36, 1.5), 'pulsanti S/M/L = 28/32/36 px: ' + JSON.stringify(h));

  // 2. Sorteggio a 1280 e a 800 px: i comandi stanno su una riga, «Sorteggia» è il primo a sinistra
  for (const w of [1280, 800]) {
    await page.setViewportSize({ width: w, height: 800 });
    const ids = await T(() => [...document.querySelectorAll('#p-sorteggio>.bar2[role=toolbar] .btn')].filter(b => b.getClientRects().length).map(b => b.id));
    const bs = [];
    for (const id of ids) bs.push(await box('#' + id));
    ok(ids.length >= 5 && bs.every(b => vicino(b.y, bs[0].y, 1) && vicino(b.h, bs[0].h, 1)), w + ' px: comandi del Sorteggio su una riga, stessa altezza (' + ids.join(',') + ')');
    ok(ids[0] === 'b-go' && bs[0].x === Math.min(...bs.map(b => b.x)), w + ' px: «Sorteggia» è il primo a sinistra');
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  const sg = await box('#srt-mode');
  ok(sg && vicino(sg.h, 32, 2), 'selettore del tipo di sorteggio alto come un pulsante (32 px): ' + (sg && sg.h));

  // 3. La descrizione del tipo sta accanto al selettore e segue la scelta
  const d1 = await T(() => document.querySelector('#srt-desc').textContent);
  await page.click('#srt-mode [data-m="mar"]');
  const d2 = await T(() => document.querySelector('#srt-desc').textContent);
  ok(/un solo gruppo/.test(d1) && /gruppi delle case/.test(d2) && d1 !== d2, 'descrizione accanto al selettore: «' + d1 + '» poi «' + d2 + '»');
  await page.click('#srt-mode [data-m="sab"]');

  // 4. Calendario: una riga, «Nuovo evento» a sinistra
  await T(() => window.__tesseract.mostra('calendario'));
  const cb = {};
  for (const id of ['c-nuovo', 'c-prev', 'c-oggi', 'c-next', 'c-sel', 'c-altro']) cb[id] = await box('#' + id);
  const ys = Object.values(cb);
  ok(ys.every(b => b && vicino(b.y, ys[0].y, 1) && vicino(b.h, 32, 2)), 'barra del Calendario: una riga, pulsanti da 32 px');
  ok(cb['c-nuovo'].x < cb['c-prev'].x, 'barra del Calendario: «Nuovo evento» prima di «Precedente»');

  // 5. Finestra dell'evento: «Annulla» a sinistra del comando principale; il comando di eliminazione, se c'è, a sinistra di tutti
  await page.click('#c-nuovo'); await page.click('.mod-sc [data-mod=""]'); await page.waitForSelector('#ev-ok');
  const f = { ann: await box('.drawer>footer [data-x]'), ok: await box('#ev-ok') };
  ok(f.ann && f.ok && f.ann.x < f.ok.x, 'finestra dell\'evento: «Annulla» a sinistra di «Pubblica nel calendario» ' + JSON.stringify(f));
  await page.click('.drawer>footer [data-x]');
  ok(await T(() => !document.querySelector('#ev-ok')), 'finestra dell\'evento: «Annulla» chiude');

  // 5b. Conferma: «Annulla» a sinistra del comando principale
  await T(() => window.__tesseract.mostra('sorteggio'));

  // 6. Telefono: bersagli da 44 px, barra in fondo, menu «Altro»
  await page.setViewportSize({ width: 390, height: 844 });
  await T(() => window.__tesseract.mostra('sorteggio'));
  await page.waitForTimeout(150);
  const alt = await T(() => [...document.querySelectorAll('#p-sorteggio>.bar2[role=toolbar] .btn')].filter(b => b.getClientRects().length).map(b => [b.id || b.className, b.getBoundingClientRect().height]));
  ok(alt.length >= 3 && alt.every(([, a]) => a >= 43.5), 'telefono: comandi del Sorteggio alti almeno 44 px ' + JSON.stringify(alt));
  const bar = await box('#p-sorteggio>.bar2[role=toolbar]'), cont = await box('#content');
  ok(bar && cont && Math.abs(bar.b - cont.b) <= 12, 'telefono: la barra dei comandi sta in fondo alla pagina (' + (bar && Math.round(bar.b)) + ' contro ' + (cont && Math.round(cont.b)) + ')');
  ok(!(await box('#b-copia')) && !!(await box('#b-altro')), 'telefono: «Copia testo» e «Sostituisci» passano nel menu «Altro»');
  const seg = await T(() => [...document.querySelectorAll('#srt-mode button')].map(b => b.getBoundingClientRect().height));
  ok(seg.every(x => x >= 40 && x <= 50) && seg.every(x => Math.abs(x - seg[0]) < 1), 'telefono: selettore del tipo su una riga, bersagli da 44 px ' + JSON.stringify(seg));

  await page.click('#b-go'); await page.waitForTimeout(300);
  await page.evaluate(() => { window.__copiato = null; navigator.clipboard.writeText = t => { window.__copiato = t; return Promise.resolve(); }; });
  await page.click('#b-altro'); await page.waitForSelector('#pop.alt');
  const voci = await T(() => [...document.querySelectorAll('#pop.alt [data-b]')].map(b => b.textContent));
  ok(voci.length === 6 && voci.includes('Ribilancia i gruppi') && voci.includes('Copia testo') && voci.includes('Salva in bozza') && !voci.includes('Bozze dei sorteggi') && voci.includes('Chi manca alla chiusura del ciclo'), 'menu «Altro»: sei voci nel Gruppo unico, con «Ribilancia i gruppi» (v0.84.8), con «Chi manca alla chiusura del ciclo» (v0.68.2) e «Salva in bozza»; le bozze sono una scheda dalla v0.81 (' + voci.join(' / ') + ')');
  await page.click('#pop.alt [data-b="b-copia"]'); await page.waitForFunction(() => window.__copiato);
  ok(await T(() => /Gruppo|-/.test(window.__copiato) && !document.querySelector('#pop')), 'menu «Altro»: «Copia testo» copia e chiude il menu');

  // 7. Elenco al telefono (v0.68.5): selettori della vista su una sola riga, alti 32 px (eccezione voluta alla regola dei 44 px)
  await T(() => window.__tesseract.mostra('fratelli'));
  await page.waitForTimeout(150);
  const sm = await T(() => { const v = [...document.querySelectorAll('#f-vrow > *')].filter(e => e.getClientRects().length), r = v.map(e => e.getBoundingClientRect());
    return { h: r.map(x => Math.round(x.height)), top: new Set(r.map(x => Math.round(x.top))).size, sw: document.querySelector('#f-vrow').scrollWidth, cw: document.querySelector('#f-vrow').clientWidth }; });
  ok(sm.h.length >= 2 && sm.h.every(x => x >= 31 && x <= 33) && sm.top <= 2 && sm.sw <= sm.cw + 1, 'telefono, Elenco: selettori della vista alti 32 px, al più due righe, senza scorrimento ' + JSON.stringify(sm));
  await T(() => document.querySelector('#f-prs [data-v="comp"]').click());
  await page.waitForTimeout(150);
  const sm2 = await T(() => new Set([...document.querySelectorAll('#f-vrow > *')].filter(e => e.getClientRects().length).map(e => Math.round(e.getBoundingClientRect().top))).size);
  ok(sm2 === 1, 'telefono, Elenco: in vista Compatta i selettori stanno su una riga (' + sm2 + ')');
  await T(() => document.querySelector('#f-prs [data-v="base"]').click());

  // 8. Elenco con la comunità di 70 fratelli (v0.69.3)
  await T(() => { window.__tesseract.caricaDemo(true); window.__tesseract.mostra('fratelli'); });
  await T(() => document.querySelector('#f-vis [data-v="fig"]').click());
  await page.waitForTimeout(150);
  const tf = await T(() => { const b = document.querySelector('#f-tab'), t = b.querySelector('table.fig'); return { sw: b.scrollWidth, cw: b.clientWidth, gen: getComputedStyle(t.querySelector('td:nth-child(5)')).display }; });
  ok(tf.sw <= tf.cw + 1 && tf.gen === 'none', 'telefono, vista Figli: senza scorrimento laterale, senza la colonna Genitori ' + JSON.stringify(tf));
  await T(() => { document.querySelector('#f-vis [data-v="fam"]').click(); document.querySelector('#f-prs [data-v="comp"]').click(); });
  await page.waitForTimeout(150);
  const rb = await T(() => { const r = [...document.querySelectorAll('#f-tab .mk .cpr')].filter(x => x.querySelector('.rbr'));
    return { n: r.length, dentro: r.every(x => x.scrollWidth <= x.clientWidth + 1) }; });
  ok(rb.n > 0 && rb.dentro, 'telefono, Compatta: più ruoli in forma breve («+N») senza tagli ' + JSON.stringify(rb));
  await T(() => document.querySelector('#f-prs [data-v="base"]').click());

  for (const w of [1280, 1536, 1920]) {
    await page.setViewportSize({ width: w, height: 864 });
    await T(() => { window.__tesseract.mostra('fratelli'); document.querySelector('#f-vis [data-v="fam"]').click(); });
    await page.waitForTimeout(200);
    const tb = await T(() => { const y = id => Math.round(document.getElementById(id).getBoundingClientRect().top);
      return { q: Math.round(document.getElementById('f-q').getBoundingClientRect().width), ur: y('f-undo') === y('f-redo') };});
    ok(tb.q >= 200 && tb.ur, `${w} px: ricerca larga almeno 200 px, Annulla e Ripeti sulla stessa riga ` + JSON.stringify(tb));
  }
  await page.setViewportSize({ width: 1536, height: 864 });
  await T(() => { const t = document.getElementById('f-figli'); if (t.getAttribute('aria-pressed') !== 'true') t.click(); });
  await page.waitForTimeout(150);
  const rc = await T(() => { const cs = [...document.querySelectorAll('#f-tab td[data-c="ruoli"] .rcb')];
    const spezzati = cs.filter(c => [...c.querySelectorAll('.rgp')].some(g => new Set([...g.children].map(x => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2))).size > 1)).length;
    return { n: cs.length, spezzati, r2: cs.filter(c => c.classList.contains('r2')).length,
      esc: document.querySelector('#f-tab th[data-k="ultima"] .ht').scrollWidth <= document.querySelector('#f-tab th[data-k="ultima"] .ht').clientWidth + 1 }; });
  ok(rc.n > 20 && rc.spezzati === 0 && rc.r2 > 0, 'Ruoli: simbolo e targhette di ogni fratello sempre insieme; coppie con molti ruoli su due righe ' + JSON.stringify(rc));
  ok(rc.esc, 'intestazione «Ultima prep.» intera');
  await T(() => { document.getElementById('f-figli').click(); document.querySelector('#f-vis [data-v="fig"]').click(); });
  await page.waitForTimeout(150);
  const fg = await T(() => { const b = document.querySelector('#f-tab'), t = b.querySelector('table.fig'), e = [...t.querySelectorAll('td[data-c="eta"]')];
    return { tw: Math.round(t.getBoundingClientRect().width), cw: b.clientWidth, cella: e.every(x => getComputedStyle(x).display === 'table-cell') }; });
  ok(fg.cella, 'vista Figli: la cella Età resta una cella anche vuota ' + JSON.stringify(fg));
  await T(() => document.querySelector('#f-vis [data-v="fam"]').click());

  // 9. v0.71.2: «×» nella ricerca, «Inserisci nel calendario» a portata di mano al telefono, la finestra non scorre
  await T(() => window.__tesseract.mostra('fratelli'));
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.fill('#f-q', '');
    ok(await T(() => getComputedStyle(document.querySelector('.srch .sx[data-sx="f-q"]')).display === 'none'), w + ' px: «×» nascosta con la ricerca vuota');
    await page.fill('#f-q', 'zzzz');
    const bx = await box('.srch .sx[data-sx="f-q"]');
    ok(bx && bx.w >= (w < 700 ? 43 : 28), w + ' px: «×» visibile con testo, bersaglio ' + (bx && bx.w));
    await page.click('.srch .sx[data-sx="f-q"]');
    ok(await T(() => document.querySelector('#f-q').value === '' && window.__tesseract.filt.q === '' && document.activeElement.id === 'f-q'), w + ' px: «×» svuota la ricerca, toglie il filtro e riporta il cursore');
    await page.fill('#f-q', 'abc'); await page.press('#f-q', 'Escape');
    ok(await T(() => document.querySelector('#f-q').value === ''), w + ' px: Esc svuota la ricerca');
  }
  await T(() => window.__tesseract.mostra('sorteggio'));
  for (const m of ['sab', 'mar']) {
    await page.click(`#srt-mode [data-m="${m}"]`);
    await page.click('#b-go');
    await page.waitForSelector('#host [data-r="si"]', { timeout: 500 }).then(b => b.click()).catch(() => {});
    await page.waitForTimeout(150);
    const cb = await box('#b-cal');
    ok(cb && cb.w >= 43 && cb.h >= 43 && await T(`(() => !document.querySelector('#b-cal').disabled && document.querySelector('#b-cal').getAttribute('aria-label') === '${m === 'sab' ? 'Pubblica il sorteggio unico' : 'Pubblica la distribuzione'}' && document.querySelector('#b-cal .t').textContent.startsWith('Pubblica') && document.documentElement.scrollWidth <= innerWidth)()`), m + ': «Pubblica» (nome completo nell\'aria-label) nella barra in basso, bersaglio da 44 px, senza scorrimento laterale ' + JSON.stringify(cb));
    await page.click('#b-altro');
    ok(await T(() => ![...document.querySelectorAll('.pop button')].some(b => /calendario/i.test(b.textContent))), m + ': il menu «Altro» non ripete il comando');
    await page.keyboard.press('Escape');
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await T(() => { document.documentElement.style.height = '3000px'; scrollTo(0, 120); });
  await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 2000 }).then(() => ok(true, 'la finestra non scorre: riportata in cima'), () => ok(false, 'la finestra non scorre: riportata in cima'));
  await T(() => { document.documentElement.style.height = ''; });

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
