/* ================= Colori e simboli degli eventi (v0.67.6) =================
   Ogni evento pubblicato da Tesseract porta il colore del suo tipo (uno degli 11 colori per evento di Google, `colorId`)
   e un simbolo Unicode all'inizio del titolo. Valori per tipo nel file dati (`S.impost.calStile`), solo le differenze
   dai predefiniti (null = predefinito; 'nessuno' = nessun simbolo); fusione a tre vie per voce con `mergeVal`.
   Per il singolo evento: `cs` (colore scelto, '' = predefinito del tipo) e `ss` (simbolo scelto, '' = predefinito,
   'nessuno' = nessuno), nelle proprietà nascoste dell'evento insieme a `sim`, il simbolo scritto nel titolo, che si toglie
   alla lettura (`daG`): il simbolo non serve mai a riconoscere un evento.
   Solo dichiarazioni function e var: il modulo è caricato dopo `30-finale`. */
function evColL() {
  return [
    ['1', 'Lavanda', '#7986cb'],
    ['2', 'Salvia', '#33b679'],
    ['3', 'Uva', '#8e24aa'],
    ['4', 'Fenicottero', '#e67c73'],
    ['5', 'Banana', '#f6bf26'],
    ['6', 'Mandarino', '#f4511e'],
    ['7', 'Pavone', '#039be5'],
    ['8', 'Grafite', '#616161'],
    ['9', 'Mirtillo', '#3f51b5'],
    ['10', 'Basilico', '#0b8043'],
    ['11', 'Pomodoro', '#d50000']
  ];
}
function evSimL() {
  return [
    [
      'Parola, preghiera e liturgia',
      [
        ['\u{1F4D6}', 'Libro aperto'],
        ['\u{1F4DA}', 'Libri'],
        ['✝️', 'Croce'],
        ['⛪', 'Chiesa'],
        ['\u{1F35E}', 'Pane'],
        ['\u{1F56F}️', 'Candela'],
        ['\u{1F54A}️', 'Colomba'],
        ['\u{1F64F}', 'Mani giunte'],
        ['\u{1F514}', 'Campana'],
        ['\u{1F41F}', 'Pesce']
      ]
    ],
    [
      'Riunioni e comunità',
      [
        ['\u{1F465}', 'Gruppo'],
        ['\u{1F91D}', 'Stretta di mano'],
        ['\u{1F4AC}', 'Fumetto'],
        ['\u{1F4CB}', 'Appunti'],
        ['\u{1F3E0}', 'Casa']
      ]
    ],
    [
      'Evangelizzazione e missione',
      [
        ['\u{1F4E3}', 'Megafono'],
        ['\u{1F30D}', 'Globo'],
        ['\u{1F331}', 'Germoglio'],
        ['\u{1F463}', 'Impronte'],
        ['\u{1F33F}', "Ramoscello d'ulivo"]
      ]
    ],
    [
      'Festa',
      [
        ['\u{1F382}', 'Torta'],
        ['\u{1F388}', 'Palloncino'],
        ['\u{1F389}', 'Coriandoli'],
        ['⭐', 'Stella'],
        ['✨', 'Scintille'],
        ['\u{1F372}', 'Pentola'],
        ['\u{1F3B5}', 'Nota musicale'],
        ['\u{1F9F8}', 'Orsacchiotto']
      ]
    ],
    [
      'Servizio e organizzazione',
      [
        ['\u{1F4E6}', 'Pacco'],
        ['\u{1F4C5}', 'Calendario']
      ]
    ]
  ];
}
function evTipiL() {
  return [
    ['sabato', 'Gruppo unico'],
    ['martedi', 'Distribuzione'],
    ['compleanno', 'Compleanni dei fratelli'],
    ['compfiglio', 'Compleanni dei figli'],
    ['altro', 'Eventi creati a mano']
  ];
}
/* Predefiniti provvisori: si rivedono in una revisione minore. */
function evStile0() {
  return {
    sabato: { c: '10', s: '\u26EA' } /* v0.79.1: Eucaristia verde scuro (Basilico) con chiesa */,
    martedi: { c: '2', s: '\u{1F3E0}' } /* Parola verde chiaro (Salvia) con casa */,
    compleanno: { c: '11', s: '\u{1F382}' } /* compleanni rosso (Pomodoro) con torta */,
    compfiglio: { c: '6', s: '\u{1F388}' },
    altro: { c: '8', s: '\u{1F4C5}' }
  };
}
function evColore(c) {
  return evColL().find(x => x[0] === String(c)) || null;
}
function evColHex(c) {
  const x = evColore(c);
  return x ? x[2] : '';
}
function evSimNome(s) {
  if (!s) return 'Nessun simbolo';
  for (const g of evSimL()) for (const x of g[1]) if (x[0] === s) return x[1];
  return 'Simbolo scelto';
}
function evLungSim(s) {
  s = String(s || '');
  try {
    return [...new Intl.Segmenter('it', { granularity: 'grapheme' }).segment(s)].length;
  } catch (e) {
    return Array.from(s).length;
  }
}
/* Simbolo valido: da 1 a 2 caratteri visibili (al più 8 punti di codice), senza spazi né a capo. */
function evSimValido(s) {
  s = String(s == null ? '' : s).trim();
  return !!s && !/\s/.test(s) && Array.from(s).length <= 8 && evLungSim(s) <= 2;
}
function evTipoStile(t) {
  return evStile0()[t] ? t : 'altro';
}
function normCalStile(o) {
  const r = {};
  if (!o || typeof o !== 'object') return r;
  evTipiL().forEach(([t]) => {
    const v = o[t];
    if (!v || typeof v !== 'object') return;
    const c = v.c != null && evColore(v.c) ? String(v.c) : null,
      s =
        v.s === 'nessuno' ? 'nessuno' : v.s != null && evSimValido(v.s) ? String(v.s).trim() : null;
    r[t] = { c, s };
  });
  return r;
}
/* Colore e simbolo in vigore per un tipo ({c, s}; s '' = nessuno). */
function tipoStile(t) {
  t = evTipoStile(t);
  const d = evStile0()[t],
    v = ((S.impost && S.impost.calStile) || {})[t] || {};
  return { c: v.c || d.c, s: v.s === 'nessuno' ? '' : v.s || d.s };
}
/* Colore e simbolo in vigore per un evento di Tesseract, tenendo conto della scelta fatta per l'evento. */
function evStileCalc(o) {
  const m = modelloEv(o) /* v0.84: modello dell'evento */,
    d = m ? { c: m.g, s: m.s } : tipoStile(o.tipo),
    cs = o.cs && evColore(o.cs) ? String(o.cs) : '',
    ss = o.ss || '';
  return { c: cs || d.c, s: ss === 'nessuno' ? '' : ss && evSimValido(ss) ? ss : d.s };
}
function evTitoloG(titolo, s) {
  return (s ? s + ' ' : '') + String(titolo || '');
}
/* Evento in memoria (senza Google): colore e simbolo calcolati come su Google. */
function evStileLocale(e) {
  const st = evStileCalc(e);
  e.app = true;
  e.colorId = st.c;
  e.sim = st.s;
  e.cs = e.cs || '';
  e.ss = e.ss || '';
  return e;
}
/* Vista: classe, stile e titolo con il simbolo. */
function evCls(e) {
  const h = evHexEv(e);
  return h ? ' ecol' + (modChiaro(h) ? ' ecl' : '') : '';
}
function evSty(e) {
  const h = evHexEv(e);
  return h ? ` style="--ec:${h}"` : '';
}
function evTit(e) {
  return evTitoloG(e.titolo, e.sim);
}

