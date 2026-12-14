/* ---- Scheda laterale (a sinistra) ---- */
const flagNome = k => FLAGS.find(x => x[0] === k)[1];
const tgD = (k, on, pid) => {
  const t = flagNome(k) + ': ' + (on ? 'sì' : 'no');
  return `<button type="button" class="tgl tg2 ${k}${on ? ' on' : ''}" ${pid != null ? `data-pf="${k}" data-pid="${pid}"` : `data-f="${k}"`} aria-pressed="${!!on}" title="${t}" aria-label="${t}">${ic(ICB[k])}</button>`;
};
const DEFCAP = "Tocca un'icona per attivare o disattivare.";
const tgGrp = (btns, lab) =>
  `<div class="tgg"><div class="tgr" role="group" aria-label="${esc(lab)}" aria-description="${esc(DEFCAP)}">${btns}</div></div>`;
const LVO = [-1, 0, 1, 2, 3, 4];
const fslDesc = (v, mix) => {
  if (mix) return `<b>Diversa</b><span class="mut">· frequenze differenti nella coppia</span>`;
  const l = LIV.find(x => x[0] === v) || [v, '', ''];
  return `${fqHtml(v, l[1])}<b>${l[1]}</b><span class="mut">· ${l[2]}</span>`;
};
const fslP = (v, mix) => (mix || v < 1 ? 0 : (v + 1) / 5);
const fslHtml = (v, attr, mix) =>
  `<div class="fsl" role="radiogroup" aria-label="Frequenza" ${attr}><div class="fsl-t" style="--p:${fslP(v, mix)}">${LVO.map(
    (n, i) => {
      const l = LIV.find(x => x[0] === n),
        on = !mix && n === v,
        foc = on || (mix && i === 0);
      return `<button type="button" role="radio" class="fsl-s${!mix && n >= 1 && n <= v ? ' fill' : ''}${on ? ' on' : ''}${n < 1 ? ' lo' : ''}" data-lv="${n}" aria-checked="${on}" tabindex="${foc ? 0 : -1}" title="${l[1]} · ${l[2]}" aria-label="${l[1]}"><i></i></button>`;
    }
  ).join('')}</div><div class="fsl-d">${fslDesc(v, mix)}</div></div>`;
