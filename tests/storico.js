// Storico delle pubblicazioni e marcatura alla pubblicazione (v0.66): conferme in due passaggi, annullamento che non pubblica né marca,
// interruttore spento, fine del ciclo, eliminazione con o senza marcatura, recupero dal calendario, alias dei fratelli uniti, finestre.
// Solo dati dimostrativi. Uso: node tests/storico.js
'use strict';
const { contatore, apriApp, esegui, modoCiclo } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => window.__tesseract.caricaDemo(true));
  await modoCiclo(page);
  await T(() => window.__tesseract.mostra('sorteggio'));

  // Dati dimostrativi: gli eventi entrano nello storico come recuperati, con marcatura non nota; i contatori non cambiano.
  const d0 = await T(() => { const { S, pubblicazioni } = window.__tesseract;
    const tess = S.eventi.filter(e => e.tipo === 'sabato' || e.tipo === 'martedi');
    return { n: S.storico.length, tess: tess.length, rec: S.storico.every(v => v.rec === 1 && v.marc === 'ignota' && v.stato === 'pubblicato'),
      pub: pubblicazioni().length, ids: S.storico.every(v => v.id === 'ev:' + v.ev), reg: S.registro.length }; });
  ok(d0.n > 0 && d0.n === d0.tess && d0.pub === d0.tess, 'demo: eventi nello storico ' + JSON.stringify(d0));
  ok(d0.rec && d0.ids, 'demo: voci recuperate, marcatura non nota, identificatore dall\'evento');
  ok(await T(() => !document.querySelector('#b-reg') && !document.querySelector('#i-reg')), 'nessun pulsante «Registra nel ciclo» né impostazione a tre stati');

  const ciclo = () => T(() => window.__tesseract.S.persone.filter(p => p.ciclo).map(p => p.id).sort((a, b) => a - b));
  const sorteggia = async () => {
    await T(() => { document.querySelector('#s-dim').value = 4; });
    await page.click('#b-go');
    const q = await page.waitForSelector('#host [data-r="si"]', { timeout: 400 }).catch(() => null);
    if (q) await q.click();
    await page.waitForFunction(() => window.__tesseract.S.board.sab);
  };
  const apriPubblica = async () => { await page.click('#b-cal'); await page.waitForSelector('#ev-ok'); };
  const cnf = async () => { await page.waitForSelector('#cnf .modal'); return T(() => ({ t: document.querySelector('#cnf h2').textContent, b: document.querySelector('#cnf .cnf-b').textContent })); };
  const scegli = async v => { const h = await page.$('#cnf'); await page.click(`#cnf [data-r="${v}"]`); await h.waitForElementState('hidden'); };

  // Il sorteggio non marca; «Copia testo» non marca.
  const c0 = await ciclo();
  await sorteggia();
  ok(JSON.stringify(await ciclo()) === JSON.stringify(c0), 'il sorteggio non cambia il ciclo');
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.resolve(); });
  await page.click('#b-copia'); await page.waitForTimeout(150);
  ok(!(await page.$('#cnf')) && JSON.stringify(await ciclo()) === JSON.stringify(c0), '«Copia testo» non marca e non chiede');

  // Maschera: interruttore attivo di default. Annulla al primo messaggio: nessuna pubblicazione, nessuna marcatura.
  const nEv0 = await T(() => window.__tesseract.S.eventi.length), nSt0 = await T(() => window.__tesseract.S.storico.length);
  await apriPubblica();
  ok(await T(() => document.querySelector('#ev-marca').checked && !document.querySelector('#ev-marca').disabled), 'interruttore «Marca i fratelli alla pubblicazione» attivo di default');
  await page.click('#ev-ok');
  let m = await cnf();
  ok(m.t === 'Marcatura dei fratelli' && /verranno marcati come «Preparato nel ciclo» e non rientreranno nei prossimi sorteggi unici/.test(m.b), 'primo messaggio: marcatura ' + m.t);
  await scegli('no');
  ok(await T(n => window.__tesseract.S.eventi.length === n, nEv0) && await T(n => window.__tesseract.S.storico.length === n, nSt0) && JSON.stringify(await ciclo()) === JSON.stringify(c0), 'annulla al primo messaggio: niente pubblicato né marcato');
  ok(await T(() => !!document.querySelector('#ev-ok') && !document.querySelector('#ev-ok').disabled), 'la maschera resta aperta e utilizzabile');

  // Procedi, poi annulla al secondo messaggio: niente.
  await page.click('#ev-ok'); await cnf(); await scegli('si');
  m = await cnf();
  ok(m.t === 'Pubblicare nel calendario?' && !/non verranno marcati/.test(m.b), 'secondo messaggio: pubblicazione ' + m.t);
  await scegli('no');
  ok(await T(n => window.__tesseract.S.eventi.length === n, nEv0) && JSON.stringify(await ciclo()) === JSON.stringify(c0), 'annulla al secondo messaggio: niente pubblicato né marcato');

  // Procedi e pubblica: evento, voce nello storico, marcatura, una sola modifica annullabile.
  const grp = await T(() => window.__tesseract.S.board.sab.cont[0].unita.flat().sort((a, b) => a - b));
  const dh0 = await T(() => window.__tesseract.annullaDati && document.querySelector('#f-undo').disabled);
  await page.click('#ev-ok'); await cnf(); await scegli('si'); await cnf(); await scegli('si');
  await page.waitForFunction(() => !document.querySelector('#ev-ok'));
  const p1 = await T(() => { const { S } = window.__tesseract, e = S.eventi[S.eventi.length - 1], v = S.storico.find(x => x.ev === e.id);
    return { ev: e.id, v: v && JSON.parse(JSON.stringify(v)), board: S.board.sab.eventoId === e.id, undo: document.querySelector('#f-undo').getAttribute('data-tip') || document.querySelector('#f-undo').title }; });
  ok(p1.v && p1.v.stato === 'pubblicato' && p1.v.marc === 'si' && p1.v.tipo === 'sabato' && !p1.v.rec && p1.v.t, 'pubblicazione: voce nello storico, marcata');
  ok(p1.v && JSON.stringify(p1.v.cic.prima) === JSON.stringify(c0), 'storico: stato del ciclo prima della marcatura');
  const c1 = await ciclo();
  ok(grp.every(id => c1.includes(id)) && JSON.stringify(p1.v.cic.dopo) === JSON.stringify(c1), 'marcatura: tutti i fratelli del gruppo marcati, stato dopo registrato');
  ok(p1.board && /Pubblicato «.*» del [0-9/]+; marcati \d+ fratelli/.test(p1.undo), 'una sola modifica annullabile: ' + p1.undo);
  ok(dh0 !== undefined, 'cronologia disponibile');

  // Interruttore spento: solo la conferma di pubblicazione, con la nota; nessuna marcatura.
  await sorteggia(); await apriPubblica();
  await page.click('#ev-marca');
  await page.click('#ev-ok');
  m = await cnf();
  ok(m.t === 'Pubblicare nel calendario?' && /I fratelli non verranno marcati\./.test(m.b), 'interruttore spento: solo la pubblicazione, con la nota ' + m.b.slice(-40));
  await scegli('si'); await page.waitForFunction(() => !document.querySelector('#ev-ok'));
  const p2 = await T(() => { const { S } = window.__tesseract, e = S.eventi[S.eventi.length - 1]; return JSON.parse(JSON.stringify(S.storico.find(x => x.ev === e.id))); });
  ok(p2.marc === 'no' && JSON.stringify(await ciclo()) === JSON.stringify(c1), 'interruttore spento: voce non marcata, ciclo invariato');

  // Un evento già marcato: l'interruttore è bloccato e la maschera lo dice; aggiornare senza cambiare il gruppo non chiede la marcatura.
  await T(ev => window.__tesseract.apriEvento(ev), p1.ev);
  ok(await T(() => document.querySelector('#ev-marca').checked && document.querySelector('#ev-marca').disabled), 'evento marcato: interruttore attivo e bloccato');
  await page.click('#ev-ok'); m = await cnf();
  ok(m.t === 'Aggiornare l\'evento pubblicato?' && /già marcati/.test(m.b), 'aggiornamento: solo la conferma, già marcati');
  await scegli('si'); await page.waitForFunction(() => !document.querySelector('#ev-ok'));
  ok(JSON.stringify(await ciclo()) === JSON.stringify(c1), 'aggiornamento senza cambiare il gruppo: ciclo invariato');

  // Eliminazione dell'ultimo evento marcato: domanda, di default evento e marcatura; il ciclo torna com'era.
  await T(ev => window.__tesseract.apriEvento(ev), p1.ev);
  await page.click('#ev-del'); await page.click('#ev-del');
  m = await cnf();
  ok(m.t === 'Eliminare anche la marcatura?' && await T(() => !!document.querySelector('#cnf [data-r="si"].pri') && !!document.querySelector('#cnf [data-r="solo"]')), 'eliminazione: domanda con «Elimina evento e marcatura» predefinito');
  await scegli('si'); await page.waitForFunction(() => !document.querySelector('#ev-del'));
  const e1 = await T(ev => { const { S } = window.__tesseract; return { v: JSON.parse(JSON.stringify(S.storico.find(x => x.ev === ev))), c: S.eventi.some(e => e.id === ev) }; }, p1.ev);
  ok(!e1.c && e1.v.stato === 'eliminato' && e1.v.marc === 'no', 'eliminazione: evento tolto, voce «eliminato», marcatura tolta');
  ok(JSON.stringify(await ciclo()) === JSON.stringify(c0), 'eliminazione: ciclo come prima della marcatura');

  // Due marcature: eliminare la prima non è pulito (ne segue un'altra): avviso, nessuna opzione per togliere la marcatura, ciclo invariato.
  const pubblicaMarcato = async () => { await sorteggia(); await apriPubblica(); await page.click('#ev-ok'); await cnf(); await scegli('si'); await cnf(); await scegli('si'); await page.waitForFunction(() => !document.querySelector('#ev-ok'));
    return T(() => { const S = window.__tesseract.S; return S.eventi[S.eventi.length - 1].id; }); };
  const A = await pubblicaMarcato(), B = await pubblicaMarcato();
  const cAB = await ciclo();
  await T(ev => window.__tesseract.apriEvento(ev), A);
  await page.click('#ev-del'); await page.click('#ev-del');
  m = await cnf();
  ok(/non si può togliere in modo sicuro: dopo questo evento sono stati marcati altri gruppi/.test(m.b) && !(await page.$('#cnf [data-r="si"]')), 'marcatura non ultima: avviso e nessuna opzione per toglierla');
  await scegli('solo'); await page.waitForFunction(() => !document.querySelector('#ev-del'));
  ok(JSON.stringify(await ciclo()) === JSON.stringify(cAB) && await T(ev => window.__tesseract.S.storico.find(x => x.ev === ev).stato === 'eliminato', A), 'marcatura non ultima: evento eliminato, ciclo non toccato');
  // Ciclo cambiato a mano dopo la marcatura: non pulito.
  const nc = await T(B => { const { S, stAnnullabile, stTrova } = window.__tesseract; const p = S.persone.find(q => !q.ciclo && q.livello >= 1); p.ciclo = 1; const r = stAnnullabile([stTrova(B)]); p.ciclo = 0; return r; }, B);
  ok(!nc.ok && nc.motivo === 'ciclo', 'ciclo modificato dopo la marcatura: annullamento non pulito');
  ok(await T(B => window.__tesseract.stAnnullabile([window.__tesseract.stTrova(B)]).ok, B), 'ultima marcatura con ciclo invariato: annullamento pulito');

  // Fine del ciclo: un gruppo che contiene tutti i fratelli ancora da preparare chiude il ciclo; chi era già marcato conta per il nuovo.
  const fc = await T(() => { const { S, marcaGruppo, cicloSet } = window.__tesseract;
    const E = S.persone.filter(p => p.livello >= 1 && !p.escludi && p.dispS !== false && !p.ruoli.carisma).map(p => p.id);
    const aperti = E.slice(0, 2), marcati = E.slice(2), set = new Set(marcati);
    const r = marcaGruppo(set, [...aperti, marcati[0]]), r2 = marcaGruppo(set, [aperti[0], marcati[1]]), r3 = marcaGruppo(new Set(), [E[0]]);
    return { chiude: r.chiude, nuovi: r.nuovi, fin: r.fin, set: [...r.set], c2: r2.chiude, gia2: r2.gia, set2: r2.set.has(aperti[0]), m0: marcati[0], m1: marcati[1], a: aperti, r3: [...r3.set] }; });
  ok(fc.chiude && JSON.stringify(fc.set) === JSON.stringify([fc.m0]) && JSON.stringify(fc.fin) === JSON.stringify(fc.a) && JSON.stringify(fc.nuovi) === JSON.stringify([fc.m0]), 'fine ciclo: riparte, chi chiude torna da preparare, chi era marcato conta per il nuovo');
  ok(!fc.c2 && JSON.stringify(fc.gia2) === JSON.stringify([fc.m1]) && fc.set2, 'gruppo che non chiude il ciclo: marcati tutti, i già marcati segnalati');
  ok(JSON.stringify(fc.r3) === JSON.stringify([await T(() => window.__tesseract.S.persone.filter(p => p.livello >= 1 && !p.escludi && p.dispS !== false && !p.ruoli.carisma)[0].id)]), 'ciclo vuoto: il primo gruppo è marcato');
  // L'avviso di marcatura nomina chi è già marcato e la fine del ciclo.
  const av = await T(() => { const { S } = window.__tesseract; const g = S.persone.filter(p => p.ciclo).slice(0, 1).map(p => p.id);
    const g2 = S.persone.filter(p => !p.ciclo && p.livello >= 1).slice(0, 2).map(p => p.id);
    return window.__tesseract.stAnteprima([[...g, ...g2]]).map(r => ({ gia: r.gia.length, chiude: r.chiude })); });
  ok(av[0].gia === 1 || av[0].chiude, 'anteprima: già marcati o fine del ciclo riconosciuti ' + JSON.stringify(av));

  // Recupero dal calendario: un evento Tesseract assente dallo storico entra una sola volta, con una voce nel registro.
  const rc = await T(() => { const { S, stRecupera, pubblicazioni } = window.__tesseract; const ids = S.persone.slice(0, 3).map(p => [p.id]);
    S.eventi.push({ id: 'gcal1', tipo: 'sabato', titolo: 'Dal calendario', inizio: '2026-01-10T21:00', fine: '2026-01-10T23:00', unita: ids, membri: ids.flat() });
    S.eventi.push({ id: 'gcal2', tipo: 'altro', titolo: 'Altro', inizio: '2026-01-11T21:00', fine: '2026-01-11T23:00', membri: [] });
    const r1 = stRecupera(), r2 = stRecupera(), v = S.storico.find(x => x.ev === 'gcal1');
    return { r1, r2, v: v && JSON.parse(JSON.stringify(v)), reg: S.registro.some(x => /1 evento recuperato dal calendario/.test(x.m)), altro: S.storico.some(x => x.ev === 'gcal2'), pub: pubblicazioni().some(e => e.id === 'gcal1') }; });
  ok(rc.r1 === 1 && rc.r2 === 0 && rc.v && rc.v.rec === 1 && rc.v.marc === 'ignota' && !rc.altro, 'recupero: una sola volta, marcatura non nota, eventi di altro tipo esclusi');
  ok(rc.reg && rc.pub, 'recupero: voce nel registro, conta nelle pubblicazioni');

  // Lo storico alimenta contatore e abbinamenti; una voce eliminata non conta; gli identificativi uniti si traducono.
  const al = await T(() => { const { S, pubblicazioni, coprep } = window.__tesseract; const [x, y] = S.persone.filter(p => p.coppiaId == null).slice(0, 2);
    const id = 99990; S.storico.push({ id: 'ev:al1', ev: 'al1', tipo: 'sabato', inizio: '2026-02-07T21:00', titolo: 'Alias', unita: [[id], [y.id]], stato: 'pubblicato', marc: 'no', cic: null });
    S.unite.push({ da: id, a: x.id });
    const e = pubblicazioni().find(v => v.id === 'al1'), cnt0 = pubblicazioni().filter(v => v.tipo === 'sabato' && v.membri.includes(x.id)).length;
    window.__tesseract.stEliminati(['al1'], null);
    const cnt1 = pubblicazioni().filter(v => v.tipo === 'sabato' && v.membri.includes(x.id)).length;
    S.unite.pop(); S.storico = S.storico.filter(v => v.ev !== 'al1');
    return { mem: e && e.membri, x: x.id, cnt0, cnt1 }; });
  ok(al.mem && al.mem.includes(al.x) && !al.mem.includes(99990), 'alias: identificativo unito tradotto alla lettura dello storico');
  ok(al.cnt1 === al.cnt0 - 1, 'voce eliminata: non conta più');

  // v0.90: tipo libero; la forma segue unita o gruppi (Parola con un gruppo, altro evento con i gruppi, voci vecchie).
  const lib = await T(() => { const t = window.__tesseract;
    const n = t.normStorico([
      { ev: 'a', tipo: 'martedi', inizio: '2026-03-03T21:00', unita: [[1], [2, 3]] },
      { ev: 'b', tipo: 'altro', inizio: '2026-03-04T21:00', gruppi: [{ unita: [[1]], resp: 1 }, { unita: [[2]], resp: null }] },
      { ev: 'c', tipo: 'sabato', inizio: '2026-03-07T21:00' },
      { ev: 'd', tipo: 'compleanno', inizio: '2026-03-08T21:00' }]);
    const ge = t.gruppiEvento({ tipo: 'martedi', unita: [[1], [2, 3]] }), ga = t.gruppiEvento({ tipo: 'altro', gruppi: [{ unita: [[1], [4]] }, { unita: [[2]] }] });
    const g = t.perG({ tipo: 'altro', titolo: 'X', inizio: '2026-03-04T21:00', fine: '2026-03-04T23:00', gruppi: [{ unita: [[1]], resp: 1 }] });
    const d = t.daG({ id: 'g1', start: { dateTime: '2026-03-04T21:00:00+01:00' }, end: { dateTime: '2026-03-04T23:00:00+01:00' }, summary: 'X', extendedProperties: g.extendedProperties });
    return { n: n.map(v => v.tipo + ':' + (v.unita ? 'u' + v.unita.length : 'g' + v.gruppi.length)).join(','), ge: JSON.stringify(ge), ga: JSON.stringify(ga),
      d: d && d.tipo + ':' + JSON.stringify(d.gruppi), txt: t.testoStruttura({ tipo: 'martedi', unita: [[1]] }).startsWith('Gruppo di preparazione') }; });
  ok(lib.n === 'martedi:u2,altro:g2,sabato:u0', 'v0.90: storico con tipo libero, forma conservata, compleanni esclusi ' + lib.n);
  ok(lib.ge === '[[1,2,3]]' && lib.ga === '[[1,4],[2]]', 'v0.90: gruppi di un evento secondo la forma ' + lib.ge + ' ' + lib.ga);
  ok(lib.d === 'altro:[{"unita":[[1]],"resp":1}]' && lib.txt, 'v0.90: gruppi di un altro evento letti da Google; testo del gruppo unico per la Parola ' + lib.d);

  // Finestre: storico generale dal calendario e per fratello dalla scheda.
  await T(() => window.__tesseract.mostra('calendario'));
  await page.click('#c-altro');
  await page.click('[data-cal="storico"]');
  const w = await T(() => ({ t: document.querySelector('#host h2').textContent, n: document.querySelectorAll('#st-tab tr[data-ev]').length, s: window.__tesseract.S.storico.length,
    el: [...document.querySelectorAll('#st-tab td')].some(td => td.textContent === 'Eliminato') }));
  ok(w.t === 'Storico delle pubblicazioni' && w.n === w.s && w.el, 'storico generale: una riga per voce, eliminati compresi ' + JSON.stringify(w));
  await page.click('#st-tipo [data-v="martedi"]');
  ok(await T(() => [...document.querySelectorAll('#st-tab tr[data-ev] td:nth-child(2)')].every(td => td.textContent === window.__tesseract.S.impost.inc.mar.nome)), 'storico generale: filtro per tipo');
  await page.click('#host [data-x="1"]');
  const pid = await T(() => { const { S, pubblicazioni } = window.__tesseract; const p = S.persone.find(q => pubblicazioni().some(e => e.membri.includes(q.id))); window.__tesseract.mostra('fratelli'); return p.id; });
  await T(id => window.__tesseract.seleziona(id), pid);
  const sk = await T(id => { const b = document.querySelector(`[data-st-pid="${id}"]`); if (!b) return null; b.click(); return { t: document.querySelector('#host h2') && document.querySelector('#host h2').textContent, pers: !!document.querySelector('#st-pers'), n: document.querySelectorAll('#st-tab tr[data-ev]').length }; }, pid);
  ok(sk && sk.t === 'Storico delle pubblicazioni' && sk.pers && sk.n > 0, 'storico per fratello dalla scheda ' + JSON.stringify(sk));

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
