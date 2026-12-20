/* ---- Lavagna: rendering ---- */
const bEl = m => $(m === 'sab' ? '#b-sab' : '#b-mar');
/* v0.99.1: chiude o apre i Parametri di tutte le schede del Sorteggio; senza «quieto» ridisegna i gruppi, che occupano lo spazio
   liberato. parAuto: dopo un sorteggio si chiudono al telefono e sul portatile (1001-1599 px), dove i gruppi non stanno interi. */
function parChiudi(c, quieto) {
  $$('.par').forEach(p => {
    p.classList.toggle('coll', c);
    const h = p.querySelector(':scope>h2');
    if (h) {
      h.setAttribute('aria-expanded', c ? 'false' : 'true');
      h.title = c ? 'Apri i parametri' : 'Riduci i parametri';
    }
  });
  if (quieto) return;
  if (S.tab === 'sorteggio' && (S.mode === 'sab' || S.mode === 'mar') && S.board[S.mode])
    rendiBoard(S.mode);
}
function parAuto() {
  const w = innerWidth;
  if (w <= 760 || (w > 1000 && w < 1600)) parChiudi(true, true);
}
function colsMar(el, n) {
  const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 15,
    w = el.clientWidth || 0;
  if (!w) return Math.max(1, Math.min(3, Math.ceil(n / 2)));
  const mw = 15.5 * fs,
    g = 0.7 * fs,
    mx = Math.max(1, Math.floor((w + g) / (mw + g)));
  return Math.max(1, Math.min(Math.ceil(n / 2), mx));
}
const nomeCont = (m, b, ci) =>
  ci === b.cont.length - 1
    ? m === 'sab'
      ? 'Disponibili'
      : 'Esclusi dal sorteggio'
    : m === 'sab'
      ? 'Gruppo estratto'
      : `Gruppo ${ci + 1}`;
/* v0.68.1: un avviso per ogni ruolo scelto che manca nel gruppo («nessun lettore»). */
function ruoliAvvisi(o, us, w) {
  ruoliFam().forEach(([k, , s]) => {
    if ((o.ruoli || []).includes(k) && !us.some(x => x.rf && x.rf[k])) w.push('nessun ' + s);
  });
}
function avvisi(c) {
  const o = parMar(),
    w = [];
  if (!c.unita.length) return w;
  const us = c.unita.map(info).filter(x => !(o.rari && x.raro));
  if (o.casa) {
    if (!us.some(x => x.casa)) w.push('nessuna casa');
    if (!us.some(x => x.auto)) w.push('nessuna auto');
  }
  ruoliAvvisi(o, us, w);
  if (c.resp == null) w.push('nessun referente');
  else {
    const u = c.unita.find(x => uk(x) === c.resp);
    if (u) {
      if (o.rc && u.length < 2) w.push('referente non in coppia');
      if (o.idon && !info(u).idon) w.push('referente non idoneo');
    }
  }
  return w;
}
function avvisiSab(c) {
  const o = parSab(),
    w = [];
  if (!c.unita.length) return w;
  const us = c.unita.map(info);
  if (o.casa) {
    if (!us.some(x => x.casa)) w.push('nessuna casa');
    if (!us.some(x => x.auto)) w.push('nessuna auto');
  }
  ruoliAvvisi(o, us, w);
  if (o.rc || o.idon) {
    const u = c.unita.find(x => uk(x) === c.resp) || c.unita[0];
    if (u) {
      if (o.rc && u.length < 2) w.push('referente non in coppia');
      if (o.idon && !info(u).idon) w.push('referente non idoneo');
    }
  }
  return w;
}
const MULTI = new Set();
var SEGNI = null,
  TAP = null,
  CTAG = {
    cfl: 'già marcato',
    cfa: 'ripetuto dopo',
    cfin: 'chiude il ciclo',
    cnuo: 'apre il ciclo'
  }; /* v0.67: segni del ciclo sui fratelli del gruppo unico (rendiBoard → chipHTML); ultimo tocco su un fratello (telefono) */
