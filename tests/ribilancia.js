// Ribilanciamento della frequenza media dei gruppi (v0.84.8): comando «Ribilancia» della lavagna, scambi che tolgono i gruppi
// rossi e riducono lo scarto senza violare vincoli, lucchetti e referenti; gruppo unico solo se rosso, con chi è da preparare;
// anteprima con i bigliettini spostati evidenziati, Riprova, Annulla, Applica e «Annulla» della lavagna.
// Solo dati dimostrativi. Uso: node tests/ribilancia.js
'use strict';
const { contatore, apriApp, esegui, modoCiclo } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { window.__tesseract.caricaDemo(true); window.__tesseract.mostra('sorteggio'); });
  await modoCiclo(page);
  // v0.98: il sorteggio evita già i gruppi rossi; qui si spegne l'opzione perché Ribilancia abbia gruppi da correggere.
  // v0.99.3: spenta anche la precedenza del ciclo, che senza i presenti attesi sceglierebbe sempre gli stessi fratelli.
  await T(() => ['#s-fr', '#m-fr', '#s-prec'].forEach(s => { const c = document.querySelector(s); if (c.checked) c.click(); }));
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
  ok(await T(() => /gruppi rossi: da [1-9]\d* a 0/.test(document.querySelector('.modal.rb-m .rb-t').textContent)), 'anteprima: presenti attesi e gruppi rossi prima e dopo');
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
    for (let k = 0; k < 200 && !(out.verde && out.rosso); k++) {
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
  ok(await toastHa('non è rosso'), 'gruppo unico non rosso: messaggio, nessuna finestra');

  // ---- Serie: tutti i sorteggi estratti, gruppi unici tra loro e distribuzioni ----
  await page.click('#srt-mode [data-m="ser"]');
  await T(async () => {
    const t = window.__tesseract, S = t.S;
    S.persone.forEach(p => { p.ciclo = 0; });
    S.serie = t.serieNuova(0); t.serieRendi();
    const d0 = new Date(); d0.setHours(12);
    const g = n => { const x = new Date(d0); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    const sab = t.serProssima('sab'), mar = t.serProssima('mar');
    const piu = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    [[sab, 'sab'], [piu(sab, 7), 'sab'], [piu(sab, 14), 'sab'], [mar, 'mar'], [piu(mar, 7), 'mar']].forEach(([d, tp]) => t.serieAggiungi(tp, d));
    document.querySelector('#s-dim').value = 8;
    await t.serieAvvia();
    for (let k = 0; k < S.serie.b.length; k++) { t.serieVai(k); if (!S.serie.b[k].board) await t.serieSorteggia(); }
  });
  await page.waitForTimeout(200);
  const sr = await T(() => {
    const t = window.__tesseract, S = t.S, se = S.serie, out = { estratti: se.b.filter(p => p.board).length, giri: 0, peggio: 0, doppi: 0, avv: 0, dim: 0, fissi: 0, incrociati: 0, rossiP: 0, rossiD: 0 };
    for (let g = 0; g < 8; g++) {
      const voci = t.rbPianoSerie(), B = t.rbPiano(voci), r = t.rbMotore(B);
      out.giri++; out.rossiP += r.prima.rossi; out.rossiD += r.dopo.rossi;
      if (r.dopo.R > r.prima.R + 1e-9 || (r.dopo.R >= r.prima.R - 1e-9 && r.dopo.D > r.prima.D + 1e-9)) out.peggio++;
      const visti = new Map();
      B.forEach(X => {
        const n = X.b.cont.length - 1, s = c => c.unita.reduce((a, u) => a + u.length, 0);
        for (let ci = 0; ci < n; ci++) {
          if (t.rbAvvisi(X.m, X.b.cont[ci]) > t.rbAvvisi(X.m, X.b0.cont[ci])) out.avv++;
          if (s(X.b.cont[ci]) !== s(X.b0.cont[ci])) out.dim++;
        }
        const tutti = X.b.cont.flatMap(c => c.unita.map(u => Math.min(...u))), tutti0 = X.b0.cont.flatMap(c => c.unita.map(u => Math.min(...u)));
        if (tutti.length !== tutti0.length || new Set(tutti).size !== tutti.length) out.doppi++;
        [...X.fissi].forEach(k => { const w = cs => cs.findIndex(c => c.unita.some(u => Math.min(...u) === k)); if (w(X.b.cont) !== w(X.b0.cont)) out.fissi++; });
        if (X.m === 'sab') X.b0.cont[0].unita.forEach(u => { const k = Math.min(...u); out.v0 = out.v0 || new Map(); out.v0.set(k, (out.v0.get(k) || 0) + 1); });
        if (X.m === 'sab') X.b.cont[0].unita.forEach(u => { const k = Math.min(...u); visti.set(k, (visti.get(k) || 0) + 1); if (B.some(Y => Y !== X && Y.m === 'sab' && Y.b0.cont[0].unita.some(q => Math.min(...q) === k))) out.incrociati++; });
      });
      if ([...visti.values()].filter(v => v > 1).length > [...out.v0.values()].filter(v => v > 1).length) out.doppi++;
      out.v0 = null;
    }
    return out;
  });
  ok(sr.estratti === 5, 'serie: cinque sorteggi estratti');
  ok(sr.peggio === 0 && sr.doppi === 0 && sr.avv === 0 && sr.dim === 0 && sr.fissi === 0, 'serie: mai peggio, nessun fratello in più in due gruppi unici (gli inseriti d\'ufficio sono in tutti), vincoli, dimensioni, lucchetti e referenti rispettati ' + JSON.stringify(sr));
  ok(sr.rossiD <= sr.rossiP, 'serie: gruppi rossi non aumentati');
  ok(sr.incrociati > 0, 'serie: scambi tra gruppi unici di sorteggi diversi');
  const prSer = await T(() => JSON.stringify(window.__tesseract.S.serie.b.map(p => p.board && p.board.cont)));
  const conf0 = await T(() => window.__tesseract.serieAnalisi().filter(Boolean).reduce((a, x) => a + x.conf.length, 0));
  const ap = await T(() => { const t = window.__tesseract, r = t.rbMotore(t.rbPiano(t.rbPianoSerie())); return r.scambi; });
  if (ap) {
    await page.click('#b-bil'); await page.waitForSelector('.modal.rb-m');
    ok(await T(() => { const h = document.querySelector('.modal.rb-m'); return h.querySelectorAll('.rb-h').length >= 1 && [...h.querySelectorAll('.rb-h')].every(x => /^Sorteggio \d+ · /.test(x.textContent)) && /casualità/.test(h.querySelector('.rb-w').textContent) && /nei sorteggi della serie/.test(h.querySelector('.rb-t').textContent); }), 'serie: anteprima per sorteggio, con l\'avviso sulla casualità');
    await page.click('.rb-b [data-rb="si"]');
    const dopo = await T(() => { const t = window.__tesseract, se = t.S.serie, an = t.serieAnalisi(); return { b: JSON.stringify(se.b.map(p => p.board && p.board.cont)), conf: an.filter(Boolean).reduce((a, x) => a + x.conf.length, 0), hist: se.b.filter(p => p.hist && p.hist.u.length).length }; });
    ok(dopo.b !== prSer && dopo.conf <= conf0 && dopo.hist >= 1, 'serie: «Applica» ridefinisce i sorteggi cambiati, nessun conflitto in più, «Annulla» disponibile per sorteggio ' + JSON.stringify({ conf0, conf: dopo.conf, hist: dopo.hist }));
  } else ok(true, 'serie: già bilanciata, nessuno scambio');

  // ---- Telefono: voce nel menu «Altro» ----
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#b-altro');
  ok(await T(() => [...document.querySelectorAll('.pop [data-b]')].some(b => b.dataset.b === 'b-bil' && /Ribilancia/.test(b.textContent))), 'telefono: «Ribilancia i gruppi» nel menu «Altro»');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
