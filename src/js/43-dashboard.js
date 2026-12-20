/* ================= Dashboard (v0.69) =================
   Prima scheda, aperta all'avvio: solo visualizzazione. Fascia «Da fare» fissa (voci di `daFare()`), riquadri indipendenti
   nell'elenco ordinato `DS_RIQ` (la disposizione è solo questo elenco più la griglia di 16-dashboard.css), ognuno con un clic
   che apre la scheda o la finestra di dettaglio. Impostazioni nel file dati: `S.impost.dash` (`normDash` in 03-stato.js).
   Copertura delle date d'incontro: `dsStato(m,k)`; avviso «Da fare» per il prossimo incontro scoperto: `dsDaFare()`.
   Solo dichiarazioni function e var: il modulo è caricato dopo `30-finale` e `daFare()` lo chiama. */
function dsImp() {
  return normDash(S.impost && S.impost.dash);
}
function dsGiorno(k) {
  return new Date(k + 'T12:00:00');
}
function dsAdd(k, n) {
  const d = dsGiorno(k);
  d.setDate(d.getDate() + n);
  return ymd(d);
}
function dsOggi() {
  return ymd(new Date());
}
function dsGg(k) {
  const d = dsGiorno(k);
  return (
    ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'][d.getDay()] +
    ' ' +
    d.getDate() +
    ' ' +
    MESI_IT[d.getMonth()].slice(0, 3).toLowerCase()
  );
}
function dsPl(n, a, b) {
  return n === 1 ? a : b;
}
/* Lunedì della settimana di k. */
function dsLun(k) {
  const d = dsGiorno(k);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return ymd(d);
}
/* Giorno dell'incontro m ('sab'|'mar') nella settimana che inizia il lunedì l. */
function dsData(m, l) {
  return dsAdd(l, (incDow(m) + 6) % 7);
}
function dsTipo(m) {
  return m === 'sab' ? 'sabato' : 'martedi';
}
/* Date attese della Parola con il ritmo a settimane alterne: a passi di 14 giorni dall'ultima Parola in calendario. */
function dsAttesa(m, k) {
  if (m === 'sab') return true;
  const r = dsImp().parola;
  if (r === '0') return false;
  if (r === '1') return true;
  const ev = S.eventi
    .filter(e => e.tipo === 'martedi' && e.inizio.slice(0, 10) <= k)
    .map(e => e.inizio.slice(0, 10))
    .sort();
  const a = ev.length
    ? ev[ev.length - 1]
    : S.eventi
        .filter(e => e.tipo === 'martedi')
        .map(e => e.inizio.slice(0, 10))
        .sort()[0];
  if (!a) return true;
  return Math.round(Math.abs(dsGiorno(k) - dsGiorno(a)) / 864e5) % 14 === 0;
}
/* Stato della data k per l'incontro m: pub (evento con gruppo), man (evento senza gruppo: coperto a mano), sor (passo della
   serie sorteggiato, da pubblicare), pro (passo della serie da sorteggiare), no (scoperto), '' (data non attesa o passata senza nulla). */
