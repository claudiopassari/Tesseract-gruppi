// v0.74.1: bozza. Importazione, «Apri dal dispositivo» e «Apri un backup» aprono una bozza che non viene salvata nel
// file della comunità; fascia blu, indicatore blu, bozza conservata sul dispositivo e ripresa all'accesso;
// «Torna al file della comunità», «Sostituisci» con backup di sicurezza e due conferme. Drive simulato.
// Uso: node tests/bozza.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const { driveSimulato, accediSimulato } = require('./lib-drive');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const D = driveSimulato();
  const { page, errori } = await apriApp(browser, D.rete);
  const T = (fn, a) => page.evaluate(fn, a);
  const dati = await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.S.impost.comunita = 'Prova'; return t.datiFile(); });
  const N = dati.persone.length;
  const SAVE = D.percorso('Tesseract/SAVE');
  const FID = D.crea('TesserACT_Prova.json', dati, SAVE);
  await T(() => window.__tesseract.init(false));
  await accediSimulato(page);
  await page.waitForFunction(() => !window.__tesseract.G.sporco && !window.__tesseract.G.incorso);
  const stato = () => T(() => { const t = window.__tesseract, f = document.getElementById('fascia'), b = document.getElementById('ind');
    return { bozza: t.G.bozza && t.G.bozza.orig, n: t.S.persone.length, fascia: f.hidden ? '' : f.textContent, ind: b.className + ' ' + b.textContent, ls: JSON.parse(localStorage.getItem('tesseract.bozza') || 'null') }; });
  const bodyFile = () => D.file.get(FID).body;
  const prima = bodyFile();

  // 1. Importazione: bozza, niente scritture su Drive.
  await T(() => { const t = window.__tesseract; return t.bozzaApri('csv', '', () => { t.S.persone.splice(0, 3); t.riindicizza(); }); });
  let s = await stato();
  ok(s.bozza === 'csv' && s.n === N - 3, 'importazione aperta come bozza');
  ok(/Bozza: non viene salvata in «Prova»/.test(s.fascia) && /Sostituisci il file della comunità/.test(s.fascia), 'fascia blu con il nome della comunità e i comandi');
  ok(/st-b/.test(s.ind) && /Bozza/.test(s.ind), 'indicatore blu «Bozza» ' + s.ind);
  await T(() => window.__tesseract.salva('sov'));
  await T(() => { window.__tesseract.S.persone[0].note = 'in bozza'; window.__tesseract.modificato && window.__tesseract.modificato(); });
  await page.waitForTimeout(1500);
  ok(bodyFile() === prima, 'nessuna scrittura nel file della comunità durante la bozza (Ctrl+S compreso)');
  s = await stato();
  ok(s.ls && s.ls.meta.orig === 'csv' && s.ls.dati.persone.length === N - 3, 'bozza conservata sul dispositivo');

  // 2. Torna al file della comunità: dati riletti da Drive, salvataggio automatico ripreso.
  await T(() => window.__tesseract.bozzaTorna(true));
  s = await stato();
  ok(!s.bozza && s.n === N && !s.fascia && /st-g/.test(s.ind) && !s.ls, 'ritorno al file della comunità: dati originali, fascia tolta, bozza cancellata');

  // 3. Apri dal dispositivo: bozza.
  await T(d => { const t = window.__tesseract; const x = JSON.parse(JSON.stringify(d)); x.persone = x.persone.slice(0, 5); return t.apriLocale(new File([JSON.stringify(x)], 'mio.json')); }, dati);
  s = await stato();
  ok(s.bozza === 'dispositivo' && s.n === 5 && /mio\.json/.test(s.fascia) && bodyFile() === prima, 'apri dal dispositivo: bozza, file della comunità invariato');

  // 4. Sostituisci: nome sbagliato annulla; nome giusto sostituisce dopo il backup di sicurezza.
  const sostituisci = async nome => {
    const p = T(() => window.__tesseract.bozzaSostituisci());
    await page.click('#cf-y');
    await page.fill('#ct-v', nome);
    await page.click('#ct-y');
    await p;
  };
  await sostituisci('Altro nome');
  ok((await stato()).bozza === 'dispositivo' && bodyFile() === prima, 'nome della comunità sbagliato: sostituzione annullata');
  await sostituisci('prova');
  await page.waitForFunction(() => !window.__tesseract.G.incorso);
  s = await stato();
  ok(!s.bozza && !s.fascia && JSON.parse(bodyFile()).persone.length === 5, 'sostituzione: file della comunità con i dati della bozza');
  const bk = D.inCartella(D.percorso('Tesseract/Backup')).filter(f => /sicurezza/.test(f.name));
  ok(bk.length === 1 && JSON.parse(bk[0].body).persone.length === N, 'backup di sicurezza del file precedente: ' + bk.map(f => f.name).join(','));
  ok(/st-g/.test(s.ind), 'dopo la sostituzione il salvataggio automatico riprende ' + s.ind);

  // 5. Apri un backup: anteprima come bozza, il file non cambia.
  const ora = bodyFile();
  await T(f => window.__tesseract.ripristinaBackup({ id: f.id, name: f.name, modifiedTime: new Date().toISOString() }), { id: bk[0].id, name: bk[0].name });
  s = await stato();
  ok(s.bozza === 'backup' && s.n === N && bodyFile() === ora, 'backup aperto come bozza');
  await T(() => window.__tesseract.bozzaTorna(true));

  // 6. Bozza rimasta sul dispositivo: proposta all'accesso e ripresa.
  await T(d => { const x = JSON.parse(JSON.stringify(d)); x.persone = x.persone.slice(0, 7); localStorage.setItem('tesseract.bozza', JSON.stringify({ email: 'prova@example.com', meta: { orig: 'csv', nome: '', dal: Date.now() }, dati: x })); }, dati);
  const p6 = T(() => window.__tesseract.bozzaOffri());
  await page.click('[data-r="riprendi"]');
  await p6;
  s = await stato();
  ok(s.bozza === 'ripresa' && s.n === 7 && /st-b/.test(s.ind), 'bozza del dispositivo ripresa all\'accesso');
  await T(() => window.__tesseract.bozzaTorna(true));

  ok(!errori.length, 'nessun errore: ' + errori.join(' | '));
});
