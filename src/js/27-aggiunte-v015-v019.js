/* ---- v0.15: finestra dei luoghi, barra informativa, ridimensionamento ---- */
function aggStileMappa() {
  const s = (S.impost.mappa && S.impost.mappa.stile) || 'standard';
  $$('#m-stile button').forEach(b => b.classList.toggle('on', b.dataset.v === s));
}
$('#m-stile').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  S.impost.mappa.stile = b.dataset.v;
  LS.s('impost', S.impost);
  aggStileMappa();
  Mappa.mostra();
});
aggStileMappa();
$('#m-luobtn').addEventListener('click', () => {
  $('#m-luomod').hidden = false;
  rendiLuoghi();
});
$('#m-luomod-ok').addEventListener('click', () => {
  $('#m-luomod').hidden = true;
  Mappa.sporca = true;
  Mappa.mostra();
});
$('#m-luomod').addEventListener('click', e => {
  if (e.target.id === 'm-luomod') $('#m-luomod-ok').click();
});
/* v0.54: testi informativi lunghi delle pagine, mostrati come descrizione di un'icona «i» (barra di stato; su telefono nella barra dei comandi). */
const NOTA_LAV =
  "Trascina i nomi da un gruppo all'altro, oppure su un altro nome per scambiarli. Con Ctrl o Maiusc più clic selezioni più nomi e li sposti insieme; su telefono usa il menu del nome (Aggiungi alla selezione, Sposta in…). Le fratelli bloccati restano al loro posto nei sorteggi successivi.";
const iNota = t =>
  `<button type="button" class="ib-i" data-tip="${esc(t)}" aria-label="${esc(t)}">${ic('info', 's')}</button>`;
function aggInfo() {
  rendiAvvisi();
  const ib = $('#ib-pag');
  if (!ib || innerWidth <= 760) return;
  const sep = '<span class="sep">\u00b7</span>';
  let h = '';
  switch (S.tab) {
    case 'fratelli':
      h = $('#f-conta').innerHTML;
      break;
    case 'sorteggio': {
      if (innerWidth <= 1000) {
        h = '<span class="sp"></span>' + iNota(NOTA_LAV);
        break;
      }
      /* v0.99.1: nelle Bozze e nella programmazione della serie i numeri del sorteggio non riguardano ciò che si vede (N06) */
      if (S.bzVista || (serAttiva() && S.serie.fase === 'prog')) break;
      const s = bEl(S.mode).querySelector('.bsum');
      h =
        (s ? s.innerHTML : 'Nessun sorteggio effettuato.') +
        '<span class="sp"></span><span>' +
        riepCompatto(S.mode) +
        '</span>' +
        iNota(NOTA_LAV);
      break;
    }
    case 'calendario':
      h =
        ($('#c-stato').textContent ? '<span>' + esc($('#c-stato').textContent) + '</span>' : '') +
        ($('#c-nota').textContent.trim() ? iNota($('#c-nota').textContent.trim()) : '');
      break;
    case 'abbinamenti':
      h = $('#ab-info').innerHTML;
      break;
    case 'mappa':
      h =
        '<span>' +
        esc($('#mapmsg').textContent || 'Mappa dei fratelli e dei luoghi degli incontri.') +
        '</span>';
      break;
    default:
      h = '<span>Tesseract ' + SW_VER + '</span>';
  }
  if (ib._h !== h) {
    ib._h = h;
    ib.innerHTML = h;
  }
}
{
  let t = 0;
  const sch = () => {
    if (t) return;
    t = requestAnimationFrame(() => {
      t = 0;
      aggInfo();
    });
  };
  new MutationObserver(sch).observe($('#inner'), {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['hidden']
  });
  $('#infobar').addEventListener('click', e => {
    if (e.target.closest('[data-showin]')) {
      filt.fmin = -1;
      rendiFratelli();
    }
  });
  {
    const ib = $('#infobar'),
      mn = ib.parentElement,
      f = () => mn.style.setProperty('--ibh', ib.offsetHeight + 'px');
    if (window.ResizeObserver) new ResizeObserver(f).observe(ib);
    f();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.ib-i');
    if (b) Tip.mostra(b);
  });
  $('#b-cal').insertAdjacentHTML(
    'afterend',
    iNota(NOTA_LAV).replace('class="ib-i"', 'class="btn ib-i solo-tel"')
  );
  let rz = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      aggInfo();
      if (S.tab === 'sorteggio' && S.mode === 'mar' && S.board.mar && innerWidth > 1000)
        rendiBoard('mar');
    }, 160);
  });
}
/* ---- v0.16: ciclo, registrazione, riepilogo ---- */
/* v0.98: turni dell'Eucaristia (Automatico, Ciclo, Libero), preferenza del dispositivo. */
const TURNO_D = {
  auto: 'Automatico: entra prima chi ha preparato meno volte nel tempo di riferimento e, a parità, chi aspetta da più tempo. Vantaggi: turni equi senza marcare nessuno. Limiti: il sorteggio è prevedibile, perché segue i turni. Le marcature del ciclo restano aggiornate in silenzio, per poter tornare al ciclo.',
  ciclo:
    'Ciclo: si estrae solo fra chi non ha ancora preparato nel ciclo; quando tutti hanno preparato, il ciclo ricomincia. Vantaggi: nessuno è dimenticato e il ciclo si vede nell’Elenco. Limiti: chi è idoneo o ospita prepara più spesso degli altri.',
  libero:
    'Libero: estrazione casuale fra tutti, senza turni. Vantaggi: il sorteggio più casuale. Limiti: qualcuno può aspettare molto a lungo e qualcun altro tornare spesso.'
};
/* v0.99.1 (I06): descrizione di un livello; la prima parte resta visibile, «Vantaggi … Limiti …» si apre con «Vantaggi e limiti».
   Il testo completo resta nel textContent dell'elemento. */
