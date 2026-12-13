// Dashboard (v0.69): scheda aperta all'avvio, riquadri con numeri uguali a quelli delle altre viste, copertura delle date
// d'incontro (evento con e senza gruppo, evento «altro», serie, ritmo della Parola), voce «Da fare» per l'incontro scoperto,
// impostazioni nel file dati, clic che aprono il dettaglio, telefono. Solo dati dimostrativi. Uso: node tests/dashboard.js
'use strict';
const { contatore, apri, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html');
  await page.setViewportSize({ width: 1536, height: 800 });
  await page.waitForFunction(() => window.__tesseract && document.querySelector('#ma-n'));
  const T = (fn, arg) => page.evaluate(fn, arg);
  ok(await T(() => window.__tesseract.S.tab) === 'dashboard', 'all\'avvio è aperta la Dashboard');
  ok(await T(() => document.querySelector('.rail .nv').dataset.tab) === 'dashboard', 'Dashboard prima scheda della barra');
  await page.click('#ma-n');
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('dashboard'); });

  // 1. Riquadri e numeri.
  let r = await T(() => { const t = window.__tesseract, S = t.S, m = t.mancanti(), q = s => document.querySelector(s);
    return { kp: document.querySelectorAll('#ds-corpo .ds-kp').length, pr: !!q('#ds-corpo .ds-pr'), ci: !!q('#ds-corpo .ds-ci'), fr: !!q('#ds-corpo .ds-fr'), co: !!q('#ds-corpo .ds-co'), ch: !!q('#ds-corpo .ds-ch'),
      fr0: q('#ds-corpo .ds-kp .ds-big').textContent, att: S.persone.filter(p => p.livello >= 1).length, ciT: q('#ds-corpo .ds-ci').textContent, m: { nDa: m.nDa, nOk: m.nOk, pct: m.pct, bigl: m.bigl },
      dc: t.dsCiclo(), dim: t.dsImp().dim, cont: getComputedStyle(q('#content')).overflowY }; });
  ok(r.kp === 4 && r.pr && r.ci && r.fr && r.co && r.ch, 'riquadri presenti: 4 numeri, Programmazione, Ciclo, Frequenza, Compleanni, Chi siamo');
  ok(+r.fr0 === r.att, 'numero dei fratelli attivi ' + r.fr0);
  ok(r.ciT.includes(r.m.pct + '%') && r.ciT.includes(r.m.bigl + ' bigliett') && r.ciT.includes(r.m.nDa + ' da preparare'), 'Ciclo: numeri uguali a «Chi manca» ' + JSON.stringify(r.m));
  ok(r.dc.gr === Math.ceil(r.m.nDa / r.dim) && r.dim === 7, 'gruppi da programmare = fratelli mancanti ÷ 7 per gruppo (' + r.dc.gr + ')');
  ok(/auto|scroll/.test(r.cont), 'la Dashboard scorre (' + r.cont + ')');
  r = await T(() => { const t = window.__tesseract, d = t.dsDati(); return { d, txt: document.querySelector('#ds-corpo [data-ds="dati"]').textContent }; });
  ok(r.txt.includes(r.d.pct + '%') && r.d.pct >= 0 && r.d.pct <= 100, 'Dati: percentuale di schede complete ' + r.d.pct);

  // 2. Copertura delle date d'incontro.
  r = await T(() => { const t = window.__tesseract, S = t.S, o = new Date(), ymd = d => d.toISOString().slice(0, 10), dow = S.impost.inc.sab.dow;
    const d = new Date(o.getFullYear(), o.getMonth(), o.getDate() + 7, 12); while (d.getDay() !== dow) d.setDate(d.getDate() + 1); const k = ymd(d), E0 = S.eventi.slice(), res = {};
    res.vuoto = t.dsStato('sab', k);
    S.eventi.push({ id: 'tx1', tipo: 'altro', titolo: 'Riunione', inizio: k + 'T10:00:00', fine: k + 'T11:00:00' }); res.altro = t.dsStato('sab', k);
    S.eventi.push({ id: 'tx2', tipo: 'sabato', titolo: 'Eucaristia', inizio: k + 'T21:00:00', fine: k + 'T22:00:00' }); res.man = t.dsStato('sab', k);
    S.eventi[S.eventi.length - 1].membri = [S.persone[0].id]; res.pub = t.dsStato('sab', k);
    S.eventi = E0; const SR = S.serie; S.serie = { b: [{ tipo: 'sab', data: k, board: null }] }; res.pro = t.dsStato('sab', k); S.serie.b[0].board = { cont: [] }; res.sor = t.dsStato('sab', k); S.serie = SR;
    return res; });
  ok(r.vuoto === 'no' && r.altro === 'no', 'data scoperta; un evento «altro» non la copre ' + JSON.stringify(r));
  ok(r.man === 'man' && r.pub === 'pub', 'evento dell\'incontro senza gruppo: coperto a mano; con gruppo: pubblicato');
  ok(r.pro === 'pro' && r.sor === 'sor', 'serie: data in programma, poi sorteggiata da pubblicare');
  r = await T(() => { const t = window.__tesseract, S = t.S, ymd = d => d.toISOString().slice(0, 10), dow = S.impost.inc.mar.dow, o = new Date(), E0 = S.eventi.slice(), D0 = S.impost.dash;
    const d = new Date(o.getFullYear(), o.getMonth(), o.getDate() + 1, 12); while (d.getDay() !== dow) d.setDate(d.getDate() + 1); const k0 = ymd(d), k7 = ymd(new Date(d.getTime() + 7 * 864e5)), k14 = ymd(new Date(d.getTime() + 14 * 864e5));
    S.eventi.push({ id: 'tm1', tipo: 'martedi', titolo: 'Parola', inizio: k0 + 'T21:00:00', fine: k0 + 'T22:00:00', gruppi: [] });
    S.impost.dash = t.normDash({ parola: '2' }); const alt = [t.dsStato('mar', k7), t.dsStato('mar', k14)];
    S.impost.dash = t.normDash({ parola: '0' }); const nes = t.dsStato('mar', k14); S.impost.dash = t.normDash({ parola: '1' }); const ogni = t.dsStato('mar', k7);
    S.eventi = E0; S.impost.dash = D0; return { alt, nes, ogni }; });
  ok(r.alt[0] === '' && r.alt[1] === 'no', 'Parola a settimane alterne: attesa ogni 14 giorni dall\'ultima ' + JSON.stringify(r));
  ok(r.nes === '' && r.ogni === 'no', 'Parola: con «nessuno» nessuna data attesa, ogni settimana tutte');

  // 3. Voce «Da fare» per il prossimo incontro scoperto.
  r = await T(() => { const t = window.__tesseract, S = t.S, f = () => t.daFare().map(x => x.id), a = f(), sc = t.dsScoperte(), E0 = S.eventi.slice();
    sc.forEach(x => S.eventi.push({ id: 'cv' + x.m, tipo: x.m === 'sab' ? 'sabato' : 'martedi', titolo: 'x', inizio: x.k + 'T21:00:00', fine: x.k + 'T22:00:00' }));
    const b = t.dsScoperte().filter(x => sc.some(y => y.m === x.m && y.k === x.k)).length; S.eventi = E0;
    const D0 = S.impost.dash; S.impost.dash = t.normDash({ anticipo: 1 }); const c1 = t.dsScoperte().every(x => (new Date(x.k + 'T12:00:00') - new Date()) / 864e5 <= 1.5); S.impost.dash = D0;
    return { a, sc: sc.map(x => x.m), b, c1, pill: document.querySelectorAll('#ds-fissi .ds-pill').length, n: t.daFare().length }; });
  ok(r.sc.length && r.sc.every(m => r.a.includes('inc-' + m)), 'voce «Da fare» per ogni incontro scoperto entro 14 giorni ' + JSON.stringify(r.a));
  ok(r.b === 0, 'coperta la data, la voce sparisce');
  ok(r.c1, 'con anticipo 1 giorno solo le date entro un giorno');
  ok(r.pill === r.n, 'fascia «Da fare» con una pastiglia per voce (' + r.pill + ')');

  // 4. Impostazioni nel file dati.
  r = await T(() => { const t = window.__tesseract; return { def: JSON.stringify(t.normDash()), bad: JSON.stringify(t.normDash({ dim: 0, soglia: 99, anticipo: 'x', parola: 5 })), ok: JSON.stringify(t.normDash({ dim: 9, soglia: 36, anticipo: 30, parola: '2' })), file: JSON.stringify(t.datiFile().impost.dash) }; });
  ok(r.def === '{"dim":7,"soglia":12,"anticipo":14,"parola":"1","th":0,"r":50}' && r.bad === r.def, 'valori predefiniti e correzione dei valori non validi');
  ok(r.ok === '{"dim":9,"soglia":36,"anticipo":30,"parola":"2","th":0,"r":50}' && r.file === r.def, 'valori validi conservati; impost.dash nel file dati');
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.fill('#i-dsdim', '9'); await page.dispatchEvent('#i-dsdim', 'change');
  r = await T(() => ({ dim: window.__tesseract.S.impost.dash.dim, sdim: document.querySelector('#s-dim').value }));
  ok(r.dim === 9 && r.sdim === '9', 'Impostazioni → «Fratelli per gruppo» salvato e riportato in «Fratelli nel gruppo» ' + JSON.stringify(r));
  await T(() => { const t = window.__tesseract; t.S.impost.dash = t.normDash(); t.mostra('dashboard'); });

  // 5. Clic che aprono il dettaglio.
  await page.click('#ds-corpo .ds-ci');
  ok(await T(() => (document.querySelector('#host h2') || {}).textContent) === 'Chi manca alla chiusura del ciclo', 'clic sul Ciclo: «Chi manca alla chiusura del ciclo»');
  await T(() => window.__tesseract.chiudiHost());
  await page.click('#ds-corpo .ds-pr .ds-h');
  ok(await T(() => window.__tesseract.S.tab) === 'calendario', 'clic sulla Programmazione: Calendario');
  await T(() => window.__tesseract.mostra('dashboard'));
  await page.click('#ds-corpo .ds-kp[data-ds="elenco"]');
  ok(await T(() => window.__tesseract.S.tab) === 'fratelli', 'clic sui Fratelli: Elenco');
  await page.keyboard.press('F1');
  ok(await T(() => window.__tesseract.S.tab) === 'dashboard', 'F1 apre la Dashboard');
  r = await T(() => { const b = document.querySelector('#ds-fissi .ds-pill.ds-err,#ds-fissi .ds-pill.ds-avv'); return b ? b.textContent : ''; });
  if (/senza programmazione/.test(r)) { await page.click('#ds-fissi .ds-pill:has-text("senza programmazione")'); ok(await T(() => window.__tesseract.S.tab) === 'calendario', 'clic sulla voce «senza programmazione»: Calendario'); await T(() => window.__tesseract.mostra('dashboard')); }

  // 5b. v0.69.1: abbinamenti nella Dashboard; la scheda esce dalla barra.
  r = await T(() => { const A = window.__abb, a = A.stat('sabato'), b = A.stat('martedi'); return { card: !!document.querySelector('#ds-corpo .ds-as'), rail: !!document.querySelector('.rail .nv[data-tab="abbinamenti"]'),
    per: [...document.querySelectorAll('#ab-per option')].map(o => o.value).join(','), a: { tot: a.tot, f: a.fasce.reduce((s, f) => s + f.n, 0), rel: a.rel, mesi: a.mesi, g: a.grad.length }, b: { rel: b.rel, mesi: b.mesi, f: b.fasce.reduce((s, f) => s + f.n, 0), tot: b.tot },
    ordine: a.grad.slice(0, 20).every((x, i, l) => !i || l[i - 1].n < x.n || (l[i - 1].n === x.n && l[i - 1].u <= x.u)) }; });
  ok(r.card && !r.rail, 'riquadro Abbinamenti nella Dashboard; nessuna scheda Abbinamenti nella barra');
  ok(r.per === '1,3,6,12,24,36,60,120,0', 'periodi: 1, 3, 6 mesi, 1, 2, 3, 5, 10 anni, sempre');
  ok(r.a.f === r.a.tot && r.a.tot > 0 && !r.a.rel && r.a.mesi === 0, 'Eucaristia: fasce assolute che sommano tutte le coppie, periodo «sempre» ' + JSON.stringify(r.a));
  ok(r.b.rel && r.b.mesi === 12 && r.b.f === r.b.tot, 'Parola: fasce relative al valore atteso, periodo un anno ' + JSON.stringify(r.b));
  ok(r.ordine, 'graduatoria: meno volte insieme, poi ultima volta più lontana');
  await page.click('#ds-corpo .ds-as [data-ast="martedi"]');
  ok(await T(() => document.querySelector('#ds-corpo .ds-as [data-ast="martedi"]').classList.contains('on') && window.__tesseract.S.tab === 'dashboard'), 'scelta della Parola nel riquadro, senza lasciare la Dashboard');
  await page.click('#ds-corpo .ds-as .ds-h');
  r = await T(() => ({ tab: window.__tesseract.S.tab, tipo: window.__abb.AB.tipo, vista: window.__abb.AB.vista, mesi: window.__abb.AB.mesi }));
  ok(r.tab === 'abbinamenti' && r.tipo === 'martedi' && r.vista === 'matrice' && r.mesi === 12, 'clic sul riquadro: tabella completa della Parola ' + JSON.stringify(r));
  await page.click('#ab-vista [data-v="fasce"]');
  ok(await T(() => document.querySelectorAll('#ab-corpo .abfa-r').length === 5 && document.querySelectorAll('#ab-corpo .abfa-g').length > 0), 'vista «Fasce»: cinque fasce e graduatoria');
  await page.click('#ab-tipo [data-v="sabato"]');
  ok(await T(() => window.__abb.AB.mesi) === 0, 'Eucaristia: periodo predefinito «sempre»');
  await page.selectOption('#ab-per', '36'); await page.click('#ab-tipo [data-v="martedi"]');
  ok(await T(() => window.__abb.AB.mesi) === 36, 'periodo scelto a mano: resta cambiando incontro');
  await page.click('#ab-back');
  ok(await T(() => window.__tesseract.S.tab) === 'dashboard', '«Dashboard» torna alla Dashboard');
  await page.keyboard.press('F10');
  ok(await T(() => window.__tesseract.S.tab) === 'abbinamenti', 'F10 apre ancora gli abbinamenti');
  await T(() => window.__tesseract.mostra('dashboard'));

  // 6. Telefono.
  await page.setViewportSize({ width: 390, height: 800 }); await page.waitForTimeout(150);
  r = await T(() => { const v = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none'; };
    return { band: v('#ds-corpo .ds-band'), kp: v('#ds-corpo .ds-kp'), lista: v('#ds-corpo .ds-lista'), strip: v('#ds-corpo .ds-strip'), w: document.documentElement.scrollWidth }; });
  ok(r.band && !r.kp && r.lista && !r.strip && r.w <= 390, 'telefono: numeri in una fascia, elenco delle date al posto della striscia, nessuno scorrimento orizzontale ' + JSON.stringify(r));
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
