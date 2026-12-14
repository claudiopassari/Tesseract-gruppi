// Raccolta dati ridotta (v0.76): solo il modulo HTML (file o link), risposta caricata da file o incollata.
// Solo dati inventati. Uso: node tests/raccolta.js
'use strict';
const fs = require('fs'), path = require('path');
const { root, contatore, apri, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  // Il ricevitore Google non è più nel repository né nel programma.
  ok(!fs.existsSync(path.join(root, 'Ricevitore_Tesseract.gs')), 'ricevitore spostato in archivio/');
  const mod = fs.readFileSync(path.join(root, 'modulo.html'), 'utf8');
  ok(!/script\.google\.com|mailto:|sms:/.test(mod), 'modulo senza ricevitore, email e SMS');

  const { page, errori } = await apriApp(browser);
  await page.evaluate(() => window.__tesseract.apriRaccoltaDati());
  const voci = await page.evaluate(() => [...document.querySelectorAll('#host .rdi')].map(b => b.id).join(','));
  ok(voci === 'rd-file,rd-link,rd-imp,rd-inc', 'pannello con le sole vie del modulo ' + voci);
  ok(await page.evaluate(m => window.__tesseract.MODULO_HTML() === m, mod), 'MODULO_HTML uguale a modulo.html');
  ok(await page.evaluate(() => window.__tesseract.S.impost.racc === undefined), 'impostazioni del ricevitore assenti');

  // Modulo precompilato: link alla pagina del modulo con i dati, senza ricevitore.
  await page.evaluate(() => { const t = window.__tesseract; const x = document.querySelector('#host [data-x]'); if (x) x.click();
    t.caricaDati({ versione: 3, persone: [{ id: 1, nome: 'Mario', cognome: 'Prova', sesso: 'M', tel: '+39 333 0000000', nasc: '01/01/1980', indirizzo: 'Via di prova 1, 20100 Milano', livello: 3 }] });
    t.apriPrecompilato(t.S.persone[0]); });
  await page.waitForSelector('#pc-t');
  const msg = await page.inputValue('#pc-t');
  ok(/modulo\.html#d=[A-Za-z0-9_-]+/.test(msg) && !/[#&]r=/.test(msg), 'precompilato: link del modulo con i soli dati');

  // Pagina del modulo aperta con il link precompilato: quattro pulsanti, nessun «Invia» online, testo v9.
  const hash = msg.match(/#d=[A-Za-z0-9_-]+/)[0];
  const m = await apri(browser, 'modulo.html' + hash);
  await m.page.waitForFunction(() => window.__modulo);
  const bot = await m.page.evaluate(() => [...document.querySelectorAll('#bar button')].map(b => b.id).join(','));
  ok(bot === 'b-cond,b-wa,b-salva,b-copia', 'modulo: pulsanti di invio ' + bot);
  ok(await m.page.evaluate(() => !('RIC' in window.__modulo)), 'modulo: nessun ricevitore');
  const tx = await m.page.evaluate(() => { const M = window.__modulo; return M.testo(M.leggi()); });
  ok(/^Modulo: v9$/m.test(tx) && /Mario/.test(tx), 'modulo: testo v9 con i dati precompilati');
  ok(m.errori.length === 0, 'modulo senza errori ' + m.errori.join(' | '));

  // Il testo rimandato si carica da file: controllo e salvataggio nell'elenco.
  const tx2 = tx.replace('Mario', 'Mariano');
  await page.evaluate(() => { const x = document.querySelector('#host [data-x]'); if (x) x.click(); });
  await page.evaluate(t => window.__tesseract.importaModuli([new File([t], 'Prova_Mario.txt', { type: 'text/plain' })]), tx2);
  await page.waitForSelector('#im-go');
  await page.click('#im-go');
  await page.waitForFunction(() => !document.querySelector('#im-go'));
  const n = await page.evaluate(() => window.__tesseract.S.persone.map(p => p.nome).join(','));
  ok(/Mariano/.test(n), 'risposta caricata da file salvata nell\'elenco ' + n);
  ok(errori.length === 0, 'nessun errore della pagina ' + errori.join(' | '));
});
