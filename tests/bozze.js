// Bozze dei sorteggi (v0.78): «Salva in bozza» per il sorteggio unico e la distribuzione, nome e data prevista, più bozze per la
// stessa data, solo identificativi nel file dati, riapertura dopo il caricamento del file, fratelli tolti o aggiunti nel frattempo,
// segni nella Dashboard e nel Calendario, pubblicazione dall'elenco con la data della bozza (la bozza e le alternative cadono),
// serie nell'elenco, registro. Solo dati dimostrativi.
// Uso: node tests/bozze.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1536, height: 864 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('sorteggio'); });
  const sorteggia = async m => {
    await page.click(`#srt-mode [data-m="${m}"]`);
    if (m === 'sab') await T(() => { document.querySelector('#s-dim').value = 4; });
    await T(m => { window.__tesseract.S.board[m] = null; }, m);
    await page.click('#b-go');
    const q = await page.waitForSelector('#host [data-r="si"]', { timeout: 400 }).catch(() => null);
    if (q) await q.click();
    await page.waitForFunction(m => window.__tesseract.S.board[m], m);
  };
  const salva = async (tit, data, nuova) => {
    await page.click('#b-bozza');
    await page.waitForSelector('#bz-tit');
    await page.fill('#bz-tit', tit);
    await page.fill('#bz-data', data);
    await page.click(nuova ? '#bz-nuova' : '#bz-ok');
    await page.waitForFunction(() => !document.querySelector('#bz-tit'));
  };
  const SAB = '2027-03-06', MAR = '2027-03-02';

  // 1. Salva in bozza il sorteggio unico.
  ok(await T(() => document.getElementById('b-bozza').disabled), '«Salva in bozza» disattivo senza sorteggio');
  await sorteggia('sab');
  const st0 = await T(() => { const S = window.__tesseract.S; return { n: S.registro.length, c: JSON.stringify(S.board.sab.cont) }; });
  await page.click('#b-bozza');
  await page.waitForSelector('#bz-tit');
  const def = await T(() => ({ t: document.getElementById('bz-tit').value, d: document.getElementById('bz-data').value, nv: !!document.getElementById('bz-nuova') }));
  ok(/ del \d\d\/\d\d\/\d{4}$/.test(def.t) && /^\d{4}-\d\d-\d\d$/.test(def.d) && !def.nv, 'finestra: nome e data proposti (prossimo incontro), senza «Salva come nuova» ' + JSON.stringify(def));
  await page.click('#host [data-x]');
  await salva('Prova A', SAB);
  const a = await T(() => { const t = window.__tesseract, S = t.S, z = S.bozze[0];
    return { n: S.bozze.length, z, link: S.board.sab.bozza, reg: S.registro.slice(-3).map(x => x.m).join(' | '), cnt: document.getElementById('b-bozze-n').textContent,
      y: JSON.parse(t.contenuto()).y.length, file: JSON.stringify(t.datiFile().bozze), nomi: S.persone.map(p => p.cognome).filter(x => x.length > 2) }; });
  ok(a.n === 1 && a.z.titolo === 'Prova A' && a.z.data === SAB && a.z.tipo === 'sab' && JSON.stringify(a.z.cont) === st0.c, 'bozza salvata con nome, data, tipo e gruppi della lavagna');
  ok(a.link === a.z.id && a.cnt === '1', 'la lavagna resta collegata alla bozza; numero sul pulsante «Bozze»');
  ok(/Salvata la bozza «Prova A» \(Gruppo unico per il 06\/03\/2027\)/.test(a.reg), 'registro: creazione ' + a.reg);
  ok(a.y === 1, 'la bozza entra nel contenuto da salvare (salvataggio automatico)');
  ok(!a.nomi.some(n => a.file.includes(n)) && Object.keys(JSON.parse(a.file)[0]).sort().join(',') === 'cont,cre,data,id,par,t,tipo,titolo', 'nel file solo identificativi e campi della bozza, nessun nome');

  // 2. Il file salvato e ricaricato (spegnimento): la lavagna è vuota, la bozza si riapre uguale.
  const r = await T(([c0]) => { const t = window.__tesseract, S = t.S, f = JSON.parse(JSON.stringify(t.datiFile()));
    t.azzeraSessione(); t.caricaDati(f); const vuota = !S.board.sab, n = S.bozze.length;
    t.bozzaCarica(S.bozze[0].id); return { vuota, n, ug: JSON.stringify(S.board.sab.cont) === c0, link: S.board.sab.bozza === S.bozze[0].id, reg: S.registro[S.registro.length - 1].m }; }, [st0.c]);
  ok(r.vuota && r.n === 1, 'dopo il caricamento del file la lavagna è vuota e la bozza c\'è');
  ok(r.ug && r.link, 'bozza riaperta: stessi gruppi, lavagna collegata');
  ok(/Aperta la bozza «Prova A»/.test(r.reg), 'registro: apertura');

  // 3. Aggiorna la bozza aperta (stesso identificativo) e salva un'alternativa per la stessa data.
  await page.click('#b-bozza');
  await page.waitForSelector('#bz-nuova');
  ok(await T(() => document.getElementById('bz-ok').textContent === 'Aggiorna la bozza'), 'bozza aperta: «Aggiorna la bozza» e «Salva come nuova»');
  await page.click('#host [data-x]');
  await salva('Prova A1', SAB);
  ok(await T(() => { const S = window.__tesseract.S; return S.bozze.length === 1 && S.bozze[0].titolo === 'Prova A1'; }), 'aggiornata la stessa bozza');
  await sorteggia('sab');
  await salva('Prova B', SAB);
  const b = await T(([k]) => { const t = window.__tesseract; return { n: t.bozzeData(k, 'sab').length, ds: t.dsStato('sab', k) }; }, [SAB]);
  ok(b.n === 2, 'due bozze per la stessa data');
  ok(b.ds === 'boz', 'Dashboard: data segnata «in bozza» ' + b.ds);

  // 4. Calendario: segno sulla data; il clic apre le bozze di quel giorno.
  await T(() => { const t = window.__tesseract; t.S.cal.mese = new Date(2027, 2, 1); t.S.cal.vista = 'mese'; t.mostra('calendario'); });
  ok(await T(k => document.querySelectorAll(`#c-corpo [data-d="${k}"] .evc.bzc`).length, SAB) === 2, 'Calendario: due bozze segnate sulla data');
  await page.click(`#c-corpo [data-d="${SAB}"] .evc.bzc`);
  await page.waitForSelector('#bz-pag .bz-l');
  const l = await T(() => ({ h: document.querySelector('#bz-tutte').textContent, n: document.querySelectorAll('#bz-pag .bz-r').length, alt: [...document.querySelectorAll('#bz-pag .bz-alt')].map(x => x.textContent).join(','), tab: window.__tesseract.S.tab, on: document.querySelector('#srt-mode .on').dataset.m }));
  ok(l.h.includes('06/03/2027') && l.n === 2 && l.alt === 'Alternativa A,Alternativa B', 'scheda Bozze limitata al giorno, alternative A e B ' + JSON.stringify(l));
  ok(l.tab === 'sorteggio' && l.on === 'bz', 'il Calendario apre la scheda «Bozze» del Sorteggio');

  // 5. Distribuzione: due alternative, pubblicazione dall'elenco con la data della bozza.
  await T(() => window.__tesseract.mostra('sorteggio'));
  await sorteggia('mar');
  await salva('Parola 1', MAR);
  await sorteggia('mar');
  await salva('Parola 2', MAR);
  const g1 = await T(() => JSON.stringify(window.__tesseract.S.bozze.find(z => z.titolo === 'Parola 1').cont[0].unita));
  await T(() => window.__tesseract.bozzeElenco());
  await page.waitForSelector('#bz-pag .bz-l');
  ok(await T(() => document.querySelectorAll('#bz-pag .bz-r').length) === 4, 'elenco completo: quattro bozze');
  const id1 = await T(() => window.__tesseract.S.bozze.find(z => z.titolo === 'Parola 1').id);
  await page.click(`#bz-pag [data-bz="${id1}"] [data-bza="pub"]`);
  await page.waitForSelector('#cf-y');
  ok(await T(() => /«Parola 2»/.test(document.querySelector('#host .modal').textContent)), 'pubblicazione: avviso delle alternative che saranno eliminate');
  await page.click('#cf-y');
  await page.waitForSelector('#ev-ok');
  ok(await T(() => document.getElementById('ev-data').value) === MAR, 'finestra dell\'evento con la data della bozza');
  await page.click('#ev-ok');
  const q = await page.waitForSelector('#cnf [data-r="si"]', { timeout: 600 }).catch(() => null);
  if (q) await q.click();
  await page.waitForFunction(() => !document.querySelector('#ev-ok'));
  const p = await T(([k]) => { const S = window.__tesseract.S, e = S.eventi.find(x => x.tipo === 'martedi' && x.inizio.slice(0, 10) === k);
    return { ev: !!e, g: e && JSON.stringify(e.gruppi[0].unita), resto: S.bozze.map(z => z.titolo).sort().join(','), link: S.board.mar.bozza, reg: S.registro.slice(-4).map(x => x.m).join(' | ') }; }, [MAR]);
  ok(p.ev && p.g === g1, 'evento pubblicato alla data della bozza con i suoi gruppi');
  ok(p.resto === 'Prova A1,Prova B' && !p.link, 'la bozza pubblicata e la sua alternativa cadono; le altre restano');
  ok(/Pubblicata la bozza «Parola 1» il 02\/03\/2027; eliminata 1 bozza alternativa/.test(p.reg), 'registro: pubblicazione ' + p.reg);

  // 6. Serie nell'elenco; eliminazione di una bozza con conferma.
  await T(() => { const t = window.__tesseract, se = t.serieNuova(2); se.t = '2026-12-14T09:00:00.000Z'; t.S.serie = se; t.bozzeElenco(); });
  await page.waitForSelector('#bz-pag .bz-l');
  ok(await T(() => !!document.querySelector('#bz-pag .bz-ser') && /Serie in corso/.test(document.querySelector('#bz-pag .bz-ser').textContent)), 'la serie compare nella scheda come card a sé');
  const idB = await T(() => window.__tesseract.S.bozze.find(z => z.titolo === 'Prova B').id);
  await page.click(`#bz-pag [data-bz="${idB}"] [data-bza="altro"]`);
  await page.click('#pop [data-bzm="del"]');
  await page.waitForSelector('#cf-y');
  await page.click('#cf-y');
  await page.waitForFunction(() => window.__tesseract.S.bozze.length === 1);
  ok(await T(() => window.__tesseract.S.bozze.map(z => z.titolo).join(',')) === 'Prova A1', 'bozza eliminata dopo la conferma (menu «Altro»)');
  ok(await T(() => document.querySelectorAll('#bz-pag .bz-r:not(.bz-ser)').length) === 1, 'scheda aggiornata dopo l\'eliminazione');

  // 7. Fratello tolto dall'elenco e fratello aggiunto dopo: la bozza si apre senza il primo e con il secondo nell'ultima colonna.
  const v = await T(() => { const t = window.__tesseract, S = t.S, z = S.bozze[0], u = z.cont[0].unita[0];
    const nuovo = Math.max(...S.persone.map(p => p.id)) + 1;
    S.persone = S.persone.filter(p => !u.includes(p.id));
    S.persone.push(t.normP({ id: nuovo, nome: 'Nuovo', cognome: 'Fratello', sesso: 'M' }));
    t.riindicizza();
    const r = t.bozzaVerifica(z), tutti = r.cont.flatMap(c => c.unita).flat();
    return { tolti: r.tolti, n: u.length, nuovi: r.nuovi, senza: !u.some(id => tutti.includes(id)), ultimo: r.cont[r.cont.length - 1].unita.flat().includes(nuovo) }; });
  ok(v.tolti === v.n && v.senza, 'fratello non più nell\'elenco tolto dalla bozza all\'apertura');
  ok(v.nuovi >= 1 && v.ultimo, 'fratello aggiunto dopo messo nell\'ultima colonna');

  ok(!errori.length, 'nessun errore nella pagina ' + errori.join(' | '));
});