/* ---- Selettore di colore e simbolo ---- */
function stileBott(st, pred) {
  const h = st.c ? evColHex(st.c) : '';
  return `<i class="stsw"${h ? ` style="background:${h}"` : ''}></i><span class="stsi">${st.s ? esc(st.s) : '–'}</span><span class="stnm">${esc(st.c ? evColore(st.c)[1] : 'Colore del calendario')}${pred ? ' · predefinito' : ''}</span>`;
}
/* cur: {c, s} scelti ('' = predefinito, per l'evento); o.evento: con le voci «Predefinito del tipo»; o.pred: valori del predefinito. */
function apriStilePick(anchor, cur, o, cb) {
  o = o || {};
  let c = cur.c || '',
    s = cur.s || '';
  const draw = () => {
    const pc = o.pred ? o.pred.c : '',
      ps = o.pred ? o.pred.s : '';
    const sw = evColL()
      .map(
        ([id, n, h]) =>
          `<button type="button" class="stc${c === id || (!c && !o.evento && pc === id) ? ' on' : ''}" data-c="${id}" style="background:${h}" title="${esc(n)}" aria-label="${esc(n)}"></button>`
      )
      .join('');
    const gr = evSimL()
      .map(
        ([t, l]) =>
          `<div class="stp-g">${esc(t)}</div><div class="stp-s">${l.map(([x, n]) => `<button type="button" class="sts${s === x ? ' on' : ''}" data-s="${esc(x)}" title="${esc(n)}" aria-label="${esc(n)}">${x}</button>`).join('')}</div>`
      )
      .join('');
    return `<div class="stp-t">Colore</div><div class="stp-c">${o.evento ? `<button type="button" class="stpd${!c ? ' on' : ''}" data-c="" title="Colore del tipo: ${esc(pc ? evColore(pc)[1] : '')}"><i class="stsw" style="background:${evColHex(pc)}"></i>Predefinito del tipo</button>` : ''}${sw}</div>
      <div class="stp-t">Simbolo</div><div class="stp-s stp-x">${o.evento ? `<button type="button" class="stpd${!s ? ' on' : ''}" data-s="" title="Simbolo del tipo: ${esc(evSimNome(ps))}">${ps ? esc(ps) + ' ' : ''}Predefinito del tipo</button>` : ''}<button type="button" class="stpd${s === 'nessuno' ? ' on' : ''}" data-s="nessuno">Nessun simbolo</button></div>${gr}
      <div class="stp-l"><input type="text" id="stp-lib" maxlength="8" placeholder="Altro simbolo" aria-label="Altro simbolo, al massimo due caratteri" value="${s && s !== 'nessuno' && evSimNome(s) === 'Simbolo scelto' ? esc(s) : ''}"><button type="button" class="btn sm" data-lib="1">Usa</button></div>
      ${o.ripristina ? '<button type="button" class="btn sm stp-r" data-rip="1">Ripristina i predefiniti</button>' : ''}`;
  };
  const pop = nuovoPop(draw(), anchor, 'stp');
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Colore e simbolo');
  const ridisegna = () => {
    const t = pop.scrollTop;
    pop.innerHTML = draw();
    pop.scrollTop = t;
    posiziona(pop, anchor);
  };
  const ridisegnaF = () => {
    const a = document.activeElement,
      sel =
        a && pop.contains(a)
          ? a.dataset.c != null
            ? `[data-c="${a.dataset.c}"]`
            : a.dataset.s != null
              ? `[data-s="${CSS.escape(a.dataset.s)}"]`
              : null
          : null;
    ridisegna();
    const f = sel && $(sel, pop);
    if (f) f.focus();
  };
  /* Esc chiude solo il selettore, anche quando il fuoco è uscito dal riquadro (ad esempio dopo un clic che lo ridisegna). */
  const kd = ev => {
    if (!pop.isConnected) {
      document.removeEventListener('keydown', kd, true);
      return;
    }
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      chiudiPop();
      document.removeEventListener('keydown', kd, true);
      if (anchor.isConnected) anchor.focus();
    } else if (ev.key === 'Enter' && ev.target.id === 'stp-lib') {
      ev.preventDefault();
      $('[data-lib]', pop).click();
    }
  };
  document.addEventListener('keydown', kd, true);
  pop.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.rip) {
      c = '';
      s = '';
      cb('', '', true);
      chiudiPop();
      return;
    }
    if (b.dataset.lib) {
      const v = $('#stp-lib', pop).value.trim();
      if (!evSimValido(v)) {
        toast('Il simbolo deve avere uno o due caratteri, senza spazi.');
        return;
      }
      s = v;
      cb(c, s);
      ridisegnaF();
      return;
    }
    if (b.dataset.c != null) {
      c = b.dataset.c;
      cb(c, s);
      ridisegnaF();
      return;
    }
    if (b.dataset.s != null) {
      s = b.dataset.s;
      cb(c, s);
      ridisegnaF();
    }
  });
  const f = $('.on', pop) || $('button', pop);
  if (f) f.focus();
  return pop;
}

