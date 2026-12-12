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
  ok(s.luoghi.length === 2 && s.luoghi[0].id === 1 && s.luoghi[1].id === 2 && s.luoghi[1].lat === 45.1 && s.luoghi[1].lng === null, 'luoghi dal vecchio impost.luoghi');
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
  ok(un.scritti[0] === un.letti[0] && un.scritti[1] === un.letti[1] && un.versione === 3, 'unione: i nuovi campi si scrivono nel file senza cambiare la versione dello schema');

  // Il motore dei sorteggi funziona sui dati convertiti.
  await page.evaluate(f => window.__tesseract.caricaDati(JSON.parse(JSON.stringify(f))), FILE_V1);
  const v = await page.evaluate(() => { const r = window.__tesseract.verifica('mar', 10); return r.omessi + r.dup; });
  ok(v === 0, 'sorteggio sui dati convertiti: integrità');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
