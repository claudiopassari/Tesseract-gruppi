// Serie (v0.67): il terzo tipo di sorteggio. Righe numerate con tipo e data, sorteggio passo per passo con «Conferma e prosegui»,
// marcatura provvisoria invisibile, conflitti evidenziati (opzione B), fine del ciclo con blocco e sblocco (opzione A), riordino per
// data, pubblicazione unica con le conferme della v0.66, tocco sul telefono, avviso di fine ciclo nel gruppo unico singolo.
// Solo dati dimostrativi. Uso: node tests/serie.js
'use strict';
const { devices } = require('playwright');
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

// Lascia «da preparare» solo unità intere di fratelli idonei al ciclo, per circa `n` fratelli; tutti gli altri risultano marcati.
function preparaCiclo(n) {
  const { S, idCiclo, costruisciUnita } = window.__tesseract, E = new Set(S.persone.filter(idCiclo).map(p => p.id)), aperti = [];
  for (const u of costruisciUnita(true)) { if (aperti.length >= n) break; if (u.every(id => E.has(id)) && aperti.length + u.length <= n + 1) aperti.push(...u); }
  S.persone.forEach(p => { p.ciclo = aperti.includes(p.id) ? 0 : 1; });
  return aperti.sort((a, b) => a - b);
}

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => window.__tesseract.caricaDemo(true));
  await T(() => window.__tesseract.mostra('sorteggio'));
  await T(() => { document.querySelector('#s-dim').value = 4; document.querySelector('#s-flag').checked = false; });
  const ciclo = () => T(() => window.__tesseract.S.persone.filter(p => p.ciclo).map(p => p.id).sort((a, b) => a - b));
  const sceltaHost = async (v, t) => { const b = await page.waitForSelector(`#host [data-r="${v}"]`, { timeout: t || 3000 }).catch(() => null); if (b) { await b.click(); await page.waitForTimeout(80); } return !!b; };
  const serie = () => T(() => { const se = window.__tesseract.S.serie; return { n: se.b.length, i: se.i, blocco: se.blocco, tipi: se.b.map(p => p.tipo), date: se.b.map(p => p.data), board: se.b.map(p => !!p.board), conf: se.b.map(p => p.conf) }; });
  const gruppo = i => T(k => { const p = window.__tesseract.S.serie.b[k]; return p && p.board ? p.board.cont[0].unita.flat().sort((a, b) => a - b) : null; }, i);

  // Gruppo unico singolo: prima un sorteggio da conservare all'uscita dalla serie.
  await page.click('#b-go'); await sceltaHost('si', 400);
  const sing = await T(() => JSON.stringify(window.__tesseract.S.board.sab));

  // ---- Terzo tipo nella scheda Sorteggio: 2 righe predefinite, tipi alternati, date in ordine ----
  ok(await T(() => !document.querySelector('#s-nser') && !document.querySelector('#m-nser')), 'campi «Sorteggi in serie» tolti dalle due schede');
  await page.click('#srt-mode [data-m="ser"]');
  ok(await T(() => !document.querySelector('#par-ser').hidden && document.querySelector('#par-sab').hidden && document.querySelector('#par-mar').hidden && document.querySelector('#srt-mode [data-m="ser"]').classList.contains('on')), 'scheda Serie: pannello delle righe visibile');
  let s = await serie();
  ok(s.n === 2 && s.tipi.includes('sab') && s.tipi.includes('mar'), 'due righe predefinite, un gruppo unico e una distribuzione ' + JSON.stringify(s.tipi));
  ok(await T(() => document.querySelectorAll('#sx-righe .sxr').length === 2 && document.querySelector('#sx-num').value === '2'), 'righe disegnate e numero nel campo');
  ok(await T(() => document.querySelector('#b-cal').disabled && /Pubblica la serie \(2 eventi\)/.test(document.querySelector('#b-cal').textContent)), 'pubblicazione disattivata finché la serie non è sorteggiata');
  await page.click('#sx-piu'); s = await serie();
  ok(s.n === 3 && s.tipi[2] !== undefined, '«+» aggiunge un sorteggio');
  await page.fill('#sx-num', '30'); await page.dispatchEvent('#sx-num', 'change'); s = await serie();
  ok(s.n === 20, 'al massimo 20 sorteggi: ' + s.n);
  ok(s.date.every((d, k) => !k || s.date[k - 1] <= d), 'righe in ordine di data');
  const alt = await T(() => { const b = window.__tesseract.serieNuova(6).b, t = b.map(p => p.tipo); return t.filter(x => x === 'sab').length === 3 && t.filter(x => x === 'mar').length === 3; });
  ok(alt, 'righe nuove: tipi alternati');
  await page.fill('#sx-num', '4'); await page.dispatchEvent('#sx-num', 'change');
  await page.click('#sx-meno'); await page.click('#sx-piu'); s = await serie();
  ok(s.n === 4, '«−» e «+»: quattro sorteggi');
  for (let k = 0; k < 4; k++) await page.selectOption(`[data-sxt="${k}"]`, 'sab');
  s = await serie();
  ok(s.tipi.every(t => t === 'sab'), 'tipo modificabile per riga');
  ok(await T(() => !!document.querySelector('#b-ser .serie') && /Sorteggio 1 di 4/.test(document.querySelector('#b-ser').textContent)), 'intestazione della lavagna: «Sorteggio 1 di 4»');
  ok(await T(() => /non ancora estratto/.test(document.querySelector('#b-sab').textContent)), 'passo vuoto: invito a sorteggiare');

  // ---- Passo per passo, marcatura provvisoria invisibile ----
  const aperti = await T(preparaCiclo, 6), c0 = await ciclo();
  await page.click('#b-go'); await sceltaHost('si', 400);
  const g1 = await gruppo(0);
  ok(g1 && g1.every(id => aperti.includes(id)), 'sorteggio 1: estratti solo fratelli ancora da preparare');
  ok(JSON.stringify(await ciclo()) === JSON.stringify(c0), 'sorteggio 1: nessuna marcatura scritta');
  ok(await T(() => document.querySelector('#sx-conf').textContent === 'Conferma e prosegui' && !document.querySelector('#sx-conf').disabled), '«Conferma e prosegui» disponibile');
  await page.click('#sx-conf');
  // Al sorteggio 2 restano meno fratelli da preparare di quelli richiesti: domanda di fine ciclo, poi gruppo che chiude il ciclo.
  ok(await sceltaHost('si'), 'sorteggio 2: domanda di fine ciclo');
  await page.waitForFunction(() => window.__tesseract.S.serie.b[1].board);
  s = await serie();
  const g2 = await gruppo(1), an2 = await T(() => { const a = window.__tesseract.serieAnalisi()[1]; return { chiude: a.r.chiude, nuovi: a.r.nuovi, fin: a.r.fin }; });
  ok(s.i === 1 && s.conf[0] && an2.chiude, 'conferma: si passa al sorteggio 2, estratto da solo; il ciclo si conclude ' + JSON.stringify(an2));
  ok(aperti.filter(id => !g1.includes(id)).every(id => g2.includes(id)), 'sorteggio 2: include chi restava da preparare (marcatura provvisoria del sorteggio 1)');
  ok(await T(() => !!document.querySelector('#b-sab .uchip.cfin') && /il ciclo si conclude/.test(document.querySelector('#b-sab .cnota').textContent)), 'avviso esplicito: chi chiude e chi apre il ciclo');
  ok(JSON.stringify(await ciclo()) === JSON.stringify(c0), 'sorteggio 2: ancora nessuna marcatura scritta');

  // ---- Fine del ciclo: conferma del blocco ----
  await page.click('#sx-conf');
  await page.waitForSelector('#host h2'); ok(await T(() => document.querySelector('#host h2').textContent === 'Fine del ciclo'), 'conferma a fine ciclo: richiesta di blocco');
  await sceltaHost('si');
  await page.waitForFunction(() => window.__tesseract.S.serie.b[2].board);
  await sceltaHost('si', 400);
  s = await serie();
  const g3 = await gruppo(2);
  ok(s.blocco === 1 && s.i === 2, 'sorteggi 1 e 2 bloccati; sorteggio 3 estratto');
  ok(an2.nuovi.every(id => !g3.includes(id)), 'sorteggio 3: esclude chi conta già per il nuovo ciclo');
  await page.click('#sx-conf'); await sceltaHost('si', 600); await sceltaHost('si', 300);
  await page.waitForFunction(() => window.__tesseract.S.serie.b[3].board);
  const g4 = await gruppo(3);
  ok(await T(() => /Conferma l'ultimo/.test(document.querySelector('#sx-conf').textContent) && !document.querySelector('#b-cal').disabled), 'ultimo sorteggio: pubblicazione disponibile');

  // ---- Opzione B: modifica di un passo confermato, i successivi restano, conflitti evidenziati ----
  await page.click('#sx-ind'); s = await serie();
  ok(s.i === 2, '«Indietro»: sorteggio 3');
  const dup = an2.nuovi.find(id => !g3.includes(id)) || g2.find(id => !g3.includes(id));
  // Spostamento dal menu (clic sul fratello tra i disponibili → «Gruppo estratto»)
  const key = await T(id => { const p = window.__tesseract.S.board.sab.cont[1].unita.findIndex(u => u.includes(id)); return p >= 0 ? String(p) : null; }, dup);
  ok(key != null, 'fratello del sorteggio 2 disponibile per lo spostamento');
  await page.click(`#b-sab .col.p .uchip[data-ui="${key}"] .un`);
  await page.waitForSelector('#pop'); await page.click('#pop [data-a="mv"][data-j="0"]');
  const an3 = await T(() => window.__tesseract.serieAnalisi()[2].conf.map(x => ({ id: x.id, prec: x.prec })));
  ok(an3.some(x => x.id === dup && x.prec === 1), 'conflitto: il fratello prepara di nuovo nello stesso ciclo, già nel sorteggio 2 ' + JSON.stringify(an3));
  ok(await T(() => { const ch = document.querySelector('#b-sab .col:not(.p) .uchip.cfl'); return !!ch && /già marcato nel sorteggio 2/.test(ch.getAttribute('data-tip') || ch.title) && /già marcato/.test(ch.textContent); }), 'conflitto in rosso sulla lavagna, con numero del sorteggio nella descrizione');
  ok(await T(() => /due volte/.test(document.querySelector('#sx-righe [data-sx="2"]').textContent) && !!document.querySelector('#b-ser .chip.cflc')), 'conflitto segnalato nella riga e nella barra dei sorteggi');
  ok(JSON.stringify(await gruppo(3)) === JSON.stringify(g4), 'opzione B: il sorteggio 4 resta com\'era');

  // ---- Sorteggio bloccato: nessuna modifica; «Sblocca e modifica» scarta i successivi (opzione A) ----
  await T(() => window.__tesseract.serieVai(1));
  ok(await T(() => document.querySelector('#b-go').disabled && document.querySelector('#b-sab').classList.contains('lavro') && !!document.querySelector('#sx-sblocca')), 'sorteggio bloccato: lavagna in sola lettura');
  const g2b = await gruppo(1);
  await page.click('#b-sab .col.p .uchip .un'); await page.waitForTimeout(150);
  ok(!(await page.$('#pop')) && JSON.stringify(await gruppo(1)) === JSON.stringify(g2b), 'sorteggio bloccato: nessun menu, nessuna modifica');
  await page.click('#sx-sblocca'); await sceltaHost('si');
  s = await serie();
  ok(s.blocco === 0 && s.board[1] && !s.board[2] && !s.board[3], 'sblocco: sorteggi successivi scartati, da rifare ' + JSON.stringify(s));
  ok(await T(() => document.querySelector('[data-sxv="3"]').disabled), 'si procede in ordine: i sorteggi da rifare non si aprono prima dei precedenti');

  // ---- Riordino per data: le righe restano in ordine e il blocco si toglie ----
  const ultima = s.date[3], prima = s.date[0];
  const dPrima = await T(d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - 7); return x.toISOString().slice(0, 10); }, prima);
  await T(d => window.__tesseract.serieData(3, d), dPrima);
  s = await serie();
  ok(s.date[0] === dPrima && s.date.every((d, k) => !k || s.date[k - 1] <= d) && !s.date.includes(ultima), 'data cambiata: righe riordinate per data');
  ok(s.blocco === -1, 'riordino: blocco di fine ciclo tolto');

  // ---- Uscita e rientro: la serie resta, i sorteggi singoli tornano ----
  await page.click('#srt-mode [data-m="sab"]');
  ok(await T(j => JSON.stringify(window.__tesseract.S.board.sab) === j && document.querySelector('#par-ser').hidden && document.querySelector('#b-ser').hidden, sing), 'uscita dalla serie: torna il gruppo unico singolo');
  await page.click('#srt-mode [data-m="ser"]');
  ok((await serie()).n === 4, 'rientro: la serie è conservata');

  // ---- Completamento e pubblicazione unica ----
  for (let g = 0; g < 8; g++) {
    const pv = await T(() => { const b = window.__tesseract.S.serie.b; return b.findIndex(p => !p.board); });
    if (pv < 0) break;
    await T(k => window.__tesseract.serieVai(k), pv);
    await page.click('#b-go'); await sceltaHost('si', 500);
    await page.waitForFunction(k => window.__tesseract.S.serie.b[k].board, pv);
  }
  s = await serie();
  ok(s.board.every(Boolean), 'serie completa');
  const atteso = await T(() => { const { S, marcaGruppo, cicloSet } = window.__tesseract; let st = cicloSet(); S.serie.b.forEach(p => { if (p.tipo === 'sab') st = marcaGruppo(st, p.board.cont[0].unita.flat()).set; }); return [...st].sort((a, b) => a - b); });
  const nEv0 = await T(() => window.__tesseract.S.eventi.length);
  await page.click('#b-cal'); await page.waitForSelector('#sp-ok');
  ok(await T(() => document.querySelector('#sp-marca').checked && document.querySelectorAll('.sxpl > div').length === 4), 'maschera della serie: interruttore attivo, quattro eventi');
  await page.click('#sp-ok');
  await page.waitForSelector('#cnf .modal');
  const m1 = await T(() => ({ t: document.querySelector('#cnf h2').textContent, b: document.querySelector('#cnf .cnf-b').textContent }));
  ok(m1.t === 'Marcatura dei fratelli' && /Sorteggio 1 · /.test(m1.b) && /in ordine di data/.test(m1.b), 'conferma di marcatura con i sorteggi numerati');
  ok(/il ciclo si conclude/.test(m1.b), 'conferma di marcatura: fine del ciclo indicata');
  let h = await page.$('#cnf'); await page.click('#cnf [data-r="si"]'); await h.waitForElementState('hidden');
  await page.waitForSelector('#cnf .modal');
  ok(await T(() => /i 4 eventi della serie/.test(document.querySelector('#cnf .cnf-b').textContent)), 'conferma di pubblicazione unica');
  h = await page.$('#cnf'); await page.click('#cnf [data-r="si"]'); await h.waitForElementState('hidden');
  await page.waitForFunction(() => !document.querySelector('#sp-ok'));
  const pub = await T(() => { const { S } = window.__tesseract, ids = S.serie.b.map(p => p.board.eventoId); return { ids, ev: S.eventi.length, st: ids.map(id => { const v = S.storico.find(x => x.ev === id); return v ? v.marc : null; }) }; });
  ok(pub.ev === nEv0 + 4 && pub.ids.every(Boolean), 'quattro eventi pubblicati');
  ok(pub.st.every(x => x === 'si'), 'storico: quattro voci marcate');
  ok(JSON.stringify(await ciclo()) === JSON.stringify(atteso), 'marcature reali scritte alla pubblicazione, in ordine di data, uguali alla marcatura provvisoria');
  ok(await T(() => /pubblicato/.test(document.querySelector('#sx-righe').textContent)), 'righe: stato «pubblicato»');

  // ---- Gruppo unico singolo: avviso esplicito di fine ciclo ----
  await page.click('#srt-mode [data-m="sab"]');
  await T(preparaCiclo, 2);
  await page.click('#b-go'); ok(await sceltaHost('si'), 'gruppo unico singolo: domanda di fine ciclo');
  await page.waitForTimeout(150);
  ok(await T(() => { const n = document.querySelector('#b-sab .cnota'); return !!n && /chiudono il ciclo/.test(n.textContent) && !!document.querySelector('#b-sab .uchip.cfin'); }), 'gruppo unico singolo: chi chiude e chi apre il ciclo');

  // ---- Diciture: nei testi solo «gruppo unico», «distribuzione» e i nomi degli incontri impostati dalla comunità ----
  await T(() => { const { S } = window.__tesseract; S.impost.inc.sab.nome = 'Incontro A'; S.impost.inc.mar.nome = 'Incontro B'; window.__tesseract.aggInc(); });
  await page.click('#srt-mode [data-m="ser"]');
  const dic = await T(() => { const m = document.querySelector('#p-sorteggio').textContent.match(/.{0,50}(Eucaristia|celebrazione).{0,30}/i); return m ? m[0] : (/Gruppo unico · Incontro A/.test(document.querySelector('#sx-righe').innerHTML) ? '' : 'righe senza il nome impostato'); });
  ok(dic === '', 'scheda Sorteggio senza nomi fissi; righe con il nome impostato ' + dic);
  await page.click('#b-cal'); await page.waitForSelector('#sp-ok');
  ok(await T(() => document.querySelector('#sp-tit-sab').value === 'Incontro A' && !/Eucaristia|celebrazione/i.test(document.querySelector('#host').textContent)), 'maschera della serie: titolo predefinito dal nome dell\'incontro');
  await page.click('#host [data-x="1"]');

  ok(errori.length === 0, 'nessun errore nella pagina: ' + errori.join(' | '));

  // ---- Telefono: un tocco sul fratello apre il menu, da cui si sposta o si sostituisce ----
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const tp = await ctx.newPage(), terr = [];
  tp.on('pageerror', e => terr.push(String(e)));
  await tp.route(/^https?:/, r => r.abort());
  await tp.goto('file://' + require('path').join(require('./lib').root, 'index.html'));
  await tp.waitForFunction(() => window.__tesseract && document.querySelector('#ma-n')); await tp.tap('#ma-n');
  await tp.evaluate(() => { window.__tesseract.caricaDemo(true); window.__tesseract.mostra('sorteggio'); });
  await tp.tap('#b-go');
  const q = await tp.waitForSelector('#host [data-r="si"]', { timeout: 400 }).catch(() => null); if (q) await q.tap();
  await tp.waitForFunction(() => window.__tesseract.S.board.sab);
  const n0 = await tp.evaluate(() => window.__tesseract.S.board.sab.cont[0].unita.length);
  const ch = await tp.$('#b-sab .col:not(.p) .uchip .un'); await ch.scrollIntoViewIfNeeded(); await ch.tap();
  ok(!!(await tp.waitForSelector('#pop', { timeout: 1500 }).catch(() => null)), 'telefono: il tocco su un fratello apre il menu');
  await tp.tap('#pop [data-a="mv"]');
  ok(await tp.evaluate(n => window.__tesseract.S.board.sab.cont[0].unita.length === n - 1, n0), 'telefono: spostamento dal menu');
  // Il contenuto scorre fino alla colonna dei disponibili e non torna in cima da solo.
  const bx = await tp.evaluate(() => { const e = document.querySelector('#b-sab .col.p .uchip .un b'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.left + 10, y: r.top + r.height / 2, st: document.querySelector('#content').scrollTop }; });
  await tp.waitForTimeout(150);
  ok(bx.st > 0 && await tp.evaluate(st => document.querySelector('#content').scrollTop === st, bx.st), 'telefono: lo scorrimento fino ai disponibili resta (' + bx.st + ' px)');
  await tp.touchscreen.tap(bx.x, bx.y);
  await tp.waitForSelector('#pop'); await tp.tap('#pop [data-a="sost"]');
  ok(!!(await tp.waitForSelector('#host .cand', { timeout: 1500 }).catch(() => null)), 'telefono: «Sostituisci con…» apre l\'elenco');
  const grip = await tp.$eval('#b-sab .uchip .grip', e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); });
  ok(grip >= 30, 'telefono: maniglia di trascinamento ampia (' + Math.round(grip) + ' px)');
  ok(terr.length === 0, 'telefono: nessun errore ' + terr.join(' | '));
  await ctx.close();
});