/* ---- Impostazioni: colori e simboli per tipo ---- */
function stileTipoModId(t) {
  return (
    { sabato: 'm-eu-prep', martedi: 'm-par-case', compleanno: 'm-comp', compfiglio: 'm-compf' }[
      t
    ] || ''
  );
}
function stileTipoVal(t) {
  const m = modello(stileTipoModId(t));
  return m ? { c: m.g, s: m.s } : tipoStile(t);
}
function stileAggImp() {
  const w = $('#i-stili');
  if (!w) return;
  const cs = (S.impost && S.impost.calStile) || {};
  w.innerHTML = evTipiL()
    .map(([t, n]) => {
      const v = cs[t] || {},
        pred = !v.c && !v.s;
      return `<div class="strow"><span>${esc(n)}</span><button type="button" class="btn sm stb" data-st="${t}" aria-haspopup="dialog" aria-label="${esc(n)}: colore e simbolo">${stileBott(stileTipoVal(t), pred)}</button></div>`;
    })
    .join('');
}
function stileTipoCambia(t, c, s, rip) {
  if (!S.impost.calStile || typeof S.impost.calStile !== 'object') S.impost.calStile = {};
  const d = evStile0()[t];
  const nc = rip || !c || c === d.c ? null : c,
    ns = rip || !s || s === d.s ? null : s;
  S.impost.calStile[t] = { c: nc, s: ns };
  /* v0.84: per gli incontri con i gruppi e i compleanni il colore del tipo è quello del modello predefinito */
  const mid = stileTipoModId(t),
    m = mid ? modello(mid) : null;
  if (m) {
    const p0 = modelliPred().find(x => x.id === mid);
    m.g = rip || !c ? p0.g : String(c);
    m.s = rip ? p0.s : s === 'nessuno' ? '' : s || m.s;
    m.hex = rip ? p0.hex : evColHex(m.g);
    m.t = new Date().toISOString();
  }
  salvaImp();
  stileAggImp();
  try {
    rendiCal();
  } catch (e) {}
  try {
    if (serAttiva() && S.serie && S.serie.fase === 'prog') serieRendi();
  } catch (e) {}
}
{
  const w = $('#i-stili');
  if (w)
    w.addEventListener('click', ev => {
      const b = ev.target.closest('[data-st]');
      if (!b) return;
      const t = b.dataset.st,
        v = stileTipoVal(t);
      apriStilePick(b, { c: v.c, s: v.s }, { ripristina: true }, (c, s, rip) =>
        stileTipoCambia(t, c, s, rip)
      );
    });
}

