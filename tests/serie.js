// Serie (v0.67, due fasi dalla v0.67.2): programmazione con righe e calendario interattivo, poi esecuzione nella stessa scheda con un
// solo comando principale (Sorteggia → Conferma e prosegui → Pubblica la serie), tipo e data modificabili nell'intestazione,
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

  const toastHa = re => T(r => [...document.querySelectorAll('#toasts > *')].some(e => new RegExp(r).test(e.textContent)), re);
  const pri = () => T(() => { const b = document.querySelector('#sx-pri'); return b ? { t: b.textContent, dis: b.disabled } : null; });
  const fase = () => T(() => window.__tesseract.S.serie.fase);

  // ---- Terzo tipo nella scheda Sorteggio: fase di programmazione con righe e calendario ----
  ok(await T(() => !document.querySelector('#s-nser') && !document.querySelector('#m-nser')), 'campi «Sorteggi in serie» tolti dalle due schede');
  await page.click('#srt-mode [data-m="ser"]');
  ok(await T(() => !document.querySelector('#par-ser').hidden && document.querySelector('#par-sab').hidden && document.querySelector('#par-mar').hidden && document.querySelector('#srt-mode [data-m="ser"]').classList.contains('on')), 'scheda Serie: pannello delle righe visibile');
  let s = await serie();
  ok(await T(() => window.__tesseract.datiFile().serie === null && window.__tesseract.S.serie.t === null), 'serie predefinita mai modificata: non entra nel file dati');
  ok(s.n === 2 && s.tipi.includes('sab') && s.tipi.includes('mar') && s.date.every(d => d === null), 'due righe predefinite senza data, un gruppo unico e una distribuzione ' + JSON.stringify(s));
  ok(await fase() === 'prog' && await T(() => document.querySelectorAll('#sx-righe .sxr').length === 2 && document.querySelector('#sx-num').value === '2'), 'fase di programmazione: righe disegnate e numero nel campo');
  ok(await T(() => !!document.querySelector('#b-ser .sxcal0') && !document.querySelector('#b-ser .scm')), 'senza date: il calendario non compare ancora, solo l\'invito a impostare una data');
  ok(await T(() => !document.querySelector('#sx-pri') && document.querySelector('#b-cal').hidden && document.querySelector('#b-sab').hidden && document.querySelector('#b-mar').hidden && document.querySelector('#sx-avvia').textContent === 'Avvia la serie'), 'programmazione: niente lavagna né pubblicazione, solo «Avvia la serie»');
  ok(await T(() => !document.querySelector('#sx-conf') && !document.querySelector('#sx-ind')), 'tolti «Conferma l\'ultimo» e il doppio «Conferma e prosegui»');
  ok(await T(() => { const r = document.querySelector('#sx-righe'), a = document.querySelector('.sxadd'); return !!a && r.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING; }), '«+» e «−» sotto l\'ultima riga');
  ok(await T(() => !!document.querySelector('#sx-ord') && document.querySelector('#sx-ord').disabled && document.querySelectorAll('#sx-righe .sxr.nd').length === 2), '«Ordina per data» presente; righe senza data segnalate');
  const setD = (k, d) => T(([k, d]) => { const i = document.querySelector(`#sx-righe [data-sxd="${k}"]`); i.value = d; i.dispatchEvent(new Event('change', { bubbles: true })); }, [k, d]);
  const prox = (t, dopo) => T(([t, d]) => window.__tesseract.serProssima(t, d), [t, dopo || null]);
  const d0 = await prox(s.tipi[0]);
  await setD(0, d0); s = await serie();
  ok(s.date[0] === d0 && await T(() => document.querySelectorAll('#b-ser .sxcal .scm').length >= 2 && document.querySelectorAll('#b-ser .scd.sc-sab, #b-ser .scd.sc-mar').length === 1), 'prima data impostata: compare il calendario (almeno due mesi) con il sorteggio colorato');

  // Calendario interattivo: giorno libero → data alla riga senza data del tipo del giorno; poi aggiunta; sorteggio → selezione; giorno libero → spostamento.
  const d1 = await prox(s.tipi[1], d0);
  await page.click(`#b-ser [data-cd="${d1}"]`); s = await serie();
  ok(s.n === 2 && s.date[1] === d1 && await toastHa('Sorteggio 2'), 'tocco su un giorno libero: data data alla riga ancora senza data, nessuna riga nuova');
  const dSab = await T(() => { const b = window.__tesseract.S.serie.b, p = b.find(q => q.tipo === 'sab'), x = new Date(p.data + 'T12:00:00'); x.setDate(x.getDate() + 7); return x.toISOString().slice(0, 10); });
  await page.click(`#b-ser [data-cd="${dSab}"]`); s = await serie();
  ok(s.n === 3 && s.tipi[s.date.indexOf(dSab)] === 'sab' && s.date.every((d, k) => !k || s.date[k - 1] <= d), 'tocco su un giorno libero, tutte le righe con data: sorteggio aggiunto al suo posto per data, tipo dal giorno dell\'incontro');
  ok(await toastHa('Aggiunto il sorteggio'), 'messaggio di aggiunta');
  const dAltro = await T(d => { const { S } = window.__tesseract, dw = S.serie.b.map(p => new Date(p.data + 'T12:00:00').getDay()), x = new Date(d + 'T12:00:00'); for (let k = 1; k < 8; k++) { x.setDate(x.getDate() + 1); if (!dw.includes(x.getDay())) return x.toISOString().slice(0, 10); } return null; }, s.date[0]);
  await page.click(`#b-ser [data-cd="${dAltro}"]`);
  ok(await T(() => /non è il giorno di nessuno/.test(document.querySelector('#host').textContent)), 'giorno di nessun incontro: si chiede il tipo');
  await sceltaHost('mar'); s = await serie();
  ok(s.n === 4 && s.tipi[s.date.indexOf(dAltro)] === 'mar', 'tipo scelto: distribuzione aggiunta');
  // Eventi già nel calendario: titolo abbreviato nel giorno, per intero con l'orario nella descrizione.
  await T(d => { const T_ = window.__tesseract; T_.S.eventi.push({ id: 'prova-serie', titolo: 'Riunione dei responsabili di prova', inizio: d + 'T19:30' }); T_.serieRendi(); }, dAltro);
  ok(await T(d => { const c = document.querySelector(`#b-ser [data-cd="${d}"]`), t = c.getAttribute('data-tip') || c.title; return /Riunione dei responsabili/.test(c.querySelector('.sce').textContent) && /19:30 Riunione dei responsabili di prova/.test(t) && /Sorteggio \d/.test(t); }, dAltro), 'evento già in programma: etichetta nel giorno e descrizione con orario');
  await T(() => { const S = window.__tesseract.S; S.eventi = S.eventi.filter(e => e.id !== 'prova-serie'); window.__tesseract.serieRendi(); });
  const iSab = s.date.indexOf(dSab);
  await page.click(`#b-ser [data-cd="${dSab}"]`);
  ok(await T(d => { const { S } = window.__tesseract; return S.serie.sp && S.serie.sp.data === d && document.querySelector(`#b-ser [data-cd="${d}"]`).classList.contains('sel') && !!document.querySelector('#sx-righe .sxr.sel'); }, dSab), 'tocco su un sorteggio: selezionato nel calendario e nella riga');
  const dSpost = await T(d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + 7); return x.toISOString().slice(0, 10); }, dSab);
  await page.click(`#b-ser [data-cd="${dSpost}"]`); s = await serie();
  ok(s.n === 4 && s.date[iSab] === dSpost && !s.date.includes(dSab) && s.tipi[iSab] === 'sab', 'sorteggio selezionato, tocco su un giorno libero: spostato, la riga resta al suo posto');
  // Trascinamento delle righe (mouse), frecce da tastiera e «Ordina per data».
  const date0 = s.date.slice();
  if (!(await T(() => window.__tesseract.serInOrdine()))) { await page.click('#sx-ord'); }
  const ordinate = (await serie()).date.slice();
  const g0 = await (await page.$('#sx-righe [data-sxg="0"]')).boundingBox(), ul = await (await page.$('#sx-righe .sxr:last-child')).boundingBox();
  await page.mouse.move(g0.x + g0.width / 2, g0.y + g0.height / 2); await page.mouse.down();
  await page.mouse.move(g0.x + g0.width / 2, ul.y + ul.height - 4, { steps: 10 });
  ok(await T(() => !!document.querySelector('#sx-righe .sxr.trs') && !!document.querySelector('#sx-righe .sxr.dpa')), 'trascinamento: riga sollevata e linea di destinazione');
  await page.mouse.up(); s = await serie();
  ok(s.date[3] === ordinate[0] && JSON.stringify(s.date.slice(0, 3)) === JSON.stringify(ordinate.slice(1)) && await toastHa('Il sorteggio 1 ora è il 4'), 'trascinamento: il sorteggio 1 diventa il 4, con tipo e data ' + JSON.stringify(s.date));
  ok(await T(() => !window.__tesseract.serInOrdine() && !document.querySelector('#sx-ord').disabled && !!document.querySelector('#sx-righe .sxr.fo')), 'righe fuori ordine di data: segnalate, «Ordina per data» attivo');
  await page.click('#sx-ord'); s = await serie();
  ok(JSON.stringify(s.date) === JSON.stringify(ordinate) && await T(() => document.querySelector('#sx-ord').disabled) && await toastHa('ordine di data'), '«Ordina per data»: dal più vicino al più lontano');
  await page.focus('#sx-righe [data-sxg="0"]'); await page.keyboard.press('ArrowDown'); s = await serie();
  ok(s.date[1] === ordinate[0] && await T(() => document.activeElement && document.activeElement.dataset.sxg === '1'), 'da tastiera: freccia giù sposta la riga, la maniglia resta selezionata');
  await page.click('#sx-ord');
  ok(date0.length === 4, 'date di partenza ' + JSON.stringify(date0));
  await page.click('#sx-righe [data-sxs="0"]');
  ok(await T(() => window.__tesseract.S.serie.sp === window.__tesseract.S.serie.b[0]), 'numero della riga: seleziona il sorteggio');
  await page.click('#sx-reset'); s = await serie();
  ok(s.n === 2 && s.date.every(d => d === null) && !(await page.$('#host [data-r="si"]')), '«Ricomincia»: due sorteggi senza data, senza conferma se nulla è estratto');

  await page.click('#sx-piu'); s = await serie();
  ok(s.n === 3 && s.tipi[2] !== undefined && s.date[2] === null, '«+» aggiunge un sorteggio senza data');
  await page.fill('#sx-num', '30'); await page.dispatchEvent('#sx-num', 'change'); s = await serie();
  ok(s.n === 20, 'al massimo 20 sorteggi: ' + s.n);
  ok(s.date.every(d => d === null), 'righe nuove senza data');
  const alt = await T(() => { const b = window.__tesseract.serieNuova(6).b, t = b.map(p => p.tipo); return t.filter(x => x === 'sab').length === 3 && t.filter(x => x === 'mar').length === 3; });
  ok(alt, 'righe nuove: tipi alternati');
  await page.fill('#sx-num', '4'); await page.dispatchEvent('#sx-num', 'change');
  await page.click('#sx-meno'); await page.click('#sx-piu'); s = await serie();
  ok(s.n === 4, '«−» e «+»: quattro sorteggi');
  for (let k = 0; k < 4; k++) await page.selectOption(`#sx-righe [data-sxt="${k}"]`, 'sab');
  s = await serie();
  ok(s.tipi.every(t => t === 'sab'), 'tipo modificabile per riga');
  // Avvio: servono tutte le date; righe fuori ordine → si propone di ordinarle.
  await page.click('#sx-avvia');
  ok(await fase() === 'prog' && await toastHa('Imposta la data dei sorteggi 1, 2, 3, 4'), 'avvio senza date: rifiutato, con i numeri dei sorteggi');
  const dd = []; for (let k = 0; k < 4; k++) dd.push(await prox('sab', dd[k - 1]));
  for (let k = 0; k < 4; k++) await setD(k, dd[3 - k]);
  s = await serie();
  ok(JSON.stringify(s.date) === JSON.stringify(dd.slice().reverse()), 'date impostate dalle righe, l\'ordine delle righe resta');
  await page.click('#sx-avvia');
  ok(await T(() => /non in ordine di data/.test(document.querySelector('#host').textContent)), 'avvio con righe fuori ordine: domanda');
  await sceltaHost('no');
  ok(await fase() === 'prog', 'annullato: si resta nella programmazione');

  // ---- Avvio: esecuzione nella stessa scheda, primo sorteggio estratto subito, marcatura provvisoria invisibile ----
  const aperti = await T(preparaCiclo, 6), c0 = await ciclo();
  await page.click('#sx-avvia'); await sceltaHost('si'); await sceltaHost('si', 400);
  await page.waitForFunction(() => window.__tesseract.S.serie.b[0].board);
  ok(JSON.stringify((await serie()).date) === JSON.stringify(dd), '«Ordina e avvia»: righe in ordine di data, serie avviata');
  ok(await fase() === 'esec' && await T(() => document.querySelector('#par-ser').hidden && !document.querySelector('#b-ser .sxcal') && !!document.querySelector('#b-ser .serie') && /Sorteggio 1 di 4/.test(document.querySelector('#b-ser .sxh').textContent)), 'avvio: esecuzione al posto della programmazione, intestazione «Sorteggio 1 di 4»');
  ok(await T(() => !document.querySelector('#b-sab').hidden && !!document.querySelector('#b-ser [data-sxa="prog"]') && document.querySelector('#b-cal').hidden), 'esecuzione: lavagna e «Torna alla programmazione»');
  ok(await T(() => { const t = window.__tesseract.S.serie, tp = t.b[t.i].tipo, vs = id => !document.querySelector(id).hidden; return (tp === 'sab' ? vs('#par-sab') && !vs('#par-mar') : vs('#par-mar') && !vs('#par-sab')) && document.querySelector('#par-ser').hidden; }), 'esecuzione: restano visibili i parametri del tipo del sorteggio corrente (v0.71.2)');
  const g1 = await gruppo(0);
  ok(g1 && g1.every(id => aperti.includes(id)), 'sorteggio 1: estratti solo fratelli ancora da preparare');
  ok(JSON.stringify(await ciclo()) === JSON.stringify(c0), 'sorteggio 1: nessuna marcatura scritta');
  ok(JSON.stringify(await pri()) === JSON.stringify({ t: 'Conferma e prosegui', dis: false }) && await T(() => document.querySelectorAll('#p-sorteggio [data-sxa="pri"]').length === 1), 'un solo comando principale: «Conferma e prosegui»');
  ok(await T(() => document.querySelector('#b-go').hidden && !!document.querySelector('#b-ser [data-sxa="rif"]')), 'nella serie il «Sorteggia» generale è nascosto; «Rifai il sorteggio» tra i comandi della serie');
  await page.click('#sx-pri');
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
  await page.click('#sx-pri');
  await page.waitForSelector('#host h2'); ok(await T(() => document.querySelector('#host h2').textContent === 'Fine del ciclo'), 'conferma a fine ciclo: richiesta di blocco');
  await sceltaHost('si');
  await page.waitForFunction(() => window.__tesseract.S.serie.b[2].board);
  await sceltaHost('si', 400);
  s = await serie();
  const g3 = await gruppo(2);
  ok(s.blocco === 1 && s.i === 2, 'sorteggi 1 e 2 bloccati; sorteggio 3 estratto');
  ok(an2.nuovi.every(id => !g3.includes(id)), 'sorteggio 3: esclude chi conta già per il nuovo ciclo');
  await page.click('#sx-pri'); await sceltaHost('si', 600); await sceltaHost('si', 300);
  await page.waitForFunction(() => window.__tesseract.S.serie.b[3].board);
  const g4 = await gruppo(3);
  ok(JSON.stringify(await pri()) === JSON.stringify({ t: 'Pubblica la serie', dis: false }), 'ultimo sorteggio: il comando principale diventa «Pubblica la serie»');

  // ---- Opzione B: modifica di un passo confermato, i successivi restano, conflitti evidenziati ----
  await page.click('#b-ser [data-sxa="ind"]'); s = await serie();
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
  ok(await T(() => /due volte/.test(document.querySelector('#b-ser .sxh').textContent) && !!document.querySelector('#b-ser .chip.cflc')), 'conflitto segnalato nell\'intestazione e nella barra dei sorteggi');
  ok(JSON.stringify(await gruppo(3)) === JSON.stringify(g4), 'opzione B: il sorteggio 4 resta com\'era');

  // ---- Ritorno alla programmazione e ripresa ----
  await page.click('#b-ser [data-sxa="prog"]');
  ok(await fase() === 'prog' && await T(() => !document.querySelector('#par-ser').hidden && /due volte/.test(document.querySelector('#sx-righe [data-sx="2"]').textContent) && /Riprendi la serie \(4 di 4 estratti\)/.test(document.querySelector('#sx-avvia').textContent)), '«Torna alla programmazione»: righe con stato e conflitti, «Riprendi la serie»');
  ok(await T(() => document.querySelector('#sx-righe [data-sxt="0"]').disabled && document.querySelector('#sx-meno').disabled === false), 'programmazione: tipo dei sorteggi bloccati non modificabile');
  await T(() => window.__tesseract.serieAvvia()); await page.waitForTimeout(100);
  ok(await fase() === 'esec' && (await serie()).i === 3, 'ripresa: si riapre l\'ultimo sorteggio, nulla da estrarre');

  // ---- Sorteggio bloccato: nessuna modifica; «Sblocca e modifica» scarta i successivi (opzione A) ----
  await T(() => window.__tesseract.serieVai(1));
  ok(await T(() => document.querySelector('#b-go').disabled && document.querySelector('#b-sab').classList.contains('lavro') && !!document.querySelector('#sx-sblocca') && document.querySelector('#b-ser .sxh select').disabled), 'sorteggio bloccato: lavagna, tipo e data in sola lettura');
  const g2b = await gruppo(1);
  await page.click('#b-sab .col.p .uchip .un'); await page.waitForTimeout(150);
  ok(!(await page.$('#pop')) && JSON.stringify(await gruppo(1)) === JSON.stringify(g2b), 'sorteggio bloccato: nessun menu, nessuna modifica');
  await page.click('#sx-sblocca'); await sceltaHost('si');
  s = await serie();
  ok(s.blocco === 0 && s.board[1] && !s.board[2] && !s.board[3], 'sblocco: sorteggi successivi scartati, da rifare ' + JSON.stringify(s));
  ok(await T(() => document.querySelector('[data-sxv="3"]').disabled), 'si procede in ordine: i sorteggi da rifare non si aprono prima dei precedenti');

  // ---- Intestazione: cambio di tipo con conferma, il sorteggio va rifatto ----
  await page.selectOption('#b-ser .sxh select[data-sxt="1"]', 'mar');
  ok(await T(() => /già estratto/.test(document.querySelector('#host').textContent)), 'cambio di tipo di un sorteggio estratto: conferma');
  await sceltaHost('no'); s = await serie();
  ok(s.tipi[1] === 'sab' && s.board[1] && await T(() => document.querySelector('#b-ser .sxh select').value === 'sab'), 'annullato: tipo e sorteggio restano');
  await page.selectOption('#b-ser .sxh select[data-sxt="1"]', 'mar'); await sceltaHost('si'); s = await serie();
  ok(s.tipi[1] === 'mar' && !s.board[1] && await toastHa('va rifatto'), 'confermato: tipo cambiato, sorteggio cancellato con messaggio');
  ok(await T(() => /non ancora estratto/.test(document.querySelector('#b-mar').textContent)) && (await pri()).t === 'Sorteggia', 'sorteggio da rifare: invito e comando «Sorteggia»');
  await page.click('#sx-pri'); await sceltaHost('si', 400);
  await page.waitForFunction(() => window.__tesseract.S.serie.b[1].board);
  ok((await serie()).board[1], '«Sorteggia» estrae il sorteggio');

  // ---- Riordino per data: le righe restano in ordine, numerazione nel messaggio, il blocco si toglie ----
  s = await serie();
  const ultima = s.date[3], prima = s.date[0];
  const dPrima = await T(d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - 7); return x.toISOString().slice(0, 10); }, prima);
  await T(d => window.__tesseract.serieData(3, d), dPrima);
  s = await serie();
  ok(s.date[0] === dPrima && s.date.every((d, k) => !k || s.date[k - 1] <= d) && !s.date.includes(ultima), 'data cambiata: righe riordinate per data');
  ok(await toastHa('Il sorteggio 4 ora è il 1'), 'riordino: messaggio con il nuovo numero');
  ok(s.blocco === -1, 'riordino: blocco di fine ciclo tolto');
  const dOcc = s.date[2];
  await T(d => window.__tesseract.serieData(1, d), dOcc);
  ok(JSON.stringify((await serie()).date) === JSON.stringify(s.date), 'data già occupata da un altro sorteggio: rifiutata');

  // ---- Uscita e rientro: la serie resta, i sorteggi singoli tornano ----
  await page.click('#srt-mode [data-m="sab"]');
  ok(await T(j => JSON.stringify(window.__tesseract.S.board.sab) === j && document.querySelector('#par-ser').hidden && document.querySelector('#b-ser').hidden, sing), 'uscita dalla serie: torna il gruppo unico singolo');
  await page.click('#srt-mode [data-m="ser"]');
  ok((await serie()).n === 4 && await fase() === 'esec', 'rientro: la serie è conservata, nella fase in cui era');

  // ---- v0.67.3: la serie si salva nel file dati e si riprende alla riapertura (ad esempio su un altro dispositivo) ----
  const prima3 = await serie();
  const sf = await T(() => { const { datiFile, contenuto, S } = window.__tesseract; return { f: datiFile().serie, z: JSON.parse(contenuto()).z, t: S.serie.t }; });
  ok(sf.f && sf.f.b.length === 4 && sf.f.fase === 'esec' && sf.f.b.filter(p => p.board).length === prima3.board.filter(Boolean).length && !JSON.stringify(sf.f).includes('"hist"'), 'serie nel file dati: passi, fase e sorteggi, senza la cronologia');
  ok(!!sf.t && JSON.stringify(sf.z) === JSON.stringify(sf.f), 'serie: ora dell\'ultima modifica e confronto per il salvataggio automatico');
  const fileSerie = await T(() => JSON.parse(JSON.stringify(window.__tesseract.datiFile())));
  await page.click('#srt-mode [data-m="sab"]');
  await T(f => { const T_ = window.__tesseract; T_.init(false); T_.azzeraSessione(); T_.caricaDati(f); T_.azzeraSessione(); T_.renderTutto(); }, fileSerie);
  await page.click('#srt-mode [data-m="ser"]');
  s = await serie();
  ok(s.n === 4 && JSON.stringify(s.date) === JSON.stringify(prima3.date) && JSON.stringify(s.board) === JSON.stringify(prima3.board) && s.blocco === prima3.blocco && await fase() === 'esec', 'riapertura del file: la serie riprende com\'era');
  ok(await toastHa('Ripresa la serie in corso, ultima modifica il'), 'riapertura: messaggio di ripresa con l\'ora');
  await page.click('#b-ser [data-sxa="prog"]');
  ok(await T(() => /Ultima modifica il/.test(document.querySelector('#sx-info').textContent)), 'programmazione: ora dell\'ultima modifica');
  // Un fratello tolto dall'elenco: solo i sorteggi che lo contengono vanno rifatti.
  const tolto = await T(() => { const { S } = window.__tesseract, k = S.serie.b.findIndex(p => p.board); return S.serie.b[k].board.cont[0].unita.flat()[0]; });
  await T(id => { const { rimuoviPersone } = window.__tesseract; rimuoviPersone([id]); }, tolto);
  s = await serie();
  ok(JSON.stringify(s.board) === JSON.stringify(prima3.board) && await T(id => window.__tesseract.S.serie.b.every(p => !p.board || !p.board.cont.some(c => c.unita.flat().includes(id))), tolto) && await toastHa('tolti anche da'), 'fratello tolto dall\'elenco: la serie e i sorteggi restano, senza di lui, con l\'invito a controllare');
  await page.click('#srt-mode [data-m="ser"]'); await T(() => window.__tesseract.serieAvvia()); await page.waitForTimeout(150); await sceltaHost('si', 400);

  // ---- Completamento con il solo comando principale e pubblicazione unica ----
  await T(() => window.__tesseract.serieVai(0));
  for (let g = 0; g < 12; g++) {
    if ((await serie()).board.every(Boolean)) break;
    await page.click('#sx-pri'); await sceltaHost('si', 500); await sceltaHost('si', 200);
    await page.waitForTimeout(100);
  }
  s = await serie();
  ok(s.board.every(Boolean), 'serie completa');
  const atteso = await T(() => { const { S, marcaGruppo, cicloSet } = window.__tesseract; let st = cicloSet(); S.serie.b.forEach(p => { if (p.tipo === 'sab') st = marcaGruppo(st, p.board.cont[0].unita.flat()).set; }); return [...st].sort((a, b) => a - b); });
  const nEv0 = await T(() => window.__tesseract.S.eventi.length);
  await T(() => window.__tesseract.serieVai(3));
  ok((await pri()).t === 'Pubblica la serie', 'ultimo sorteggio: «Pubblica la serie»');
  await page.click('#sx-pri'); await page.waitForSelector('#sp-ok');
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
  const pub = await T(() => { const { S } = window.__tesseract, ids = S.serie.b.map(p => p.board.eventoId); return { ids, ev: S.eventi.length, tipi: S.serie.b.map(p => p.tipo), st: ids.map(id => { const v = S.storico.find(x => x.ev === id); return v ? v.marc : null; }) }; });
  ok(pub.ev === nEv0 + 4 && pub.ids.every(Boolean), 'quattro eventi pubblicati');
  ok(pub.st.every((x, k) => x === (pub.tipi[k] === 'sab' ? 'si' : 'no')), 'storico: quattro voci, marcati i gruppi unici e non la distribuzione ' + JSON.stringify(pub));
  ok(JSON.stringify(await ciclo()) === JSON.stringify(atteso), 'marcature reali scritte alla pubblicazione, in ordine di data, uguali alla marcatura provvisoria');
  ok(await T(() => window.__tesseract.datiFile().serie === null), 'serie pubblicata: tolta dal file dati');
  await page.click('#b-ser [data-sxa="prog"]');
  ok(await T(() => [...document.querySelectorAll('#sx-righe .sxs')].every(e => /pubblicato/.test(e.textContent)) && document.querySelectorAll('#b-ser .scd.cev').length >= 4), 'righe: stato «pubblicato»; nel calendario i giorni con eventi');
  await page.click('#sx-reset');
  ok(await T(() => /Ricominciare la serie/.test(document.querySelector('#host').textContent)), '«Ricomincia» con sorteggi estratti: conferma');
  await sceltaHost('no');
  ok((await serie()).board.every(Boolean), 'annullato: la serie resta');

  // ---- Gruppo unico singolo: avviso esplicito di fine ciclo ----
  await page.click('#srt-mode [data-m="sab"]');
  await T(preparaCiclo, 2);
  await page.click('#b-go'); ok(await sceltaHost('si'), 'gruppo unico singolo: domanda di fine ciclo');
  await page.waitForTimeout(150);
  ok(await T(() => { const n = document.querySelector('#b-sab .cnota'); return !!n && /chiudono il ciclo/.test(n.textContent) && !!document.querySelector('#b-sab .uchip.cfin'); }), 'gruppo unico singolo: chi chiude e chi apre il ciclo');

  // ---- Diciture: nei testi solo «gruppo unico», «distribuzione» e i nomi degli incontri impostati dalla comunità ----
  await T(() => { const { S } = window.__tesseract; S.impost.inc.sab.nome = 'Incontro A'; S.impost.inc.mar.nome = 'Incontro B'; window.__tesseract.aggInc(); });
  await page.click('#srt-mode [data-m="ser"]');
  const dic = await T(() => { const ev = [...document.querySelectorAll('#b-ser .sce')]; ev.forEach(e => { e.hidden = true; }); const tx = document.querySelector('#p-sorteggio').innerText; ev.forEach(e => { e.hidden = false; }); const m = tx.match(/.{0,50}(Eucaristia|celebrazione).{0,30}/i); return m ? m[0] : (/Gruppo unico · Incontro A/.test(document.querySelector('#sx-righe').innerHTML) ? '' : 'righe senza il nome impostato'); });
  ok(dic === '', 'scheda Sorteggio senza nomi fissi (esclusi i titoli degli eventi già nel calendario); righe con il nome impostato ' + dic);
  await page.click('#sx-avvia'); await page.waitForTimeout(100);
  await page.click('#sx-pri'); await page.waitForSelector('#sp-ok');
  ok(await T(() => document.querySelector('#sp-tit-sab').value === window.__tesseract.modelloPred('sab').titolo && document.querySelector('#sp-mod-sab').value === 'm-eu-prep'), 'maschera della serie: titolo predefinito dal modello (v0.84)');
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
  // v0.68.5: niente finestra con l'elenco; il fratello resta evidenziato, si tocca il sostituto sulla lavagna e si conferma.
  await tp.waitForTimeout(150);
  const sd = await tp.evaluate(() => { const c = document.querySelector('#b-sab .uchip.sost-da'); return { da: c ? +c.dataset.key : null, host: !!document.querySelector('#host .cand'), on: document.querySelector('#b-sab').classList.contains('sost-on') }; });
  ok(sd.da != null && !sd.host && sd.on, 'telefono: «Sostituisci con…» evidenzia il fratello senza aprire l\'elenco ' + JSON.stringify(sd));
  const dest = await tp.evaluate(() => { const c = document.querySelector('#b-sab .col:not(.p) .uchip'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); return +c.dataset.key; });
  await tp.tap(`#b-sab .col:not(.p) .uchip[data-key="${dest}"] .un`);
  ok(!!(await tp.waitForSelector('#host [data-r="si"]', { timeout: 1500 }).catch(() => null)) && /Confermare la sostituzione/.test(await tp.evaluate(() => document.querySelector('#host').textContent)), 'telefono: toccato il sostituto, si chiede la conferma');
  ok(await tp.evaluate(() => [...document.querySelectorAll('#host [data-r]')].map(b => b.dataset.r).join()) === 'no,si', 'telefono: «Annulla» a sinistra di «Sostituisci»');
  await tp.tap('#host [data-r="si"]');
  ok(await tp.evaluate(([a, d]) => { const b = window.__tesseract.S.board.sab, k = window.__tesseract.uk; return b.cont[0].unita.some(u => k(u) === a) && b.cont[1].unita.some(u => k(u) === d) && !document.querySelector('.uchip.sost-da') && !document.querySelector('#b-sab').classList.contains('sost-on'); }, [sd.da, dest]), 'telefono: sostituzione eseguita dopo la conferma, evidenziazione tolta');
  // Annullamento: toccare di nuovo lo stesso fratello.
  const c2 = await tp.evaluate(() => { const c = document.querySelector('#b-sab .col:not(.p) .uchip'); c.scrollIntoView({ block: 'center', behavior: 'instant' }); return +c.dataset.key; });
  await tp.tap(`#b-sab .uchip[data-key="${c2}"] .un`); await tp.waitForSelector('#pop'); await tp.tap('#pop [data-a="sost"]'); await tp.waitForTimeout(150);
  await tp.evaluate(k => document.querySelector(`#b-sab .uchip[data-key="${k}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), c2);
  await tp.tap(`#b-sab .uchip[data-key="${c2}"] .un`); await tp.waitForTimeout(150);
  ok(await tp.evaluate(() => !document.querySelector('.uchip.sost-da') && !document.querySelector('#host [data-r]') && !document.querySelector('#pop')), 'telefono: toccare di nuovo lo stesso fratello annulla la sostituzione');
  const grip = await tp.$eval('#b-sab .uchip .grip', e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); });
  ok(grip >= 30, 'telefono: maniglia di trascinamento ampia (' + Math.round(grip) + ' px)');
  ok(terr.length === 0, 'telefono: nessun errore ' + terr.join(' | '));
  await ctx.close();
});
