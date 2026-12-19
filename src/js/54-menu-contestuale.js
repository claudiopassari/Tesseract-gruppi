/* v0.86: menu contestuale dell'app.
   Il tasto destro (e il tasto Menu o Maiusc+F10) apre un menu che si adatta all'oggetto
   cliccato e alla scheda in cui si è. Nelle caselle di testo, sui collegamenti e sul testo
   selezionato resta il menu del browser (Copia, Incolla). Al telefono la pressione prolungata
   mostra le descrizioni (31-descrizioni.js) e apre il menu solo sugli oggetti. */
var MC_TASTI = {
  dashboard: ['Dashboard', 'F1'],
  fratelli: ['Elenco', 'F2'],
  mappa: ['Mappa', 'F3'],
  sorteggio: ['Sorteggio', 'F4'],
  calendario: ['Calendario', 'F6'],
  impostazioni: ['Impostazioni', 'F8']
};
/* Comandi della scheda: [id del pulsante, testo, tasto]; compaiono se il pulsante è visibile e attivo. */
var MC_PAGINA = {
  sorteggio: [
    ['b-go', 'Sorteggia', 'F9'],
    ['b-sost', 'Sostituisci un fratello', 'F7'],
    ['b-undo', 'Annulla', 'Ctrl+Z'],
    ['b-redo', 'Ripeti', 'Ctrl+Y'],
    ['b-bil', 'Ribilancia i gruppi', ''],
    ['b-copia', 'Copia i gruppi come testo', ''],
    ['b-cal', 'Pubblica nel calendario', '']
  ],
  fratelli: [
    ['f-nuovo', 'Nuovo fratello', ''],
    ['f-filtri', 'Filtri', ''],
    ['f-undo', 'Annulla', 'Ctrl+Z']
  ],
  calendario: [
    ['c-nuovo', 'Nuovo evento', ''],
    ['c-oggi', 'Vai a oggi', ''],
    ['c-sel', 'Seleziona più eventi', '']
  ]
};
function mcModificabile(t) {
  return !!t.closest(
    'input:not([type=button]):not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=""],[contenteditable=true],a[href]'
  );
}
function mcTestoSelezionato(t) {
  const s = window.getSelection && getSelection();
  if (!s || s.isCollapsed || !String(s).trim()) return false;
  return s.containsNode(t, true);
}
function mcVisibile(b) {
  return !!(b && !b.disabled && !b.hidden && b.offsetParent);
}
/* Voci dell'oggetto: [{t, k, f}] oppure {h: titolo}. */
function mcOggetto(t) {
  const v = [];
  const corpo = t.closest('#c-corpo');
  if (corpo && !S.cal.ps && !S.cal.sel) {
    const ev = t.closest('[data-e]');
    if (ev) {
      const x = S.eventi.find(e => e.id === ev.dataset.e);
      v.push({ h: x ? x.titolo || 'Evento' : 'Evento' });
      v.push({ t: 'Apri l’evento', f: () => apriEvento(ev.dataset.e) });
      return v;
    }
    const dd = t.closest('[data-d]');
    if (dd) {
      const k = dd.dataset.d;
      v.push({ h: dataIt(k) });
      v.push({ t: 'Nuovo evento in questo giorno', f: () => nuovoEventoScegli(k) });
      v.push({ t: 'Segna senza incontro…', f: () => pausaDlg({ k }) });
      return v;
    }
  }
  const cd = t.closest('#b-ser [data-cd]');
  if (cd) {
    const k = cd.dataset.cd;
    v.push({ h: dataIt(k) });
    v.push({ t: 'Programma o scegli il sorteggio', f: () => cd.click() });
    return v;
  }
  const bz = t.closest('[data-bz]');
  if (bz && corpo) {
    v.push({ h: 'Bozze del ' + dataIt(bz.dataset.bz) });
    v.push({ t: 'Apri le bozze', f: () => bozzeElenco({ data: bz.dataset.bz }) });
    return v;
  }
  const tr = t.closest('#p-fratelli tr[data-id]');
  if (tr) {
    const p = S.byId.get(+tr.dataset.id);
    if (p) {
      v.push({ h: unitLabelF(famDi(p)) });
      v.push({ t: 'Apri la scheda', f: () => seleziona(p.id, true) });
    }
    return v;
  }
  return v;
}
function mcPagina() {
  const v = [];
  v.push({ h: 'Comandi' });
  (MC_PAGINA[S.tab] || []).forEach(([id, t, k]) => {
    const b = document.getElementById(id);
    if (mcVisibile(b)) v.push({ t, k, f: () => b.click() });
  });
  v.push({ h: 'Vai a' });
  Object.keys(MC_TASTI).forEach(tb => {
    if (tb !== S.tab) v.push({ t: MC_TASTI[tb][0], k: MC_TASTI[tb][1], f: () => mostra(tb) });
  });
  return v;
}
function mcApri(voci, x, y, tastiera) {
  chiudiPop();
  const p = document.createElement('div');
  p.className = 'pop mcm';
  p.id = 'pop';
  p.setAttribute('role', 'menu');
  p.innerHTML = voci
    .map((o, i) =>
      o.h
        ? `${i ? '<hr>' : ''}<div class="t">${esc(o.h)}</div>`
        : `<button type="button" role="menuitem" data-mc="${i}">${esc(o.t)}${o.k ? `<kbd class="k">${o.k}</kbd>` : ''}</button>`
    )
    .join('');
  document.body.appendChild(p);
  let top = y,
    left = x;
  if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, innerHeight - p.offsetHeight - 8);
  if (left + p.offsetWidth > innerWidth - 8) left = Math.max(8, innerWidth - p.offsetWidth - 8);
  p.style.top = top + 'px';
  p.style.left = left + 'px';
  p.addEventListener('click', e => {
    const b = e.target.closest('[data-mc]');
    if (!b) return;
    chiudiPop();
    voci[+b.dataset.mc].f();
  });
  p.addEventListener('keydown', e => {
    const bs = $$('button', p),
      i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const d = e.key === 'ArrowDown' ? 1 : -1;
      bs[(i + d + bs.length) % bs.length].focus();
    }
  });
  if (tastiera) {
    const b = $('button', p);
    if (b) b.focus();
  }
  return p;
}
function menuContestuale(e) {
  if (e.defaultPrevented) return;
  const t = e.target instanceof Element ? e.target : null;
  if (!t || mcModificabile(t) || mcTestoSelezionato(t)) return;
  /* Con una finestra aperta niente menu dell'app, ma nemmeno quello del browser. */
  if ($('#host').firstElementChild) {
    e.preventDefault();
    return;
  }
  const tocco = !!(e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents);
  /* Tasto Menu o Maiusc+F10: niente coordinate, si ancora all'elemento attivo. */
  const tastiera = !e.clientX && !e.clientY;
  const chip = t.closest('.uchip');
  e.preventDefault();
  usoConta('menu');
  if (chip) {
    apriMenu(chip, chip.dataset.mode, +chip.dataset.key);
    return;
  }
  const og = mcOggetto(t);
  if (tocco && !og.length) return;
  let x = e.clientX,
    y = e.clientY;
  if (tastiera) {
    const r = t.getBoundingClientRect();
    x = r.left + 8;
    y = r.top + Math.min(r.height, 24);
  }
  /* Si toglie il titolo «Comandi» se la scheda non ne ha o se non c'è un oggetto sopra. */
  let pg = mcPagina();
  if (pg[1].h || !og.length) pg = pg.slice(1);
  mcApri(og.concat(pg), x, y, tastiera);
}
document.addEventListener('contextmenu', menuContestuale);
if (window.__tesseract) Object.assign(window.__tesseract, { menuContestuale, mcOggetto, mcPagina });
