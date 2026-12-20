// Compatibilità dei file dati: un file nel formato della versione 1 (schema precedente alla v3)
// deve aprirsi senza perdite e con le conversioni previste (src/js/03-stato.js: normP, caricaDati).
// Solo dati inventati. Uso: node tests/compatibilita.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

const P = (id, nome, extra) => Object.assign({ id, nome, cognome: 'Prova', sesso: 'M' }, extra);
const FILE_V1 = {
  versione: 1, comunita: 'Comunità di prova',
  persone: [
    P(1, 'Uno', { sesso: 'F', livello: 4, campoFuturo: 'resta' }),
    P(2, 'Due', { livello: 0, email: ' Due.Prova@Example.COM ' }), // schema < 3: 0 diventa -1 (Ha lasciato); email normalizzata
    P(3, 'Tre', { livello: -1 }),                // schema < 3: -1 diventa 0 (Salito al Padre)
    P(4, 'Quattro', { livello: 3, stato: 'perso' }),
    P(5, 'Cinque', { livello: 3, stato: 'padre' }),
    P(6, 'Sei', { livello: 4, raro: true }),
    P(7, 'Sette', { livello: 'x' }),
    P(8, 'Otto', { coppiaId: '5', indirizzo: 'Via di prova 2', casa: true, ruoli: { resp: 1 } }),
    P(9, 'Nove', { sesso: 'F', coppiaId: '5' }),
    P(10, 'Dieci', { ruoli: { resp: true } }),   // secondo responsabile: va tolto
  ],
  impost: { finestra: 'mese', luoghi: [{ nome: 'Luogo A', ind: 'Piazza di prova' }, { nome: 'Luogo B', lat: 45.1, lng: 'x' }] },
  registro: [{ t: '2020-01-01T10:00:00Z', m: 'voce vecchia' }, { t: 'x' }, null],
};

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.evaluate(f => window.__tesseract.caricaDati(JSON.parse(JSON.stringify(f))), FILE_V1);
  const s = await page.evaluate(() => { const { S, G } = window.__tesseract;
    return JSON.parse(JSON.stringify({ persone: S.persone, luoghi: S.luoghi, mesi: S.impost.mesi, comunita: S.impost.comunita, registro: S.registro, migraPend: G.migraPend })); });
  const p = id => s.persone.find(x => x.id === id) || {};

  ok(s.persone.length === 10, 'nessuna persona persa: ' + s.persone.length);
  ok(s.persone.every(x => x.nome2 === ''), 'v0.72.2: «Altri nomi» vuoto per i file precedenti');
  ok(p(1).livello === 4 && p(1).campoFuturo === 'resta', 'livello valido e campo sconosciuto conservati');
  ok(p(2).livello === -1 && p(3).livello === 0, 'riallineamento della scala Frequenza (schema < 3)');
  ok(p(4).livello === -1 && !('stato' in p(4)), 'stato «perso» convertito in «Ha lasciato»');
  ok(p(5).livello === 0 && !('stato' in p(5)), 'stato «padre» convertito in «Salito al Padre»');
  ok(p(6).livello === 2 && !('raro' in p(6)), '«raro» convertito');
  ok(p(7).livello === 3, 'livello non valido: valore predefinito');
  ok(p(1).dispS === true && p(1).dispM === true && p(1).casa === false && p(1).tel === '', 'valori predefiniti dei campi mancanti');
  ok(s.persone.every(x => typeof x.email === 'string') && p(1).email === '' && p(8).email === '', 'email: file senza il campo, valore vuoto (v0.49)');
  ok(p(2).email === 'due.prova@example.com', 'email: spazi tolti e minuscole all\'apertura: ' + p(2).email);
  ok(p(8).coppiaId === 5 && p(9).coppiaId === 5, 'coppia: numero convertito');
  ok(p(9).indirizzo === 'Via di prova 2' && p(9).casa === true, 'coppia: dati comuni allineati');
  ok(s.persone.filter(x => x.ruoli && x.ruoli.resp).length === 1, 'un solo responsabile');
  ok(await page.evaluate(() => window.__tesseract.S.persone.every(p => p.ruoli.capol === false) && window.__tesseract.S.persone.find(p => p.id === 1).ruoli.lett === false), 'v0.68.3: Capo-lettore assente nei file precedenti, falso per tutti');
  { const lu = s.luoghi.filter(l => !l.casa); ok(s.luoghi.length === 3 && s.luoghi[0].id === 9999 && lu[0].id === 1 && lu[1].id === 2 && lu[1].lat === 45.1 && lu[1].lng === null, 'luoghi dal vecchio impost.luoghi (più «Nelle case», v0.84)'); }
  ok(s.mesi === 3, 'finestra «mese» convertita in 3 mesi');
  ok(s.comunita === 'Comunità di prova', 'nome della comunità');
  ok(s.registro.some(x => x.m === 'voce vecchia'), 'registro conservato');
  ok(s.migraPend === true, 'conversione segnalata come da salvare');

  // Rilettura del file convertito: nessun ulteriore cambiamento (conversione idempotente).
  const due = await page.evaluate(() => { const { S, caricaDati } = window.__tesseract;
    const f = JSON.parse(JSON.stringify({ versione: 3, comunita: S.impost.comunita, persone: S.persone, luoghi: S.luoghi,
      impost: { orari: S.impost.orari, mesi: S.impost.mesi, regCiclo: S.impost.regCiclo, inc: S.impost.inc, descFmt: S.impost.descFmt }, registro: S.registro }));
    const prima = JSON.stringify(f.persone); caricaDati(f); return prima === JSON.stringify(S.persone); });
  ok(due, 'riapertura del file convertito: dati invariati');

  // Sesso (v0.52): singolo senza sesso resta «non indicato»; nella coppia si deduce dal coniuge, o marito/moglie per ordine di inserimento.
  const sx = await page.evaluate(() => { const { S, caricaDati } = window.__tesseract;
    caricaDati({ versione: 3, persone: [{ id: 1, nome: 'Solo', cognome: 'Prova' }, { id: 2, nome: 'Uno', cognome: 'Prova', coppiaId: 7, sesso: 'F' }, { id: 3, nome: 'Due', cognome: 'Prova', coppiaId: 7 },
      { id: 4, nome: 'Tre', cognome: 'Prova', coppiaId: 8 }, { id: 5, nome: 'Quattro', cognome: 'Prova', coppiaId: 8 }, { id: 6, nome: 'Cinque', cognome: 'Prova', sesso: 'X' }] });
    return Object.fromEntries(S.persone.map(p => [p.id, p.sesso])); });
  ok(sx[1] === '' && sx[6] === '', 'sesso: singolo senza valore valido, non indicato ' + JSON.stringify(sx));
  ok(sx[2] === 'F' && sx[3] === 'M', 'sesso: coniuge dedotto');
  ok(sx[4] === 'M' && sx[5] === 'F', 'sesso: coppia senza valori, marito e moglie per ordine di inserimento');

  // Unione dei contatti (v0.63): i file precedenti non hanno «unite» né «respinti» e si aprono con elenchi vuoti; i nuovi campi si conservano e si normalizzano.
  const un = await page.evaluate(f => { const { S, caricaDati, datiFile } = window.__tesseract;
    caricaDati(JSON.parse(JSON.stringify(f))); const vuoti = [S.unite.length, S.respinti.length];
    const g = JSON.parse(JSON.stringify(f)); g.unite = [{ da: 90, a: 1 }, { da: 90, a: 1 }, { da: 'x', a: 2 }, { da: 3, a: 3 }, null]; g.respinti = ['5-2', '2-5', 'abc', '4-4', '1-3'];
    caricaDati(g); const letti = [JSON.stringify(S.unite), JSON.stringify(S.respinti)]; const w = datiFile();
    return { vuoti, letti, scritti: [JSON.stringify(w.unite), JSON.stringify(w.respinti)], versione: w.versione }; }, FILE_V1);
  ok(un.vuoti[0] === 0 && un.vuoti[1] === 0, 'unione: file senza i nuovi campi, elenchi vuoti');
  ok(un.letti[0] === JSON.stringify([{ da: 90, a: 1 }]) && un.letti[1] === JSON.stringify(['2-5', '1-3']), 'unione: valori non validi o ripetuti scartati ' + un.letti.join(' '));
  ok(un.scritti[0] === un.letti[0] && un.scritti[1] === un.letti[1] && un.versione === 4, 'unione: i nuovi campi si scrivono nel file (schema 4 dalla v0.66)');

  // Storico delle pubblicazioni (v0.66, schema 4): un file versione 3 non ha «storico» e si apre senza perdite, con lo storico vuoto;
  // il file riscritto è in versione 4; le voci non valide si scartano; un file versione 4 si riapre invariato.
  const FILE_V3 = { versione: 3, sw: '0.65.4', comunita: 'Comunità di prova', aggiornato: '2026-12-01T10:00:00.000Z',
    persone: [P(1, 'Uno', { sesso: 'F', ciclo: 1 }), P(2, 'Due', { ciclo: 0 }), P(3, 'Tre', { coppiaId: 4 }), P(4, 'Quattro', { sesso: 'F', coppiaId: 4 })],
    luoghi: [{ id: 1, nome: 'Luogo A', ind: 'Piazza di prova', lat: null, lng: null }], unite: [{ da: 9, a: 2 }], respinti: ['1-2'],
    impost: { orari: { sab: '20:30', mar: '21:00' }, mesi: 36, regCiclo: 'sempre', inc: { sab: { nome: 'Incontro A', dow: 6 }, mar: { nome: 'Incontro B', dow: 2 } }, descFmt: 'compatto' },
    registro: [{ t: '2026-11-30T10:00:00Z', tipo: 'dati', m: 'voce del file versione 3' }] };
  const v3 = await page.evaluate(f => { const { S, caricaDati, datiFile, contenuto } = window.__tesseract;
    caricaDati(JSON.parse(JSON.stringify(f)));
    const letto = JSON.parse(JSON.stringify({ persone: S.persone, luoghi: S.luoghi, unite: S.unite, respinti: S.respinti, storico: S.storico,
      orari: S.impost.orari, mesi: S.impost.mesi, inc: S.impost.inc, descFmt: S.impost.descFmt, nomiBrevi: S.impost.nomiBrevi, registro: S.registro }));
    const w = JSON.parse(JSON.stringify(datiFile()));
    const prima = contenuto(); caricaDati(JSON.parse(JSON.stringify(w)));
    return { letto, w, idem: prima === contenuto() }; }, FILE_V3);
  ok(Array.isArray(v3.letto.storico) && v3.letto.storico.length === 0, 'storico: file versione 3, elenco vuoto');
  ok(v3.letto.persone.length === 4 && v3.letto.persone.find(x => x.id === 1).ciclo === 1 && v3.letto.persone.find(x => x.id === 2).ciclo === 0, 'storico: fratelli e marcature del ciclo del file versione 3 conservati');
  ok(JSON.stringify(v3.letto.unite) === JSON.stringify([{ da: 9, a: 2 }]) && JSON.stringify(v3.letto.respinti) === JSON.stringify(['1-2']) && v3.letto.luoghi.length === 2, 'storico: unite, respinti e luoghi conservati');
  ok(v3.letto.orari.sab === '20:30' && v3.letto.mesi === 36 && v3.letto.inc.sab.nome === 'Incontro A' && v3.letto.descFmt === 'compatto', 'storico: impostazioni del file versione 3 conservate');
  ok(v3.letto.nomiBrevi === true && v3.letto.persone.every(p => p.nb === '' && p.nc === ''), 'v0.93: file precedente: nome breve e di coppia automatici, opzione accesa');
  ok(v3.w.impost.nomiBrevi === true && v3.w.persone.every(p => 'nb' in p && 'nc' in p), 'v0.93: il file riscritto ha l\'opzione e i campi nb e nc');
  ok(v3.letto.registro.some(x => x.m === 'voce del file versione 3'), 'storico: registro del file versione 3 conservato');
  ok(v3.w.versione === 4 && Array.isArray(v3.w.storico) && v3.w.storico.length === 0, 'storico: il file riscritto è in versione 4 con lo storico');
  ok(v3.idem, 'storico: riapertura del file versione 4 senza cambiamenti');
  const st = await page.evaluate(f => { const { S, caricaDati, datiFile } = window.__tesseract;
    const g = JSON.parse(JSON.stringify(f)); g.versione = 4;
    g.storico = [
      { id: 'ev:a1', ev: 'a1', tipo: 'sabato', inizio: '2026-11-07T21:00', titolo: 'Incontro', unita: [[1], [3, 4]], stato: 'pubblicato', marc: 'si', cic: { prima: [], dopo: [1, 3, 4] }, t: '2026-11-01T10:00:00Z', futuro: 'resta' },
      { id: 'ev:b2', ev: 'b2', tipo: 'martedi', inizio: '2026-11-10T21:00', gruppi: [{ unita: [[1], [2]], resp: 1 }], stato: 'eliminato', marc: 'no' },
      { id: 'ev:c3', ev: 'c3', tipo: 'sabato', inizio: '2026-11-14T21:00', unita: [[2]], stato: 'x', marc: 'boh' },
      { id: 'ev:a1', ev: 'a1', tipo: 'sabato', inizio: '2026-11-07T21:00', unita: [[2]] },
      { ev: 'd4', tipo: 'sabato', inizio: '2026-11-21T21:00', unita: [[1]] },
      { id: 'ev:e5', tipo: 'altro', inizio: '2026-11-21T21:00' }, { id: 'ev:f6', tipo: 'sabato', inizio: 'non è una data', unita: [[1]] }, null, 'x'];
    caricaDati(g); const l = JSON.parse(JSON.stringify(S.storico)); return { l, w: JSON.parse(JSON.stringify(datiFile().storico)) }; }, FILE_V3);
  const sv = id => st.l.find(x => x.id === id) || {};
  ok(st.l.length === 4, 'storico: voci non valide o ripetute scartate, identificatore ricavato dall\'evento se manca: ' + st.l.map(x => x.id).join(','));
  ok(sv('ev:a1').marc === 'si' && JSON.stringify(sv('ev:a1').cic.dopo) === '[1,3,4]' && sv('ev:a1').futuro === 'resta' && JSON.stringify(sv('ev:a1').unita) === '[[1],[3,4]]', 'storico: voce marcata conservata con lo stato del ciclo e i campi sconosciuti');
  ok(sv('ev:b2').stato === 'eliminato' && sv('ev:b2').gruppi[0].resp === 1, 'storico: voce di distribuzione eliminata conservata');
  ok(sv('ev:c3').stato === 'pubblicato' && sv('ev:c3').marc === 'ignota', 'storico: stato e marcatura non validi, valori predefiniti');
  ok(sv('ev:d4').ev === 'd4', 'storico: voce senza identificatore, ricavato dall\'evento');
  ok(JSON.stringify(st.w) === JSON.stringify(st.l), 'storico: scritto nel file come letto');

  // v0.67.3: serie in corso nel file dati. I file precedenti non l'hanno; valori non validi scartati; alias e fratelli non più nell'elenco.
  const sr = await page.evaluate(f => { const T = window.__tesseract, { S, caricaDati, datiFile } = T;
    caricaDati(JSON.parse(JSON.stringify(f))); const senza = { mem: S.serie, file: datiFile().serie, z: JSON.parse(T.contenuto()).z };
    const bd = u => ({ cont: [{ unita: u, resp: null }, { unita: [], resp: null }], eventoId: null, par: { dim: 2 }, futuro: 'resta' });
    const g = JSON.parse(JSON.stringify(f)); g.versione = 4;
    g.serie = { t: '2026-12-10T09:00:00.000Z', fase: 'esec', i: 3, blocco: 1, campoFuturo: 1, b: [
      { tipo: 'mar', data: '2026-12-22', board: null, lock: [], conf: false },
      { tipo: 'sab', data: '2026-12-19', board: bd([[1], [3, 4]]), lock: [1, 'x'], conf: true, mod: 'm-par-case' },
      { tipo: 'sab', data: 'non è una data', board: bd([[2]]) },
      { tipo: 'altro', data: '2026-12-26', board: bd([[9]]), conf: true },
      { tipo: 'sab', data: '2027-01-02', board: bd([[77]]), conf: true },
      { tipo: 'sab', data: '2027-01-09', board: { cont: 'x' }, conf: true }, null] };
    caricaDati(g); const letto = JSON.parse(JSON.stringify(datiFile().serie));
    T.azzeraSessione(); const dopo = JSON.parse(JSON.stringify(datiFile().serie));
    caricaDati(JSON.parse(JSON.stringify(Object.assign({}, g, { serie: dopo })))); T.azzeraSessione();
    const idem = JSON.stringify(datiFile().serie) === JSON.stringify(dopo);
    return { senza, letto, dopo, idem, rip: S.serie.ripresa }; }, FILE_V3);
  ok(sr.senza.mem === null && sr.senza.file === null && sr.senza.z === null, 'serie: file senza serie, nessuna serie in corso');
  ok(sr.letto.b.length === 6 && sr.letto.b.map(p => p.data).join(',') === '2026-12-22,2026-12-19,,2026-12-26,2027-01-02,2027-01-09' && sr.letto.b[2].board === null, 'serie: ordine delle righe conservato; riga senza data valida conservata senza data e senza sorteggio: ' + sr.letto.b.map(p => p.data).join(','));
  ok(sr.letto.b[0].luogo === 'Nelle case' && sr.letto.b[1].luogo === '', 'serie (v0.88): file senza luogo, distribuzione «Nelle case» e gruppo unico senza luogo');
  ok(sr.letto.b[0].mod === '' && sr.letto.b[1].mod === 'm-par-case' && sr.dopo.b[1].mod === 'm-par-case', 'serie (v0.91): file senza modello per riga, modello del tipo; modello scelto conservato');
  ok(sr.letto.b[3].tipo === 'sab' && sr.letto.b[5].board === null && !sr.letto.b[5].conf && JSON.stringify(sr.letto.b[1].lock) === '[1]', 'serie: tipo, sorteggio e blocchi non validi corretti');
  ok(sr.letto.t === '2026-12-10T09:00:00.000Z' && sr.letto.fase === 'esec' && sr.letto.blocco === 1 && sr.letto.b[1].board.futuro === 'resta' && !('hist' in sr.letto.b[1]), 'serie: ora, fase, blocco e campi della lavagna conservati, senza cronologia');
  ok(JSON.stringify(sr.dopo.b[3].board.cont[0].unita) === '[[2]]', 'serie: fratello unito tradotto con l\'alias (9 → 2)');
  ok(sr.dopo.b[4].board !== null && sr.dopo.b[4].board.cont[0].unita.length === 0 && JSON.stringify(sr.dopo.b[1].board.cont[0].unita) === '[[1],[3,4]]', 'serie: fratello non più nell\'elenco tolto dal sorteggio, che resta; gli altri invariati');
  ok(sr.idem && sr.rip === true, 'serie: riapertura senza cambiamenti, ripresa segnalata');

  // v0.78: bozze dei sorteggi nel file dati. I file precedenti non le hanno; voci non valide scartate; solo identificativi e campi noti.
  const bz = await page.evaluate(f => { const T = window.__tesseract, { S, caricaDati, datiFile } = T;
    caricaDati(JSON.parse(JSON.stringify(f))); const senza = { mem: JSON.stringify(S.bozze), file: JSON.stringify(datiFile().bozze), y: JSON.stringify(JSON.parse(T.contenuto()).y) };
    const g = JSON.parse(JSON.stringify(f)), c = [{ unita: [[1], [3, 4]], resp: 1 }, { unita: [[2]], resp: 'x' }];
    g.bozze = [
      { id: 'bzok0001', tipo: 'mar', titolo: 'Buona', data: '2027-01-12', cont: c, par: { G: 3, modo: 'gruppi', ok: true }, cre: '2026-12-14T08:00:00.000Z', t: '2026-12-14T09:00:00.000Z', nomi: ['Mario Rossi'], campoFuturo: 1 },
      { id: 'bzok0002', tipo: 'altro', titolo: 'x'.repeat(120), data: '12/01/2027', cont: c },
      { id: 'bzok0001', tipo: 'sab', titolo: 'Doppione', cont: c },
      { id: 'no', tipo: 'sab', cont: c },
      { id: 'bzmale01', tipo: 'sab', cont: [{ unita: [['Mario']], resp: null }, { unita: [], resp: null }] },
      { id: 'bzmale02', tipo: 'sab', cont: [{ unita: [[1]] }] },
      null, 'testo'
    ];
    caricaDati(g); const letto = JSON.parse(JSON.stringify(datiFile().bozze));
    caricaDati(JSON.parse(JSON.stringify(Object.assign({}, g, { bozze: letto })))); const idem = JSON.stringify(datiFile().bozze) === JSON.stringify(letto);
    return { senza, letto, idem }; }, FILE_V3);
  ok(bz.senza.mem === '[]' && bz.senza.file === '[]' && bz.senza.y === '[]', 'bozze: file senza bozze, elenco vuoto');
  ok(bz.letto.length === 2 && bz.letto.map(z => z.id).join(',') === 'bzok0001,bzok0002', 'bozze: scartati doppioni, identificativi e gruppi non validi');
  ok(Object.keys(bz.letto[0]).sort().join(',') === 'cont,cre,data,id,par,t,tipo,titolo' && !JSON.stringify(bz.letto).includes('Mario'), 'bozze: solo i campi noti, nessun nome');
  ok(JSON.stringify(bz.letto[0].par) === '{"G":3,"ok":true}' && bz.letto[0].cont[1].resp === null && bz.letto[0].tipo === 'mar' && bz.letto[0].data === '2027-01-12', 'bozze: parametri solo numerici o sì/no, responsabile non valido tolto');
  ok(bz.letto[1].tipo === 'sab' && bz.letto[1].data === null && bz.letto[1].titolo.length === 80 && bz.letto[1].cre === null, 'bozze: tipo, data e nome non validi corretti');
  ok(bz.idem, 'bozze: riapertura senza cambiamenti');

  // v0.67.6: colori e simboli per tipo nel file dati (impost.calStile); i file precedenti usano i predefiniti.
  const ks = await page.evaluate(f => { const T = window.__tesseract, { S, caricaDati, datiFile } = T;
    caricaDati(JSON.parse(JSON.stringify(f))); const senza = { mem: JSON.stringify(S.impost.calStile), file: JSON.stringify(datiFile().impost.calStile), c: T.tipoStile('sabato').c };
    const g = JSON.parse(JSON.stringify(f)); g.impost = Object.assign({}, g.impost, { calStile: { sabato: { c: '7', s: '\u2B50' }, martedi: { c: '42', s: 'nessuno' }, sconosciuto: { c: '1' } } });
    caricaDati(g); const w = datiFile().impost.calStile; return { senza, w: JSON.stringify(w), s: T.tipoStile('sabato'), m: T.tipoStile('martedi') }; }, FILE_V1);
  ok(ks.senza.mem === '{}' && ks.senza.file === '{}' && ks.senza.c === '10', 'colori: file precedente senza calStile, predefiniti');
  ok(ks.w === JSON.stringify({ sabato: { c: '7', s: '\u2B50' }, martedi: { c: null, s: 'nessuno' } }) && ks.s.c === '7' && ks.s.s === '\u2B50' && ks.m.c === '2' && ks.m.s === '', 'colori: valori letti, colore non valido e tipo sconosciuto scartati ' + ks.w);

  // v0.67.7: opzioni dei compleanni nel file dati (impost.comp); i file precedenti: pubblicazione spenta.
  const kc = await page.evaluate(f => { const T = window.__tesseract, { S, caricaDati, datiFile } = T;
    caricaDati(JSON.parse(JSON.stringify(f))); const senza = JSON.stringify(datiFile().impost.comp);
    const g = JSON.parse(JSON.stringify(f)); g.impost = Object.assign({}, g.impost, { comp: { pub: true, eta: false, figli: 'no' } });
    caricaDati(g); return { senza, con: JSON.stringify(datiFile().impost.comp), opz: JSON.stringify(T.compOpz()) }; }, FILE_V1);
  ok(kc.senza === '{"pub":false,"eta":true,"figli":false}', 'compleanni: file precedente con le opzioni predefinite');
  ok(kc.con === '{"pub":true,"eta":false,"figli":false}' && kc.opz === kc.con, 'compleanni: opzioni lette, valore non valido corretto ' + kc.con);
  // v0.69: impostazioni della Dashboard (impost.dash); i file precedenti: valori predefiniti.
  const kd = await page.evaluate(f => { const { caricaDati, datiFile, S } = window.__tesseract;
    caricaDati(JSON.parse(JSON.stringify(f))); const senza = JSON.stringify(datiFile().impost.dash);
    const g = JSON.parse(JSON.stringify(f)); g.impost = Object.assign({}, g.impost, { dash: { dim: 9, soglia: 40, anticipo: 21, parola: '2' } });
    caricaDati(g); return { senza, con: JSON.stringify(datiFile().impost.dash), sdim: document.querySelector('#s-dim').value, imp: JSON.stringify(S.impost.dash) }; }, FILE_V1);
  ok(kd.senza === '{"dim":7,"soglia":12,"anticipo":14,"parola":"1","th":0,"r":50}', 'Dashboard: file precedente con i valori predefiniti ' + kd.senza);
  ok(kd.con === '{"dim":9,"soglia":12,"anticipo":21,"parola":"2","th":0,"r":50}' && kd.imp === kd.con, 'Dashboard: impostazioni lette, soglia fuori intervallo corretta; file della v0.69 senza peso: emivita automatica e r 50% ' + kd.con);
  // v0.69.4: emivita e peso delle volte precedenti (impost.dash.th, .r) letti dal file.
  const kp = await page.evaluate(f => { const { caricaDati, datiFile } = window.__tesseract; const g = JSON.parse(JSON.stringify(f));
    g.impost = Object.assign({}, g.impost, { dash: { dim: 7, th: 15, r: 30 } }); caricaDati(g); return datiFile().impost.dash; }, FILE_V1);
  ok(kp.th === 15 && kp.r === 30, 'peso nel tempo: emivita 15 giri e r 30% letti dal file ' + JSON.stringify(kp));

  // v0.82: giorni senza incontro (pause); i file precedenti non li hanno.
  const kq = await page.evaluate(f => { const { caricaDati, datiFile } = window.__tesseract; caricaDati(JSON.parse(JSON.stringify(f))); const senza = JSON.stringify(datiFile().pause);
    const g = JSON.parse(JSON.stringify(f)); g.pause = [{ id: 'pa0001', t: 'sab', da: '2027-08-31', a: '2027-08-01', m: 'Vacanze' }, { id: 'pa0001', t: 'mar', da: '2027-09-01' }, { id: 'x', da: '2027-01-01' }, { id: 'pa0002', t: '?', da: '2027-12-25' }, { id: 'pa0003', da: 'domani' }];
    caricaDati(g); return { senza, con: datiFile().pause }; }, FILE_V1);
  ok(kq.senza === '[]', 'pause: file precedente senza pause');
  ok(kq.con.length === 2 && kq.con[0].da === '2027-08-01' && kq.con[0].a === '2027-08-31' && kq.con[0].t === 'sab' && kq.con[1].t === 'ent' && kq.con[1].a === '2027-12-25', 'pause: lette, date invertite corrette, doppioni e voci non valide scartati ' + JSON.stringify(kq.con));

  // v0.84: modelli di evento e luogo «Nelle case»; i file precedenti hanno solo i predefiniti.
  const km = await page.evaluate(f => { const { caricaDati, datiFile, S } = window.__tesseract; const g = JSON.parse(JSON.stringify(f)); delete g.modelli;
    g.luoghi = [{ id: 4, nome: 'Case dei fratelli', casa: true }, { id: 5, nome: 'Sala', ind: 'Via di prova 2' }];
    caricaDati(g); const d = datiFile(); return { n: d.modelli.length, pred: d.modelli.every(m => m.pred), lu: d.luoghi.map(l => l.id + ':' + l.nome).join(',') }; }, FILE_V1);
  ok(km.n === 14 && km.pred, 'modelli: file precedente con i 14 predefiniti');
  ok(km.lu === '4:Nelle case,5:Sala', 'luoghi: «Case dei fratelli» diventa «Nelle case», stesso identificativo ' + km.lu);

  // Il motore dei sorteggi funziona sui dati convertiti.
  await page.evaluate(f => window.__tesseract.caricaDati(JSON.parse(JSON.stringify(f))), FILE_V1);
  const v = await page.evaluate(() => { const r = window.__tesseract.verifica('mar', 10); return r.omessi + r.dup; });
  ok(v === 0, 'sorteggio sui dati convertiti: integrità');
  // v0.71: impostazioni del dispositivo salvate da una versione precedente (senza cartella né impostazioni del portale).
  await page.evaluate(() => localStorage.setItem('tesseract.impost', JSON.stringify({ comunita: 'X', drive: { dati: { id: 'D1', nome: 'Mie/Dati' }, backup: null, export: null }, google: { clientId: '', apiKey: '', appId: '' } })));
  await page.reload();
  await page.waitForFunction(() => window.__tesseract);
  const im = await page.evaluate(() => { const S = window.__tesseract.S; return { d: S.impost.drive, p: S.impost.portale }; });
  ok(im.d.dati.id === 'D1' && im.d.portale === null && im.p && im.p.fid === '' && im.p.pin === '', 'impostazioni del dispositivo precedenti alla v0.71: cartella e portale predefiniti ' + JSON.stringify(im));
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
