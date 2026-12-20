/* ---- Barra degli strumenti dell'elenco ---- */
$('#f-ruoli-chips').innerHTML = RUOLI.map(
  ([k, s, t]) =>
    `<button class="chip" data-rk="${k}" type="button" aria-pressed="false">${t}</button>`
).join('');
$('#f-ruoli').addEventListener('click', e => {
  const b = e.target.closest('[data-rk]');
  if (b) {
    const k = b.dataset.rk;
    filt.ruoli.has(k) ? filt.ruoli.delete(k) : filt.ruoli.add(k);
    rendiFratelli();
    return;
  }
  const m = e.target.closest('#f-rmode button');
  if (m) {
    filt.rmode = m.dataset.v;
    rendiFratelli();
  }
});
(() => {
  const b = $('#f-altro'),
    m = $('#f-amenu'),
    ch = () => {
      m.hidden = true;
      b.setAttribute('aria-expanded', 'false');
    },
    pos = () => {
      const r = b.getBoundingClientRect(),
        W = innerWidth,
        H = innerHeight,
        mg = 8;
      m.style.maxHeight = H - 2 * mg + 'px';
      const mw = m.offsetWidth,
        mh = m.offsetHeight;
      let l = Math.max(mg, Math.min(r.right - mw, W - mw - mg)),
        t = r.bottom + 4;
      if (t + mh > H - mg) {
        const su = r.top - 4 - mh;
        t = su >= mg ? su : Math.max(mg, H - mh - mg);
      }
      m.style.left = l + 'px';
      m.style.top = t + 'px';
    };
  b.addEventListener('click', e => {
    e.stopPropagation();
    const o = m.hidden;
    m.hidden = !o;
    b.setAttribute('aria-expanded', String(o));
    if (o) pos();
  });
  m.addEventListener('click', e => {
    if (e.target.closest('.btn')) setTimeout(ch, 0);
  });
  document.addEventListener('click', e => {
    if (!m.hidden && !e.target.closest('#f-amenu')) ch();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') ch();
  });
  addEventListener('resize', () => {
    if (!m.hidden) pos();
  });
  document.addEventListener(
    'scroll',
    e => {
      if (!m.hidden && !m.contains(e.target)) ch();
    },
    true
  );
})();
/* v0.99.1: i Parametri si richiudono con un clic o con Invio sull'intestazione (al telefono in alto, sul computer in una striscia
   verticale); i pulsanti dell'intestazione (Predefiniti, Casualità) non la richiudono. */
$$('.par>h2').forEach(h => {
  h.tabIndex = 0;
  h.setAttribute('aria-expanded', 'true');
  h.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    parChiudi(!h.parentElement.classList.contains('coll'));
  });
  h.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === h) {
      e.preventDefault();
      h.click();
    }
  });
});
if (innerWidth <= 760) parChiudi(true, true);
$('#f-tipo').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) {
    filt.tipo = b.dataset.v;
    rendiFratelli();
  }
});
$('#f-vis').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  vistaEl = b.dataset.v === 'per' || b.dataset.v === 'fig' ? b.dataset.v : 'fam';
  LS.s('vistaElenco', vistaEl);
  rendiFratelli();
});
$('#f-prs').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.dataset.v === 'pers') return;
  applicaPreset(b.dataset.v);
});
let _cardPrev = modoCard();
addEventListener('resize', () => {
  const c = modoCard();
  if (c !== _cardPrev) {
    _cardPrev = c;
    rendiFratelli();
  }
});
$('#f-pan').addEventListener('click', () => {
  if (innerWidth <= 1000) pannelloOv(!$('#detail').classList.contains('ov'));
  else comprimi();
});
$('#d-back').addEventListener('click', () => pannelloOv(false));
$('#f-conta').addEventListener('click', e => {
  if (e.target.closest('[data-showin]')) {
    filt.fmin = -1;
    rendiFratelli();
  }
});
$('#f-flags').addEventListener('click', e => {
  const b = e.target.closest('[data-fl]');
  if (!b) return;
  const k = b.dataset.fl;
  filt.fl.has(k) ? filt.fl.delete(k) : filt.fl.add(k);
  rendiFratelli();
});
$('#f-q').addEventListener('input', e => {
  filt.q = e.target.value;
  rendiFratelli();
});
/* v0.71.2: «×» e Esc svuotano la ricerca dell'Elenco e della Mappa */
document.addEventListener('click', e => {
  const b = e.target.closest('.srch .sx');
  if (!b) return;
  const i = document.getElementById(b.dataset.sx);
  if (!i) return;
  i.value = '';
  i.dispatchEvent(new Event('input', { bubbles: true }));
  i.focus();
});
['f-q', 'm-q'].forEach(id =>
  document.getElementById(id).addEventListener('keydown', e => {
    if (e.key === 'Escape' && e.target.value) {
      e.stopPropagation();
      e.target.value = '';
      e.target.dispatchEvent(new Event('input', { bubbles: true }));
    }
  })
);
$('#f-reset').addEventListener('click', azzeraFiltri);
rngF = creaRange($('#f-rng'), (a, b) => {
  filt.fmin = a;
  filt.fmax = b;
  rendiFratelli();
});
$('#f-col').addEventListener('click', e => {
  e.stopPropagation();
  apriColonne(e.currentTarget);
});
$('#f-undo').addEventListener('click', annullaDati);
$('#f-redo').addEventListener('click', ripetiDati);
$('#f-figli').addEventListener('click', () => {
  conFigli = !conFigli;
  LS.s('conFigli', conFigli);
  rendiFratelli();
});
/* «+ Nuovo»: maschera di inserimento rapido (35-inserimento.js) */

