// v0.74: aggancio sicuro al file della comunità. File col nome della comunità e rinomina, verifica prima di
// ogni scrittura (cestino, eliminazione, spostamento), indicatore a colori, avviso rosso e riaggancio,
// cartelle fisse e spostamento dei file dalle cartelle personalizzate. Drive simulato. Uso: node tests/aggancio.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const { driveSimulato, accediSimulato } = require('./lib-drive');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const D = driveSimulato();
  const { page, errori } = await apriApp(browser, D.rete);
  const T = (fn, a) => page.evaluate(fn, a);
  // File dati di partenza: dati dimostrativi con il nome della comunità, nel vecchio nome TesserACT.json.
  const dati = await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.S.impost.comunita = 'Comunità Prova'; return t.datiFile(); });
  const SAVE = D.percorso('Tesseract/SAVE');
  const FID = D.crea('TesserACT.json', dati, SAVE);
  D.crea('TesserACT_Portale.json', { x: 1 }, D.percorso('Tesseract/Portale'));
  await T(() => window.__tesseract.init(false));
  await accediSimulato(page);
  await page.waitForFunction(() => !window.__tesseract.G.sporco && !window.__tesseract.G.incorso);
  const ind = () => T(() => { const b = document.getElementById('ind'); return { c: b.className, t: b.textContent, a: b.getAttribute('aria-label') }; });
  const G = () => T(() => { const g = window.__tesseract.G; return { id: g.fileId, n: g.fileName, agg: g.agg, err: !!g.errSalva }; });

  let g = await G();
  ok(g.id === FID, 'file dati aperto all\'accesso');
  ok(D.file.get(FID).name === 'TesserACT_Comunità-Prova.json' && g.n === 'TesserACT_Comunità-Prova.json', 'file rinominato col nome della comunità: ' + D.file.get(FID).name);
  let i = await ind();
  ok(/st-g/.test(i.c) && /Comunità Prova/.test(i.t) && /Salvato/.test(i.t), 'indicatore verde con nome della comunità e «Salvato» ' + JSON.stringify(i));

  // Modifica: salvata nel file verificato.
  await T(() => { const t = window.__tesseract; t.S.persone[0].note = 'modifica 1'; t.salva('sov'); });
  await page.waitForFunction(() => !window.__tesseract.G.incorso && !window.__tesseract.G.sporco);
  ok(D.json(FID).persone[0].note === 'modifica 1', 'modifica scritta nel file della comunità');

  // Il file finisce nel cestino mentre la pagina è aperta: nessuna scrittura, sgancio, avviso rosso.
  D.file.get(FID).trashed = true;
  await T(() => { const t = window.__tesseract; t.S.persone[0].note = 'modifica 2'; return t.salva('sov'); });
  g = await G();
  ok(g.agg === 'cestino' && D.json(FID).persone[0].note === 'modifica 1', 'file nel cestino: sgancio e nessuna scrittura ' + JSON.stringify(g));
  i = await ind();
  ok(/st-r/.test(i.c) && /Non agganciato/.test(i.t), 'indicatore rosso «Non agganciato» ' + JSON.stringify(i));
  ok(await T(() => /non agganciato/.test(document.getElementById('ib-avv').textContent)), 'avviso rosso nella barra');
  await page.waitForTimeout(400);
  ok(D.json(FID).persone[0].note === 'modifica 1', 'nessun salvataggio automatico da sganciato');

  // «Recupera dal cestino»: lo stesso file torna agganciato e riceve le modifiche.
  await T(() => { window.__tesseract.risolviAggancio(); });
  await page.click('[data-r="ripristina"]');
  await page.waitForFunction(() => window.__tesseract.G.agg === 'ok' && !window.__tesseract.G.incorso && !window.__tesseract.G.sporco);
  ok(!D.file.get(FID).trashed && D.json(FID).persone[0].note === 'modifica 2', 'recupero dal cestino e salvataggio delle modifiche');
  ok(!(await T(() => /non agganciato/.test(document.getElementById('ib-avv').textContent))), 'avviso tolto dopo il riaggancio');

  // File spostato in un'altra cartella: rilevato dal controllo periodico; «Riporta nella cartella».
  const ALT = D.percorso('Altrove');
  D.file.get(FID).parents = [ALT];
  D.file.get(FID).mod = 'T-altro';
  await T(() => window.__tesseract.sincronizza(true));
  ok((await G()).agg === 'spostato', 'file spostato: sgancio al controllo periodico');
  await T(() => { window.__tesseract.risolviAggancio(); });
  await page.click('[data-r="ripristina"]');
  await page.waitForFunction(() => window.__tesseract.G.agg === 'ok' && !window.__tesseract.G.incorso);
  ok(D.file.get(FID).parents.includes(SAVE) && !D.file.get(FID).parents.includes(ALT), 'file riportato nella cartella dei dati');

  // File eliminato: «Ricrea il file» salva i dati della pagina in un file nuovo col nome della comunità.
  D.file.delete(FID);
  await T(() => { const t = window.__tesseract; t.S.persone[0].note = 'modifica 3'; return t.salva('sov'); });
  ok((await G()).agg === 'eliminato', 'file eliminato: sgancio');
  await T(() => { window.__tesseract.risolviAggancio(); });
  await page.click('[data-r="ricrea"]');
  await page.waitForFunction(() => window.__tesseract.G.agg === 'ok' && window.__tesseract.G.fileId && !window.__tesseract.G.incorso);
  g = await G();
  const nuovo = D.file.get(g.id);
  ok(nuovo && nuovo.parents.includes(SAVE) && nuovo.name === 'TesserACT_Comunità-Prova.json' && D.json(g.id).persone[0].note === 'modifica 3', 'file ricreato nella cartella dei dati con i dati della pagina');

  // Cambio del nome della comunità: il file si rinomina subito, l'aggancio resta.
  await T(() => { const t = window.__tesseract; t.mostra('impostazioni'); });
  await T(() => { const e = document.getElementById('i-com'); e.value = 'Nuova Comunità'; e.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.waitForFunction(id => window.__tesseract.G.fileName === 'TesserACT_Nuova-Comunità.json' && !window.__tesseract.G.incorso, g.id);
  await page.waitForTimeout(400);
  ok(D.file.get(g.id).name === 'TesserACT_Nuova-Comunità.json' && (await G()).id === g.id, 'rinomina al cambio del nome della comunità, stesso file');
  ok(D.json(g.id).comunita === 'Nuova Comunità', 'nome della comunità salvato nel file');
  ok(!(await T(() => document.getElementById('i-file').innerHTML.includes('data-pc='))), 'cartelle personalizzate tolte dalle Impostazioni');

  // Una copia nella cartella dei dati con un nome diverso viene vista (riconciliazione).
  D.crea('Copia di TesserACT.json', dati, SAVE);
  ok((await T(() => window.__tesseract.fileDati())).length === 2, 'copia con nome diverso nella cartella dei dati riconosciuta');

  // Migrazione dalle cartelle personalizzate: file dati e backup portati nelle cartelle fisse, il portale no.
  const D2 = driveSimulato();
  const p2 = await apriApp(browser, D2.rete);
  const MIE = D2.percorso('Mie/Dati');
  const F2 = D2.crea('TesserACT.json', dati, MIE);
  const B2 = D2.crea('TesserACT_Backup_2026-11-01_090000_automatico.json', dati, MIE);
  const P2 = D2.crea('TesserACT_Portale.json', { x: 1 }, MIE);
  await p2.page.evaluate(() => window.__tesseract.init(false));
  await accediSimulato(p2.page);
  ok(D2.file.get(F2).parents.includes(D2.percorso('Tesseract/SAVE')), 'migrazione: file dati nella cartella fissa');
  ok(D2.file.get(B2).parents.includes(D2.percorso('Tesseract/Backup')), 'migrazione: backup nella cartella fissa');
  ok(D2.file.get(P2).parents.includes(MIE), 'migrazione: il file del portale non si sposta');
  ok((await p2.page.evaluate(() => window.__tesseract.G.fileId)) === F2, 'migrazione: file aperto');

  // Accesso senza file dati: indicatore giallo «Nessun file», non «Salvato».
  const D3 = driveSimulato();
  const p3 = await apriApp(browser, D3.rete);
  await p3.page.evaluate(() => window.__tesseract.init(false));
  await accediSimulato(p3.page);
  const i3 = await p3.page.evaluate(() => document.getElementById('ind').className + ' ' + document.getElementById('ind').textContent);
  ok(/st-y/.test(i3) && /Nessun file/.test(i3), 'nessun file: indicatore giallo «Nessun file» ' + i3);

  ok(!errori.length && !p2.errori.length && !p3.errori.length, 'nessun errore: ' + errori.concat(p2.errori, p3.errori).join(' | '));
});