function chipHTML(m, ci, ui, u, c, pool) {
  const ps = upers(u),
    key = uk(u),
    lock = S.lock.has(key),
    isR = c.resp === key,
    n = m === 'sab' && mostraCont && AVANZ ? cont(ps[0]) : null,
    sg = m === 'sab' && ci === 0 && !pool && SEGNI ? SEGNI.M.get(key) : null;
  return `<div class="uchip${S.sel && S.sel.mode === m && S.sel.key === key ? ' selc' : ''}${MULTI.has(key) ? ' msel' : ''}${isR && !pool ? ' isr' : ''}${SOST && SOST.m === m && SOST.key === key ? ' sost-da' : ''}${sg ? ' ' + sg.cls.join(' ') : ''}" data-mode="${m}" data-ci="${ci}" data-ui="${ui}" data-key="${key}" title="${esc(unitLabel(u) + (sg ? ' · ' + sg.t.join(' · ') : ''))}" data-t="${esc(unitLabel(u).toLowerCase())}"><span class="grip" title="Trascina" aria-hidden="true">${ic('grip')}</span><span class="av c${colH(hk(ps[0]))}">${iniz(ps[0])}</span><span class="un"><span class="ups">${chipPers(u, isR && !pool, n)}</span><small>${sg ? `<span class="ctag"><span class="ctl">${esc(sg.t.join(' · '))}</span><span class="cts">${esc(sg.cls.map(x => CTAG[x]).join(' · '))}</span></span>` : ''}${pool && motivoPool(u, m) ? `<span class="why">${esc(motivoPool(u, m))}</span>` : ''}</small></span><span class="acts" style="display:flex">${!pool && (m === 'mar' || c.resp != null) ? `<button class="ib${isR ? ' on' : ''}" data-act="resp" title="Referente del gruppo">${ic('star')}</button>` : ''}${pool ? '' : `<button class="ib${lock ? ' on' : ''}" data-act="lock" title="Blocca nel gruppo">${ic('lock')}</button>`}</span></div>`;
}
function colHTML(m, b, ci) {
  const c = b.cont[ci],
    pool = ci === b.cont.length - 1,
    ps = c.unita.flat().map(P);
  let meta = '';
  if (!pool) {
    const cs = c.unita.filter(u => u.some(i => P(i).casa)).length,
      au = c.unita.filter(u => u.some(i => P(i).auto)).length,
      cn = ps.filter(eCant).length;
    meta =
      `<span class="mt">Case ${cs}</span><span class="mt">Auto ${au}</span><span class="mt">Cantori ${cn}</span>` +
      ruoliFam()
        .filter(
          f => f[0] !== 'cant' && ((m === 'sab' ? parSab() : parMar()).ruoli || []).includes(f[0])
        )
        .map(([k, pl]) => `<span class="mt">${pl} ${ps.filter(p => haFam(p, k)).length}</span>`)
        .join('') +
      fmHtml(fmGruppo(m, b, ci)) +
      (m === 'mar' ? avvisi(c) : avvisiSab(c)).map(w => `<span class="mt w">${w}</span>`).join('');
  }
  return `<section class="col ${pool ? 'p' : 'c' + (ci % 6)}${pool && m === 'mar' ? ' esc' : ''}" data-cont="${ci}" data-mode="${m}"><header><b>${nomeCont(m, b, ci)}</b><span>${ps.length} fratelli</span></header>${pool && c.unita.length > 6 ? '<input class="pq" type="text" placeholder="Cerca nell\'elenco">' : ''}<div class="meta">${meta}</div><div class="cl">${c.unita.map((u, ui) => chipHTML(m, ci, ui, u, c, pool)).join('') || '<div class="mut" style="font-size:.8rem;padding:.5rem .2rem">Nessuno</div>'}</div></section>`;
}
function rendiBoard(m) {
  const ser = serAttiva() && m === S.mode;
  if (ser) {
    serSalva();
    aggModoVis();
    serieTocca();
    if (S.serie.fase === 'prog') {
      serieRighe();
      $('#b-ser').innerHTML = serieCal();
      stato();
      return;
    }
  }
  {
    const hs = $('#b-ser');
    if (hs && m === S.mode) {
      hs.hidden = !serAttiva();
      hs.innerHTML = serAttiva() ? serieTesta() : '';
      if (serAttiva()) {
        iniDP(hs);
        if (lavBloccata())
          $$('.dpb', hs).forEach(b => {
            b.disabled = true;
          });
      }
    }
  }
  const b = S.board[m],
    el = bEl(m);
  if (b && (m === 'mar' || (b.par && b.par.rsp))) sincResp(b);
  el.classList.toggle('lavro', ser && lavBloccata());
  if (!b) {
    el.innerHTML = ser
      ? serieVuoto()
      : `<div class="card vuoto">${ic('shuffle')}Nessun sorteggio effettuato.<br><span style="font-size:.85rem">Imposta i parametri e premi «Sorteggia» (F9).</span></div>`;
    stato();
    return;
  }
  if (m === 'sab') {
    const tot = b.cont[0].unita.flat().length,
      o = b.par,
      fuori = o && (tot < o.dim - o.tol || tot > o.dim + o.tol),
      ix = indiceCas(b);
    SEGNI = segniSab(b);
    el.innerHTML = `<div class="sabgrid">${colHTML(m, b, 0)}${colHTML(m, b, 1)}</div><div class="mut bsum" style="font-size:.8rem;margin-top:.6rem">Fratelli nel gruppo: <b style="color:${fuori ? 'var(--acc)' : 'var(--ink)'}">${tot}</b>${o ? ` (obiettivo ${o.dim} ± ${o.tol})` : ''}${fuori ? ' · fuori tolleranza' : ''}${msgHtml(b)}${AVANZ ? ` · Indice di casualità: <b style="color:var(--ink)" title="0 = gruppo scelto interamente per priorità; 100 = equivalente a un'estrazione senza priorità">${ix == null ? '—' : ix}</b>` : ''}</div>${SEGNI.note.length ? `<div class="cnote">${SEGNI.note.join('')}</div>` : ''}`;
    SEGNI = null;
  } else {
    const n = b.cont.length - 1,
      sz = b.cont.slice(0, -1).map(c => c.unita.flat().length),
      reg = b.cont.slice(0, -1).filter(c => !avvisi(c).length).length,
      esn = b.cont[n].unita.flat().length,
      nc = colsMar(el, n);
    el.innerHTML = `<div class="mut bsum" style="font-size:.82rem;margin-bottom:.6rem">Gruppi: <b style="color:var(--ink)">${n}</b> · Fratelli assegnati: <b style="color:var(--ink)">${sz.reduce((a, x) => a + x, 0)}</b> · Dimensioni: <b style="color:var(--ink)">${sz.length ? Math.min(...sz) + '–' + Math.max(...sz) : '—'}</b> · Gruppi in regola: <b style="color:${reg === n ? 'var(--ink)' : 'var(--acc)'}">${reg}/${n}</b> · Esclusi dal sorteggio: <b style="color:var(--ink)">${esn}</b>${fmRiep(b)}${msgHtml(b)}</div><div class="margrid" style="--nc:${nc}">${b.cont
      .slice(0, -1)
      .map((_, i) => colHTML(m, b, i))
      .join('')}</div>${colHTML(m, b, n)}`;
  }
  stato();
  requestAnimationFrame(updSB);
}
function stato() {
  try {
    aggMancaTop();
  } catch (e) {}
  const m = S.mode,
    b = S.board[m],
    h = S.hist[m],
    ser = serAttiva(),
    ro = lavBloccata();
  $('#b-undo').disabled = ro || !h.u.length;
  $('#b-redo').disabled = ro || !h.r.length;
  $('#b-sost').disabled = ro || !b;
  $('#b-bil').disabled = ro || !b;
  $('#b-copia').disabled = !b;
  $('#b-bozza').disabled = !b || ser;
  $('#b-bozza').hidden = ser;
  try {
    bozzeContaUI();
  } catch (e) {}
  $('#b-go').disabled = ro;
  $('#b-cal').hidden = ser;
  $('#b-go').hidden = ser;
  {
    const ni = $('#b-cal').nextElementSibling;
    if (ni && ni.classList.contains('ib-i')) ni.hidden = ser;
  }
  if (!ser) {
    const vb = b && b.eventoId ? 'Aggiorna' : 'Pubblica',
      nm = S.mode === 'mar' ? 'la distribuzione' : 'il sorteggio unico';
    $('#b-cal').disabled = !b;
    $('#b-cal').title = '';
    $('#b-cal').setAttribute('aria-label', `${vb} ${nm}`);
    $('#b-cal .t').innerHTML = `${vb}<span class="tn"> ${nm}</span>`;
  }
}
/* ---- Lavagna: modifiche ---- */
function snap(m) {
  const h = S.hist[m];
  h.u.push(JSON.stringify(S.board[m]));
  if (h.u.length > 80) h.u.shift();
  h.r = [];
}
function annulla(m) {
  const h = S.hist[m];
  if (!h.u.length || lavBloccata(true)) return;
  const old = S.board[m];
  h.r.push(JSON.stringify(old));
  S.board[m] = JSON.parse(h.u.pop());
  S.board[m].reg = old.reg;
  S.board[m].eventoId = old.eventoId;
  S.board[m].bozza = old.bozza;
  rendiBoard(m);
}
function ripeti(m) {
  const h = S.hist[m];
  if (!h.r.length || lavBloccata(true)) return;
  const old = S.board[m];
  h.u.push(JSON.stringify(old));
  S.board[m] = JSON.parse(h.r.pop());
  S.board[m].reg = old.reg;
  S.board[m].eventoId = old.eventoId;
  S.board[m].bozza = old.bozza;
  rendiBoard(m);
}
function trova(m, key) {
  const b = S.board[m];
  if (!b) return null;
  for (let ci = 0; ci < b.cont.length; ci++) {
    const ui = b.cont[ci].unita.findIndex(u => uk(u) === key);
    if (ui >= 0) return [ci, ui];
  }
  return null;
}
function muoviMolti(m, keys, cj) {
  if (lavBloccata(true)) return;
  const b = S.board[m];
  snap(m);
  let n = 0;
  keys.forEach(k => {
    const p = trova(m, k);
    if (!p || p[0] === cj) return;
    const u = b.cont[p[0]].unita.splice(p[1], 1)[0];
    if (b.cont[p[0]].resp === uk(u)) b.cont[p[0]].resp = null;
    b.cont[cj].unita.push(u);
    if (cj === b.cont.length - 1) S.lock.delete(uk(u));
    n++;
  });
  MULTI.clear();
  rendiBoard(m);
  if (n) toast(n + ' elementi spostati.');
}
function muovi(m, ci, ui, cj) {
  if (lavBloccata(true)) return;
  const b = S.board[m];
  snap(m);
  const u = b.cont[ci].unita.splice(ui, 1)[0];
  if (b.cont[ci].resp === uk(u)) b.cont[ci].resp = null;
  b.cont[cj].unita.push(u);
  if (cj === b.cont.length - 1) S.lock.delete(uk(u));
  rendiBoard(m);
}
function scambia(m, ci, ui, cj, uj) {
  if ((ci === cj && ui === uj) || lavBloccata(true)) return;
  const b = S.board[m];
  snap(m);
  const A = b.cont[ci].unita[ui],
    B = b.cont[cj].unita[uj];
  b.cont[ci].unita[ui] = B;
  b.cont[cj].unita[uj] = A;
  if (b.cont[ci].resp === uk(A)) b.cont[ci].resp = uk(B);
  if (b.cont[cj].resp === uk(B) && ci !== cj) b.cont[cj].resp = uk(A);
  [A, B].forEach(u => {
    const p = trova(m, uk(u));
    if (p && p[0] === b.cont.length - 1) S.lock.delete(uk(u));
  });
  rendiBoard(m);
}
function impostaResp(m, ci, key) {
  if (lavBloccata(true)) return;
  const b = S.board[m],
    c = b.cont[ci],
    i = c.unita.findIndex(u => uk(u) === key);
  if (i <= 0) return;
  snap(m);
  c.unita.unshift(c.unita.splice(i, 1)[0]);
  rendiBoard(m);
}
function blocca(key) {
  if (lavBloccata(true)) return;
  S.lock.has(key) ? S.lock.delete(key) : S.lock.add(key);
  rendiBoard(S.mode);
}
/* ---- Trascinamento e menu ---- */
function iniziaDrag(e, chip) {
  if (e.button !== 0) return;
  if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) {
    TAP = { key: +chip.dataset.key, t: Date.now() };
    return;
  }
  if (lavBloccata()) {
    if (e.pointerType === 'mouse') TAP = { key: +chip.dataset.key, t: Date.now() };
    return;
  }
  const m = chip.dataset.mode,
    ci = +chip.dataset.ci,
    ui = +chip.dataset.ui,
    key = +chip.dataset.key,
    x0 = e.clientX,
    y0 = e.clientY;
  let drag = false,
    ghost = null;
  const hit = (x, y) => document.elementFromPoint(x, y);
  const evid = t => {
    $$('.over').forEach(n => n.classList.remove('over'));
    const tc = t && t.closest('.uchip'),
      col = t && t.closest('.col');
    if (tc && tc !== chip) tc.classList.add('over');
    else if (col) col.classList.add('over');
  };
  const mv = ev => {
    if (!drag && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) {
      drag = true;
      document.body.classList.add('dragging-on');
      ghost = chip.cloneNode(true);
      ghost.classList.add('ghost');
      ghost.style.width = chip.offsetWidth + 'px';
      document.body.appendChild(ghost);
      chip.classList.add('dragging');
    }
    if (drag) {
      ghost.style.transform = `translate(${ev.clientX + 10}px,${ev.clientY + 10}px)`;
      evid(hit(ev.clientX, ev.clientY));
    }
  };
  const fine = ev => {
    window.removeEventListener('pointermove', mv);
    window.removeEventListener('pointerup', fine);
    window.removeEventListener('pointercancel', fine);
    $$('.over').forEach(n => n.classList.remove('over'));
    chip.classList.remove('dragging');
    document.body.classList.remove('dragging-on');
    if (ghost) ghost.remove();
    if (ev.type === 'pointercancel') return;
    if (!drag) {
      if (e.ctrlKey || e.shiftKey || e.metaKey) {
        MULTI.has(key) ? MULTI.delete(key) : MULTI.add(key);
        rendiBoard(m);
        return;
      }
      apriMenu(chip, m, key);
      return;
    }
    const t = hit(ev.clientX, ev.clientY),
      tc = t && t.closest('.uchip'),
      col = t && t.closest('.col');
    if (tc && tc !== chip && tc.dataset.mode === m)
      scambia(m, ci, ui, +tc.dataset.ci, +tc.dataset.ui);
    else if (
      col &&
      col.dataset.mode === m &&
      (MULTI.has(key) && MULTI.size > 1 ? true : +col.dataset.cont !== ci)
    ) {
      if (MULTI.has(key) && MULTI.size > 1) muoviMolti(m, [...MULTI], +col.dataset.cont);
      else muovi(m, ci, ui, +col.dataset.cont);
    }
  };
  window.addEventListener('pointermove', mv);
  window.addEventListener('pointerup', fine);
  window.addEventListener('pointercancel', fine);
  if (e.pointerType !== 'touch') e.preventDefault();
}
function chiudiPop() {
  const p = $('#pop');
  if (p) p.remove();
}
function apriMenu(chip, m, key) {
  if (SOST && SOST.m === m) {
    sostScelto(m, key);
    return;
  }
  chiudiPop();
  if (lavBloccata(true)) return;
  S.sel = { mode: m, key };
  $$('.uchip').forEach(c =>
    c.classList.toggle('selc', +c.dataset.key === key && c.dataset.mode === m)
  );
  const b = S.board[m],
    pos = trova(m, key);
  if (!pos) return;
  const [ci, ui] = pos,
    pool = ci === b.cont.length - 1,
    last = b.cont.length - 1;
  const it = (t, a, ic_) => `<button data-a="${a}">${ic_ ? ic(ic_, 's') : ''}${t}</button>`;
  let h = `<div class="t">${esc(unitLabel(b.cont[ci].unita[ui]))}</div>`;
  if (m === 'mar' && !pool && b.cont[ci].resp !== key)
    h += it('Imposta come referente', 'resp', 'star');
  h += it('Sostituisci con… <kbd class="k">F7</kbd>', 'sost', 'swap');
  if (!pool) h += it(S.lock.has(key) ? 'Sblocca' : 'Blocca nel gruppo', 'lock', 'lock');
  h += it(MULTI.has(key) ? 'Togli dalla selezione' : 'Aggiungi alla selezione', 'msel', 'users');
  if (MULTI.size) h += it('Azzera la selezione (' + MULTI.size + ')', 'mclr');
  h +=
    '<hr><div class="t">Sposta in' +
    (MULTI.size > 1 && MULTI.has(key) ? ' (' + MULTI.size + ' selezionati)' : '') +
    '</div>';
  b.cont.forEach((c, j) => {
    if (j !== ci || (MULTI.size > 1 && MULTI.has(key)))
      h += `<button data-a="mv" data-j="${j}">${j === last ? (m === 'sab' ? 'Disponibili (rimuovi dal gruppo)' : 'Non assegnati') : m === 'sab' ? 'Gruppo estratto' : 'Gruppo ' + (j + 1)}</button>`;
  });
  const p = document.createElement('div');
  p.className = 'pop';
  p.id = 'pop';
  p.innerHTML = h;
  document.body.appendChild(p);
  const r = chip.getBoundingClientRect();
  let top = r.bottom + 4,
    left = r.left;
  if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 4);
  if (left + p.offsetWidth > innerWidth - 8) left = innerWidth - p.offsetWidth - 8;
  p.style.top = top + 'px';
  p.style.left = Math.max(8, left) + 'px';
  p.addEventListener('click', ev => {
    const bt = ev.target.closest('button');
    if (!bt) return;
    const a = bt.dataset.a;
    chiudiPop();
    if (a === 'resp') impostaResp(m, ci, key);
    else if (a === 'sost') apriSostituisci();
    else if (a === 'lock') blocca(key);
    else if (a === 'msel') {
      MULTI.has(key) ? MULTI.delete(key) : MULTI.add(key);
      rendiBoard(m);
    } else if (a === 'mclr') {
      MULTI.clear();
      rendiBoard(m);
    } else if (a === 'mv') {
      if (MULTI.size > 1 && MULTI.has(key)) muoviMolti(m, [...MULTI], +bt.dataset.j);
      else {
        const q = trova(m, key);
        if (q) muovi(m, q[0], q[1], +bt.dataset.j);
      }
    }
  });
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.pop') && !e.target.closest('.uchip')) chiudiPop();
});
function apriSostituisci() {
  usoConta('sostituzione');
  if (lavBloccata(true)) return;
  const m = S.mode,
    b = S.board[m];
  if (!b || !S.sel || S.sel.mode !== m) {
    toast('Seleziona prima un fratello toccandolo.');
    return;
  }
  const pos = trova(m, S.sel.key);
  if (!pos) {
    toast('Seleziona prima un fratello toccandolo.');
    return;
  }
  if (innerWidth <= 760) {
    sostInizia(m, S.sel.key);
    return;
  } /* v0.68.5: al telefono si sceglie direttamente sulla lavagna */
  const [ci, ui] = pos,
    cur = b.cont[ci].unita[ui];
  const cands = [];
  b.cont.forEach((c, cj) =>
    c.unita.forEach((u, uj) => {
      if (!(cj === ci && uj === ui)) cands.push({ cj, uj, u, n: nomeCont(m, b, cj) });
    })
  );
  const lista = q =>
    cands
      .filter(c => unitLabel(c.u).toLowerCase().includes(q))
      .slice(0, 60)
      .map(
        (c, i) =>
          `<button class="cand" data-i="${cands.indexOf(c)}"><span class="av c${colH(hk(P(c.u[0])))}" style="width:1.8rem;height:1.8rem;font-size:.62rem">${iniz(P(c.u[0]))}</span><span>${esc(unitLabel(c.u))}</span><small>${esc(c.n)}</small></button>`
      )
      .join('') || '<div class="vuoto">Nessun risultato.</div>';
  modale(
    `<h2>Sostituisci</h2><div class="mut" style="font-size:.88rem">Sostituire <b style="color:var(--ink)">${esc(unitLabel(cur))}</b> con:</div><div class="srch" style="margin-top:.7rem"><input type="text" id="sq" placeholder="Cerca per nome" autofocus></div><div class="cands" id="sl">${lista('')}</div><div class="row" style="margin-top:.8rem;justify-content:flex-end"><button class="btn" data-x="1" type="button">Annulla</button></div>`,
    host => {
      $('#sq', host).addEventListener('input', e => {
        $('#sl', host).innerHTML = lista(e.target.value.toLowerCase());
      });
      $('#sl', host).addEventListener('click', e => {
        const bt = e.target.closest('.cand');
        if (!bt) return;
        const c = cands[+bt.dataset.i];
        chiudiHost();
        scambia(m, ci, ui, c.cj, c.uj);
      });
    }
  );
}
/* ---- v0.68.5: sostituzione al telefono. «Sostituisci con…» non apre più la finestra con l'elenco: il fratello resta evidenziato e si
   tocca chi lo sostituisce direttamente sulla lavagna (Disponibili, con frequenza e contatore, o un altro gruppo); poi una conferma.
   Toccare di nuovo lo stesso fratello o premere Esc annulla. ---- */