/* ---- Completezza dei dati (v0.51): campi mancanti o da verificare, scheda per scheda. Avvio manuale, nessuna finestra automatica. ---- */
const COMPL_LIV = [
  ['grave', 'Grave'],
  ['imp', 'Importante'],
  ['utile', 'Utile'],
  ['dubbi', 'Da verificare']
];
/* [id, livello, etichetta, campo della scheda, ambito: p = fratello, f = famiglia] */
const COMPL_CAMPI = [
  ['nome', 'grave', 'Nome', 'nome', 'p'],
  ['cognome', 'grave', 'Cognome', 'cognome', 'p'],
  ['sesso', 'imp', 'Sesso (singolo)', 'sesso', 'p'],
  ['tel', 'imp', 'Telefono', 'tel', 'p'],
  ['ind', 'imp', 'Indirizzo', 'indirizzo', 'f'],
  ['geo', 'dubbi', 'Indirizzo non ancora sulla mappa', 'indirizzo', 'f'],
  ['nasc', 'utile', 'Data di nascita', 'nasc', 'p'],
  ['anno', 'utile', 'Anno di nascita', 'nasc', 'p'],
  ['email', 'utile', 'Email', 'email', 'p'],
  ['telx', 'dubbi', 'Telefono non riconosciuto', 'tel', 'p'],
  ['emailx', 'dubbi', 'Email non valida', 'email', 'p'],
  ['figli', 'dubbi', 'Figli senza data di nascita', 'figli', 'f']
];
const COMPL_M = Object.fromEntries(COMPL_CAMPI.map(c => [c[0], c]));
const COMPL_DEF = {
  liv: { grave: true, imp: true, utile: true, dubbi: true },
  email: false,
  inattivi: false
};
function complOpz() {
  const o = LS.g('completezza', {}) || {};
  return {
    liv: Object.assign({}, COMPL_DEF.liv, o.liv || {}),
    email: o.email === true,
    inattivi: o.inattivi === true
  };
}
/* Funzione pura: nessun effetto sui dati. Restituisce le schede (famiglia o singolo) con almeno una voce e il conteggio per campo. */
function completezza(persone, o) {
  o = o || COMPL_DEF;
  const liv = Object.assign({}, COMPL_DEF.liv, o.liv || {});
  const g = new Map();
  persone.forEach(p => {
    const k = hk(p);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(p);
  });
  const schede = [],
    conta = {};
  COMPL_CAMPI.forEach(c => {
    conta[c[0]] = 0;
  });
  g.forEach((ps, key) => {
    const vive = o.inattivi ? ps : ps.filter(p => p.livello >= 1);
    if (!vive.length) return;
    const v = [];
    const add = (id, p) => {
      const c = COMPL_M[id];
      if (!liv[c[1]] || (id === 'email' && !o.email)) return;
      v.push({
        id,
        liv: c[1],
        et: c[2],
        campo: c[3],
        pid: p ? p.id : null,
        nome: p ? String(p.nome || '').trim() : ''
      });
      conta[id]++;
    };
    vive.forEach(p => {
      const nm = String(p.nome || '').trim(),
        cg = String(p.cognome || '').trim(),
        tel = String(p.tel || '').trim(),
        em = String(p.email || '').trim(),
        d = String(p.nasc || '').trim();
      if (!nm) add('nome', p);
      if (!cg) add('cognome', p);
      if (!p.sesso && ps.length === 1) add('sesso', p);
      if (!tel) add('tel', p);
      else if (!normNum(tel)) add('telx', p);
      if (!d) add('nasc', p);
      else {
        const x = nascParse(d);
        if (x && !x.a) add('anno', p);
      }
      if (!em) add('email', p);
      else if (!emailOk(em)) add('emailx', p);
    });
    const ind = ps.map(p => String(p.indirizzo || '').trim()).find(Boolean);
    if (!ind) add('ind', null);
    else if (!ps.some(p => p.lat != null && p.lng != null)) add('geo', null);
    if (parseFigli(ps[0].figli).some(x => !x.d)) add('figli', null);
    if (v.length) schede.push({ key, ps, voci: v });
  });
  schede.sort((a, b) => {
    const r = x => Math.min(...x.voci.map(v => COMPL_LIV.findIndex(l => l[0] === v.liv)));
    return r(a) - r(b) || String(a.ps[0].cognome).localeCompare(String(b.ps[0].cognome), 'it');
  });
  return { schede, conta };
}
function aggiornaCompl() {
  aggNotifiche();
  const n = completezza(S.persone, complOpz()).schede.length,
    t = n === 1 ? '1 scheda da completare' : n + ' schede da completare';
  const a = $('#f-ncompl'),
    m = $('#f-ncompl-m');
  [a, m].forEach(e => {
    if (!e) return;
    e.hidden = !n;
    e.textContent = n;
  });
  const b = $('#f-altro');
  if (b) {
    b.title = n ? 'Altri comandi · ' + t : 'Altri comandi';
    b.setAttribute('aria-label', n ? 'Altri comandi, ' + t : 'Altri comandi');
  }
}
const nomeScheda = ps => {
  const l = unitLabel(ps.map(p => p.id)).trim();
  return l || '(senza nome)';
};
function complVai(pid, key, campo) {
  const ps = S.persone.filter(p => hk(p) === key);
  const p = S.byId.get(pid) || ps[0];
  if (!p) return;
  chiudiHost();
  mostra('fratelli');
  S.selId = p.id;
  rendiFratelli();
  rendiDettaglio();
  const r = $(`#f-tab tr[data-id="${p.id}"]`);
  if (r) r.scrollIntoView({ block: 'center' });
  if (innerWidth <= 1000) pannelloOv(true);
  else if ($('#split-fr').classList.contains('coll')) comprimi(false);
  const i = $(
    `#detail-body [data-k="${campo}"]${pid && campo !== 'indirizzo' && campo !== 'figli' ? `[data-pid="${pid}"]` : ''}`
  );
  if (i) {
    i.focus();
    try {
      i.select();
    } catch (e) {}
  }
}
function complTesto(r) {
  const righe = [
    `Completezza dei dati: ${r.schede.length} ${r.schede.length === 1 ? 'scheda' : 'schede'} da completare`,
    ''
  ];
  COMPL_CAMPI.forEach(c => {
    if (r.conta[c[0]]) righe.push(`${c[2]}: ${r.conta[c[0]]}`);
  });
  righe.push('');
  r.schede.forEach(s =>
    righe.push(
      `${nomeScheda(s.ps)}: ${s.voci.map(v => v.et + (v.pid && s.ps.length > 1 && v.nome ? ' (' + v.nome + ')' : '')).join(', ')}`
    )
  );
  return righe.join('\n');
}
function apriCompletezza() {
  let sel = '';
  const corpo = () => {
    const o = complOpz(),
      r = completezza(S.persone, o),
      sch = sel ? r.schede.filter(s => s.voci.some(v => v.id === sel)) : r.schede;
    const opz =
      COMPL_LIV.map(
        ([k, t]) =>
          `<button type="button" class="chip${o.liv[k] ? ' on' : ''}" data-cl="${k}" aria-pressed="${o.liv[k]}">${t}</button>`
      ).join('') +
      `<button type="button" class="chip${o.email ? ' on' : ''}" data-co="email" aria-pressed="${o.email}" title="L'email è facoltativa: di norma non si conta">Email</button>` +
      `<button type="button" class="chip${o.inattivi ? ' on' : ''}" data-co="inattivi" aria-pressed="${o.inattivi}" title="Includi chi ha frequenza «Ha lasciato» o «Salito al Padre»">Anche non attivi</button>`;
    const ries = COMPL_CAMPI.filter(c => r.conta[c[0]])
      .map(
        c =>
          `<button type="button" class="chip cl-${c[1]}${sel === c[0] ? ' on' : ''}" data-cf="${c[0]}" aria-pressed="${sel === c[0]}" title="${sel === c[0] ? 'Mostra tutte le schede' : 'Mostra solo le schede con questa voce'}">${esc(c[2])} <b>${r.conta[c[0]]}</b></button>`
      )
      .join('');
    const lista = sch
      .map(
        s =>
          `<div class="cpl-r"><div class="cpl-n"><b>${esc(nomeScheda(s.ps))}</b><button type="button" class="btn sm" data-crq="${s.ps[0].id}" title="Prepara il modulo precompilato per chiedere i dati mancanti">Richiedi aggiornamento</button></div><div class="cpl-v">${s.voci.map(v => `<button type="button" class="chip cl-${v.liv}" data-cv="${v.campo}" data-ck="${esc(s.key)}" data-cp="${v.pid == null ? '' : v.pid}" title="Apri la scheda e vai al campo">${esc(v.et)}${v.pid && s.ps.length > 1 && v.nome ? ' · ' + esc(v.nome) : ''}</button>`).join('')}</div></div>`
      )
      .join('');
    return `<h2>Completezza dei dati</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.2rem 0 .7rem">Campi mancanti o da verificare, scheda per scheda. Un clic su una voce apre la scheda nel campo da completare. Il controllo non modifica i dati.</div>
      <div class="row cpl-o" id="cpl-o">${opz}</div>
      <div class="cpl-s" id="cpl-s">${r.schede.length ? `<span class="mut">${r.schede.length} ${r.schede.length === 1 ? 'scheda' : 'schede'} da completare:</span> ${ries}` : '<span>Nessun dato mancante con i controlli scelti.</span>'}</div>
      <div class="cpl-l">${lista}</div>
      <div class="row" style="justify-content:space-between;margin-top:.8rem;flex-wrap:wrap;gap:.4rem"><div class="row" style="gap:.4rem"><button class="btn sm" id="cpl-el" type="button"${r.schede.length ? '' : ' disabled'} title="Filtra l'elenco sulle schede incomplete">Mostra nell'elenco</button><button class="btn sm" id="cpl-cp" type="button"${r.schede.length ? '' : ' disabled'} title="Copia il riepilogo negli appunti (contiene nomi: non salvarlo in luoghi pubblici)">Copia il riepilogo</button></div><button class="btn" data-x="1" type="button">Chiudi</button></div>`;
  };
  const disegna = h => {
    $('.modal', h).innerHTML = corpo();
  };
  modale(corpo(), h => {
    $('.modal', h).addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.cl || t.dataset.co) {
        const o = complOpz();
        if (t.dataset.cl) o.liv[t.dataset.cl] = !o.liv[t.dataset.cl];
        else o[t.dataset.co] = !o[t.dataset.co];
        LS.s('completezza', o);
        sel = '';
        disegna(h);
        rendiFratelli();
        return;
      }
      if (t.dataset.cf) {
        sel = sel === t.dataset.cf ? '' : t.dataset.cf;
        disegna(h);
        return;
      }
      if (t.dataset.cv) {
        complVai(t.dataset.cp ? +t.dataset.cp : null, t.dataset.ck, t.dataset.cv);
        return;
      }
      if (t.dataset.crq) {
        const p = S.byId.get(+t.dataset.crq);
        chiudiHost();
        if (p) apriPrecompilato(p);
        return;
      }
      if (t.id === 'cpl-el') {
        chiudiHost();
        mostra('fratelli');
        filt.fl.add('incompl');
        rendiFratelli();
        return;
      }
      if (t.id === 'cpl-cp') {
        copiaTesto(
          complTesto(completezza(S.persone, complOpz())),
          'Riepilogo copiato negli appunti.'
        );
      }
    });
  });
}
$('#f-compl').addEventListener('click', apriCompletezza);
