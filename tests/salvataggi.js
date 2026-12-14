'use strict';
// v0.59: riepilogo «File e salvataggi», eliminazione di «Ripristina dai gruppi», glossario unico nelle etichette.
const { contatore, apri, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  const ev = (f, a) => page.evaluate(f, a);

  // Riepilogo del file e dei salvataggi.
  await ev(() => { localStorage.removeItem('ultBackup'); window.__tesseract.rendiFileImp(); });
  const st0 = await ev(() => document.getElementById('i-stato').textContent);
  c.ok(/File dati/.test(st0) && /Dati dimostrativi/.test(st0) && /Cartella/.test(st0) && /Ultimo salvataggio/.test(st0), 'riepilogo: file, cartella, ultimo salvataggio');
  c.ok(/Ultima copia sul dispositivo\s*nessuno/.test(st0), 'riepilogo: nessuna copia sul dispositivo');
  c.ok(!/Ultimo backup mensile/.test(st0), 'senza Google e senza backup: righe dei backup su Drive assenti');
  await ev(() => window.__tesseract.notaBackup('manuale', 'TesserACT_Backup_2026-12-01_101500_manuale.json', new Date(2026, 11, 1, 10, 15).getTime()));
  const st1 = await ev(() => document.getElementById('i-stato').textContent);
  c.ok(/Ultimo backup manuale\s*01\/12\/2026 alle 10:15TesserACT_Backup_2026-12-01_101500_manuale\.json/.test(st1), 'backup manuale: data e nome del file');
  c.ok(/Ultimo backup mensile\s*nessuno/.test(st1), 'backup mensile: nessuno');
  // Dall'elenco dei backup su Drive: il più recente per tipo, senza tornare indietro.
  const u = await ev(() => window.__tesseract.bkDaLista([
    { name: 'TesserACT_Backup_2026-10-01_090000_automatico.json' },
    { name: 'TesserACT_Backup_2026-11-01_090000_automatico.json' },
    { name: 'TesserACT_Backup_2026-09-03_mensile.json' },
    { name: 'TesserACT_Backup_2026-11-20_120000_manuale.json' },
    { name: 'TesserACT_Backup_2026-11-21_120000_sicurezza.json' },
    { name: 'altro.json' }]));
  c.ok(u.mensile.n === 'TesserACT_Backup_2026-11-01_090000_automatico.json', 'elenco Drive: ultimo mensile (nomi precedenti «automatico»)');
  c.ok(u.manuale.n === 'TesserACT_Backup_2026-12-01_101500_manuale.json', 'elenco Drive: il manuale più recente già noto resta');
  c.ok(u.sicurezza && /sicurezza/.test(u.sicurezza.n), 'elenco Drive: ultimo di sicurezza');
  c.ok(await ev(() => /Ultimo backup di sicurezza/.test(document.getElementById('i-stato').textContent)), 'riepilogo aggiornato con il backup di sicurezza');
  await ev(() => { window.__tesseract.notaBackup('dispositivo', 'TesserACT_prova.json'); });
  c.ok(await ev(() => /Ultima copia sul dispositivo\s*oggi alle \d\d:\d\dTesserACT_prova\.json/.test(document.getElementById('i-stato').textContent)), 'copia sul dispositivo: oggi, con il nome');
  // Il campo «Nome della comunità» non perde il fuoco quando il riepilogo si aggiorna.
  await ev(() => { document.querySelector('[data-tab="impostazioni"]').click(); });
  await ev(() => document.getElementById('i-com').focus());
  await ev(() => window.__tesseract.notaBackup('manuale', 'TesserACT_Backup_2026-12-02_101500_manuale.json'));
  c.ok(await ev(() => document.activeElement && document.activeElement.id === 'i-com'), 'aggiornamento del riepilogo senza perdere il fuoco');

  // «Ripristina dai gruppi» eliminato; il formato attivo, premuto di nuovo, riscrive il testo.
  await ev(() => { const T = window.__tesseract, ids = T.famiglie().filter(f => f.ps.length === 1).slice(0, 4).map(f => f.ps[0].id);
    T.apriEvento(null, { tipo: 'martedi', inizio: new Date().toISOString(), struttura: { gruppi: [{ unita: [[ids[0]], [ids[1]]], resp: ids[0] }, { unita: [[ids[2]], [ids[3]]], resp: ids[3] }] } }); });
  c.ok(await ev(() => !!document.getElementById('ev-desc') && !document.getElementById('ev-rig')), 'evento: «Ripristina dai gruppi» assente');
  const gen = await ev(() => document.getElementById('ev-desc').value);
  c.ok(/\[ref\.\]/.test(gen), 'evento: testo generato con [ref.]');
  await ev(() => { document.getElementById('ev-desc').value = 'testo cambiato'; });
  const attivo = await ev(() => document.querySelector('#ev-fmt button.on').dataset.v);
  await page.click(`#ev-fmt [data-v="${attivo}"]`);
  c.ok(await ev(() => document.getElementById('ev-desc').value) === 'testo cambiato', 'primo clic sul formato attivo: chiede conferma, testo intatto');
  await page.click(`#ev-fmt [data-v="${attivo}"]`);
  c.ok(await ev(() => document.getElementById('ev-desc').value) === gen, 'secondo clic: testo riscritto dai gruppi');
  await page.keyboard.press('Escape');

  // Glossario: etichette nell'interfaccia.
  const html = await ev(() => document.body.innerHTML);
  c.ok(/Sempre escluso/.test(html) && /Sempre incluso/.test(html) && !/>Escludi</.test(html) && !/>Forza</.test(html), 'etichette «Sempre escluso» e «Sempre incluso»');
  c.ok(await ev(() => /Gruppo unico/.test(document.querySelector('#srt-mode [data-m="sab"]').textContent)), 'modo di sorteggio «Gruppo unico»');
  c.ok(!/Idoneo capogruppo/.test(html) && /Idoneo come referente/.test(html), '«Idoneo come referente»');
  c.ok(await ev(() => document.querySelector('#ab-modo [data-v="per"]').textContent === 'Fratelli'), 'Abbinamenti: «Fratelli»');
  // «Membro» è sostituito da «fratello» nei testi visibili (le proprietà interne degli eventi non contano).
  c.ok(await ev(() => { const x = document.body.cloneNode(true); x.querySelectorAll('script,style').forEach(e => e.remove()); return !/\bpersone?\b/i.test(x.innerHTML.replace(/ data-[a-z-]+="[^"]*"/g, '')); }), 'nessun «persona» o «persone» nei testi della pagina (v0.65)');
  // Testi generati dal codice: nessuna occorrenza di «persona/persone/membro/membri» tra le stringhe dei moduli (eccezioni: foglio Excel «Persone», identificatori, commenti).
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'src', 'js');
  const resid = [];
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => {
    const s = l.replace(/ogni persona nel foglio «Persone»|per le nuove persone resta vuoto|sheet name="Persone"|Persone!\$/g, '')
      .replace(/(^\s*|[{,]\s*)(persona|persone|membro|membri)(:|\.(?=\w))/gi, '$1'); // chiavi e variabili a inizio riga (identificatori)
    if (/^\s*(\/\*|\*|\/\/)/.test(s)) return;
    const m = s.match(/(^|[ >"'(«`])(persona|persone|membro|membri)([ ,.;:!?)»<"'`]|$)/gi);
    if (m && !/function completezza\(/.test(s) && !/\/\*.*\*\/\s*$/.test(s.slice(s.indexOf('/*')))) resid.push(f + ':' + (i + 1) + ' ' + m.join('|'));
  });
  c.ok(resid.length === 0, 'nessuna occorrenza di persona/persone/membro/membri nei testi dei moduli: ' + resid.slice(0, 5).join('; '));
  c.ok(await ev(() => { const x = document.body.cloneNode(true); x.querySelectorAll('script,style').forEach(e => e.remove()); return !/\bmembr[oi]\b/i.test(x.innerHTML.replace(/ data-[a-z-]+="[^"]*"/g, '')); }), 'nessun «membro» o «membri» nella pagina');
  c.ok(await ev(() => document.querySelector('#f-vis [data-v="per"]').textContent === 'Fratelli'), 'vista dell\'elenco: «Fratelli»');
  await page.click('#btn-info');
  c.ok(await ev(() => { const g = document.getElementById('inf-glos'); return !!g && ['Fratello', 'Referente', 'Marcatura', 'Gruppo unico', 'Sempre incluso', 'Sempre escluso'].every(t => [...g.querySelectorAll('dt')].some(d => d.textContent === t)); }), 'Informazioni: glossario con i termini principali');
  await page.keyboard.press('Escape');

  // Importazione: intestazioni nuove e vecchie riconosciute.
  const imp = await ev(() => { const T = window.__tesseract, a = T.csvLeggi('Nome;Cognome;Sempre escluso;Sempre incluso;Idoneo come referente;Disponibile Gruppo unico\nAnna;Prova;sì;;sì;no'), b = T.csvLeggi('Nome;Cognome;Escludi;Forza;Idoneo;Disponibile Singolo\nAnna;Prova;;sì;;no');
    return [a.persone[0].escludi, a.persone[0].forza, a.persone[0].idoneo, a.persone[0].dispS, b.persone[0].escludi, b.persone[0].forza, b.persone[0].dispS]; });
  c.ok(JSON.stringify(imp) === JSON.stringify([true, false, true, false, false, true, false]), 'CSV: intestazioni nuove e vecchie ' + JSON.stringify(imp));

  c.ok(!errori.length, 'nessun errore: ' + errori.join(' | '));
});