var SOST = null;
function sostClassi() {
  ['sab', 'mar'].forEach(x => {
    const el = bEl(x);
    if (el) el.classList.toggle('sost-on', !!SOST && SOST.m === x);
  });
}
function sostInizia(m, key) {
  if (lavBloccata(true)) return;
  SOST = { m, key };
  chiudiPop();
  rendiBoard(m);
  sostClassi();
  const p = trova(m, key),
    b = S.board[m],
    lab = p ? unitLabel(b.cont[p[0]].unita[p[1]]) : '';
  toast(
    `Tocca chi sostituisce ${lab}, tra i ${m === 'sab' ? 'Disponibili' : 'Non assegnati'} o in un altro gruppo. Per annullare, tocca di nuovo ${lab}.`
  );
  const col = bEl(m).querySelector('.col.p');
  if (col && p && p[0] !== b.cont.length - 1)
    col.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function sostFine() {
  if (!SOST) return;
  const m = SOST.m;
  SOST = null;
  sostClassi();
  if (S.board[m]) rendiBoard(m);
}
async function sostScelto(m, key) {
  const da = SOST.key,
    b = S.board[m],
    pa = trova(m, da),
    pb = trova(m, key);
  if (!pa || !pb || key === da) {
    sostFine();
    if (key === da) toast('Sostituzione annullata.');
    return;
  }
  const A = b.cont[pa[0]].unita[pa[1]],
    B = b.cont[pb[0]].unita[pb[1]];
  if (pa[0] === pb[0]) {
    toast(
      'Sono nello stesso gruppo: scegli un fratello di un altro gruppo o dei ' +
        (m === 'sab' ? 'Disponibili' : 'Non assegnati') +
        '.'
    );
    return;
  }
  const r = await chiediScelta(
    'Confermare la sostituzione?',
    `Sostituire <b>${esc(unitLabel(A))}</b> (${esc(nomeCont(m, b, pa[0]))}) con <b>${esc(unitLabel(B))}</b> (${esc(nomeCont(m, b, pb[0]))})?`,
    [
      ['no', 'Annulla'],
      ['si', 'Sostituisci', 'pri']
    ]
  );
  SOST = null;
  sostClassi();
  if (r === 'si') {
    const qa = trova(m, da),
      qb = trova(m, key);
    if (qa && qb) scambia(m, qa[0], qa[1], qb[0], qb[1]);
    else rendiBoard(m);
    toast('Sostituzione eseguita.');
  } else rendiBoard(m);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && SOST && !$('#host').innerHTML) {
    sostFine();
    toast('Sostituzione annullata.');
  }
});
/* ---- Eventi sulla lavagna ---- */
['sab', 'mar'].forEach(m => {
  const el = bEl(m);
  el.addEventListener('pointerdown', e => {
    const chip = e.target.closest('.uchip');
    if (!chip || e.target.closest('.ib')) return;
    iniziaDrag(e, chip);
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('.ib');
    if (!b) {
      const ch = e.target.closest('.uchip');
      if (ch && TAP && TAP.key === +ch.dataset.key && Date.now() - TAP.t < 1500) {
        TAP = null;
        apriMenu(ch, ch.dataset.mode, +ch.dataset.key);
      }
      return;
    }
    const chip = b.closest('.uchip'),
      key = +chip.dataset.key,
      ci = +chip.dataset.ci;
    if (b.dataset.act === 'resp') impostaResp(m, ci, key);
    else if (b.dataset.act === 'lock') blocca(key);
  });
  el.addEventListener('input', e => {
    const q = e.target.closest('.pq');
    if (!q) return;
    const v = q.value.toLowerCase();
    $$('.col.p .uchip', el).forEach(c => {
      c.hidden = !c.dataset.t.includes(v);
    });
  });
});
$('#s-eq').addEventListener('input', e => {
  $('#s-eqv').textContent = e.target.value + '%';
});
const txtMesi = m => (m < 24 ? m + ' mesi' : m / 12 === 1 ? '1 anno' : m / 12 + ' anni');
let mostraCont = LS.g('mostraCont', true) !== false;
function aggFin() {
  $$('#s-per button').forEach(b => b.classList.toggle('on', +b.dataset.m === S.impost.mesi));
  $('#s-mc').checked = mostraCont;
}
$('#s-per').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  S.impost.mesi = +b.dataset.m;
  salvaImp();
  aggFin();
  rendiFratelli();
  rendiDettaglio();
  rendiBoard('sab');
  if (G.stato === 'google') caricaStorico().catch(() => {});
});
$('#s-mc').addEventListener('change', e => {
  mostraCont = e.target.checked;
  LS.s('mostraCont', mostraCont);
  rendiBoard('sab');
});
function aggMar() {
  const modo = $('#m-modo .on').dataset.v;
  $('#m-nl').textContent = modo === 'n' ? 'Numero di gruppi' : 'Fratelli per gruppo';
  aggRiep();
  if (S.board.mar) rendiBoard('mar');
}
$('#m-modo').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#m-modo button').forEach(x => x.classList.toggle('on', x === b));
  aggMar();
});
['#m-casa', '#m-rc'].forEach(s => $(s).addEventListener('change', aggMar));
[
  ['s-unite', 'm-unite'],
  ['s-rari', 'm-rari'],
  ['s-car', 'm-car'],
  ['s-flag', 'm-flag'],
  ['s-casa', 'm-casa'],
  ['s-rc', 'm-rc'],
  ['s-idon', 'm-idon']
].forEach(([a, b]) => {
  $('#' + a).addEventListener('change', e => {
    $('#' + b).checked = e.target.checked;
    aggMar();
  });
  $('#' + b).addEventListener('change', e => {
    $('#' + a).checked = e.target.checked;
  });
});
$('#srt-mode').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.m === 'bz') {
    bozzeVista(true);
    return;
  }
  if (S.bzVista) bozzeVista(false);
  impostaModo(b.dataset.m);
});
function impostaModo(m) {
  if (SOST) {
    SOST = null;
    sostClassi();
  }
  if (m === 'ser') serieEntra();
  else {
    if (serAttiva()) serieEsci(m);
    S.srt = m;
    S.mode = m;
  }
  MULTI.clear();
  chiudiPop();
  aggModoVis();
  if (serAttiva()) serieRendi();
  else rendiBoard(S.mode);
  aggIxD();
  requestAnimationFrame(updSB);
}
function srtDesc() {
  const d = $('#srt-desc'),
    a = $('#srt-mode button.on small');
  if (d) d.textContent = a ? a.textContent : '';
}
function aggModoVis() {
  try {
    aggMancaTop();
  } catch (e) {}
  const ser = serAttiva(),
    m = S.mode,
    prog = ser && S.serie && S.serie.fase === 'prog';
  $$('#srt-mode button').forEach(x =>
    x.classList.toggle('on', x.dataset.m === (S.bzVista ? 'bz' : ser ? 'ser' : m))
  );
  $('#par-sab').hidden = prog || m !== 'sab';
  $('#par-mar').hidden =
    prog ||
    m !==
      'mar'; /* v0.71.2: in esecuzione della serie restano i parametri del tipo del sorteggio corrente */
  $('#par-ser').hidden = !prog;
  if (prog) $('#par-ser').classList.remove('coll');
  $('#b-sab').hidden = prog || m !== 'sab';
  $('#b-mar').hidden = prog || m !== 'mar';
  $('#b-ser').hidden = !ser;
  $('#b-go').parentElement.hidden = prog;
  $('#p-sorteggio .srt').classList.toggle('sxe', ser && !prog);
  $('#p-sorteggio .srt').classList.toggle('sxp', !!prog);
  srtDesc();
}
const dCorta = d => d.slice(8, 10) + '/' + d.slice(5, 7);
$('#b-go').addEventListener('click', sorteggia);
/* v0.68: al telefono i comandi secondari stanno nel menu «Altro» (le azioni restano quelle dei pulsanti nascosti) */
$('#b-altro').addEventListener('click', e => {
  e.stopPropagation();
  const v = [
    ['b-sost', 'Sostituisci un fratello'],
    ['b-bil', 'Ribilancia i gruppi'],
    ['b-copia', 'Copia testo'],
    ['b-bozza', 'Salva in bozza'],
    ['b-info', 'Come funziona il sorteggio']
  ].filter(([id]) => !$('#' + id).hidden);
  const mc = S.srt === 'sab' || S.srt === 'ser'; /* v0.68.2 */
  const p = nuovoPop(
    v
      .map(
        ([id, x]) =>
          `<button type="button" data-b="${id}"${$('#' + id).disabled ? ' disabled' : ''}>${esc(x)}</button>`
      )
      .join('') +
      (mc ? '<button type="button" data-b="manca">Chi manca alla chiusura del ciclo</button>' : ''),
    e.currentTarget,
    'alt'
  );
  p.addEventListener('click', ev => {
    const b = ev.target.closest('[data-b]');
    if (!b || b.disabled) return;
    chiudiPop();
    if (b.dataset.b === 'manca') apriMancanti();
    else $('#' + b.dataset.b).click();
  });
});
$('#b-undo').addEventListener('click', () => annulla(S.mode));
$('#b-redo').addEventListener('click', () => ripeti(S.mode));
$('#b-sost').addEventListener('click', apriSostituisci);
$('#b-bil').addEventListener('click', () => ribilancia());
$('#b-cal').addEventListener('click', () => {
  if (serAttiva()) pubblicaSerieX();
  else pubblicaDaBoard(S.mode);
});
