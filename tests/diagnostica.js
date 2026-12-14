// Registro diagnostico (v0.72.7): voci per salvataggio riuscito e non riuscito, importazione, errori; rapporto senza dati personali
// (nomi, email, telefoni, chiavi, identificativi interi); tetto delle voci; conservazione dopo il ricaricamento; finestra e comandi.
// Drive è simulato. Uso: node tests/diagnostica.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
const FID = 'FILEabcdefghijklmnopq7Z9Q';

esegui(c, async browser => {
  let rotto = false, mod = 'M1', nm = 1;
  const rete = r => {
    const u = r.request().url(), m = r.request().method();
    if (!/googleapis\.com/.test(u)) return false;
    const js = (o, st) => { r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o) }); return true; };
    if (rotto) return js({ error: { message: 'Backend Error' } }, 500);
    if (m === 'GET' && u.includes(FID + '?fields=modifiedTime')) return js({ modifiedTime: mod });
    if (m === 'PATCH' && u.includes(FID + '?uploadType=media')) { mod = 'M' + (++nm); return js({ modifiedTime: mod }); }
    return js({});
  };
  const { page, errori } = await apriApp(browser, rete);
  const T = (fn, arg) => page.evaluate(fn, arg);
  const rapp = () => T(() => window.__tesseract.dgRapporto(500));

  ok(/pagina aperta/.test(await rapp()), 'apertura della pagina registrata');
  ok(/rapporto diagnostico · v\d+\.\d+/.test(await rapp()), 'intestazione con la versione');
  await T(() => window.__tesseract.caricaDemo(true));
  ok(/dati dimostrativi caricati \(\d+ fratelli\)/.test(await rapp()), 'caricamento dei dati dimostrativi registrato');

  // 1. Salvataggio riuscito su Drive simulato
  await T(fid => { const t = window.__tesseract; Object.assign(t.G, { stato: 'google', fitt: false, tok: 't', exp: Date.now() + 3600e3, fileId: fid, fileName: 'TesserACT.json', fileMod: 'M1', origine: 'drive' }); t.S.persone[0].note = (t.S.persone[0].note || '') + ' '; }, FID);
  await T(() => window.__tesseract.salva('sov'));
  let r = await rapp();
  ok(/salvataggio: «sov» → scritto/.test(r), 'salvataggio riuscito registrato');
  ok(/google: PATCH drive-upload files\/…7Z9Q\?uploadType=media&fields → ok/.test(r), 'richiesta a Drive con metodo, esito e identificativo ridotto');
  ok(!r.includes(FID) && !r.includes('abcdefghijklmnop'), 'identificativo del file mai intero');

  // 2. Salvataggio non riuscito: errore registrato, poi i tentativi automatici vengono fermati
  rotto = true;
  await T(() => window.__tesseract.salva('sov'));
  r = await rapp();
  ok(/e salvataggio: «sov» → non riuscito/.test(r), 'salvataggio non riuscito registrato come errore');
  ok(/e google: GET drive files\/…7Z9Q\?fields → 500/.test(r), 'risposta 500 di Drive registrata');
  ok(/indicatore: Salvato → Salvataggio…/.test(r), 'cambio dell\'indicatore registrato');
  await T(() => { const G = window.__tesseract.G; clearTimeout(G.tRit); G.tRit = null; });
  rotto = false;
  await T(() => window.__tesseract.salva('sov'));
  r = await rapp(); ok(/«sov» → scritto[^\n]*errore no[^\n]*$/.test(r) && !/fusione/.test(r), 'nuovo salvataggio riuscito dopo l\'errore');

  // 3. Importazione CSV
  await T(() => { const t = window.__tesseract, righe = [['ID', 'Nome', 'Cognome', 'Sesso'], ...t.S.persone.map(p => [String(p.id), p.nome, p.cognome, p.sesso])];
    const x = t.csvLeggiRighe(righe); if (!x.persone) throw new Error(JSON.stringify(x).slice(0, 300)); t.applicaImport(x.persone, 'sostituisci', x.cols); });
  r = await rapp();
  ok(/importazione: CSV\/Excel «sostituisci»: \d+ righe, \d+ colonne riconosciute/.test(r) && /importazione: applicata · \d+ fratelli/.test(r), 'importazione registrata con modo e numeri');

  // 4. Nessun dato personale
  const pers = await T(() => window.__tesseract.S.persone.map(p => [p.nome + ' ' + p.cognome, p.cognome, p.email, p.tel, p.indirizzo].filter(v => v && String(v).length > 3)));
  await T(() => { const t = window.__tesseract; t.dg('prova', 'i', 'scritto da mario.rossi@example.com, tel +39 000 1234567, chiave AIza' + 'x'.repeat(35)); });
  r = await rapp();
  ok(!pers.flat().some(v => r.includes(String(v))), 'nessun nome, cognome, email, telefono o indirizzo dei fratelli');
  ok(!/@example\.com/.test(r) && r.includes('[email]') && r.includes('[numero]') && !r.includes('x'.repeat(20)), 'email, telefoni e chiavi mascherati');

  // 5. Errore non gestito della pagina
  await T(() => setTimeout(() => { throw new Error('guasto di prova'); }, 0));
  await page.waitForTimeout(100);
  ok(/e pagina: errore: .*guasto di prova/.test(await rapp()), 'errore della pagina registrato');
  errori.length = 0;

  // 6. Tetto delle voci
  const n = await T(() => { const t = window.__tesseract; for (let i = 0; i < t.DG_MAX + 100; i++) t.dg('prova', 'i', 'voce ' + i); return t.dgLeggi().length; });
  ok(n === await T(() => window.__tesseract.DG_MAX), 'al massimo ' + n + ' voci');
  ok(/voce \d+$/.test(await T(() => window.__tesseract.dgRapporto(1))), 'le voci più vecchie escono per prime');

  // 7. Conservazione dopo il ricaricamento, con una nuova sessione
  await T(() => { const t = window.__tesseract; t.dg('prova', 'i', 'prima del ricaricamento'); t.dgScrivi(); });
  await page.reload();
  await page.waitForFunction(() => window.__tesseract);
  r = await rapp();
  ok(r.includes('prima del ricaricamento') && (r.match(/— sessione /g) || []).length >= 2, 'voci conservate e sessioni distinte dopo il ricaricamento');

  // 8. Finestra: comando del menu file, testo, svuota
  await page.waitForSelector('#ma-n', { timeout: 5000 }).then(() => page.click('#ma-n')).catch(() => {});
  await T(() => { const b = document.querySelector('#menu-file [data-fc="diag"]'); b.click(); });
  await page.waitForSelector('#dg-t');
  ok(/rapporto diagnostico/.test(await page.inputValue('#dg-t')), 'finestra aperta dal menu file con il rapporto');
  await page.click('#dg-sv');
  const dopo = await page.inputValue('#dg-t');
  ok(dopo.includes('diario svuotato') && !dopo.includes('prima del ricaricamento'), '«Svuota» cancella il diario');
  ok(await T(() => !!document.querySelector('#dg-cp') && !!document.querySelector('#dg-sc')), 'pulsanti Copia e Scarica presenti');

  ok(errori.length === 0, 'nessun errore della pagina' + (errori.length ? ': ' + errori.join(' | ') : ''));
});
