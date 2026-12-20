// Nome breve e nome di coppia (v0.93): calcolo automatico senza omonimi, coppie «Marito e Moglie» con le lettere del cognome solo
// se un'altra coppia ha gli stessi due nomi, valori scritti a mano (colonne «Nome breve» e «Nome di coppia» dell'Elenco),
// opzione delle Impostazioni (accesa: nomi brevi; spenta: nome e cognome), testi del calendario, rilettura, portale, file dati.
// Solo dati dimostrativi e nomi inventati. Uso: node tests/nomibrevi.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(),
  ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1400, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);

  // Tre coppie attive e un singolo attivo, con nomi inventati.
  const ID = await T(() => {
    const t = window.__tesseract, S = t.S;
    t.caricaDemo(true);
    const cp = t.famiglie().filter(f => f.ps.length === 2 && f.ps.every(p => p.livello >= 1) && f.ps.some(p => p.sesso === 'M')).slice(0, 3).map(f => t.upers(f.ps.map(p => p.id)));
    const sg = S.persone.find(p => p.coppiaId == null && p.livello >= 1);
    const imp = (ps, m, f, cg) => { ps[0].nome = m; ps[1].nome = f; ps.forEach(p => { p.cognome = cg; p.nb = ''; p.nc = ''; }); };
    imp(cp[0], 'Ettore', 'Ilaria', 'Tarvisi');
    imp(cp[1], 'Ettore', 'Ilaria', 'Tornelli');
    imp(cp[2], 'Oreste', 'Ulma', 'Vallardi');
    sg.nome = 'Ulma'; sg.cognome = 'Zeffiri'; sg.nb = '';
    S.impost.nomiBrevi = true;
    return { a: cp[0].map(p => p.id), b: cp[1].map(p => p.id), c: cp[2].map(p => p.id), s: sg.id };
  });

  // ---- Calcolo automatico ----
  const n1 = await T(ID => {
    const t = window.__tesseract, P = id => t.S.byId.get(id), U = ids => t.upers(ids);
    return { a: t.nomeCoppia(U(ID.a)), b: t.nomeCoppia(U(ID.b)), c: t.nomeCoppia(U(ID.c)), sc: t.sigla(P(ID.c[1])), ss: t.sigla(P(ID.s)), sa: t.sigla(P(ID.a[0])),
      su: t.siglaU(ID.c.slice().reverse()), pa: t.partiCoppia(U(ID.a)) };
  }, ID);
  ok(n1.c === 'Oreste e Ulma', 'coppia senza omonimi: i due nomi, marito poi moglie, senza cognome ' + JSON.stringify(n1));
  ok(n1.sc === 'Ulma V.' && n1.ss === 'Ulma Z.', 'nome breve dei singoli: lettera del cognome per gli omonimi ' + JSON.stringify([n1.sc, n1.ss]));
  ok(n1.su === 'Oreste e Ulma', 'nei testi la coppia usa il nome di coppia, non i due nomi brevi («Ulma V.»)');
  ok(n1.a === 'Ettore Ta. e Ilaria Ta.' && n1.b === 'Ettore To. e Ilaria To.', 'coppie con gli stessi due nomi: lettere del cognome sui nomi omonimi ' + JSON.stringify([n1.a, n1.b]));
  ok(JSON.stringify(n1.pa) === '["Ettore Ta.","Ilaria Ta."]', 'parti del nome di coppia ' + JSON.stringify(n1.pa));
  // Le coppie hanno gli stessi nomi in ordine diverso? Restano omonime (i due nomi, in qualsiasi ordine).
  const n2 = await T(ID => { const t = window.__tesseract, P = id => t.S.byId.get(id); P(ID.b[0]).nome = 'Ilaria'; P(ID.b[1]).nome = 'Ettore';
    const r = [t.nomeCoppia(t.upers(ID.a)), t.nomeCoppia(t.upers(ID.b))]; P(ID.b[0]).nome = 'Ettore'; P(ID.b[1]).nome = 'Ilaria'; return r; }, ID);
  ok(n2[0] === 'Ettore Ta. e Ilaria Ta.' && n2[1] === 'Ilaria To. e Ettore To.', 'stessi nomi in ordine diverso: coppie ancora distinte ' + JSON.stringify(n2));
  // Ricalcolo automatico: cambiando un nome l'omonimia sparisce.
  const n3 = await T(ID => { const t = window.__tesseract, P = id => t.S.byId.get(id); P(ID.b[1]).nome = 'Lidia'; const r = [t.nomeCoppia(t.upers(ID.a)), t.nomeCoppia(t.upers(ID.b))]; P(ID.b[1]).nome = 'Ilaria'; return r; }, ID);
  ok(n3[0] === 'Ettore e Ilaria' && n3[1] === 'Ettore e Lidia', 'ricalcolo a ogni modifica dei nomi ' + JSON.stringify(n3));
  // Stessi nomi e stesso cognome: numero.
  const n4 = await T(ID => { const t = window.__tesseract, P = id => t.S.byId.get(id); ID.b.forEach(id => { P(id).cognome = 'Tarvisi'; });
    const r = [t.nomeCoppia(t.upers(ID.a)), t.nomeCoppia(t.upers(ID.b))]; ID.b.forEach(id => { P(id).cognome = 'Tornelli'; }); return r; }, ID);
  ok(n4[0] === 'Ettore Tarvisi e Ilaria Tarvisi (1)' && n4[1] === 'Ettore Tarvisi e Ilaria Tarvisi (2)', 'omonimi completi: numero ' + JSON.stringify(n4));

  // ---- Testi del calendario e opzione ----
  const tx = await T(ID => { const t = window.__tesseract, S = t.S, e = { unita: [ID.c, [ID.s], ID.a] };
    const on = t.testoStruttura(e, 'esteso'); S.impost.nomiBrevi = false; const off = t.testoStruttura(e, 'esteso'); S.impost.nomiBrevi = true; return { on, off }; }, ID);
  ok(tx.on === 'Gruppo di preparazione:\n- Oreste e Ulma\n- Ulma Z.\n- Ettore Ta. e Ilaria Ta.', 'testo con nome di coppia e nome breve ' + JSON.stringify(tx.on));
  ok(tx.off === 'Gruppo di preparazione:\n- Oreste e Ulma Vallardi\n- Ulma Zeffiri\n- Ettore e Ilaria Tarvisi', 'opzione spenta: nome e cognome ' + JSON.stringify(tx.off));
  // Rilettura dal calendario: nome di coppia riconosciuto anche se un'omonima («Ulma Z.») non compare.
  const an = await T(ID => { const t = window.__tesseract; const r = t.analizzaTesto('Gruppo di preparazione:\n- Oreste e Ulma\n- Ettore To. e Ilaria To.');
    return r.gruppi.map(g => g.unita.flat().sort((a, b) => a - b)); }, ID);
  ok(an.length === 1 && JSON.stringify(an[0]) === JSON.stringify(ID.c.concat(ID.b).sort((a, b) => a - b)), 'rilettura: nomi di coppia riconosciuti ' + JSON.stringify(an));
  const an2 = await T(ID => window.__tesseract.analizzaTesto('Gruppo 1: Oreste e Ulma, Ulma Z.').gruppi.map(g => g.unita.flat().sort((a, b) => a - b)), ID);
  ok(JSON.stringify(an2[0]) === JSON.stringify(ID.c.concat(ID.s).sort((a, b) => a - b)), 'rilettura in linea: coppia e singola omonima distinte ' + JSON.stringify(an2));
  const an3 = await T(() => window.__tesseract.analizzaTesto('Gruppo di preparazione:\n- Oreste e Ulma Vallardi\n- Ettore e Ilaria Tarvisi').gruppi.map(g => g.unita.flat().length));
  ok(an3[0] === 4, 'rilettura dei testi con nome e cognome (opzione spenta) ' + JSON.stringify(an3));

  // ---- Valori scritti a mano ----
  const mn = await T(ID => { const t = window.__tesseract, P = id => t.S.byId.get(id);
    ID.c.forEach(id => { P(id).nc = 'Casa Vallardi'; }); P(ID.s).nb = 'Ulmina';
    const r = { c: t.nomeCoppia(t.upers(ID.c)), s: t.sigla(P(ID.s)), tx: t.testoStruttura({ unita: [ID.c, [ID.s]] }, 'compatto'),
      lett: t.analizzaTesto('Gruppo 1: Casa Vallardi, Ulmina').gruppi[0].unita.flat().length };
    P(ID.s).nb = 'Oreste'; r.dop = t.nomiDoppi().map(x => x.t);
    P(ID.s).nb = 'Ulmina'; return r; }, ID);
  ok(mn.c === 'Casa Vallardi' && mn.s === 'Ulmina' && mn.tx === 'Gruppo di preparazione: Casa Vallardi, Ulmina', 'nome di coppia e nome breve scritti a mano usati nei testi ' + JSON.stringify(mn));
  ok(mn.lett === 3, 'rilettura dei nomi scritti a mano');
  ok(mn.dop.includes('Oreste'), 'nomi uguali tra fratelli diversi segnalati ' + JSON.stringify(mn.dop));

  // ---- Portale ----
  const pd = await T(ID => { const t = window.__tesseract, S = t.S, P = id => S.byId.get(id), nn = id => t.nomeC(P(id));
    const d = t.portaleDati(), f = id => d.persone.find(p => p.n === nn(id));
    const r = { a0: f(ID.a[0]), a1: f(ID.a[1]), c0: f(ID.c[0]) };
    S.impost.nomiBrevi = false; const d2 = t.portaleDati(); S.impost.nomiBrevi = true;
    const g = id => d2.persone.find(p => p.n === nn(id)); r.off = [g(ID.c[0]), g(ID.c[1]), g(ID.s)]; return r; }, ID);
  ok(pd.a0 && (pd.a0.k || pd.a0.s) === 'Ettore Ta.' && (pd.a1.k || pd.a1.s) === 'Ilaria Ta.' && pd.c0 && !pd.c0.k, 'portale: parte del nome di coppia per ogni coniuge ' + JSON.stringify([pd.a0, pd.a1]));
  ok(pd.c0 && pd.c0.K === 'Casa Vallardi', 'portale: nome di coppia scritto a mano ' + JSON.stringify(pd.c0));
  ok(pd.off.every(Boolean) && !pd.off.some(p => p.s || p.K) && pd.off[0].k === 'Oreste' && !pd.off[1].k, 'portale, opzione spenta: nome e cognome («Oreste e Ulma Vallardi») ' + JSON.stringify(pd.off));

  // ---- Bigliettini (Chi manca alla chiusura del ciclo) ----
  const bg = await T(ID => { const t = window.__tesseract, S = t.S; S.persone.forEach(p => { p.ciclo = 0; }); const r = t.mancanti(); return r.voci.map(v => v.lab); }, ID);
  ok(bg.includes('Casa Vallardi') && bg.includes('Ettore Ta. e Ilaria Ta.'), 'bigliettini con il nome di coppia ' + JSON.stringify(bg.slice(0, 6)));

  // ---- Colonne dell'Elenco ----
  const col = await T(() => { const t = window.__tesseract; return { nb: !!t.COLM && !!t.COLM.nb, vis: t.vista.vis.includes('nb') || t.vista.vis.includes('nc') }; }).catch(() => null);
  ok(await T(() => { const t = window.__tesseract; return !t.vista.vis.includes('nb') && !t.vista.vis.includes('nc'); }), 'colonne «Nome breve» e «Nome di coppia» nascoste per impostazione');
  await T(ID => { const t = window.__tesseract; t.mostra('fratelli');
    const b = document.querySelector('#f-mod [data-v="mod"]'); if (!b.classList.contains('on')) b.click();
    document.querySelector('#f-vis [data-v="fam"]').click();
    const v = t.vista; v.vis = ['nome', 'cognome', 'nb', 'nc']; v.ord = v.vis.concat(v.ord.filter(k => !v.vis.includes(k))); t.rendiFratelli(); }, ID);
  const fk = await T(ID => { const t = window.__tesseract; const k = id => t.famiglie().find(f => f.ps.some(p => p.id === id)).key; return { a: k(ID.a[0]), s: k(ID.s) }; }, ID);
  const td = (r, k) => `#f-tab tr[data-r="${fk[r]}"] td[data-c="${k}"]`;
  ok(await T(s => { const e = document.querySelector(s); return !!e && e.querySelector('.nbau') && e.textContent.trim() === 'Ettore Ta. e Ilaria Ta.'; }, td('a', 'nc')), 'cella del nome di coppia: valore automatico in grigio');
  ok(await T(s => document.querySelector(s).textContent.trim() === '—', td('s', 'nc')), 'singolo: nessun nome di coppia');
  await page.click(td('a', 'nc'));
  await page.keyboard.type('Casa Tarvisi');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  ok(await T(ID => ID.a.every(id => window.__tesseract.S.byId.get(id).nc === 'Casa Tarvisi'), ID), 'nome di coppia scritto nella cella: uguale sui due coniugi');
  ok(await T(s => { const e = document.querySelector(s); return !e.querySelector('.nbau') && e.textContent.trim() === 'Casa Tarvisi'; }, td('a', 'nc')), 'cella: valore scritto a mano, non in grigio');
  await page.click(td('a', 'nc'));
  await page.keyboard.press('Delete').catch(() => {});
  await page.waitForTimeout(100);
  await T(ID => { const t = window.__tesseract; if (t.S.byId.get(ID.a[0]).nc) { const e = t.TB && t.TB.ed; if (e) { e.el.value = ''; } } }, ID);
  if (await T(() => !!(window.__tesseract.TB && window.__tesseract.TB.ed))) await page.keyboard.press('Enter');
  else { await page.keyboard.press('F2'); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); await page.keyboard.press('Enter'); }
  await page.waitForTimeout(150);
  ok(await T(ID => { const t = window.__tesseract; return ID.a.every(id => t.S.byId.get(id).nc === '') && t.nomeCoppia(t.upers(ID.a)) === 'Ettore Ta. e Ilaria Ta.'; }, ID), 'cella svuotata: torna il nome automatico');
  await page.click(td('s', 'nc'));
  await page.keyboard.press('F2');
  await page.waitForTimeout(100);
  ok(await T(() => !(window.__tesseract.TB && window.__tesseract.TB.ed)), 'singolo: il nome di coppia non si modifica');

  // ---- File dati e Impostazioni ----
  const fd = await T(ID => { const t = window.__tesseract, d = JSON.parse(JSON.stringify(t.datiFile())); const pc = d.persone.find(p => p.id === ID.c[0]);
    const r = { imp: d.impost.nomiBrevi, nc: pc.nc };
    delete d.impost.nomiBrevi; t.S.impost.nomiBrevi = false; t.caricaDati(d); r.vecchio = t.S.impost.nomiBrevi;
    r.nc2 = t.S.byId.get(ID.c[1]).nc; return r; }, ID);
  ok(fd.imp === true && fd.nc === 'Casa Vallardi' && fd.nc2 === 'Casa Vallardi', 'file dati: opzione e nomi scritti a mano salvati ' + JSON.stringify(fd));
  ok(fd.vecchio === true, 'file precedenti: opzione accesa');
  await T(() => window.__tesseract.mostra('impostazioni'));
  ok(await T(() => document.querySelector('#i-nbr').checked), 'Impostazioni: interruttore acceso');
  await T(() => { const x = document.querySelector('#i-nbr'); x.checked = false; x.dispatchEvent(new Event('change', { bubbles: true })); });
  ok(await T(() => window.__tesseract.S.impost.nomiBrevi === false && window.__tesseract.datiFile().impost.nomiBrevi === false), 'Impostazioni: spenta, salvata nel file dati');
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
