// Serie (v0.67, due fasi dalla v0.67.2): programmazione con righe e calendario interattivo, poi esecuzione nella stessa scheda con un
// solo comando principale (Sorteggia → Conferma e prosegui → Pubblica la serie), tipo e data modificabili nell'intestazione,
// marcatura provvisoria invisibile, conflitti evidenziati (opzione B), fine del ciclo con blocco e sblocco (opzione A), riordino per
// data, pubblicazione unica con le conferme della v0.66, tocco sul telefono, avviso di fine ciclo nel gruppo unico singolo.
// Solo dati dimostrativi. Uso: node tests/serie.js
'use strict';
const { devices } = require('playwright');
const { contatore, apriApp, esegui, modoCiclo } = require('./lib');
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
  await modoCiclo(page);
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

  // ---- Terzo tipo nella scheda Sorteggio: programmazione dal calendario (v0.84.4: serie vuota, tocco sui giorni) ----
  ok(await T(() => !document.querySelector('#s-nser') && !document.querySelector('#m-nser')), 'campi «Sorteggi in serie» tolti dalle due schede');
  // Giorni liberi: niente pause, niente eventi futuri degli incontri nei dati dimostrativi.
  await T(() => { const S = window.__tesseract.S, o = new Date().toISOString().slice(0, 10); S.pause = []; S.eventi = S.eventi.filter(e => !((e.tipo === 'sabato' || e.tipo === 'martedi') && String(e.inizio).slice(0, 10) >= o)); });
  await page.click('#srt-mode [data-m="ser"]');
  ok(await T(() => !document.querySelector('#par-ser').hidden && document.querySelector('#par-sab').hidden && document.querySelector('#par-mar').hidden && document.querySelector('#srt-mode [data-m="ser"]').classList.contains('on')), 'scheda Serie: pannello delle righe visibile');
  let s = await serie();
  ok(await T(() => window.__tesseract.datiFile().serie === null && window.__tesseract.S.serie.t === null), 'serie predefinita mai modificata: non entra nel file dati');
  ok(s.n === 0 && await fase() === 'prog' && await T(() => !!document.querySelector('#sx-righe .sxvuota') && document.querySelector('#sx-avvia').disabled), 'la serie parte vuota: invito a toccare il calendario, «Avvia» spento');
  ok(await T(() => document.querySelectorAll('#b-ser .sxcal .scm').length === 2 && document.querySelectorAll('#b-ser [data-scm]').length === 2), 'calendario subito visibile: due mesi con i pulsanti per scorrere');
  const mesi = () => T(() => [...document.querySelectorAll('#b-ser .scm')].map(m => m.querySelector('[data-cd]').dataset.cd.slice(0, 7)));
  const m0 = await mesi(), oggi = await T(() => { const x = new Date(); x.setHours(12); return x.toISOString().slice(0, 10); });
  const ym = d => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + d); return x.toISOString().slice(0, 7); };
  ok(JSON.stringify(m0) === JSON.stringify([ym(0), ym(1)]), 'mese odierno e successivo ' + JSON.stringify(m0));
  await page.click('#b-ser [data-scm="1"]');
  ok(JSON.stringify(await mesi()) === JSON.stringify([ym(1), ym(2)]), '«›»: avanti di un mese');
  await page.click('#b-ser [data-scm="-1"]');
  ok(JSON.stringify(await mesi()) === JSON.stringify(m0), '«‹»: indietro di un mese');
  ok(await T(() => !document.querySelector('#sx-pri') && document.querySelector('#b-cal').hidden && document.querySelector('#b-sab').hidden && document.querySelector('#b-mar').hidden && document.querySelector('#sx-avvia').textContent === 'Avvia la serie'), 'programmazione: niente lavagna né pubblicazione, solo «Avvia la serie»');
  ok(await T(() => !document.querySelector('#sx-conf') && !document.querySelector('#sx-ind') && !document.querySelector('.sxadd') && !document.querySelector('#sx-ord') && !document.querySelector('#sx-num')), 'tolti «+», «−», numero e «Ordina per data»');
  const prox = (t, dopo) => T(([t, d]) => window.__tesseract.serProssima(t, d), [t, dopo || null]);
  const piu7 = (d, n) => T(([d, n]) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }, [d, n || 7]);
  // Tocco sui giorni: tipo dal giorno dell'incontro, elenco sempre in ordine di data.
  const dMar = await prox('mar'), dSab1 = await prox('sab'), dSab = await piu7(dSab1);
  await page.click(`#b-ser [data-cd="${dSab}"]`); s = await serie();
  ok(s.n === 1 && s.tipi[0] === 'sab' && s.date[0] === dSab && await toastHa('Aggiunto il sorteggio 1'), 'tocco sul giorno dell\'Eucaristia: gruppo unico aggiunto');
  await page.click(`#b-ser [data-cd="${dMar}"]`); s = await serie();
  ok(s.n === 2 && s.tipi[s.date.indexOf(dMar)] === 'mar', 'tocco sul giorno della Parola: distribuzione aggiunta');
  await page.click(`#b-ser [data-cd="${dSab1}"]`); s = await serie();
  ok(s.n === 3 && s.date.every((d, k) => !k || s.date[k - 1] < d) && await T(() => document.querySelectorAll('#sx-righe .sxr').length === 3 && !document.querySelector('#sx-righe .sxr.fo')), 'sorteggi sempre in ordine di data ' + JSON.stringify(s.date));
  const dAltro = await T(d => { const x = new Date(d + 'T12:00:00'); do x.setDate(x.getDate() + 1); while (x.getDay() !== 5); return x.toISOString().slice(0, 10); }, dSab1);
  await page.click(`#b-ser [data-cd="${dAltro}"]`);
  ok(await T(() => /non è il giorno di nessuno/.test(document.querySelector('#host').textContent)), 'giorno di nessun incontro: si chiede il tipo');
  await sceltaHost('mar'); s = await serie();
  ok(s.n === 4 && s.tipi[s.date.indexOf(dAltro)] === 'mar' && s.date.every((d, k) => !k || s.date[k - 1] < d), 'tipo scelto: distribuzione aggiunta al suo posto');
  // Giorni non selezionabili: passati, senza incontro, con un evento dello stesso incontro.
  const ieri = await piu7(oggi, -1);
  await T(k => { window.__tesseract.serieCalClick(k); }, ieri); await page.waitForTimeout(80);
  ok((await serie()).n === 4 && await toastHa('è passato: non si può preparare'), 'giorno passato: rifiutato con avviso');
  const dPa = await piu7(dSab, 7);
  await T(k => { const T_ = window.__tesseract; T_.S.pause = [{ id: 'pa-prova', t: 'sab', da: k, a: k, m: 'Ritiro' }]; T_.serieRendi(); }, dPa);
  ok(await T(k => { const c = document.querySelector(`#b-ser [data-cd="${k}"]`); return c.classList.contains('scno') && /nessun incontro/.test(c.textContent); }, dPa), 'giorno senza incontro evidenziato nel calendario');
  await T(k => { window.__tesseract.serieCalClick(k); }, dPa); await page.waitForTimeout(80);
  ok(await T(() => /Togliere il segno/.test(document.querySelector('#host').textContent)), 'giorno senza incontro: si chiede se togliere il segno'); await sceltaHost('no');
  ok((await serie()).n === 4 && await T(d => window.__tesseract.S.pause.some(p => p.da <= d && d <= p.a), dPa), 'annullato: segno e serie invariati');
  await T(k => { const t = window.__tesseract, b = t.S.serie.b, i = b.findIndex(p => p.tipo === 'sab'); t.serieData(i, k); }, dPa); await page.waitForTimeout(80);
  ok((await serie()).n === 4 && await toastHa('segnato senza incontro'), 'spostamento su un giorno senza incontro: rifiutato con avviso');
  await T(() => { const T_ = window.__tesseract; T_.S.pause = []; T_.serieRendi(); });
  const dEv = await piu7(dMar, 14);
  await T(k => { const T_ = window.__tesseract; T_.S.eventi.push({ id: 'prova-mar', tipo: 'martedi', titolo: 'Parola di prova', inizio: k + 'T21:00' }); }, dEv);
  await T(k => { window.__tesseract.serieCalClick(k); }, dEv); await page.waitForTimeout(80);
  ok((await serie()).n === 4 && await toastHa('ha già l\'evento «Parola di prova»'), 'giorno con l\'evento dello stesso incontro: rifiutato con avviso');
  await T(() => { const S = window.__tesseract.S; S.eventi = S.eventi.filter(e => e.id !== 'prova-mar'); window.__tesseract.serieRendi(); });
  // Eventi già nel calendario: titolo abbreviato nel giorno, per intero con l'orario nella descrizione.
  await T(d => { const T_ = window.__tesseract; T_.S.eventi.push({ id: 'prova-serie', titolo: 'Riunione dei responsabili di prova', inizio: d + 'T19:30' }); T_.serieRendi(); }, dAltro);
  ok(await T(d => { const c = document.querySelector(`#b-ser [data-cd="${d}"]`), t = c.getAttribute('data-tip') || c.title; return [...c.querySelectorAll('.sce')].some(e => /Riunione dei responsabili/.test(e.textContent)) && /19:30 Riunione dei responsabili di prova/.test(t) && /Sorteggio \d/.test(t); }, dAltro), 'evento già in programma: etichetta nel giorno, descrizione completa');
  await T(() => { const S = window.__tesseract.S; S.eventi = S.eventi.filter(e => e.id !== 'prova-serie'); window.__tesseract.serieRendi(); });
  // Tocco su un sorteggio: selezionato; tocco su un giorno libero: spostato, l'elenco si riordina.
  await page.click(`#b-ser [data-cd="${dSab1}"]`);
  ok(await T(d => { const { S } = window.__tesseract; return S.serie.sp && S.serie.sp.data === d && document.querySelector(`#b-ser [data-cd="${d}"]`).classList.contains('sel') && !!document.querySelector('#sx-righe .sxr.sel'); }, dSab1), 'tocco su un sorteggio: selezionato nel calendario e nella riga');
  const dSpost = await piu7(dSab);
  await page.click(`#b-ser [data-cd="${dSpost}"]`); s = await serie();
  ok(s.n === 4 && s.date[3] === dSpost && !s.date.includes(dSab1) && s.tipi[3] === 'sab' && s.date.every((d, k) => !k || s.date[k - 1] < d), 'sorteggio spostato: l\'elenco si riordina per data ' + JSON.stringify(s.date));
  ok(await toastHa('ora è il 4'), 'messaggio con il nuovo numero');
  await page.click('#sx-righe [data-sxs="0"]');
  ok(await T(() => window.__tesseract.S.serie.sp === window.__tesseract.S.serie.b[0]), 'numero della riga: seleziona il sorteggio');
  // «Togli» nella riga.
  const prima0 = s.date[0];
  await page.click('#sx-righe [data-sxx="0"]'); s = await serie();
  ok(s.n === 3 && !s.date.includes(prima0) && await toastHa('Sorteggio 1 tolto'), '«Togli»: sorteggio tolto dalla riga');
  // v0.85.2: «Nessun incontro» nel menu del tipo: il giorno diventa senza incontro, la riga esce dalla serie.
  const dNo = s.date[0], tNo = s.tipi[0];
  ok(await T(() => [...document.querySelectorAll('#sx-righe [data-sxt="0"] option')].map(o => o.value).join() === 'sab,mar,no'), 'menu del tipo: terza voce «Nessun incontro»');
  await page.selectOption('#sx-righe [data-sxt="0"]', 'no'); await page.waitForTimeout(80); s = await serie();
  ok(s.n === 2 && !s.date.includes(dNo) && await T(([d, t]) => window.__tesseract.S.pause.some(p => p.da === d && p.a === d && p.t === t), [dNo, tNo]) && await toastHa('segnato senza incontro'), '«Nessun incontro»: riga tolta, giorno segnato per quell\'incontro');
  ok(await T(d => document.querySelector(`#b-ser [data-cd="${d}"]`).classList.contains('scno'), dNo), 'giorno tratteggiato nel calendario della serie');
  await page.click(`#b-ser [data-cd="${dNo}"]`);
  ok(await T(() => /Togliere il segno/.test(document.querySelector('#host').textContent)), 'tocco sul giorno senza incontro: si chiede se togliere il segno');
  await sceltaHost('si');
  ok(await T(d => !window.__tesseract.S.pause.some(p => p.da <= d && d <= p.a), dNo) && (await serie()).n === 2 && await toastHa('Segno tolto'), 'segno tolto, nessun sorteggio aggiunto');
  // Periodo di più giorni: si toglie solo il giorno toccato.
  const per = await T(d => { const x = new Date(d + 'T12:00:00'), f = n => { const y = new Date(x); y.setDate(y.getDate() + n); return y.toISOString().slice(0, 10); }; window.__tesseract.S.pause.push({ id: 'paprova1', t: 'ent', da: f(-1), a: f(1), m: 'Ritiro' }); window.__tesseract.serieRendi(); return [f(-1), f(1)]; }, dNo);
  await page.click(`#b-ser [data-cd="${dNo}"]`); await sceltaHost('si');
  ok(await T(([d, a, b]) => { const P = window.__tesseract.S.pause; return !P.some(p => p.da <= d && d <= p.a) && P.some(p => p.da === a && p.a === a && p.m === 'Ritiro') && P.some(p => p.da === b && p.a === b && p.m === 'Ritiro'); }, [dNo, per[0], per[1]]), 'periodo: tolto solo il giorno toccato, il resto resta');
  await T(() => { const S = window.__tesseract.S; S.pause = []; window.__tesseract.serieRendi(); });
  await page.click('#sx-reset'); s = await serie();
  ok(s.n === 0 && !(await page.$('#host [data-r="si"]')) && await T(() => !!document.querySelector('#sx-righe .sxvuota')), '«Ricomincia»: serie vuota, senza conferma se nulla è estratto');
  await page.click('#sx-avvia').catch(() => {});
  ok(await fase() === 'prog', 'serie vuota: non si avvia');
  const alt = await T(() => { const b = window.__tesseract.serieNuova(6).b, t = b.map(p => p.tipo); return t.filter(x => x === 'sab').length === 3 && t.filter(x => x === 'mar').length === 3; });
  ok(alt, 'righe nuove: tipi alternati');
  // Quattro gruppi unici aggiunti dal più lontano al più vicino: l'ordine di data resta.
  const dd = []; for (let k = 0; k < 4; k++) dd.push(await prox('sab', dd[k - 1]));
  for (let k = 3; k >= 0; k--) { await T(d => window.__tesseract.serieCalClick(d), dd[k]); await page.waitForTimeout(40); }
  s = await serie();
  ok(JSON.stringify(s.date) === JSON.stringify(dd) && s.tipi.every(t => t === 'sab'), 'aggiunti in ordine inverso, elenco in ordine di data');
  await page.selectOption('#sx-righe [data-sxt="1"]', 'mar'); s = await serie();
  ok(s.tipi[1] === 'mar', 'tipo modificabile per riga');
  // v0.88: luogo per riga: gruppo unico senza luogo, distribuzione «Nelle case»; cambio del tipo; luogo scelto a mano resta.
  const luoghi = () => T(() => window.__tesseract.S.serie.b.map(p => p.luogo));
  let lg = await luoghi();
  ok(lg[0] === '' && lg[1] === 'Nelle case' && await T(() => document.querySelector('#sx-righe [data-sxl="0"]').value === '' && document.querySelector('#sx-righe [data-sxl="0"] option').textContent === 'Nessun luogo'), 'righe: gruppo unico «Nessun luogo», distribuzione «Nelle case» ' + JSON.stringify(lg));
  await page.selectOption('#sx-righe [data-sxl="1"]', ''); lg = await luoghi();
  ok(lg[1] === '', 'il luogo della distribuzione si può togliere');
  await page.selectOption('#sx-righe [data-sxl="1"]', 'Nelle case');
  const l1 = await T(() => [...document.querySelectorAll('#sx-righe [data-sxl="0"] option')].map(o => o.value).find(v => v && v !== 'Nelle case' && v !== '__alt'));
  await page.selectOption('#sx-righe [data-sxl="0"]', l1);
  await page.selectOption('#sx-righe [data-sxl="0"]', '__alt');
  await page.waitForSelector('#sl-t'); await page.fill('#sl-t', 'Casa  Rossi '); await page.click('#sl-y'); await page.waitForTimeout(60);
  lg = await luoghi();
  ok(lg[0] === 'Casa Rossi' && await T(() => document.querySelector('#sx-righe [data-sxl="0"]').value === 'Casa Rossi'), '«Altro luogo…» scritto a mano');
  await page.selectOption('#sx-righe [data-sxt="0"]', 'mar'); lg = await luoghi();
  ok(lg[0] === 'Casa Rossi', 'cambio del tipo: il luogo scelto a mano resta');
  await page.selectOption('#sx-righe [data-sxt="0"]', 'sab');
  await page.selectOption('#sx-righe [data-sxl="0"]', '');
  await page.selectOption('#sx-righe [data-sxt="1"]', 'sab');
  ok((await luoghi())[1] === '', 'cambio del tipo: il luogo predefinito segue il tipo');
  ok(await T(() => window.__tesseract.datiFile().serie.b.every(p => typeof p.luogo === 'string')), 'luogo nel file dati');

  // ---- Avvio: esecuzione nella stessa scheda, primo sorteggio estratto subito, marcatura provvisoria invisibile ----
  const aperti = await T(preparaCiclo, 6), c0 = await ciclo();
  await page.click('#sx-avvia'); await sceltaHost('si', 400);
  await page.waitForFunction(() => window.__tesseract.S.serie.b[0].board);
  ok(JSON.stringify((await serie()).date) === JSON.stringify(dd), 'avvio: righe in ordine di data, serie avviata');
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
  ok(await T(() => document.querySelector('#sx-righe [data-sxt="0"]').disabled && !document.querySelector('#sx-righe [data-sxx="0"]')), 'programmazione: tipo dei sorteggi bloccati non modificabile, niente «Togli»');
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
  const dPrima = await T(d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - 1); return x.toISOString().slice(0, 10); }, prima);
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
  // v0.88: luogo di ogni sorteggio nella finestra: distribuzione «Nelle case», gruppo unico senza luogo, promemoria.
  const lu = await T(() => ({ righe: [...document.querySelectorAll('.sxpl [data-spl]')].map(s => s.value), tipi: window.__tesseract.S.serie.b.map(p => p.tipo), mem: !document.querySelector('#sp-mem').hidden }));
  ok(lu.righe.length === 4 && lu.righe.every((v, k) => (lu.tipi[k] === 'mar' ? v === 'Nelle case' : v === '')) && lu.mem, 'pubblicazione: luogo per sorteggio, predefiniti e promemoria ' + JSON.stringify(lu));
  await T(() => { const s = document.querySelector('.sxpl [data-spl]'); s.value = '__alt'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  ok(await T(() => !document.querySelector('.sxpl [data-spa="0"]').hidden), '«Altro luogo…» apre il campo nella riga');
  await page.fill('.sxpl [data-spa="0"]', 'Casa di prova'); await page.press('.sxpl [data-spa="0"]', 'Enter');
  await T(() => { const ss = [...document.querySelectorAll('.sxpl [data-spl]')]; const t = window.__tesseract.S.serie.b.map(p => p.tipo); ss.forEach((s, k) => { if (k && t[k] === 'mar' && k === t.lastIndexOf('mar')) { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); } }); });
  const atteseL = await T(() => window.__tesseract.S.serie.b.map(p => p.luogo));
  ok(atteseL[0] === 'Casa di prova' && atteseL.includes(''), 'luoghi cambiati nella finestra: scritto a mano e tolto ' + JSON.stringify(atteseL));
  // v0.91: modello per riga: il primo gruppo unico pubblicato come Parola; predefinito «Modello del tipo»
  const sm0 = await T(() => { const ss = [...document.querySelectorAll('.sxpl [data-spm]')]; const v0 = ss.map(x => x.value);
    const t = window.__tesseract.S.serie.b.map(p => p.tipo), j = t.indexOf('sab'); ss[j].value = 'm-par-case'; ss[j].dispatchEvent(new Event('change', { bubbles: true }));
    return { v0, j, mod: window.__tesseract.S.serie.b[j].mod, file: window.__tesseract.datiFile().serie.b[j].mod }; });
  ok(sm0.v0.length === 4 && sm0.v0.every(v => v === '') && sm0.mod === 'm-par-case' && sm0.file === 'm-par-case', 'v0.91: modello per riga, predefinito del tipo, salvato nella serie ' + JSON.stringify(sm0));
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
  const pm = await T(j => { const S = window.__tesseract.S, e = S.eventi.find(x => x.id === S.serie.b[j].board.eventoId), o = S.eventi.find(x => x.id === S.serie.b[(j + 1) % 4].board.eventoId);
    return { t: e.tipo, ti: e.titolo, u: !!e.unita, mod: e.mod, ot: o.mod }; }, sm0.j);
  ok(pm.t === 'martedi' && pm.ti === 'Parola (nelle case)' && pm.u && pm.mod === 'm-par-case' && pm.ot !== 'm-par-case', 'v0.91: evento della riga con il suo modello e il suo tipo, gli altri invariati ' + JSON.stringify(pm));
  const lp = await T(() => { const S = window.__tesseract.S; return S.serie.b.map(p => [p.tipo, (S.eventi.find(e => e.id === p.board.eventoId) || {}).luogo]); });
  ok(JSON.stringify(lp.map(x => x[1] || '')) === JSON.stringify(atteseL), 'ogni evento con il luogo del suo sorteggio, anche vuoto ' + JSON.stringify(lp));
  ok(pub.st.every((x, k) => x === (pub.tipi[k] === 'sab' ? 'si' : 'no')), 'storico: quattro voci, marcati i gruppi unici e non la distribuzione ' + JSON.stringify(pub));
  ok(JSON.stringify(await ciclo()) === JSON.stringify(atteso), 'marcature reali scritte alla pubblicazione, in ordine di data, uguali alla marcatura provvisoria');
  ok(await T(() => window.__tesseract.datiFile().serie === null), 'serie pubblicata: tolta dal file dati');
  await page.click('#b-ser [data-sxa="prog"]');
  ok(await T(() => [...document.querySelectorAll('#sx-righe .sxs')].every(e => /pubblicato/.test(e.textContent)) && document.querySelectorAll('#b-ser .scd.cev').length >= 4), 'righe: stato «pubblicato»; nel calendario i giorni con eventi');
  await page.click('#sx-reset');
  ok(await T(() => /Ricominciare la serie/.test(document.querySelector('#host').textContent)), '«Ricomincia» con sorteggi estratti: conferma');
  await sceltaHost('no');
  ok((await serie()).board.every(Boolean), 'annullato: la serie resta');

  // ---- v0.91: «Programma settimane…» ----
  await T(() => { const t = window.__tesseract; window.__se0 = t.S.serie; t.S.serie = t.serieNuova(0); t.serieRendi(); });
  const sw = await T(() => { const t = window.__tesseract, S = t.S, dm = S.impost.inc.mar.dow, ds = S.impost.inc.sab.dow;
    const lm = S.eventi.filter(e => e.tipo === 'martedi').map(e => e.inizio.slice(0, 10)).sort().pop() || '';
    const ymd = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'), add = (k, n) => { const x = new Date(k + 'T12:00:00'); x.setDate(x.getDate() + n); return ymd(x); };
    const d = t.serSettData(), oggi = ymd(new Date()); window.__p0 = JSON.stringify(S.pause);
    // un giorno dell'Eucaristia della seconda settimana segnato senza incontro: va saltato
    let ks = d; for (let i = 0; i < 14; i++) { const k = add(d, i); if (k && new Date(k + 'T12:00:00').getDay() === ds && i >= 7) { ks = k; break; } }
    t.pausaSalva({ t: 'sab', da: ks, a: ks, m: 'Prova' });
    return { d, ok: new Date(d + 'T12:00:00').getDay() === dm && d >= oggi && d > lm, ks, ds, dm }; });
  ok(sw.ok, 'v0.91: data proposta, il primo giorno della Parola dopo l\'ultima Parola in calendario ' + JSON.stringify(sw));
  await page.click('#sx-sett');
  await page.waitForSelector('#sw-y');
  ok(await T(d => document.querySelector('#sw-d').value === d && document.querySelector('#sw-n').value === '4', sw.d), 'finestra: data proposta e 4 settimane');
  await page.fill('#sw-n', '3');
  const anteprima = await T(() => document.querySelector('#sw-p').textContent);
  await page.click('#sw-y');
  await page.waitForFunction(() => !document.querySelector('#sw-y'));
  await page.waitForSelector('#host .sw-salt', { timeout: 3000 }).catch(() => null);
  const swr = await T(ks => { const t = window.__tesseract, S = t.S, b = S.serie.b;
    return { n: b.length, tipi: b.map(p => p.tipo + '@' + new Date(p.data + 'T12:00:00').getDay()), ord: b.every((p, i) => !i || b[i - 1].data < p.data),
      luoghi: b.map(p => p.tipo + ':' + p.luogo), salt: !!document.querySelector('#host .sw-salt') && document.querySelector('#host .sw-salt').textContent.includes(ks.slice(8, 10) + '/' + ks.slice(5, 7)), noKs: !b.some(p => p.data === ks) }; }, sw.ks);
  ok(swr.n >= 4 && swr.n <= 6 && swr.ord && swr.tipi.every(x => x === 'sab@' + sw.ds || x === 'mar@' + sw.dm), 'v0.91: sorteggi di 3 settimane nei giorni d\'incontro, in ordine ' + JSON.stringify(swr) + ' ' + anteprima);
  ok(swr.noKs && swr.salt, 'v0.91: giorno senza incontro saltato ed elencato');
  ok(swr.luoghi.every(x => x.startsWith('sab:') ? x === 'sab:' : x === 'mar:Nelle case'), 'v0.91: luogo predefinito del tipo ' + JSON.stringify(swr.luoghi));
  await T(() => { const h = document.querySelector('#host [data-x]'); if (h) h.click(); });
  await page.waitForFunction(() => !document.querySelector('#host .sw-salt'));
  const lim = await T(() => { const t = window.__tesseract, S = t.S; const n0 = S.serie.b.length, r = t.serSettCalc(t.serSettData(), 10, true, true); return { n0, add: r.add.length, lim: r.salt.some(x => /limite/.test(x.m)) }; });
  ok(lim.n0 + lim.add <= 20 && lim.lim, 'v0.91: al massimo 20 sorteggi nella serie ' + JSON.stringify(lim));
  await T(() => { const t = window.__tesseract; t.S.pause = JSON.parse(window.__p0); t.S.serie = window.__se0; t.serieRendi(); });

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
  // Una finestra rimasta aperta (lenta in CI) coprirebbe «Sorteggia»: si attende che si chiuda e, se resta, se ne stampa il testo.
  await page.waitForFunction(() => !document.querySelector('#host #scr'), null, { timeout: 4000 }).catch(async () => {
    console.log('  finestra aperta prima di «Sorteggia»: ' + (await T(() => document.querySelector('#host').innerText.replace(/\s+/g, ' ').slice(0, 300))));
    const b = await page.$('#host [data-r="si"]'); if (b) await b.click(); else await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  });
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
  await modoCiclo(tp);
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
