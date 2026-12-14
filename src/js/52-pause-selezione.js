/* ---- v0.84.1: giorni senza incontro scelti sul Calendario. «Altro → Giorni senza incontro…» apre la selezione:
   solo i giorni d'incontro sono selezionabili, l'incontro si ricava dal giorno della settimana; Maiusc+clic seleziona
   l'intervallo; i giorni già senza incontro partono selezionati e deselezionarli li toglie. «OK» riscrive solo le pause
   toccate: i giorni consecutivi dello stesso incontro diventano un periodo, togliere un giorno spezza il periodo.
   Formato dei dati invariato (`pause`). Stato in memoria S.cal.ps = {sel: Set('m|k'), ini: Set, ult: k}.
   Solo function e var. ---- */
function psTipi(c) {
  const d = typeof c === 'string' ? new Date(c + 'T12:00:00') : c;
  return ['sab', 'mar'].filter(m => d.getDay() === incDow(m));
}
/* Giorni d'incontro coperti dalle pause, come chiavi 'm|k'. */
function psDaPause() {
  const out = new Set();
  (S.pause || []).forEach(p => {
    for (let k = p.da; k <= p.a; k = dsAdd(k, 1)) {
      psTipi(k).forEach(m => {
        if (p.t === m || p.t === 'ent') out.add(m + '|' + k);
      });
    }
  });
  return out;
}
function psCls(c, k) {
  const ps = S.cal.ps;
  if (!ps) return '';
  const t = psTipi(c);
  if (!t.length) return ' psno';
  return ' psok' + (t.some(m => ps.sel.has(m + '|' + k)) ? ' pson' : '');
}
function psAvvia() {
  if (S.cal.sel) {
    S.cal.sel = null;
    try {
      calSelBar();
    } catch (e) {}
  }
  const ini = psDaPause();
  S.cal.ps = { sel: new Set(ini), ini, ult: null };
  if (S.cal.vista !== 'mese' && S.cal.vista !== 'due') S.cal.vista = 'mese';
  psBarInit();
  $('#c-psm').value = '';
  rendiCal();
  psBar();
}
function psChiudi() {
  S.cal.ps = null;
  psBar();
  rendiCal();
}
function psBar() {
  const bar = $('#c-psbar'),
    ps = S.cal.ps;
  if (!bar) return;
  bar.hidden = !ps;
  ['#c-sel', '#c-nuovo'].forEach(s => {
    const b = $(s);
    if (b) b.disabled = !!ps;
  });
  if (!ps) return;
  const d = psDiff(),
    n = new Set([...ps.sel].map(x => x.slice(4))).size;
  $('#c-psn').textContent =
    (n === 1 ? '1 giorno senza incontro' : `${n} giorni senza incontro`) +
    (d.piu.length || d.meno.length
      ? ` · ${d.piu.length} da aggiungere, ${d.meno.length} da togliere`
      : '');
}
function psBarInit() {
  const bar = $('#c-psbar');
  if (!bar || bar.dataset.ok) return;
  bar.dataset.ok = '1';
  $('#c-psx').addEventListener('click', psChiudi);
  $('#c-psok').addEventListener('click', () => {
    const n = psApplica($('#c-psm').value);
    psChiudi();
    toast(n ? 'Giorni senza incontro aggiornati.' : 'Nessuna modifica.');
  });
  $('#c-pse').addEventListener('click', () => pauseElenco());
}
function psDiff() {
  const ps = S.cal.ps;
  return {
    piu: [...ps.sel].filter(x => !ps.ini.has(x)),
    meno: [...ps.ini].filter(x => !ps.sel.has(x))
  };
}
/* Clic su un giorno: true se gestito. */
function psClick(e) {
  const ps = S.cal.ps,
    dd = e.target.closest('[data-d]');
  e.stopPropagation();
  e.preventDefault();
  if (!ps || !dd) return true;
  const k = dd.dataset.d,
    t = psTipi(k);
  if (!t.length) return true;
  if (e.shiftKey && ps.ult && ps.ult !== k) {
    const [a, b] = ps.ult < k ? [ps.ult, k] : [k, ps.ult];
    for (let x = a; x <= b; x = dsAdd(x, 1)) psTipi(x).forEach(m => ps.sel.add(m + '|' + x));
  } else {
    const on = t.some(m => ps.sel.has(m + '|' + k));
    t.forEach(m => (on ? ps.sel.delete(m + '|' + k) : ps.sel.add(m + '|' + k)));
  }
  ps.ult = k;
  rendiCal();
  psBar();
  return true;
}
/* Riscrive le pause toccate dalla selezione; restituisce il numero di giorni cambiati. */
function psApplica(motivo) {
  const ps = S.cal.ps;
  if (!ps) return 0;
  const d = psDiff(),
    cam = [...d.piu, ...d.meno];
  if (!cam.length) return 0;
  motivo = String(motivo || '')
    .trim()
    .slice(0, 120);
  const tocca = p =>
    cam.some(x => {
      const m = x.slice(0, 3),
        k = x.slice(4);
      return (p.t === m || p.t === 'ent') && p.da <= k && k <= p.a;
    });
  const l = S.pause || [],
    resta = l.filter(p => !tocca(p)),
    toccate = l.filter(tocca),
    nuove = [];
  ['sab', 'mar'].forEach(m => {
    const coperto = k => resta.some(p => (p.t === m || p.t === 'ent') && p.da <= k && k <= p.a),
      gg = [...ps.sel]
        .filter(x => x.slice(0, 3) === m)
        .map(x => x.slice(4))
        .filter(k => !coperto(k))
        .sort();
    let run = [];
    const chiudi = () => {
      if (!run.length) return;
      const da = run[0],
        a = run[run.length - 1],
        vec = toccate.find(p => (p.t === m || p.t === 'ent') && p.da <= a && da <= p.a);
      nuove.push({ t: m, da, a, m: motivo || (vec ? vec.m : '') });
      run = [];
    };
    gg.forEach(k => {
      if (run.length && dsAdd(run[run.length - 1], 7) !== k) chiudi();
      run.push(k);
    });
    chiudi();
  });
  const ora = new Date().toISOString();
  S.pause = resta.concat(nuove.map(o => Object.assign(o, { id: pausaNuovoId(), cre: ora })));
  S.pause = normPause(S.pause);
  pausaAggiorna(
    `Giorni senza incontro: ${d.piu.length} aggiunti, ${d.meno.length} tolti${motivo ? ' (' + motivo + ')' : ''}`
  );
  return cam.length;
}
if (window.__tesseract)
  Object.assign(window.__tesseract, { psTipi, psDaPause, psAvvia, psChiudi, psApplica, psClick });
