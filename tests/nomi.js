// Altri nomi di battesimo (v0.72.2): campo «nome2» salvato, mostrato solo nella scheda e nella colonna dell'Elenco (v0.84.3), mai nei bigliettini, testi del calendario, portale);
// scheda, ricerca, CSV, importazione che riconosce i fratelli già presenti, «Separa i secondi nomi…» con anteprima e annullamento,
// recupero dello storico. Solo dati dimostrativi e nomi inventati. Uso: node tests/nomi.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  const sp = await T(() => { const t = window.__tesseract; return [t.separaNome('Laura Maria'), t.separaNome('Agata (Irene)'), t.separaNome('  Marco  '), t.separaNome('Anna Maria (Lia)')]; });
  ok(JSON.stringify(sp) === JSON.stringify([['Laura', 'Maria'], ['Agata', 'Irene'], ['Marco', ''], ['Anna', 'Maria Lia']]), 'separazione del nome: ' + JSON.stringify(sp));

  // Due fratelli con nome di più parole e un terzo con un secondo nome già separato
  const P = await T(() => { const t = window.__tesseract, S = t.S; t.caricaDemo(true); t.mostra('fratelli');
    const s = S.persone.filter(p => p.coppiaId == null && !/\s/.test(p.nome));
    s[0].nome = 'Zelinda Qorvina'; s[1].nome = 'Ximena (Yulia)'; s[2].nome2 = 'Wolfrida';
    t.modificato('prova'); return { a: s[0].id, b: s[1].id, w: s[2].id, wn: s[2].nome, wc: s[2].cognome }; });

  // v0.84.3: il secondo nome compare solo nella colonna «Altri nomi» dell'Elenco; la ricerca lo trova
  await T(() => window.__tesseract.mostra('fratelli'));
  ok(await T(() => ![...document.querySelectorAll('#f-tab td')].some(td => td.innerText.includes('Wolfrida'))), 'Elenco: «Altri nomi» nascosta per impostazione (v0.88.2)');
  await T(() => { const t = window.__tesseract; if (!t.vista.vis.includes('nome2')) t.vista.vis.push('nome2'); t.rendiFratelli(); });
  ok(await T(() => { const c = [...document.querySelectorAll('#f-tab td')].filter(td => td.innerText.includes('Wolfrida')); return c.length === 1 && c[0].dataset.c === 'nome2'; }), 'Elenco: il secondo nome solo nella colonna «Altri nomi»');
  await T(() => { const t = window.__tesseract; t.vista.vis = t.vista.vis.filter(k => k !== 'nome2'); t.rendiFratelli(); });
  await page.fill('#f-q', 'wolfrida'); await page.waitForTimeout(250);
  const trov = await T(() => [...document.querySelectorAll('#f-tab tbody tr[data-id]')].map(r => +r.dataset.id));
  ok(trov.length === 1 && trov[0] === P.w, 'ricerca anche negli altri nomi: ' + JSON.stringify(trov));
  await page.fill('#f-q', ''); await page.waitForTimeout(150);

  // Scheda: campo «Altri nomi»
  await T(id => { const t = window.__tesseract; t.S.selId = id; }, P.w);
  await T(id => document.querySelector(`#f-tab tr[data-id="${id}"]`).click(), P.w);
  await page.waitForSelector(`#d-nome2-${P.w}`, { state: 'attached' });
  ok(await T(id => document.querySelector(`#d-nome2-${id}`).value === 'Wolfrida', P.w), 'scheda: campo «Altri nomi» con il valore');
  await T(id => { const i = document.querySelector(`#d-nome2-${id}`); i.value = 'Wolfrida Ermelinda'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, P.w);
  ok(await T(id => window.__tesseract.S.byId.get(id).nome2 === 'Wolfrida Ermelinda', P.w), 'scheda: modifica salvata');

  // «Separa i secondi nomi…»
  await page.click('#f-altro'); await page.click('#f-nomi2');
  await page.waitForSelector('#sn-ok');
  const an = await T(() => ({ n: document.querySelectorAll('[data-sn]').length, t: document.querySelector('#host').innerText, b: document.querySelector('#sn-ok').textContent }));
  ok(an.n >= 2 && /Zelinda Qorvina/.test(an.t) && /nome «Zelinda» · altri nomi «Qorvina»/.test(an.t) && /altri nomi «Yulia»/.test(an.t), 'anteprima: nome e altri nomi per ciascuno');
  await T(id => { const i = document.querySelector(`[data-sn="${id}"]`); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }, P.b);
  ok(await T(() => /^Separa \d+ nom[ei]$/.test(document.querySelector('#sn-ok').textContent)), 'pulsante con il numero dei nomi scelti');
  await page.click('#sn-ok');
  const d = await T(({ a, b }) => { const S = window.__tesseract.S, A = S.byId.get(a), B = S.byId.get(b); return [A.nome, A.nome2, B.nome, B.nome2]; }, P);
  ok(d.join('|') === 'Zelinda|Qorvina|Ximena (Yulia)|', 'separato solo il nome spuntato: ' + d.join('|'));
  await T(() => window.__tesseract.annullaDati());
  ok(await T(a => { const p = window.__tesseract.S.persone.find(x => x.id === a); return p.nome === 'Zelinda Qorvina' && p.nome2 === ''; }, P.a), 'la separazione si annulla');
  await T(() => window.__tesseract.ripetiDati());
  ok(await T(a => window.__tesseract.S.persone.find(x => x.id === a).nome === 'Zelinda', P.a), 'e si ripete');

  // Mai mostrato: bigliettini, testo del calendario, portale; presente solo nei file di scambio
  await T(() => { const S = window.__tesseract.S; S.persone.forEach(p => { if (!p.nome2) p.nome2 = 'Kappaqu'; }); window.__tesseract.riindicizza(); });
  await T(() => window.__tesseract.mostra('sorteggio'));
  await page.click('#srt-mode [data-m="mar"]'); await page.click('#b-go');
  await page.waitForSelector('#host [data-r="si"]', { timeout: 500 }).then(b => b.click()).catch(() => {});
  await page.waitForFunction(() => window.__tesseract.S.board.mar);
  const vis = await T(() => { const t = window.__tesseract, S = t.S;
    const txt = t.testoStruttura(t.strutturaDaBoard('mar'), 'mar');
    return { lav: document.querySelector('#content').innerText, txt: String(txt), por: JSON.stringify(t.portaleDati()), csv: JSON.stringify(t.valoriElenco()) }; });
  ok(!/Kappaqu|Wolfrida/.test(vis.lav), 'lavagna dei sorteggi: nessun secondo nome');
  ok(!/Kappaqu|Wolfrida/.test(vis.txt), 'testo per il calendario: nessun secondo nome');
  ok(!/Kappaqu|Wolfrida/.test(vis.por), 'portale: nessun secondo nome');
  ok(/Kappaqu/.test(vis.csv) && /Wolfrida Ermelinda/.test(vis.csv), 'esportazione CSV/Excel: gli altri nomi si conservano');

  // CSV: colonna «Altri nomi» letta; importazione «sostituisci» riconosce chi era salvato con il nome intero
  const imp = await T(({ wn, wc }) => { const t = window.__tesseract, S = t.S;
    S.persone.push(t.normP({ id: 99100, nome: 'Ottavia Serena', cognome: 'Provola', sesso: 'F' })); t.riindicizza();
    const righe = [['Nome', 'Altri nomi', 'Cognome', 'Sesso'], ['Ottavia', 'Serena', 'Provola', 'F'], [wn, 'Wolfrida Ermelinda', wc, 'F']];
    const x = t.csvLeggiRighe(righe); const ids = S.persone.map(p => p.id);
    t.applicaImport(x.persone, 'sostituisci', x.cols);
    const o = S.persone.find(p => p.cognome === 'Provola');
    return { n2: x.persone.map(p => p.nome2), id: o && o.id, nome: o && o.nome, nome2: o && o.nome2, tot: S.persone.length }; }, { wn: P.wn, wc: P.wc });
  ok(imp.n2.slice().sort().join('|') === 'Serena|Wolfrida Ermelinda', 'CSV: colonna «Altri nomi» letta ' + JSON.stringify(imp.n2));
  ok(imp.id === 99100 && imp.nome === 'Ottavia' && imp.nome2 === 'Serena' && imp.tot === 2, 'importazione: «Ottavia Serena» già presente riconosciuta come «Ottavia» + «Serena» (stesso identificativo) ' + JSON.stringify(imp));

  // Recupero dello storico: il secondo nome salvato a parte si riconosce
  ok(await T(() => { const t = window.__tesseract, r = t.recRisolvi('Serena P', t.recIX()); return !!r.unita && r.unita[0][0] === 99100; }), 'recupero dello storico: «Serena P» trova Ottavia Serena Provola');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