function fslVal(el) {
  const p0 = S.byId.get(S.selId);
  if (el.dataset.fs === 'p') {
    const p = S.byId.get(+el.dataset.pid);
    return { v: p ? p.livello : 0, mix: false };
  }
  const ps = p0 ? famDi(p0).ps : [];
  return ps.every(q => q.livello === ps[0].livello)
    ? { v: ps[0].livello, mix: false }
    : { v: 0, mix: true };
}
function fslSet(el) {
  const { v, mix } = fslVal(el);
  const t = $('.fsl-t', el);
  t.style.setProperty('--p', fslP(v, mix));
  $$('.fsl-s', el).forEach((b, i) => {
    const n = +b.dataset.lv,
      on = !mix && n === v;
    b.classList.toggle('on', on);
    b.classList.toggle('fill', !mix && n >= 1 && n <= v);
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on || (mix && i === 0) ? 0 : -1;
  });
  $('.fsl-d', el).innerHTML = fslDesc(v, mix);
}
function fslApply(el, n) {
  const p0 = S.byId.get(S.selId);
  if (!p0) return;
  const f = famDi(p0);
  if (el.dataset.fs === 'p') {
    const p = S.byId.get(+el.dataset.pid);
    if (!p || p.livello === n) return;
    p.livello = n;
    filt.keep.add(p.id);
  } else {
    if (f.ps.every(q => q.livello === n)) return;
    setLiv(f.ps, n);
    f.ps.forEach(q => filt.keep.add(q.id));
  }
  modificato('Modifica frequenza: ' + unitLabelF(f), 'lv' + f.key);
  rendiFratelli();
  $$('#detail-body .fsl').forEach(fslSet);
}
function rendiDettaglio() {
  const p0 = S.byId.get(S.selId),
    box = $('#detail-body');
  if (!p0) {
    box.innerHTML = `<div class="vuoto">${ic('users')}Seleziona una riga dell'elenco.</div>`;
    return;
  }
  const f = famDi(p0),
    ps = f.ps,
    a = ps[0],
    cp = ps.length > 1,
    singoli = S.persone.filter(
      q => q.coppiaId == null && !ps.includes(q) && !(q.sesso && q.sesso === p0.sesso)
    );
  const mesiTxt =
    S.impost.mesi < 24
      ? S.impost.mesi + ' mesi'
      : S.impost.mesi / 12 === 1
        ? '1 anno'
        : S.impost.mesi / 12 + ' anni';
  const lvOk = ps.every(p => p.livello === ps[0].livello);
  const fam = cp ? FLAGS.filter(([k]) => !PF.includes(k)) : FLAGS;
  const addr = a.indirizzo || '';
  box.innerHTML = `<div class="dh"><span class="av c${colH(f.key)}" style="width:2.8rem;height:2.8rem;font-size:.9rem;flex:none">${esc(iniz(a))}</span><div class="dh-t"><h2>${esc(unitLabelF(f))}</h2><div class="mut" style="font-size:.82rem">${cp ? 'Coppia' : 'Singolo'}</div></div>
      <div class="dh-a"><button class="ib2" data-act="condividi" type="button" title="Condividi contatto" aria-label="Condividi contatto">${ic('share')}</button><button class="ib2" data-act="richiedi" type="button" title="Richiedi aggiornamento" aria-label="Richiedi aggiornamento">${ic('copy')}</button></div></div>
    <div class="lbl">${cp ? 'Famiglia' : 'Opzioni'}</div>
    ${tgGrp(fam.map(([k]) => tgD(k, valCol(f, k))).join(''), cp ? 'Opzioni della famiglia (valgono per entrambi)' : 'Opzioni')}
    <div class="lbl">Frequenza${cp ? ' (entrambi)' : ''}</div>
    ${fslHtml(lvOk ? ps[0].livello : 0, 'data-fs="fam"', !lvOk)}
    <div class="fld"><label>Indirizzo</label><div class="adr"><input type="text" data-k="indirizzo" value="${esc(addr)}" placeholder="Via, numero, CAP Milano"><a class="ib2" id="d-maps" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}" title="Apri su Google Maps" aria-label="Apri su Google Maps"${addr.trim() ? '' : ' hidden'}>${ic('ext')}</a><button class="ib2" data-act="mappa" type="button" title="Mostra sulla mappa" aria-label="Mostra sulla mappa">${ic('map')}</button></div></div>
    <div class="fld"><label>Figli <span class="mut" style="font-weight:400">· numero: <b id="d-nf" style="color:var(--ink)">${nFigli(a.figli)}</b></span></label><span class="dtf"><input type="text" data-k="figli" value="${esc(a.figli)}" placeholder="Anna (12/03/2015), Luca (1 luglio 2018)"><button type="button" class="dtb" data-dtb="figli" aria-label="Calendario: data di nascita di un figlio" title="Inserisci la data del figlio">${ic('cal')}</button></span></div>
    ${ps
      .map(
        p => `<div class="pers" data-pid="${p.id}">
      <div class="dr3"><div class="fld"><label>Nome</label><input type="text" data-k="nome" data-pid="${p.id}" value="${esc(p.nome)}"></div><div class="fld"><label>Cognome</label><input type="text" data-k="cognome" data-pid="${p.id}" value="${esc(p.cognome)}"></div><div class="fld"><label>Sesso</label><select data-k="sesso" data-pid="${p.id}">${cp ? '' : `<option value=""${p.sesso ? '' : ' selected'}title="Sesso non indicato">—</option>`}<option value="M"${p.sesso === 'M' ? ' selected' : ''}>Uomo</option><option value="F"${p.sesso === 'F' ? ' selected' : ''}>Donna</option></select></div></div><div class="fld"><label for="d-nome2-${p.id}">Altri nomi</label><input type="text" id="d-nome2-${p.id}" data-k="nome2" data-pid="${p.id}" value="${esc(p.nome2 || '')}" placeholder="Secondi nomi: salvati, mai mostrati" title="Altri nomi di battesimo. Non compaiono nell'elenco, nei bigliettini, nel calendario né nel portale: servono solo a riconoscere il fratello (ricerca, doppioni, recupero dello storico dal calendario)."></div>
      <div class="dr2"><div class="fld"><label>Telefono</label><input type="text" data-k="tel" data-pid="${p.id}" value="${esc(p.tel)}"></div><div class="fld"><label>Nascita</label>${dtHtml(`data-k="nasc" data-pid="${p.id}"`, p.nasc, 'GG/MM/AAAA', { lab: 'Calendario: data di nascita' })}</div></div>
      <div class="fld"><label>Email</label><input type="text" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" data-k="email" data-pid="${p.id}" value="${esc(p.email)}" placeholder="nome@esempio.it"></div>
      ${cp ? `<div class="lbl">Opzioni di ${esc(p.nome || 'questo fratello')}</div>${tgGrp(PF.map(k => tgD(k, p[k], p.id)).join(''), 'Opzioni di ' + (p.nome || 'questo fratello'))}<div class="lbl">Frequenza di ${esc(p.nome || 'questo fratello')}</div>${fslHtml(p.livello, `data-fs="p" data-pid="${p.id}"`, false)}` : ''}
      <div class="lbl">Ruoli${cp ? ' <small class="mut">(Didascalo e Catechista valgono per la coppia)</small>' : ''}</div>${ruoliEd(p)}
      <div class="fld adv" style="margin-top:.5rem;max-width:12rem"><label>Preparazioni precedenti</label><input type="number" min="0" data-k="prec" data-pid="${p.id}" value="${p.prec || 0}"></div>
      <div class="mut adv" style="font-size:.84rem;margin-top:.3rem">Contatore: <b style="color:var(--ink)">${cont(p)}</b> (ultimi ${mesiTxt}, più le preparazioni precedenti)</div>${stScheda(p)}</div>`
      )
      .join('')}
    <details class="mn2"><summary>${ic('more', 's')}Altre azioni</summary><div class="mn2-b">
      <button class="btn sm" data-act="precomp" type="button" title="Link del modulo con i dati già registrati, da inviare al fratello per conferma o correzione">${ic('share', 's')}Modulo precompilato…</button>
      ${cp ? `<button class="btn sm" data-act="sep" type="button">Separa la famiglia</button>` : `<button class="btn sm" data-act="unisci" type="button"${singoli.length ? '' : ' disabled'} title="${singoli.length ? "Apre l'elenco dei fratelli con cui formare una famiglia" : 'Nessun fratello disponibile (non in famiglia e di sesso opposto)'}">Unisci come famiglia…</button><button class="btn sm" data-act="coniuge" type="button">Aggiungi il coniuge</button>`}
      ${ps.map(p => `<button class="btn sm dg" data-act="elimina" data-pid="${p.id}" type="button">${ic('trash', 's')}Elimina ${esc(p.nome || 'fratello')}</button>`).join('')}
    </div></details>`;
}
function campoInput(t, p0) {
  const k = t.dataset.k,
    f = famDi(p0);
  if (t.dataset.pid) {
    const p = S.byId.get(+t.dataset.pid);
    if (!p) return;
    p[k] =
      k === 'prec'
        ? Math.max(0, Math.round(+t.value || 0))
        : k === 'email'
          ? normEmail(t.value)
          : t.value;
  } else if (t.type === 'number') setU(f, k, Math.max(0, Math.round(+t.value || 0)));
  else {
    if (k === 'cognome' && f.ps.length > 1) f.ps[0].cognome = t.value;
    else setU(f, k, t.value);
    if (k === 'indirizzo') {
      f.ps.forEach(p => {
        p.lat = p.lng = null;
      });
      const m = $('#d-maps');
      if (m) {
        m.hidden = !t.value.trim();
        m.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.value);
      }
    }
  }
  if (k === 'figli') {
    $$('[data-v=nfigli]').forEach(() => {});
    const c = $(`#f-tab tr[data-id="${f.ps[0].id}"] [data-v=nfigli]`);
    if (c) c.textContent = nFigli(t.value);
    const d = $('#d-nf');
    if (d) d.textContent = nFigli(t.value);
  }
  modificato(
    `Modifica ${COLM[k] ? COLM[k][1].toLowerCase() : k}: ${unitLabelF(f)}`,
    't' + f.key + k + (t.dataset.pid || '')
  );
  return f;
}
const setU = (f, k, v) =>
  f.ps.forEach(p => {
    p[k] = v;
  });
