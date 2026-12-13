// Filtro «Mostra» del Calendario (v0.71.3): tipi di evento, compleanni e festività dallo stesso elenco; il filtro si ricorda sul dispositivo,
// vale per Mese e Agenda e per «Seleziona tutti»; compleanni e festività restano allineati alle Impostazioni. Solo dati dimostrativi.
// Uso: node tests/filtro.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract, S = t.S; t.caricaDemo(true);
    const d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    S.eventi.push({ id: 'ft-sab', tipo: 'sabato', titolo: 'Prova uno', inizio: k + 'T21:00', fine: k + 'T22:00', luogo: '', descrizione: '', membri: [] },
      { id: 'ft-mar', tipo: 'martedi', titolo: 'Prova due', inizio: k + 'T20:00', fine: k + 'T21:00', luogo: '', descrizione: '', membri: [] },
      { id: 'ft-alt', tipo: 'altro', titolo: 'Prova tre', inizio: k + 'T19:00', fine: k + 'T20:00', luogo: '', descrizione: '', membri: [] });
    t.mostra('calendario'); document.querySelector('#c-vista [data-v="agenda"]').click(); });
  await page.waitForSelector('#c-corpo .agenda');
  const titoli = () => T(() => [...document.querySelectorAll('#c-corpo .agenda .it b')].map(x => x.textContent).filter(x => /^Prova /.test(x)).sort().join(','));
  ok(await titoli() === 'Prova due,Prova tre,Prova uno', 'Agenda: tutti i tipi visibili all\'inizio');
  ok(await T(() => /^Mostra 1 nascosto$/.test(document.querySelector('#c-filtro').textContent.trim())), 'all\'inizio solo i compleanni dei figli (spenti per impostazione) risultano nascosti');

  await page.click('#c-filtro');
  const voci = await T(() => [...document.querySelectorAll('.pop.calf .cf-r')].map(l => l.textContent.trim() + ':' + l.querySelector('input').checked).join('|'));
  const inc = await T(() => [window.__tesseract.S.impost.inc.sab.nome, window.__tesseract.S.impost.inc.mar.nome]);
  ok(voci === `${inc[0]}:true|${inc[1]}:true|Altri eventi:true|Compleanni dei fratelli:true|Compleanni dei figli:false|Festività civili:true|Festività cristiane:true`, 'elenco delle voci e stato iniziale: ' + voci);

  await page.uncheck('.pop.calf [data-cf="sab"]');
  ok(await titoli() === 'Prova due,Prova tre', 'nascosto il primo tipo: spariscono i suoi eventi dall\'Agenda');
  ok(await T(() => /2 nascosti/.test(document.querySelector('#c-filtro').textContent) && document.querySelector('#c-filtro').classList.contains('on')), 'contatore «2 nascosti»');
  await page.uncheck('.pop.calf [data-cf="alt"]');
  await page.uncheck('.pop.calf [data-cf="mar"]');
  ok(await titoli() === '' && await T(() => /4 nascosti/.test(document.querySelector('#c-filtro').textContent)), 'nascosti tutti e tre i tipi: contatore «4 nascosti»');
  ok(await T(() => !!document.querySelector('.pop.calf')), 'il pannello resta aperto durante le scelte');

  // Il filtro vale anche per il Mese e per «Seleziona tutti»
  await T(() => document.querySelector('#c-vista [data-v="mese"]').click());
  const nMese = await T(() => [...document.querySelectorAll('#c-corpo .evc:not(.cvirt)')].filter(x => /^(\d\d:\d\d )?Prova /.test(x.textContent)).length);
  ok(nMese === 0, 'Mese: gli eventi dei tipi nascosti non compaiono (' + nMese + ')');
  const visMese = await T(() => window.__tesseract.S.eventi.filter(e => /^ft-/.test(e.id)).length);
  ok(visMese === 3, 'gli eventi restano nei dati: il filtro nasconde soltanto');

  // Ricordato sul dispositivo
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 5);
  ok(await T(() => { const f = JSON.parse(localStorage.getItem('tesseract.calFiltro')); return f.sab === false && f.mar === false && f.alt === false; }), 'scelta salvata sul dispositivo');

  // Compleanni e festività: stesse preferenze delle Impostazioni
  await page.click('#c-filtro');
  await page.check('.pop.calf [data-cf="cfi"]');
  await page.uncheck('.pop.calf [data-cf="fciv"]');
  ok(await T(() => document.querySelector('#i-cfi').checked && !document.querySelector('#i-fciv').checked), 'compleanni dei figli e festività civili: Impostazioni allineate');
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.compleanniVista')).fi === true && JSON.parse(localStorage.getItem('tesseract.festivita')).civ === false), 'preferenze di compleanni e festività salvate');
  ok(await T(() => /4 nascosti/.test(document.querySelector('#c-filtro').textContent)), 'contatore: 3 tipi + festività civili');

  // «Mostra tutto»
  await page.click('.pop.calf [data-cf-tutti]');
  ok(await T(() => document.querySelector('#c-filtro').textContent.trim() === 'Mostra' && [...document.querySelectorAll('.pop.calf input')].every(i => i.checked)), '«Mostra tutto» riaccende le voci e toglie il contatore');
  await T(() => document.querySelector('#c-vista [data-v="agenda"]').click());
  ok(await titoli() === 'Prova due,Prova tre,Prova uno', 'Agenda: di nuovo tutto visibile');

  // Telefono: voci da 44 px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.mouse.click(5, 5);
  const bf = await T(() => { const r = document.querySelector('#c-filtro').getBoundingClientRect(); return { h: r.height, w: r.width }; });
  ok(bf.h >= 43, 'telefono: «Mostra» da 44 px ' + JSON.stringify(bf));
  await page.click('#c-filtro');
  const hr = await T(() => [...document.querySelectorAll('.pop.calf .cf-r')].map(l => Math.round(l.getBoundingClientRect().height)));
  ok(hr.length === 7 && hr.every(h => h >= 43), 'telefono: voci del filtro da 44 px ' + hr.join(','));
  ok(await T(() => document.documentElement.scrollWidth <= innerWidth), 'telefono: nessuno scorrimento laterale');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
