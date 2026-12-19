// Menu contestuale dell'app (v0.86): il tasto destro apre il menu dell'app adattato all'oggetto e alla
// scheda; nelle caselle di testo resta il menu del browser; tasto Menu / Maiusc+F10; finestre aperte.
// Solo dati dimostrativi. Uso: node tests/menu.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(),
  ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => {
    window.__tesseract.caricaDemo(true);
    window.__tesseract.mostra('fratelli');
  });
  await page.waitForTimeout(200);
  // Evento sintetico: restituisce se il menu del browser è stato impedito e le voci del menu dell'app.
  const destro = (sel, o) =>
    T(
      ([s, o]) => {
        const el = document.querySelector(s);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const ev = new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: o && o.tastiera ? 0 : r.left + 3,
          clientY: o && o.tastiera ? 0 : r.top + 3,
          button: 2
        });
        el.dispatchEvent(ev);
        const p = document.querySelector('#pop');
        return {
          impedito: ev.defaultPrevented,
          voci: p ? [...p.querySelectorAll('button,.t')].map(b => b.textContent.trim()) : [],
          fuoco: !!(p && p.contains(document.activeElement))
        };
      },
      [sel, o]
    );

  // ---- Elenco ----
  let r = await destro('#p-fratelli tr[data-id] td:first-child');
  ok(r && r.impedito, 'tasto destro su una riga: niente menu del browser');
  ok(r.voci.includes('Apri la scheda'), 'riga dell’Elenco: «Apri la scheda» ' + JSON.stringify(r.voci));
  ok(r.voci.some(v => /^Nuovo fratello/.test(v)), 'comandi della scheda: Nuovo fratello');
  ok(r.voci.some(v => /^SorteggioF4$/.test(v)) && r.voci.some(v => /^CalendarioF6$/.test(v)), 'Vai a con i tasti funzione');
  ok(!r.voci.some(v => /^ElencoF2$/.test(v)), 'la scheda corrente non è tra le destinazioni');
  await T(() => document.querySelector('#pop [data-mc]').click());
  await page.waitForTimeout(100);
  ok(await T(() => !document.querySelector('#pop') && !!window.__tesseract.S.selId), 'la voce esegue il comando e chiude il menu');

  r = await destro('#p-fratelli input[type="text"]');
  ok(r && !r.impedito && !r.voci.length, 'casella di testo: resta il menu del browser');

  // ---- Tastiera (tasto Menu, Maiusc+F10): ancorato all'elemento, fuoco sulla prima voce ----
  r = await destro('#p-fratelli tr[data-id] td:first-child', { tastiera: true });
  ok(r.impedito && r.voci.length && r.fuoco, 'da tastiera il fuoco va sulla prima voce');
  await page.keyboard.press('ArrowDown');
  ok(await T(() => [...document.querySelectorAll('#pop button')].indexOf(document.activeElement) === 1), 'frecce tra le voci');
  await page.keyboard.press('Escape');
  ok(await T(() => !document.querySelector('#pop')), 'Esc chiude il menu');

  // ---- Tabella a celle (v0.87.1) ----
  await T(() => {
    const b = document.querySelector('#f-mod [data-v="mod"]');
    if (!b.classList.contains('on')) b.click();
    document.querySelector('#f-vis [data-v="fam"]').click();
  });
  await page.waitForTimeout(200);
  r = await destro('table.gr tbody tr[data-r] td[data-c="cognome"]');
  ok(r && r.impedito && r.voci.some(v => /^Modifica la cella/.test(v)) && r.voci.some(v => /^CopiaCtrl\+C$/.test(v)), 'cella: Modifica, Copia ' + JSON.stringify(r && r.voci));
  ok(r.voci.some(v => /^IncollaCtrl\+V$/.test(v)) && r.voci.some(v => /^Aggiungi un fratello/.test(v)) && r.voci.includes('Apri la scheda'), 'cella: Incolla, Aggiungi, Apri la scheda');
  ok(await T(() => window.__tesseract.TB ? !!window.__tesseract.TB.cur : true), 'il clic destro attiva la cella');
  await T(() => [...document.querySelectorAll('#pop [data-mc]')].find(b => /^Modifica la cella/.test(b.textContent)).click());
  await page.waitForTimeout(150);
  ok(await T(() => !!document.querySelector('table.gr input, table.gr textarea, .tbed')), 'Modifica la cella apre la modifica');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  // ---- Sorteggio: bigliettino e pagina ----
  await T(() => window.__tesseract.mostra('sorteggio'));
  await page.waitForTimeout(150);
  await T(() => document.querySelector('#b-go').click());
  await page.waitForTimeout(200);
  r = await destro('.uchip');
  ok(r.impedito && r.voci.some(v => /^Sostituisci con/.test(v)), 'bigliettino: menu della lavagna ' + JSON.stringify(r.voci.slice(0, 4)));
  await T(() => window.__tesseract.chiudiPop && window.__tesseract.chiudiPop());
  await page.keyboard.press('Escape');
  r = await destro('#p-sorteggio');
  ok(r.voci.some(v => /^SorteggiaF9$/.test(v)) && r.voci.some(v => /^Sostituisci un fratelloF7$/.test(v)), 'pagina del sorteggio: Sorteggia F9, Sostituisci F7');
  await page.keyboard.press('Escape');

  // ---- Card delle bozze (v0.87.1) ----
  await T(() => {
    window.__tesseract.bozzaSalva(window.__tesseract.S.mode, { titolo: 'Prova menu', data: '2027-03-06' });
    window.__tesseract.bozzeVista(true);
  });
  await page.waitForTimeout(200);
  r = await destro('#bz-pag article.bz-r[data-bz] .bz-meta');
  ok(r && r.impedito && ['Apri sulla lavagna', 'Pubblica…', 'Duplica', 'PDF della bozza', 'Elimina'].every(v => r.voci.includes(v)), 'card della bozza ' + JSON.stringify(r && r.voci));
  const nb = await T(() => window.__tesseract.S.bozze.length);
  await T(() => [...document.querySelectorAll('#pop [data-mc]')].find(b => b.textContent === 'Duplica').click());
  await page.waitForTimeout(150);
  ok(await T(n => window.__tesseract.S.bozze.length === n + 1, nb), 'Duplica dal menu');
  await T(() => window.__tesseract.bozzeVista(false));

  // ---- Calendario: giorno ed evento ----
  await T(() => window.__tesseract.mostra('calendario'));
  await page.waitForTimeout(200);
  r = await destro('#c-corpo [data-d]');
  ok(r.voci.includes('Nuovo evento in questo giorno') && r.voci.includes('Segna senza incontro…'), 'giorno del calendario ' + JSON.stringify(r.voci.slice(0, 4)));
  ok(r.voci.includes('Comandi') && r.voci.includes('Nuovo evento'), 'comandi della scheda sotto quelli del giorno');
  await page.keyboard.press('Escape');
  const ev = await destro('#c-corpo [data-e]');
  if (ev) ok(ev.voci.includes('Apri l’evento'), 'evento del calendario');
  await page.keyboard.press('Escape');

  // ---- Finestra aperta: né menu dell'app né del browser ----
  await T(() => document.querySelector('#c-nuovo').click());
  await page.waitForTimeout(200);
  if (await T(() => !!document.querySelector('#host').firstElementChild)) {
    r = await destro('#host > *');
    ok(r.impedito && !r.voci.length, 'con una finestra aperta nessun menu');
  }
  await page.keyboard.press('Escape');

  ok(!errori.length, 'nessun errore JS: ' + errori.join(' | '));
});
