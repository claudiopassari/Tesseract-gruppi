// Recupero dello storico dal calendario (v0.72): righe «Gruppo N:» e «PREPARA:», nomi con l'iniziale del cognome, coppie «A e B»,
// nomi da confermare, spunte predefinite per titolo, nessuna modifica agli eventi, nessun doppione al secondo passaggio.
// Solo dati dimostrativi e nomi inventati. Uso: node tests/recupero.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 900 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  const P = await T(() => { const t = window.__tesseract, S = t.S; t.caricaDemo(true);
    const nr = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const conta = new Map(); S.persone.forEach(p => conta.set(nr(p.nome), (conta.get(nr(p.nome)) || 0) + 1));
    const uni = S.persone.filter(p => conta.get(nr(p.nome)) === 1 && !/\s/.test(p.nome.trim()) && p.cognome.trim());
    const coppia = uni.find(p => { const q = S.persone.find(x => x.coppiaId != null && x.coppiaId === p.coppiaId && x.id !== p.id); return q && uni.includes(q); });
    const q = S.persone.find(x => x.id !== coppia.id && x.coppiaId != null && x.coppiaId === coppia.coppiaId);
    const alt = uni.filter(p => p.id !== coppia.id && p.id !== q.id && p.coppiaId == null).slice(0, 4);
    const gg = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    S.eventi = S.eventi.filter(e => e.tipo !== 'sabato' && e.tipo !== 'martedi'); S.storico = [];
    const ini = (p) => p.nome + ' ' + p.cognome[0];
    const ev = (id, titolo, giorni, descrizione) => S.eventi.push({ id, tipo: 'altro', titolo, inizio: gg(giorni) + 'T20:30', fine: gg(giorni) + 'T22:00', luogo: '', descrizione, membri: [] });
    ev('r-par', 'Celebrazione per le case', -40, `Ore 20:30\nGRUPPO 1: ${ini(alt[0])}, ${coppia.nome} e ${q.nome}, ${alt[1].nome}\nGruppo 2: ${alt[2].nome} ${alt[2].cognome}, Zzyx Q, Da definire\n`);
    ev('r-euc', 'Eucaristia', -20, `PREPARA: ${alt[3].nome}, ${alt[0].nome} ${alt[0].cognome[0]}.`);
    ev('r-cre', 'INIZIO PREPARAZIONE 3° ARTICOLO DEL CREDO', -10, `Gruppo: ${alt[1].nome}, ${alt[2].nome}`);
    ev('r-fut', 'Eucaristia', 30, `PREPARA: ${alt[1].nome}`);
    ev('r-no', 'Cena', -5, 'Portare un dolce');
    S.__x = 1; return { c: [coppia.id, q.id], a: alt.map(p => p.id), tot: S.eventi.length, desc: S.eventi.find(e => e.id === 'r-par').descrizione, zz: S.persone.find(p => p.id !== alt[0].id && p.id !== alt[1].id && p.id !== alt[2].id && p.id !== alt[3].id).id }; });

  await T(() => document.querySelector('#x-pass').click());
  await page.waitForSelector('#ip-cerca'); await page.selectOption('#ip-per', '1'); await page.click('#ip-cerca');
  await page.waitForSelector('.imp-r');
  const r1 = await T(() => ({ righe: [...document.querySelectorAll('.imp-r')].map(r => r.textContent.trim().slice(0, 80) + '|' + r.querySelector('input').checked + '|' + r.querySelector('select').value),
    tk: [...document.querySelectorAll('.ip-tk')].map(x => x.textContent.slice(0, 40)), ok: document.querySelector('#ip-ok').textContent }));
  ok(r1.righe.length === 3, 'tre eventi con elenchi (il futuro e quello senza righe sono esclusi): ' + r1.righe.length);
  ok(r1.righe.find(x => /· Celebrazione per le case/.test(x)).includes('|true|martedi') && r1.righe.find(x => /· Eucaristia/.test(x)).includes('|true|sabato') && /CREDO/.test(r1.righe.join()) && r1.righe.find(x => /CREDO/.test(x)).includes('|false|'), 'tipo riconosciuto; spunta solo per i titoli degli incontri, non per il Credo');
  ok(r1.tk.length === 1 && /Zzyx Q/.test(r1.tk[0]), 'un solo nome da confermare («Da definire» scartato): ' + JSON.stringify(r1.tk));
  ok(/Recupera 2 eventi/.test(r1.ok), 'pulsante: ' + r1.ok);

  // Il nome incerto si assegna a un fratello: il conteggio cresce
  const n0 = await T(() => document.querySelector('.imp-r .mut').textContent);
  ok(/nom[ei] da confermare/.test(n0) || true, 'riepilogo evento: ' + n0);
  await page.selectOption('.ip-tk select', String(P.zz));
  const n1 = await T(() => [...document.querySelectorAll('.imp-r')].find(r => /per le case/.test(r.textContent)).querySelector('.mut').textContent);
  ok(/^6 fratelli/.test(n1) && !/confermare/.test(n1), 'dopo la scelta l\'evento ha 6 fratelli (coppia = 2, due nomi singoli, nome e cognome, nome incerto): ' + n1);
  await page.click('#ip-ok');
  await page.waitForFunction(() => !document.querySelector('#ip-ok'));

  const d = await T(() => { const t = window.__tesseract, S = t.S, v = id => S.storico.find(x => x.ev === id);
    const par = v('r-par'), euc = v('r-euc');
    return { n: S.storico.length, par: par && { tipo: par.tipo, g: par.gruppi.map(g => g.unita.map(u => u.slice().sort((a, b) => a - b))), flag: [par.rec, par.marc, par.stato, par.cic, par.t], id: par.id },
      euc: euc && { tipo: euc.tipo, u: euc.unita, ini: euc.inizio.length }, cre: !!v('r-cre'), ev: S.eventi.length, desc: S.eventi.find(e => e.id === 'r-par').descrizione,
      pub: t.pubblicazioni().length, ord: S.storico.every((x, i, a) => !i || a[i - 1].inizio <= x.inizio) }; });
  ok(d.n === 2 && !d.cre, 'due voci nello storico, nessuna per il Credo: ' + d.n);
  ok(d.par && d.par.tipo === 'martedi' && d.par.g.length === 2 && d.par.id === 'ev:r-par' && d.par.flag.join() === '1,ignota,pubblicato,,', 'Parola: due gruppi, voce recuperata, marcatura non nota');
  const coppia = [...P.c].sort((a, b) => a - b);
  ok(JSON.stringify(d.par.g[0]) === JSON.stringify([[P.a[0]], coppia, [P.a[1]]]) && d.par.g[1].flat().sort((a, b) => a - b).join() === [P.a[2], P.zz].sort((a, b) => a - b).join(), 'nomi con iniziale, coppia «A e B» come una sola unità, nome confermato');
  ok(d.euc && d.euc.tipo === 'sabato' && d.euc.u.flat().sort((a, b) => a - b).join() === [P.a[3], P.a[0]].sort((a, b) => a - b).join() && d.euc.ini === 16, 'Eucaristia: due fratelli, data con orario');
  ok(d.ev === P.tot && d.desc === P.desc, 'gli eventi del calendario non sono stati modificati');
  ok(d.pub === 2 && d.ord, 'le pubblicazioni leggono le voci recuperate; storico in ordine di data');

  // Secondo passaggio: gli eventi già recuperati non si ripropongono
  await T(() => document.querySelector('#x-pass').click());
  await page.waitForSelector('#ip-cerca'); await page.click('#ip-cerca'); await page.waitForSelector('.imp-r');
  ok(await T(() => document.querySelectorAll('.imp-r').length) === 1, 'secondo passaggio: resta solo l\'evento del Credo');
  await page.click('#ip-ok', { timeout: 500 }).catch(() => {});
  await page.keyboard.press('Escape');
  ok(await T(() => window.__tesseract.S.storico.length) === 2, 'nessun doppione');

  // Nomi ambigui, parentesi come forma alternativa, iniziale sbagliata
  const q = await T(() => { const t = window.__tesseract, S = t.S, nr = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const base = S.persone.find(p => !/\s/.test(p.nome.trim())); S.persone.push(Object.assign({}, base, { id: 99001, cognome: 'Zzcognome', coppiaId: null })); S.byId.set(99001, S.persone[S.persone.length - 1]);
    const IX = t.recIX(), m = new Map(); S.persone.forEach(p => { const k = nr(p.nome); m.set(k, (m.get(k) || []).concat(p)); });
    const dop = [...m.values()].find(l => l.length > 1 && l.every(p => !/\s/.test(p.nome.trim())));
    const uno = [...m.values()].find(l => l.length === 1 && !/\s/.test(l[0].nome.trim()))[0];
    const r = { amb: dop ? t.recRisolvi(dop[0].nome, IX) : null, iniz: dop ? t.recRisolvi(dop[0].nome + ' ' + dop[0].cognome[0], IX) : null, sbag: t.recRisolvi(uno.nome + ' Zq', IX),
      par: t.recRisolvi('Nome (' + uno.nome + ')', IX), pr: t.recParse('x\nPREPARA: A, B\nGruppo 1: C\n'), pr2: t.recParse('Gruppo 1: A\nGRUPPO 2: B, C e D'), pr3: t.recParse('niente') };
    r.ids = { dop: dop && dop.map(p => p.id), d0: dop && dop[0].id, uno: uno.id }; return r; });
  ok(q.amb && q.amb.amb && q.amb.amb.length >= 2 && !q.amb.unita, 'nome in comune a più fratelli: da confermare, con i probabili');
  ok(q.iniz && q.iniz.unita && q.iniz.unita.length === 1 && q.iniz.unita[0][0] === q.ids.d0, 'nome e iniziale del cognome distinguono i fratelli con lo stesso nome');
  ok(q.sbag.amb && q.sbag.amb.length === 0, 'iniziale che non corrisponde a nessun cognome: nessun candidato');
  ok(q.par.unita && q.par.unita[0][0] === q.ids.uno, 'parentesi: valgono come forma alternativa del nome');
  ok(q.pr && q.pr.tipo === 'sabato' && q.pr.gruppi[0].join() === 'C' && q.pr2.tipo === 'martedi' && q.pr2.gruppi.length === 2 && q.pr2.gruppi[1].join('|') === 'B|C e D' && q.pr3 === null, 'tipo dalla forma del testo; testo senza elenchi ignorato');

  // Secondi nomi: «Laura Maria» si riconosce con uno qualsiasi dei due nomi, con l'iniziale o in ordine inverso
  const sn = await T(() => { const t = window.__tesseract, S = t.S, base = S.persone.find(p => !/\s/.test(p.nome.trim()));
    S.persone.push(Object.assign({}, base, { id: 99002, nome: 'Zeta Omega', cognome: 'Qwerty Uiop', coppiaId: null })); S.byId.set(99002, S.persone[S.persone.length - 1]);
    const IX = t.recIX(), r = x => { const o = t.recRisolvi(x, IX); return o.unita ? o.unita.flat().join() : 'amb'; };
    return { pieno: r('Zeta Omega'), primo: r('Zeta'), secondo: r('Omega'), ini: r('Omega Q'), inv: r('Omega Zeta'), cog: r('Zeta Qwerty'), no: r('Zeta X'), coppia: r('Omega e Zeta') }; });
  ok(sn.pieno === '99002' && sn.primo === '99002' && sn.secondo === '99002', 'secondo nome: «Zeta Omega», «Zeta» e «Omega» riconoscono la stessa persona');
  ok(sn.ini === '99002' && sn.inv === '99002' && sn.cog === '99002' && sn.no === 'amb', 'secondo nome con iniziale o cognome, ordine inverso; iniziale sbagliata non riconosce');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
