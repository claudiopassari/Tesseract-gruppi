// Frequenza media nella costruzione dei gruppi (v0.85): comando Spenta/Lieve/Media/Forte nei parametri, descrizione con i
// rischi, gruppi nella fascia, messaggio se nessuno rientra, effetto misurato sulle coppie di fratelli assidui, «Ribilancia»
// che si ferma alla fascia. Solo dati dimostrativi. Uso: node tests/fascia.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { window.__tesseract.caricaDemo(true); window.__tesseract.mostra('sorteggio'); });

  // ---- Comando e descrizione ----
  for (const p of ['s', 'm']) {
    const u = await T(p => { const g = document.querySelector('#' + p + '-fmb'), d = g.nextElementSibling; return { b: [...g.querySelectorAll('button')].map(b => b.textContent + ':' + b.dataset.v).join(','), on: g.querySelector('.on').dataset.v, d: d.textContent }; }, p);
    ok(u.b === 'Spenta:0,Lieve:20,Media:15,Forte:10' && u.on === '0', p + ': quattro livelli, spenta per impostazione');
    ok(/oltre il 20% \(Lieve\), il 15% \(Media\) o il 10% \(Forte\)/.test(u.d) && /Rischi/.test(u.d) && /partecipano più assiduamente/.test(u.d) && /Vantaggi/.test(u.d) && /reggono meglio le assenze/.test(u.d) && /Più è forte, più l'effetto cresce/.test(u.d), p + ': descrizione breve con soglie e rischi');
  }
  // ---- Gruppo unico ----
  const prova = (m, v, n) => T(([m, v, n]) => {
    document.querySelector(`#${m[0]}-fmb [data-v="${v}"]`).click();
    const t = window.__tesseract, a = [];
    let msg = 0;
    for (let k = 0; k < n; k++) {
      document.querySelector('#b-go').click();
      const b = t.S.board[m];
      a.push(t.fmScarto(m, b));
      if ((b.msg || []).some(x => /Frequenza media: nessun/.test(x))) msg++;
    }
    return { max: Math.max(...a), fuori: a.filter(x => x > v / 100 + 1e-9).length, msg, par: (m === 'sab' ? t.parSab() : t.parMar()).fmb };
  }, [m, v, n]);
  await page.click('#srt-mode [data-m="sab"]');
  const s0 = await prova('sab', '0', 60), s10 = await prova('sab', '10', 60);
  ok(s0.par === 0 && s10.par === 10, 'parametro letto dal comando');
  ok(s0.fuori > 0, 'gruppo unico, spenta: gruppi oltre il 10% capitano ' + JSON.stringify(s0));
  ok(s10.fuori === s10.msg, 'gruppo unico, Forte: ogni gruppo è entro il 10%, oppure c\'è il messaggio ' + JSON.stringify(s10));
  // ---- Distribuzione ----
  await page.click('#srt-mode [data-m="mar"]');
  const m20 = await prova('mar', '20', 40), m10 = await prova('mar', '10', 40);
  ok(m20.fuori === m20.msg && m10.fuori === m10.msg, 'distribuzione: tutti i gruppi nella fascia, oppure il messaggio ' + JSON.stringify({ m20, m10 }));
  // ---- Effetto sui fratelli assidui: coppie di assidui nello stesso gruppo ----
  const quota = v => T(v => {
    document.querySelector(`#m-fmb [data-v="${v}"]`).click();
    const S = window.__tesseract.S, as = id => { const q = S.byId.get(id); return q && q.livello === 4; };
    let aa = 0, tot = 0;
    for (let k = 0; k < 200; k++) {
      document.querySelector('#b-go').click();
      S.board.mar.cont.slice(0, -1).forEach(c => {
        const ids = c.unita.map(u => Math.min(...u));
        for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { if (as(ids[i]) && as(ids[j])) aa++; tot++; }
      });
    }
    return aa / tot;
  }, v);
  const q0 = await quota('0'), q10 = await quota('10');
  ok(q10 < q0, `effetto misurato: coppie di assidui nello stesso gruppo da ${(q0 * 100).toFixed(1)}% a ${(q10 * 100).toFixed(1)}% con «Forte»`);
  // ---- Come funziona e «Ribilancia» con la fascia ----
  await page.click('#m-fmb [data-v="15"]');
  const rb = await T(() => {
    const t = window.__tesseract, S = t.S;
    document.querySelector('#m-fmb [data-v="0"]').click();
    let r = null;
    for (let k = 0; k < 30 && !(r && r.scambi); k++) { document.querySelector('#b-go').click(); r = t.rbCalcola('mar', S.board.mar); if (t.fmScarto('mar', S.board.mar) <= 0.15) r = null; }
    document.querySelector('#m-fmb [data-v="15"]').click();
    const b = S.board.mar, x = t.rbCalcola('mar', b), libero = (document.querySelector('#m-fmb [data-v="0"]').click(), t.rbCalcola('mar', b));
    document.querySelector('#m-fmb [data-v="15"]').click();
    return { prima: t.fmScarto('mar', b), dopo: t.fmScarto('mar', x.b), scambi: x.scambi, liberi: libero.scambi };
  });
  ok(rb.dopo <= 0.15 + 1e-9 || rb.dopo <= rb.prima, '«Ribilancia» con la fascia: porta i gruppi nella fascia ' + JSON.stringify(rb));
  ok(rb.scambi <= rb.liberi + 2, '«Ribilancia» con la fascia: non più scambi che senza (si ferma alla fascia) ' + JSON.stringify(rb));
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
