// v0.74.2: backup a rotazione e nomi leggibili. Giornaliero, settimanale e mensile al primo accesso del giorno,
// ultimi 7, 8, 12 e 10 di sicurezza; i più vecchi nel cestino di Drive; manuali e duplicati mai eliminati;
// nomi «<Comunità> · tipo · data»; tipi riconosciuti anche dai nomi precedenti. Drive simulato. Uso: node tests/backup.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const { driveSimulato, accediSimulato } = require('./lib-drive');
const c = contatore(), ok = c.ok;
const ymd = d => d.toISOString().slice(0, 10);

esegui(c, async browser => {
  const D = driveSimulato();
  const { page, errori } = await apriApp(browser, D.rete);
  const T = (fn, a) => page.evaluate(fn, a);
  const dati = await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.S.impost.comunita = 'Prova'; return t.datiFile(); });
  D.crea('TesserACT_Prova.json', dati, D.percorso('Tesseract/SAVE'));
  const BK = D.percorso('Tesseract/Backup');
  const giorno = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return ymd(d); };
  for (let i = 1; i <= 9; i++) D.crea(`Prova · giornaliero · ${giorno(i)}.json`, dati, BK);
  for (let i = 1; i <= 12; i++) D.crea(`Prova · sicurezza · ${giorno(i)} 10.00.00.json`, dati, BK);
  D.crea('TesserACT_Backup_2020-01-01_090000_automatico.json', dati, BK);
  D.crea('TesserACT_Backup_2020-01-02_090000_manuale.json', dati, BK);
  D.crea('TesserACT_Backup_2020-01-03_090000_duplicato.json', dati, BK);
  await T(() => window.__tesseract.init(false));
  await accediSimulato(page);
  await page.waitForFunction(() => !window.__tesseract.G.sporco && !window.__tesseract.G.incorso);
  await page.waitForTimeout(500);
  const vivi = re => D.inCartella(BK).filter(f => re.test(f.name));
  const oggi = await T(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });

  ok(vivi(new RegExp(`^Prova · giornaliero · ${oggi}\\.json$`)).length === 1, 'backup giornaliero di oggi con nome leggibile');
  ok(vivi(/· settimanale ·/).length === 1 && vivi(/· mensile ·/).length === 1, 'backup settimanale e mensile creati');
  ok(vivi(/· giornaliero ·/).length === 7, 'giornalieri: restano gli ultimi 7 (' + vivi(/· giornaliero ·/).length + ')');
  ok(vivi(/· sicurezza ·/).length === 10, 'di sicurezza: restano gli ultimi 10');
  const cest = D.inCartella(BK, true).filter(f => f.trashed).map(f => f.name);
  ok(cest.includes(`Prova · giornaliero · ${giorno(9)}.json`) && cest.length === 5, 'i più vecchi nel cestino di Drive: ' + cest.length);
  ok(vivi(/_manuale\.json$/).length === 1 && vivi(/_duplicato\.json$/).length === 1 && vivi(/_automatico\.json$/).length === 1, 'manuali, duplicati e mensili entro il limite restano');

  const n0 = D.inCartella(BK).length;
  ok((await T(() => window.__tesseract.backupRotazione())) === 0 && D.inCartella(BK).length === n0, 'secondo accesso nello stesso giorno: nessun nuovo backup');

  // Nomi e tipi.
  const t = await T(() => { const x = window.__tesseract; return {
    man: x.nomeBackup('manuale', new Date(2026, 11, 14, 9, 5, 7), 'Comunità/1'),
    g: x.nomeBackup('giornaliero', new Date(2026, 11, 14, 9, 5, 7), 'Prova'),
    tipi: ['Prova · settimanale · 2026-12-14.json', 'TesserACT_Backup_2026-10-01_090000_automatico.json', 'TesserACT_Backup_2026-09-03_mensile.json', 'TesserACT_Backup_2026-11-21_120000_sicurezza.json', 'altro.json'].map(x.bkTipo),
    et: x.tipoBk('Prova · sicurezza · 2026-12-14 10.00.00.json') }; });
  ok(t.man === 'Comunità-1 · manuale · 2026-12-14 09.05.07.json' && t.g === 'Prova · giornaliero · 2026-12-14.json', 'nomi leggibili e ordinabili ' + t.man);
  ok(JSON.stringify(t.tipi) === JSON.stringify(['settimanale', 'mensile', 'mensile', 'sicurezza', null]) && t.et === 'di sicurezza', 'tipi dai nomi nuovi e precedenti ' + JSON.stringify(t.tipi));

  // Backup manuale con il nome nuovo; riepilogo di «File e salvataggi».
  await T(() => window.__tesseract.backupManuale());
  ok(vivi(/^Prova · manuale · \d{4}-\d\d-\d\d \d\d\.\d\d\.\d\d\.json$/).length === 1, 'backup manuale con il nome nuovo');
  await T(() => { window.__tesseract.mostra('impostazioni'); window.__tesseract.rendiFileImp(); });
  const st = await T(() => document.getElementById('i-stato').textContent + ' ' + document.getElementById('i-file').textContent);
  ok(/Ultimo backup giornaliero/.test(st) && /Ultimo backup settimanale/.test(st) && /Ultimo backup mensile/.test(st) && /Ultimo backup manuale/.test(st), 'File e salvataggi: ultimo backup per tipo');
  ok(/Ricarica da Drive/.test(st) && /Apri un backup/.test(st) && /Scarica una copia/.test(st) && !/Salva con nome/.test(st), 'rimando ai comandi del file (nel menu di «Salva» dalla v0.99.1)');
  ok(await T(() => !document.querySelector('#i-file [data-fa="sov"],#i-file [data-fa="copia"]')), 'nessuna azione sul file nelle Impostazioni');
  ok(/ultimi 7/.test(st) && /cestino di Drive/.test(st) && /Bozza/.test(st), 'testo esplicativo su backup e bozza');
  ok(!errori.length, 'nessun errore: ' + errori.join(' | '));
});
