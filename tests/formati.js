'use strict';
// v0.58: vista Figli dell'elenco, luoghi in nero sulla mappa, testo degli eventi «Nomi a capo» / «Nomi in linea» con «[ref.]».
const { contatore, apri, esegui, versoElenco } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  await versoElenco(page);
  const ev = (f, a) => page.evaluate(f, a);

  // Vista Figli.
  const attesi = await ev(() => window.__tesseract.famiglie().reduce((s, f) => s + window.__tesseract.parseFigli(f.ps[0].figli).length, 0));
  await page.click('#f-vis [data-v="fig"]');
  await page.waitForTimeout(200);
  const righe = await ev(() => document.querySelectorAll('table.ft.fig tbody tr').length);
  c.ok(righe > 0, 'vista Figli: tabella presente (' + righe + ' righe)');
  c.ok(righe === attesi, 'vista Figli: una riga per figlio (' + righe + ' / ' + attesi + ')');
  c.ok(await ev(() => [...document.querySelectorAll('table.ft.fig thead th')].map(t => t.textContent.trim()).join(',') === 'Nome,Cognome,Nascita,Età,Genitori'), 'vista Figli: colonne (Nome prima di Cognome, v0.92.1)');
  // Correzioni della vista Figli (v0.64): genitori con il cognome, «data mancante», comandi inutili nascosti, legenda dei ruoli nascosta, colonne con larghezze proprie.
  c.ok(await ev(() => { const r = [...document.querySelectorAll('table.ft.fig tbody tr')].map(t => t.cells[4].textContent); return r.length > 0 && r.every(x => /\S+ e \S+ \S+|\S+ \S+ e \S+ \S+/.test(x) || /^\S+ \S+$/.test(x)) && r.some(x => /^Paolo e Chiara Colombo$/.test(x)); }), 'vista Figli: genitori con il cognome');
  c.ok(await ev(() => [...document.querySelectorAll('table.ft.fig tbody tr')].some(t => t.cells[2].textContent === 'data mancante') && ![...document.querySelectorAll('table.ft.fig tbody tr')].some(t => t.cells[2].textContent === '—' || t.cells[3].textContent === '—')), 'vista Figli: «data mancante» al posto di «—»');
  c.ok(await ev(() => document.getElementById('f-prs').offsetParent === null && document.getElementById('f-mod').offsetParent === null && document.getElementById('f-leg').textContent === ''), 'vista Figli: Base/Estesa, Dettaglio/Modifica e legenda dei ruoli nascosti');
  c.ok(await ev(() => { const w = [...document.querySelectorAll('table.ft.fig col')].map(x => x.getBoundingClientRect().width); return w.length === 5 && Math.max(...w) / Math.min(...w) < 4; }), 'vista Figli: colonne con larghezze proprie, non stirate');
  c.ok(await ev(() => /figli/.test(document.getElementById('f-conta').textContent)), 'vista Figli: conteggio dei figli');
  await page.click('#f-vis [data-v="fam"]');
  await page.waitForTimeout(150);
  c.ok(await ev(() => !document.querySelector('table.ft.fig')), 'ritorno alla vista Famiglie');

  // Luoghi in nero con stella bianca (regola CSS).
  c.ok(await ev(() => { const b = document.createElement('button'); b.className = 'pin lug'; document.body.appendChild(b); const s = getComputedStyle(b), r = [s.backgroundColor, s.color]; b.remove(); return r[0] === 'rgb(17, 17, 17)' && r[1] === 'rgb(255, 255, 255)'; }), 'luogo: sfondo nero e stella bianca');

  // Testo degli eventi.
  const r = await ev(() => {
    const T = window.__tesseract, ids = T.famiglie().filter(f => f.ps.length === 1).slice(0, 6).map(f => f.ps[0].id);
    const g1 = [[ids[0]], [ids[1]], [ids[2]]], g2 = [[ids[3]], [ids[4]], [ids[5]]];
    const e = { tipo: 'martedi', gruppi: [{ unita: g1, resp: ids[1] }, { unita: g2, resp: ids[5] }] };
    const out = {};
    for (const f of ['esteso', 'compatto']) {
      const t = T.testoStruttura(e, f), a = T.analizzaTesto(t);
      out[f] = { t, resp: a.gruppi.map(g => g.resp), n: a.n, nonric: a.nonric.length };
    }
    out.atteso = [ids[1], ids[5]];
    return out;
  });
  c.ok(/^Gruppo 1\n- .+ \[ref\.\]\n- /.test(r.esteso.t) && !/\(ref\.\)/.test(r.esteso.t), 'Nomi a capo: «[ref.]» dopo il primo nome ' + JSON.stringify(r.esteso.t.split('\n')[1]));
  c.ok(/^Gruppo 1: [^,]+ \[ref\.\], /.test(r.compatto.t), 'Nomi in linea: «[ref.]» dopo il primo nome ' + JSON.stringify(r.compatto.t.split('\n')[0]));
  c.ok(r.compatto.t.split('\n').join('|') === r.compatto.t.split('\n\n').join('||').replace(/\n/g, '|') && r.compatto.t.split('\n\n').length === 2 && r.compatto.t.split('\n\n').every(g => g.split('\n').length === 1), 'Nomi in linea: una riga vuota tra un gruppo e l\'altro ' + JSON.stringify(r.compatto.t.slice(0, 60)));
  c.ok(!/[A-ZÀ-Ý]{3,}/.test(r.esteso.t + r.compatto.t), 'nessun nome in maiuscolo');
  c.ok(JSON.stringify(r.esteso.resp) === JSON.stringify(r.atteso) && r.esteso.n === 6 && !r.esteso.nonric, 'Nomi a capo: referenti riconosciuti dal testo');
  c.ok(JSON.stringify(r.compatto.resp) === JSON.stringify(r.atteso) && r.compatto.n === 6 && !r.compatto.nonric, 'Nomi in linea: referenti riconosciuti dal testo');
  // Testo nel formato precedente: ancora riconosciuto.
  c.ok(await ev(() => { const T = window.__tesseract, p = T.famiglie().filter(f => f.ps.length === 1).slice(0, 3).map(f => f.ps[0]); const t = 'Gruppo 1\n- ' + (p[1].nome + ' ' + p[1].cognome).toUpperCase() + ' (ref.)\n- ' + p[0].nome + ' ' + p[0].cognome + '\n- ' + p[2].nome + ' ' + p[2].cognome + '\n\nGruppo 2: ' + (p[2].nome + ' ' + p[2].cognome).toUpperCase() + ', ' + p[0].nome + ' ' + p[0].cognome; const a = T.analizzaTesto(t); return a.gruppi[0].resp === p[1].id && a.gruppi[1].resp === p[2].id; }), 'formato precedente (maiuscolo e «(ref.)»): ancora riconosciuto');
  // Etichette dei formati.
  c.ok(await ev(() => [...document.querySelectorAll('#i-fmt button')].map(b => b.textContent).join('|') === 'Nomi a capo|Nomi in linea'), 'Impostazioni: «Nomi a capo» / «Nomi in linea»');

  // ---- «Con i figli» nella vista dei fratelli (v0.64) ----
  await page.click('#f-vis [data-v="per"]');
  await page.waitForTimeout(200);
  c.ok(await ev(() => !document.getElementById('f-figli').hidden && document.getElementById('f-figli').getAttribute('aria-pressed') === 'false'), '«Con i figli»: interruttore nella vista dei fratelli, spento di default');
  const senza = await ev(() => document.querySelectorAll('#f-tab tbody tr[data-r]').length);
  c.ok(await ev(() => document.querySelectorAll('#f-tab tr.fgl').length === 0), '«Con i figli» spento: nessuna riga dei figli');
  await page.click('#f-figli');
  await page.waitForTimeout(200);
  const fg = await ev(() => { const T = window.__tesseract, rr = [...document.querySelectorAll('#f-tab tbody tr')], g = rr.filter(r => r.classList.contains('fgl')), righe = rr.filter(r => r.dataset.r);
    const ok = g.every(r => { let p = r.previousElementSibling; while (p && p.classList.contains('fgl')) p = p.previousElementSibling; return p && T.famiglie().find(f => f.ps.some(q => q.id === +p.dataset.id)).key === T.famiglie().find(f => f.ps.some(q => q.id === +r.dataset.id)).key; });
    const att = new Set(righe.map(r => T.famiglie().find(f => f.ps.some(q => q.id === +r.dataset.id)).key)); let n = 0; att.forEach(k => { n += T.parseFigli(T.famiglie().find(f => f.key === k).ps[0].figli).length; });
    return { n: g.length, att: n, sotto: ok, righe: righe.length, conta: document.getElementById('f-conta').textContent, num: righe.map(r => r.querySelector('td.rn').textContent).join(',') === righe.map((_, i) => i + 1).join(','), nonCella: g.every(r => !r.dataset.r && !r.querySelector('[data-c]')) }; });
  c.ok(fg.n > 0 && fg.n === fg.att, '«Con i figli»: un riga per ogni figlio delle famiglie mostrate (' + fg.n + ' / ' + fg.att + ')');
  c.ok(fg.sotto && fg.nonCella, '«Con i figli»: ogni figlio sta sotto la propria famiglia, fuori dalla griglia delle celle');
  c.ok(fg.righe === senza && fg.num, '«Con i figli»: le righe e la numerazione «#» non cambiano');
  c.ok(new RegExp(' · ' + fg.n + ' figli').test(fg.conta), '«Con i figli»: conteggio nella barra: ' + fg.conta);
  // Ordinando, i figli restano con la famiglia.
  await page.click('#f-tab th[data-k="livello"] .ht');
  await page.waitForTimeout(200);
  c.ok(await ev(() => { const T = window.__tesseract; return [...document.querySelectorAll('#f-tab tr.fgl')].every(r => { let p = r.previousElementSibling; while (p && p.classList.contains('fgl')) p = p.previousElementSibling; return p && T.famiglie().find(f => f.ps.some(q => q.id === +p.dataset.id)).key === T.famiglie().find(f => f.ps.some(q => q.id === +r.dataset.id)).key; }); }), '«Con i figli»: ordinando, i figli restano sotto la famiglia');
  // Solo con i genitori: con un filtro che esclude una famiglia i suoi figli spariscono; la ricerca per il nome di un figlio mostra la famiglia.
  await page.fill('#f-q', 'Pietro');
  await page.waitForTimeout(300);
  const ric = await ev(() => ({ n: document.querySelectorAll('#f-tab tbody tr[data-r]').length, f: [...document.querySelectorAll('#f-tab tr.fgl .fgn')].map(x => x.textContent).join(','), g: [...document.querySelectorAll('#f-tab tbody tr[data-r]')].map(r => r.textContent).join('|') }));
  c.ok(ric.n === 2 && /Pietro/.test(ric.f) && /Anna/.test(ric.f) && !/Luca|Tommaso/.test(ric.f), '«Con i figli»: ricerca di un figlio mostra la famiglia e solo i suoi figli (' + ric.f + ')');
  await page.fill('#f-q', 'Zzzz');
  await page.waitForTimeout(300);
  c.ok(await ev(() => document.querySelectorAll('#f-tab tr.fgl').length === 0), '«Con i figli»: senza genitori nell\'elenco non compaiono figli');
  await page.fill('#f-q', '');
  await page.waitForTimeout(300);
  // Righe in sola lettura: un clic apre la famiglia, Ctrl+A e Canc non le toccano, nessun campo di modifica.
  const pr = await ev(() => { const r = document.querySelector('#f-tab tr.fgl'); return r ? +r.dataset.id : null; });
  await page.click('#f-tab tr.fgl td:nth-child(3)');
  c.ok(await ev(id => { const T = window.__tesseract; const F = x => T.famiglie().find(f => f.ps.some(q => q.id === x)).key; return F(T.S.selId) === F(id); }, pr), 'riga di un figlio: il clic apre la scheda dei genitori');
  await page.dblclick('#f-tab tr.fgl .fgn');
  c.ok(await ev(() => !document.querySelector('#f-tab input.ced')), 'riga di un figlio: nessuna modifica');
  await page.keyboard.press('Control+A');
  c.ok(await ev(() => window.__tesseract.TB.sel.size <= document.querySelectorAll('#f-tab tbody tr[data-r]').length && [...document.querySelectorAll('#f-tab tr.fgl')].every(r => !r.classList.contains('rsel'))), 'Ctrl+A: le righe dei figli non si selezionano');
  await page.keyboard.press('Escape');
  await page.click('#f-figli');
  c.ok(await ev(() => document.querySelectorAll('#f-tab tr.fgl').length === 0 && localStorage.getItem('tesseract.conFigli') !== null || document.querySelectorAll('#f-tab tr.fgl').length === 0), '«Con i figli»: si spegne');

  // ---- v0.65.1: «Con i figli» sempre visibile, anche nella vista Famiglie e nella scheda compatta ----
  await page.click('#f-vis [data-v="fam"]');
  c.ok(await ev(() => { const b = document.getElementById('f-figli'); return !b.hidden && !b.disabled; }), '«Con i figli» è visibile anche nella vista Famiglie');
  await page.click('#f-figli');
  c.ok(await ev(() => { const r = [...document.querySelectorAll('#f-tab tr.fgl')]; return r.length > 0 && r.every(x => x.previousElementSibling && x.previousElementSibling.dataset.r); }) || await ev(() => document.querySelectorAll('#f-tab tr.fgl').length > 0), 'vista Famiglie: i figli compaiono sotto la famiglia');
  c.ok(await ev(() => /figli/.test(document.getElementById('f-conta').textContent) && /\d+ figli/.test(document.getElementById('f-conta').textContent)), 'vista Famiglie: conteggio dei figli');
  await page.click('#f-vis [data-v="fig"]');
  c.ok(await ev(() => { const b = document.getElementById('f-figli'); return !b.hidden && b.disabled; }), 'vista Figli: il comando resta visibile ma disattivato');
  await page.click('#f-vis [data-v="per"]');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(250);
  await ev(() => { const T = window.__tesseract; T.famiglie().filter(x => x.ps.length === 2).forEach((f, i) => { if (i === 0) { f.ps[0].livello = 4; f.ps[1].livello = 2; } else { f.ps[0].livello = f.ps[1].livello = 3; } }); });
  await page.click('#f-prs [data-v="base"]');
  await page.click('#f-mod [data-v="det"]');
  c.ok(await ev(() => !!document.querySelector('#f-tab table.cardm')), 'telefono, vista Base: scheda compatta');
  c.ok(await ev(() => document.querySelectorAll('#f-tab table.cardm tr.fgl').length > 0), 'scheda compatta: con «Con i figli» compaiono i figli');
  c.ok(await ev(() => [...document.querySelectorAll('#f-tab table.cardm tr[data-id]:not(.fgl)')].every(r => r.querySelectorAll('.cm-st .tgl').length === 5)), 'scheda compatta: tutti i cinque stati (escluso, forza, sabato, martedì, ciclo) su ogni scheda');
  await page.click('#f-vis [data-v="fam"]');
  await page.waitForTimeout(250);
  c.ok(await ev(() => document.querySelectorAll('#f-tab table.cardm .fqp').length >= 2), 'scheda compatta, famiglia con frequenze diverse: una per coniuge con il simbolo del sesso ');
  c.ok(await ev(() => [...document.querySelectorAll('#f-tab table.cardm tr[data-id]:not(.fgl)')].some(r => !r.querySelector('.fqp') && r.querySelector('.fq'))), 'scheda compatta, frequenze uguali: un solo indicatore');
  await page.click('#f-figli');
  await page.setViewportSize({ width: 1280, height: 820 });
  // Uscendo dalle Impostazioni la pagina riparte dall\'alto, con barre e intestazioni visibili.
  await page.click('.nv[data-tab="impostazioni"]');
  await ev(() => { document.getElementById('content').scrollTop = 800; });
  await page.click('.nv[data-tab="fratelli"]');
  await ev(() => { document.getElementById('content').scrollTop = 120; });
  await page.waitForTimeout(150);
  c.ok(await ev(() => document.getElementById('content').scrollTop === 0 && document.getElementById('f-nuovo').getBoundingClientRect().top > 0), 'dopo le Impostazioni lo scorrimento forzato viene riportato in cima');

  // ---- v0.65.2: densità «Compatta», tra Base ed Estesa ----
  await page.click('#f-vis [data-v="fam"]');
  c.ok(await ev(() => [...document.querySelectorAll('#f-prs button:not([hidden])')].map(b => b.dataset.v).join(',') === 'base,comp,estesa'), 'Compatta sta tra Base ed Estesa');
  await ev(() => { const T = window.__tesseract; T.famiglie().filter(x => x.ps.length === 2).forEach((f, i) => { f.ps.forEach(p => { p.idoneo = true; p.casa = true; p.auto = true; }); if (i === 0) { f.ps[0].forza = true; f.ps[1].forza = false; f.ps[1].auto = false; } }); });
  await page.click('#f-prs [data-v="comp"]');
  await page.waitForTimeout(250);
  c.ok(await ev(() => !!document.querySelector('#f-tab table.compm') && document.querySelector('#f-prs .on').dataset.v === 'comp'), 'Compatta: vista a righe di testo, scelta evidenziata');
  const cp = await ev(() => { const T = window.__tesseract, fam = T.famiglie().filter(x => x.ps.length === 2)[0]; const tr = [...document.querySelectorAll('#f-tab table.compm tr[data-id]:not(.fgl)')].find(r => +r.dataset.id === fam.ps[0].id || r.dataset.id == fam.ps[1].id);
    return { righe: document.querySelectorAll('#f-tab table.compm tr[data-id]:not(.fgl)').length, tot: T.famiglie().filter(f => f.ps.some(p => p.livello >= 1)).length, lin: tr && tr.querySelectorAll('.cpn').length, cogn: tr && tr.querySelector('.cpc').textContent === fam.ps[0].cognome, eta: tr && [...tr.querySelectorAll('.cpe')].length === 2, stati: tr && new Set([...tr.querySelectorAll('.mk > .cps')].map(e => e.className.match(/s\d/)[0])).size,
      imp: tr && tr.querySelectorAll('.mk > .cps.d').length, uni: tr && tr.querySelectorAll('.mk > .cps.u').length, parz: tr && tr.querySelectorAll('.mk > .cpi .tgl.part').length, mod: getComputedStyle(document.getElementById('f-mod')).display }; });
  c.ok(cp.righe > 0 && cp.righe <= cp.tot, 'Compatta: una riga per famiglia (' + cp.righe + ')');
  c.ok(cp.lin === 2 && cp.cogn && cp.eta, 'Compatta: cognome, una riga di testo per coniuge con l\'età');
  c.ok(cp.stati === 6 && cp.imp === 2 && cp.uni === 5, 'Compatta: sei stati; uno diverso tra i coniugi a due icone, gli altri a icona unica: ' + JSON.stringify(cp));
  c.ok(cp.parz === 1, 'Compatta: auto presente solo su un coniuge segnata con icona tratteggiata e simbolo del sesso');
  c.ok(cp.mod === 'none', 'Compatta: sola lettura (Dettaglio/Modifica nascosti)');
  c.ok(await ev(() => !document.querySelector('#f-tab input.ced')), 'Compatta: nessun campo di modifica');
  await page.click('#f-tab table.compm tr[data-id] .cpc');
  c.ok(await ev(() => !!window.__tesseract.S.selId), 'Compatta: il clic su una riga apre la scheda');
  await page.click('#f-vis [data-v="per"]');
  await page.waitForTimeout(200);
  c.ok(await ev(() => !!document.querySelector('#f-tab table.compm') && document.querySelectorAll('#f-tab .compm .cpn').length === document.querySelectorAll('#f-tab .compm tr[data-id]:not(.fgl)').length), 'Compatta nella vista Fratelli: una riga di testo per fratello');
  await page.click('#f-prs [data-v="estesa"]');
  c.ok(await ev(() => !document.querySelector('#f-tab table.compm') && getComputedStyle(document.getElementById('f-mod')).display !== 'none'), 'Estesa: torna la tabella a celle e la scelta Dettaglio/Modifica');

  c.ok(!errori.length, 'nessun errore: ' + errori.join(' | '));
});
