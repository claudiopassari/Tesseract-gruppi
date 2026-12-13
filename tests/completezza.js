// Completezza dei dati (v0.51): campi mancanti o da verificare, indicatore, finestra, filtro dell'elenco.
// Solo dati inventati. Uso: node tests/completezza.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

const P = (id, nome, cognome, x) => Object.assign({ id, nome, cognome, sesso: 'M', tel: '+39 000 0000 ' + (100 + id), nasc: '01/01/1980',
  indirizzo: 'Via di prova ' + id + ', 20100 Milano', lat: 45.4, lng: 9.1, livello: 3, email: 'p' + id + '@example.com' }, x);
const PERSONE = [
  P(1, 'Marco', 'Prova', { coppiaId: 1 }), P(2, 'Anna', 'Prova', { coppiaId: 1, sesso: 'F', tel: '', nasc: '' }),   // moglie: telefono e nascita
  P(3, 'Luca', 'Esempio', { coppiaId: 2, indirizzo: '' }), P(4, 'Sara', 'Esempio', { coppiaId: 2, sesso: 'F', indirizzo: '' }),  // indirizzo: una sola voce
  P(5, '', 'Senza', {}),                                    // grave
  P(6, 'Gino', 'Dubbio', { tel: '12', email: 'gino@', nasc: '03/04', figli: 'Leo, Ada (01/02/2015)' }),  // dubbi + anno
  P(7, 'Ugo', 'Lontano', { lat: null, lng: null }),         // non sulla mappa
  P(8, 'Ivo', 'Andato', { livello: -1, tel: '' }),          // non attivo: escluso di default
  P(9, 'Ada', 'Completa', { sesso: 'F' }),
  P(10, 'Eva', 'Nomail', { sesso: 'F', email: '' }),        // email mancante: contata solo con l'opzione
];

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(ps => { const t = window.__tesseract; t.caricaDati({ versione: 3, persone: ps }); t.mostra('fratelli'); }, PERSONE);

  const R = o => page.evaluate(o => { const t = window.__tesseract, prima = JSON.stringify(t.S.persone), r = t.completezza(t.S.persone, o);
    return { conta: r.conta, chiavi: r.schede.map(s => s.key), voci: Object.fromEntries(r.schede.map(s => [s.key, s.voci.map(v => v.id + (v.pid ? ':' + v.pid : ''))])), puro: prima === JSON.stringify(t.S.persone) }; }, o);
  const r = await R(undefined);
  ok(r.puro, 'funzione pura: dati invariati');
  ok(JSON.stringify(r.voci.c1) === JSON.stringify(['tel:2', 'nasc:2']), 'coppia: voci sul coniuge giusto ' + JSON.stringify(r.voci.c1));
  ok(JSON.stringify(r.voci.c2) === JSON.stringify(['ind']), 'indirizzo contato una volta per famiglia ' + JSON.stringify(r.voci.c2));
  ok(r.voci.s5 && r.voci.s5.includes('nome:5') && r.chiavi[0] === 's5', 'nome mancante: grave, in testa all\'elenco');
  ok(JSON.stringify((r.voci.s6 || []).slice().sort()) === JSON.stringify(['anno:6', 'emailx:6', 'figli', 'telx:6']), 'dubbi e anno mancante ' + JSON.stringify(r.voci.s6));
  ok(JSON.stringify(r.voci.s7) === JSON.stringify(['geo']), 'indirizzo non sulla mappa');
  ok(!r.voci.s8 && !r.voci.s9 && !r.voci.s10, 'esclusi: non attivo, scheda completa, email facoltativa');
  ok(r.conta.tel === 1 && r.conta.ind === 1 && r.conta.email === 0, 'conteggi per campo');
  const r2 = await R({ email: true, inattivi: true });
  ok(r2.voci.s10 && r2.voci.s10.includes('email:10') && r2.voci.s8 && r2.voci.s8.includes('tel:8'), 'opzioni: email e non attivi');
  const r3 = await R({ liv: { grave: false, imp: true, utile: false, dubbi: false } });
  ok(!r3.voci.s5 && !r3.voci.s6 && JSON.stringify(r3.voci.c1) === JSON.stringify(['tel:2']), 'livelli disattivati');

  // Indicatore: numero di schede, aggiornato dopo una modifica.
  const ind = () => page.evaluate(() => { const e = document.querySelector('#f-ncompl'); return e.hidden ? 0 : +e.textContent; });
  ok(await ind() === 5, 'indicatore: 5 schede ' + await ind());
  await page.evaluate(() => { const t = window.__tesseract; t.S.byId.get(7).lat = 45.5; t.S.byId.get(7).lng = 9.2; t.modificato('prova'); t.mostra('fratelli'); });
  ok(await ind() === 4, 'indicatore aggiornato dopo la modifica');

  // Finestra: riepilogo, filtro per campo, opzioni salvate, voce che apre la scheda nel campo.
  await page.evaluate(() => window.__tesseract.apriCompletezza());
  ok(await page.locator('#host .modal h2', { hasText: 'Completezza dei dati' }).count() === 1, 'finestra aperta');
  ok(await page.locator('#host .cpl-r').count() === 4, 'una riga per scheda');
  await page.click('#host [data-cf="tel"]');
  ok(await page.locator('#host .cpl-r').count() === 1, 'filtro per campo nel riepilogo');
  await page.click('#host [data-co="email"]');
  ok(await page.evaluate(() => window.__tesseract.complOpz().email) === true && await ind() === 5, 'opzione salvata e indicatore ricalcolato');
  await page.click('#host [data-co="email"]');
  await page.click('#host .cpl-v [data-cv="tel"][data-cp="2"]');
  ok(await page.locator('#host .modal').count() === 0, 'voce: finestra chiusa');
  const f = await page.evaluate(() => { const a = document.activeElement; return { k: a && a.dataset.k, pid: a && a.dataset.pid, sel: window.__tesseract.S.selId }; });
  ok(f.k === 'tel' && f.pid === '2' && f.sel === 2, 'voce: scheda aperta nel campo ' + JSON.stringify(f));

  // Testo del riepilogo.
  const tx = await page.evaluate(() => { const t = window.__tesseract; return t.complTesto(t.completezza(t.S.persone, t.complOpz())); });
  ok(/4 schede da completare/.test(tx) && /Telefono: 1/.test(tx) && /Telefono \(Anna\)/.test(tx), 'testo del riepilogo');

  // «Mostra nell'elenco»: filtro «Dati incompleti».
  await page.evaluate(() => window.__tesseract.apriCompletezza());
  await page.click('#cpl-el');
  const righe = await page.evaluate(() => [...document.querySelectorAll('#f-tab tbody tr[data-id]')].map(r => +r.dataset.id).sort((a, b) => a - b));
  ok(JSON.stringify(righe) === JSON.stringify([1, 3, 5, 6]), 'elenco filtrato sulle schede incomplete ' + JSON.stringify(righe));
  ok(await page.locator('#f-chips [data-fc="f:incompl"]').count() === 1, 'filtro visibile tra i filtri attivi');

  // «Richiedi aggiornamento» apre la funzione esistente.
  await page.evaluate(() => window.__tesseract.apriCompletezza());
  await page.click('#host [data-crq]');
  ok(await page.locator('#host .modal').count() === 1 && await page.locator('#host [data-cpl]').count() === 0, 'richiesta di aggiornamento aperta');
  // Dati dimostrativi (v0.52): ogni difetto voluto è riconosciuto, i dati completi no.
  const dm = await page.evaluate(() => { const t = window.__tesseract; t.caricaDemo(true, 20);
    const r = t.completezza(t.S.persone, t.complOpz()), nome = k => t.S.persone.find(p => (p.coppiaId != null ? 'c' + p.coppiaId : 's' + p.id) === k).cognome;
    return { n: r.schede.length, v: Object.fromEntries(r.schede.map(s => [nome(s.key), s.voci.map(v => v.id).sort().join(',')])) }; });
  const atteso = { Colombo: 'emailx,figli', Ferrari: 'ind', Ricci: 'anno', Gallo: 'tel', Costa: 'telx', Fontana: 'geo', Moretti: 'nasc', Santoro: 'sesso' };
  ok(JSON.stringify(dm.v, Object.keys(dm.v).sort()) === JSON.stringify(atteso, Object.keys(atteso).sort()), 'demo: difetti voluti riconosciuti ' + JSON.stringify(dm.v));
  ok(dm.n === 8, 'demo: 8 schede da completare (Serra, non attivo, escluso) ' + dm.n);
  // v0.69.2: nei 70 fratelli predefiniti, 4 difetti voluti in più fra i 50 aggiunti (il fratello che ha lasciato è escluso)
  const d70 = await page.evaluate(() => { const t = window.__tesseract; t.caricaDemo(true);
    const r = t.completezza(t.S.persone, t.complOpz()); return { tot: t.S.persone.length, n: r.schede.length, v: r.schede.map(s => s.voci.map(v => v.id).join(',')).sort().join(' ') }; });
  ok(d70.tot === 70 && d70.n === 12 && /\bemailx\b.*/.test(d70.v), 'demo da 70: 12 schede da completare ' + JSON.stringify(d70));
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
