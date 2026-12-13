// Convertitore provvisorio Tally → CSV di Tesseract (tools/tally-csv.js): conversione e importazione
// nel programma. Solo dati inventati (@example.com). Uso: node tests/tally.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const { converti } = require('../tools/tally-csv');
const c = contatore(), ok = c.ok;

// Esportazione Tally simulata: una riga per risposta, intestazioni ripetute per l'indirizzo.
const H = ['Submission ID', 'Respondent ID', 'Submitted at', 'Come ti iscrivi?', 'Nome', 'Cognome', 'Sesso', 'Data di nascita', 'Telefono',
  'Email Gmail per il calendario condiviso (facoltativa)', 'Via o piazza', 'Numero civico', 'CAP', 'Comune',
  'Metti a disposizione la tua casa per i gruppi?', "Hai un'automobile a disposizione?", 'Cognome della famiglia (cognome del marito)',
  'Via o piazza', 'Numero civico', 'CAP', 'Comune', 'La famiglia mette a disposizione la casa per i gruppi?', "La famiglia ha un'automobile a disposizione?",
  'Nome del marito', 'Data di nascita del marito', 'Telefono del marito', 'Email Gmail del marito per il calendario condiviso (facoltativa)',
  'Nome della moglie', 'Cognome della moglie', 'Data di nascita della moglie', 'Telefono della moglie', 'Email Gmail della moglie per il calendario condiviso (facoltativa)',
  'Hai figli?', 'Nome del figlio 1', 'Cognome del figlio 1 (facoltativo)', 'Data di nascita del figlio 1', 'Nome del figlio 2', 'Cognome del figlio 2 (facoltativo)', 'Data di nascita del figlio 2'];
const riga = o => H.map((h, i) => o[i] || '');
const fam = riga({ 0: 'A1', 2: '2026-12-01 10:00:00', 3: 'Famiglia', 14: 'No', 15: 'No', 16: 'Prova ', 17: 'Via di prova ', 18: '1', 19: '20100', 20: 'Milano', 21: 'Sì', 22: 'Sì',
  23: 'Marco', 24: '1980-01-02', 25: '+39 000 0000 001', 26: 'Marco.Prova@Example.com', 27: 'Anna Maria', 28: 'Esempio', 29: '1981-03-04', 30: '+39 000 0000 002', 31: '',
  32: 'Sì', 33: 'Luca', 35: '2015-05-06', 36: 'Sara', 38: '2018-07-08' });
const sing = riga({ 0: 'A2', 3: 'Singolo', 4: 'Giulia (Lia)', 5: 'Prova', 6: 'Donna', 7: '1990-09-10', 8: '+39 000 0000 003', 9: 'giulia@example.com',
  10: 'Piazza di prova', 11: '2', 12: '20100', 13: 'Milano', 14: 'Sì', 15: 'No' });
const q = v => '"' + String(v).replace(/"/g, '""') + '"';
const EXPORT = [H, fam, sing].map(r => r.map(q).join(',')).join('\n');

esegui(c, async browser => {
  const r = converti(EXPORT);
  ok(r.risposte === 2 && r.persone === 3, `conversione: 2 risposte → 3 persone (${r.risposte} → ${r.persone})`);
  let err = null; try { converti('a,b\n1,2'); } catch (e) { err = e.message; }
  ok(/non sembra/.test(err || ''), 'file non riconosciuto: errore');

  const { page, errori } = await apriApp(browser);
  const P = await page.evaluate(csv => { const t = window.__tesseract; t.init(false);
    const x = t.csvLeggi(csv); t.applicaImport(x.persone, 'aggiungi', x.cols);
    return { avvisi: x.avvisi, p: t.S.persone.map(p => ({ n: p.nome, n2: p.nome2, c: p.cognome, s: p.sesso, cp: p.coppiaId, em: p.email, ind: p.indirizzo, na: p.nasc, casa: p.casa, auto: p.auto, fi: p.figli, tel: p.tel })) }; }, r.csv);
  const per = n => P.p.find(p => p.n === n) || {};
  ok(P.p.length === 3 && P.avvisi.length === 0, 'importazione: 3 persone senza avvisi ' + JSON.stringify(P.avvisi));
  ok(per('Marco').cp != null && per('Marco').cp === per('Anna').cp && per('Giulia').cp == null, 'coppia formata, singolo separato');
  ok(per('Marco').em === 'marco.prova@example.com' && per('Anna').em === '' && per('Giulia').em === 'giulia@example.com', 'email per persona');
  ok(per('Marco').c === 'Prova' && per('Anna').c === 'Esempio' && per('Giulia').s === 'F', 'cognomi e sesso');
  ok(per('Anna').ind === 'Via di prova 1, 20100 Milano' && per('Giulia').ind === 'Piazza di prova 2, 20100 Milano', 'indirizzi composti (famiglia: seconda occorrenza delle colonne)');
  ok(per('Marco').na === '02/01/1980' && per('Giulia').na === '10/09/1990', 'date di nascita in GG/MM/AAAA');
  ok(per('Marco').casa && per('Marco').auto && per('Giulia').casa && !per('Giulia').auto, 'casa e auto dalle domande giuste');
  ok(per('Anna').fi === 'Luca (06/05/2015), Sara (08/07/2018)', 'figli con date: ' + per('Anna').fi);
  ok(per('Anna').n2 === 'Maria' && per('Giulia').n2 === 'Lia' && per('Marco').n2 === '', 'secondi nomi (v0.72.2): «Anna Maria» → Anna + Maria, «Giulia (Lia)» → Giulia + Lia');
  ok(/^\uFEFF?Nome;Altri nomi;Cognome;/.test(r.csv), 'colonna «Altri nomi» nel CSV');
  ok(per('Anna').tel === '+39 000 0000 002', 'telefono');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
