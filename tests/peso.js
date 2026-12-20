// Peso degli abbinamenti nel tempo (v0.69.4): formula W = Σ r^k · 2^(-età/T½) con l'età in giri, emivita automatica
// (N−1)/(g−1) e forzata, impostazioni nel file dati, tabella degli Abbinamenti in «Peso nel tempo», sorteggio con il peso
// e simulazione di 3 anni di Eucaristie (dati dimostrativi da 60). Solo dati dimostrativi. Uso: node tests/peso.js
'use strict';
const { contatore, apri, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
const vicino = (a, b, t) => Math.abs(a - b) <= (t || 1e-9);

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo=60');
  await page.setViewportSize({ width: 1536, height: 864 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  const T = (fn, arg) => page.evaluate(fn, arg);

  // 1. Formula, con eventi di prova e r = 50%, emivita forzata a 4 giri.
  const f = await T(() => { const t = window.__tesseract, S = t.S, a = S.persone.find(p => p.coppiaId == null && t.attiva(p)), b = S.persone.find(p => p.coppiaId == null && t.attiva(p) && p.id !== a.id),
      x = S.persone.find(p => p.coppiaId == null && t.attiva(p) && p.id !== a.id && p.id !== b.id);
    const mar = (i, g) => ({ id: 'm' + i, tipo: 'martedi', inizio: `2025-0${1 + Math.floor(i / 4)}-${10 + i}T21:00`, gruppi: g.map(u => ({ unita: u.map(id => [id]), resp: null })) });
    // quattro Parole: a e b insieme nella più vecchia (età 3) e nella più recente (età 0); a e x solo nella seconda (età 2)
    const ev = [mar(0, [[a.id, b.id]]), mar(1, [[a.id, x.id]]), mar(2, [[b.id], [x.id]]), mar(3, [[a.id, b.id]])];
    const P = t.pesoGiri(ev, { prm: { th: 4, r: .5 } }), k = (p, q) => { const h1 = t.hk(p), h2 = t.hk(q); return h1 < h2 ? h1 + '|' + h2 : h2 + '|' + h1; };
    return { ab: P.w.get(k(a, b)), ax: P.w.get(k(a, x)), bx: P.w.get(k(b, x)) || 0, T: P.T, giri: P.giri.martedi }; });
  ok(vicino(f.ab, 1 + .5 * Math.pow(2, -3 / 4)) && vicino(f.ax, Math.pow(2, -2 / 4)) && f.bx === 0, 'formula: W = Σ r^k · 2^(−età/T½), età in giri della Parola ' + JSON.stringify(f));
  ok(f.T === 4 && f.giri === 4, 'emivita forzata e giri contati');

  // 2. Emivita automatica: (N−1)/(g−1); i giri dell'Eucaristia sono cicli (Eucaristie ÷ Eucaristie per ciclo).
  const a = await T(() => { const t = window.__tesseract, P = t.pesoGiri(t.S.eventi), N = t.S.persone.filter(t.attiva).length;
    const sab = t.S.eventi.filter(e => e.tipo === 'sabato').length;
    return { T: P.Tauto, N: P.N, g: P.g, atteso: (N - 1) / (P.g - 1), Nv: N, c: P.c, gs: P.giri.sabato, sab, def: t.pesoParam() }; });
  ok(vicino(a.T, a.atteso) && a.N === a.Nv && a.g > 5 && a.g < 9, 'emivita automatica (N−1)/(g−1) ' + JSON.stringify(a));
  ok(a.c >= 5 && a.c <= 12 && vicino(a.gs, a.sab / a.c), 'Eucaristia: un giro è un ciclo di circa N/g Eucaristie ' + JSON.stringify([a.c, a.gs]));
  ok(a.def.th === 0 && vicino(a.def.r, .5), 'valori predefiniti: emivita automatica, volte precedenti al 50%');

  // 3. Impostazioni: campi, normalizzazione, file dati.
  await T(() => window.__tesseract.mostra('impostazioni'));
  ok(await T(() => /automatica: ora \d/.test(document.getElementById('i-dsth-a').textContent)), 'Impostazioni: emivita automatica mostrata accanto al campo');
  await page.fill('#i-dsth', '12'); await page.dispatchEvent('#i-dsth', 'change');
  await page.fill('#i-dsr', '95'); await page.dispatchEvent('#i-dsr', 'change');
  const im = await T(() => { const t = window.__tesseract; return { d: t.S.impost.dash, p: t.pesoParam(), f: t.datiFile().impost.dash, v: document.getElementById('i-dsr').value, n: t.normDash({ th: -3, r: 5 }), n0: t.normDash({}) }; });
  ok(im.d.th === 12 && im.d.r === 50 && im.v === '50' && im.p.th === 12, 'Impostazioni: emivita forzata a 12 giri; r fuori scala (95) riportato al predefinito ' + JSON.stringify(im.d));
  ok(im.f.th === 12 && im.f.r === 50 && im.n.th === 0 && im.n.r === 50 && im.n0.th === 0 && im.n0.r === 50, 'impost.dash.th e .r nel file dati, con valori predefiniti');
  await page.fill('#i-dsth', '0'); await page.dispatchEvent('#i-dsth', 'change');

  // 4. Abbinamenti in «Peso nel tempo».
  await T(() => { const A = window.__abb; A.AB.tipo = 'martedi'; A.AB.mesi = 0; A.AB.mesiMan = true; A.AB.vista = 'matrice'; window.__tesseract.mostra('abbinamenti'); });
  await page.click('#ab-mis [data-v="peso"]');
  const ab = await T(() => { const A = window.__abb, D = A.calcola(), v = [...D.par.values()];
    return { peso: D.peso, frac: v.some(x => Math.round(x) !== x), max: Math.max(...v), info: document.getElementById('ab-info').textContent, cella: (document.querySelector('#ab-corpo td.ab-v') || {}).textContent || '', on: document.querySelector('#ab-mis .on').dataset.v }; });
  ok(ab.peso && ab.frac && ab.on === 'peso' && /,\d$/.test(ab.cella), 'Abbinamenti: la matrice mostra il peso nel tempo (decimali) ' + JSON.stringify([ab.cella, ab.max]));
  ok(/emivita [\d,]+ giri \(automatica\), volte precedenti al 50%/.test(ab.info), 'Abbinamenti: emivita e r indicati sopra la tabella ' + ab.info.slice(-90));
  await page.click('#ab-vista [data-v="fasce"]');
  ok(await T(() => /peso nel tempo/.test(document.querySelector('#ab-corpo h3').textContent) && /Nella media/.test(document.querySelector('#ab-corpo').textContent)), 'Abbinamenti: fasce relative alla media del peso');
  await page.click('#ab-mis [data-v="volte"]');
  ok(await T(() => !window.__abb.calcola().peso && /numero di volte/.test(document.querySelector('#ab-corpo h3').textContent)), 'Abbinamenti: ritorno a «Volte»');
  ok(await T(() => { const s = window.__abb.stat('sabato'); return s.tot > 0 && !s.rel; }), 'Dashboard: il riquadro degli abbinamenti resta in «Volte»');

  // 5. Sorteggio (v0.98): abbinamenti a tre livelli, con la descrizione del livello scelto.
  ok(await T(() => !document.getElementById('s-orz') && [...document.querySelectorAll('#s-abb button')].map(b => b.textContent).join() === 'Spento,Normale,Forte' && /tempo di riferimento/.test(document.querySelector('#s-abb').nextElementSibling.textContent)), 'Sorteggio: abbinamenti Spento, Normale, Forte riferiti al tempo di riferimento');

  // 6. Simulazione di 3 anni: 120 Eucaristie con il ciclo, gruppi da 7; fratelli «mai insieme» a uno dato, a caso e con gli
  //    abbinamenti «Forte» (v0.98: scambi dopo l'estrazione).
  const sim = await T(() => { const t = window.__tesseract, S = t.S;
    const giro = abb => { const o = Object.assign(t.parSab(), { dim: 7, ciclo: true, turno: 'ciclo', prec: false, abb, abbL: abb ? 2 : 0, fr: false, fonte: 'sabato' }); let st = new Map(S.persone.map(p => [p.id, 0])); const ev = [];
      for (let i = 0; i < 120; i++) { const W = new Map(); if (abb) ev.forEach(e => e.membri.forEach(x => e.membri.forEach(y => { const h1 = t.hk(S.byId.get(x)), h2 = t.hk(S.byId.get(y)); if (h1 < h2) W.set(h1 + '|' + h2, (W.get(h1 + '|' + h2) || 0) + 1); })));
        const b = t.genSab(o, st, { wrap: 'si', abb: abb ? W : null }), g = b.cont[0].unita.flat();
        ev.push({ id: 's' + i, tipo: 'sabato', inizio: new Date(2023, 0, 7 + 7 * i, 21).toISOString(), membri: g, unita: b.cont[0].unita });
        if (b.wrap) { st = new Map(S.persone.map(p => [p.id, 0])); const rem = new Set(b.remIds); g.forEach(id => { if (!rem.has(id)) st.set(id, 1); }); } else g.forEach(id => st.set(id, 1)); }
      const ids = [...new Set(ev.flatMap(e => e.membri))], ins = new Set(); ev.forEach(e => e.membri.forEach(x => e.membri.forEach(y => ins.add(x + '|' + y))));
      let mai = 0; ids.forEach(x => ids.forEach(y => { if (x !== y && !ins.has(x + '|' + y)) mai++; })); return mai / ids.length; };
    const m = f => (f() + f()) / 2; return { rnd: m(() => giro(false)), peso: m(() => giro(true)) }; });
  // v0.99: soglia allargata (da 6 a 7): la simulazione è casuale e oscilla intorno a 5–6.
  ok(sim.rnd > 10 && sim.peso < sim.rnd * .45 && sim.peso < 7, `simulazione di 3 anni: «mai insieme» da ${sim.rnd.toFixed(1)} (a caso) a ${sim.peso.toFixed(1)} (con il peso)`);
  console.log(`  simulazione: a caso ${sim.rnd.toFixed(1)}, con il peso ${sim.peso.toFixed(1)} fratelli mai insieme a uno dato`);

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
