/* ================= Calendario ================= */
const fmtData = d =>
  d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
async function caricaVista() {
  if (G.stato !== 'google' || S.tab !== 'calendario') return;
  const v = S.cal.vista,
    d = S.cal.mese;
  const key = v === 'mese' || v === 'due' ? v[0] + d.getFullYear() + '-' + d.getMonth() : 'agenda';
  if (S.cal.caricati.has(key)) return;
  let a, b;
  if (v === 'mese' || v === 'due') {
    a = new Date(d.getFullYear(), d.getMonth(), -7);
    b = new Date(d.getFullYear(), d.getMonth() + (v === 'due' ? 2 : 1), 9);
  } else {
    a = new Date();
    a.setDate(a.getDate() - 30);
    b = new Date();
    b.setDate(b.getDate() + 120);
  }
  $('#c-stato').textContent = 'Caricamento…';
  try {
    const l = await calLista(a, b, false);
    unisciEv(l);
    stRecupera(l);
    S.cal.caricati.add(key);
    $('#c-stato').textContent = '';
    rendiCal();
    rinfresca();
  } catch (e) {
    $('#c-stato').textContent = '';
    errore(e);
  }
}
/* Griglia di un mese (6 settimane); v0.82.1: usata anche dalla vista «Due mesi». */
function calMeseHtml(d) {
  const p1 = new Date(d.getFullYear(), d.getMonth(), 1),
    off = (p1.getDay() + 6) % 7,
    st = new Date(p1);
  st.setDate(1 - off);
  const oggi = ymd(new Date());
  let h = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
    .map(x => `<div class="dw">${x}</div>`)
    .join('');
  for (let i = 0; i < 42; i++) {
    const c = new Date(st);
    c.setDate(st.getDate() + i);
    const k = ymd(c);
    const ev = S.eventi
      .filter(e => {
        if (!evVisibile(e) || !calFiltroVis(e)) return false;
        const g = giorniEv(e);
        return g[0] <= k && k <= g[1];
      })
      .sort((a, b) => a.inizio.localeCompare(b.inizio));
    const fs = festGiorno(k),
      cv = compGiornoVis(k),
      it = [
        ...calStatiGiorno(c, k),
        ...ev.map(
          e =>
            `<button class="evc ${e.tipo}${evCls(e)}${S.cal.sel && S.cal.sel.has(e.id) ? ' sel' : ''}"${evSty(e)} data-e="${esc(e.id)}" title="${esc(evTit(e))}">${e.tuttoGiorno ? '' : giorniEv(e)[0] === k ? e.inizio.slice(11, 16) + ' ' : '↳ '}${esc(evTit(e))}</button>`
        ),
        ...cv.map(
          x =>
            `<span class="evc cvirt ${x.tipo}${evCls(x)}"${evSty(x)} title="${esc(x.desc)}">${esc(evTit(x))}</span>`
        ),
        ...bozzeData(k).map(
          z =>
            `<button type="button" class="evc bzc" data-bz="${esc(k)}" title="${esc('Bozza da pubblicare: ' + z.titolo)}">Bozza · ${esc(z.titolo)}</button>`
        )
      ];
    h += `<div class="dd${c.getMonth() !== d.getMonth() ? ' fuori' : ''}${k === oggi ? ' oggi' : ''}${psCls(c, k)}${fs && fs.civ ? ' fciv' : ''}" data-d="${k}"><span class="n">${c.getDate()}</span>${fs ? `<div class="fest${fs.cr.length ? '' : ' civ'}" title="${esc(fs.righe.join('\n'))}">${esc(fs.nome)}</div>` : ''}${it.slice(0, 3).join('')}${it.length > 3 ? `<div class="more">+${it.length - 3} altri</div>` : ''}</div>`;
  }
  return `<div class="cal${S.cal.sel ? ' selm' : ''}${S.cal.ps ? ' psm' : ''}">${h}</div>`;
}
/* Mesi mostrati: il mese corrente della vista e, in «Due mesi», il successivo. */
function calMesi() {
  const d = S.cal.mese,
    l = [new Date(d.getFullYear(), d.getMonth(), 1)];
  if (S.cal.vista === 'due') l.push(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  return l;
}
function rendiCal() {
  const v = S.cal.vista,
    d = S.cal.mese,
    gg = G.stato === 'google';
  $$('#c-vista button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  $('#c-agg').hidden = !gg;
  $('#c-nota').innerHTML = gg
    ? `${ic('info', 's')}<span>Calendario predefinito di <b>${esc(G.email)}</b>. Gli eventi creati dall'app contengono i gruppi e alimentano i contatori; quelli creati altrove sono mostrati ma non contati.</span>`
    : `${ic('info', 's')}<span>Senza accesso Google gli eventi restano in memoria e non vengono inviati a Google Calendar.</span>`;
  const nm = x => x.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  $('#c-tit').textContent = v === 'mese' ? nm(d) : v === 'due' ? calDueTit() : 'Agenda';
  const corpo = $('#c-corpo');
  if (v === 'mese' || v === 'due') {
    corpo.innerHTML =
      v === 'due'
        ? `<div class="cal2">${calMesi()
            .map(
              x =>
                `<div class="cal2m"><h3>${esc(x.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }))}</h3>${calMeseHtml(x)}</div>`
            )
            .join('')}</div>`
        : calMeseHtml(d);
  } else {
    const a = new Date();
    a.setDate(a.getDate() - 30);
    const b = new Date();
    b.setDate(b.getDate() + 120);
    const ev = S.eventi
      .filter(e => {
        const t = new Date(e.inizio);
        return evVisibile(e) && calFiltroVis(e) && t >= a && t <= b;
      })
      .sort((x, y) => x.inizio.localeCompare(y.inizio));
    const g = new Map();
    ev.forEach(e => {
      const k = e.inizio.slice(0, 10);
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(e);
    });
    {
      const fp = festPref();
      for (const x = new Date(a); x <= b; x.setDate(x.getDate() + 1)) {
        const k = ymd(x);
        if ((festGiorno(k, fp) || compGiornoVis(k).length || bozzeData(k).length) && !g.has(k))
          g.set(k, []);
      }
    }
    const gs = [...g].sort((x, y) => x[0].localeCompare(y[0]));
    corpo.innerHTML = `<div class="agenda">${
      gs
        .map(
          ([k, l]) =>
            `<div class="g"><h3>${esc(fmtData(new Date(k + 'T12:00:00')))}</h3>${(fs => (fs ? (fs.cr.length ? `<div class="it fest"><span class="h">festività</span><div><b>${esc(fs.cr.join(' · '))}</b></div></div>` : '') + (fs.cv ? `<div class="it fest fciv"><span class="h">festa civile</span><div><b>${esc(fs.cv)}</b></div></div>` : '') : ''))(festGiorno(k))}${compGiornoVis(
              k
            )
              .map(
                x =>
                  `<div class="it cvirt ${x.tipo}${evCls(x)}"${evSty(x)}><span class="h">compleanno</span><div><b>${esc(evTit(x))}</b><small>${esc(x.desc)}</small></div></div>`
              )
              .join('')}${bozzeData(k)
              .map(
                z =>
                  `<div class="it bzc" data-bz="${esc(k)}"><span class="h">bozza</span><div><b>${esc(z.titolo)}</b><small>${esc((z.tipo === 'mar' ? 'Distribuzione' : 'Gruppo unico') + ' da pubblicare')}</small></div></div>`
              )
              .join('')}${l
              .map(
                e =>
                  `<div class="it ${e.tipo}${evCls(e)}${S.cal.sel && S.cal.sel.has(e.id) ? ' sel' : ''}"${evSty(e)} data-e="${esc(e.id)}">${S.cal.sel ? '<span class="ck"></span>' : ''}<span class="h">${e.tuttoGiorno ? 'tutto il giorno' : e.inizio.slice(11, 16)}</span><div><b>${esc(evTit(e))}</b>${(() => {
                    const g = giorniEv(e);
                    return g[1] > g[0] ? `<small>fino a ${esc(fmtData(dpD(g[1])))}</small>` : '';
                  })()}${e.luogo ? `<small>${esc(e.luogo)}</small>` : ''}</div></div>`
              )
              .join('')}</div>`
        )
        .join('') || '<div class="vuoto">Nessun evento.</div>'
    }</div>`;
  }
  calSelBar();
  calFiltroAgg();
  requestAnimationFrame(updSB);
  caricaVista();
}
/* ---- v0.71.3: filtro del Calendario («Mostra»): tipi di evento e, nello stesso elenco, compleanni e festività (stesse preferenze delle Impostazioni, sul dispositivo) ---- */
function calFiltroPref() {
  const p = LS.g('calFiltro', null) || {};
  return { sab: p.sab !== false, mar: p.mar !== false, alt: p.alt !== false };
}
function calFiltroVis(e) {
  const p = calFiltroPref();
  return e.tipo === 'sabato'
    ? p.sab
    : e.tipo === 'martedi'
      ? p.mar
      : e.tipo === 'altro'
        ? p.alt
        : true;
}
function calFiltroVoci() {
  const f = calFiltroPref(),
    c = compPrefVista(),
    t = festPref();
  return [
    ['sab', incNome('sab'), f.sab],
    ['mar', incNome('mar'), f.mar],
    ['alt', 'Altri eventi', f.alt],
    ['cfr', 'Compleanni dei fratelli', c.fr],
    ['cfi', 'Compleanni dei figli', c.fi],
    ['fciv', 'Festività civili', t.civ],
    ['fcri', 'Festività cristiane', t.cri]
  ];
}
function calFiltroAgg() {
  const b = $('#c-filtro');
  if (!b) return;
  const n = calFiltroVoci().filter(x => !x[2]).length;
  b.classList.toggle('on', n > 0);
  b.innerHTML = `Mostra${n ? ` <span class="bd">${n} ${n === 1 ? 'nascosto' : 'nascosti'}</span>` : ''}`;
  b.setAttribute(
    'aria-label',
    n ? `Mostra: ${n} ${n === 1 ? 'categoria nascosta' : 'categorie nascoste'}` : 'Mostra'
  );
}
function calFiltroSet(k, v) {
  if (k === 'sab' || k === 'mar' || k === 'alt') {
    const f = calFiltroPref();
    f[k] = v;
    LS.s('calFiltro', f);
    rendiCal();
    return;
  }
  const ck = { cfr: '#i-cfr', cfi: '#i-cfi', fciv: '#i-fciv', fcri: '#i-fcri' }[k],
    el = ck && $(ck);
  if (!el) return;
  el.checked = v;
  if (k === 'cfr' || k === 'cfi') compCambiaVista();
  else festCambia();
}
function calFiltroApri(a) {
  const corpo = () =>
    calFiltroVoci()
      .map(
        ([k, t, on]) =>
          `<label class="cf-r"><input type="checkbox" data-cf="${k}"${on ? ' checked' : ''}><span>${esc(t)}</span></label>`
      )
      .join('') + '<button type="button" data-cf-tutti="1" class="cf-t">Mostra tutto</button>';
  const p = nuovoPop(corpo(), a, 'calf');
  p.addEventListener('change', e => {
    const i = e.target.closest('[data-cf]');
    if (i) calFiltroSet(i.dataset.cf, i.checked);
  });
  p.addEventListener('click', e => {
    if (!e.target.closest('[data-cf-tutti]')) return;
    calFiltroVoci().forEach(([k, , on]) => {
      if (!on) calFiltroSet(k, true);
    });
    p.innerHTML = corpo();
  });
}
function calVisibili() {
  const d = S.cal.mese;
  if (S.cal.vista === 'mese' || S.cal.vista === 'due') {
    const ms = calMesi().map(x => x.getFullYear() + '-' + z2(x.getMonth() + 1));
    return S.eventi.filter(
      e => evVisibile(e) && calFiltroVis(e) && ms.includes(e.inizio.slice(0, 7))
    );
  }
  const a = new Date();
  a.setDate(a.getDate() - 30);
  const b = new Date();
  b.setDate(b.getDate() + 120);
  return S.eventi.filter(e => {
    const t = new Date(e.inizio);
    return evVisibile(e) && calFiltroVis(e) && t >= a && t <= b;
  });
}
function calSelBar() {
  const s = S.cal.sel,
    b = $('#c-sel');
  b.classList.toggle('on', !!s);
  b.setAttribute('aria-pressed', s ? 'true' : 'false');
  b.textContent = s ? 'Fine selezione' : 'Seleziona';
  const bar = $('#c-selbar');
  bar.hidden = !s;
  if (!s) return;
  const n = s.size;
  $('#c-seln').textContent =
    n === 0
      ? 'Nessun evento selezionato'
      : n === 1
        ? '1 evento selezionato'
        : `${n} eventi selezionati`;
  $('#c-selall').textContent =
    S.cal.vista === 'mese'
      ? 'Seleziona tutti del mese'
      : S.cal.vista === 'due'
        ? 'Seleziona tutti dei due mesi'
        : 'Seleziona tutti';
  $('#c-selnone').disabled = !n;
  $('#c-del').disabled = !n;
  $('#c-mod').disabled = !n;
}
function calTogli(ids) {
  const s = S.cal.sel;
  if (!s || !ids.length) return;
  const tutti = ids.every(i => s.has(i));
  ids.forEach(i => (tutti ? s.delete(i) : s.add(i)));
  $$('#c-corpo [data-e]').forEach(el => el.classList.toggle('sel', s.has(el.dataset.e)));
  calSelBar();
}
const attendi = ms => new Promise(r => setTimeout(r, ms));
async function calEliminaSel() {
  const s = S.cal.sel;
  if (!s || !s.size) return;
  const l = S.eventi.filter(e => s.has(e.id)).sort((a, b) => a.inizio.localeCompare(b.inizio));
  if (!l.length) {
    s.clear();
    calSelBar();
    return;
  }
  const dt = e => e.inizio.slice(0, 10).split('-').reverse().join('/'),
    gg = G.stato === 'google';
  const el =
    l
      .slice(0, 12)
      .map(e => `<span style="display:block">${dt(e)} · ${esc(e.titolo)}</span>`)
      .join('') +
    (l.length > 12
      ? `<span style="display:block" class="mut">… e altri ${l.length - 12}</span>`
      : '');
  const ok = await conferma(
    l.length === 1 ? "Eliminare l'evento?" : `Eliminare ${l.length} eventi?`,
    `${gg ? 'Gli eventi saranno cancellati in modo definitivo da Google Calendar. ' : ''}I contatori delle presenze saranno ricalcolati.<span style="display:block;margin-top:.6rem;max-height:14rem;overflow:auto;font-size:.88rem">${el}</span>`,
    'Elimina'
  );
  if (!ok) return;
  const chi = await stChiediElimina(l.map(e => e.id));
  if (!chi) return;
  const btn = $('#c-del'),
    fatti = [],
    falliti = [];
  btn.disabled = true;
  let sess = null;
  for (let i = 0; i < l.length; i++) {
    const e = l[i];
    $('#c-stato').textContent = `Eliminazione ${i + 1} di ${l.length}…`;
    if (gg) {
      let esito = null;
      for (let t = 0; t < 3 && !esito; t++) {
        try {
          await api(`${CAL}/${enc(e.id)}`, { method: 'DELETE' });
          esito = 'ok';
        } catch (er) {
          if (er && er.sess) {
            sess = er;
            esito = 'stop';
          } else if (er && (er.status === 410 || er.status === 404)) esito = 'ok';
          else if (er && er.status === 429 && t < 2) await attendi(1200 * (t + 1));
          else esito = { er };
        }
      }
      if (esito === 'stop') break;
      if (esito === 'ok') fatti.push(e);
      else
        falliti.push({
          e,
          m:
            esito.er && esito.er.status === 403
              ? 'non modificabile da questo account'
              : (esito.er && esito.er.message) || 'errore'
        });
    } else fatti.push(e);
  }
  $('#c-stato').textContent = '';
  const idf = new Set(fatti.map(e => e.id));
  S.eventi = S.eventi.filter(e => !idf.has(e.id));
  if (fatti.length)
    portaleProgramma(); /* v0.78.1: anche l'eliminazione multipla aggiorna il portale */
  fatti.forEach(e => s.delete(e.id));
  ['sab', 'mar'].forEach(m => {
    if (S.board[m] && idf.has(S.board[m].eventoId)) S.board[m].eventoId = null;
  });
  {
    const ids = fatti.map(e => e.id),
      c2 = { togli: chi.togli, voci: chi.voci.filter(v => idf.has(v.ev)) },
      tolte = stEliminati(ids, c2);
    if (ids.some(id => stTrova(id)))
      modificato(
        `Eliminati ${fatti.length} eventi dal calendario${tolte ? ' e tolta la marcatura dei fratelli' : ''}`
      );
    if (chi.togli && c2.voci.length && !tolte)
      toast(
        "La marcatura non è stata tolta: il ciclo è cambiato dopo. Verificare «Preparato nel ciclo» nell'elenco."
      );
  }
  if (fatti.length)
    registra(
      'calendario',
      `Eliminati ${fatti.length} eventi dal calendario: ` +
        fatti
          .slice(0, 6)
          .map(e => `«${e.titolo}» (${dt(e)})`)
          .join(', ') +
        (fatti.length > 6 ? ` e altri ${fatti.length - 6}` : '')
    );
  aggiornaIndicatore();
  if (sess) {
    errore(sess);
  } else if (falliti.length) {
    toast(`Eliminati ${fatti.length} eventi; ${falliti.length} non eliminati (${falliti[0].m}).`);
    falliti.forEach(f =>
      registra('calendario', `Eliminazione non riuscita per «${f.e.titolo}» (${dt(f.e)}): ${f.m}`)
    );
  } else {
    toast(fatti.length === 1 ? 'Evento eliminato.' : `${fatti.length} eventi eliminati.`);
    S.cal.sel = null;
  }
  rendiCal();
  rinfresca();
  stato();
}
$('#c-sel').addEventListener('click', () => {
  S.cal.sel = S.cal.sel ? null : new Set();
  rendiCal();
});
$('#c-selall').addEventListener('click', () => {
  const s = S.cal.sel;
  if (!s) return;
  calVisibili().forEach(e => s.add(e.id));
  $$('#c-corpo [data-e]').forEach(el => el.classList.toggle('sel', s.has(el.dataset.e)));
  calSelBar();
});
$('#c-selnone').addEventListener('click', () => {
  const s = S.cal.sel;
  if (!s) return;
  s.clear();
  $$('#c-corpo [data-e]').forEach(el => el.classList.remove('sel'));
  calSelBar();
});
$('#c-del').addEventListener('click', calEliminaSel);
$('#c-mod').addEventListener('click', () => calModSel());
$('#c-corpo').addEventListener('click', e => {
  if (S.cal.ps) {
    psClick(e);
    return;
  }
  if (S.cal.sel) {
    const ev = e.target.closest('[data-e]');
    if (ev) {
      e.stopPropagation();
      calTogli([ev.dataset.e]);
      return;
    }
    const dd = e.target.closest('[data-d]');
    if (dd) calTogli(S.eventi.filter(x => x.inizio.slice(0, 10) === dd.dataset.d).map(x => x.id));
    return;
  }
  const bz = e.target.closest('[data-bz]');
  if (bz) {
    e.stopPropagation();
    bozzeElenco({ data: bz.dataset.bz });
    return;
  }
  const ds = e.target.closest('[data-dst]');
  if (ds) {
    e.stopPropagation();
    calStatoMenu(ds);
    return;
  }
  const ev = e.target.closest('[data-e]');
  if (ev) {
    e.stopPropagation();
    apriEvento(ev.dataset.e);
    return;
  }
  const dd = e.target.closest('[data-d]');
  if (dd) nuovoEventoScegli(dd.dataset.d);
});
$('#c-prev').addEventListener('click', () => {
  const d = S.cal.mese;
  S.cal.mese = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  rendiCal();
});
$('#c-next').addEventListener('click', () => {
  const d = S.cal.mese;
  S.cal.mese = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  rendiCal();
});
$('#c-oggi').addEventListener('click', () => {
  S.cal.mese = new Date();
  rendiCal();
});
{
  const bf = $('#c-filtro');
  bf.addEventListener('pointerdown', () => {
    bf._ap = !!$('#pop.calf');
  });
  bf.addEventListener('click', e => {
    if (bf._ap) {
      bf._ap = false;
      return;
    }
    calFiltroApri(e.currentTarget);
  });
}
$('#c-agg').addEventListener('click', async () => {
  S.cal.caricati = new Set();
  try {
    await caricaStorico();
  } catch (e) {
    errore(e);
    return;
  }
  rendiCal();
  rendiFratelli();
  toast('Calendario aggiornato.');
});
$('#c-vista').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) {
    S.cal.vista = b.dataset.v;
    rendiCal();
  }
});
/* v0.82: menu «Altro» della barra (comandi poco usati). */
$('#c-altro').addEventListener('click', e => {
  const pp = nuovoPop(
    `<button type="button" data-cal="modelli">Modelli di evento…</button><button type="button" data-cal="pause">Giorni senza incontro…</button><button type="button" data-cal="storico">Storico delle pubblicazioni…</button>`,
    e.currentTarget,
    'alt'
  );
  pp.addEventListener('click', ev => {
    const b = ev.target.closest('[data-cal]');
    if (!b) return;
    chiudiPop();
    if (b.dataset.cal === 'modelli') modelliElenco();
    else if (b.dataset.cal === 'pause') psAvvia();
    else apriStorico(null);
  });
});
/* ---- v0.82: stato dei giorni d'incontro nelle celle del mese (come la Dashboard): da programmare, in programma,
   da pubblicare, nessun incontro. Gli eventi e le bozze hanno già il loro segno. ---- */
