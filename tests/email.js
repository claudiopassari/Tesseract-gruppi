// Email per persona (v0.49): normalizzazione, controllo del formato, importazione ed esportazione
// CSV/Excel, condivisione del contatto, scheda, esclusione dal registro. Solo indirizzi @example.com.
// Uso: node tests/email.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.evaluate(() => window.__tesseract.caricaDemo(true));

  // ---- Normalizzazione e formato ----
  const n = await page.evaluate(() => { const { normEmail: e, emailOk: v } = window.__tesseract;
    return { norm: [e('  Anna.Prova@Example.COM '), e('a b@example.com'), e(null), e(undefined)],
      ok: [v(''), v('anna@example.com'), v('a.b+c@sub.example.com'), v('anna'), v('anna@example'), v('anna@@example.com'), v('@example.com')] }; });
  ok(JSON.stringify(n.norm) === JSON.stringify(['anna.prova@example.com', 'ab@example.com', '', '']), 'normEmail ' + JSON.stringify(n.norm));
  ok(JSON.stringify(n.ok) === JSON.stringify([true, true, true, false, false, false, false]), 'emailOk ' + JSON.stringify(n.ok));

  // ---- Dati dimostrativi ----
  const demo = await page.evaluate(() => window.__tesseract.S.persone.map(p => p.email));
  ok(demo.some(Boolean) && demo.filter(Boolean).every(x => /@example(\.com)?$/.test(x)), 'demo: alcune email, solo @example.com (più una non valida voluta)');

  // ---- Importazione CSV: intestazioni riconosciute senza distinzione di maiuscole ----
  for (const h of ['Email', 'E-mail', 'MAIL', 'e-Mail']) {
    const r = await page.evaluate(h => { const x = window.__tesseract.csvLeggi(`Nome;Cognome;${h}\nAnna;Prova; Anna.Prova@Example.com \nLuca;Prova;`); return { errore: x.errore, em: x.persone.map(p => p.email), col: x.cols.has('email') }; }, h);
    ok(!r.errore && r.em[0] === 'anna.prova@example.com' && r.em[1] === '' && r.col, `CSV: colonna «${h}»`);
  }
  const avv = await page.evaluate(() => window.__tesseract.csvLeggi('Nome;Cognome;Email\nAnna;Prova;anna@\nMario e Lucia;Prova;famiglia@example.com'));
  ok(avv.persone[0].email === 'anna@' && avv.avvisi.some(a => /formato non valido/.test(a)), 'CSV: formato non valido, importato con avviso');
  ok(avv.persone.slice(1).every(p => p.email === '') && avv.avvisi.some(a => /ogni coniuge ha la propria/.test(a)), 'CSV: riga con due nomi, email non assegnata con avviso');

  // ---- Esportazione CSV ed Excel, e ritorno ----
  const ex = await page.evaluate(async () => { const t = window.__tesseract, p = t.S.persone.find(x => x.email);
    const v = t.valoriElenco().find(x => x.id === p.id);
    const righe = await t.xlsxRighe(await t.xlsxElenco().arrayBuffer()), r = t.csvLeggiRighe(righe);
    const q = r.persone.find(x => x.nome === p.nome && x.cognome === p.cognome && x.email === p.email);
    return { v: v.email === p.email, intest: righe[0].includes('Email'), giro: !!q, cols: r.cols.has('email') }; });
  ok(ex.v, 'esportazione: valore email nella riga');
  ok(ex.intest && ex.cols, 'Excel: colonna «Email» esportata e riconosciuta');
  ok(ex.giro, 'Excel: esportazione e reimportazione conservano l\'email');

  // ---- Sostituzione da un file senza la colonna Email: le email esistenti restano ----
  const sost = await page.evaluate(() => { const t = window.__tesseract, prima = new Map(t.S.persone.map(p => [p.id, p.email]));
    const righe = [['ID', 'Nome', 'Cognome', 'Sesso'], ...t.S.persone.map(p => [String(p.id), p.nome, p.cognome, p.sesso])];
    const r = t.csvLeggiRighe(righe); t.applicaImport(r.persone, 'sostituisci', r.cols);
    return t.S.persone.every(p => p.email === prima.get(p.id)) && [...prima.values()].some(Boolean); });
  ok(sost, 'importazione «sostituisci» senza colonna Email: email conservate');
  await page.evaluate(() => window.__tesseract.caricaDemo(true));   // dati dimostrativi di nuovo, con le coppie

  // ---- Coniugi: ciascuno la propria (non è un dato comune) ----
  const con = await page.evaluate(() => { const t = window.__tesseract, f = t.famiglie().find(x => x.ps.length === 2);
    f.ps[0].email = 'uno@example.com'; f.ps[1].email = 'due@example.com';
    const r = t.csvLeggi('Nome;Cognome;Sesso;Famiglia;Email\nMario;Prova;M;Prova;mario@example.com\nLucia;Prova;F;Prova;lucia@example.com');
    t.applicaImport(r.persone, 'aggiungi', r.cols);   // l'importazione riallinea i dati comuni delle coppie
    const imp = t.S.persone.filter(p => p.cognome === 'Prova' && p.coppiaId != null).map(p => p.email).sort().join(',');
    return { prop: f.ps[0].email === 'uno@example.com' && f.ps[1].email === 'due@example.com', csv: imp }; });
  ok(con.prop, 'coniugi: email distinte');
  ok(con.csv === 'lucia@example.com,mario@example.com', 'CSV importato: coniugi con email distinte dopo il riallineamento ' + con.csv);

  // ---- Condivisione del contatto ----
  const tc = await page.evaluate(() => { const t = window.__tesseract, f = t.famiglie().find(x => x.ps.length === 2);
    f.ps.forEach((p, i) => { p.email = i ? 'due@example.com' : 'uno@example.com'; }); return t.testoContatto(f); });
  ok(/Email: uno@example\.com/.test(tc) && /Email: due@example\.com/.test(tc), 'condivisione del contatto: email incluse');

  // ---- Scheda: campo per persona, normalizzazione all'uscita, avviso sul formato, niente indirizzo nel registro ----
  const sel = await page.evaluate(() => { const t = window.__tesseract, f = t.famiglie().find(x => x.ps.length === 2);
    t.mostra('fratelli'); t.S.selId = f.ps[0].id; const tr = document.querySelector(`#f-tab tr[data-id="${f.ps[0].id}"]`); if (tr) tr.click(); return t.S.selId; });
  await page.evaluate(() => document.querySelector('#split-fr').classList.remove('coll'));   // scheda compressa all'avvio: si espande
  const campi = await page.locator('#detail-body input[data-k="email"]').count();
  const nPers = await page.evaluate(() => { const t = window.__tesseract; return t.famiglie().find(f => f.ps.some(p => p.id === t.S.selId)).ps.length; });
  ok(campi === nPers && campi > 0, `scheda: un campo email per persona (${campi}/${nPers})`);
  const inp = page.locator('#detail-body input[data-k="email"]').first();
  const id1 = +(await inp.getAttribute('data-pid'));
  await inp.fill('  Prova.Scheda@Example.COM ');
  await inp.dispatchEvent('change');
  const dopo = await page.evaluate(id => { const t = window.__tesseract; return { v: t.S.byId.get(id).email, reg: JSON.stringify(t.S.registro) }; }, id1);
  ok(dopo.v === 'prova.scheda@example.com', 'scheda: email normalizzata ' + dopo.v);
  ok(await inp.inputValue() === 'prova.scheda@example.com', 'scheda: campo riscritto normalizzato');
  ok(!/example\.com/i.test(dopo.reg) && /Modifica email/.test(dopo.reg), 'registro: modifica annotata senza l\'indirizzo');
  await inp.fill('non-valida');
  await inp.dispatchEvent('change');
  ok(await page.evaluate(id => window.__tesseract.S.byId.get(id).email, id1) === 'non-valida', 'scheda: formato non valido salvato (non blocca)');
  ok(await page.locator('text=formato dell\'email').count() > 0, 'scheda: avviso sul formato');
  ok(sel != null, 'scheda: persona selezionata');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
