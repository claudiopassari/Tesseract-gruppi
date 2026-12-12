'use strict';
// v0.58: vista Figli dell'elenco, luoghi in nero sulla mappa, testo degli eventi «Nomi a capo» / «Nomi in linea» con «[ref.]».
const { contatore, apri, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  const ev = (f, a) => page.evaluate(f, a);

  // Vista Figli.
  const attesi = await ev(() => window.__tesseract.famiglie().reduce((s, f) => s + window.__tesseract.parseFigli(f.ps[0].figli).length, 0));
  await page.click('#f-vis [data-v="fig"]');
  await page.waitForTimeout(200);
  const righe = await ev(() => document.querySelectorAll('table.ft.fig tbody tr').length);
  c.ok(righe > 0, 'vista Figli: tabella presente (' + righe + ' righe)');
  c.ok(righe === attesi, 'vista Figli: una riga per figlio (' + righe + ' / ' + attesi + ')');
  c.ok(await ev(() => [...document.querySelectorAll('table.ft.fig thead th')].map(t => t.textContent.trim()).join(',') === 'Nome,Cognome,Nascita,Età,Genitori'), 'vista Figli: colonne');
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
  c.ok(!/[A-ZÀ-Ý]{3,}/.test(r.esteso.t + r.compatto.t), 'nessun nome in maiuscolo');
  c.ok(JSON.stringify(r.esteso.resp) === JSON.stringify(r.atteso) && r.esteso.n === 6 && !r.esteso.nonric, 'Nomi a capo: referenti riconosciuti dal testo');
  c.ok(JSON.stringify(r.compatto.resp) === JSON.stringify(r.atteso) && r.compatto.n === 6 && !r.compatto.nonric, 'Nomi in linea: referenti riconosciuti dal testo');
  // Testo nel formato precedente: ancora riconosciuto.
  c.ok(await ev(() => { const T = window.__tesseract, p = T.famiglie().filter(f => f.ps.length === 1).slice(0, 3).map(f => f.ps[0]); const t = 'Gruppo 1\n- ' + (p[1].nome + ' ' + p[1].cognome).toUpperCase() + ' (ref.)\n- ' + p[0].nome + ' ' + p[0].cognome + '\n- ' + p[2].nome + ' ' + p[2].cognome + '\n\nGruppo 2: ' + (p[2].nome + ' ' + p[2].cognome).toUpperCase() + ', ' + p[0].nome + ' ' + p[0].cognome; const a = T.analizzaTesto(t); return a.gruppi[0].resp === p[1].id && a.gruppi[1].resp === p[2].id; }), 'formato precedente (maiuscolo e «(ref.)»): ancora riconosciuto');
  // Etichette dei formati.
  c.ok(await ev(() => [...document.querySelectorAll('#i-fmt button')].map(b => b.textContent).join('|') === 'Nomi a capo|Nomi in linea'), 'Impostazioni: «Nomi a capo» / «Nomi in linea»');

  c.ok(!errori.length, 'nessun errore: ' + errori.join(' | '));
});