function seleziona(id, apri) {
  S.selId = id;
  const key = hk(S.byId.get(id));
  $$('#f-tab tbody tr').forEach(r => {
    const q = S.byId.get(+r.dataset.id);
    r.classList.toggle('sel', !!q && hk(q) === key);
  });
  tbMarca();
  rendiDettaglio();
  if (apri && innerWidth <= 1000) pannelloOv(true);
}
function pannelloOv(on) {
  $('#detail').classList.toggle('ov', on);
  $('#det-scrim').hidden = !on;
}
$('#det-scrim').addEventListener('click', () => pannelloOv(false));
function comprimi(v) {
  const c = v == null ? !$('#split-fr').classList.contains('coll') : v;
  if (innerWidth <= 1000) {
    pannelloOv(false);
    return;
  }
  $('#split-fr').classList.toggle('coll', c);
  LS.s('pannelloCompresso', c);
  $('#d-coll').title = c ? 'Espandi la scheda' : 'Comprimi la scheda';
  requestAnimationFrame(() => {
    updSB();
    Mappa.ridim();
  });
}
$('#d-coll').addEventListener('click', () => {
  if (innerWidth <= 1000) pannelloOv(false);
  else comprimi();
});
$('#detail').addEventListener('click', e => {
  if ($('#split-fr').classList.contains('coll') && !e.target.closest('#d-coll')) comprimi(false);
});
const tab = $('#f-tab');
tab.addEventListener('click', e => {
  const sd = e.target.closest('[data-sortdir]');
  if (sd) {
    vista.sort = { k: vista.sort.k, d: -vista.sort.d };
    salvaVista();
    rendiFratelli();
    return;
  }
  const so = e.target.closest('[data-sort]');
  if (so) {
    const k = so.dataset.sort;
    vista.sort = vista.sort.k === k ? { k, d: -vista.sort.d } : { k, d: 1 };
    salvaVista();
    rendiFratelli();
    return;
  }
  const fb = e.target.closest('[data-filt]');
  if (fb) {
    e.stopPropagation();
    apriFiltroCol(fb.dataset.filt, fb);
    return;
  }
  if (e.target.closest('table.gr'))
    return; /* v0.60: la tabella a celle si gestisce in 33-tabella.js */
  const tr = e.target.closest('tr[data-id]');
  if (!tr) return;
  const p = S.byId.get(+tr.dataset.id);
  if (!p) return;
  const f = famDi(p);
  const tg = e.target.closest('[data-b]');
  if (tg) {
    const k = tg.dataset.b,
      rp = vistaEl === 'per' && PF.includes(k) ? [p] : f.ps,
      v = !(k === 'dispS' || k === 'dispM' ? rp.every(q => q[k]) : rp.some(q => q[k]));
    rp.forEach(q => {
      q[k] = v;
    });
    modificato(
      `${COLM[k][1]} ${v ? 'attivato' : 'disattivato'}: ${rp.length === 1 ? nomeC(rp[0]) : unitLabelF(f)}`
    );
    seleziona(p.id, false);
    rendiFratelli();
    return;
  }
  const rb = e.target.closest('[data-ruoli]');
  if (rb) {
    seleziona(p.id, false);
    apriPopRuoli(f, rb);
    return;
  }
  seleziona(p.id, !e.target.closest('input,select'));
  if (!modTab && innerWidth > 1000 && $('#split-fr').classList.contains('coll')) comprimi();
});
tab.addEventListener('focusin', e => {
  const tr = e.target.closest('tr[data-id]');
  if (!tr || !e.target.closest('input,select')) return;
  const p = S.byId.get(+tr.dataset.id);
  if (p && hk(p) !== (S.byId.has(S.selId) ? hk(S.byId.get(S.selId)) : null)) seleziona(p.id, false);
});
tab.addEventListener('input', e => {
  const t = e.target;
  if (!t.dataset.k || t.tagName === 'SELECT' || t.dataset.ed) return;
  const tr = t.closest('tr[data-id]');
  const p0 = S.byId.get(+tr.dataset.id);
  if (!p0) return;
  const f = campoInput(t, p0);
  if (hk(p0) === (S.byId.has(S.selId) ? hk(S.byId.get(S.selId)) : null)) {
    const i = $(
      `#detail-body [data-k="${t.dataset.k}"]${t.dataset.pid ? `[data-pid="${t.dataset.pid}"]` : ''}`
    );
    if (i && i !== document.activeElement) i.value = t.value;
    const h = $('#detail-body h2');
    if (h) h.textContent = unitLabelF(f);
  }
});
tab.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cm-ord') {
    vista.sort = { k: t.value, d: 1 };
    salvaVista();
    rendiFratelli();
    return;
  }
  const k = t.dataset.k;
  if (!k || t.dataset.ed) return;
  const tr = t.closest('tr[data-id]');
  const p0 = S.byId.get(+tr.dataset.id);
  if (!p0) return;
  const f = famDi(p0);
  if (t.tagName === 'SELECT') {
    if (k === 'sesso') {
      const p = S.byId.get(+t.dataset.pid);
      if (p && !impostaSesso(p, t.value)) {
        t.value = p.sesso;
        return;
      }
    } else if (k === 'livello') {
      const rp = vistaEl === 'per' ? [p0] : f.ps;
      setLiv(rp, +t.value);
      rp.forEach(q => filt.keep.add(q.id));
    }
    modificato(`Modifica ${COLM[k][1].toLowerCase()}: ${unitLabelF(f)}`);
    rendiFratelli();
    rendiDettaglio();
    return;
  }
  if (k === 'cognome' || k === 'nome') {
    f.ps.forEach(() => {});
  }
  rendiDettaglio();
});
let dragCol = null;
tab.addEventListener('dragstart', e => {
  const th = e.target.closest('th[data-k]');
  if (!th) {
    return;
  }
  dragCol = th.dataset.k;
  e.dataTransfer.effectAllowed = 'move';
  try {
    e.dataTransfer.setData('text/plain', dragCol);
  } catch (x) {}
});
tab.addEventListener('dragover', e => {
  if (dragCol && e.target.closest('th[data-k]')) e.preventDefault();
});
tab.addEventListener('drop', e => {
  const th = e.target.closest('th[data-k]');
  if (!th || !dragCol) return;
  e.preventDefault();
  const dst = th.dataset.k;
  if (dst !== dragCol) {
    vista.ord.splice(vista.ord.indexOf(dragCol), 1);
    vista.ord.splice(vista.ord.indexOf(dst), 0, dragCol);
    salvaVista();
    rendiFratelli();
  }
  dragCol = null;
});
$('#detail-body').addEventListener('input', e => {
  const t = e.target,
    p0 = S.byId.get(S.selId);
  if (!p0) return;
  if (t.dataset.pf) {
    const p = S.byId.get(+t.dataset.pid);
    if (p) {
      p[t.dataset.pf] = t.checked;
      modificato(
        `${(FLAGS.find(x => x[0] === t.dataset.pf) || [0, t.dataset.pf])[1]} ${t.checked ? 'attivato' : 'disattivato'}: ${nomeC(p)}`
      );
      rendiFratelli();
    }
    return;
  }
  if (t.dataset.cnota) {
    const p = S.byId.get(+t.closest('.pers').dataset.pid);
    if (p) {
      p.carismaNota = t.value;
      modificato('Nota del carisma: ' + nomeC(p), 'cn' + p.id);
      rendiFratelli();
    }
    return;
  }
  if (t.dataset.f) {
    const f = famDi(p0);
    setU(f, t.dataset.f, t.checked);
    modificato(
      `${(FLAGS.find(x => x[0] === t.dataset.f) || [0, t.dataset.f])[1]} ${t.checked ? 'attivato' : 'disattivato'}: ${unitLabelF(f)}`
    );
    rendiFratelli();
    return;
  }
  if (t.tagName === 'SELECT' && t.dataset.k) {
    const f = famDi(p0);
    if (t.dataset.k === 'sesso' || t.dataset.pid) {
      const p = S.byId.get(+t.dataset.pid);
      if (p) {
        if (t.dataset.k === 'sesso') {
          if (!impostaSesso(p, t.value)) {
            t.value = p.sesso;
            return;
          }
        } else p[t.dataset.k] = t.dataset.k === 'livello' ? +t.value : t.value;
        if (t.dataset.k === 'livello') filt.keep.add(p.id);
      }
    } else {
      if (t.value === '') return;
      setLiv(f.ps, +t.value);
      f.ps.forEach(q => filt.keep.add(q.id));
    }
    modificato(
      `Modifica ${COLM[t.dataset.k].toString ? COLM[t.dataset.k][1].toLowerCase() : t.dataset.k}: ${unitLabelF(f)}`
    );
    rendiFratelli();
    if (t.dataset.k === 'livello' || t.dataset.k === 'sesso') rendiDettaglio();
    return;
  }
  if (!t.dataset.k) return;
  const f = campoInput(t, p0);
  const h = $('#detail-body h2');
  if (h) h.textContent = unitLabelF(f);
  const av = $('#detail-body .av');
  if (av) av.textContent = iniz(f.ps[0]);
  rendiFratelli();
});
(() => {
  const box = $('#detail-body');
  let dr = null;
  const idx = (el, x) => {
    const r = $('.fsl-t', el).getBoundingClientRect();
    return LVO[Math.max(0, Math.min(5, Math.floor(((x - r.left) / r.width) * 6)))];
  };
  box.addEventListener('pointerdown', e => {
    const t = e.target.closest('.fsl-t');
    if (!t || e.button > 0) return;
    dr = t.parentElement;
    try {
      t.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  box.addEventListener('pointermove', e => {
    if (dr) fslApply(dr, idx(dr, e.clientX));
  });
  const fine = () => {
    dr = null;
  };
  box.addEventListener('pointerup', fine);
  box.addEventListener('pointercancel', fine);
  box.addEventListener('keydown', e => {
    const b = e.target.closest('.fsl-s');
    if (!b) return;
    const el = b.closest('.fsl'),
      i = LVO.indexOf(+b.dataset.lv);
    let j = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') j = Math.min(5, i + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = 5;
    if (j == null) return;
    e.preventDefault();
    fslApply(el, LVO[j]);
    const nb = $(`.fsl-s[data-lv="${LVO[j]}"]`, el);
    if (nb) nb.focus();
  });
})();
$('#detail-body').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.k === 'nome' || t.dataset.k === 'cognome') {
    ordina();
    rendiFratelli();
  }
  if (t.dataset.k === 'email') {
    t.value = normEmail(t.value);
    if (!emailOk(t.value))
      toast(
        "Il formato dell'email non sembra valido: il valore è stato salvato comunque, verificarlo."
      );
  }
});
$('#detail-body').addEventListener('click', async e => {
  const tg = e.target.closest('.tg2');
  if (tg) {
    const p0 = S.byId.get(S.selId);
    if (!p0) return;
    const f = famDi(p0),
      k = tg.dataset.f || tg.dataset.pf,
      rp = tg.dataset.pf ? [S.byId.get(+tg.dataset.pid)].filter(Boolean) : f.ps;
    if (!rp.length) return;
    const v = !(k === 'dispS' || k === 'dispM' ? rp.every(q => q[k]) : rp.some(q => q[k]));
    rp.forEach(q => {
      q[k] = v;
    });
    modificato(
      `${flagNome(k)} ${v ? 'attivato' : 'disattivato'}: ${rp.length === 1 ? nomeC(rp[0]) : unitLabelF(f)}`
    );
    rendiFratelli();
    const t = flagNome(k) + ': ' + (v ? 'sì' : 'no');
    tg.classList.toggle('on', v);
    tg.setAttribute('aria-pressed', String(v));
    tg.title = t;
    tg.setAttribute('aria-label', t);
    return;
  }
  const st = e.target.closest('.fsl-s');
  if (st) {
    fslApply(st.closest('.fsl'), +st.dataset.lv);
    return;
  }
  const rk = e.target.closest('[data-rk]');
  if (rk) {
    const p = S.byId.get(+rk.closest('.pers').dataset.pid);
    if (p) {
      await impostaRuolo(p, rk.dataset.rk, !p.ruoli[rk.dataset.rk]);
      rendiFratelli();
      rendiDettaglio();
    }
    return;
  }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const p0 = S.byId.get(S.selId);
  if (!p0) return;
  const a = b.dataset.act,
    f = famDi(p0);
  if (a === 'condividi') {
    condividi('Contatto ' + unitLabelF(f), testoContatto(f));
    return;
  }
  if (a === 'richiedi') {
    apriRichiesta(p0);
    return;
  }
  if (a === 'precomp') {
    apriPrecompilato(p0);
    return;
  }
  if (a === 'mappa') {
    S.mapSel = f.key;
    mostra('mappa');
  } else if (a === 'sep') {
    f.ps.forEach(p => {
      p.coppiaId = null;
    });
    modificato('Famiglia separata: ' + unitLabelF(f));
    rendiFratelli();
    rendiDettaglio();
  } else if (a === 'unisci') {
    const c = await dlgFamiglia(p0);
    if (!c || c.coppiaId != null || p0.coppiaId != null) return;
    unisciFamiglia(p0, c);
    rendiFratelli();
    rendiDettaglio();
  } else if (a === 'coniuge') {
    const nv = await dlgPersona({
      tit: 'Aggiungi il coniuge di ' + nomeC(p0),
      cognome: p0.cognome,
      sesso: p0.sesso === 'M' ? 'F' : 'M',
      ok: 'Aggiungi'
    });
    if (!nv) return;
    const q = normP({
      id: nuovoId(),
      nome: nv.nome,
      cognome: nv.cognome,
      sesso: nv.sesso,
      indirizzo: p0.indirizzo,
      lat: p0.lat,
      lng: p0.lng,
      casa: p0.casa,
      auto: p0.auto,
      figli: p0.figli,
      livello: p0.livello
    });
    S.persone.push(q);
    riindicizza();
    const nc = nuovaCoppia();
    p0.coppiaId = nc;
    q.coppiaId = nc;
    sincronizzaCoppie();
    ordina();
    modificato('Aggiunto il coniuge di ' + nomeC(p0));
    rendiFratelli();
    rendiDettaglio();
    const i = $(`#detail-body [data-k=tel][data-pid="${q.id}"]`);
    if (i) i.focus();
  } else if (a === 'elimina') {
    const p = S.byId.get(+b.dataset.pid);
    if (!p) return;
    {
      const cg = partner(p);
      if (
        !(await conferma(
          'Elimina fratello',
          `Eliminare <b>${esc(nomeC(p))}</b> dall'elenco?${cg ? ` La coppia viene sciolta: <b>${esc(nomeC(cg))}</b> resta nell'elenco come singolo.` : ''} ${S.board.sab || S.board.mar ? ' I sorteggi in corso vengono azzerati.' : ''} L'eliminazione si può annullare con Annulla (Ctrl + Z).`,
          'Elimina'
        ))
      )
        return;
      if (!S.byId.has(p.id)) return;
    }
    const c = partner(p);
    if (c) c.coppiaId = null;
    S.persone = S.persone.filter(x => x.id !== p.id);
    riindicizza();
    S.board = { sab: null, mar: null };
    serieAzzera();
    S.lock.clear();
    if (S.selId === p.id) S.selId = c ? c.id : null;
    modificato('Eliminato: ' + nomeC(p));
    rendiFratelli();
    rendiDettaglio();
    toast(p.sesso === 'F' ? 'Sorella eliminata.' : 'Fratello eliminato.');
  }
});
