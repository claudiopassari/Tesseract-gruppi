// Modelli di evento (v0.84): predefiniti, normalizzazione, file dati, stile degli eventi, «Nuovo evento», pannello
// dell'evento, pubblicazione dal Sorteggio, gestione dei modelli. Solo dati dimostrativi. Uso: node tests/modelli.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => window.__tesseract.caricaDemo(true));

  // ---- Predefiniti e normalizzazione ----
  const r0 = await T(() => { const t = window.__tesseract, l = t.modelliL();
    return { n: l.length, pred: l.every(m => m.pred), ids: l.map(m => m.id).join(','), case: t.modello('m-par-case'), eu: t.modello('m-eu-prep'),
      file: t.datiFile().modelli.length, luogo: t.S.luoghi.some(x => x.casa && x.nome === 'Nelle case') }; });
  ok(r0.n === 14 && r0.pred, '14 modelli predefiniti ' + r0.ids);
  ok(r0.case.tipo === 'martedi' && r0.case.orig === 'sor' && r0.case.g === '10' && r0.case.luogo === 'Nelle case', 'Parola (nelle case): Distribuzione, dal Sorteggio, Basilico, Nelle case');
  ok(r0.eu.tipo === 'sabato' && r0.eu.orig === 'sor' && r0.eu.g === '5' && r0.eu.s === '✝️', 'Eucaristia (di preparazione): Gruppo unico, Banana, croce');
  ok(r0.file === 14 && r0.luogo, 'modelli nel file dati; luogo «Nelle case» presente');
  const r1 = await T(() => { const t = window.__tesseract;
    const a = t.normModelli([
      { id: 'm-eu-prep', titolo: 'Eucaristia', tipo: 'altro', orig: 'man', g: '9', hex: '#123456', s: '🙏' },
      { id: 'mu1', titolo: 'Ritiro', tipo: 'altro', orig: 'sor', g: '99', hex: 'rosso', s: 'troppo lungo davvero' },
      { id: 'mu1', titolo: 'Doppio' }, { id: '', titolo: 'Senza id' }, null, 'x']);
    const e = a.find(m => m.id === 'm-eu-prep'), u = a.find(m => m.id === 'mu1');
    const sem = t.normModelli([], { sabato: { c: '3', s: '🙏' }, martedi: { c: '7', s: 'nessuno' } });
    return { n: a.length, e, u, sab: sem.find(m => m.id === 'm-eu-prep'), mar: sem.find(m => m.id === 'm-par-case') }; });
  ok(r1.n === 15, 'voci non valide scartate, predefiniti mancanti aggiunti (' + r1.n + ')');
  ok(r1.e.titolo === 'Eucaristia' && r1.e.tipo === 'sabato' && r1.e.orig === 'sor' && r1.e.g === '9' && r1.e.hex === '#123456' && r1.e.pred, 'predefinito modificato: tipo e origine bloccati, il resto conservato');
  ok(r1.u.orig === 'man' && r1.u.g === '8' && r1.u.hex === '#616161' && r1.u.s === '' && !r1.u.pred, 'modello dell\'utente normalizzato ' + JSON.stringify(r1.u));
  ok(r1.sab.g === '3' && r1.sab.s === '🙏' && r1.mar.g === '7' && r1.mar.s === '', 'file senza modelli: i colori scelti per tipo passano ai modelli dei sorteggi');

  // ---- Stile degli eventi ----
  const r2 = await T(() => { const t = window.__tesseract;
    const a = t.evStileCalc({ tipo: 'altro', mod: 'm-conv-m' }), b = t.evStileCalc({ tipo: 'altro', mod: 'm-conv-m', cs: '9', ss: 'nessuno' });
    const sab = t.modelloEv({ tipo: 'sabato', unita: [[1]] }), sab2 = t.modelloEv({ tipo: 'sabato' }), mar = t.modelloEv({ tipo: 'martedi', gruppi: [] });
    const comp = t.modelloEv({ tipo: 'compleanno' }), alt = t.modelloEv({ tipo: 'altro' });
    return { a, b, sab: sab && sab.id, sab2, mar: mar && mar.id, comp: comp && comp.id, alt,
      hx: t.evHexEv({ app: true, tipo: 'altro', mod: 'm-did', colorId: '4' }), hx2: t.evHexEv({ app: true, tipo: 'altro', mod: 'm-did', cs: '9', colorId: '9' }),
      hx3: t.evHexEv({ app: false, tipo: 'altro', colorId: '7' }) }; });
  ok(r2.a.c === '6' && r2.a.s === '🌿', 'stile dal modello: Mandarino e ramoscello');
  ok(r2.b.c === '9' && r2.b.s === '', 'scelte del singolo evento prevalgono sul modello');
  ok(r2.sab === 'm-eu-prep' && r2.sab2 === null && r2.mar === 'm-par-case' && r2.comp === 'm-comp' && r2.alt === null, 'modello predefinito per gli eventi senza modello');
  ok(r2.hx === '#f4a7c6' && r2.hx2 === '#3f51b5' && r2.hx3 === '#039be5', 'colore libero nell\'app: modello, colore scelto, evento esterno');

  // ---- «Nuovo evento»: scelta del modello ----
  await T(() => { const t = window.__tesseract; t.mostra('calendario'); });
  await page.click('#c-nuovo');
  await page.waitForSelector('.mod-sc');
  const nb = await T(() => ({ n: document.querySelectorAll('.mod-sc [data-mod]').length, man: window.__tesseract.modelliPer(false).length }));
  ok(nb.n === nb.man + 1 && nb.man === 12, 'scelta: tutti i 12 modelli (anche Eucaristia di preparazione e Parola nelle case) ed «Evento vuoto» ' + JSON.stringify(nb));
  const nb2 = await T(() => [...document.querySelectorAll('.mod-sc [data-mod]')].map(b => b.dataset.mod));
  ok(nb2.includes('m-eu-prep') && nb2.includes('m-par-case') && !nb2.includes('m-comp'), 'v0.90: «Nuovo evento» con i modelli dei sorteggi, senza i compleanni');
  await page.click('.mod-sc [data-mod="m-conv-m"]');
  await page.waitForSelector('#ev-ok');
  const d0 = await T(() => ({ t: document.querySelector('#ev-tit').value, m: document.querySelector('#ev-mod-sel').value, st: document.querySelector('#ev-stile').textContent }));
  ok(d0.t === 'Convivenza mensile' && d0.m === 'm-conv-m' && d0.st.includes('🌿'), 'pannello dal modello ' + JSON.stringify(d0));
  await page.selectOption('#ev-mod-sel', 'm-cant');
  ok(await T(() => document.querySelector('#ev-tit').value) === 'Cantori', 'cambio di modello: titolo aggiornato');
  const n0 = await T(() => window.__tesseract.S.eventi.length);
  await page.click('#ev-ok');
  await page.waitForSelector('#cnf [data-r="si"]');
  await page.click('#cnf [data-r="si"]');
  await page.waitForFunction(n => window.__tesseract.S.eventi.length === n + 1, n0);
  const e1 = await T(() => { const S = window.__tesseract.S, e = S.eventi.find(x => x.titolo === 'Cantori'); return e && { mod: e.mod, c: e.colorId, s: e.sim, tipo: e.tipo }; });
  ok(e1 && e1.mod === 'm-cant' && e1.c === '9' && e1.s === '🎵' && e1.tipo === 'altro', 'evento creato con il modello ' + JSON.stringify(e1));
  const cel = await T(() => { const t = window.__tesseract; t.S.cal.vista = 'mese'; t.rendiCal(); const b = [...document.querySelectorAll('.evc')].find(x => x.textContent.includes('Cantori')); return b && b.getAttribute('style'); });
  ok(cel && cel.includes('#3f51b5'), 'calendario: colore libero del modello ' + cel);

  // Evento vuoto
  await page.click('#c-nuovo');
  await page.waitForSelector('.mod-sc');
  await page.click('.mod-sc [data-mod=""]');
  await page.waitForSelector('#ev-ok');
  ok(await T(() => document.querySelector('#ev-tit').value === '' && document.querySelector('#ev-mod-sel').value === ''), 'evento vuoto: nessun modello');
  // Salva come modello
  await page.fill('#ev-tit', 'Ritiro di prova');
  await page.click('#ev-salvamod');
  const sm = await T(() => { const m = window.__tesseract.modelliL().find(x => x.titolo === 'Ritiro di prova'); return m && { pred: m.pred, orig: m.orig, tipo: m.tipo }; });
  ok(sm && !sm.pred && sm.orig === 'man' && sm.tipo === 'altro', 'salva come modello ' + JSON.stringify(sm));
  await T(() => { document.querySelector('#host').innerHTML = ''; });

  // ---- Gestione dei modelli ----
  await page.click('#c-altro');
  await page.click('[data-cal="modelli"]');
  await page.waitForSelector('.mod-l');
  const g0 = await T(() => ({ n: document.querySelectorAll('.mod-l .mod-r').length, del: document.querySelectorAll('.mod-l [data-ma="del"]').length }));
  ok(g0.n === 15 && g0.del === 1, 'elenco dei modelli: i predefiniti non si eliminano ' + JSON.stringify(g0));
  await page.click('#mod-nuovo');
  await page.waitForSelector('#md-ok');
  await page.fill('#md-tit', 'Pellegrinaggio');
  await page.selectOption('#md-orig', 'sor');
  await page.selectOption('#md-tipo', 'sabato');
  await T(() => { const i = document.querySelector('#md-hex'); i.value = '#00aa88'; });
  await page.fill('#md-ora', '09:30');
  await page.click('#md-ok');
  await page.waitForSelector('.mod-l');
  const g1 = await T(() => { const m = window.__tesseract.modelliL().find(x => x.titolo === 'Pellegrinaggio'); return m && { orig: m.orig, tipo: m.tipo, hex: m.hex, ora: m.ora }; });
  ok(g1 && g1.orig === 'sor' && g1.tipo === 'sabato' && g1.hex === '#00aa88' && g1.ora === '09:30', 'nuovo modello salvato ' + JSON.stringify(g1));
  // Modifica di un predefinito: tipo e origine bloccati
  await page.click('.mod-r[data-mid="m-par-com"] [data-ma="mod"]');
  await page.waitForSelector('#md-ok');
  ok(await T(() => document.querySelector('#md-tipo').disabled && document.querySelector('#md-orig').disabled), 'predefinito: incontro e uso non modificabili');
  await page.fill('#md-tit', 'Parola in parrocchia');
  await page.click('#md-ok');
  await page.waitForSelector('.mod-l');
  ok(await T(() => window.__tesseract.modello('m-par-com').titolo === 'Parola in parrocchia'), 'predefinito rinominato');
  // Eliminazione
  await page.click('.mod-r:has-text("Ritiro di prova") [data-ma="del"]');
  await page.waitForFunction(() => !window.__tesseract.modelliL().some(x => x.titolo === 'Ritiro di prova'));
  ok(true, 'modello dell\'utente eliminato');
  ok(await T(() => !window.__tesseract.modelloElimina('m-comp') && !!window.__tesseract.modello('m-comp')), 'predefinito: eliminazione rifiutata');
  await T(() => { document.querySelector('#host').innerHTML = ''; });

  // ---- File dati: andata e ritorno ----
  const f = await T(() => { const t = window.__tesseract, j = JSON.parse(JSON.stringify(t.datiFile()));
    t.caricaDati(j); return { n: t.S.modelli.length, p: !!t.modello('m-par-com') && t.modello('m-par-com').titolo, g: t.modelliL().some(m => m.titolo === 'Pellegrinaggio') }; });
  ok(f.n === 15 && f.p === 'Parola in parrocchia' && f.g, 'modelli salvati e riletti dal file ' + JSON.stringify(f));

  // ---- Pubblicazione dal Sorteggio: modello predefinito, selezionabile ----
  await T(() => window.__tesseract.mostra('sorteggio'));
  await T(() => { document.querySelector('#s-dim').value = 4; });
  await page.click('#b-go');
  const q = await page.waitForSelector('#host [data-r="si"]', { timeout: 400 }).catch(() => null);
  if (q) await q.click();
  await page.waitForFunction(() => window.__tesseract.S.board.sab);
  await page.click('#b-cal');
  await page.waitForSelector('#ev-ok');
  const p0 = await T(() => ({ t: document.querySelector('#ev-tit').value, m: document.querySelector('#ev-mod-sel').value,
    o: [...document.querySelectorAll('#ev-mod-sel option')].map(x => x.value).join(',') }));
  ok(p0.t === 'Eucaristia (di preparazione)' && p0.m === 'm-eu-prep', 'Sorteggio: modello predefinito ' + JSON.stringify(p0));
  ok(p0.o.split(',')[0] === 'm-eu-prep' && p0.o.includes('m-par-case') && p0.o.includes('m-eu-osp') && p0.o.includes('m-altro') && !p0.o.includes('m-comp'), 'v0.90: Sorteggio, tutti i modelli, prima quello del tipo ' + p0.o);
  // v0.90: gruppo unico pubblicato come Parola: tipo martedi, un solo gruppo, marcatura proposta come per l'Eucaristia
  await T(() => { const s = document.querySelector('#ev-mod-sel'); s.value = 'm-par-case'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  const p1 = await T(() => ({ t: document.querySelector('#ev-tit').value, mk: !!(document.querySelector('#ev-marca') || {}).checked }));
  ok(p1.t === 'Parola (nelle case)' && p1.mk, 'v0.90: modello Parola sul gruppo unico, marcatura accesa ' + JSON.stringify(p1));
  await T(() => { const m = document.querySelector('#ev-marca'); if (m) m.checked = false; });
  await page.click('#ev-ok');
  const cf = await page.waitForSelector('#cnf [data-r="si"]', { timeout: 1500 }).catch(() => null);
  if (cf) await cf.click();
  await page.waitForFunction(() => !document.querySelector('#ev-ok'), null, { timeout: 4000 }).catch(() => {});
  const p2 = await T(() => {
    const t = window.__tesseract, e = t.S.eventi.find(x => x.id === t.S.board.sab.eventoId);
    const v = e && t.S.storico.find(x => x.ev === String(e.id));
    return e ? { tipo: e.tipo, mod: e.mod, un: !!e.unita, gr: !!e.gruppi, desc: e.descrizione.startsWith('Gruppo di preparazione'), vt: v && v.tipo, vu: !!(v && v.unita),
      pub: t.pubblicazioni().some(x => x.id === e.id && x.tipo === 'martedi') } : null;
  });
  ok(p2 && p2.tipo === 'martedi' && p2.mod === 'm-par-case' && p2.un && !p2.gr && p2.desc, 'v0.90: evento della Parola con un solo gruppo ' + JSON.stringify(p2));
  ok(p2 && p2.vt === 'martedi' && p2.vu && p2.pub, 'v0.90: storico e pubblicazioni con il tipo scelto ' + JSON.stringify(p2));
  await T(() => { document.querySelector('#host').innerHTML = ''; });

  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
