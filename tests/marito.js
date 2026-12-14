// Marito prima della moglie (v0.78.1): in una coppia il marito precede la moglie anche quando la moglie ha l'identificativo più
// basso, nei testi del calendario («Nomi a capo» e «Nomi in linea»), nelle sigle, nella lavagna e nel portale; coppia dello stesso
// sesso o con il sesso mancante: ordine dell'unità; l'identificativo dell'unità non cambia. Solo dati dimostrativi.
// Uso: node tests/marito.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1536, height: 864 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => window.__tesseract.caricaDemo(true));

  // Coppia dimostrativa con la moglie all'identificativo più basso: si scambiano nomi e sesso dei due coniugi.
  const cp = await T(() => { const t = window.__tesseract, S = t.S;
    const c = S.persone.filter(p => p.coppiaId != null && t.attiva(p)).map(p => S.persone.filter(q => q.coppiaId === p.coppiaId)).find(l => l.length === 2 && l[0].cognome === l[1].cognome && l[0].sesso !== l[1].sesso);
    const [a, b] = c.slice().sort((x, y) => x.id - y.id);
    const na = a.nome, sa = a.sesso;
    a.nome = b.nome; a.sesso = b.sesso; b.nome = na; b.sesso = sa;
    if (a.sesso !== 'F') { const n = a.nome; a.nome = b.nome; b.nome = n; a.sesso = 'F'; b.sesso = 'M'; }
    t.riindicizza();
    return { moglie: a.id, marito: b.id, nm: a.nome, nh: b.nome, cog: a.cognome }; });
  ok(cp.moglie < cp.marito, 'prova: la moglie ha l\'identificativo più basso');
  const u = [cp.moglie, cp.marito];

  // 1. Testi: etichetta, «Nomi a capo», «Nomi in linea», sigle; identificativo dell'unità invariato.
  const tx = await T(([u]) => { const t = window.__tesseract;
    return { lab: t.unitLabel(u), cap: t.testoStruttura({ tipo: 'sabato', unita: [u] }, 'esteso'), lin: t.testoStruttura({ tipo: 'martedi', gruppi: [{ unita: [u], resp: Math.min(...u) }] }, 'compatto'), sig: t.siglaU(u), uk: t.uk(u) }; }, [u]);
  const prima = (s, a, b) => s.indexOf(a) >= 0 && s.indexOf(a) < s.indexOf(b);
  ok(tx.lab === `${cp.nh} e ${cp.nm} ${cp.cog}`, 'etichetta: marito e poi moglie ' + tx.lab);
  ok(prima(tx.cap, cp.nh, cp.nm) && prima(tx.lin, cp.nh, cp.nm) && /\[ref\.\]/.test(tx.lin), '«Nomi a capo» e «Nomi in linea»: marito prima della moglie, referente segnato');
  ok(tx.uk === cp.moglie, 'identificativo dell\'unità invariato (il più basso)');
  ok(tx.sig.split(' e ').length === 2, 'sigle: due, nell\'ordine della coppia ' + tx.sig);

  // 2. Lavagna: le targhette della coppia mostrano prima il marito.
  const lv = await T(([u]) => { const t = window.__tesseract, S = t.S;
    S.board.sab = { cont: [{ unita: [u], resp: null }, { unita: [], resp: null }], eventoId: null, par: null, msg: [] };
    t.mostra('sorteggio'); t.impostaModo ? t.impostaModo('sab') : 0; t.rendiBoard('sab');
    const ch = [...document.querySelectorAll('#b-sab .uchip')].find(x => x.querySelectorAll('.upr').length === 2);
    return ch ? [...ch.querySelectorAll('.upr .unm')].map(x => x.textContent) : null; }, [u]);
  const sg = await T(([a, b]) => { const t = window.__tesseract; return [t.siglaU([b]), t.siglaU([a])]; }, [cp.moglie, cp.marito]);
  ok(lv && lv.join('|') === sg.join('|'), 'lavagna: targhetta del marito prima di quella della moglie ' + JSON.stringify(lv));

  // 3. Portale: nell'unità dell'evento il primo indice è il marito.
  const po = await T(([u]) => { const t = window.__tesseract, S = t.S, d = new Date(); d.setDate(d.getDate() + 3);
    const k = d.toISOString().slice(0, 10);
    S.eventi.push({ id: 'pm-1', app: true, tipo: 'sabato', titolo: 'Eucaristia', inizio: k + 'T21:00:00', fine: k + 'T23:00:00', unita: [u], membri: u.slice() });
    const pd = t.portaleDati(), e = pd.eventi.find(x => x.d === k && x.g), g = e && e.g[0].u.find(x => x.length === 2);
    return g ? g.map(i => pd.persone[i - 1].n) : null; }, [u]);
  ok(po && po[0] === `${cp.nh} ${cp.cog}` && po[1] === `${cp.nm} ${cp.cog}`, 'portale: marito prima della moglie ' + JSON.stringify(po));

  // 4. Stesso sesso o sesso mancante: ordine dell'unità.
  const ss = await T(([a, b]) => { const t = window.__tesseract, S = t.S, pa = S.byId.get(a), pb = S.byId.get(b);
    pb.sesso = 'F'; const f = t.unitLabel([a, b]); pa.sesso = ''; pb.sesso = 'M'; const v = t.unitLabel([a, b]);
    return { f, v, na: pa.nome }; }, [cp.moglie, cp.marito]);
  ok(ss.f.startsWith(ss.na) && ss.v.startsWith(ss.na), 'stesso sesso o sesso mancante: ordine dell\'unità ' + JSON.stringify(ss));

  ok(!errori.length, 'nessun errore nella pagina ' + errori.join(' | '));
});