const CAL_ST = {
  no: m => incNome(m) + ': da programmare',
  pro: m => incNome(m) + ': da sorteggiare',
  sor: m => incNome(m) + ': da pubblicare',
  ni: m => 'Nessun incontro · ' + incNome(m)
};
function calStatiGiorno(c, k) {
  return ['sab', 'mar']
    .filter(m => c.getDay() === incDow(m))
    .map(m => {
      const s = dsStato(m, k);
      if (!CAL_ST[s]) return '';
      const p = s === 'ni' ? pausaDi(m, k) : null,
        tt = CAL_ST[s](m) + (p && p.m ? ' (' + p.m + ')' : '');
      const et = s === 'ni' ? 'Nessun incontro' : tt;
      return `<button type="button" class="evc dst dst-${s}" data-dst="${m}|${k}" title="${esc(tt)}">${esc(et)}</button>`;
    })
    .filter(Boolean);
}
function calStatoMenu(b) {
  const [m, k] = b.dataset.dst.split('|'),
    s = dsStato(m, k),
    p = s === 'ni' ? pausaDi(m, k) : null,
    v = p
      ? [
          ['pmod', 'Modifica «nessun incontro»…'],
          ['pdel', 'Togli «nessun incontro»']
        ]
      : [
          ['srt', 'Vai al Sorteggio (' + incNome(m) + ')'],
          ['ev', 'Nuovo evento ' + incNome(m) + ' in questa data'],
          ['pnew', 'Nessun incontro in questa data…']
        ];
  const pp = nuovoPop(
    `<div class="t">${esc(dataIt(k))} · ${esc(incNome(m))}</div>` +
      v.map(([a, t]) => `<button type="button" data-csa="${a}">${esc(t)}</button>`).join(''),
    b,
    'alt'
  );
  pp.addEventListener('click', e => {
    const x = e.target.closest('[data-csa]');
    if (!x) return;
    chiudiPop();
    const a = x.dataset.csa;
    if (a === 'pmod') pausaDlg({ id: p.id });
    else if (a === 'pdel') pausaElimina(p.id);
    else if (a === 'pnew') pausaDlg({ k, m });
    else if (a === 'srt') {
      mostra('sorteggio');
      if (S.bzVista) bozzeVista(false);
      impostaModo(m);
    } else if (a === 'ev') {
      const mm = modello(m === 'sab' ? 'm-eu-osp' : 'm-par-com');
      apriEvento(
        null,
        mm && mm.tipo === dsTipo(m)
          ? modelloDef(mm, k)
          : { tipo: dsTipo(m), titolo: incNome(m), data: k, ora: S.impost.orari[m] }
      );
    }
  });
}
$('#c-nuovo').addEventListener('click', () => nuovoEventoScegli(ymd(new Date())));
const luoghiOpz = sel => luoghiOpzioni(sel);
const pulisciU = us => (us || []).map(u => u.filter(i => P(i))).filter(u => u.length);
function strutturaDaBoard(m) {
  const b = S.board[m];
  if (m === 'mar') sincResp(b);
  if (m === 'sab') return { unita: b.cont[0].unita.map(u => u.slice()) };
  return {
    gruppi: b.cont.slice(0, -1).map(c => ({ unita: c.unita.map(u => u.slice()), resp: c.resp }))
  };
}
function pubblicaDaBoard(m) {
  const b = S.board[m];
  if (!b) return;
  const st = strutturaDaBoard(m),
    mp = modelloPred(m) /* v0.84: modello predefinito della pubblicazione */,
    tipo = mp ? mp.tipo : m === 'sab' ? 'sabato' : 'martedi'; /* v0.90: il tipo segue il modello */
  const ex = b.eventoId ? S.eventi.find(e => e.id === b.eventoId) : null;
  if (ex) {
    apriEvento(ex.id, null, { struttura: st, mode: m });
    return;
  }
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  const dow = incDow(m);
  d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7 || 7));
  const bz = b.bozza ? bozzaTrova(b.bozza) : null; /* v0.78: data prevista della bozza */
  apriEvento(null, {
    tipo,
    titolo: mp ? mp.titolo : incNome(m),
    data: bz && bz.data ? bz.data : ymd(d),
    ora: (mp && mp.ora) || S.impost.orari[m],
    fin: mp ? mp.fin : '',
    luogo: mp && mp.luogo && luogoInElenco(mp.luogo) ? mp.luogo : '',
    mod: mp ? mp.id : '',
    struttura: st,
    mode: m
  });
}
function apriEvento(id, def, agg) {
  chiudiPop();
  let e = id ? S.eventi.find(x => x.id === id) : null;
  const nuovo = !e;
  if (e && evCompleanno(e)) {
    apriCompleannoEv(e);
    return;
  }
  const st =
    (agg && agg.struttura) ||
    (def && def.struttura) ||
    (e && (e.unita ? { unita: e.unita } : e.gruppi ? { gruppi: e.gruppi } : null)) ||
    null;
  let tipo = e ? e.tipo : def.tipo;
  /* v0.84: modello dell'evento (con i gruppi: quelli dei sorteggi del tipo; senza: quelli di «Nuovo evento») */
  let mod = e ? e.mod || '' : (def && def.mod) || '';
  if (!mod) {
    const m0 = modelloEv(Object.assign({ tipo }, st || {}));
    if (m0) mod = m0.id;
  }
  const modL = modelliPer(!!st, tipo);
  if (mod && !modL.some(m => m.id === mod) && modello(mod)) modL.push(modello(mod));
  const val = {
    titolo: e ? e.titolo : def.titolo,
    data: e ? giorniEv(e)[0] : def.data,
    data2: e ? giorniEv(e)[1] : def.data,
    ini: e ? e.inizio.slice(11, 16) : def.ora || '21:00',
    fin: e
      ? e.fine.slice(11, 16)
      : def.fin
        ? def.fin
        : (() => {
            const [h, mi] = (def.ora || '21:00').split(':').map(Number);
            return `${z2((h + 2) % 24)}:${z2(mi)}`;
          })(),
    luogo: e ? e.luogo : def.luogo ? def.luogo : S.luoghi[0] ? luogoTesto(S.luoghi[0]) : '',
    desc: e ? e.descrizione : def.desc || ''
  };
  const descMod = () => {
    const m = modello(mod);
    return m && m.desc ? m.desc + '\n\n' : '';
  };
  if (st && (agg || nuovo))
    val.desc = (nuovo ? descMod() : '') + testoStruttura(Object.assign({ tipo }, st));
  const inList = luogoInElenco(val.luogo);
  const nPers = st
    ? st.unita
      ? st.unita.flat().length
      : st.gruppi.flatMap(g => g.unita).flat().length
    : 0;
  const dr = `<div class="scrim" id="scr"><aside class="drawer" role="dialog" aria-label="Evento"><header><h2>${nuovo ? (st ? 'Inserisci nel calendario' : 'Nuovo evento') : 'Evento'}</h2><button class="btn gh sm" data-x="1" aria-label="Chiudi">${ic('x')}</button></header><div class="body">
    ${st ? `<div class="note" style="margin-bottom:.9rem">${ic('info', 's')}<span>${st.unita ? 'Gruppo unico' : 'Distribuzione in gruppi'}: ${nPers} fratelli. Il testo seguente è generato dai gruppi e resta modificabile.</span></div>` : ''}
    ${e && e.tuttoGiorno ? `<div class="note" style="margin-bottom:.9rem">${ic('info', 's')}<span>Evento per l'intera giornata: salvandolo diventerà un evento con orario.</span></div>` : ''}
    ${modL.length ? `<div class="fld"><label for="ev-mod-sel">Modello</label><div class="row" style="gap:var(--sp2);flex-wrap:nowrap"><select id="ev-mod-sel" style="flex:1;min-width:0">${st ? '' : `<option value=""${mod ? '' : ' selected'}>Nessun modello</option>`}${modL.map(m => `<option value="${esc(m.id)}"${m.id === mod ? ' selected' : ''}>${esc((m.s ? m.s + ' ' : '') + m.titolo)}</option>`).join('')}</select><button class="btn sm" id="ev-salvamod" type="button" style="flex:none" title="Crea un nuovo modello di evento con titolo, colori, orario, luogo e descrizione di questo evento">Salva come modello</button></div></div>` : ''}
    <div class="fld"><label for="ev-tit">Titolo</label><input type="text" id="ev-tit" value="${esc(val.titolo)}"></div>
    <div class="fld"><label for="ev-stile">Colore e simbolo</label><div><button type="button" class="btn sm stb" id="ev-stile" aria-haspopup="dialog" title="Colore dell'evento in Google Calendar e simbolo all'inizio del titolo"></button></div></div>
    <div class="fld"><label>${tipo === 'altro' ? 'Data o intervallo di date' : 'Data'}</label>${dpHtml('ev-data', val.data, val.data2, { single: tipo !== 'altro' || !!st, idEnd: 'ev-data2', label: "Data dell'evento" })}</div>
    <div class="inl"><div class="fld"><label for="ev-ini">Inizio</label><input type="time" id="ev-ini" value="${val.ini}"></div><div class="fld"><label for="ev-fin">Fine</label><input type="time" id="ev-fin" value="${val.fin}"></div></div>
    <div class="fld"><label for="ev-luogo">Luogo</label><select id="ev-luogo">${luoghiOpz(val.luogo)}<option value="__alt"${!inList ? ' selected' : ''}>Altro luogo…</option></select></div>
    <div class="fld" id="ev-alt-w" ${inList ? 'hidden' : ''}><input type="text" id="ev-alt" placeholder="Nome e indirizzo" value="${inList ? '' : esc(val.luogo)}"></div>${luogoCasaHtml('ev', val.luogo)}
    <div class="fld"><label for="ev-desc">Descrizione${st ? ' (testo dei gruppi)' : ''}</label><textarea id="ev-desc" rows="10">${esc(val.desc)}</textarea></div>
    <div class="row">${st ? `<span class="seg sm" id="ev-fmt" role="group" aria-label="Formato del testo"><button data-v="esteso" type="button" title="Un nome per riga. Premuto di nuovo, riscrive il testo dai gruppi">Nomi a capo</button><button data-v="compatto" type="button" title="Tutti i nomi del gruppo sulla stessa riga. Premuto di nuovo, riscrive il testo dai gruppi">Nomi in linea</button></span>` : ''}<button class="btn sm" id="ev-copia" type="button" title="Copia il testo negli appunti">Copia testo</button></div>
    ${
      st && st.unita
        ? (() => {
            const v = e ? stTrova(e.id) : null,
              gia = !!(v && v.marc === 'si'),
              auto = turnoEu() === 'auto',
              on = nuovo || gia || auto;
            return `<label class="tg ev-marca" style="margin-top:.8rem"${auto ? ' hidden' : ''}><input type="checkbox" id="ev-marca"${on ? ' checked' : ''}${gia ? ' disabled' : ''}><span>Marca i fratelli alla pubblicazione<small>${gia ? "I fratelli di questo evento sono già marcati. Se il gruppo cambia, la marcatura si aggiorna; eliminando l'evento si può togliere." : 'I fratelli del gruppo saranno marcati come «Preparato nel ciclo» e non rientreranno nei prossimi sorteggi unici finché il ciclo non sarà concluso. Prima di pubblicare è chiesta conferma.'}</small></span></label>`;
          })()
        : ''
    }
    ${!nuovo && st ? `<div class="row" style="margin-top:.6rem"><button class="btn sm" id="ev-mod" type="button">${ic('shuffle', 's')}Modifica i gruppi nel sorteggio</button>${`<button class="btn sm" id="ev-sposta" type="button" aria-expanded="false" title="Sposta l'incontro, oppure un solo gruppo, a un'altra data; gli altri eventi non si spostano">${ic('cal', 's')}Sposta a un'altra data…</button>`}</div>${spostaHtml(tipo, st, val.data)}` : ''}
    <div class="mut" style="font-size:.78rem;margin-top:.9rem">${G.stato === 'google' ? "L'evento sarà scritto nel calendario predefinito dell'account Google." : "Senza accesso Google l'evento resta in memoria e non viene pubblicato nel calendario."}</div>
  </div><footer>${nuovo ? '' : '<button class="btn dg" id="ev-del" type="button">' + ic('trash', 's') + 'Elimina</button>'}${!nuovo && !st && !e.tuttoGiorno ? '<button class="btn" id="ev-rip" type="button" title="Copia l\'evento in altre date: ogni data è un evento a sé">Ripeti…</button>' : ''}<span style="flex:1"></span><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="ev-ok" type="button">${nuovo ? 'Pubblica nel calendario' : 'Salva le modifiche'}</button></footer></aside></div>`;
  const host = $('#host');
  hostStacca();
  host.innerHTML = dr;
  host.addEventListener('click', hostClick);
  iniDP(host);
  $('#ev-luogo').addEventListener('change', () => luogoSceltaAgg('ev'));
  let cs = e ? (e.app ? e.cs || '' : e.colorId && evColore(e.colorId) ? e.colorId : '') : '',
    ss = e && e.app ? e.ss || '' : '';
  {
    const bs = $('#ev-stile'),
      aggS = () => {
        bs.innerHTML = stileBott(
          evStileCalc(Object.assign({ tipo, cs, ss, mod }, st || {})),
          !cs && !ss
        );
      };
    aggS();
    const ms = $('#ev-mod-sel');
    if (ms)
      ms.addEventListener('change', () => {
        const ant = modello(mod),
          m = modello(ms.value),
          ti = $('#ev-tit');
        mod = ms.value;
        if (m && (!ti.value.trim() || (ant && ti.value.trim() === ant.titolo))) ti.value = m.titolo;
        cs = '';
        ss = '';
        /* v0.90: anche con i gruppi il modello decide il tipo dell'evento (Eucaristia, Parola, altro) */
        if (m) {
          tipo = m.tipo;
          if (m.ora) $('#ev-ini').value = m.ora;
          if (m.fin) $('#ev-fin').value = m.fin;
          const dsc = $('#ev-desc');
          if (!st && m.desc && (!dsc.value.trim() || (ant && dsc.value === ant.desc)))
            dsc.value = m.desc;
          if (m.luogo && luogoInElenco(m.luogo)) {
            $('#ev-luogo').value = m.luogo;
            luogoSceltaAgg('ev');
          }
        }
        aggS();
      });
    bs.addEventListener('click', () =>
      apriStilePick(
        bs,
        { c: cs, s: ss },
        {
          evento: true,
          pred: (() => {
            const m = modelloEv(Object.assign({ tipo, mod }, st || {}));
            return m ? { c: m.g, s: m.s } : tipoStile(tipo);
          })()
        },
        (c, x) => {
          cs = c;
          ss = x;
          aggS();
        }
      )
    );
  }
  let cf = S.impost.descFmt || 'esteso';
  const fm = $('#ev-fmt');
  if (fm) {
    const aggF = () =>
      $$('#ev-fmt button').forEach(b => b.classList.toggle('on', b.dataset.v === cf));
    aggF();
    fm.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      const cur = $('#ev-desc').value,
        gen = testoStruttura(Object.assign({ tipo }, st), cf);
      if (b.dataset.v === cf && cur === gen) return;
      if (cur !== gen && !fm.dataset.arm) {
        fm.dataset.arm = '1';
        toast('Il testo è stato modificato a mano: premere di nuovo per sostituirlo.');
        setTimeout(() => {
          delete fm.dataset.arm;
        }, 4000);
        return;
      }
      delete fm.dataset.arm;
      cf = b.dataset.v;
      aggF();
      $('#ev-desc').value = testoStruttura(Object.assign({ tipo }, st), cf);
    });
  }
  $('#ev-copia').addEventListener('click', () => copiaTesto($('#ev-desc').value));
  const bMod = $('#ev-mod');
  if (bMod)
    bMod.addEventListener('click', () => {
      caricaEvento(e);
    });
  const sp = $('#ev-sposta');
  if (sp)
    spostaInit(e, tipo, st, () => ({
      cs,
      ss,
      cf,
      luogo: luogoLeggi('ev')
    }));
  $('#ev-ok').addEventListener('click', async () => {
    const luogo = luogoLeggi('ev');
    const data = $('#ev-data').value,
      data2 = (!st && tipo === 'altro' && $('#ev-data2') && $('#ev-data2').value) || data;
    if (!data) {
      toast('Indicare la data.');
      return;
    }
    if (data2 < data) {
      toast('La data finale precede quella iniziale.');
      return;
    }
    const o = {
      tipo,
      titolo:
        $('#ev-tit').value.trim() ||
        (tipo === 'sabato' || tipo === 'martedi' ? incTipoNome(tipo) : 'Evento'),
      inizio: data + 'T' + ($('#ev-ini').value || '21:00'),
      fine: data2 + 'T' + ($('#ev-fin').value || '23:00'),
      luogo,
      descrizione: $('#ev-desc').value,
      cs,
      ss,
      mod
    };
    if (st) {
      if (st.unita) {
        o.unita = st.unita;
        o.membri = st.unita.flat();
      } else {
        o.gruppi = st.gruppi;
        o.membri = st.gruppi.flatMap(g => g.unita).flat();
      }
    } else o.membri = e ? e.membri : [];
    const btn = $('#ev-ok'),
      mk = $('#ev-marca'),
      marca = !!(mk && mk.checked);
    btn.disabled = true;
    const x = await pubblicaLista([{ o, e }], marca, {
      prog: () => {
        btn.textContent = 'Salvataggio…';
      }
    });
    if (!x) {
      btn.disabled = false;
      return;
    }
    if (x.err) {
      const b2 = $('#ev-ok');
      if (b2) {
        b2.disabled = false;
        b2.textContent = nuovo ? 'Pubblica nel calendario' : 'Salva le modifiche';
      }
      errore(x.err);
      return;
    }
    const r = x.fatti[0].r,
      m = (agg && agg.mode) || (def && def.mode);
    const nbz = m && S.board[m] ? bozzaPubblicata(m, r) : 0;
    if (m && S.board[m]) S.board[m].eventoId = r.id;
    chiudiHost();
    rendiCal();
    rinfresca();
    toast(
      (nuovo
        ? testoEsito(x, 1)
        : 'Evento aggiornato.' + (x.res && x.res.nf ? ` ${x.res.nf} fratelli marcati.` : '')) +
        (nbz ? " Bozza tolta dall'elenco." : '')
    );
  });
  const rip = $('#ev-rip');
  if (rip) rip.addEventListener('click', () => ripetiDlg(e.id));
  const bsm = $('#ev-salvamod');
  if (bsm)
    bsm.addEventListener('click', () => {
      const lg = luogoLeggi('ev');
      modelloDaEvento(
        Object.assign({ tipo, cs, ss, mod, conGruppi: !!st }, st || {}, {
          titolo: $('#ev-tit').value.trim(),
          ora: $('#ev-ini').value,
          fin: $('#ev-fin').value,
          luogo:
            luogoInElenco(lg) && !luogoCasaTesto(lg)
              ? lg
              : luogoCasaDi(lg)
                ? luogoCasaDi(lg).nome
                : '',
          desc: $('#ev-desc').value
        })
      );
    });
  const del = $('#ev-del');
  if (del)
    del.addEventListener('click', async () => {
      if (del.dataset.c !== '1') {
        del.dataset.c = '1';
        del.textContent = "Confermare l'eliminazione";
        return;
      }
      const chi = await stChiediElimina([e.id]);
      if (!chi) {
        del.dataset.c = '';
        del.innerHTML = ic('trash', 's') + 'Elimina';
        return;
      }
      del.disabled = true;
      try {
        await eliminaEvento(e.id);
        ['sab', 'mar'].forEach(m => {
          if (S.board[m] && S.board[m].eventoId === e.id) S.board[m].eventoId = null;
        });
        const tolte = stEliminati([e.id], chi);
        if (stTrova(e.id))
          modificato(
            `Eliminato l'evento «${e.titolo}» del ${dataIt(e.inizio)}${tolte ? ' e tolta la marcatura dei fratelli' : ''}`
          );
        chiudiHost();
        rendiCal();
        rinfresca();
        stato();
        toast(tolte ? 'Evento eliminato; marcatura dei fratelli tolta.' : 'Evento eliminato.');
      } catch (er) {
        del.disabled = false;
        errore(er);
      }
    });
}
/* ---- v0.69.5: «Sposta a un'altra data». Si sposta solo l'incontro o il gruppo scelto: nessuno slittamento degli altri eventi.
   Eucaristia (un solo gruppo) o tutta la Parola: cambia la data dell'evento. Un solo gruppo della Parola: l'evento resta con gli
   altri gruppi e il gruppo diventa un nuovo evento alla nuova data, con lo stesso orario e luogo, in una sola pubblicazione.
   Lo storico segue (stPubblicati aggiorna la voce dell'evento e ne aggiunge una per il nuovo), quindi ciclo, abbinamenti e peso
   contano la nuova data. La marcatura del ciclo non cambia. ---- */
