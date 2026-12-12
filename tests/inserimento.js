// v0.64: maschera di inserimento rapido («+ Nuovo»). Solo dati dimostrativi; nessuna rete.
'use strict';
const { contatore, apri, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  const ev = (f, a) => page.evaluate(f, a);
  const n0 = await ev(() => window.__tesseract.S.persone.length);
  const riempi = async o => { for (const [k, v] of Object.entries(o)) await page.fill(`#ins-w [data-c="${k}"]`, v); };
  const msg = () => ev(() => { const e = document.getElementById('ins-e'); return e.hidden ? '' : e.textContent; });

  // ---- Apertura ----
  await page.click('#f-nuovo');
  c.ok(await ev(() => !!document.getElementById('ins-w') && /Nuova persona/.test(document.querySelector('#ins-w h2').textContent)), '«+ Nuovo» apre la maschera');
  c.ok(await ev(() => document.querySelector('#ins-tipo .on').dataset.t === 'fam'), 'tipo predefinito: Famiglia');
  c.ok(await ev(() => [...document.querySelectorAll('#ins-w [data-c]')].map(x => x.dataset.c).join(',') === 'fam_cognome,indirizzo,casa,auto,figli,m_nome,m_tel,m_nasc,f_nome,f_cognome,f_tel,f_nasc'), 'Famiglia: campi nell\'ordine del modulo');
  c.ok(await ev(() => document.activeElement && document.activeElement.dataset.c === 'fam_cognome'), 'il primo campo ha il fuoco');
  c.ok(await ev(() => document.querySelectorAll('.modal.ntf, #np-n').length === 0), 'la vecchia finestra «Nuova persona» non si apre');

  // ---- Obbligatori e controlli ----
  await page.click('#ins-ok');
  c.ok(/cognome della famiglia/.test(await msg()), 'senza cognome: bloccato ' + await msg());
  await riempi({ fam_cognome: 'Provetti' });
  await page.click('#ins-ok');
  c.ok(/almeno il nome/.test(await msg()), 'senza nomi: bloccato');
  await riempi({ m_nome: 'Aldo', m_nasc: '31/02/1980' });
  await page.click('#ins-ok');
  c.ok(/Data di nascita/.test(await msg()) && await ev(() => document.activeElement.dataset.c === 'm_nasc'), 'data non valida: bloccato, fuoco sul campo');
  c.ok(await ev(n => window.__tesseract.S.persone.length === n, n0), 'nulla è stato salvato dai tentativi bloccati');

  // ---- Salva e nuovo, in serie: famiglia con coppia, indirizzo e figli ----
  await riempi({ m_nasc: '12/03/1980', m_tel: '3331112233', f_nome: 'Bruna', f_nasc: '05/06/1982', indirizzo: 'Via Prova 1, Città', figli: 'Carlo (01/01/2015)' });
  await page.click('#ins-sn');
  const a = await ev(n => { const T = window.__tesseract, S = T.S, ps = S.persone.slice(); const m = ps.find(p => p.nome === 'Aldo' && p.cognome === 'Provetti'), f = ps.find(p => p.nome === 'Bruna');
    return { n: ps.length - n, coppia: !!m && !!f && m.coppiaId != null && m.coppiaId === f.coppiaId, ses: m && m.sesso + f.sesso, f: f && [f.cognome, f.indirizzo, f.figli, f.casa, f.auto, f.nasc], m: m && [m.tel, m.nasc] }; }, n0);
  c.ok(a.n === 2 && a.coppia && a.ses === 'MF', 'famiglia: due persone in coppia (marito e moglie) ' + JSON.stringify(a));
  c.ok(JSON.stringify(a.f) === JSON.stringify(['Provetti', 'Via Prova 1, Città', 'Carlo (01/01/2015)', true, true, '05/06/1982']), 'dati comuni su entrambi, cognome della moglie dalla famiglia: ' + JSON.stringify(a.f));
  c.ok(a.m[0] === '3331112233' && a.m[1] === '12/03/1980', 'telefono e nascita del marito');
  c.ok(await ev(() => !!document.getElementById('ins-w') && document.activeElement.dataset.c === 'fam_cognome' && [...document.querySelectorAll('#ins-w input[data-c]')].every(x => !x.value)), 'Salva e nuovo: maschera svuotata, fuoco sul primo campo');
  c.ok(await ev(() => /Inseriti in questa serie: 1 · ultimo: Aldo Provetti e Bruna Provetti/.test(document.getElementById('ins-c').textContent)), 'contatore della serie e ultimo inserito');
  c.ok(await ev(() => document.querySelector('#ins-tipo .on').dataset.t === 'fam'), 'la scelta Famiglia si conserva');

  // Invio passa al campo successivo; Ctrl+Invio vale «Salva e nuovo».
  await page.focus('#ins-w [data-c="fam_cognome"]');
  await page.keyboard.type('Seriali'); await page.keyboard.press('Enter');
  c.ok(await ev(() => document.activeElement.dataset.c === 'indirizzo'), 'Invio: passa al campo successivo');
  await page.focus('#ins-w [data-c="f_nome"]');
  await page.keyboard.type('Elsa');
  await page.keyboard.press('Control+Enter');
  c.ok(await ev(() => { const p = window.__tesseract.S.persone.find(x => x.nome === 'Elsa'); return !!p && p.cognome === 'Seriali' && p.coppiaId == null && p.sesso === 'F'; }), 'Ctrl+Invio: salva e riparte; solo la moglie: persona singola');
  c.ok(await ev(() => /Inseriti in questa serie: 2/.test(document.getElementById('ins-c').textContent)), 'contatore a 2');

  // ---- Singolo ----
  await page.click('#ins-tipo [data-t="sing"]');
  c.ok(await ev(() => [...document.querySelectorAll('#ins-w [data-c]')].map(x => x.dataset.c).join(',') === 's_nome,s_cognome,s_sesso,s_tel,s_nasc,indirizzo,casa,auto,figli'), 'Singolo: campi nell\'ordine del modulo');
  await riempi({ s_nome: 'Carla', s_cognome: 'Soli' });
  await page.selectOption('#ins-w [data-c="s_sesso"]', 'F');
  await page.click('#ins-sn');
  c.ok(await ev(() => { const p = window.__tesseract.S.persone.find(x => x.nome === 'Carla'); return !!p && p.coppiaId == null && p.sesso === 'F' && p.casa && p.auto; }), 'singolo salvato, senza coppia');
  c.ok(await ev(() => document.querySelector('#ins-tipo .on').dataset.t === 'sing'), 'la scelta Singolo si conserva nella serie');

  // ---- Doppione: avvisa e permette di inserire comunque ----
  await riempi({ s_nome: 'Carla', s_cognome: 'Soli' });
  await page.click('#ins-ok');
  c.ok(/Esiste già una persona con questo nome e cognome/.test(await msg()) && await ev(() => !!document.getElementById('ins-w')), 'doppione: avviso, la maschera resta aperta');
  c.ok(await ev(() => window.__tesseract.S.persone.filter(x => x.nome === 'Carla').length === 1), 'doppione: non ancora inserito');
  await page.click('#ins-ok');
  c.ok(await ev(() => !document.getElementById('ins-w') && window.__tesseract.S.persone.filter(x => x.nome === 'Carla').length === 2), 'doppione: inserito alla seconda conferma, maschera chiusa');

  // Il controllo dei doppioni della v0.63 vale anche per l'inserimento rapido.
  await page.waitForTimeout(900);
  c.ok(await ev(() => window.__tesseract.UN.prop.length >= 1 && window.__tesseract.daFare().some(x => x.id === 'unioni')), 'doppione inserito: proposta di unione tra le cose da fare');

  // ---- Fine serie: la lista mostra l'ultima persona; ogni salvataggio è annullabile ----
  c.ok(await ev(() => { const T = window.__tesseract, p = T.S.persone.filter(x => x.nome === 'Carla').pop(); return T.S.selId === p.id && !!document.querySelector(`#f-tab tr[data-id="${p.id}"]`); }), 'a fine serie la persona inserita è selezionata nell\'elenco');
  const nTot = await ev(() => window.__tesseract.S.persone.length);
  await ev(() => window.__tesseract.annullaDati());
  c.ok(await ev(n => window.__tesseract.S.persone.length === n - 1, nTot), 'Ctrl+Z annulla un solo salvataggio della serie');
  await ev(() => window.__tesseract.annullaDati());
  c.ok(await ev(() => !window.__tesseract.S.persone.some(x => x.nome === 'Carla')) && await ev(() => window.__tesseract.S.persone.some(x => x.nome === 'Elsa')), 'gli altri salvataggi restano annullabili uno per volta');
  c.ok(await ev(() => window.__tesseract.S.registro.filter(r => /Inserimento rapido/.test(r.m)).length >= 4), 'una voce di registro per salvataggio');

  // ---- Esc e Annulla: con dati scritti chiede conferma ----
  await page.click('#f-nuovo');
  await page.keyboard.type('Bozza');
  await page.keyboard.press('Escape');
  c.ok(await ev(() => !!document.getElementById('ins-w')) && /dati non salvati/.test(await msg()), 'Esc con dati scritti: chiede conferma');
  await page.keyboard.press('Escape');
  c.ok(await ev(() => !document.getElementById('ins-w') && !window.__tesseract.S.persone.some(x => x.cognome === 'Bozza')), 'seconda pressione: chiude senza salvare');
  await page.click('#f-nuovo');
  await page.keyboard.press('Escape');
  c.ok(await ev(() => !document.getElementById('ins-w')), 'Esc con la maschera vuota: chiude subito');

  // ---- Il completamento dell'indirizzo non tocca la persona selezionata ----
  const sel = await ev(() => { const T = window.__tesseract, p = T.S.persone[0]; T.S.selId = p.id; return [p.id, p.lat, p.lng, p.indirizzo]; });
  await page.click('#f-nuovo');
  await ev(() => { const i = document.querySelector('#ins-w [data-c="indirizzo"]'); i.focus(); i.value = 'Via Ignota 7'; const T = window.__tesseract; T.acMostra(i, [{ t: 'Via Ignota, 20100 Milano', lat: 1.5, lng: 2.5 }]); T.acScegli(0); });
  const dopo = await ev(() => ({ v: document.querySelector('#ins-w [data-c="indirizzo"]').value, g: document.querySelector('#ins-w [data-c="indirizzo"]')._geo, p: (p => [p.id, p.lat, p.lng, p.indirizzo])(window.__tesseract.S.byId.get(window.__tesseract.S.selId)) }));
  c.ok(dopo.v === 'Via Ignota 7, 20100 Milano' && dopo.g === null, 'completamento: il civico digitato resta nel testo; posizione non assegnata (solo via): ' + dopo.v);
  c.ok(JSON.stringify(dopo.p) === JSON.stringify(sel), 'completamento: la persona selezionata non è toccata');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
