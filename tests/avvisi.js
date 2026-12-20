// v0.54: avvisi e note in basso (barra di stato su PC e tablet, icona flottante su telefono), messaggi impilati.
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const ev = f => page.evaluate(f);
  const modifica = on => page.evaluate(v => { const b = document.querySelector(`#f-mod [data-v="${v}"]`); if (b && !b.classList.contains('on')) b.click(); }, on ? 'mod' : 'det');
  const vista = async t => { await page.evaluate(t => document.querySelector(`.nv[data-tab="${t}"]`).click(), t); await page.waitForTimeout(150); };
  // Nessuna nota visibile nella pagina tra i comandi e i dati.
  const noteVisibili = () => ev(() => [...document.querySelectorAll('#inner .note, #f-modnote, #demo-strip, #banner, .tgcap')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none').map(e => e.id || e.className));

  // Senza avvisi l'icona flottante non c'è.
  await page.setViewportSize({ width: 390, height: 800 });
  await vista('fratelli'); await modifica(false);
  c.ok(await ev(() => document.getElementById('avv-fab').hidden), '390: nessuna icona senza avvisi: ' + await ev(() => [...window.__tesseract.AVV.keys()].join(',')));

  await ev(() => window.__tesseract.caricaDemo());
  await vista('fratelli'); await modifica(true); await page.waitForTimeout(150);

  for (const w of [390, 800, 1280]) {
    await page.setViewportSize({ width: w, height: 820 });
    for (const t of ['fratelli', 'sorteggio', 'calendario']) { await vista(t); const n = await noteVisibili(); c.ok(n.length === 0, `${w} ${t}: nessuna nota nella pagina (${n.join(',')})`); }
    await vista('fratelli');
    // Nessuna nota tra la barra dell'elenco e la tabella.
    const gap = await ev(() => { const tb = document.querySelector('#p-fratelli .tw') || document.querySelector('#f-tab'); const top = tb.getBoundingClientRect().top; return [...document.querySelectorAll('#p-fratelli *')].some(e => /Modifica attiva/.test(e.textContent) && e.children.length === 0 && e.getClientRects().length && e.getBoundingClientRect().bottom <= top); });
    c.ok(!gap, `${w}: «Modifica attiva» non compare sopra la tabella`);
    const bar = await ev(() => { const b = document.getElementById('infobar'); return { vis: !!b.getClientRects().length && getComputedStyle(b).display !== 'none', t: b.textContent }; });
    if (w > 760) {
      c.ok(bar.vis && /Modifica attiva/.test(bar.t) && /Dati dimostrativi/.test(bar.t) && /Chiudi la demo/.test(bar.t), `${w}: barra di stato con Modifica attiva e demo`);
      c.ok(await ev(() => document.getElementById('avv-fab').getClientRects().length === 0), `${w}: icona flottante assente`);
    } else {
      c.ok(!bar.vis, '390: barra di stato nascosta');
      const f = await ev(() => { const b = document.getElementById('avv-fab'); return { vis: !b.hidden && b.getClientRects().length > 0, n: document.getElementById('avv-n').textContent, mn: b.parentElement.classList.contains('con-fab'), pad: parseFloat(getComputedStyle(document.getElementById('viewport')).paddingBottom) }; });
      c.ok(f.vis && f.n === '2', '390: icona con 2 avvisi (demo e modifica): ' + JSON.stringify(f));
      c.ok(f.mn && f.pad > 30, '390: margine in fondo perché l\'icona non copra l\'ultima riga');
      // L'icona non copre la barra delle schede.
      const sov = await ev(() => { const a = document.getElementById('avv-fab').getBoundingClientRect(), n = document.querySelector('.nv[data-tab="impostazioni"]').getBoundingClientRect(); return a.bottom <= n.top; });
      c.ok(sov, '390: icona sopra la barra delle schede');
      await page.click('#avv-fab');
      c.ok(await ev(() => !document.getElementById('avv-pan').hidden && /Chiudi la demo/.test(document.getElementById('avv-pan').textContent)), '390: tocco sull\'icona apre il riquadro');
      await page.mouse.click(150, 300);
      c.ok(await ev(() => document.getElementById('avv-pan').hidden), '390: tocco fuori chiude il riquadro');
      // Note della lavagna: icona «i» nella barra dei comandi del sorteggio.
      await vista('sorteggio');
      // v0.99: al telefono in verticale l'icona «i» lascia posto a Sorteggia e Pubblica; la nota è in «Come funziona il sorteggio».
      c.ok(await ev(() => { const b = document.querySelector('.ib-i.solo-tel'); return !!b && b.getClientRects().length === 0 && /Trascina i nomi/.test(b.getAttribute('data-tip')); }), '390: icona «i» nascosta nella barra');
      await ev(() => document.getElementById('b-info').click());
      c.ok(await ev(() => /Spostare i nomi[\s\S]*Trascina i nomi/.test(document.body.textContent)), '390: nota della lavagna in «Come funziona il sorteggio»');
      await page.keyboard.press('Escape');
      await vista('fratelli');
    }
  }

  // Sessione scaduta: avviso d'errore con «Riconnetti», nella barra (PC) e nell'icona (telefono).
  await page.setViewportSize({ width: 1280, height: 820 });
  await ev(() => window.__tesseract.mostraBanner('La sessione Google è scaduta.'));
  c.ok(await ev(() => { const a = document.querySelector('#ib-avv .avs.l-err'); return !!a && /scaduta/.test(a.textContent) && !!a.querySelector('[data-avvb="sess"]'); }), '1280: sessione scaduta nella barra con Riconnetti');
  await page.setViewportSize({ width: 390, height: 800 }); await page.waitForTimeout(100);
  c.ok(await ev(() => document.getElementById('avv-fab').classList.contains('l-err') && document.getElementById('avv-n').textContent === '3'), '390: icona rossa con 3 avvisi');
  await page.click('#avv-fab');
  c.ok(await ev(() => !!document.querySelector('#avv-pan [data-avvb="sess"]')), '390: Riconnetti raggiungibile dal riquadro');
  await page.mouse.click(150, 300);
  // Il pulsante di un avviso esegue la sua azione.
  await ev(() => { window.__prova = 0; window.__tesseract.avviso('prova', { liv: 'avv', t: 'Prova', b: 'Esegui', fn: () => { window.__prova++; } }); });
  c.ok(await ev(() => document.getElementById('avv-fab').classList.contains('pulsa')), 'nuovo avviso: l\'icona pulsa');
  await page.waitForTimeout(1100);
  c.ok(await ev(() => !document.getElementById('avv-fab').classList.contains('pulsa')), 'la pulsazione avviene una volta sola');
  await ev(() => window.__tesseract.avviso('prova', { liv: 'avv', t: 'Prova', b: 'Esegui', fn: () => { window.__prova++; } }));
  c.ok(await ev(() => !document.getElementById('avv-fab').classList.contains('pulsa')), 'stesso avviso ripetuto: nessuna nuova pulsazione');
  await page.click('#avv-fab'); await page.click('#avv-pan [data-avvb="prova"]');
  c.ok(await ev(() => window.__prova === 1 && document.getElementById('avv-pan').hidden), 'pulsante dell\'avviso eseguito, riquadro chiuso');
  await ev(() => { window.__tesseract.avviso('prova', null); window.__tesseract.avviso('sess', null); });
  c.ok(await ev(() => document.getElementById('avv-n').textContent === '2'), 'avviso rimosso');

  // Messaggi impilati; gli errori restano finché non si chiudono.
  await page.setViewportSize({ width: 1280, height: 820 });
  await ev(() => { document.querySelectorAll('#toasts .tst').forEach(e => e.remove()); const t = window.__tesseract.toast; t('Primo'); t('Secondo'); t('Errore di prova', { err: true }); });
  c.ok(await ev(() => [...document.querySelectorAll('#toasts .tst')].map(e => e.textContent).join('|') === 'Primo|Secondo|Errore di prova'), 'messaggi impilati');
  const tb = await ev(() => [document.querySelector('#toasts').getBoundingClientRect().bottom, document.getElementById('infobar').getBoundingClientRect().top]);
  c.ok(tb[0] <= tb[1], 'messaggi sopra la barra di stato');
  await page.waitForTimeout(3700);
  c.ok(await ev(() => [...document.querySelectorAll('#toasts .tst')].map(e => e.textContent).join('|') === 'Errore di prova'), 'conferme sparite, errore ancora visibile');
  await page.click('#toasts .tst-x'); await page.waitForTimeout(300);
  c.ok(await ev(() => document.querySelectorAll('#toasts .tst').length === 0), 'errore chiuso con la ×');
  await page.setViewportSize({ width: 390, height: 800 });
  await ev(() => window.__tesseract.toast('Su telefono'));
  c.ok(await ev(() => { const t = document.querySelector('#toasts .tst').getBoundingClientRect(), n = document.querySelector('.nv[data-tab="impostazioni"]').getBoundingClientRect(); return t.bottom <= n.top; }), '390: messaggio sopra la barra delle schede');

  // Chiudi la demo dalla barra di stato.
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.click('#ib-avv [data-avvb="demo"]'); await page.waitForTimeout(300);
  c.ok(await ev(() => !window.__tesseract.AVV.has('demo')), 'demo chiusa dalla barra di stato');

  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