function descDett(el, txt) {
  if (!el) return;
  const i = txt.indexOf(' Vantaggi:'),
    x = el.querySelector('details'),
    ap = !!(x && x.open);
  if (i < 0) {
    el.textContent = txt;
    return;
  }
  el.innerHTML = `${esc(txt.slice(0, i))}<details class="opz-x"${ap ? ' open' : ''}><summary>Vantaggi e limiti</summary>${esc(txt.slice(i + 1))}</details>`;
}
function aggTurno() {
  const t = turnoEu();
  $$('#s-ciclo button').forEach(x => x.classList.toggle('on', x.dataset.v === t));
  descDett($('#s-ciclo-d'), TURNO_D[t]);
}
$('#s-ciclo').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  LS.s('turnoEu', b.dataset.v);
  aggTurno();
  aggIxD();
});
aggTurno();
$('#par-mar').addEventListener('input', aggIxD);
$('#par-mar').addEventListener('change', aggIxD);
$('#b-info').addEventListener('click', infoSorteggio);
$$('.ixb').forEach(b =>
  b.addEventListener('click', e => {
    e.stopPropagation();
    apriCasualita();
  })
);
$('#f-azzciclo').addEventListener('click', async () => {
  $('#f-amenu').hidden = true;
  $('#f-altro').setAttribute('aria-expanded', 'false');
  const n = S.persone.filter(p => p.ciclo).length;
  const r = await chiediScelta(
    'Azzerare il ciclo?',
    `Il ciclo riparte da zero: oggi ${n} fratelli risultano già preparate.`,
    [
      ['si', 'Azzera', 'pri'],
      ['annulla', 'Annulla']
    ]
  );
  if (r !== 'si') return;
  S.persone.forEach(p => {
    p.ciclo = 0;
  });
  modificato('Ciclo di preparazione azzerato', 'ciclo');
  rendiFratelli();
  rendiDettaglio();
  aggIxD();
});
/* ---- v0.17: Mappa, filtri e visibilita' per nome ---- */
$('#m-ruoli').innerHTML = RUOLI.map(
  ([k, sg, t]) =>
    `<button class="chip" data-rk="${k}" type="button" aria-pressed="false">${t}</button>`
).join('');
$('#m-ruoli').addEventListener('click', e => {
  const b = e.target.closest('[data-rk]');
  if (!b) return;
  const k = b.dataset.rk;
  S.mapR.has(k) ? S.mapR.delete(k) : S.mapR.add(k);
  b.classList.toggle('on', S.mapR.has(k));
  b.setAttribute('aria-pressed', S.mapR.has(k));
  Mappa.aggiorna();
});
$('#m-rmode').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  S.mapRM = b.dataset.v;
  $$('#m-rmode button').forEach(x => x.classList.toggle('on', x === b));
  Mappa.aggiorna();
});
const elencoMappa = () =>
  (Mappa.pronto && Mappa.fam.length ? Mappa.fam : famiglieAttive()).filter(f => Mappa.filtrata(f));
