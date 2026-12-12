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
  const st = await ev(() => { const t = document.querySelector('#f-tab table'); return { cls: t.className, role: t.getAttribute('role'), tab: t.tabIndex, rows: [...t.querySelectorAll('tbody tr')].every(r => r.getAttribute('role') === 'row'), cells: [...t.querySelectorAll('tbody td')].every(td => td.getAttribute('role') === 'gridcell' && td.id && td.dataset.tip), inputs: t.querySelectorAll('tbody input,tbody select').length }; });
  ok(st.cls.includes('gr') && st.role === 'grid' && st.tab === 0 && st.rows && st.cells, 'tabella con role grid, righe e celle con ruolo, id e descrizione: ' + JSON.stringify(st));
  ok(st.inputs === 0, 'nessun campo aperto nella tabella senza modifica');

  // Una coppia e un singolo.
  const ids = await ev(() => { const t = window.__tesseract, fs = t.famiglie(); const cp = fs.find(f => f.ps.length === 2 && f.ps.every(p => p.nome && p.tel)), sg = fs.find(f => f.ps.length === 1 && f.ps[0].livello >= 1); return { cp: cp.key, cpIds: cp.ps.map(p => p.id), sg: sg.key, sgId: sg.ps[0].id }; });
  const cella = (r, k, s) => `#f-tab tr[data-r="${r}"] td[data-c="${k}"]` + (s != null ? ` .sc[data-s="${s}"]` : '');

  // Clic: cella attiva, riga selezionata, nessuna modifica.
  const d0 = await ev(() => JSON.stringify(window.__tesseract.S.persone));
  await page.click(cella(ids.cp, 'cognome'));
  let x = await cur();
  ok(x && x.r === ids.cp && x.k === 'cognome', 'clic: cella attiva ' + JSON.stringify(x));
  ok(await ev(([r]) => { const tr = document.querySelector(`#f-tab tr[data-r="${r}"]`); return tr.classList.contains('sel') && tr.getAttribute('aria-selected') === 'true' && document.querySelector('#f-tab td.ca') === tr.querySelector('td[data-c="cognome"]'); }, [ids.cp]), 'clic: riga selezionata e cella evidenziata');
  ok(await ev(ids => ids.includes(window.__tesseract.S.selId), ids.cpIds), 'la scheda segue la riga attiva');
  ok(!(await inModifica()), 'il clic non apre la modifica');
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
  // Secondo clic sulla cella attiva: apre la modifica; il clic su un'altra cella conferma la modifica in corso.
  await page.click(cella(ids.sg, 'tel')); ok(!(await inModifica()), 'primo clic: solo cella attiva');
  await page.waitForTimeout(500); await page.click(cella(ids.sg, 'tel'));
  ok(await inModifica(), 'secondo clic sulla cella attiva: modifica');
  await ev(() => { window.__tesseract.TB.ed.el.value = '347 0000000'; });
  await page.click(cella(ids.sg, 'cognome'));
  ok(await ev(id => window.__tesseract.S.byId.get(id).tel, ids.sgId) === '347 0000000' && !(await inModifica()) && (await cur()).k === 'cognome', 'clic su un\'altra cella: conferma e la rende attiva');
  await page.click(cella(ids.sg, 'casa')); const cs0 = await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId);
  ok(await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId) === cs0, 'clic su una cella sì/no non attiva: nessun cambio');
  await page.waitForTimeout(500); await page.click(cella(ids.sg, 'casa'));
  ok(await ev(id => window.__tesseract.S.byId.get(id).casa, ids.sgId) === !cs0, 'clic sulla cella sì/no attiva: cambia');
  await tasto('Control+z');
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
  ok(x && x.k === 'cognome', 'vista Figli: frecce');
  await tasto('F2'); await page.keyboard.press('a');
  ok(!(await inModifica()) && await ev(() => JSON.stringify(window.__tesseract.S.persone)) === dF, 'vista Figli: nessuna modifica');
  await ev(() => document.querySelector('#f-vis [data-v="fam"]').click());

  // Vista Membri: una riga per persona, celle modificabili.
  await ev(() => document.querySelector('#f-vis [data-v="per"]').click());
  const rp = `p${ids.cpIds[1]}`;
  await page.click(cella(rp, 'nome'));
  await tasto('Enter'); await ev(() => { window.__tesseract.TB.ed.el.value = 'Lucia'; }); await tasto('Enter');
  ok(await ev(id => window.__tesseract.S.byId.get(id).nome, ids.cpIds[1]) === 'Lucia', 'vista Membri: modifica del nome della persona');
  await ev(() => document.querySelector('#f-vis [data-v="fam"]').click());

  // Guida dei tasti nel menu «Altri comandi».
  await ev(() => document.getElementById('f-tasti').click());
  const g = await ev(() => { const m = document.querySelector('#host .modal'); return m ? m.querySelector('h2').textContent + '|' + m.textContent : ''; });
  ok(/^Tasti dell'elenco\|/.test(g) && /F2/.test(g) && /Maiusc\+Invio/.test(g) && /Esc/.test(g), 'guida «Tasti dell\'elenco»');
  await ev(() => document.getElementById('tbk-ok').click());
  ok(await ev(() => !!document.getElementById('f-tasti').getAttribute('data-tip')), 'la voce della guida ha la descrizione');

  // Vista a schede su telefono: invariata.
  await page.setViewportSize({ width: 390, height: 800 });
  await ev(() => { document.querySelector('#f-prs [data-v="base"]').click(); });
  ok(await ev(() => !!document.querySelector('#f-tab table.cardm') && !document.querySelector('#f-tab table.gr')), 'telefono: elenco a schede, senza tabella a celle');
  await page.setViewportSize({ width: 1400, height: 900 });

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
