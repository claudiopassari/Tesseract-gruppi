// Sorteggio con gli scambi di miglioramento (v0.98): presenti attesi, abbinamenti Spento/Normale/Forte nel tempo di
// riferimento, turni dell'Eucaristia Automatico/Ciclo/Libero (preferenza del dispositivo), marcatura silenziosa in
// automatico, tempo di riferimento nella Dashboard. Simulazioni su dati dimostrativi. Uso: node tests/scambi.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('sorteggio'); });

  // ---- Opzioni e valori predefiniti ----
  const def = await T(() => { const t = window.__tesseract, s = t.parSab(), m = t.parMar();
    return { st: s.turno, sa: s.abbL, sf: s.fr, ma: m.abbL, mf: m.fr, d: document.getElementById('s-ciclo-d').textContent, ad: document.getElementById('m-abb-d').textContent, opz: document.getElementById('s-abb-opz').hidden }; });
  ok(def.st === 'auto' && def.sa === 0 && def.sf && def.ma === 1 && def.mf, 'predefiniti: Eucaristia automatico, abbinamenti spenti, presenti attesi; Parola abbinamenti Normale e presenti attesi ' + JSON.stringify(def));
  ok(/^Automatico:/.test(def.d) && /Vantaggi/.test(def.d) && /Limiti/.test(def.d) && /^Normale:/.test(def.ad) && def.opz, 'descrizioni con vantaggi e limiti; eventi considerati nascosti con gli abbinamenti spenti');
  await page.click('#srt-mode [data-m="mar"]');
  await page.click('#m-abb [data-v="2"]');
  ok(await T(() => window.__tesseract.parMar().abbL === 2 && window.__tesseract.parSab().abbL === 0 && /^Forte:/.test(document.getElementById('m-abb-d').textContent)), 'livelli indipendenti fra Parola ed Eucaristia');
  await page.click('#m-abb [data-v="1"]');
  await page.click('#srt-mode [data-m="sab"]');
  await page.click('#s-ciclo [data-v="libero"]');
  await page.reload(); await page.waitForFunction(() => window.__tesseract && document.querySelector('#ma-n')); await page.click('#ma-n');
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('sorteggio'); });
  ok(await T(() => window.__tesseract.parSab().turno === 'libero' && document.querySelector('#s-ciclo .on').dataset.v === 'libero' && !window.__tesseract.datiFile().impost.turno), 'turni: preferenza del dispositivo conservata, non nel file dati');
  await page.click('#s-ciclo [data-v="auto"]');

  // ---- v0.98.1: «Predefiniti» riporta le opzioni dei due sorteggi ai valori del primo avvio ----
  const opz0 = await T(() => JSON.stringify([window.__tesseract.parSab(), window.__tesseract.parMar()]));
  await T(() => {
    const q = s => document.querySelector(s);
    ['#s-casa', '#s-fr', '#m-fr', '#s-ruo', '#s-unite'].forEach(s => q(s).click());
    q('#s-abb [data-v="2"]').click(); q('#m-abb [data-v="0"]').click(); q('#s-ciclo [data-v="libero"]').click(); q('#m-modo [data-v="dim"]').click();
    q('#s-dim').value = 5; q('#m-n').value = 3; q('#s-fonte').value = 'sabato';
  });
  const cambiate = await T(() => JSON.stringify([window.__tesseract.parSab(), window.__tesseract.parMar()]));
  ok(cambiate !== opz0, 'opzioni cambiate per la prova');
  await page.click('#par-sab:not([hidden]) [data-pdef], #par-mar:not([hidden]) [data-pdef]');
  const dopo = await T(() => ({ o: JSON.stringify([window.__tesseract.parSab(), window.__tesseract.parMar()]), t: localStorage.getItem('tesseract.turnoEu'), ruo: document.getElementById('s-ruo-opz').hidden, opz: document.getElementById('s-abb-opz').hidden, toast: [...document.querySelectorAll('#toasts > *')].some(e => /valori predefiniti/.test(e.textContent)) }));
  ok(dopo.o === opz0 && /auto/.test(dopo.t || '') && dopo.ruo && dopo.opz, '«Predefiniti»: Eucaristia e Parola come al primo avvio, turni su Automatico ' + (dopo.o === opz0 ? '' : dopo.o));
  ok(dopo.toast, '«Predefiniti»: messaggio di conferma, nessuna finestra');

  // ---- Tempo di riferimento ----
  const tr = await T(() => { const t = window.__tesseract, r = t.tempoRif(); return { r, att: Math.ceil((r.N - 1) / (r.g - 1) * 1.5), N: t.S.persone.filter(t.attiva).length }; });
  ok(tr.r.K === tr.att && tr.r.N === tr.N && tr.r.g > 2 && tr.r.giorni >= 7, 'tempo di riferimento: (N − 1) ÷ (g − 1) × 1,5 Parole ' + JSON.stringify(tr));
  await T(() => window.__tesseract.mostra('dashboard'));
  ok(await T(() => /Tempo di riferimento: \d+ Parole/.test((document.querySelector('.ds-tr') || {}).textContent || '') && /% delle altre in media/.test(document.querySelector('.ds-tr').textContent)), 'Dashboard: tempo di riferimento e copertura nel riquadro degli abbinamenti');
  await T(() => window.__tesseract.mostra('sorteggio'));

  // ---- Simulazioni: Parola settimanale, comunità con molti fratelli poco presenti ----
  const sim = await T(() => {
    const t = window.__tesseract, S = t.S, base = S.eventi.slice(), st0 = S.storico;
    S.storico = [];
    S.persone.forEach((p, i) => { p.livello = [1, 2, 2, 3, 4][i % 5]; p.forza = false; });
    // date nel passato recente, dentro il tempo di riferimento: l'ultima una settimana fa
    const k = (i, N) => { const d = new Date(); d.setDate(d.getDate() - 7 * (N - i)); return d.toISOString().slice(0, 10); };
    const fam = id => t.hk(S.byId.get(id));
    const mar = (abbL, fr, N) => {
      S.eventi = base.filter(e => e.tipo !== 'martedi' && e.tipo !== 'sabato');
      const o = Object.assign(t.parMar(), { modo: 'dim', n: 7, abbL, abb: abbL > 0, fr, fonte: 'martedi' });
      let rossi = 0, gr = 0; const ins = new Set();
      for (let i = 0; i < N; i++) {
        const b = t.genMar(o, {}), G = b.cont.slice(0, -1).map(c => c.unita);
        G.forEach(us => { const ids = us.flat(); let e = 0; ids.forEach(id => { e += t.presP(S.byId.get(id)); }); gr++; if (t.presCls(e, ids.length) === 'r') rossi++;
          ids.forEach(x => ids.forEach(y => { const a = fam(x), c = fam(y); if (a < c) ins.add(a + '|' + c); })); });
        S.eventi.push({ id: 'sim-m' + i, tipo: 'martedi', titolo: 'Prova', inizio: k(i, N) + 'T21:00:00', fine: k(i, N) + 'T22:00:00', gruppi: G.map(u => ({ unita: u, resp: null })), membri: G.flat(2) });
      }
      const F = new Set(S.persone.filter(t.attiva).map(p => t.hk(p))).size;
      return { rossi: rossi / gr, cop: ins.size / (F * (F - 1) / 2) };
    };
    const r = { off: mar(0, false, 12), on: mar(0, true, 12), s: mar(0, false, 14), n: mar(1, false, 14), f: mar(2, false, 14) };
    // Eucaristia ogni settimana per 30 settimane: preparazioni per fratello, automatico e libero.
    const sab = turno => {
      S.eventi = base.filter(e => e.tipo !== 'martedi' && e.tipo !== 'sabato');
      const o = Object.assign(t.parSab(), { dim: 7, turno, ciclo: false, abbL: 0, abb: false, fr: false }), n = new Map();
      t.costruisciUnita(o.unite, o.flag).filter(u => !t.motivoNo(u, o, 'sab')).flat().forEach(id => n.set(id, 0));
      for (let i = 0; i < 30; i++) {
        const b = t.genSab(o, new Map(), {}), ids = b.cont[0].unita.flat();
        ids.forEach(id => { if (n.has(id)) n.set(id, n.get(id) + 1); });
        S.eventi.push({ id: 'sim-s' + i, tipo: 'sabato', titolo: 'Prova', inizio: k(i, 30) + 'T21:00:00', fine: k(i, 30) + 'T22:00:00', membri: ids, unita: b.cont[0].unita });
      }
      const v = [...n.values()];
      return { min: Math.min(...v), max: Math.max(...v) };
    };
    r.auto = sab('auto'); r.lib = sab('libero');
    S.eventi = base;
    S.storico = st0;
    return r;
  });
  ok(sim.on.rossi < sim.off.rossi / 2 || sim.on.rossi < 0.02, `presenti attesi: gruppi rossi da ${Math.round(sim.off.rossi * 100)}% a ${Math.round(sim.on.rossi * 100)}%`);
  ok(sim.n.cop > sim.s.cop + 0.02 && sim.f.cop > sim.n.cop + 0.01, `abbinamenti: coppie di famiglie incontrate Spento ${Math.round(sim.s.cop * 100)}%, Normale ${Math.round(sim.n.cop * 100)}%, Forte ${Math.round(sim.f.cop * 100)}%`);
  ok(sim.auto.max - sim.auto.min < sim.lib.max - sim.lib.min && sim.auto.max - sim.auto.min <= 3, `turni: preparazioni per fratello in automatico da ${sim.auto.min} a ${sim.auto.max}, libero da ${sim.lib.min} a ${sim.lib.max}`);
  console.log('  simulazione: ' + JSON.stringify(sim));

  // ---- Lucchetti e vincoli restano: scambi solo fra unità della stessa dimensione ----
  const lk = await T(() => { const t = window.__tesseract, S = t.S;
    const o = Object.assign(t.parMar(), { modo: 'dim', n: 7, abbL: 2, abb: true, fr: true });
    const b0 = t.genMar(o, {}), u = b0.cont[0].unita[b0.cont[0].unita.length - 1], key = Math.min(...u), lock = new Set([key]);
    let fermo = true, dim = true;
    for (let i = 0; i < 8; i++) { const b = t.genMar(o, { prev: b0, locks: lock }); if (!b.cont[0].unita.some(q => Math.min(...q) === key)) fermo = false;
      const sz = b.cont.slice(0, -1).map(c => c.unita.flat().length); if (Math.max(...sz) - Math.min(...sz) > 2) dim = false; }
    return { fermo, dim }; });
  ok(lk.fermo && lk.dim, 'Parola: il lucchetto resta fermo, i gruppi differiscono al più di una coppia ' + JSON.stringify(lk));

  // ---- Marcatura in automatico: casella nascosta, nessuna domanda, fratelli marcati in silenzio ----
  await page.click('#srt-mode [data-m="sab"]');
  await page.click('#b-go');
  const q = await page.waitForSelector('#host [data-r="si"]', { timeout: 400 }).catch(() => null);
  if (q) await q.click();
  await page.waitForFunction(() => window.__tesseract.S.board.sab);
  await page.click('#b-cal'); await page.waitForSelector('#ev-ok');
  ok(await T(() => { const c = document.getElementById('ev-marca'); return c && c.checked && c.closest('label').hidden; }), 'automatico: casella della marcatura nascosta e attiva');
  await page.click('#ev-ok');
  await page.waitForSelector('#cnf .modal');
  const tit = await T(() => document.querySelector('#cnf h2').textContent);
  ok(/Pubblicare/.test(tit), 'automatico: nessuna finestra «Marcatura dei fratelli», solo la conferma della pubblicazione ' + tit);
  const h = await page.$('#cnf'); await page.click('#cnf [data-r="si"]'); await h.waitForElementState('hidden');
  await page.waitForTimeout(300);
  ok(await T(() => { const S = window.__tesseract.S, ids = S.board.sab.cont[0].unita.flat(); return ids.length && ids.every(id => S.byId.get(id).ciclo); }), 'automatico: fratelli marcati in silenzio, per poter tornare al ciclo');

  ok(errori.length === 0, 'nessun errore nella pagina: ' + errori.join(' | '));
});
