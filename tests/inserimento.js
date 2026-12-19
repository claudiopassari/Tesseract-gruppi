// v0.65: maschera di inserimento a passi («+ Nuovo»). Solo dati dimostrativi; nessuna rete.
'use strict';
const { contatore, apri, esegui, versoElenco } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  await versoElenco(page);
  const ev = (f, a) => page.evaluate(f, a);
  const n0 = await ev(() => window.__tesseract.S.persone.length);
  const riempi = async o => { for (const [k, v] of Object.entries(o)) await page.fill(`#ins-w [data-c="${k}"]`, v); };
  const msg = () => ev(() => { const e = document.getElementById('ins-e'); return e.hidden ? '' : e.textContent; });
  const campi = () => ev(() => [...document.querySelectorAll('#ins-body [data-c]')].map(x => x.dataset.c).join(','));
  const avanti = () => page.click('#ins-w [data-a="avanti"]');
  const lista = () => ev(() => [...document.querySelectorAll('#ins-l li')].map(x => x.textContent));

  // ---- Apertura: prima la scelta Famiglia o Singolo ----
  await page.click('#f-nuovo');
  c.ok(await ev(() => !!document.getElementById('ins-w')), '«+ Nuovo» apre la maschera');
  c.ok(await ev(() => document.querySelectorAll('#ins-body [data-s]').length === 2 && document.querySelectorAll('#ins-body [data-c]').length === 0), 'primo passo: solo la scelta Famiglia o Singolo');
  c.ok(await ev(() => document.querySelectorAll('.modal.ntf, #np-n').length === 0), 'la vecchia finestra «Nuova persona» non si apre');
  c.ok(await ev(() => /Nessuno ancora/.test(document.getElementById('ins-l').textContent)), 'colonna degli inseriti: vuota all\'inizio');

  // ---- Famiglia: comuni, marito, moglie, figli, riepilogo ----
  await page.click('#ins-body [data-s="fam"]');
  c.ok(await campi() === 'fam_cognome,indirizzo,casa,auto', 'passo 1: dati comuni ' + await campi());
  c.ok(await ev(() => document.activeElement.dataset.c === 'fam_cognome'), 'il primo campo ha il fuoco');
  await avanti();
  c.ok(/cognome della famiglia/.test(await msg()), 'senza cognome: non si prosegue');
  await riempi({ fam_cognome: 'Provetti', indirizzo: 'Via Prova 1, Città' });
  await avanti();
  c.ok(await campi() === 'm_nome,m_tel,m_nasc', 'passo 2: marito');
  await riempi({ m_nome: 'Aldo', m_tel: '3331112233', m_nasc: '31/02/1980' });
  await avanti();
  c.ok(/Data di nascita/.test(await msg()) && await campi() === 'm_nome,m_tel,m_nasc', 'data non valida: si resta nel passo, con il messaggio');
  await riempi({ m_nasc: '12/03/1980' });
  await avanti();
  c.ok(await campi() === 'f_nome,f_cognome,f_tel,f_nasc', 'passo 3: moglie');
  await riempi({ f_nome: 'Bruna', f_nasc: '05/06/1982' });
  await avanti();
  c.ok(await campi() === '' && /Ci sono figli/.test(await ev(() => document.getElementById('ins-body').textContent)) && await ev(() => !!document.querySelector('[data-a="figlio"]') && !!document.querySelector('[data-a="avanti"]')), 'passo 4: non si apre un figlio vuoto, chiede «Ci sono figli?» con «Aggiungi un figlio» e «Avanti»');
  await page.click('#ins-w [data-a="figlio"]');
  c.ok(await campi() === 'c_nome,c_nasc' && await ev(() => !!document.querySelector('#ins-w .dtf [data-dtb]')), 'Aggiungi un figlio: nome e data, la data con il calendario');
  await riempi({ c_nome: 'Carlo', c_nasc: '01/01/2015' });
  await page.click('#ins-w [data-a="fsalva"]');
  c.ok(await ev(() => /Già indicati:.*Carlo \(01\/01\/2015\)/.test(document.getElementById('ins-body').textContent) && /altro/.test(document.getElementById('ins-body').textContent)), 'figlio registrato: torna la domanda «Vuoi aggiungerne un altro?»');
  await page.click('#ins-w [data-a="figlio"]');
  await riempi({ c_nome: 'Dora' });
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await avanti();
  c.ok(await ev(() => /Carlo/.test(document.getElementById('ins-body').textContent) && /Dora/.test(document.getElementById('ins-body').textContent) && !!document.querySelector('[data-a="altro"]')), 'riepilogo con entrambi i figli e i due comandi di salvataggio');
  c.ok(await ev(n => window.__tesseract.S.persone.length === n, n0), 'nulla è stato salvato prima della conferma');

  // ---- Salva e aggiungi un altro: si torna alla scelta ----
  await page.click('#ins-w [data-a="altro"]');
  const a = await ev(n => { const S = window.__tesseract.S, ps = S.persone.slice(); const m = ps.find(p => p.nome === 'Aldo' && p.cognome === 'Provetti'), f = ps.find(p => p.nome === 'Bruna');
    return { n: ps.length - n, coppia: !!m && !!f && m.coppiaId != null && m.coppiaId === f.coppiaId, ses: m && m.sesso + f.sesso, f: f && [f.cognome, f.indirizzo, f.figli, f.casa, f.auto, f.nasc], m: m && [m.tel, m.nasc] }; }, n0);
  c.ok(a.n === 2 && a.coppia && a.ses === 'MF', 'famiglia: due persone in coppia ' + JSON.stringify(a));
  c.ok(JSON.stringify(a.f) === JSON.stringify(['Provetti', 'Via Prova 1, Città', 'Carlo (01/01/2015), Dora', true, true, '05/06/1982']), 'dati comuni e figli su entrambi: ' + JSON.stringify(a.f));
  c.ok(a.m[0] === '3331112233' && a.m[1] === '12/03/1980', 'telefono e nascita del marito');
  c.ok(await ev(() => !!document.getElementById('ins-w') && document.querySelectorAll('#ins-body [data-s]').length === 2), 'dopo «Salva e aggiungi un altro» si torna alla scelta Famiglia o Singolo');
  c.ok((await lista()).length === 1 && /Aldo e Bruna Provetti|Aldo Provetti e Bruna Provetti/.test((await lista())[0]) && /2 figli/.test((await lista())[0]), 'colonna degli inseriti: la famiglia salvata ' + JSON.stringify(await lista()));

  // ---- Famiglia con la sola moglie; Invio passa al campo successivo; Indietro conserva ----
  await page.keyboard.press('f');
  c.ok(await campi() === 'fam_cognome,indirizzo,casa,auto', 'tasto F: sceglie Famiglia');
  await page.keyboard.type('Seriali'); await page.keyboard.press('Enter');
  c.ok(await ev(() => document.activeElement.dataset.c === 'indirizzo'), 'Invio: passa al campo successivo');
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
  c.ok(await campi() === 'm_nome,m_tel,m_nasc', 'Invio sull\'ultimo campo: passo successivo');
  await avanti();
  await avanti();
  c.ok(/almeno il nome/.test(await msg()), 'né marito né moglie: non si prosegue');
  await page.fill('#ins-w [data-c="f_nome"]', 'Elsa');
  await page.click('#ins-w [data-a="indietro"]');
  await page.click('#ins-w [data-a="avanti"]');
  c.ok(await ev(() => document.querySelector('[data-c="f_nome"]').value === 'Elsa'), 'Indietro e Avanti conservano i dati');
  await avanti();
  await avanti();
  c.ok(await ev(() => !!document.querySelector('[data-a="salva"]')), 'senza figli si arriva al riepilogo');
  await page.keyboard.press('Control+Enter');
  c.ok(await ev(() => { const p = window.__tesseract.S.persone.find(x => x.nome === 'Elsa'); return !!p && p.cognome === 'Seriali' && p.coppiaId == null && p.sesso === 'F' && p.figli === ''; }), 'Ctrl+Invio nel riepilogo: salva; solo la moglie, senza coppia');
  c.ok((await lista()).length === 2, 'colonna degli inseriti: due voci');

  // ---- Singolo: un solo fratello ----
  await page.click('#ins-body [data-s="sing"]');
  c.ok(await campi() === 's_nome,s_cognome,s_sesso,s_tel,s_nasc,indirizzo,casa,auto', 'Singolo: dati di un solo fratello');
  await avanti();
  c.ok(/Nome e cognome/.test(await msg()), 'singolo senza nome: non si prosegue');
  await riempi({ s_nome: 'Carla', s_cognome: 'Soli' });
  await page.selectOption('#ins-w [data-c="s_sesso"]', 'F');
  await avanti();
  c.ok(await ev(() => /Ci sono figli/.test(document.getElementById('ins-body').textContent)), 'il singolo ha il passo dei figli (può essere vedovo)');
  await page.click('#ins-w [data-a="figlio"]');
  await riempi({ c_nome: 'Gino', c_nasc: '03/04/2010' });
  await page.click('#ins-w [data-a="fsalva"]');
  await avanti();
  await page.click('#ins-w [data-a="altro"]');
  c.ok(await ev(() => { const p = window.__tesseract.S.persone.find(x => x.nome === 'Carla'); return !!p && p.coppiaId == null && p.sesso === 'F' && p.casa && p.auto && p.figli === 'Gino (03/04/2010)'; }), 'singolo salvato, senza coppia, con il figlio');

  // ---- Nessun controllo dei doppioni nella maschera; la proposta di unione arriva dopo ----
  await page.click('#ins-body [data-s="sing"]');
  await riempi({ s_nome: 'Carla', s_cognome: 'Soli' });
  await avanti();
  await avanti();
  await page.click('#ins-w [data-a="salva"]');
  c.ok(await ev(() => !document.getElementById('ins-w') && window.__tesseract.S.persone.filter(x => x.nome === 'Carla').length === 2), 'doppione: nessun blocco né conferma, inserito e maschera chiusa');
  await page.waitForTimeout(900);
  c.ok(await ev(() => window.__tesseract.UN.prop.length >= 1 && window.__tesseract.daFare().some(x => x.id === 'unioni')), 'doppione inserito: proposta di unione tra le cose da fare');

  // ---- Fine serie: la lista mostra l'ultimo inserito; ogni salvataggio è annullabile ----
  c.ok(await ev(() => { const T = window.__tesseract, p = T.S.persone.filter(x => x.nome === 'Carla').pop(); return T.S.selId === p.id && !!document.querySelector(`#f-tab tr[data-id="${p.id}"]`); }), 'a fine serie la persona inserita per ultima è selezionata nella lista');
  const nTot = await ev(() => window.__tesseract.S.persone.length);
  await ev(() => window.__tesseract.annullaDati());
  c.ok(await ev(n => window.__tesseract.S.persone.length === n - 1, nTot), 'Ctrl+Z annulla un solo salvataggio della serie');
  await ev(() => window.__tesseract.annullaDati());
  c.ok(await ev(() => !window.__tesseract.S.persone.some(x => x.nome === 'Carla')) && await ev(() => window.__tesseract.S.persone.some(x => x.nome === 'Elsa')), 'gli altri salvataggi restano annullabili uno per volta');
  c.ok(await ev(() => window.__tesseract.S.registro.filter(r => /Inserimento: /.test(r.m)).length >= 4), 'una voce di registro per salvataggio');

  // ---- Esc e Chiudi: con dati scritti chiede conferma ----
  await page.click('#f-nuovo');
  await page.keyboard.press('f');
  await page.keyboard.type('Bozza');
  await page.keyboard.press('Escape');
  c.ok(await ev(() => !!document.getElementById('ins-w')) && /dati non salvati/.test(await msg()), 'Esc con dati scritti: chiede conferma');
  await page.keyboard.press('Escape');
  c.ok(await ev(() => !document.getElementById('ins-w') && !window.__tesseract.S.persone.some(x => x.cognome === 'Bozza')), 'seconda pressione: chiude senza salvare');
  await page.click('#f-nuovo');
  c.ok(await ev(() => /Nessuno ancora/.test(document.getElementById('ins-l').textContent)), 'una nuova sessione riparte con la colonna vuota');
  await page.keyboard.press('Escape');
  c.ok(await ev(() => !document.getElementById('ins-w')), 'Esc senza dati: chiude subito');

  // ---- v0.65.4: singolo e «Salva e unisci come famiglia…» (elenco con ricerca, non una tendina) ----
  await page.click('#f-nuovo'); await page.click('#ins-body [data-s="sing"]');
  await riempi({ s_nome: 'Dario', s_cognome: 'Provola' });
  await page.selectOption('#ins-w [data-c="s_sesso"]', 'M');
  await avanti(); await avanti();
  c.ok(await ev(() => !!document.querySelector('#ins-w [data-a="famiglia"]') && /unisci come famiglia/i.test(document.querySelector('[data-a="famiglia"]').textContent)), 'singolo: nel riepilogo c\'è «Salva e unisci come famiglia…»');
  await page.click('#ins-w [data-a="famiglia"]');
  c.ok(await ev(() => !!document.querySelector('.fam-w') && document.querySelectorAll('.fam-r, .fm-r').length > 1 && !document.querySelector('.fam-w select')), 'si apre l\'elenco dei fratelli disponibili, visibile per intero e senza tendina');
  c.ok(await ev(() => { const T = window.__tesseract; return [...document.querySelectorAll('.fm-r')].every(r => { const q = T.S.byId.get(+r.dataset.id); return q.coppiaId == null && q.sesso !== 'M'; }); }), 'elenco: solo fratelli non in famiglia e di sesso opposto o non indicato');
  c.ok(await ev(() => document.getElementById('fm-ok').disabled), '«Unisci come famiglia» disattivo finché non si sceglie');
  await page.fill('#fm-q', 'costa');
  c.ok(await ev(() => [...document.querySelectorAll('.fm-r')].filter(r => !r.hidden).length === 1), 'la ricerca restringe l\'elenco');
  await page.click('.fm-r:not([hidden])');
  await page.click('#fm-ok');
  await page.waitForTimeout(150);
  c.ok(await ev(() => { const T = window.__tesseract, d = T.S.persone.find(x => x.nome === 'Dario'), p = T.S.persone.find(x => x.cognome === 'Costa'); return !!d && !!p && d.coppiaId != null && d.coppiaId === p.coppiaId; }), 'famiglia formata con la persona scelta');
  c.ok(await ev(() => window.__tesseract.S.registro.some(r => /Famiglia formata: /.test(r.m))), 'voce di registro «Famiglia formata»');
  await ev(() => window.__tesseract.annullaDati());
  c.ok(await ev(() => { const d = window.__tesseract.S.persone.find(x => x.nome === 'Dario'); return !!d && d.coppiaId == null; }), 'Ctrl+Z toglie la famiglia ma lascia il singolo inserito');
  // Dalla scheda: lo stesso elenco.
  await ev(() => { const T = window.__tesseract, d = T.S.persone.find(x => x.nome === 'Dario'); T.S.selId = d.id; T.rendiDettaglio && T.rendiDettaglio(); });
  const bt = await page.locator('[data-act="unisci"]').count();
  c.ok(bt >= 1 && await page.locator('#d-part').count() === 0, 'scheda: «Unisci come famiglia…» al posto della tendina ' + bt);

  // ---- Il completamento dell'indirizzo non tocca la persona selezionata ----
  const sel = await ev(() => { const T = window.__tesseract, p = T.S.persone[0]; T.S.selId = p.id; return [p.id, p.lat, p.lng, p.indirizzo]; });
  await page.click('#f-nuovo'); await page.click('#ins-body [data-s="sing"]');
  await ev(() => { const i = document.querySelector('#ins-w [data-c="indirizzo"]'); i.focus(); i.value = 'Via Ignota 7'; const T = window.__tesseract; T.acMostra(i, [{ t: 'Via Ignota, 20100 Milano', lat: 1.5, lng: 2.5 }]); T.acScegli(0); });
  const dopo = await ev(() => ({ v: document.querySelector('#ins-w [data-c="indirizzo"]').value, g: document.querySelector('#ins-w [data-c="indirizzo"]')._geo, p: (p => [p.id, p.lat, p.lng, p.indirizzo])(window.__tesseract.S.byId.get(window.__tesseract.S.selId)) }));
  c.ok(dopo.v === 'Via Ignota 7, 20100 Milano' && dopo.g === null, 'completamento: il civico digitato resta nel testo; posizione non assegnata (solo via): ' + dopo.v);
  c.ok(JSON.stringify(dopo.p) === JSON.stringify(sel), 'completamento: la persona selezionata non è toccata');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  // ---- v0.88.1: aperta più volte, ogni conferma inserisce una sola volta (prima i gestori si sommavano) ----
  for (let k = 0; k < 3; k++) {
    await page.click('#f-nuovo');
    await page.waitForSelector('#ins-w');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('ins-w'));
  }
  await page.click('#f-nuovo');
  await page.click('#ins-body [data-s="sing"]');
  await riempi({ s_nome: 'Unico', s_cognome: 'Volta' });
  await avanti(); await avanti();
  await page.click('#ins-w [data-a="altro"]');
  c.ok(await ev(() => window.__tesseract.S.persone.filter(x => x.cognome === 'Volta').length === 1), 'quarta apertura: il singolo è inserito una sola volta');
  await page.click('#ins-body [data-s="fam"]');
  await riempi({ fam_cognome: 'Doppietti' }); await avanti();
  await riempi({ m_nome: 'Ugo' }); await avanti();
  await riempi({ f_nome: 'Ada' }); await avanti(); await avanti();
  await page.click('#ins-w [data-a="salva"]');
  const cp = await ev(() => window.__tesseract.S.persone.filter(x => x.cognome === 'Doppietti').map(x => x.nome + ' ' + x.cognome));
  c.ok(cp.length === 2, 'e la coppia una sola volta ' + JSON.stringify(cp));
  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