function spostaHtml(tipo, st, data) {
  if (!st) return '';
  const gs = st.gruppi || [],
    nome = g => {
      const u = (g.unita || []).find(x => x && x.length && S.byId.has(x[0]));
      return u ? unitLabel(u) : '—';
    };
  return `<div class="ev-sp" id="ev-sp" hidden><div class="inl"><div class="fld"><label for="ev-sp-d">Nuova data</label><input type="date" id="ev-sp-d" value="${data}"></div>
    ${gs.length > 1 ? `<div class="fld"><label for="ev-sp-g">Che cosa</label><select id="ev-sp-g"><option value="tutti">L'incontro intero</option>${gs.map((g, i) => `<option value="${i}">Gruppo ${i + 1} · ${esc(nome(g))} (${(g.unita || []).flat().length})</option>`).join('')}</select></div>` : ''}</div>
    <div class="mut" style="font-size:.78rem;line-height:1.45">${gs.length > 1 ? "Spostando un solo gruppo, l'evento resta con gli altri gruppi e il gruppo diventa un evento a sé alla nuova data." : 'Cambia solo la data di questo evento; gli altri restano dove sono.'} La marcatura del ciclo non cambia; lo storico, gli abbinamenti e il peso nel tempo contano la nuova data.</div>
    <div class="row" style="justify-content:flex-end;margin-top:.5rem"><button class="btn sm" id="ev-sp-x" type="button">Annulla</button><button class="btn sm pri" id="ev-sp-ok" type="button">Sposta</button></div></div>`;
}
function spostaInit(e, tipo, st, cur) {
  const b = $('#ev-sposta'),
    w = $('#ev-sp');
  b.addEventListener('click', () => {
    w.hidden = !w.hidden;
    b.setAttribute('aria-expanded', String(!w.hidden));
    if (!w.hidden) $('#ev-sp-d').focus();
  });
  $('#ev-sp-x').addEventListener('click', () => {
    w.hidden = true;
    b.setAttribute('aria-expanded', 'false');
  });
  $('#ev-sp-ok').addEventListener('click', async () => {
    const d = $('#ev-sp-d').value,
      gs = $('#ev-sp-g'),
      gi = gs && gs.value !== 'tutti' ? +gs.value : -1;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) {
      toast('Indicare la nuova data.');
      return;
    }
    if (gi < 0) {
      if (d === e.inizio.slice(0, 10)) {
        toast("La nuova data è uguale a quella dell'evento.");
        return;
      }
      const di = $('#ev-data');
      if (di) {
        di.value = d;
        const d2 = $('#ev-data2');
        if (d2) d2.value = d;
      }
      $('#ev-ok').click();
      return;
    }
    const c = cur(),
      ora = e.inizio.slice(10),
      orf = e.fine.slice(10),
      resto = st.gruppi.filter((_, i) => i !== gi),
      g = st.gruppi[gi];
    const o1 = {
      tipo,
      titolo: e.titolo,
      inizio: e.inizio,
      fine: e.fine,
      luogo: c.luogo,
      descrizione: testoStruttura({ tipo, gruppi: resto }, c.cf),
      cs: c.cs,
      ss: c.ss,
      gruppi: resto,
      membri: resto.flatMap(x => x.unita).flat()
    };
    const o2 = {
      tipo,
      titolo: e.titolo,
      inizio: d + ora,
      fine: d + orf,
      luogo: c.luogo,
      descrizione: testoStruttura({ tipo, gruppi: [g] }, c.cf),
      cs: c.cs,
      ss: c.ss,
      mod: e.mod || '',
      gruppi: [g],
      membri: g.unita.flat()
    };
    const ok = $('#ev-sp-ok');
    ok.disabled = true;
    const x = await pubblicaLista(
      [
        { o: o1, e },
        { o: o2, e: null }
      ],
      false,
      {
        cosa: `il gruppo ${gi + 1} dell'incontro del ${dataIt(e.inizio)} al ${dataIt(o2.inizio)} (l'evento originale resta con ${resto.length} ${resto.length === 1 ? 'gruppo' : 'gruppi'})`
      }
    );
    if (!x) {
      ok.disabled = false;
      return;
    }
    if (x.err) {
      ok.disabled = false;
      errore(x.err);
      return;
    }
    chiudiHost();
    rendiCal();
    rinfresca();
    toast(`Gruppo ${gi + 1} spostato al ${dataIt(o2.inizio)}.`);
  });
}
function caricaEvento(e) {
  const m = e.unita || (e.tipo === 'sabato' && !e.gruppi) ? 'sab' : 'mar',
    un = costruisciUnita(true);
  if (serAttiva()) serieEsci(m);
  if (m === 'sab') {
    const us = pulisciU(e.unita),
      inE = new Set(us.map(uk));
    S.board.sab = {
      cont: [
        { unita: us, resp: null },
        { unita: ordCogn(un.filter(u => !inE.has(uk(u)))), resp: null }
      ],
      eventoId: e.id
    };
  } else {
    const gs = (e.gruppi || []).map(g => {
        const us = pulisciU(g.unita),
          i = us.findIndex(u => uk(u) === g.resp);
        if (i > 0) us.unshift(us.splice(i, 1)[0]);
        return { unita: us, resp: us.length ? uk(us[0]) : null };
      }),
      inE = new Set(gs.flatMap(g => g.unita).map(uk));
    S.board.mar = {
      cont: [...gs, { unita: ordCogn(un.filter(u => !inE.has(uk(u)))), resp: null }],
      eventoId: e.id
    };
  }
  S.hist[m] = { u: [], r: [] };
  chiudiHost();
  impostaModo(m);
  mostra('sorteggio');
  toast('Gruppi caricati nel sorteggio: modifica e poi «Aggiorna evento».');
}

/* ---------- selettore di date (campo unico, intervallo con giorno iniziale e finale) ---------- */
const dpD = k => (k ? new Date(k + 'T12:00:00') : null);
const dpFmt = (k, o) => dpD(k).toLocaleDateString('it-IT', o);
function dpTesto(a, b, single) {
  if (!a) return 'Seleziona la data';
  if (single || !b || a === b)
    return dpFmt(a, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const stesso = dpD(a).getFullYear() === dpD(b).getFullYear();
  return (
    dpFmt(
      a,
      stesso
        ? { day: 'numeric', month: 'short' }
        : { day: 'numeric', month: 'short', year: 'numeric' }
    ) +
    ' → ' +
    dpFmt(b, { day: 'numeric', month: 'short', year: 'numeric' })
  );
}
function dpHtml(id, a, b, o) {
  o = o || {};
  return `<div class="dp" data-single="${o.single ? 1 : 0}"><input type="hidden"${id ? ` id="${id}"` : ''} ${o.attr || ''} value="${a || ''}">${o.single ? '' : `<input type="hidden" data-end${o.idEnd ? ` id="${o.idEnd}"` : ''} value="${b || a || ''}">`}<button type="button" class="dpb" aria-haspopup="dialog" aria-label="${esc(o.label || 'Data')}">${ic('cal')}<span class="dpt"></span></button></div>`;
}
const giorniEv = e => {
  const a = e.inizio.slice(0, 10);
  let b = e.fine ? e.fine.slice(0, 10) : a;
  if (b > a && (e.tuttoGiorno || e.fine.slice(11, 16) === '00:00')) {
    const x = dpD(b);
    x.setDate(x.getDate() - 1);
    b = ymd(x);
  }
  return [a, b < a ? a : b];
};
let DPP = null;
function dpChiudi(rest) {
  if (!DPP) return;
  const d = DPP;
  DPP = null;
  document.removeEventListener('pointerdown', d.out, true);
  document.removeEventListener('keydown', d.key, true);
  window.removeEventListener('resize', d.pos);
  d.el.remove();
  if (rest && d.bt.isConnected) d.bt.focus();
}
function iniDP(root) {
  $$('.dp', root).forEach(w => {
    const i1 = $('input[type=hidden]', w),
      i2 = $('input[data-end]', w),
      single = w.dataset.single === '1',
      bt = $('.dpb', w);
    const agg = () => {
      $('.dpt', w).textContent = dpTesto(i1.value, i2 ? i2.value : null, single);
    };
    agg();
    bt.addEventListener('click', () => {
      if (DPP && DPP.bt === bt) {
        dpChiudi(true);
        return;
      }
      dpApri(i1, i2, single, bt, agg);
    });
  });
}
function dpApri(i1, i2, single, bt, agg) {
  dpChiudi();
  const oggi = ymd(new Date());
  let a = i1.value || '',
    b = (i2 && i2.value) || a,
    pend = false,
    hov = null;
  const base = dpD(a || oggi);
  let vm = new Date(base.getFullYear(), base.getMonth(), 1);
  const el = document.createElement('div');
  el.className = 'dpp';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Selezione della data');
  document.body.appendChild(el);
  const pos = () => {
    const r = bt.getBoundingClientRect(),
      W = window.innerWidth,
      H = window.innerHeight,
      pw = el.offsetWidth,
      ph = el.offsetHeight;
    const x = Math.min(Math.max(8, r.left), Math.max(8, W - pw - 8));
    let y = r.bottom + 6;
    if (y + ph > H - 8) {
      const su = r.top - ph - 6;
      y = su >= 8 ? su : Math.max(8, H - ph - 8);
    }
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  };
  const rango = () => {
    let x = a,
      y = pend && hov ? hov : b;
    if (x && y && y < x) {
      const t = x;
      x = y;
      y = t;
    }
    return [x, y];
  };
  const evid = () => {
    const [x, y] = rango();
    $$('.dpd', el).forEach(c => {
      const k = c.dataset.d;
      c.classList.toggle('a', k === x);
      c.classList.toggle('b', k === y);
      c.classList.toggle('in', !!x && k > x && k < y);
      c.setAttribute('aria-pressed', k >= x && k <= y ? 'true' : 'false');
    });
  };
  const rendi = fk => {
    const off = (vm.getDay() + 6) % 7,
      st = new Date(vm);
    st.setDate(1 - off);
    const prefisso = ymd(vm).slice(0, 7);
    if (!fk || fk.slice(0, 7) !== prefisso)
      fk =
        a && a.slice(0, 7) === prefisso
          ? a
          : oggi.slice(0, 7) === prefisso
            ? oggi
            : prefisso + '-01';
    let g = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
      .map(x => `<div class="dpw">${x}</div>`)
      .join('');
    for (let i = 0; i < 42; i++) {
      const c = new Date(st);
      c.setDate(st.getDate() + i);
      const k = ymd(c);
      g += `<button type="button" class="dpd${c.getMonth() !== vm.getMonth() ? ' out' : ''}${k === oggi ? ' today' : ''}" data-d="${k}" tabindex="${k === fk ? 0 : -1}" aria-label="${esc(dpFmt(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}">${c.getDate()}</button>`;
    }
    el.innerHTML = `<div class="dph"><button type="button" data-nav="-1" aria-label="Mese precedente">${ic('cl')}</button><b aria-live="polite">${esc(vm.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }))}</b><button type="button" data-nav="1" aria-label="Mese successivo">${ic('cr')}</button></div><div class="dpg" role="grid">${g}</div>
      <div class="dpx"><input type="text" class="dtx" data-w="a" value="${isoIt(a)}" placeholder="${single ? 'Scrivi la data' : 'Dal'}" aria-label="${single ? 'Data scritta a mano' : 'Data iniziale scritta a mano'}" autocomplete="off">${single ? '' : `<input type="text" class="dtx" data-w="b" value="${isoIt(b)}" placeholder="Al" aria-label="Data finale scritta a mano" autocomplete="off">`}</div>
      <div class="dpf">${single ? '<small id="dp-h"></small>' : `<small id="dp-h"></small>`}<button type="button" class="btn sm" data-oggi="1">Oggi</button>${single ? `<button type="button" class="btn sm pri" data-ok="1">Applica</button>` : `<button type="button" class="btn sm pri" data-ok="1">Fatto</button>`}</div>`;
    evid();
    ind();
    pos();
  };
  const ind = () => {
    const h = $('#dp-h', el);
    if (h)
      h.textContent = single
        ? 'Tocca un giorno oppure scrivi la data.'
        : pend
          ? 'Tocca il giorno finale, oppure «Fatto» per un solo giorno.'
          : 'Tocca il giorno iniziale, poi quello finale, oppure scrivi le date.';
  };
  const daTesto = () => {
    const xs = $$('.dtx', el);
    if (!xs.length) return true;
    const rr = [];
    for (const x of xs) {
      const v = x.value.trim();
      if (!v) {
        rr.push(null);
        continue;
      }
      const r = pdx(v, true);
      if (!r || r.err) {
        const h = $('#dp-h', el);
        if (h) h.textContent = (r && r.err) || 'Data non riconosciuta.';
        x.classList.add('dterr');
        x.focus();
        return false;
      }
      x.classList.remove('dterr');
      const A = r.a || new Date().getFullYear();
      rr.push(ymd(new Date(A, r.m - 1, r.g)));
    }
    if (rr[0]) {
      a = rr[0];
      b = rr.length > 1 && rr[1] ? rr[1] : a;
      if (b < a) {
        const t = a;
        a = b;
        b = t;
      }
      pend = false;
    } else if (rr.length > 1 && rr[1]) {
      a = b = rr[1];
    }
    return true;
  };
  const conferma = () => {
    if (!a) return;
    i1.value = a;
    if (i2) i2.value = b || a;
    agg();
    i1.dispatchEvent(new Event('input', { bubbles: true }));
    i1.dispatchEvent(new Event('change', { bubbles: true }));
    dpChiudi(true);
  };
  const scegli = k => {
    if (single) {
      a = b = k;
      conferma();
      return;
    }
    if (!pend) {
      a = b = k;
      pend = true;
      hov = null;
      evid();
      ind();
    } else {
      if (k < a) {
        b = a;
        a = k;
      } else b = k;
      pend = false;
      conferma();
    }
  };
  const vaiA = (k, foco) => {
    const d = dpD(k);
    if (d.getFullYear() !== vm.getFullYear() || d.getMonth() !== vm.getMonth())
      vm = new Date(d.getFullYear(), d.getMonth(), 1);
    rendi(k);
    if (foco !== false) {
      const c = $(`[data-d="${k}"]`, el);
      if (c) c.focus();
    }
  };
  el.addEventListener('click', ev => {
    const n = ev.target.closest('[data-nav]');
    if (n) {
      const x = new Date(vm.getFullYear(), vm.getMonth() + +n.dataset.nav, 1);
      vm = x;
      rendi();
      return;
    }
    if (ev.target.closest('[data-oggi]')) {
      if (single || true) {
        vm = new Date(dpD(oggi).getFullYear(), dpD(oggi).getMonth(), 1);
        if (single) {
          scegli(oggi);
        } else {
          scegli(oggi);
          rendi(oggi);
        }
      }
      return;
    }
    if (ev.target.closest('[data-ok]')) {
      if (daTesto()) conferma();
      return;
    }
    const d = ev.target.closest('[data-d]');
    if (d) scegli(d.dataset.d);
  });
  el.addEventListener('mouseover', ev => {
    const d = ev.target.closest('[data-d]');
    if (d && pend) {
      hov = d.dataset.d;
      evid();
    }
  });
  el.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('dtx')) {
      ev.preventDefault();
      if (daTesto()) conferma();
    }
  });
  const key = ev => {
    if (!DPP) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      dpChiudi(true);
      return;
    }
    const c =
      document.activeElement &&
      document.activeElement.closest &&
      document.activeElement.closest('.dpd');
    if (!c || !el.contains(c)) return;
    const k = c.dataset.d,
      d = dpD(k);
    let n = null;
    if (ev.key === 'ArrowLeft') d.setDate(d.getDate() - 1);
    else if (ev.key === 'ArrowRight') d.setDate(d.getDate() + 1);
    else if (ev.key === 'ArrowUp') d.setDate(d.getDate() - 7);
    else if (ev.key === 'ArrowDown') d.setDate(d.getDate() + 7);
    else if (ev.key === 'PageUp') d.setMonth(d.getMonth() - 1);
    else if (ev.key === 'PageDown') d.setMonth(d.getMonth() + 1);
    else return;
    ev.preventDefault();
    n = ymd(d);
    if (pend) {
      hov = n;
    }
    vaiA(n);
  };
  const out = ev => {
    if (!el.contains(ev.target) && !bt.contains(ev.target)) dpChiudi(false);
  };
  DPP = { el, bt, out, key, pos };
  document.addEventListener('pointerdown', out, true);
  document.addEventListener('keydown', key, true);
  window.addEventListener('resize', pos);
  rendi(a || oggi);
  {
    const f = $('.dpd[tabindex="0"]', el);
    if (f) f.focus();
  }
}
