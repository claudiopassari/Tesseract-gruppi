// Ribilanciamento della frequenza media dei gruppi (v0.84.8): comando «Ribilancia» della lavagna, scambi che tolgono i gruppi
// rossi e riducono lo scarto senza violare vincoli, lucchetti e referenti; gruppo unico solo se rosso, con chi è da preparare;
// anteprima con i bigliettini spostati evidenziati, Riprova, Annulla, Applica e «Annulla» della lavagna.
// Solo dati dimostrativi. Uso: node tests/ribilancia.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { window.__tesseract.caricaDemo(true); window.__tesseract.mostra('sorteggio'); });
  const toastHa = re => T(r => [...document.querySelectorAll('#toasts > *')].some(e => new RegExp(r).test(e.textContent)), re);

  // ---- Distribuzione: molte estrazioni, controlli sul calcolo ----
  await page.click('#srt-mode [data-m="mar"]');
  ok(await T(() => document.querySelector('#b-bil').disabled), 'senza sorteggio il comando è spento');
  const r = await T(() => {
    const t = window.__tesseract, S = t.S, out = { n: 0, rossiPrima: 0, rossiDopo: 0, Dp: 0, Dd: 0, peggio: 0, avv: 0, dim: 0, fissi: 0, scambi: 0, prop: 0 };
    for (let k = 0; k < 25; k++) {
      document.querySelector('#b-go').click();
      const b = S.board.mar, x = t.rbCalcola('mar', b), n = b.cont.length - 1, fi = t.rbFissi('mar', b);
      out.n++; out.rossiPrima += x.prima.rossi; out.rossiDopo += x.dopo.rossi; out.Dp += x.prima.D; out.Dd += x.dopo.D; out.scambi += x.scambi;
      if (x.dopo.R > x.prima.R + 1e-9 || x.dopo.D > x.prima.D + 1e-9) out.peggio++;
      for (let ci = 0; ci < n; ci++) {
        if (t.rbAvvisi('mar', x.b.cont[ci]) > t.rbAvvisi('mar', b.cont[ci])) out.avv++;
        const s = cc => cc.unita.reduce((a, u) => a + u.length, 0);
        if (s(x.b.cont[ci]) !== s(b.cont[ci])) out.dim++;
        if (x.b.cont[ci].resp !== b.cont[ci].resp) out.fissi++;
      }
      [...fi].forEach(key => { const g = cs => cs.findIndex(cc => cc.unita.some(u => Math.min(...u) === key)); if (g(b.cont) !== g(x.b.cont)) out.fissi++; });
      if (JSON.stringify(b.cont[n]) !== JSON.stringify(x.b.cont[n])) out.prop++;
    }
    return out;
  });
  ok(r.peggio === 0, 'mai peggio di prima ' + JSON.stringify(r));
  ok(r.rossiDopo <= r.rossiPrima && r.rossiDopo <= Math.floor(r.rossiPrima / 4), 'gruppi rossi tolti (quasi) sempre: da ' + r.rossiPrima + ' a ' + r.rossiDopo);
  ok(r.Dd < r.Dp * 0.6, 'scarto tra le medie ridotto: da ' + r.Dp.toFixed(1) + ' a ' + r.Dd.toFixed(1));
  ok(r.avv === 0 && r.dim === 0, 'nessun vincolo in più violato, dimensioni dei gruppi invariate');
  ok(r.fissi === 0 && r.prop === 0, 'lucchetti e referenti al loro posto, esclusi invariati');

  // Lucchetto su un'unità di un gruppo rosso: resta dov'è.
  let pre = await T(() => {
    const t = window.__tesseract, S = t.S;
    for (let k = 0; k < 40; k++) {
      document.querySelector('#b-go').click();
      const b = S.board.mar, x = t.rbCalcola('mar', b);
      if (x.prima.rossi && x.scambi) return true;
    }
    return false;
  });
  ok(pre, 'trovata una distribuzione con un gruppo rosso');
  const lock = await T(() => {
    const t = window.__tesseract, S = t.S, b = S.board.mar;
    const tutte = b.cont[0].unita.filter(u => Math.min(...u) !== b.cont[0].resp), u = tutte[tutte.length - 1], key = Math.min(...u);
    S.lock.add(key); window.__tesseract.renderTutto();
    let fermo = true;
    for (let k = 0; k < 10; k++) { const x = t.rbCalcola('mar', b); if (!x.b.cont[0].unita.some(q => Math.min(...q) === key)) fermo = false; }
    S.lock.delete(key);
    return fermo;
  });
  ok(lock, 'unità col lucchetto mai spostata');

  // ---- Anteprima: bigliettini dei gruppi cambiati, spostamenti evidenziati ----
  const prima = await T(() => JSON.stringify(window.__tesseract.S.board.mar.cont));
  await page.click('#b-bil');
  await page.waitForSelector('.modal.rb-m');
  ok(await T(() => { const h = document.querySelector('.modal.rb-m'); return /Ribilanciamento proposto/.test(h.textContent) && h.querySelectorAll('.rb-g .col').length >= 2 && h.querySelectorAll('.uchip.rbmv').length >= 2 && [...h.querySelectorAll('.uchip.rbmv .rbda')].every(x => /^da Gruppo \d/.test(x.textContent)); }), 'anteprima: gruppi cambiati con i bigliettini, spostati evidenziati con il gruppo di provenienza');
  ok(await T(() => /gruppi sotto la media: da [1-9]\d* a 0/.test(document.querySelector('.modal.rb-m .rb-t').textContent)), 'anteprima: medie e gruppi sotto la media prima e dopo');
  ok(await T(() => { const b = [...document.querySelectorAll('.rb-b [data-rb]')].map(x => x.dataset.rb); return b.join() === 'no,ri,si'; }), 'comandi: Annulla, Riprova, Applica');
  await page.click('.rb-b [data-rb="ri"]');
  ok(await T(() => !!document.querySelector('.modal.rb-m .uchip.rbmv')), '«Riprova»: nuova proposta');
  await page.click('.rb-b [data-rb="no"]');
  ok(await T(p => !document.querySelector('.modal.rb-m') && JSON.stringify(window.__tesseract.S.board.mar.cont) === p, prima), '«Annulla»: gruppi invariati');
  await page.click('#b-bil'); await page.waitForSelector('.modal.rb-m');
  const nMv = await T(() => document.querySelectorAll('.modal.rb-m .uchip.rbmv').length);
  await page.click('.rb-b [data-rb="si"]');
  const dopo = await T(() => JSON.stringify(window.__tesseract.S.board.mar.cont));
  ok(dopo !== prima && await toastHa('Gruppi ribilanciati') && nMv > 0, '«Applica»: gruppi ridefiniti');
  ok(await T(() => !document.querySelectorAll('#b-mar .fmg-r').length), 'lavagna: nessun gruppo rosso');
  await page.click('#b-undo');
  ok(await T(p => JSON.stringify(window.__tesseract.S.board.mar.cont) === p, prima), '«Annulla» della lavagna riporta i gruppi di prima');

  // ---- Gruppo unico: solo se rosso, scambi con chi è ancora da preparare ----
  await page.click('#srt-mode [data-m="sab"]');
  const s = await T(() => {
    const t = window.__tesseract, S = t.S, out = { verde: false, rosso: false, ok: true };
    for (let k = 0; k < 60 && !(out.verde && out.rosso); k++) {
      document.querySelector('#b-go').click();
      const b = S.board.sab, x = t.rbCalcola('sab', b);
      if (!x.prima.rossi) { out.verde = true; if (x.scambi) out.ok = false; continue; }
      out.rosso = true;
      const tot = cc => cc.unita.reduce((a, u) => a + u.length, 0);
      if (tot(x.b.cont[0]) !== tot(b.cont[0]) || x.dopo.R > x.prima.R) out.ok = false;
      const st = t.statoCiclo(), nuovi = x.b.cont[0].unita.filter(u => !b.cont[0].unita.some(q => Math.min(...q) === Math.min(...u)));
      if (nuovi.some(u => u.some(id => st.get(id) || S.byId.get(id).escludi))) out.ok = false;
      if (t.rbAvvisi('sab', x.b.cont[0]) > t.rbAvvisi('sab', b.cont[0])) out.ok = false;
      out.ultimo = x.scambi;
    }
    return out;
  });
  ok(s.verde && s.rosso && s.ok, 'gruppo unico: nessuno scambio se non è rosso; se rosso, entrano solo fratelli da preparare, vincoli e dimensione rispettati ' + JSON.stringify(s));
  await T(() => { const t = window.__tesseract, S = t.S; for (let k = 0; k < 60; k++) { document.querySelector('#b-go').click(); if (!t.rbCalcola('sab', S.board.sab).prima.rossi) return; } });
  await page.click('#b-bil');
  ok(await toastHa('non è sotto la media'), 'gruppo unico non rosso: messaggio, nessuna finestra');

  // ---- Telefono: voce nel menu «Altro» ----
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#b-altro');
  ok(await T(() => [...document.querySelectorAll('.pop [data-b]')].some(b => b.dataset.b === 'b-bil' && /Ribilancia/.test(b.textContent))), 'telefono: «Ribilancia i gruppi» nel menu «Altro»');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
