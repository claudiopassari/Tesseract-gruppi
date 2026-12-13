// «Sposta a un'altra data» (v0.69.5): si sposta solo l'incontro o il gruppo scelto, gli altri eventi restano; lo storico, gli
// abbinamenti e il peso nel tempo contano la nuova data; la marcatura del ciclo non cambia. Solo dati dimostrativi.
// Uso: node tests/sposta.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1536, height: 864 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { const t = window.__tesseract; t.caricaDemo(true); t.mostra('calendario'); });
  const conferma = async () => { await page.waitForSelector('#cnf .modal'); const tx = await T(() => document.querySelector('#cnf .cnf-b').textContent); const h = await page.$('#cnf'); await page.click('#cnf [data-r="si"]'); await h.waitForElementState('hidden'); return tx; };
  const piu = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };

  // 1. Eucaristia: cambia solo la data di quell'evento.
  const s0 = await T(() => { const S = window.__tesseract.S, ev = S.eventi.filter(e => e.tipo === 'sabato'), e = ev[1];
    return { id: e.id, d: e.inizio.slice(0, 10), ora: e.inizio.slice(10), altri: ev.filter(x => x !== e).map(x => x.id + x.inizio).join(','), m: JSON.stringify(e.membri), ciclo: S.persone.filter(p => p.ciclo).map(p => p.id).join(',') }; });
  await T(id => window.__tesseract.apriEvento(id), s0.id);
  ok(await T(() => !!document.getElementById('ev-sposta') && document.getElementById('ev-sp').hidden && !document.getElementById('ev-sp-g')), 'Eucaristia: comando «Sposta a un\'altra data…», senza scelta del gruppo');
  await page.click('#ev-sposta');
  const nd = piu(s0.d, 3);
  await page.fill('#ev-sp-d', nd);
  await page.click('#ev-sp-ok');
  await conferma();
  await page.waitForFunction(() => !document.querySelector('#host .drawer'));
  const s1 = await T(([id]) => { const t = window.__tesseract, S = t.S, e = S.eventi.find(x => x.id === id), ev = S.eventi.filter(x => x.tipo === 'sabato'), v = t.stTrova(id), p = t.pubblicazioni().find(x => String(x.id) === String(id));
    return { d: e.inizio, altri: ev.filter(x => x !== e).map(x => x.id + x.inizio).join(','), m: JSON.stringify(e.membri), st: v && v.inizio, pub: p && p.inizio, ciclo: S.persone.filter(p => p.ciclo).map(p => p.id).join(',') }; }, [s0.id]);
  ok(s1.d === nd + s0.ora && s1.m === s0.m, 'Eucaristia: nuova data, stesso orario e stesso gruppo ' + s1.d);
  ok(s1.altri === s0.altri, 'Eucaristia: gli altri eventi non si spostano');
  ok(s1.st && s1.st.slice(0, 10) === nd && s1.pub.slice(0, 10) === nd, 'lo storico e le pubblicazioni seguono la nuova data');
  ok(s1.ciclo === s0.ciclo, 'la marcatura del ciclo non cambia');

  // 2. Parola: un solo gruppo diventa un evento a sé alla nuova data; l'evento resta con gli altri gruppi.
  const m0 = await T(() => { const S = window.__tesseract.S, e = S.eventi.filter(x => x.tipo === 'martedi')[0];
    return { id: e.id, d: e.inizio.slice(0, 10), ora: e.inizio.slice(10), ng: e.gruppi.length, g1: JSON.stringify(e.gruppi[1].unita), tutti: e.gruppi.flatMap(g => g.unita).flat().sort((a, b) => a - b).join(','), nev: S.eventi.length }; });
  await T(id => window.__tesseract.apriEvento(id), m0.id);
  await page.click('#ev-sposta');
  ok(await T(() => document.querySelectorAll('#ev-sp-g option').length) === m0.ng + 1, 'Parola: scelta fra tutti i gruppi e ciascun gruppo');
  const nd2 = piu(m0.d, 2);
  await page.fill('#ev-sp-d', nd2);
  await page.selectOption('#ev-sp-g', '1');
  await page.click('#ev-sp-ok');
  const tx = await conferma();
  ok(/il gruppo 2 dell'incontro/.test(tx) && /resta con \d+ gruppi/.test(tx), 'Parola: una sola conferma che descrive lo spostamento ' + tx.slice(0, 120));
  await page.waitForFunction(() => !document.querySelector('#host .drawer'));
  const m1 = await T(([id, d]) => { const t = window.__tesseract, S = t.S, e = S.eventi.find(x => x.id === id), n = S.eventi.find(x => x.tipo === 'martedi' && x.inizio.slice(0, 10) === d);
    const pv = t.pubblicazioni().filter(x => x.tipo === 'martedi');
    return { ng: e.gruppi.length, d: e.inizio, n: n && { g: n.gruppi.length, u: JSON.stringify(n.gruppi[0].unita), ini: n.inizio, desc: n.descrizione, luogo: n.luogo === e.luogo },
      tutti: e.gruppi.concat(n ? n.gruppi : []).flatMap(g => g.unita).flat().sort((a, b) => a - b).join(','), nev: S.eventi.length,
      st: [t.stTrova(id), n && t.stTrova(n.id)].map(v => v && v.inizio.slice(0, 10) + ':' + (v.gruppi || []).length), pub: pv.some(x => x.inizio.slice(0, 10) === d && x.gruppi.length === 1) }; }, [m0.id, nd2]);
  ok(m1.ng === m0.ng - 1 && m1.d.slice(0, 10) === m0.d, 'Parola: l\'evento resta alla sua data con un gruppo in meno');
  ok(m1.n && m1.n.g === 1 && m1.n.u === m0.g1 && m1.n.ini === nd2 + m0.ora && m1.n.luogo && m1.n.desc.length > 0, 'Parola: il gruppo spostato è un nuovo evento alla nuova data, stesso orario e luogo, con il testo dei gruppi');
  ok(m1.tutti === m0.tutti && m1.nev === m0.nev + 1, 'Parola: nessun fratello perso né duplicato');
  ok(m1.st[0] === m0.d + ':' + (m0.ng - 1) && m1.st[1] === nd2 + ':1' && m1.pub, 'Parola: lo storico ha l\'evento ridotto e quello nuovo; abbinamenti e peso li contano ' + JSON.stringify(m1.st));

  // 3. Annulla chiude il riquadro senza cambiare nulla; data uguale rifiutata.
  await T(id => window.__tesseract.apriEvento(id), s0.id);
  await page.click('#ev-sposta'); await page.click('#ev-sp-x');
  ok(await T(() => document.getElementById('ev-sp').hidden), 'Annulla chiude il riquadro');
  await page.click('#ev-sposta'); await page.fill('#ev-sp-d', nd); await page.click('#ev-sp-ok');
  ok(await T(() => !document.querySelector('#cnf') && !!document.querySelector('#host .drawer')), 'data uguale a quella dell\'evento: nessuna pubblicazione');
  await page.keyboard.press('Escape');

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