function dsStato(m, k) {
  const t = dsTipo(m),
    ev = S.eventi.filter(e => e.tipo === t && e.inizio.slice(0, 10) === k);
  if (ev.some(e => gruppiEvento(e).some(g => g.length))) return 'pub';
  if (ev.length) return 'man';
  const ps =
    S.serie && Array.isArray(S.serie.b)
      ? S.serie.b.filter(
          p =>
            p.tipo === m &&
            p.data === k &&
            !(p.board && p.board.eventoId && S.eventi.some(e => e.id === p.board.eventoId))
        )
      : [];
  if (ps.some(p => p.board)) return 'sor';
  if (bozzeData(k, m).length) return 'boz'; /* v0.78 */
  if (ps.length) return 'pro';
  const pa = pausaDi(
    m,
    k
  ); /* v0.82: nessun incontro (sui martedì alterni, solo nelle settimane attese o se segnato per quel giorno) */
  if (pa && (dsAttesa(m, k) || pa.da === pa.a)) return 'ni';
  if (!dsAttesa(m, k) || k < dsOggi()) return '';
  return 'no';
}
var DS_AS = 'sabato';
var DS_STATO = {
  pub: 'pubblicato',
  man: 'senza gruppo (inserito a mano)',
  sor: 'sorteggiato, da pubblicare',
  boz: 'in bozza, da pubblicare',
  pro: 'in programma, da sorteggiare',
  ni: 'nessun incontro',
  no: 'senza programmazione'
};
/* Prossime date scoperte entro l'anticipo, per la voce «Da fare». */
function dsScoperte() {
  const a = dsImp().anticipo,
    o = dsOggi(),
    f = dsAdd(o, a),
    r = [];
  ['sab', 'mar'].forEach(m => {
    let k = dsData(m, dsLun(o));
    if (k < o) k = dsAdd(k, 7);
    for (; k <= f; k = dsAdd(k, 7))
      if (dsStato(m, k) === 'no') {
        r.push({ m, k });
        break;
      }
  });
  return r;
}
function dsDaFare() {
  if (!S.persone.some(attiva)) return [];
  return dsScoperte().map(({ m, k }) => {
    const g = Math.round((dsGiorno(k) - dsGiorno(dsOggi())) / 864e5);
    return {
      id: 'inc-' + m,
      liv: 'avv',
      t: `${incNome(m)} di ${dsGg(k)} senza programmazione`,
      d:
        g === 0
          ? 'È oggi.'
          : g === 1
            ? 'È domani.'
            : `Tra ${g} giorni: nessun gruppo né evento in calendario.`,
      b: 'Calendario',
      fn: () => dsCal(k)
    };
  });
}
function dsCal(k) {
  chiudiHost();
  S.cal.vista = 'mese';
  S.cal.mese = dsGiorno(k);
  mostra('calendario');
}
/* ---------- calcoli dei riquadri ---------- */
function dsComunita() {
  const att = S.persone.filter(attiva),
    fam = famiglieAttive(),
    cd = compDati(),
    fi = cd.filter(e => e.t === 'c'),
    y = new Date().getFullYear();
  return {
    att: att.length,
    non: S.persone.length - att.length,
    fam: fam.length,
    cop: fam.filter(f => f.ps.filter(attiva).length > 1).length,
    sin: fam.filter(f => f.ps.filter(attiva).length === 1).length,
    figli: fi.length,
    famFi: new Set(fi.map(e => e.genit + '|' + e.cog)).size,
    sotto10: fi.filter(e => e.d && e.d.a && y - e.d.a < 10).length
  };
}
function dsDati() {
  const att = S.persone.filter(attiva).length;
  if (!att) return { pct: 100, schede: 0, voci: 0, gravi: 0 };
  const r = completezza(S.persone, complOpz()),
    voci = r.schede.reduce((a, s) => a + s.voci.length, 0),
    gravi = r.schede.filter(s => s.voci.some(v => v.liv === 'grave')).length;
  return {
    pct: Math.max(0, Math.round(((att - r.schede.length) / att) * 100)),
    schede: r.schede.length,
    voci,
    gravi
  };
}
function dsSettimane() {
  const l0 = dsLun(dsOggi()),
    W = [];
  for (let i = 0; i < 13; i++) {
    const l = dsAdd(l0, 7 * i),
      fine = dsAdd(l, 6);
    const ev = S.eventi.filter(
      e =>
        !evCompleanno(e) &&
        e.tipo !== 'sabato' &&
        e.tipo !== 'martedi' &&
        e.inizio.slice(0, 10) >= l &&
        e.inizio.slice(0, 10) <= fine
    ).length;
    let fe = 0,
      cm = 0;
    const fp = festPref(),
      cd = compDati().filter(e => e.d);
    for (let j = 0; j < 7; j++) {
      const k = dsAdd(l, j),
        d = dsGiorno(k);
      if (festGiorno(k, fp)) fe++;
      cm += cd.filter(e => e.d.m === d.getMonth() + 1 && e.d.g === d.getDate()).length;
    }
    W.push({
      l,
      sab: { k: dsData('sab', l), s: dsStato('sab', dsData('sab', l)) },
      mar: { k: dsData('mar', l), s: dsStato('mar', dsData('mar', l)) },
      ev,
      fe,
      cm
    });
  }
  return W;
}
function dsCiclo() {
  const r = mancanti(),
    dim = dsImp().dim,
    gr = Math.ceil(r.nDa / dim),
    o = dsOggi();
  let pian = 0,
    ult = null;
  if (S.serie && Array.isArray(S.serie.b))
    S.serie.b.forEach(p => {
      if (p.tipo === 'sab' && p.data && p.data >= o && !(p.board && p.board.eventoId)) {
        pian++;
        if (!ult || p.data > ult) ult = p.data;
      }
    });
  /* Chiusura stimata: date dell'Eucaristia da oggi, saltando quelle già coperte (pubblicate o senza gruppo); le date della serie contano. */
  let stima = null,
    n = 0;
  if (gr > 0) {
    let k = dsData('sab', dsLun(o));
    if (k < o) k = dsAdd(k, 7);
    for (let i = 0; i < 120 && n < gr; i++, k = dsAdd(k, 7)) {
      const s = dsStato('sab', k);
      if (s === 'pub' || s === 'man') continue;
      n++;
      if (n === gr) stima = k;
    }
  }
  return Object.assign(r, {
    dim,
    gr,
    pian: Math.min(pian, gr),
    daFiss: Math.max(0, gr - pian),
    stima
  });
}
function dsFrequenza() {
  const ora = Date.now(),
    an = 365.25 * 864e5,
    us = costruisciUnita(true, false),
    ult = new Map(),
    cnt = new Map();
  pubblicazioni().forEach(e => {
    const t = new Date(e.inizio).getTime();
    if (t > ora) return;
    gruppiEvento(e)
      .flat()
      .forEach(id => {
        const v = ult.get(id);
        if (!v || t > v) ult.set(id, t);
        if (ora - t <= an) cnt.set(id, (cnt.get(id) || 0) + 1);
      });
  });
  const v = us.map(u => {
    const t = Math.max(0, ...u.map(id => ult.get(id) || 0));
    return {
      u,
      lab: unitLabel(u),
      n: Math.max(0, ...u.map(id => cnt.get(id) || 0)),
      mesi: t ? Math.floor((ora - t) / (30.44 * 864e5)) : null
    };
  });
  const s = dsImp().soglia,
    lon = v
      .filter(x => x.mesi != null)
      .sort((a, b) => b.mesi - a.mesi || a.lab.localeCompare(b.lab, 'it'));
  return {
    piu: v
      .filter(x => x.n)
      .sort((a, b) => b.n - a.n || a.lab.localeCompare(b.lab, 'it'))
      .slice(0, 3),
    lon: lon.slice(0, 3),
    sopra: lon.filter(x => x.mesi >= s).length,
    mai: v.filter(x => x.mesi == null).length,
    soglia: s
  };
}
function dsChiSiamo() {
  const y = new Date().getFullYear(),
    B = [0, 0, 0, 0, 0, 0, 0, 0];
  compDati().forEach(e => {
    if (!e.d || !e.d.a) return;
    const a = y - e.d.a;
    if (a >= 0) B[Math.min(7, Math.floor(a / 10))]++;
  });
  const att = S.persone.filter(attiva),
    fam = famiglieAttive();
  return {
    B,
    ruoli: ruoliFam().map(f => [f[1], att.filter(p => haFam(p, f[0])).length]),
    case: fam.filter(f => f.ps.some(p => p.casa)).length,
    auto: fam.filter(f => f.ps.some(p => p.auto)).length
  };
}
/* ---------- disegno ---------- */
/* v0.98: tempo di riferimento (il tempo perché ognuno possa preparare con tutti) e copertura raggiunta in quel tempo. */
function dsTempoRif() {
  const t = tempoRif(),
    c = copertura(),
    mesi = Math.max(1, Math.round(t.giorni / 30.4));
  return `<div class="ds-nota ds-tr" data-tip="Le Parole che servono perché ognuno possa preparare con tutti: (fratelli − 1) ÷ (fratelli per gruppo − 1), con un margine di una volta e mezza. Cambia con il numero dei fratelli. Gli abbinamenti e i turni automatici contano solo questo periodo.">Tempo di riferimento: <b>${t.K} Parole</b>, circa ${mesi} ${mesi === 1 ? 'mese' : 'mesi'} <span class="ds-mut">(${t.N} fratelli, gruppi da ${String(Math.round(t.g * 10) / 10).replace('.', ',')})</span>${c.F > 1 ? `<br>In questo tempo ogni famiglia ha preparato con il <b>${c.med}%</b> delle altre in media, <b>${c.min}%</b> la meno abbinata` : ''}</div>`;
}
/* v0.99.2: con «ds» il collegamento dell'intestazione è il comando da tastiera del riquadro, che contiene altri pulsanti */
function dsTesta(t, i, go, ds) {
  const a = ds ? ` data-ds="${ds}" role="button" tabindex="0"` : '';
  return `<h2 class="ds-h">${i ? ic(i, 's') : ''}<span>${t}</span>${go ? `<span class="ds-go"${a}>${esc(go)} ${ic('cr', 's')}</span>` : ''}</h2>`;
}
function dsDonut(p, sz, col) {
  const r = sz / 2 - 6,
    C = 2 * Math.PI * r;
  return `<svg class="ds-donut" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="var(--bd)" stroke-width="8"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(C * Math.min(100, p)) / 100} ${C}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="var(--ink)" font-weight="700" font-size="${Math.round(sz / 4.6)}">${p}%</text></svg>`;
}
function dsBarre(l, max, col) {
  return l
    .map(
      ([t, v, c, x]) =>
        `<div class="ds-rk"><span>${esc(t)}</span><span class="ds-bar"><i style="width:${max ? Math.max(3, (v / max) * 100) : 0}%;background:${c || col}"></i></span><b>${x != null ? x : v}</b></div>`
    )
    .join('');
}
function dsPunto(s) {
  return s ? `<i class="ds-dot ds-${s}" title="${esc(DS_STATO[s] || '')}"></i>` : '';
}
function dsKpi(k, t, i, n, d, go) {
  return `<div class="card ds-c ds-kp" data-ds="${k}" role="button" tabindex="0">${dsTesta(t, null, go || 'Apri')}<div class="ds-kpi"><span class="ds-ic">${ic(i)}</span><div><b class="ds-big">${n}</b><small>${d}</small></div></div></div>`;
}
var DS_RIQ = [
  [
    'kp',
    () => {
      const c = dsComunita(),
        d = dsDati();
      return (
        `<div class="card ds-c ds-band" data-ds="elenco" role="button" tabindex="0"><div><b>${c.att}</b><span>fratelli</span></div><div><b>${c.fam}</b><span>famiglie</span></div><div><b>${c.figli}</b><span>figli</span></div><div><b>${d.pct}%</b><span>dati</span></div></div>` +
        dsKpi(
          'elenco',
          'Fratelli',
          'users',
          c.att,
          c.non ? `attivi · ${c.non} non più ${dsPl(c.non, 'attivo', 'attivi')}` : 'attivi'
        ) +
        dsKpi(
          'elenco',
          'Famiglie',
          'home',
          c.fam,
          `${c.cop} ${dsPl(c.cop, 'coppia', 'coppie')} · ${c.sin} ${dsPl(c.sin, 'singolo', 'singoli')}`
        ) +
        dsKpi(
          'figli',
          'Figli',
          'child',
          c.figli,
          c.figli
            ? `in ${c.famFi} ${dsPl(c.famFi, 'famiglia', 'famiglie')}${c.sotto10 ? ' · ' + c.sotto10 + ' sotto i 10 anni' : ''}`
            : 'nessuno indicato'
        ) +
        dsKpi(
          'dati',
          'Dati',
          'clip',
          d.pct + '%',
          d.schede
            ? `${d.voci} ${dsPl(d.voci, 'voce', 'voci')} da completare in ${d.schede} ${dsPl(d.schede, 'scheda', 'schede')}`
            : 'schede complete',
          'Completezza'
        )
      );
    }
  ],
  [
    'pr',
    () => {
      const W = dsSettimane(),
        nE = W.filter(w => w.sab.s && w.sab.s !== 'no').length,
        attP = W.filter(w => w.mar.s).length,
        nP = W.filter(w => w.mar.s && w.mar.s !== 'no').length,
        o = dsOggi();
      const prima = W.flatMap(w => [w.sab, w.mar].filter(x => x.s === 'no'))
        .map(x => x.k)
        .sort()[0];
      const mesi = [];
      W.forEach((w, i) => {
        const m = dsGiorno(w.l).getMonth(),
          y = dsGiorno(w.l).getFullYear();
        if (!mesi.length || mesi[mesi.length - 1].m !== m) mesi.push({ m, y, n: 1 });
        else mesi[mesi.length - 1].n++;
      });
      const riga = (lab, cls, f) =>
        `<span class="ds-rl ${cls}">${lab}</span>` +
        W.map(w => `<span class="ds-cl ${cls}">${f(w)}</span>`).join('');
      const altro = w =>
        (w.ev ? '<i class="ds-m ds-man"></i>' : '') +
        (w.fe ? '<i class="ds-m ds-fes"></i>' : '') +
        (w.cm ? `<i class="ds-m ds-cmp">${w.cm}</i>` : '');
      const strip = `<div class="ds-tl"><span></span>${mesi.map(x => `<span class="ds-mo" style="grid-column:span ${x.n}">${MESI_IT[x.m]}${x.m === 0 || mesi[0] === x ? ' ' + x.y : ''}</span>`).join('')}
      ${riga('Settimana', 'ds-wk', w => String(dsGiorno(w.l).getDate()))}${riga(esc(incNome('sab')), '', w => `<button type="button" class="ds-dk" data-dk="${w.sab.k}" aria-label="${esc(dsGg(w.sab.k))}" title="${esc(dsGg(w.sab.k) + ': ' + (DS_STATO[w.sab.s] || 'nessun incontro'))}">${dsPunto(w.sab.s)}</button>`)}
      ${riga(esc(incNome('mar')), '', w => `<button type="button" class="ds-dk" data-dk="${w.mar.k}" aria-label="${esc(dsGg(w.mar.k))}" title="${esc(dsGg(w.mar.k) + ': ' + (DS_STATO[w.mar.s] || 'nessun incontro'))}">${dsPunto(w.mar.s)}</button>`)}
      ${riga('Altri eventi', 'ds-x', w => (w.ev ? `<i class="ds-dot ds-ev" title="${w.ev} ${dsPl(w.ev, 'evento', 'eventi')}"></i>` : ''))}${riga('Festività', 'ds-x', w => (w.fe ? '<i class="ds-dot ds-fe"></i>' : ''))}${riga('Compleanni', 'ds-x', w => (w.cm ? `<i class="ds-cm">${w.cm}</i>` : ''))}${riga('Altro', 'ds-a', w => `<span class="ds-mix">${altro(w)}</span>`)}</div>
      <div class="ds-leg"><span><i class="ds-dot ds-pub"></i>Pubblicato</span><span><i class="ds-dot ds-sor"></i>Sorteggiato, da pubblicare</span><span><i class="ds-dot ds-boz"></i>In bozza</span><span><i class="ds-dot ds-pro"></i>In programma</span><span><i class="ds-dot ds-no"></i>Senza programmazione</span><span><i class="ds-dot ds-man"></i>Senza gruppo (inserito a mano)</span><span><i class="ds-dot ds-ev"></i>Altri eventi</span><span><i class="ds-dot ds-fe"></i>Festività</span><span><i class="ds-cm">n</i>Compleanni</span></div>`;
      const lista = W.flatMap(w => [
        ['sab', w.sab],
        ['mar', w.mar]
      ])
        .filter(([m, x]) => x.s && x.k >= o)
        .sort((a, b) => a[1].k.localeCompare(b[1].k))
        .slice(0, 6)
        .map(
          ([m, x]) =>
            `<button type="button" class="ds-li" data-dk="${x.k}">${dsPunto(x.s)}<span>${esc(dsGg(x.k))} · ${esc(incNome(m))}</span><small class="ds-st ds-st-${x.s}">${esc(DS_STATO[x.s])}</small></button>`
        )
        .join('');
      return `<div class="card ds-c ds-pr" data-ds="calendario">${dsTesta('Programmazione · prossimi 3 mesi', 'cal', 'Calendario', 'calendario')}
      <div class="ds-nums"><span><b>${nE}</b> ${esc(incNome('sab'))} su 13</span><span><b>${nP}</b> ${esc(incNome('mar'))} su ${attP}</span><span class="ds-mut">${prima ? `Prima data senza programmazione: <b class="ds-warn">${esc(dsGg(prima))}</b>` : 'Tutte le date dei prossimi 3 mesi hanno una programmazione'}</span></div>
      <div class="ds-strip">${strip}</div><div class="ds-lista">${lista || '<span class="ds-mut">Nessun incontro nei prossimi 3 mesi.</span>'}</div></div>`;
    }
  ],
  [
    'ci',
    () => {
      if (!S.persone.some(attiva))
        return `<div class="card ds-c ds-ci">${dsTesta('Ciclo di preparazione', 'shuffle')}<span class="ds-mut">Nessun fratello attivo.</span></div>`;
      const c = dsCiclo();
      return `<div class="card ds-c ds-ci" data-ds="manca" role="button" tabindex="0">${dsTesta('Ciclo di preparazione', 'shuffle', 'Chi manca')}
      <div class="ds-kpi">${dsDonut(c.pct, 92, 'var(--oro)')}<div class="ds-ct"><span><b>${c.nPrep}</b> ${dsPl(c.nPrep, 'fratello', 'fratelli')} già ${dsPl(c.nPrep, 'preparato', 'preparati')} su ${c.nOk}</span><span><b>${c.nDa}</b> da preparare · <b>${c.bigl}</b> ${dsPl(c.bigl, 'bigliettino', 'bigliettini')}</span>${c.nPrev ? `<span class="ds-mut">${c.nPrev} già ${dsPl(c.nPrev, 'previsto', 'previsti')} nella serie</span>` : ''}</div></div>
      ${
        c.gr
          ? `<div class="ds-gr"><b>${c.gr} ${dsPl(c.gr, 'gruppo', 'gruppi')}</b> da programmare <span class="ds-mut">(${c.nDa} ${dsPl(c.nDa, 'fratello', 'fratelli')} ÷ ${c.dim} per gruppo)</span></div>
      <div class="ds-gs">${Array.from({ length: Math.min(c.gr, 12) }, (_, i) => `<i class="ds-dot ds-g ${i < c.pian ? 'ds-pro' : 'ds-no'}"></i>`).join('')}<span class="ds-mut">${c.pian ? `${c.pian} nella serie · ` : ''}${c.daFiss ? `<b class="ds-warn">${c.daFiss} da fissare</b>` : 'tutti in calendario'}</span></div>
      ${c.stima ? `<div class="ds-nota">Chiusura del ciclo stimata: <b>${esc(dsGg(c.stima))} ${dsGiorno(c.stima).getFullYear()}</b> <span class="ds-mut">(stima: dipende da coppie, esclusioni e sabati liberi)</span></div>` : ''}`
          : '<div class="ds-gr"><b>Ciclo completo</b></div>'
      }</div>`;
    }
  ],
  [
    'as',
    () => {
      const t = DS_AS,
        a = window.__abb.stat(t),
        mx = Math.max(1, ...a.fasce.map(f => f.n)),
        per = a.mesi
          ? a.mesi >= 12
            ? a.mesi / 12 + ' ' + (a.mesi === 12 ? 'anno' : 'anni')
            : a.mesi + ' mesi'
          : 'sempre';
      return `<div class="card ds-c ds-as" data-ds="abbinamenti">${dsTesta('Abbinamenti', 'grid', 'Tabella completa', 'abbinamenti')}
      <div class="ds-ast"><span class="seg" role="group" aria-label="Incontro">${['sabato', 'martedi'].map(x => `<button type="button" data-ast="${x}" class="${x === t ? 'on' : ''}">${esc(incTipoNome(x))}</button>`).join('')}</span><span class="ds-mut">periodo: ${per}${a.n ? ` · ${a.n} ${dsPl(a.n, 'incontro', 'incontri')} dal ${esc(mncData(a.d0))}${a.nf ? `, ${a.nf} ${dsPl(a.nf, 'programmato', 'programmati')}` : ''}` : ''}</span></div>
      ${
        /* v0.89: sempre visibile, anche senza incontri (valori a 0) */
        `${a.n ? '' : '<div class="ds-mut ds-as0">Ancora nessun incontro con i gruppi: per ora tutti a 0. Contano anche gli incontri programmati.</div>'}<div class="ds-as2"><div><h3 class="ds-sh">${a.tot} coppie di famiglie</h3>${dsBarre(
          a.fasce.map(f => [f.t, f.n, f.c ? 'var(--acc)' : 'var(--oro)']),
          mx
        )}${a.rel ? `<div class="ds-mut ds-pie">In media ${a.med.toFixed(1).replace('.', ',')} volte per coppia</div>` : ''}${dsTempoRif()}</div>
      <div><h3 class="ds-sh">Da abbinare per primi</h3>${a.grad
        .slice(0, 4)
        .map(
          x =>
            `<div class="ds-li"><span><b>${esc(x.a.l)}</b> · <b>${esc(x.b.l)}</b></span><small>${x.n ? x.n + ' ' + dsPl(x.n, 'volta', 'volte') + ', ultima ' + esc(mncData(x.u)) + (x.u > ymd(new Date()) ? ' (programmato)' : '') : 'mai insieme'}</small></div>`
        )
        .join('')}</div></div>`
      }</div>`;
    }
  ],
  [
    'fr',
    () => {
      const f = dsFrequenza(),
        mx = Math.max(1, ...f.piu.map(x => x.n)),
        ml = Math.max(1, ...f.lon.map(x => x.mesi));
      return `<div class="card ds-c ds-fr" data-ds="elenco" role="button" tabindex="0">${dsTesta('Frequenza', 'users', 'Elenco')}
      <h3 class="ds-sh">Hanno preparato più spesso · 12 mesi</h3>${
        f.piu.length
          ? dsBarre(
              f.piu.map(x => [x.lab, x.n]),
              mx,
              'var(--g0)'
            )
          : '<span class="ds-mut">Nessuna preparazione negli ultimi 12 mesi.</span>'
      }
      <h3 class="ds-sh">Da più tempo senza preparare</h3>${
        f.lon.length
          ? dsBarre(
              f.lon.map(x => [
                x.lab,
                x.mesi,
                x.mesi >= f.soglia ? 'var(--acc)' : 'var(--g3)',
                x.mesi + ' mesi'
              ]),
              ml
            )
          : '<span class="ds-mut">Nessuno storico delle preparazioni.</span>'
      }
      <div class="ds-mut ds-pie">${f.sopra} oltre la soglia di ${f.soglia} mesi${f.mai ? ` · ${f.mai} mai preparato` : ''}</div></div>`;
    }
  ],
  [
    'co',
    () => {
      const L = compLista('prox', 'tutti').slice(0, 5);
      return `<div class="card ds-c ds-co" data-ds="compleanni" role="button" tabindex="0">${dsTesta('Compleanni · 30 giorni', 'cal', 'Compleanni')}
      ${L.length ? L.map(e => `<div class="ds-li"><span class="ds-tag${e.diff === 0 ? ' ds-oggi' : ''}">${e.diff === 0 ? 'oggi' : e.diff === 1 ? 'domani' : e.dt.getDate() + ' ' + MESI_IT[e.dt.getMonth()].slice(0, 3).toLowerCase()}</span><b>${esc(e.nome)}</b>${e.t === 'c' ? ' <span class="ds-mut">· figlio</span>' : ''}<small>${e.eta != null ? e.eta + ' anni' : ''}</small></div>`).join('') : '<span class="ds-mut">Nessun compleanno nei prossimi 30 giorni.</span>'}</div>`;
    }
  ],
  [
    'ch',
    () => {
      const c = dsChiSiamo(),
        mx = Math.max(1, ...c.B),
        L = ['0–9', '10–19', '20–29', '30–39', '40–49', '50–59', '60–69', '70+'],
        w = 26,
        g = 6,
        h = 58;
      const svg = `<svg class="ds-hist" width="${8 * (w + g)}" height="${h + 30}" aria-hidden="true">${c.B.map((v, i) => `<rect x="${i * (w + g)}" y="${h - (v / mx) * h + 12}" width="${w}" height="${(v / mx) * h}" rx="3" fill="var(--g1)"/><text x="${i * (w + g) + w / 2}" y="${h + 26}" text-anchor="middle" font-size="9.5" fill="var(--mut)">${L[i]}</text>${v ? `<text x="${i * (w + g) + w / 2}" y="${h - (v / mx) * h + 9}" text-anchor="middle" font-size="9.5" fill="var(--ink)">${v}</text>` : ''}`).join('')}</svg>`;
      return `<div class="card ds-c ds-ch" data-ds="elenco" role="button" tabindex="0">${dsTesta('Chi siamo', 'users', 'Elenco')}<h3 class="ds-sh">Età dei fratelli e dei figli</h3>${svg}
      <h3 class="ds-sh">Ruoli e disponibilità</h3><div class="ds-chips">${c.ruoli.map(([t, n]) => `<span class="ds-tag">${esc(t)} <b>${n}</b></span>`).join('')}<span class="ds-tag">Case <b>${c.case}</b></span><span class="ds-tag">Auto <b>${c.auto}</b></span></div></div>`;
    }
  ]
];
function dsFascia() {
  const v = typeof daFare === 'function' ? daFare() : [],
    el = document.getElementById('ds-fissi');
  if (!el) return;
  el.innerHTML =
    `<span class="ds-fl">Da fare · ${v.length}</span>` +
    (v.length
      ? v
          .map(
            (x, i) =>
              `<button type="button" class="ds-pill ds-${/^inc-/.test(x.id) ? 'err' : x.liv || 'info'}" data-df="${i}" title="${esc(x.d || '')}">${ic(x.liv === 'err' || x.liv === 'avv' ? 'info' : 'ck', 's')}<span>${esc(x.t)}</span></button>`
          )
          .join('')
      : '<span class="ds-mut">Nessuna attività in sospeso.</span>');
  el._v = v;
}
function dsRendi() {
  const c = document.getElementById('ds-corpo');
  if (!c || typeof DS_RIQ === 'undefined' || !DS_RIQ) return;
  dsFascia();
  c.innerHTML = DS_RIQ.map(([k, f]) => {
    try {
      return f();
    } catch (e) {
      console.error(e);
      return `<div class="card ds-c ds-${k}"><span class="ds-mut">Riquadro non disponibile.</span></div>`;
    }
  }).join('');
}
function dsApri(k) {
  switch (k) {
    case 'abbinamenti': {
      const A = window.__abb.AB;
      A.tipo = DS_AS;
      if (!A.mesiMan) A.mesi = window.__abb.perDef(DS_AS);
      A.vista = innerWidth <= 760 ? 'fasce' : 'matrice';
      mostra('abbinamenti');
      break;
    }
    case 'elenco':
      mostra('fratelli');
      break;
    case 'figli':
      mostra('fratelli');
      break;
    case 'dati':
      apriCompletezza();
      break;
    case 'calendario':
      S.cal.vista = 'mese';
      S.cal.mese = new Date();
      mostra('calendario');
      break;
    case 'manca':
      apriMancanti();
      break;
    case 'compleanni':
      apriCompleanni();
      break;
  }
}
document.addEventListener('click', e => {
  const p = e.target.closest('#p-dashboard');
  if (!p) return;
  const f = e.target.closest('[data-df]');
  if (f) {
    const x = (document.getElementById('ds-fissi')._v || [])[+f.dataset.df];
    if (x && x.fn) x.fn();
    return;
  }
  const a = e.target.closest('[data-ast]');
  if (a) {
    DS_AS = a.dataset.ast;
    dsRendi();
    return;
  }
  const d = e.target.closest('[data-dk]');
  if (d) {
    e.stopPropagation();
    const k = d.dataset.dk;
    /* v0.78: una data con una bozza da pubblicare apre l'elenco delle bozze di quel giorno («Pubblica») */
    if (['sab', 'mar'].some(m => dsStato(m, k) === 'boz')) bozzeElenco({ data: k });
    else dsCal(k);
    return;
  }
  const c = e.target.closest('[data-ds]');
  if (c) dsApri(c.dataset.ds);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const c = e.target.closest && e.target.closest('#p-dashboard [data-ds]');
  if (c && e.target === c) {
    e.preventDefault();
    dsApri(c.dataset.ds);
  }
});
/* ---------- Impostazioni → Dashboard ---------- */
function dsAggImp() {
  const d = dsImp(),
    s = (id, v) => {
      const x = document.getElementById(id);
      if (x && document.activeElement !== x) x.value = v;
    };
  s('i-dsdim', d.dim);
  s('i-dssog', d.soglia);
  s('i-dsant', d.anticipo);
  s('i-dspar', d.parola);
  s('i-dsth', d.th);
  s('i-dsr', d.r);
  dsPesoInfo();
  if (S.tab === 'dashboard') dsRendi();
}
/* v0.69.4: emivita automatica calcolata ora, accanto al campo che la forza. */
function dsPesoInfo() {
  const x = document.getElementById('i-dsth-a');
  if (!x) return;
  let P;
  try {
    const f = new Date();
    f.setHours(23, 59, 59, 999);
    P = pesoGiri(pubblicazioni().filter(e => new Date(e.inizio) <= f));
  } catch (e) {
    return;
  }
  const g = v => v.toFixed(1).replace('.', ',').replace(/,0$/, '');
  x.textContent = `0 = automatica: ora ${g(P.Tauto)} giri (${P.N} fratelli attivi, gruppi da ${g(P.g)}).${dsImp().th ? ' In uso: ' + dsImp().th + ' giri.' : ''}`;
}
function dsDimSorteggio() {
  const x = document.getElementById('s-dim');
  if (x) x.value = dsImp().dim;
}
{
  const el = document.getElementById('i-dsh');
  if (el)
    el.addEventListener('change', e => {
      const t = e.target,
        k = {
          'i-dsdim': 'dim',
          'i-dssog': 'soglia',
          'i-dsant': 'anticipo',
          'i-dspar': 'parola',
          'i-dsth': 'th',
          'i-dsr': 'r'
        }[t.id];
      if (!k) return;
      const d = dsImp();
      d[k] = t.value;
      S.impost.dash = normDash(d);
      t.value = S.impost.dash[k];
      if (k === 'dim') dsDimSorteggio();
      dsPesoInfo();
      salvaImp();
      try {
        aggNotifiche();
      } catch (_) {}
    });
}
dsAggImp();
dsDimSorteggio();
if (S.tab === 'dashboard') dsRendi();
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    dsRendi,
    dsStato,
    dsDaFare,
    dsScoperte,
    dsCiclo,
    dsComunita,
    dsDati,
    dsFrequenza,
    dsSettimane,
    dsChiSiamo,
    dsImp,
    normDash,
    dsAttesa,
    DS_RIQ
  });