$('#m-lista').addEventListener('click', e => {
  if (e.target.closest('[data-mall]')) {
    elencoMappa().forEach(f => MAPH.delete(f.key));
    Mappa.aggiorna();
    return;
  }
  if (e.target.closest('[data-mnone]')) {
    elencoMappa().forEach(f => MAPH.add(f.key));
    Mappa.aggiorna();
    return;
  }
  const lb = e.target.closest('.mck');
  if (!lb) return;
  e.preventDefault();
  const c = lb.querySelector('input[data-vk]');
  if (!c) return;
  const key = c.dataset.vk,
    ord = elencoMappa().map(f => f.key),
    i = ord.indexOf(key),
    nuovo = MAPH.has(key);
  if (e.shiftKey && MAPANC != null && ord.includes(MAPANC)) {
    const a = ord.indexOf(MAPANC),
      x = Math.min(a, i),
      y = Math.max(a, i);
    for (let n = x; n <= y; n++) nuovo ? MAPH.delete(ord[n]) : MAPH.add(ord[n]);
  } else if (e.ctrlKey || e.metaKey) {
    const tutti = ord.every(k => !MAPH.has(k));
    if (tutti) {
      ord.forEach(k => MAPH.add(k));
      MAPH.delete(key);
    } else nuovo ? MAPH.delete(key) : MAPH.add(key);
    MAPANC = key;
  } else {
    nuovo ? MAPH.delete(key) : MAPH.add(key);
  }
  if (!e.shiftKey) MAPANC = key;
  Mappa.aggiorna();
});
/* ---- v0.19: ridimensionamento delle colonne ---- */
(function () {
  const tab = $('#f-tab');
  let R = null;
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const applica = (t, i, k, nw) => {
    vista.w[k] = Math.round(nw * 100) / 100;
    const c = t.querySelector(`col[data-k="${k}"]`) || t.querySelectorAll('col')[i];
    if (c) c.style.width = vista.w[k] + 'rem';
    t.style.width =
      colVis().reduce((s, x) => s + parseFloat(larg(x)), 0) +
      (t.querySelector('col.rn') ? RNW : 0) +
      'rem';
  };
  const fine = () => {
    if (!R) return;
    R.z.classList.remove('on');
    R.th.draggable = true;
    document.body.classList.remove('rzing');
    salvaVista();
    R = null;
  };
  tab.addEventListener(
    'pointerdown',
    e => {
      const z = e.target.closest('.rz');
      if (!z || e.button > 0 || (COLB[z.dataset.rz] && modoBase())) return;
      e.preventDefault();
      e.stopPropagation();
      const th = z.closest('th'),
        t = th.closest('table'),
        k = z.dataset.rz;
      R = {
        k,
        i: colVis().indexOf(k),
        x: e.clientX,
        w: th.getBoundingClientRect().width / rem(),
        t,
        z,
        th
      };
      th.draggable = false;
      z.classList.add('on');
      document.body.classList.add('rzing');
      try {
        z.setPointerCapture(e.pointerId);
      } catch (x) {}
    },
    true
  );
  tab.addEventListener(
    'pointermove',
    e => {
      if (!R) return;
      applica(R.t, R.i, R.k, Math.max(3, Math.min(60, R.w + (e.clientX - R.x) / rem())));
    },
    true
  );
  tab.addEventListener('pointerup', fine, true);
  tab.addEventListener('pointercancel', fine, true);
  tab.addEventListener(
    'dragstart',
    e => {
      if (R || (e.target.closest && e.target.closest('.rz'))) e.preventDefault();
    },
    true
  );
  tab.addEventListener(
    'click',
    e => {
      if (e.target.closest('.rz')) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
  function adatta(t, k) {
    const i = colVis().indexOf(k);
    if (i < 0) return;
    const tmp = document.createElement('table');
    tmp.className = 'ft';
    tmp.style.cssText =
      'position:absolute;visibility:hidden;left:-9999px;top:0;table-layout:auto;width:auto;min-width:0';
    const mk = src => {
      const c = src.cloneNode(true);
      c.style.cssText = 'position:static;white-space:nowrap;width:auto;max-width:none;min-width:0';
      c.classList.remove('stk');
      c.querySelectorAll('.rz').forEach(x => x.remove());
      c.querySelectorAll('input').forEach(x => {
        const sp = document.createElement('span');
        sp.textContent = x.value;
        sp.style.cssText = 'display:inline-block;padding:0 .55rem';
        x.replaceWith(sp);
      });
      c.querySelectorAll('select').forEach(x => {
        const sp = document.createElement('span');
        sp.textContent = (x.options[x.selectedIndex] || {}).text || '';
        sp.style.cssText = 'display:inline-block;padding:0 1.9rem 0 .55rem';
        x.replaceWith(sp);
      });
      return c;
    };
    const h = document.createElement('thead'),
      b = document.createElement('tbody'),
      hr = document.createElement('tr');
    const o = t.querySelector('thead th.rn') ? 1 : 0;
    hr.appendChild(mk(t.querySelectorAll('thead th')[i + o]));
    h.appendChild(hr);
    t.querySelectorAll('tbody tr').forEach(r => {
      const td = r.children[i + o];
      if (!td || td.colSpan > 1) return;
      const tr = document.createElement('tr');
      tr.appendChild(mk(td));
      b.appendChild(tr);
    });
    tmp.append(h, b);
    tab.appendChild(tmp);
    const w = tmp.getBoundingClientRect().width;
    tmp.remove();
    applica(t, i, k, Math.max(3, Math.min(40, Math.ceil(((w + 8) / rem()) * 10) / 10)));
    salvaVista();
  }
  tab.addEventListener(
    'dblclick',
    e => {
      const z = e.target.closest('.rz');
      if (!z) return;
      e.preventDefault();
      e.stopPropagation();
      adatta(z.closest('table'), z.dataset.rz);
    },
    true
  );
})();
