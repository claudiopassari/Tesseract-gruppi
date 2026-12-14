// Colori e simboli degli eventi (v0.67.6): predefiniti per tipo, Impostazioni (file dati), scelta per il singolo evento,
// scrittura e lettura su Google Calendar (simulato), «Applica agli eventi già pubblicati…», compleanni calcolati nel
// calendario dell'app e della serie. Solo dati dimostrativi. Uso: node tests/colori.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  // Google Calendar simulato: eventi in memoria, richieste registrate.
  const cal = new Map(), rich = [];
  const rete = r => {
    const u = r.request().url();
    if (!/googleapis\.com\/calendar\/v3\/calendars\/primary\/events/.test(u)) return false;
    const m = r.request().method(), body = r.request().postData() ? JSON.parse(r.request().postData()) : null;
    const id = decodeURIComponent((u.split('/events/')[1] || '').split('?')[0]);
    rich.push({ m, id, body });
    if (m === 'POST') { const ev = Object.assign({ status: 'confirmed' }, body); cal.set(ev.id, ev); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ev) }); return true; }
    if (m === 'PATCH') { const ev = cal.get(id); if (!ev) { r.fulfill({ status: 404, body: '{}' }); return true; }
      const pr = Object.assign({}, ev.extendedProperties && ev.extendedProperties.private, body.extendedProperties && body.extendedProperties.private);
      Object.assign(ev, body, { extendedProperties: { private: pr } }); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ev) }); return true; }
    if (m === 'GET') { r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [...cal.values()] }) }); return true; }
    r.fulfill({ status: 204, body: '' }); return true;
  };
  const { page, errori } = await apriApp(browser, rete);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { localStorage.removeItem('tesseract.compleanniVista'); window.__tesseract.caricaDemo(true); });

  // ---- Predefiniti e normalizzazione ----
  const st = await T(() => { const t = window.__tesseract; return ['sabato', 'martedi', 'compleanno', 'compfiglio', 'altro', 'xyz'].map(k => t.tipoStile(k)); });
  ok(st[0].c === '10' && st[1].c === '2' && st[2].c === '11' && st[3].c === '6' && st[4].c === '8', 'colori predefiniti per tipo');
  ok(st[0].s === '\u26EA' && st[1].s === '\u{1F3E0}' && st[2].s === '\u{1F382}' && st[3].s === '\u{1F388}' && st[4].s === '\u{1F4C5}' && st[5].c === '8', 'simboli predefiniti; tipo sconosciuto come gli eventi creati a mano');
  ok(await T(() => { const g = window.__tesseract.evSimL(); return g.length === 5 && g.reduce((n, x) => n + x[1].length, 0) === 30; }), 'set di 30 simboli in cinque gruppi');
  const nz = await T(() => window.__tesseract.normCalStile({ sabato: { c: '99', s: 'troppo lungo' }, martedi: { c: '3', s: 'nessuno' }, ignoto: { c: '1' }, altro: { c: null, s: '✨' } }));
  ok(JSON.stringify(nz) === JSON.stringify({ sabato: { c: null, s: null }, martedi: { c: '3', s: 'nessuno' }, altro: { c: null, s: '✨' } }), 'normCalStile: valori non validi scartati ' + JSON.stringify(nz));
  ok(await T(() => { const v = window.__tesseract.evSimValido; return v('\u{1F382}') && v('✝️') && v('AB') && !v('ABC') && !v('a b') && !v(''); }), 'simbolo libero: uno o due caratteri, senza spazi');

  // ---- Impostazioni: righe per tipo e selettore ----
  await T(() => window.__tesseract.mostra('impostazioni'));
  ok(await T(() => document.querySelectorAll('#i-stili .strow').length === 5), 'Impostazioni: cinque tipi di evento');
  ok(await T(() => [...document.querySelectorAll('.impgrid .card h2')].map(h => h.textContent).join('|').includes('Calendario della comunità|Calendario: cosa mostrare|Esportazione e importazione')), 'Impostazioni: tre riquadri del calendario');
  await page.click('#i-stili [data-st="sabato"]');
  ok(await T(() => { const p = document.querySelector('.pop.stp'); return !!p && p.querySelectorAll('.stc').length === 11 && p.querySelectorAll('.sts').length === 30 && !!p.querySelector('[data-s="nessuno"]') && !!p.querySelector('[data-rip]'); }), 'selettore: 11 colori, 30 simboli, nessun simbolo, ripristino');
  await page.click('.pop.stp .stc[data-c="7"]');
  await page.click('.pop.stp [data-s="\u{1F56F}️"]');
  let cs = await T(() => window.__tesseract.datiFile().impost.calStile);
  ok(cs.sabato && cs.sabato.c === '7' && cs.sabato.s === '\u{1F56F}️', 'scelta salvata nel file dati ' + JSON.stringify(cs));
  ok(await T(() => /Pavone/.test(document.querySelector('#i-stili [data-st="sabato"]').textContent)), 'riga aggiornata con il nome del colore');
  await page.fill('.pop.stp #stp-lib', 'ABC'); await page.click('.pop.stp [data-lib]');
  ok(await T(() => window.__tesseract.S.impost.calStile.sabato.s === '\u{1F56F}️'), 'simbolo libero troppo lungo rifiutato');
  await page.fill('.pop.stp #stp-lib', '☩'); await page.click('.pop.stp [data-lib]');
  ok(await T(() => window.__tesseract.S.impost.calStile.sabato.s === '☩'), 'simbolo libero accettato');
  await page.click('.pop.stp [data-rip]');
  cs = await T(() => window.__tesseract.S.impost.calStile.sabato);
  ok(cs.c === null && cs.s === null && !(await T(() => document.querySelector('.pop.stp'))), 'ripristino dei predefiniti (null) e chiusura del selettore');
  await page.click('#i-stili [data-st="martedi"]'); await page.click('.pop.stp [data-s="nessuno"]'); await page.keyboard.press('Escape');
  ok(await T(() => window.__tesseract.tipoStile('martedi').s === '' && window.__tesseract.S.impost.calStile.martedi.s === 'nessuno'), 'nessun simbolo per un tipo');
  await T(() => window.__tesseract.stileTipoCambia('martedi', '', '', true));

  // ---- Scrittura e lettura (perG, daG) ----
  const g = await T(() => { const t = window.__tesseract, o = { tipo: 'sabato', titolo: 'Preparazione', inizio: '2026-12-19T21:00', fine: '2026-12-19T23:00', luogo: '', descrizione: '' };
    const a = t.perG(o, false), b = t.perG(Object.assign({}, o, { cs: '3', ss: 'nessuno' }), false);
    const r = t.daG({ id: 'x1', summary: a.summary, colorId: a.colorId, start: { dateTime: '2026-12-19T21:00:00+01:00' }, end: { dateTime: '2026-12-19T23:00:00+01:00' }, extendedProperties: { private: a.extendedProperties.private } });
    const n = t.daG({ id: 'x2', summary: '\u{1F465} Evento esterno', start: { date: '2026-12-20' }, end: { date: '2026-12-21' } });
    return { a: { s: a.summary, c: a.colorId, p: a.extendedProperties.private }, b: { s: b.summary, c: b.colorId }, r: { t: r.titolo, sim: r.sim, c: r.colorId, app: r.app }, n: { t: n.titolo, app: n.app, sim: n.sim } }; });
  ok(g.a.s === '\u26EA Preparazione' && g.a.c === '10' && g.a.p.sim === '\u26EA' && g.a.p.cs === '' && g.a.p.ss === '', 'perG: simbolo nel titolo, colore e proprietà nascoste');
  ok(g.b.s === 'Preparazione' && g.b.c === '3', 'perG: scelta dell\'evento (colore Uva, nessun simbolo)');
  ok(g.r.t === 'Preparazione' && g.r.sim === '\u26EA' && g.r.c === '10' && g.r.app, 'daG: simbolo tolto dal titolo alla lettura');
  ok(g.n.t === '\u{1F465} Evento esterno' && !g.n.app && g.n.sim === '', 'daG: evento creato in Google lasciato intatto');

  // ---- Evento creato a mano, senza Google ----
  await T(() => window.__tesseract.mostra('calendario'));
  await page.click('#c-nuovo');
  await page.click('.mod-sc [data-mod=""]');
  ok(await T(() => /Grafite/.test(document.querySelector('#ev-stile').textContent) && /predefinito/.test(document.querySelector('#ev-stile').textContent)), 'modulo dell\'evento: colore e simbolo predefiniti del tipo');
  await page.click('#ev-stile');
  ok(await T(() => !!document.querySelector('.pop.stp .stpd[data-c=""].on') && !!document.querySelector('.pop.stp .stpd[data-s=""].on')), 'selettore dell\'evento: «Predefinito del tipo» preselezionato');
  await page.click('.pop.stp .stc[data-c="10"]'); await page.click('.pop.stp [data-s="\u{1F4D6}"]'); await page.keyboard.press('Escape');
  ok(await T(() => !!document.querySelector('#ev-tit')), 'Esc chiude il selettore e non il modulo');
  await page.fill('#ev-tit', 'Lettura della Parola');
  await page.click('#ev-ok'); await page.click('#cnf [data-r="si"]'); await page.waitForFunction(() => !document.querySelector('#ev-tit'));
  const ev = await T(() => { const e = window.__tesseract.S.eventi.find(x => x.titolo === 'Lettura della Parola'); return e && { c: e.colorId, sim: e.sim, cs: e.cs, ss: e.ss, app: e.app, id: e.id }; });
  ok(ev && ev.c === '10' && ev.sim === '\u{1F4D6}' && ev.cs === '10' && ev.ss === '\u{1F4D6}' && ev.app, 'evento in memoria con colore e simbolo scelti');
  ok(await T(id => { const b = document.querySelector(`#c-corpo [data-e="${id}"]`); return !!b && b.classList.contains('ecol') && /--ec:\s*#0b8043/.test(b.getAttribute('style')) && b.textContent.includes('\u{1F4D6} Lettura della Parola'); }, ev.id), 'calendario: colore e simbolo mostrati');

  // ---- «Applica agli eventi già pubblicati…» senza Google ----
  await T(() => window.__tesseract.stileTipoCambia('sabato', '2', '⭐'));
  const nd = await T(() => window.__tesseract.stileDifferenze(window.__tesseract.S.eventi).length);
  ok(nd > 0, 'differenze dopo il cambio di colore del Gruppo unico: ' + nd);
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.click('#i-stapp'); await page.waitForSelector('#host .modal');
  ok(await T(() => /Gruppo unico:/.test(document.querySelector('#host .modal').textContent)), 'anteprima: eventi da cambiare per tipo');
  await page.click('#cf-y'); await page.waitForTimeout(100);
  ok(await T(() => window.__tesseract.stileDifferenze(window.__tesseract.S.eventi).length === 0 && window.__tesseract.S.eventi.filter(e => e.tipo === 'sabato' && new Date(e.inizio).getFullYear() >= new Date().getFullYear()).every(e => e.colorId === '2' && e.sim === '⭐')), 'applicati: colore e simbolo nuovi');
  ok(await T(() => { const e = window.__tesseract.S.eventi.find(x => x.titolo === 'Lettura della Parola'); return e.colorId === '10'; }), 'evento con colore scelto per sé: invariato');
  await T(() => { window.__tesseract.stileTipoCambia('sabato', '', '', true); });

  // ---- Google Calendar simulato ----
  await T(() => { const { G } = window.__tesseract; Object.assign(G, { stato: 'google', tok: 't', exp: Date.now() + 3600e3, email: 'prova@example.org' }); });
  const r1 = await T(async () => { const t = window.__tesseract; const r = await t.salvaEvento({ tipo: 'martedi', titolo: 'Distribuzione', inizio: '2027-01-12T21:00', fine: '2027-01-12T23:00', luogo: '', descrizione: '', membri: [] }, null); return { t: r.titolo, c: r.colorId, sim: r.sim, id: r.id }; });
  const post = rich.find(x => x.m === 'POST');
  ok(post && post.body.summary === '\u{1F3E0} Distribuzione' && post.body.colorId === '2' && post.body.extendedProperties.private.sim === '\u{1F3E0}', 'Google: titolo con simbolo e colore nella richiesta');
  ok(r1.t === 'Distribuzione' && r1.c === '2' && r1.sim === '\u{1F3E0}', 'Google: evento letto senza simbolo nel titolo');
  // Evento di Tesseract pubblicato prima della v0.67.6 (senza colore né simbolo) e uno creato in Google.
  cal.set('vecchio1', { id: 'vecchio1', status: 'confirmed', summary: 'Preparazione della celebrazione', start: { dateTime: new Date().getFullYear() + '-12-30T21:00:00+01:00' }, end: { dateTime: new Date().getFullYear() + '-12-30T23:00:00+01:00' }, extendedProperties: { private: { tess: '1', tipo: 'sabato' } } });
  cal.set('esterno1', { id: 'esterno1', status: 'confirmed', summary: 'Cena', start: { dateTime: new Date().getFullYear() + '-12-30T20:00:00+01:00' }, end: { dateTime: new Date().getFullYear() + '-12-30T22:00:00+01:00' } });
  rich.length = 0;
  await page.click('#i-stapp'); await page.waitForSelector('#host .modal');
  ok(await T(() => /1 evento/.test(document.querySelector('#host .modal').textContent)), 'Google: anteprima con il solo evento da aggiornare');
  await page.click('#cf-y'); await page.waitForFunction(() => /Applica/.test(document.querySelector('#i-stapp').textContent));
  const pt = rich.filter(x => x.m === 'PATCH');
  ok(pt.length === 1 && pt[0].id === 'vecchio1' && pt[0].body.colorId === '10' && pt[0].body.summary === '\u26EA Preparazione della celebrazione', 'Google: aggiornato solo l\'evento di Tesseract, con colore e simbolo');
  ok(cal.get('esterno1').summary === 'Cena' && !cal.get('esterno1').colorId, 'Google: evento creato in Google non toccato');
  await T(() => { const { G } = window.__tesseract; G.stato = 'locale'; G.tok = null; });

  // ---- Compleanni calcolati ----
  const pers = await T(() => window.__tesseract.compPersone().map(x => ({ t: x.t, breve: x.breve, ck: x.ck })));
  ok(pers.some(x => x.t === 'f') && pers.some(x => x.t === 'c') && pers.every(x => /^[cf]/.test(x.ck)), 'compleanni: fratelli e figli con chiave stabile');
  ok(pers.filter(x => x.t === 'f').every(x => /^\S.* [A-ZÀ-Ý]\.$|^\S.* \S{2,}$/.test(x.breve)), 'titolo abbreviato «Nome C.»');
  const v = await T(() => { const t = window.__tesseract, p = t.compPersone().find(x => x.t === 'f' && x.d.a); return { v: t.compVoce(p, 2027), a: p.d.a, n: p.nome + ' ' + p.cog }; });
  ok(v.v.titolo.startsWith('Compleanno ') && v.v.desc === `${v.n} (${2027 - v.a} anni)` && v.v.k.startsWith('2027-'), 'voce: titolo e descrizione in testo semplice ' + v.v.desc);
  const fg = await T(() => { const t = window.__tesseract, p = t.compPersone().find(x => x.t === 'c' && x.gen.length); return p && t.compVoce(p, 2027).desc; });
  ok(fg && / di \S+/.test(fg), 'voce del figlio con i genitori: ' + fg);
  ok(await T(() => window.__tesseract.compData({ g: 29, m: 2, a: 2000 }, 2027) === '2027-02-28' && window.__tesseract.compData({ g: 29, m: 2, a: 2000 }, 2028) === '2028-02-29'), '29 febbraio: il 28 negli anni non bisestili');
  // Vista: fratelli sì, figli no per impostazione predefinita.
  const giorno = await T(() => { const t = window.__tesseract, p = t.compPersone().find(x => x.t === 'f'), y = new Date().getFullYear(); return t.compVoce(p, y).k; });
  const fgiorno = await T(() => { const t = window.__tesseract, p = t.compPersone().find(x => x.t === 'c'), y = new Date().getFullYear(); return t.compVoce(p, y).k; });
  await T(() => window.__tesseract.mostra('calendario'));
  const vedi = k => T(k => { const t = window.__tesseract; t.S.cal.mese = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, 1); document.querySelector('#c-vista [data-v="mese"]').click();
    const d = document.querySelector(`#c-corpo .dd[data-d="${k}"]`); return { f: d.querySelectorAll('.evc.cvirt.compleanno').length, c: d.querySelectorAll('.evc.cvirt.compfiglio').length, more: !!d.querySelector('.more') }; }, k);
  let x = await vedi(giorno);
  ok(x.f >= 1 || x.more, 'calendario: compleanno del fratello mostrato');
  ok((await vedi(fgiorno)).c === 0, 'calendario: compleanni dei figli nascosti per impostazione predefinita');
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.click('#i-cfi'); await page.click('#i-cfr');
  ok(await T(() => { const p = JSON.parse(localStorage.getItem('tesseract.compleanniVista')); return p.fi === true && p.fr === false; }), 'preferenza dei compleanni salvata sul dispositivo');
  await T(() => window.__tesseract.mostra('calendario'));
  x = await vedi(fgiorno);
  ok(x.c >= 1 || x.more, 'calendario: compleanni dei figli mostrati dopo l\'attivazione');
  ok(await T(() => !document.querySelector('#c-corpo .evc.cvirt.compleanno')), 'calendario: compleanni dei fratelli nascosti');
  await T(() => document.querySelector('#c-vista [data-v="agenda"]').click());
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.click('#i-cfr');
  // Un compleanno pubblicato sostituisce quello calcolato dello stesso anno.
  const sost = await T(k => { const t = window.__tesseract, p = t.compPersone().find(x => x.t === 'f'), y = +k.slice(0, 4), v = t.compVoce(p, y);
    const prima = t.compGiornoVis(v.k).filter(x => x.ck === p.ck).length;
    t.S.eventi.push({ id: 'cmp1', tipo: 'compleanno', ck: p.ck, titolo: v.titolo, inizio: v.k + 'T00:00', fine: v.k + 'T00:00', tuttoGiorno: true, descrizione: v.desc, membri: [], app: true, colorId: '5', sim: '\u{1F382}' });
    const dopo = t.compGiornoVis(v.k).filter(x => x.ck === p.ck).length;t.S.eventi = t.S.eventi.filter(e => e.id !== 'cmp1');return { prima, dopo }; }, giorno);
  ok(sost.prima === 1 && sost.dopo === 0, 'compleanno pubblicato: quello calcolato non si ripete');

  // ---- Calendario della serie ----
  await T(() => window.__tesseract.mostra('sorteggio'));
  await page.click('#srt-mode [data-m="ser"]');
  await T(k => { const t = window.__tesseract, d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + 1); t.serieData(0, k); t.serieData(1, d.toISOString().slice(0, 10)); }, giorno);
  ok(await T(k => { const d = document.querySelector(`#b-ser [data-cd="${k}"]`); if (!d) return false; const t = d.getAttribute('data-tip') || d.title || ''; return /Compleanno /.test(t) && !!d.querySelector('.scb'); }, giorno), 'serie: compleanno nel giorno e nella descrizione');

  // ---- Finestra Compleanni: lessico ----
  await T(() => window.__tesseract.mostra('fratelli'));
  await T(() => document.querySelector('#f-comp').click());
  ok(await T(() => { const t = document.querySelector('#host .modal').textContent; return /\d+ fratelli/.test(t) && !/\d+ persone/.test(t); }), 'finestra Compleanni: «fratelli»');

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