/* ---- «Applica agli eventi già pubblicati…»: colore e titolo degli eventi di Tesseract dall'inizio dell'anno ---- */
function stileDifferenze(l) {
  return l
    .filter(e => e.app)
    .map(e => {
      const st = evStileCalc(e);
      return st.c !== (e.colorId || '') || st.s !== (e.sim || '') ? { e, st } : null;
    })
    .filter(Boolean);
}
async function stileApplica() {
  const btn = $('#i-stapp');
  const a = new Date(new Date().getFullYear(), 0, 1),
    b = new Date();
  b.setFullYear(b.getFullYear() + 2);
  const gg = G.stato === 'google';
  let l;
  if (btn) btn.disabled = true;
  try {
    l = gg ? await calLista(a, b, true) : S.eventi.filter(e => e.app && new Date(e.inizio) >= a);
  } catch (e) {
    if (btn) btn.disabled = false;
    errore(e);
    return;
  }
  if (btn) btn.disabled = false;
  const d = stileDifferenze(l);
  if (!d.length) {
    toast('Gli eventi già pubblicati hanno già i colori e i simboli in vigore.');
    return;
  }
  const per = new Map();
  d.forEach(x => {
    const t = evTipoStile(x.e.tipo);
    per.set(t, (per.get(t) || 0) + 1);
  });
  const righe = evTipiL()
    .filter(([t]) => per.has(t))
    .map(([t, n]) => `<span style="display:block">${esc(n)}: <b>${per.get(t)}</b></span>`)
    .join('');
  const ok = await conferma(
    'Applicare colori e simboli?',
    `Dall'inizio del ${a.getFullYear()} cambiano ${d.length === 1 ? '1 evento' : d.length + ' eventi'} di Tesseract${gg ? ' in Google Calendar' : ''}: si riscrivono solo il colore e il simbolo all'inizio del titolo. Gli eventi con un colore o un simbolo scelto per il singolo evento conservano la scelta.<span style="display:block;margin-top:.6rem">${righe}</span>`,
    'Applica'
  );
  if (!ok) return;
  let n = 0,
    ko = 0,
    sess = null;
  for (let i = 0; i < d.length; i++) {
    const { e, st } = d[i];
    if (btn) btn.textContent = `Aggiornamento ${i + 1} di ${d.length}…`;
    if (!gg) {
      const x = S.eventi.find(v => v.id === e.id) || e;
      x.colorId = st.c;
      x.sim = st.s;
      n++;
      continue;
    }
    let fatto = false;
    for (let t = 0; t < 3 && !fatto; t++) {
      try {
        const j = await api(`${CAL}/${enc(e.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            summary: evTitoloG(e.titolo, st.s),
            colorId: st.c,
            extendedProperties: { private: { sim: st.s } }
          })
        });
        unisciEv([daG(j)]);
        fatto = true;
        n++;
      } catch (er) {
        if (er && er.sess) {
          sess = er;
          break;
        }
        if (er && er.status === 429 && t < 2) await attendi(1200 * (t + 1));
        else {
          ko++;
          break;
        }
      }
    }
    if (sess) break;
  }
  if (btn) btn.textContent = 'Applica agli eventi già pubblicati…';
  registra(
    'calendario',
    `Colori e simboli applicati a ${n} eventi già pubblicati` +
      (ko ? ` (${ko} non aggiornati)` : '')
  );
  if (n)
    portaleProgramma(); /* v0.78.1: ogni modifica al calendario fatta da Tesseract aggiorna il portale */
  try {
    rendiCal();
  } catch (e) {}
  if (sess) {
    errore(sess);
    return;
  }
  toast(
    ko
      ? `Aggiornati ${n} eventi; ${ko} non aggiornati.`
      : n === 1
        ? '1 evento aggiornato.'
        : `${n} eventi aggiornati.`
  );
}
{
  const b = $('#i-stapp');
  if (b) b.addEventListener('click', stileApplica);
}
stileAggImp();
Object.assign(window.__tesseract, {
  datiFile,
  salvaEvento,
  evStile0,
  evSimL,
  evColL,
  tipoStile,
  evStileCalc,
  normCalStile,
  evSimValido,
  stileDifferenze,
  stileTipoCambia,
  stileApplica,
  perG,
  daG
});
