// Presenti attesi del gruppo (v0.98, prima frequenza media), targhette per persona e sigle dei nomi (v0.67.1). Solo dati dimostrativi; i nomi usati qui sono
// di fantasia e sostituiscono quelli dimostrativi solo in memoria. Uso: node tests/frequenza.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => window.__tesseract.caricaDemo(true));
  await T(() => window.__tesseract.mostra('sorteggio'));

  // ---- Sigle ----
  const sg = await T(() => {
    const { S, sigla, attiva } = window.__tesseract, att = S.persone.filter(p => p.livello >= 1);
    att.forEach(p => { p.nome = 'N' + p.id; p.cognome = 'C' + p.id; p.nasc = ''; });
    const imp = (i, n, cg, nasc) => { att[i].nome = n; att[i].cognome = cg; att[i].nasc = nasc || ''; return att[i]; };
    const r = {
      rossi: imp(0, 'Marco', 'Rossi'), rossini: imp(1, 'Marco', 'Rossini'), conti: imp(2, 'Paola', 'Conti'), colombo: imp(3, 'Paola', 'Colombo'),
      del: imp(4, 'Luca', 'De Luca'), der: imp(5, 'Luca', 'De Rosa'), n78: imp(6, 'Anna', 'Neri', '12/03/1978'), n85: imp(7, 'Anna', 'Neri', '1985-05-01'),
      o1: imp(8, 'Ugo', 'Verdi'), o2: imp(9, 'Ugo', 'Verdi'), pietro: imp(10, 'Pietro', 'Galli'), mg: imp(11, 'Maria Grazia', 'Fabbri'), mg2: imp(12, 'Maria Grazia', 'Ferri'),
    };
    const ina = S.persone.find(p => p.livello < 1); if (ina) { ina.nome = 'Pietro'; ina.cognome = 'Bianchi'; }
    const o = {}; Object.keys(r).forEach(k => { o[k] = sigla(r[k]); }); o.ina = ina ? sigla(ina) : null; o.haIna = !!ina; o.o1Prima = r.o1.id < r.o2.id;
    return o;
  });
  ok(sg.pietro === 'Pietro', 'nome unico: solo il nome ' + sg.pietro);
  ok(!sg.haIna || sg.ina === 'Pietro Bianchi', 'chi non è attivo non costringe ad abbreviare e resta con il nome completo ' + sg.ina);
  ok(sg.conti === 'Paola Con.' && sg.colombo === 'Paola Col.', 'stesso nome: le lettere del cognome che servono ' + sg.conti + ' / ' + sg.colombo);
  ok(sg.rossi === 'Marco Rossi' && sg.rossini === 'Marco Rossin.', 'cognome che è l\'inizio di un altro: cognome intero ' + sg.rossi + ' / ' + sg.rossini);
  ok(sg.del === 'Luca De L.' && sg.der === 'Luca De R.', 'cognome con spazio: nessuna sigla tronca sullo spazio ' + sg.del + ' / ' + sg.der);
  ok(sg.n78 === 'Anna Neri ’78' && sg.n85 === 'Anna Neri ’85', 'omonimi: anno di nascita ' + sg.n78 + ' / ' + sg.n85);
  ok((sg.o1Prima ? [sg.o1, sg.o2] : [sg.o2, sg.o1]).join('|') === 'Ugo Verdi (1)|Ugo Verdi (2)', 'omonimi senza anno: numero progressivo ' + sg.o1 + ' / ' + sg.o2);
  ok(sg.mg === 'Maria Grazia Fa.' && sg.mg2 === 'Maria Grazia Fe.', 'nome composto intero ' + sg.mg);
  // Ricalcolo a ogni modifica dell'elenco: un secondo Pietro attivo cambia la sigla del primo.
  const ric = await T(() => { const { S, sigla } = window.__tesseract, att = S.persone.filter(p => p.livello >= 1), p = att.find(x => x.nome === 'Pietro'), q = att.find(x => x.nome === 'N' + x.id);
    q.nome = 'Pietro'; q.cognome = 'Mori'; const a = sigla(p), b = sigla(q); q.nome = 'N' + q.id; q.cognome = 'C' + q.id; return [a, b, sigla(p)]; });
  ok(ric[0] === 'Pietro G.' && ric[1] === 'Pietro M.' && ric[2] === 'Pietro', 'sigle ricalcolate quando cambia l\'elenco ' + JSON.stringify(ric));

  // ---- Targhette per persona ----
  await page.click('#b-go'); const q = await page.waitForSelector('#host [data-r="si"]', { timeout: 500 }).catch(() => null); if (q) await q.click();
  await page.waitForFunction(() => window.__tesseract.S.board.sab);
  const tg = await T(() => {
    const { S, sigla } = window.__tesseract, chips = [...document.querySelectorAll('#b-sab .uchip')];
    const cop = chips.find(ch => { const u = S.board.sab.cont[+ch.dataset.ci].unita[+ch.dataset.ui]; return u.length === 2; });
    const sin = chips.find(ch => { const u = S.board.sab.cont[+ch.dataset.ci].unita[+ch.dataset.ui]; return u.length === 1; });
    // v0.78.1: nella coppia il marito precede la moglie.
    const ru = ch => { const l = S.board.sab.cont[+ch.dataset.ci].unita[+ch.dataset.ui].map(id => S.persone.find(p => p.id === id)); return l.length === 2 && l[0].sesso === 'F' && l[1].sesso === 'M' ? l.reverse() : l; };
    const info = ch => { if (!ch) return null; const ps = ru(ch); return { righe: ch.querySelectorAll('.upr').length, nomi: [...ch.querySelectorAll('.upr .unm')].map(x => x.textContent), sig: ps.map(sigla),
      sesso: [...ch.querySelectorAll('.upr')].map(r => (r.querySelector('.sx') || {}).textContent || ''), barre: ch.querySelectorAll('.upr .fq').length,
      tip: ch.getAttribute('data-tip') || ch.title, full: ps.map(p => p.nome + ' ' + p.cognome), ruoli: [...ch.querySelectorAll('.upr')].map(r => [...r.querySelectorAll('.bd')].map(b => b.textContent).join(',')),
      ruoliP: ps.map(p => Object.keys(p.ruoli).filter(k => p.ruoli[k]).length) }; };
    return { cop: info(cop), sin: info(sin) };
  });
  ok(tg.cop && tg.cop.righe === 2 && JSON.stringify(tg.cop.nomi) === JSON.stringify(tg.cop.sig), 'coppia: due righe, una per coniuge, con le sigle ' + JSON.stringify(tg.cop && tg.cop.nomi));
  ok(tg.cop && tg.cop.sesso.every(x => /♂|♀/.test(x)) && tg.cop.barre === 2, 'coppia: simbolo del sesso e stanghette per ciascuno');
  ok(tg.cop && tg.cop.full.every(n => tg.cop.tip.includes(n.trim())), 'coppia: nomi completi nella descrizione al passaggio');
  ok(tg.sin && tg.sin.righe === 1 && tg.sin.barre === 1, 'singolo: una riga');
  ok(await T(() => !document.querySelector('#b-sab .uchip .un > small .bd')), 'ruoli non più uniti per famiglia: stanno nella riga di ciascuno');

  // ---- Presenti attesi del gruppo ----
  const imposta = async (lg, lc) => T(([g, cm]) => { const { S, rendiBoard } = window.__tesseract, ids = new Set(S.board.sab.cont[0].unita.flat());
    S.persone.forEach(p => { if (p.livello >= 1) p.livello = ids.has(p.id) ? g : cm; }); rendiBoard('sab');
    const b = document.querySelector('#b-sab .col.c0 .fmg'); return b ? { cls: b.className, t: b.textContent, tip: b.getAttribute('data-tip') || b.title } : null; }, [lg, lc]);
  // v0.98: presenti attesi (Assiduo 95%, Regolare 75%, Saltuario 45%, Occasionale 15%): verde dal 65%, giallo dal 50%, rosso sotto o sotto 3.
  let f = await imposta(1, 3);
  ok(f && /fmg-r/.test(f.cls) && /≈ 1 su \d/.test(f.t), 'gruppo di occasionali: rosso ' + JSON.stringify(f));
  ok(f && /Presenti attesi/.test(f.tip) && /Verde dal 65%/.test(f.tip), 'descrizione: presenti attesi e soglie');
  f = await imposta(4, 2);
  ok(f && /fmg-v/.test(f.cls) && /≈ \d su \d/.test(f.t), 'gruppo di assidui: verde ' + JSON.stringify(f));
  f = await imposta(3, 3);
  ok(f && /fmg-v/.test(f.cls), 'gruppo di regolari (75%): verde ' + JSON.stringify(f));
  const cl = await T(() => { const { presCls, presP } = window.__tesseract; return [presCls(3.9, 7), presCls(3.4, 7), presCls(2.8, 4), presCls(4.6, 7), presP({ livello: 0 }), presP({ livello: 4 })]; });
  ok(cl.join() === 'g,r,r,v,0.75,0.95', 'soglie: giallo dal 50%, rosso sotto il 50% o sotto 3 presenti, verde dal 65%; senza frequenza vale Regolare ' + cl.join());
  ok(await T(() => !document.querySelector('#b-sab .col.p .fmg')), 'nessun riquadro sui disponibili');
  // Lo scarto si rapporta alla dimensione: stessa media, gruppo piccolo in linea, gruppo grande anomalo.
  const dim = await T(() => { const { fmGruppo } = window.__tesseract, P = (l, n) => Array.from({ length: n }, (_, i) => ({ l }));
    const S = window.__tesseract.S, att = S.persone.filter(p => p.livello >= 1);
    att.forEach((p, i) => { p.livello = 1 + (i % 4); });
    const mk = (n, low) => { const g = att.filter(p => p.livello <= 2).slice(0, n).map(p => [p.id]), rest = att.filter(p => !g.flat().includes(p.id)).map(p => [p.id]); return { cont: [{ unita: g, resp: null }, { unita: rest, resp: null }] }; };
    const a = fmGruppo('sab', mk(2), 0), b = fmGruppo('sab', mk(8), 0); return { a: a && a.cls, b: b && b.cls, ga: a && a.g, gb: b && b.g }; });
  ok(dim.a !== 'r' || dim.b === 'r', 'soglia rapportata alla dimensione del gruppo ' + JSON.stringify(dim));

  // ---- Distribuzione: riquadro per gruppo e intervallo nel riepilogo ----
  await T(() => window.__tesseract.S.persone.forEach((p, i) => { if (p.livello >= 1) p.livello = 1 + (i % 4); }));
  await page.click('#srt-mode [data-m="mar"]'); await page.click('#b-go');
  await page.waitForFunction(() => window.__tesseract.S.board.mar);
  const mr = await T(() => { const b = window.__tesseract.S.board.mar; return { gruppi: b.cont.length - 1, box: document.querySelectorAll('#b-mar .margrid .col .fmg').length, esc: document.querySelectorAll('#b-mar .col.p .fmg').length, riep: document.querySelector('#b-mar .bsum').textContent }; });
  ok(mr.box === mr.gruppi && mr.esc === 0, 'distribuzione: un riquadro per gruppo, nessuno sugli esclusi ' + JSON.stringify(mr));
  ok(/Presenti attesi: \d+ grupp[oi] verd[ie], \d+ giall[oi], \d+ ross[oi]/.test(mr.riep), 'riepilogo: gruppi verdi, gialli e rossi ' + mr.riep);

  // ---- «Copia testo» e testo pubblicato con le sigle (v0.83.1) ----
  await page.evaluate(() => { window.__copiato = null; navigator.clipboard.writeText = t => { window.__copiato = t; return Promise.resolve(); }; });
  await page.click('#b-copia'); await page.waitForFunction(() => window.__copiato);
  const cp = await T(() => { const { S, siglaU, testoStruttura, strutturaDaBoard } = window.__tesseract, b = S.board.mar, nm = x => { const p = S.persone.find(q => q.id === x[0]); return p.nome + ' ' + p.cognome; }, tutte = b.cont.flatMap(c => c.unita), u = tutte.find(x => !siglaU(x).includes(nm(x))) || tutte[0];
    const pub = testoStruttura(Object.assign({ tipo: 'martedi' }, strutturaDaBoard('mar')));
    return { t: window.__copiato, sig: siglaU(u), pub, full: u.map(id => { const p = S.persone.find(x => x.id === id); return p.nome + ' ' + p.cognome; }) }; });
  ok(cp.t.includes(cp.sig), '«Copia testo» usa le sigle: ' + cp.sig);
  ok(cp.pub.includes(cp.sig) && !cp.pub.includes(cp.full[0]) && cp.pub === cp.t, 'v0.83.1: anche il testo da pubblicare usa solo i nomi (cognome puntato se serve), uguale a «Copia testo»');

  ok(errori.length === 0, 'nessun errore nella pagina: ' + errori.join(' | '));
});
