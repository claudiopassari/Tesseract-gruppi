// Vista «Estesa» dell'Elenco (v0.84.3): tutte le colonne nell'ordine scelto, «Altri nomi» ed «Email» per fratello,
// modifica con controllo dell'email, riallineamento una tantum delle viste salvate, PDF. Solo dati dimostrativi.
// Uso: node tests/elenco-colonne.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
// v0.88.2: prima il nome, poi il cognome; il sesso prima di nascita ed età.
// «Altri nomi» nascosta per impostazione (v0.88.2), al suo posto dopo il cognome se la si mostra.
// v0.96: ordine definitivo: nome, preparazione (con «Ultima prep.»), dati della persona; incluso/escluso nascoste.
const ORD = ['tipo', 'nome', 'cognome', 'ruoli', 'livello', 'idoneo', 'casa', 'auto', 'ciclo', 'dispS', 'dispM', 'ultima', 'prossima', 'sesso', 'nasc', 'eta', 'indirizzo', 'tel', 'email', 'nfigli', 'figli', 'carismaNota'];
const BASE = ['tipo', 'nome', 'cognome', 'ruoli', 'livello', 'idoneo', 'casa', 'auto', 'ciclo', 'dispS', 'dispM', 'ultima', 'prossima', 'eta', 'indirizzo', 'tel', 'carismaNota', 'nfigli'];

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1600, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('fratelli'); });
  const cols = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k]')].map(x => x.dataset.k));
  ok(JSON.stringify(cols) === JSON.stringify(ORD), 'Estesa predefinita: tutte le colonne nell\'ordine indicato ' + cols.join(','));
  await T(() => { const t = window.__tesseract; t.vista.vis.push('nome2'); t.rendiFratelli(); });
  const cols2 = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k]')].map(x => x.dataset.k));
  ok(cols2.slice(0, 4).join() === 'tipo,nome,cognome,nome2', '«Altri nomi» mostrata: subito dopo il cognome ' + cols2.slice(0, 5).join());
  const h = await T(() => [...document.querySelectorAll('#f-tab thead th[data-k="nome2"], #f-tab thead th[data-k="email"]')].map(x => x.innerText.trim()));
  ok(h.some(x => /Altri nomi/i.test(x)) && h.some(x => /Email/i.test(x)), 'intestazioni «Altri nomi» ed «Email» ' + JSON.stringify(h));

  // Coppia: un valore per coniuge.
  const id = await T(() => { const t = window.__tesseract, S = t.S, c = S.persone.find(p => p.coppiaId != null), m = S.persone.find(p => p.coppiaId === c.coppiaId && p.id !== c.id);
    c.email = 'uno@example.org'; m.email = 'due@example.org'; c.nome2 = 'Prisca'; t.rendiFratelli(); return c.id; });
  const cel = await T(id => { const tr = document.querySelector(`#f-tab tr[data-id="${id}"]`) || [...document.querySelectorAll('#f-tab tr[data-id]')].find(r => r.innerText.includes('uno@example.org')); const e = tr && tr.querySelector('td[data-c="email"]'); return e && { n: e.querySelectorAll('.sc').length, t: e.innerText }; }, id);
  ok(cel && /uno@example\.org/.test(cel.t) && /due@example\.org/.test(cel.t), 'coppia: email dei due coniugi ' + JSON.stringify(cel));

  // Scrittura con controllo dell'email.
  const w = await T(() => { const t = window.__tesseract; return { ok: t.tbNorm ? t.tbNorm('email', ' Nuovo@Example.org ') : null, ko: t.tbNorm ? t.tbNorm('email', 'non valida') : null }; });
  if (w.ok) {
    ok(w.ok.v === 'nuovo@example.org' || w.ok.v === 'Nuovo@Example.org', 'email normalizzata ' + JSON.stringify(w.ok));
    ok(w.ko.scarta && /Email non valida/.test(w.ko.err), 'email non valida rifiutata');
  }

  // Riallineamento una tantum: una vista personalizzata salvata da una versione precedente passa alla nuova «Estesa».
  await T(() => { localStorage.removeItem('tesseract.estesa0843'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: ['nome', 'cognome', 'tel'], vis: ['nome', 'cognome', 'tel'], sort: { k: 'cognome', d: 1 }, w: { tel: 12 } })); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const v = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { vis: s.vis.length, w: s.w.tel, f: localStorage.getItem('tesseract.estesa0843') }; });
  ok(v.vis === ORD.length && v.w === 12 && v.f === 'true', 'vista salvata riallineata una volta, larghezze conservate ' + JSON.stringify(v));
  await T(() => { localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: ['nome', 'cognome', 'tel'], vis: ['nome', 'cognome', 'tel'], sort: { k: 'cognome', d: 1 }, w: {} })); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.colonne5')).vis.length === 3), 'riallineamento eseguito una volta sola');

  // v0.88.2: una vista «Estesa» salvata con l'ordine precedente prende una volta il nuovo ordine; larghezze conservate.
  const VEC = ['tipo', 'cognome', 'nome', 'nome2', 'nasc', 'eta', 'livello', 'ruoli', 'tel', 'email', 'indirizzo', 'casa', 'auto', 'forza', 'escludi', 'idoneo', 'dispS', 'dispM', 'nfigli', 'ciclo', 'figli', 'sesso', 'carismaNota'];
  await T(v => { localStorage.removeItem('tesseract.estesa0882'); localStorage.removeItem('tesseract.colonne096'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: v, vis: v, sort: { k: 'cognome', d: 1 }, w: { tel: 11 } })); }, VEC);
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const v2 = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { ord: s.ord.slice(0, 6), vis: s.vis.length, n2: s.vis.includes('nome2'), w: s.w.tel }; });
  ok(v2.ord.join() === 'tipo,nome,cognome,nome2,nb,nc' && v2.vis === ORD.length && !v2.n2 && v2.w === 11, 'Estesa salvata: nuovo ordine una volta, larghezze conservate ' + JSON.stringify(v2));

  // v0.96: una vista «Base» salvata (anche con l'ordine precedente alla v0.92.1) passa una volta alla nuova «Base».
  const VB = ['cognome', 'nome', 'livello', 'ruoli', 'casa', 'auto', 'forza', 'escludi'];
  await T(v => { localStorage.removeItem('tesseract.base0921'); localStorage.removeItem('tesseract.colonne096'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: v, vis: v, sort: { k: 'cognome', d: 1 }, w: { nome: 9 } })); }, VB);
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const vb = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { ord: s.ord.slice(0, 3).join(), vis: s.vis.length, w: s.w.nome, so: s.sort.k }; });
  ok(vb.ord === 'tipo,nome,cognome' && vb.vis === BASE.length && vb.w === 9 && vb.so === 'cognome', 'Base salvata: nuova «Base» una volta, larghezze e ordinamento per cognome conservati ' + JSON.stringify(vb));
  // v0.96: la vecchia «Estesa» (anche con «Altri nomi») prende una volta il nuovo ordine; le viste personalizzate restano.
  const VE = ['tipo', 'nome', 'cognome', 'sesso', 'nasc', 'eta', 'livello', 'ruoli', 'tel', 'email', 'indirizzo', 'casa', 'auto', 'forza', 'escludi', 'idoneo', 'dispS', 'dispM', 'nfigli', 'ciclo', 'figli', 'carismaNota', 'nome2'];
  await T(v => { localStorage.removeItem('tesseract.colonne096'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: v, vis: v, sort: { k: 'nome', d: -1 }, w: { email: 13 } })); }, VE);
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const ve = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { ord: s.ord.join(), vis: s.vis.length, w: s.w.email, so: s.sort.k, f: localStorage.getItem('tesseract.colonne096') }; });
  ok(ve.ord.startsWith('tipo,nome,cognome,nome2,nb,nc,ruoli,livello,idoneo,casa,auto,ciclo,dispS,dispM,ultima,prossima,forza,escludi,sesso') && ve.vis === ORD.length && ve.w === 13 && ve.so === 'nome' && ve.f === 'true', 'v0.96: Estesa salvata riordinata una volta ' + JSON.stringify(ve));
  // v0.98: la «Base» salvata con la v0.96 prende una volta «Prossima prep.» dopo «Ultima prep.».
  const B96 = BASE.filter(k => k !== 'prossima');
  await T(v => { localStorage.removeItem('tesseract.colonne098'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: v.concat(['sesso', 'nasc', 'email', 'figli', 'nome2', 'nb', 'nc', 'forza', 'escludi', 'prec', 'cont']), vis: v, sort: { k: 'cognome', d: 1 }, w: {} })); }, B96);
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  const v98 = await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); return { i: s.ord.indexOf('prossima') - s.ord.indexOf('ultima'), vis: s.vis.includes('prossima') }; });
  ok(v98.i === 1 && v98.vis, 'v0.98: Base salvata con «Prossima prep.» dopo «Ultima prep.» ' + JSON.stringify(v98));
  // v0.98: «Prossima prep.» mostra la prossima Eucaristia già pubblicata.
  const px = await T(() => { const t = window.__tesseract, S = t.S; t.caricaDemo(true);
    const p = S.persone.find(q => q.coppiaId == null && q.stato !== 'uscito'), d = new Date(); d.setDate(d.getDate() + 20);
    const k = d.toISOString().slice(0, 10);
    S.eventi.push({ id: 'test-pross', tipo: 'sabato', titolo: 'Prova', inizio: k + 'T21:00:00', fine: k + 'T22:00:00', membri: [p.id], unita: [[p.id]] });
    t.ultimePrep(); t.mostra('fratelli'); t.applicaPreset('base');
    const tr = document.querySelector(`#f-tab tr[data-id="${p.id}"]`), td = tr && tr.querySelector('td[data-c="prossima"]');
    return { t: td ? td.textContent : null, k: k.slice(8, 10) + '/' + k.slice(5, 7) }; });
  ok(px.t && px.t.includes(px.k), 'v0.98: «Prossima prep.» con la data della prossima Eucaristia ' + JSON.stringify(px));
  await T(() => { localStorage.removeItem('tesseract.colonne096'); localStorage.setItem('tesseract.colonne5', JSON.stringify({ ord: ['nome', 'tel'], vis: ['nome', 'tel'], sort: { k: 'cognome', d: 1 }, w: {} })); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.colonne5')).vis.join() === 'nome,tel'), 'v0.96: vista personalizzata non toccata');
  await T(() => { const s = JSON.parse(localStorage.getItem('tesseract.colonne5')); s.ord = ['cognome', 'nome'].concat(s.ord.filter(k => k !== 'nome' && k !== 'cognome')); localStorage.setItem('tesseract.colonne5', JSON.stringify(s)); });
  await page.reload(); await page.waitForFunction(() => window.__tesseract);
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.colonne5')).ord[0] === 'cognome'), 'Base: riordino una volta sola (lo spostamento fatto dopo resta)');

  // v0.96: «Base» compressa: colonne, icone con il testo al passaggio, ultima preparazione, scheda chiusa e riaperta.
  await page.setViewportSize({ width: 1600, height: 900 });
  await T(() => { const t = window.__tesseract; localStorage.removeItem('tesseract.pannelloPrimaBase'); t.caricaDemo(true); t.mostra('fratelli'); t.applicaPreset('estesa'); if (document.querySelector('#split-fr').classList.contains('coll')) t.comprimi(false); });
  const pid = await T(() => { const t = window.__tesseract, S = t.S, p = S.persone.find(q => q.coppiaId != null);
    S.storico.length = 0; S.eventi = S.eventi.filter(e => e.tipo !== 'sabato' && e.tipo !== 'martedi');
    p.tel = '333 111 2222'; p.indirizzo = 'Via Esempio 1, 20100 Milano'; p.escludi = true;
    const g = new Date(Date.now() - 20 * 864e5), k = g.getFullYear() + '-' + String(g.getMonth() + 1).padStart(2, '0') + '-' + String(g.getDate()).padStart(2, '0');
    const v = new Date(Date.now() - 500 * 864e5), kv = v.getFullYear() + '-' + String(v.getMonth() + 1).padStart(2, '0') + '-' + String(v.getDate()).padStart(2, '0');
    const fu = new Date(Date.now() + 20 * 864e5), kf = fu.getFullYear() + '-' + String(fu.getMonth() + 1).padStart(2, '0') + '-' + String(fu.getDate()).padStart(2, '0');
    S.storico.push({ id: 'ev:u1', ev: 'u1', tipo: 'sabato', inizio: k + 'T21:00', titolo: 'Eucaristia', unita: [[p.id]], stato: 'pubblicato', marc: 'no' });
    S.storico.push({ id: 'ev:u2', ev: 'u2', tipo: 'martedi', inizio: kv + 'T21:00', titolo: 'Parola', unita: [[p.id]], stato: 'pubblicato', marc: 'no' });
    S.storico.push({ id: 'ev:u3', ev: 'u3', tipo: 'sabato', inizio: kf + 'T21:00', titolo: 'Eucaristia', unita: [[p.id]], stato: 'pubblicato', marc: 'no' });
    t.stCambiato && t.stCambiato(); t.applicaPreset('base'); return { id: p.id, k, kv }; });
  const bs = await T(id => { const tr = document.querySelector(`#f-tab tr[data-id="${id}"]`) || [...document.querySelectorAll('#f-tab tr[data-id]')].find(r => r.querySelector('a[href^="tel:"]'));
    const q = s => tr && tr.querySelector(s), tab = document.querySelector('#f-tab'), tb = tab.querySelector('table');
    return { cols: [...document.querySelectorAll('#f-tab thead th[data-k]')].map(x => x.dataset.k).join(), coll: document.querySelector('#split-fr').classList.contains('coll'),
      tel: q('td[data-c="tel"] a') && q('td[data-c="tel"] a').getAttribute('href'), tt: q('td[data-c="tel"] a') && q('td[data-c="tel"] a').dataset.tip,
      ind: q('td[data-c="indirizzo"] a') && q('td[data-c="indirizzo"] a').href, it: q('td[data-c="indirizzo"] a') && q('td[data-c="indirizzo"] a').dataset.tip,
      tipo: !!q('td[data-c="tipo"] svg use[href="#i-users"]'), thIc: !!document.querySelector('#f-tab thead th[data-k="tel"] svg'),
      ult: q('td[data-c="ultima"]') && q('td[data-c="ultima"]').innerText.replace(/\s+/g, ' ').trim(), ie: !!q('td[data-c="nome"] .ie.ex'),
      fit: tb.offsetWidth <= tab.clientWidth, w: [tb.offsetWidth, tab.clientWidth] }; }, pid.id);
  ok(bs.cols === BASE.join(), 'Base: colonne nell\'ordine ' + bs.cols);
  ok(bs.coll, 'Base: scheda chiusa in automatico');
  ok(bs.tel === 'tel:3331112222' && /333 111 2222/.test(bs.tt), 'Base: telefono come icona che chiama ' + JSON.stringify([bs.tel, bs.tt]));
  ok(/google\.com\/maps\/search\/\?api=1&query=Via%20Esempio%201/.test(bs.ind) && /Via Esempio 1/.test(bs.it), 'Base: indirizzo come icona verso Google Maps');
  ok(bs.tipo && bs.thIc, 'Base: tipo e intestazioni a icona');
  const dd = pid.k.slice(8, 10) + '/' + pid.k.slice(5, 7), dv = pid.kv.slice(8, 10) + '/' + pid.kv.slice(5, 7) + '/' + pid.kv.slice(2, 4);
  ok(bs.ult === `E ${dd} P ${dv}`, 'Base: ultima preparazione (eventi futuri esclusi, anno per le date vecchie) ' + bs.ult);
  ok(bs.ie, 'segno «escluso» accanto al nome');
  ok(bs.fit, 'Base: la tabella sta nella larghezza a 1600 px ' + JSON.stringify(bs.w));
  await T(() => window.__tesseract.applicaPreset('estesa'));
  ok(await T(() => !document.querySelector('#split-fr').classList.contains('coll')), 'Estesa: la scheda torna aperta come prima');
  ok(await T(() => !!document.querySelector('#f-tab td[data-c="tel"] .rd') && !document.querySelector('#f-tab td[data-c="tel"] a.ico')), 'Estesa: telefono come testo');

  // PDF: colonne «Altri nomi» ed «Email» facoltative, spente.
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.apriPdfElenco(); });
  await page.waitForSelector('#pe-alt');
  ok(await T(() => !document.querySelector('#pe-alt').checked && !document.querySelector('#pe-mail').checked), 'PDF: «Altri nomi» ed «Email» spente per impostazione');
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
