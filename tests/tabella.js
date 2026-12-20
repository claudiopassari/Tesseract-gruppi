// Elenco come tabella a celle (v0.60 e v0.61): cella attiva, frecce, modifica da tastiera, Esc, Annulla,
// celle sì/no ed elenchi, F2, vista Figli, modifiche di un altro utente durante la modifica.
// Solo dati dimostrativi. Uso: node tests/tabella.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1400, height: 900 });
  const ev = (f, a) => page.evaluate(f, a);
  const tasto = async (...k) => { for (const x of k) await page.keyboard.press(x); };
  const cur = () => ev(() => { const t = window.__tesseract.TB; return t.cur ? { ...t.cur } : null; });
  const inModifica = () => ev(() => !!window.__tesseract.TB.ed && document.activeElement === window.__tesseract.TB.ed.el);
  await ev(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('fratelli');
    const b = document.querySelector('#f-mod [data-v="mod"]'); if (!b.classList.contains('on')) b.click();
    const p = document.querySelector('#f-prs [data-v="estesa"]'); if (p) p.click();
    document.querySelector('#f-vis [data-v="fam"]').click(); });
  // Colonne note per i test: Cognome, Nome, Sesso, Telefono, Nascita, Casa, Frequenza.
  await ev(() => { const v = window.__tesseract.vista; v.vis = ['cognome', 'nome', 'sesso', 'tel', 'nasc', 'livello', 'casa', 'eta']; v.ord = v.vis.concat(v.ord.filter(k => !v.vis.includes(k))); document.querySelector('#f-vis [data-v="fam"]').click(); });

  // Struttura e accessibilità.
  const st = await ev(() => { const t = document.querySelector('#f-tab table'); return { cls: t.className, role: t.getAttribute('role'), tab: t.tabIndex, rows: [...t.querySelectorAll('tbody tr[data-r]')].every(r => r.getAttribute('role') === 'row'), cells: [...t.querySelectorAll('tbody td[data-c]')].every(td => td.getAttribute('role') === 'gridcell' && td.id && td.dataset.tip), inputs: t.querySelectorAll('tbody input,tbody select').length }; });
  ok(st.cls.includes('gr') && st.role === 'grid' && st.tab === 0 && st.rows && st.cells, 'tabella con role grid, righe e celle con ruolo, id e descrizione: ' + JSON.stringify(st));
  ok(st.inputs === 0, 'nessun campo aperto nella tabella senza modifica');

  // Una coppia e un singolo.
  const ids = await ev(() => { const t = window.__tesseract, fs = t.famiglie(); const cp = fs.find(f => f.ps.length === 2 && f.ps.every(p => p.nome && p.tel)), sg = fs.find(f => f.ps.length === 1 && f.ps[0].livello >= 1); return { cp: cp.key, cpIds: cp.ps.map(p => p.id), sg: sg.key, sgId: sg.ps[0].id }; });
  // v0.99.4: il clic apre subito la modifica; attiva() rende attiva una cella di testo senza modificarla (clic ed Esc).
  const attiva = async q => { await page.click(q); await tasto('Escape'); };
  const cella = (r, k, s) => `#f-tab tr[data-r="${r}"] td[data-c="${k}"]` + (s != null ? ` .sc[data-s="${s}"]` : '');

  // Clic: cella attiva, riga selezionata e modifica aperta (v0.99.4); Esc la chiude senza cambiare i dati.
  const d0 = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await page.click(cella(ids.cp, 'cognome'));
  let x = await cur();
  ok(x && x.r === ids.cp && x.k === 'cognome', 'clic: cella attiva ' + JSON.stringify(x));
  ok(await ev(([r]) => { const tr = document.querySelector(`#f-tab tr[data-r="${r}"]`); return tr.classList.contains('sel') && tr.getAttribute('aria-selected') === 'true' && document.querySelector('#f-tab td.ca') === tr.querySelector('td[data-c="cognome"]'); }, [ids.cp]), 'clic: riga selezionata e cella evidenziata');
  ok(await ev(ids => ids.includes(window.__tesseract.S.selId), ids.cpIds), 'la scheda segue la riga attiva');
  ok(await inModifica(), 'v0.99.4: il primo clic apre subito la modifica');
  await tasto('Escape');
  ok(!(await inModifica()) && await ev(d0 => JSON.stringify(window.__tesseract.S.persone) === d0, d0), 'Esc chiude la modifica senza cambiare i dati');
  ok(await ev(() => { const t = document.querySelector('#f-tab table'); const a = t.getAttribute('aria-activedescendant'); return document.activeElement === t && a && document.getElementById(a).classList.contains('ca') && /^Cognome: /.test(document.getElementById(a).getAttribute('aria-label')); }), 'aria-activedescendant sulla cella attiva, con etichetta');

  // Frecce: le sottocelle della coppia sono celle distinte; ← e → non cambiano la scheda.
  const sel0 = await ev(() => window.__tesseract.S.selId);
  await tasto('ArrowRight'); x = await cur();
  ok(x.k === 'nome' && x.s === 0, '→: nome del primo coniuge');
  await tasto('ArrowRight'); x = await cur();
  ok(x.k === 'nome' && x.s === 1, '→: nome del secondo coniuge (sottocella)');
  ok(await ev(() => !!document.querySelector('#f-tab td.ca.cs .sc.cas[data-s="1"]')), 'sottocella evidenziata');
  await tasto('ArrowRight'); x = await cur();
  ok(x.k === 'sesso' && x.s === 0, '→: sesso del primo coniuge');
  await tasto('ArrowLeft', 'ArrowLeft'); x = await cur();
  ok(x.k === 'nome' && x.s === 0, '←: torna indietro');
  ok(await ev(() => window.__tesseract.S.selId) === sel0, '← e → non cambiano la scheda');

  // Invio apre la modifica; Esc annulla e ripristina; nessuna modifica senza conferma.
  const nome0 = await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[0]);
  await tasto('Enter');
  ok(await inModifica(), 'Invio apre la modifica');
  ok(await ev(() => window.__tesseract.TB.ed.el.value) === nome0, 'il campo contiene il valore attuale');
  await page.keyboard.type('ZZZ');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[0]) === nome0, 'nessuna modifica dei dati prima della conferma');
  await tasto('Escape');
  ok(!(await inModifica()) && await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[0]) === nome0, 'Esc annulla la modifica');
  ok(await ev(([r]) => document.querySelector(`#f-tab tr[data-r="${r}"] td[data-c="nome"] .sc[data-s="0"]`).textContent, [ids.cp]) === nome0, 'Esc ripristina il valore nella cella');
  ok(await ev(() => document.activeElement === document.querySelector('#f-tab table')), 'dopo Esc il fuoco torna alla tabella');
  ok(await ev(() => JSON.stringify(window.__tesseract.S.persone)) === d0, 'nessun dato cambiato finora');
  ok(await ev(() => !document.getElementById('host').firstElementChild), 'Esc nella modifica non chiude altro');

  // Scrittura diretta: il primo carattere sostituisce; Invio conferma e passa alla riga sotto.
  await page.keyboard.press('M'); await page.keyboard.type('arcello');
  ok(await ev(() => window.__tesseract.TB.ed && window.__tesseract.TB.ed.el.value) === 'Marcello', 'il primo carattere sostituisce il contenuto');
  const rr = await ev(() => [...document.querySelectorAll('#f-tab tbody tr[data-r]')].map(r => r.dataset.r));
  await tasto('Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[0]) === 'Marcello', 'Invio conferma');
  x = await cur();
  const riga1 = await ev(() => [...document.querySelectorAll('#f-tab tbody tr[data-r]')].map(r => r.dataset.r));
  ok(x.r === riga1[riga1.indexOf(ids.cp) + 1] && x.k === 'nome', 'Invio passa alla riga sotto: ' + JSON.stringify(x));
  ok(!(await inModifica()), 'dopo Invio la cella sotto è attiva, non in modifica');
  // Annulla: una voce per conferma.
  await tasto('Control+z');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[0]) === nome0, 'Ctrl+Z annulla la conferma');
  ok(await ev(() => document.activeElement === document.querySelector('#f-tab table')) && !!(await cur()), 'dopo Annulla la cella attiva resta');
  await tasto('Control+y');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[0]) === 'Marcello', 'Ctrl+Y ripete');
  await tasto('Control+z');

  // Maiusc+Invio conferma e resta; F2 apre la modifica e non cambia pagina.
  await ev(([r, cp]) => window.__tesseract.tbAttiva({ r, k: 'tel', s: 1 }), [ids.cp]);
  await tasto('F2');
  ok(await inModifica() && await ev(() => window.__tesseract.S.tab) === 'fratelli', 'F2 nella tabella apre la modifica della cella');
  await ev(() => { window.__tesseract.TB.ed.el.value = '333 1234567'; });
  await tasto('Shift+Enter');
  x = await cur();
  ok(await ev(id => window.__tesseract.S.byId.get(id).tel, ids.cpIds[1]) === '333 1234567' && x.r === ids.cp && x.k === 'tel' && x.s === 1, 'Maiusc+Invio conferma il telefono del secondo coniuge e resta');
  // v0.99.4: primo clic su una cella: modifica; il clic su un'altra cella conferma la modifica in corso e apre quella.
  await page.click(cella(ids.sg, 'tel'));
  ok(await inModifica() && (await cur()).k === 'tel', 'primo clic: modifica della cella');
  await ev(() => { window.__tesseract.TB.ed.el.value = '347 0000000'; });
  await page.click(cella(ids.sg, 'cognome'));
  ok(await ev(id => window.__tesseract.S.byId.get(id).tel, ids.sgId) === '347 0000000' && (await cur()).k === 'cognome' && await ev(() => window.__tesseract.TB.ed.k === 'cognome'), 'clic su un\'altra cella: conferma e apre la modifica di quella');
  ok(await ev(() => { const e = window.__tesseract.TB.ed.el; return e.selectionStart === e.value.length && e.selectionEnd === e.value.length; }), 'cursore alla fine del testo');
  await tasto('Escape');
  const cs0 = await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId);
  await page.click(cella(ids.sg, 'casa'));
  ok(await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId) === !cs0, 'primo clic su una cella sì/no: cambia');
  await tasto('Control+z');
  ok(await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId) === cs0, 'Annulla ripristina il sì/no');
  await page.dblclick(cella(ids.sg, 'casa'));
  ok(await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId) === !cs0, 'doppio clic su una cella sì/no: cambia una volta sola');
  await tasto('Control+z');
  await page.click(cella(ids.sg, 'sesso'));
  ok(await ev(() => !!document.querySelector('.tbpop, [role="listbox"]')), 'primo clic su una cella a elenco: si apre l\'elenco dei valori');
  await tasto('Escape');
  // Doppio clic apre la modifica.
  await page.dblclick(cella(ids.sg, 'cognome'));
  ok(await inModifica() && (await cur()).r === ids.sg, 'doppio clic apre la modifica');
  // Tab conferma e passa alla cella successiva; a fine riga passa alla riga sotto.
  await ev(() => { window.__tesseract.TB.ed.el.value = window.__tesseract.TB.ed.el.value; });
  await tasto('Tab'); x = await cur();
  ok(x.r === ids.sg && x.k === 'nome' && await inModifica(), 'Tab passa alla cella successiva e la apre in modifica');
  await tasto('Shift+Tab'); x = await cur();
  ok(x.r === ids.sg && x.k === 'cognome', 'Maiusc+Tab torna alla precedente');
  await tasto('Escape');
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'casa', s: 0 }), [ids.sg]);
  await tasto('Tab'); x = await cur();
  const rr2 = await ev(() => [...document.querySelectorAll('#f-tab tbody tr[data-r]')].map(r => r.dataset.r));
  ok(x.r === rr2[rr2.indexOf(ids.sg) + 1] && x.k === 'cognome', 'Tab a fine riga passa alla prima cella modificabile della riga sotto: ' + JSON.stringify(x));
  await tasto('Shift+Tab'); x = await cur();
  ok(x.r === ids.sg && x.k === 'casa', 'Maiusc+Tab a inizio riga torna all\'ultima della riga sopra (Età non è modificabile)');

  // Celle sì/no: Spazio, Invio, s e n; ogni cambio è una voce di Annulla.
  const casa = () => ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId);
  const c0 = await casa();
  await tasto('Space'); ok(await casa() === !c0, 'Spazio cambia la cella sì/no');
  await tasto('Enter'); ok(await casa() === c0, 'Invio cambia la cella sì/no');
  await tasto('n'); ok(await casa() === false, 'n imposta no');
  await tasto('s'); ok(await casa() === true, 's imposta sì');
  ok(!(await inModifica()), 'una lettera su una cella sì/no non apre la modifica del testo');
  await tasto('Control+z'); ok(await casa() === false, 'Annulla sulla cella sì/no');

  // Celle con elenco: Frequenza e Sesso.
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'livello', s: 0 }), [ids.sg]);
  const liv0 = await ev(id => window.__tesseract.S.byId.get(id).livello, ids.sgId);
  await tasto('Enter');
  ok(await ev(() => !!document.querySelector('#pop.tbpop .tbo') && document.activeElement.classList.contains('tbo')), 'Invio apre l\'elenco della Frequenza');
  await tasto('Escape');
  ok(await ev(() => !document.querySelector('#pop')) && await ev(() => document.activeElement === document.querySelector('#f-tab table')), 'Esc chiude l\'elenco e torna alla tabella');
  await tasto('Enter', 'Home', 'Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).livello, ids.sgId) === 4 || liv0 === 4, 'scelta dall\'elenco con Home e Invio (Assiduo)');
  await page.keyboard.press('o');
  ok(await ev(() => document.activeElement.textContent) === 'Occasionale', 'una lettera apre l\'elenco sul valore che inizia così');
  await tasto('Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).livello, ids.sgId) === 1, 'Frequenza impostata a Occasionale');
  await tasto('Control+z');
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'sesso', s: 1 }), [ids.cp]);
  await tasto('Space');
  const opz = await ev(() => [...document.querySelectorAll('#pop .tbo')].map(b => b.textContent));
  ok(opz.join() === 'Uomo,Donna', 'sesso di un coniuge: solo Uomo e Donna');
  await tasto('Escape');

  // Celle calcolate: non si modificano.
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'eta', s: 0 }), [ids.sg]);
  const dE = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await tasto('Enter'); await page.keyboard.press('5');
  ok(!(await inModifica()) && await ev(() => JSON.stringify(window.__tesseract.S.persone)) === dE, 'Età: nessuna modifica');

  // Nome obbligatorio e date: la stessa normalizzazione della scheda.
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'nasc', s: 0 }), [ids.sg]);
  await page.keyboard.type('5 marzo 1975'); await tasto('Shift+Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nasc, ids.sgId) === '05/03/1975', 'data scritta a mano normalizzata: 05/03/1975');
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'nome', s: 0 }), [ids.sg]);
  const nSg = await ev(id => window.__tesseract.S.byId.get(id).nome, ids.sgId);
  await tasto('F2'); await ev(() => { window.__tesseract.TB.ed.el.value = '  '; }); await tasto('Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.sgId) === nSg, 'nome vuoto: valore precedente ripristinato');

  // F2 fuori dalla tabella resta la scorciatoia della pagina Elenco.
  await ev(() => window.__tesseract.mostra('mappa'));
  await ev(() => document.activeElement && document.activeElement.blur());
  await tasto('F2');
  ok(await ev(() => window.__tesseract.S.tab) === 'fratelli', 'F2 fuori dalla tabella apre l\'Elenco');

  // Modifiche di un altro utente durante la modifica: la modifica in corso resta, la cella attiva pure.
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'tel', s: 0 }), [ids.cp]);
  await tasto('F2'); await ev(() => { const e = window.__tesseract.TB.ed.el; e.value = '02 555'; e.setSelectionRange(2, 2); });
  await ev(ids => { const t = window.__tesseract; t.S.byId.get(ids[0]).tel = '999 remoto'; t.S.byId.get(ids[1]).nome = 'Remota'; t.renderSicuro(); }, ids.cpIds);
  const rem = await ev(() => { const t = window.__tesseract, e = t.TB.ed; return { ed: !!e, val: e && e.el.value, fuoco: e && document.activeElement === e.el, conn: e && e.el.isConnected, pos: e && e.el.selectionStart }; });
  ok(rem.ed && rem.val === '02 555' && rem.fuoco && rem.conn && rem.pos === 2, 'ridisegno remoto: la modifica in corso non si perde: ' + JSON.stringify(rem));
  x = await cur();
  ok(x.r === ids.cp && x.k === 'tel' && x.s === 0, 'ridisegno remoto: la cella attiva resta');
  ok(await ev(([r]) => document.querySelector(`#f-tab tr[data-r="${r}"] td[data-c="nome"] .sc[data-s="1"]`).textContent, [ids.cp]) === 'Remota', 'le altre celle mostrano i valori remoti');
  await tasto('Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).tel, ids.cpIds[0]) === '02 555', 'alla conferma prevale il valore scritto');
  await ev(([r]) => window.__tesseract.tbAttiva({ r, k: 'tel', s: 0 }), [ids.cp]);
  await tasto('F2'); await page.keyboard.type('1');
  await ev(ids => { const t = window.__tesseract; t.S.byId.get(ids[0]).tel = '888 remoto'; t.renderSicuro(); }, ids.cpIds);
  await tasto('Escape');
  ok(await ev(([r]) => document.querySelector(`#f-tab tr[data-r="${r}"] td[data-c="tel"] .sc[data-s="0"]`).textContent, [ids.cp]) === '888 remoto', 'con Esc resta il valore remoto');

  // Dettaglio: sola lettura, solo cella attiva e frecce.
  await ev(() => document.querySelector('#f-mod [data-v="det"]').click());
  await page.click(cella(ids.sg, 'cognome'));
  const dD = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await tasto('ArrowRight'); x = await cur();
  ok(x.k === 'nome', 'Dettaglio: le frecce spostano la cella attiva');
  await tasto('F2'); await page.keyboard.press('Q'); await tasto('Space');
  ok(!(await inModifica()) && await ev(() => JSON.stringify(window.__tesseract.S.persone)) === dD, 'Dettaglio: nessuna modifica');
  await ev(() => document.querySelector('#f-mod [data-v="mod"]').click());

  // Vista Figli: cella attiva e frecce, senza modifica.
  await ev(() => document.querySelector('#f-vis [data-v="fig"]').click());
  const fg = await ev(() => { const t = document.querySelector('#f-tab table'); return { gr: t.classList.contains('gr') && t.getAttribute('role') === 'grid', ro: t.getAttribute('aria-readonly'), n: t.querySelectorAll('tbody tr[data-r]').length }; });
  ok(fg.gr && fg.ro === 'true' && fg.n > 0, 'vista Figli: griglia in sola lettura');
  await page.click('#f-tab tbody tr[data-r] td[data-c="fnome"]');
  const dF = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await tasto('ArrowDown', 'ArrowRight'); x = await cur();
  ok(x && x.k === 'cognome', 'vista Figli: frecce (Nome, poi Cognome)');
  await tasto('F2'); await page.keyboard.press('a');
  ok(!(await inModifica()) && await ev(() => JSON.stringify(window.__tesseract.S.persone)) === dF, 'vista Figli: nessuna modifica');
  await ev(() => document.querySelector('#f-vis [data-v="fam"]').click());

  // Vista Membri: una riga per persona, celle modificabili.
  await ev(() => document.querySelector('#f-vis [data-v="per"]').click());
  const rp = `p${ids.cpIds[1]}`;
  await page.click(cella(rp, 'nome'));
  await ev(() => { window.__tesseract.TB.ed.el.value = 'Lucia'; }); await tasto('Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[1]) === 'Lucia', 'vista Fratelli: modifica del nome della persona');
  await ev(() => document.querySelector('#f-vis [data-v="fam"]').click());

  // Guida dei tasti nel menu «Altri comandi».
  await ev(() => document.getElementById('f-tasti').click());
  const g = await ev(() => { const m = document.querySelector('#host .modal'); return m ? m.querySelector('h2').textContent + '|' + m.textContent : ''; });
  ok(/^Tasti dell'elenco\|/.test(g) && /F2/.test(g) && /Maiusc\+Invio/.test(g) && /Esc/.test(g), 'guida «Tasti dell\'elenco»');
  await ev(() => document.getElementById('tbk-ok').click());
  ok(await ev(() => !!document.getElementById('f-tasti').getAttribute('data-tip')), 'la voce della guida ha la descrizione');


  // ======== v0.61: selezione di righe, Canc, copia e incolla, riga «Aggiungi» ========
  await ev(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('fratelli'); t.filt.q = ''; document.getElementById('f-q').value = '';
    const v = t.vista; v.vis = ['cognome', 'nome', 'sesso', 'tel', 'nasc', 'livello', 'casa', 'eta']; v.ord = v.vis.concat(v.ord.filter(k => !v.vis.includes(k))); v.sort = { k: 'cognome', d: 1 };
    document.querySelector('#f-vis [data-v="fam"]').click(); });
  const righe = () => ev(() => [...document.querySelectorAll('#f-tab tbody tr[data-r]')].map(r => r.dataset.r));
  const sel = () => ev(() => [...window.__tesseract.TB.sel]);
  const rs = () => ev(() => window.__tesseract.TB.rs);
  let R = await righe();
  ok(await ev(() => { const t = document.querySelector('#f-tab table'); const rn = [...t.querySelectorAll('tbody tr[data-r] td.rn')]; return t.querySelector('thead th.rn') && rn.length && rn.every((td, i) => td.textContent === String(i + 1) && td.getAttribute('role') === 'rowheader' && td.dataset.tip); }), 'colonna «#» con il numero di riga e la descrizione');
  const rn = r => `#f-tab tr[data-r="${r}"] td.rn`;
  await page.click(rn(R[1]));
  ok((await sel()).join() === R[1] && await rs(), 'clic sul numero: riga selezionata come riga');
  ok(await ev(r => { const tr = document.querySelector(`#f-tab tr[data-r="${r}"]`); return tr.classList.contains('rsel') && tr.getAttribute('aria-selected') === 'true'; }, R[1]), 'riga selezionata evidenziata, aria-selected');
  await page.click(rn(R[3]), { modifiers: ['Control'] });
  ok((await sel()).sort().join() === [R[1], R[3]].sort().join(), 'Ctrl+clic aggiunge una riga');
  await page.click(rn(R[1]), { modifiers: ['Control'] });
  ok((await sel()).join() === R[3], 'Ctrl+clic toglie una riga');
  await page.click(rn(R[5]), { modifiers: ['Shift'] });
  ok((await sel()).sort().join() === R.slice(1, 6).sort().join(), 'Maiusc+clic seleziona l\'intervallo dall\'ultima riga cliccata (ancora, come in VALICO)');
  await tasto('Shift+ArrowDown');
  ok((await sel()).sort().join() === R.slice(1, 7).sort().join(), 'Maiusc+freccia estende l\'intervallo');
  await tasto('Escape');
  ok((await sel()).length === 0 && !(await rs()), 'Esc deseleziona');
  await tasto('Control+a');
  ok((await sel()).length === R.length && await rs(), 'Ctrl+A seleziona tutte le righe visibili');
  await tasto('Escape');
  // Ctrl+clic su una cella: selezione di righe per le celle (non come righe).
  await page.click(cella(R[0], 'tel')); await page.click(cella(R[2], 'tel'), { modifiers: ['Control'] });
  ok((await sel()).sort().join() === [R[0], R[2]].sort().join() && !(await rs()), 'Ctrl+clic su una cella: righe selezionate per le celle');
  await page.click(cella(R[2], 'cognome'));
  ok((await sel()).length === 0, 'un clic semplice toglie la selezione');
  // Alt+trascina: area.
  const bb = async r => page.locator(cella(r, 'nasc')).boundingBox();
  const a1 = await bb(R[1]), a2 = await bb(R[3]);
  await page.keyboard.down('Alt'); await page.mouse.move(a1.x + 5, a1.y + 5); await page.mouse.down(); await page.mouse.move(a2.x + 5, a2.y + 8, { steps: 5 }); await page.mouse.up(); await page.keyboard.up('Alt');
  ok((await sel()).sort().join() === [R[1], R[2], R[3]].sort().join() && await rs(), 'Alt+trascina seleziona le righe dell\'area: ' + (await sel()).join());
  // La selezione resta al riordino; le righe nascoste dai filtri escono.
  await ev(() => document.querySelector('#f-tab th[data-k="cognome"] .ht').click());
  ok((await sel()).length === 3, 'riordino: la selezione resta');
  const cg = await ev(r => window.__tesseract.S.byId.get(+document.querySelector(`#f-tab tr[data-r="${r}"]`).dataset.id).cognome, R[2]);
  await page.fill('#f-q', cg);
  ok((await sel()).join() === R[2], 'filtro: le righe nascoste escono dalla selezione');
  await page.fill('#f-q', '');
  await ev(() => document.querySelector('#f-tab th[data-k="cognome"] .ht').click());
  R = await righe();

  // Canc con righe selezionate: conferma che le elenca; Annulla nella finestra; conferma; una voce di Annulla.
  const fam = await ev(() => { const t = window.__tesseract; const cp = t.famiglie().find(f => f.ps.length === 2), sg = t.famiglie().filter(f => f.ps.length === 1)[1]; return { cp: cp.key, sg: sg.key, ids: cp.ps.concat(sg.ps).map(p => p.id) }; });
  const n0 = await ev(() => window.__tesseract.S.persone.length);
  await page.click(rn(fam.cp)); await page.click(rn(fam.sg), { modifiers: ['Control'] });
  await tasto('Delete');
  const conf = await ev(() => { const m = document.querySelector('#host .modal'); return m ? m.querySelector('h2').textContent + '|' + m.querySelector('p').textContent : ''; });
  const nomi3 = await ev(ids => ids.map(id => { const p = window.__tesseract.S.byId.get(id); return p.nome + ' ' + p.cognome; }), fam.ids);
  ok(/^Elimina 3 fratelli\|/.test(conf) && nomi3.every(n => conf.includes(n)) && /entrambi i coniugi/.test(conf), 'Canc: una conferma che elenca i 3 fratelli e dice dei coniugi: ' + conf.slice(0, 160));
  await page.click('#cf-n');
  ok(await ev(() => window.__tesseract.S.persone.length) === n0, 'conferma annullata: nessuna eliminazione');
  await page.click(rn(fam.cp)); await page.click(rn(fam.sg), { modifiers: ['Control'] });
  await tasto('Delete'); await page.click('#cf-y');
  ok(await ev(() => window.__tesseract.S.persone.length) === n0 - 3, 'Canc confermato: 3 fratelli eliminati');
  ok((await sel()).length === 0 && !!(await cur()), 'dopo l\'eliminazione la selezione si azzera e resta una cella attiva');
  await tasto('Control+z');
  ok(await ev(ids => ids.every(id => window.__tesseract.S.byId.has(id)), fam.ids) && await ev(() => window.__tesseract.S.persone.length) === n0, 'una sola voce di Annulla ripristina tutte le persone');
  // Vista Membri: eliminare un coniuge scioglie la coppia (detto nella conferma).
  await ev(() => document.querySelector('#f-vis [data-v="per"]').click());
  const cid = await ev(k => window.__tesseract.famiglie().find(f => f.key === k).ps.map(p => p.id), fam.cp);
  await page.click(rn('p' + cid[0])); await tasto('Delete');
  const conf2 = await ev(() => document.querySelector('#host .modal p').textContent);
  ok(/^Eliminare .+ dall'elenco\?/.test(conf2) && /coppia viene sciolta/.test(conf2), 'vista Fratelli: conferma per una persona con la coppia sciolta');
  await page.click('#cf-n');
  await ev(() => document.querySelector('#f-vis [data-v="fam"]').click());
  // Canc su una cella: la svuota, non nome e cognome.
  const sgId = await ev(k => window.__tesseract.famiglie().find(f => f.key === k).ps[0].id, fam.sg);
  const tel0 = await ev(id => window.__tesseract.S.byId.get(id).tel, sgId);
  await attiva(cella(fam.sg, 'tel')); await tasto('Delete');
  ok(await ev(id => window.__tesseract.S.byId.get(id).tel, sgId) === '' && tel0 !== '', 'Canc su una cella la svuota');
  await tasto('Control+z');
  ok(await ev(id => window.__tesseract.S.byId.get(id).tel, sgId) === tel0, 'Annulla ripristina la cella svuotata');
  await attiva(cella(fam.sg, 'nome')); await tasto('Delete');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, sgId) !== '' && await ev(() => { const a = window.__tesseract.AVV.get('tabella'); return !!a && /Nome e cognome/.test(a.t); }), 'Canc sul nome: nessun cambio, avviso');
  await tasto('ArrowRight');
  ok(await ev(() => !window.__tesseract.AVV.has('tabella')), 'l\'avviso della tabella si toglie alla prossima azione');

  // Copia: colonna della cella attiva sulle righe selezionate; righe intere con la selezione dal numero.
  R = await righe();
  await page.click(cella(R[0], 'cognome')); await page.click(cella(R[2], 'cognome'), { modifiers: ['Shift'] });
  const cop = await ev(() => { const dt = new DataTransfer(); document.querySelector('#f-tab table').dispatchEvent(new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true })); return dt.getData('text/plain'); });
  const cg3 = await ev(rr => rr.map(r => window.__tesseract.famiglie().find(f => f.key === r).ps[0].cognome), R.slice(0, 3));
  ok(cop === cg3.join('\n'), 'Ctrl+C: una riga per riga selezionata: ' + JSON.stringify(cop));
  await page.click(rn(R[0]));
  const copR = await ev(() => { const dt = new DataTransfer(); document.querySelector('#f-tab table').dispatchEvent(new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true })); return dt.getData('text/plain'); });
  ok(copR.split('\t').length === 8 && copR.startsWith(cg3[0] + '\t'), 'Ctrl+C con la riga selezionata dal numero: tutte le colonne separate da tabulazione');
  // Incolla: un valore su tutte le righe selezionate, una sola voce di Annulla.
  const incolla = t => ev(t => { const dt = new DataTransfer(); dt.setData('text/plain', t); document.querySelector('#f-tab table').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, t);
  const pid = r => ev(r => window.__tesseract.famiglie().find(f => f.key === r).ps.map(p => p.id), r);
  const sgl = await ev(() => window.__tesseract.famiglie().filter(f => f.ps.length === 1).slice(0, 3).map(f => f.key));
  R = await righe();
  const ord3 = R.filter(r => sgl.includes(r));
  await attiva(cella(ord3[0], 'nasc')); await tasto('ArrowRight', 'ArrowRight'); await page.click(cella(ord3[1], 'casa'), { modifiers: ['Control'] }); await page.click(cella(ord3[2], 'casa'), { modifiers: ['Control'] });
  const nU0 = await ev(() => document.getElementById('f-undo').getAttribute('data-tip') || '');
  await incolla('no');
  const casaNo = await ev(rr => rr.map(r => window.__tesseract.famiglie().find(f => f.key === r).ps[0].casa), ord3);
  ok(casaNo.every(v => v === false), 'incolla di un valore su tutte le righe selezionate: ' + casaNo);
  await tasto('Control+z');
  ok((await ev(rr => rr.map(r => window.__tesseract.famiglie().find(f => f.key === r).ps[0].casa), ord3)).some(v => v === true), 'un\'unica voce di Annulla per tutto l\'incolla');
  // Incolla di una colonna dalla cella attiva in giù, con normalizzazione e scarti.
  await attiva(cella(ord3[0], 'nasc'));
  const sotto = (await righe()).slice((await righe()).indexOf(ord3[0]), (await righe()).indexOf(ord3[0]) + 3);
  const ids3 = await Promise.all(sotto.map(pid));
  await incolla('5 marzo 1975\r\n31/02/1980\r\n12-6-1990\r\n');
  const nasc3 = await ev(ids => ids.map(x => window.__tesseract.S.byId.get(x[0]).nasc), ids3);
  ok(nasc3[0] === '05/03/1975' && nasc3[2] === '12/06/1990', 'incolla di una colonna: date normalizzate come a mano: ' + nasc3);
  const av = await ev(() => window.__tesseract.AVV.get('tabella'));
  ok(av && /2 celle incollate, 1 scartata/.test(av.t) && /non esiste/.test(av.d), 'riepilogo delle celle scartate e del motivo: ' + (av && av.t + ' | ' + av.d));
  // Righe copiate che non corrispondono alla selezione.
  await page.click(cella(ord3[0], 'tel')); await page.click(cella(ord3[1], 'tel'), { modifiers: ['Control'] });
  const d5 = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await incolla('1\n2\n3');
  ok(await ev(() => JSON.stringify(window.__tesseract.S.persone)) === d5 && await ev(() => /non corrispondono/.test((window.__tesseract.AVV.get('tabella') || {}).t || '')), 'righe copiate diverse dalle selezionate: nessun cambio, avviso');
  // Incolla da Excel su più colonne: Cognome e Nome.
  await attiva(cella(ord3[0], 'cognome'));
  const idX = (await pid(ord3[0]))[0];
  await incolla('Rossini\tGioacchino\r\n');
  ok(await ev(id => { const p = window.__tesseract.S.byId.get(id); return p.cognome + ' ' + p.nome; }, idX) === 'Rossini Gioacchino', 'incolla di più colonne (da Excel)');
  await tasto('Control+z');
  // In Dettaglio l'incolla non cambia i dati.
  await ev(() => document.querySelector('#f-mod [data-v="det"]').click());
  await page.click(cella(ord3[0], 'tel')); const d6 = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await incolla('000'); await tasto('Delete');
  ok(await ev(() => JSON.stringify(window.__tesseract.S.persone)) === d6, 'Dettaglio: incolla e Canc non cambiano i dati');
  await ev(() => document.querySelector('#f-mod [data-v="mod"]').click());

  // Riga «Aggiungi»: confermata.
  const nA = await ev(() => window.__tesseract.S.persone.length);
  ok(await ev(() => !!document.querySelector('#f-tab tr.tbadd .tbadd-b[data-tip]')), 'riga «Aggiungi» in fondo, con la descrizione');
  await page.click('#f-tab .tbadd-b');
  ok(await inModifica() && (await cur()).r === 'nuova' && (await cur()).k === 'cognome', 'clic su «Aggiungi»: riga vuota e modifica del Cognome');
  await page.keyboard.type('Zanetti'); await tasto('Tab');
  ok(await inModifica() && (await cur()).k === 'nome' && await ev(() => window.__tesseract.S.persone.length) === nA, 'Tab passa al Nome; la persona non esiste ancora');
  await page.keyboard.type('Ugo'); await tasto('Enter');
  const nuovo = await ev(() => window.__tesseract.S.persone.find(p => p.cognome === 'Zanetti' && p.nome === 'Ugo'));
  ok(!!nuovo && await ev(() => window.__tesseract.S.persone.length) === nA + 1, 'cognome e nome scritti: persona creata');
  ok(await ev(id => !!document.querySelector(`#f-tab tr[data-id="${id}"]`) && window.__tesseract.TB.cur.r === 's' + id, nuovo.id), 'la nuova riga è nell\'elenco e attiva');
  await tasto('Control+z');
  ok(await ev(() => window.__tesseract.S.persone.length) === nA, 'Annulla toglie la persona aggiunta');
  // Riga «Aggiungi» scartata: Esc, e uscita lasciando vuoti nome e cognome.
  await page.click('#f-tab .tbadd-b'); await tasto('Escape');
  ok(await ev(() => !document.querySelector('#f-tab tr.nuova')) && await ev(() => window.__tesseract.S.persone.length) === nA, 'Esc: riga nuova scartata');
  await tasto('Alt+Enter');
  ok(await inModifica() && (await cur()).r === 'nuova', 'Alt+Invio apre la riga nuova');
  await page.click(cella((await righe())[0], 'cognome'));
  ok(await ev(() => !document.querySelector('#f-tab tr.nuova')) && await ev(() => window.__tesseract.S.persone.length) === nA, 'uscita con nome e cognome vuoti: riga scartata');
  // Doppione: stessa conferma di «Nuova persona».
  const es = await ev(() => { const p = window.__tesseract.S.persone[0]; return [p.cognome, p.nome]; });
  await page.click('#f-tab .tbadd-b'); await page.keyboard.type(es[0]); await tasto('Tab'); await page.keyboard.type(es[1]); await tasto('Enter');
  ok(await ev(() => /Esiste già/.test((document.querySelector('#host .modal p') || {}).textContent || '')), 'doppione: finestra di conferma');
  await page.click('#cf-n');
  ok(await ev(() => window.__tesseract.S.persone.length) === nA && await inModifica() && (await cur()).r === 'nuova', 'doppione rifiutato: si torna al nome della riga nuova');
  await tasto('Escape', 'Escape');

  // Guida dei tasti: voci della v0.61.
  await ev(() => document.getElementById('f-tasti').click());
  const g2 = await ev(() => document.querySelector('#host .modal').textContent);
  ok(/Ctrl\+A/.test(g2) && /Alt\+trascina/.test(g2) && /Canc/.test(g2) && /Ctrl\+C, Ctrl\+V/.test(g2) && /Alt\+Invio/.test(g2), 'guida dei tasti con selezione, Canc, appunti e riga nuova');
  await ev(() => document.getElementById('tbk-ok').click());

  // Vista a schede su telefono: invariata.
  await page.setViewportSize({ width: 390, height: 800 });
  await ev(() => { document.querySelector('#f-prs [data-v="base"]').click(); });
  ok(await ev(() => !!document.querySelector('#f-tab table.cardm') && !document.querySelector('#f-tab table.gr')), 'telefono: elenco a schede, senza tabella a celle');
  await page.setViewportSize({ width: 1400, height: 900 });

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
