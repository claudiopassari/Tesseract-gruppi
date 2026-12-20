/* ================= Elenco ================= */
const FLAGS = [
  ['casa', 'Casa'],
  ['auto', 'Auto'],
  ['escludi', 'Sempre escluso'],
  ['forza', 'Sempre incluso'],
  ['idoneo', 'Idoneo come referente'],
  ['dispS', 'Disponibile per «Eucaristia»'],
  ['dispM', 'Disponibile per «Parola»'],
  ['ciclo', 'Preparato nel ciclo']
];
const PF = ['escludi', 'forza', 'idoneo', 'dispS', 'dispM', 'ciclo'];
const ICB = {
  casa: 'home',
  auto: 'car',
  escludi: 'x',
  forza: 'star',
  idoneo: 'idon',
  dispS: 'dS',
  dispM: 'dM',
  ciclo: 'ck'
};
const COLT = {
  dispS: 'Disponibile per «Eucaristia»',
  dispM: 'Disponibile per «Parola»',
  idoneo: 'Idoneo come referente',
  ciclo: 'Preparato nel ciclo'
};
const AVANZ = false;
const COLS = [
  ['cognome', 'Cognome', '8.6rem', 'txt'],
  ['nome', 'Nome', '10rem', 'nm'],
  ['nome2', 'Altri nomi', '8.5rem', 'pp'],
  /* v0.93: nascoste per impostazione; vuote = valore automatico, mostrato in grigio */
  ['nb', 'Nome breve', '8.5rem', 'pp'],
  ['nc', 'Nome di coppia', '12rem', 'txt'],
  ['sesso', 'Sesso', '5.8rem', 'ses'],
  ['tel', 'Telefono', '9rem', 'tel'],
  ['email', 'Email', '11.5rem', 'pp'],
  ['nasc', 'Nascita', '8.6rem', 'nasc'],
  ['eta', 'Età', '4.4rem', 'eta'],
  ['indirizzo', 'Indirizzo', '14.5rem', 'txt'],
  ['tipo', 'Tipo', '5.5rem', 'ro'],
  ['ruoli', 'Ruoli', '10rem', 'ruoli'],
  ['carismaNota', 'Nota carisma', '8.5rem', 'ro'],
  ['livello', 'Frequenza', '8.8rem', 'freq'],
  ['casa', 'Casa', '3.5rem', 'bool'],
  ['auto', 'Auto', '3.5rem', 'bool'],
  ['escludi', 'Sempre escluso', '5rem', 'bool'],
  ['forza', 'Sempre incluso', '5rem', 'bool'],
  ['idoneo', 'Idoneo', '4rem', 'bool'],
  ['dispS', 'Euca.', '3.4rem', 'bool'],
  ['dispM', 'Paro.', '3.4rem', 'bool'],
  /* v0.96: data dell'ultima Eucaristia e dell'ultima Parola preparate (dagli eventi pubblicati) */
  ['ultima', 'Ultima prep.', '5.4rem', 'ro'],
  /* v0.98: prossima Eucaristia e prossima Parola già programmate (eventi pubblicati futuri) */
  ['prossima', 'Prossima prep.', '4.6rem', 'ro'],
  ['ciclo', 'Ciclo', '3.4rem', 'bool'],
  ['figli', 'Figli', '11.5rem', 'txt'],
  ['nfigli', 'N. figli', '3.8rem', 'ro'],
  ['prec', 'Prec.', '4.6rem', 'num'],
  ['cont', 'Cont.', '4.2rem', 'ro']
];
const COLM = Object.fromEntries(COLS.map(c => [c[0], c]));
/* v0.88.2: colonne strette (sì/no e numeri brevi): l'icona del filtro sta sopra l'intestazione e compare al
   passaggio o quando il filtro è attivo, così la colonna non si allarga per farle posto. */
const colStretta = k =>
  COLM[k][3] === 'bool' ||
  k === 'nfigli' ||
  k === 'prec' ||
  k === 'cont' ||
  (COLB[k] && modoBase());
/* v0.69.3: intestazioni brevi dove il nome intero non sta nella colonna (il significato resta nella descrizione). */
const COLH = {
  escludi: 'Escluso',
  forza: 'Incluso',
  idoneo: 'Idoneo',
  ultima: 'Ultima',
  prossima: 'Prossima'
};
/* v0.69.3: ruoli nella cella: un gruppo indivisibile per persona (simbolo e targhette); nella coppia con tre o più ruoli
   un coniuge per riga, così le targhette non si spezzano a metà. */
function ruoliCella(ps) {
  const n = ps.reduce((s, p) => s + RUOLI.filter(([k]) => p.ruoli[k]).length, 0),
    due = ps.length > 1 && n >= 3;
  return {
    c: due ? ' r2' : '',
    h: ps
      .map(p => `<span class="rgp">${symS(p) + badgeR(p)}</span>`)
      .join(due ? '' : '<span class="sepr"></span>')
  };
}
/* v0.53: significato delle colonne, mostrato al passaggio sull'intestazione. */
const COLD = {
  cognome: 'Cognome; per le coppie quello del marito',
  nome: 'Nome, o i due nomi della coppia',
  nome2:
    'Altri nomi di battesimo: si vedono solo qui, mai nei bigliettini, nel calendario o nel portale',
  email: 'Indirizzo email',
  nb: 'Nome breve nei testi del calendario, nel portale e nei bigliettini: automatico (in grigio) oppure scritto a mano; svuotato torna automatico',
  nc: 'Nome di coppia nei testi del calendario, nel portale e nei bigliettini: automatico (in grigio) oppure scritto a mano; svuotato torna automatico',
  sesso: 'Sesso: nella coppia è automatico, per i singoli va indicato',
  tel: 'Numero di telefono',
  nasc: 'Data di nascita',
  eta: 'Età calcolata dalla data di nascita',
  indirizzo: 'Indirizzo di casa: serve per la mappa',
  tipo: 'Coppia o singolo',
  ruoli: 'Ruoli nella comunità',
  carismaNota: 'Nota sul carisma (monastero, missione…)',
  livello:
    "Frequenza agli incontri: chi non è attivo non viene sorteggiato; non dà precedenza nell'estrazione, serve alla frequenza media dei gruppi e a «Ribilancia»",
  casa: 'Mette a disposizione la casa per preparare',
  auto: "Ha l'auto",
  escludi: 'Sempre escluso: mai sorteggiato',
  forza: 'Sempre incluso: entra in ogni sorteggio',
  idoneo: 'Idoneo a fare da referente di un gruppo',
  ultima:
    "Ultima preparazione: data dell'ultima Eucaristia (E) e dell'ultima Parola (P) negli eventi pubblicati",
  prossima:
    'Prossima preparazione: data della prossima Eucaristia (E) e della prossima Parola (P) già pubblicate nel calendario',
  ciclo: 'Ha già preparato nel ciclo corrente',
  figli: 'Figli con la data di nascita',
  nfigli: 'Numero dei figli',
  prec: 'Preparazioni precedenti',
  cont: 'Contatore delle preparazioni'
};
const colTip = k =>
  (k === 'dispS' || k === 'dispM' ? COLT[k] : COLD[k] || COLM[k][1]) +
  '. Clic per ordinare; trascina per spostare la colonna.';
/* v0.96: ordine definitivo dell'«Estesa» (deciso dall'utente): nome, poi le colonne della preparazione, poi i dati
   del fratello. Nascoste: altri nomi, nome breve e di coppia, sempre incluso ed escluso (si cambiano nella scheda),
   preparazioni precedenti e contatore. */
const ORD_EST = [
    'tipo',
    'nome',
    'cognome',
    'nome2',
    'nb',
    'nc',
    'ruoli',
    'livello',
    'idoneo',
    'casa',
    'auto',
    'ciclo',
    'dispS',
    'dispM',
    'ultima',
    'prossima',
    'forza',
    'escludi',
    'sesso',
    'nasc',
    'eta',
    'indirizzo',
    'tel',
    'email',
    'nfigli',
    'figli',
    'carismaNota',
    'prec',
    'cont'
  ],
  EST_NASC = ['nome2', 'nb', 'nc', 'forza', 'escludi', 'prec', 'cont'],
  PR_EST = ORD_EST.filter(k => !EST_NASC.includes(k)),
  /* v0.96: «Base» compressa per i sorteggi: tutto in una schermata da 20-21 pollici; tipo, indirizzo, telefono e
     nota del carisma come icone (il testo al passaggio del mouse). */
  PR_BASE = [
    'tipo',
    'nome',
    'cognome',
    'ruoli',
    'livello',
    'idoneo',
    'casa',
    'auto',
    'ciclo',
    'dispS',
    'dispM',
    'ultima',
    'prossima',
    'eta',
    'indirizzo',
    'tel',
    'carismaNota',
    'nfigli'
  ];
/* v0.65.2: «Compatta» (una riga di tabella = una famiglia su due righe di testo). Le colonne servono solo a riconoscere la scelta. */
const PR_COMP = [
  'cognome',
  'nome',
  'eta',
  'livello',
  'ruoli',
  'casa',
  'auto',
  'escludi',
  'forza',
  'idoneo',
  'dispS',
  'dispM',
  'ciclo'
];
const COLV0 = PR_EST.slice();
const vista = Object.assign(
  {
    ord: ORD_EST.concat(COLS.map(c => c[0]).filter(k => !ORD_EST.includes(k))),
    vis: COLV0.slice(),
    sort: { k: 'cognome', d: 1 }
  },
  LS.g('colonne5', {})
);
vista.ord = vista.ord.filter(k => COLM[k]);
COLS.forEach(c => {
  if (!vista.ord.includes(c[0])) vista.ord.push(c[0]);
});
if (!vista.w || typeof vista.w !== 'object') vista.w = {};
vista.vis = vista.vis.filter(k => COLM[k]);
if (!vista.vis.length) vista.vis = COLV0.slice();
if (!vista.sort || !COLM[vista.sort.k]) vista.sort = { k: 'cognome', d: 1 };
const salvaVista = () => LS.s('colonne5', vista);
/* v0.96: nella «Base» le colonne a icona hanno una larghezza fissa e stretta */
const COLB = { tipo: 2.4, indirizzo: 2.4, tel: 2.4, carismaNota: 2.6 };
const modoBase = () => presetCorr() === 'base' && !modoCard();
const larg = k =>
  COLB[k] && modoBase() ? COLB[k] + 'rem' : vista.w[k] ? vista.w[k] + 'rem' : COLM[k][2];
const _eqS = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const presetCorr = () =>
  _eqS(vista.vis, PR_BASE)
    ? 'base'
    : _eqS(vista.vis, PR_COMP)
      ? 'comp'
      : _eqS(vista.vis, PR_EST)
        ? 'estesa'
        : 'pers';
const ordPreset = l => {
  const o = l === PR_EST ? ORD_EST : l;
  return o.concat(COLS.map(c => c[0]).filter(k => !o.includes(k)));
};
const applicaPreset = n => {
  const l = n === 'base' ? PR_BASE : n === 'comp' ? PR_COMP : PR_EST,
    pr = presetCorr();
  vista.vis = l.slice();
  vista.ord = ordPreset(l);
  salvaVista();
  /* v0.96: la «Base» chiude la scheda per dare spazio alle colonne; uscendo torna com'era (sopra i 1000 px: sotto
     la scheda è già un pannello sovrapposto) */
  if (innerWidth > 1000 && n !== pr) {
    const co = $('#split-fr').classList.contains('coll');
    if (n === 'base') {
      LS.s('pannelloPrimaBase', co);
      if (!co) comprimi(true);
    } else if (pr === 'base') {
      const v = LS.g('pannelloPrimaBase', null);
      if (v !== null && v !== co) comprimi(v);
    }
  }
  rendiFratelli();
};
/* v0.84.3: una volta sola, le viste salvate su questo dispositivo (tranne «Base» e «Compatta») passano alla nuova
   «Estesa»; larghezze e ordinamento restano. */
if (LS.g('colonne5', null) !== null && !LS.g('estesa0843', false)) {
  const pc = presetCorr();
  if (pc !== 'base' && pc !== 'comp') {
    vista.vis = PR_EST.slice();
    vista.ord = ordPreset(PR_EST);
    salvaVista();
  }
}
LS.s('estesa0843', true);
/* v0.88.2: una volta sola, chi ha la vista «Estesa» salvata prende il nuovo ordine (nome, cognome, sesso). */
if (
  LS.g('colonne5', null) !== null &&
  !LS.g('estesa0882', false) &&
  (presetCorr() === 'estesa' || _eqS(vista.vis, PR_EST.concat('nome2')))
) {
  vista.vis = PR_EST.slice();
  vista.ord = ordPreset(PR_EST);
  salvaVista();
}
LS.s('estesa0882', true);
/* v0.92.1: una volta sola, la vista «Base» salvata prende il nuovo ordine (prima il nome, poi il cognome). */
if (LS.g('colonne5', null) !== null && !LS.g('base0921', false) && presetCorr() === 'base') {
  vista.ord = ordPreset(PR_BASE);
  salvaVista();
}
LS.s('base0921', true);
/* v0.96: una volta sola, «Estesa» e «Base» salvate prendono il nuovo ordine e le nuove colonne; le viste
   personalizzate restano come sono. */
if (LS.g('colonne5', null) !== null && !LS.g('colonne096', false)) {
  const vE = [
      'tipo',
      'nome',
      'cognome',
      'sesso',
      'nasc',
      'eta',
      'livello',
      'ruoli',
      'tel',
      'email',
      'indirizzo',
      'casa',
      'auto',
      'forza',
      'escludi',
      'idoneo',
      'dispS',
      'dispM',
      'nfigli',
      'ciclo',
      'figli',
      'carismaNota'
    ],
    vB = ['nome', 'cognome', 'livello', 'ruoli', 'casa', 'auto', 'forza', 'escludi'];
  const nl =
    _eqS(vista.vis, vE) || _eqS(vista.vis, vE.concat('nome2'))
      ? PR_EST
      : _eqS(vista.vis, vB)
        ? PR_BASE
        : null;
  if (nl) {
    vista.vis = nl.slice();
    vista.ord = ordPreset(nl);
    salvaVista();
  }
}
LS.s('colonne096', true);
/* v0.98: una volta sola, «Estesa» e «Base» salvate prendono la colonna «Prossima prep.» dopo «Ultima prep.». */
if (LS.g('colonne5', null) !== null && !LS.g('colonne098', false)) {
  const senza = l => l.filter(k => k !== 'prossima');
  if (_eqS(vista.vis, senza(PR_EST)) || _eqS(vista.vis, senza(PR_BASE))) {
    vista.vis.push('prossima');
    const i = vista.ord.indexOf('ultima');
    vista.ord = vista.ord.filter(k => k !== 'prossima');
    vista.ord.splice(i < 0 ? vista.ord.length : i + 1, 0, 'prossima');
    salvaVista();
  }
}
LS.s('colonne098', true);
const modoCard = () => innerWidth <= 760 && presetCorr() === 'base';
const modoComp = () => presetCorr() === 'comp';
if (LS.g('colonne5', null) === null && innerWidth <= 760) {
  vista.vis = PR_COMP.slice();
  vista.ord = ordPreset(PR_COMP);
}
const colVis = () =>
  vista.ord.filter(k => vista.vis.includes(k) && (AVANZ || (k !== 'cont' && k !== 'prec')));
const rangoRuolo = ps =>
  Math.min(
    99,
    ...ps.map(p => {
      const i = RUOLI.findIndex(r => p.ruoli[r[0]]);
      return i < 0 ? 99 : i;
    })
  );
const numerica = k => COLM[k][3] === 'num' || k === 'cont' || k === 'nfigli' || k === 'eta';
const filt = {
  q: '',
  ruoli: new Set(),
  rmode: 'O',
  tipo: 'tutti',
  fmin: 1,
  fmax: 4,
  fl: new Set(),
  col: {},
  keep: new Set()
};
const partner = p =>
  p.coppiaId == null
    ? null
    : S.persone.find(q => q.coppiaId === p.coppiaId && q.id !== p.id) || null;
const unitLabelF = f => unitLabel(f.ps.map(p => p.id));
function valCol(f, k) {
  const ps = f.ps;
  switch (k) {
    case 'cognome':
      return ps[0].cognome;
    case 'nome':
      return ps.map(p => p.nome).join(' e ');
    case 'sesso':
      return ps.map(p => p.sesso).join('');
    case 'tel':
      return ps.map(p => p.tel).join(' ');
    case 'nb':
      return ps.map(sigla).join(' ');
    case 'nc': {
      const fp = upers((f.fam || f).ps.map(p => p.id));
      return coppiaDi(fp) ? nomeCoppia(fp) : '';
    }
    case 'nome2':
    case 'email':
      return ps
        .map(p => p[k] || '')
        .filter(Boolean)
        .join(' ');
    case 'nasc':
      return ps.map(p => p.nasc).join(' ');
    case 'indirizzo':
      return ps[0].indirizzo;
    case 'tipo':
      return (f.fam || f).ps.length > 1 ? 'Coppia' : 'Singolo';
    case 'ruoli':
      return RUOLI.filter(r => ps.some(p => p.ruoli[r[0]]))
        .map(r => r[2])
        .join(' ');
    case 'carismaNota':
      return ps
        .map(p => (p.ruoli.carisma ? p.carismaNota : ''))
        .join(' ')
        .trim();
    case 'livello':
      return Math.max(...ps.map(p => p.livello));
    case 'eta':
      return Math.max(
        -1,
        ...ps.map(p => {
          const e = etaP(p);
          return e == null ? -1 : e;
        })
      );
    case 'casa':
    case 'auto':
    case 'escludi':
    case 'forza':
    case 'idoneo':
    case 'ciclo':
      return ps.some(p => p[k]);
    case 'dispS':
    case 'dispM':
      return ps.every(p => p[k]);
    case 'figli':
      return ps[0].figli;
    case 'nfigli':
      return nFigli(ps[0].figli);
    case 'ultima': {
      const u = ultimePrep(),
        d = ps.flatMap(p => [(u.get(p.id) || {}).s || '', (u.get(p.id) || {}).m || '']).sort();
      return d[d.length - 1] || '';
    }
    case 'prossima': {
      const u = ultimePrep(),
        d = ps
          .flatMap(p => [(u.get(p.id) || {}).S || '', (u.get(p.id) || {}).M || ''])
          .filter(Boolean)
          .sort();
      return d[0] || '';
    }
    case 'prec':
      return Math.max(...ps.map(p => p.prec));
    case 'cont':
      return Math.max(...ps.map(p => cont(p)));
  }
  return '';
}
function passaCol(f, k, c) {
  const t = COLM[k][3],
    v = valCol(f, k);
  if (t === 'bool') return c.b === 1 ? !!v : c.b === 0 ? !v : true;
  if (numerica(k)) {
    const n = +v || 0;
    return (c.min == null || n >= c.min) && (c.max == null || n <= c.max);
  }
  if (t === 'ses' || t === 'stt') return !c.v || String(v).includes(c.v);
  return !c.t || norm(v).includes(norm(c.t));
}
function listaF() {
  const q = norm(filt.q);
  {
    const sig = JSON.stringify([
      filt.q,
      filt.tipo,
      filt.fmin,
      filt.fmax,
      [...filt.fl],
      [...filt.ruoli],
      filt.rmode,
      filt.col,
      vistaEl
    ]);
    if (sig !== filt._sig) {
      filt._sig = sig;
      filt.keep.clear();
      TB.nuovi.clear();
    }
  }
  const base =
    vistaEl === 'per'
      ? famiglie().flatMap(f => f.ps.map(p => ({ key: f.key, ps: [p], fam: f })))
      : famiglie();
  const inc = filt.fl.has('incompl')
    ? new Set(completezza(S.persone, complOpz()).schede.map(x => x.key))
    : null;
  const l = base.filter(f => {
    const ps = f.ps;
    if (TB.nuovi.size && ps.some(p => TB.nuovi.has(p.id))) return true;
    if (
      q &&
      !norm(
        ps.map(p => `${p.nome} ${p.nome2 || ''} ${p.cognome} ${p.indirizzo} ${p.figli}`).join(' ')
      ).includes(q)
    )
      return false;
    if (filt.ruoli.size) {
      const ks = [...filt.ruoli],
        h = k => ps.some(p => p.ruoli[k]);
      if (!(filt.rmode === 'E' ? ks.every(h) : ks.some(h))) return false;
    }
    const lv = Math.max(...ps.map(p => p.livello));
    if ((lv < filt.fmin || lv > filt.fmax) && !ps.some(p => filt.keep.has(p.id))) return false;
    const nfam = (f.fam || f).ps.length;
    if (filt.tipo === 'coppie' && nfam < 2) return false;
    if (filt.tipo === 'singoli' && nfam > 1) return false;
    for (const k of filt.fl) {
      if (k === 'inatt') continue;
      if (k === 'incompl') {
        if (!inc.has(f.key)) return false;
        continue;
      }
      if (!ps.some(p => p[k])) return false;
    }
    for (const [k, c] of Object.entries(filt.col)) if (!passaCol(f, k, c)) return false;
    return true;
  });
  const { k, d } = vista.sort;
  l.sort((a, b) => {
    const x = k === 'ruoli' ? rangoRuolo(a.ps) : valCol(a, k),
      y = k === 'ruoli' ? rangoRuolo(b.ps) : valCol(b, k);
    let r =
      typeof x === 'number' || typeof x === 'boolean'
        ? +x - +y
        : String(x).localeCompare(String(y), 'it');
    if (!r)
      r =
        a.ps[0].cognome.localeCompare(b.ps[0].cognome, 'it') ||
        String(a.key).localeCompare(String(b.key)) ||
        (a.ps[0].sesso === b.ps[0].sesso ? 0 : a.ps[0].sesso === 'M' ? -1 : 1) ||
        a.ps[0].nome.localeCompare(b.ps[0].nome, 'it');
    return r * d;
  });
  return l;
}
function filtroAttivo(k) {
  if (k === 'ruoli') return filt.ruoli.size > 0;
  if (k === 'livello') return filt.fmin !== 1 || filt.fmax !== 4;
  return !!filt.col[k];
}
const nFiltri = () =>
  (filt.q ? 1 : 0) +
  (filt.ruoli.size ? 1 : 0) +
  (filt.tipo !== 'tutti' ? 1 : 0) +
  (filt.fmin !== 1 || filt.fmax !== 4 ? 1 : 0) +
  filt.fl.size +
  Object.keys(filt.col).length;
let vistaEl = LS.g('vistaElenco', 'fam');
if (vistaEl !== 'per' && vistaEl !== 'fig') vistaEl = 'fam';
let conFigli =
  LS.g('conFigli', false) ===
  true; /* v0.64: nella vista dei fratelli, i figli sotto i genitori (solo lettura) */
let modTab = LS.g('modTab', null);
if (modTab === null) modTab = innerWidth > 1000;
/* v0.60: stato della tabella a celle (funzioni in 33-tabella.js). cur: cella attiva {r: riga, k: colonna, s: sottocella}; ed: modifica in corso. */
const TB = {
  cur: null,
  ed: null,
  sel: new Set(),
  anc: null,
  rs: false,
  nuova: null,
  nuovi: new Set()
};
/* v0.61: larghezza della colonna «#» (rem) */
const RNW = 2.6;
const SUBK = ['nome', 'sesso', 'tel', 'nasc', 'nome2', 'email', 'nb'],
  TB_TIPO = {
    pp: 'testo',
    txt: 'testo',
    nm: 'testo',
    tel: 'testo',
    nasc: 'testo',
    num: 'testo',
    bool: 'si',
    ses: 'lista',
    freq: 'lista',
    ruoli: 'ruoli'
  };
const symS = p =>
  !p.sesso
    ? `<b class="ri sx" role="img" aria-label="Sesso non indicato" title="Sesso non indicato">?</b>`
    : `<b class="ri sx ${p.sesso === 'F' ? 'f' : 'm'}" role="img" aria-label="${p.sesso === 'F' ? 'Donna' : 'Uomo'}">${p.sesso === 'F' ? '♀' : '♂'}︎</b>`;
const livNome = n => (LIV.find(l => l[0] === n) || [0, ''])[1];
function etaP(p) {
  const d = nascParse(p.nasc);
  if (!d || !d.a) return null;
  const n = new Date();
  let e = n.getFullYear() - d.a;
  if (n.getMonth() + 1 < d.m || (n.getMonth() + 1 === d.m && n.getDate() < d.g)) e--;
  return e >= 0 && e < 130 ? e : null;
}
const fqHtml = (v, t) =>
  v >= 1
    ? `<span class="fq" role="img" title="Frequenza: ${t}" aria-label="Frequenza: ${t}">${[1, 2, 3, 4].map(n => `<i${n <= v ? ' class="on"' : ''}></i>`).join('')}</span>`
    : `<span class="fq lvx${v === 0 ? '' : ' lvd'}" role="img" title="${t}" aria-label="${t}">${v === 0 ? '†' : '<i></i>'}</span>`;
function setLiv(ps, v) {
  const vivi = ps.filter(p => p.livello >= 1);
  (vivi.length && ps.length > 1 ? vivi : ps).forEach(p => {
    p.livello = v;
  });
}
/* v0.60: sottocella di una coppia (una per coniuge), attraversata dalle frecce come una cella distinta. */
const scH = (i, h, b) => `<span class="sc${b ? ' b' : ''}" data-s="${i}">${h || '&nbsp;'}</span>`;
function celleSola(f, k) {
  const ps = f.ps,
    a = ps[0],
    t = COLM[k][3],
    v = valCol(f, k);
  if (k === 'nb' || k === 'nc') return cellaNomeBreve(f, k, false);
  if (k === 'ultima') return cellaUltima(f);
  if (k === 'prossima') return cellaUltima(f, true);
  if (COLB[k] && modoBase()) return cellaIcona(f, k);
  switch (t) {
    case 'txt':
      return `<span class="rd">${esc(a[k])}</span>`;
    case 'nm':
      return `<span class="rd">${ps.length > 1 ? ps.map((p, i) => scH(i, esc(p.nome))).join(' <span class="mut">e</span> ') : esc(a.nome)}${segnoIE(f)}</span>`;
    case 'nasc':
      return `<span class="rd">${ps.length > 1 ? ps.map((p, i) => scH(i, esc(p.nasc), 1)).join('') : esc(a.nasc)}</span>`;
    case 'tel':
      return `<span class="rd">${ps.length > 1 ? ps.map((p, i) => scH(i, esc(p.tel), 1)).join('') : esc(a.tel)}</span>`;
    case 'pp':
      return `<span class="rd">${ps.length > 1 ? ps.map((p, i) => scH(i, esc(p[k] || ''), 1)).join('') : esc(a[k] || '')}</span>`;
    case 'eta': {
      const es = ps.map(etaP);
      return `<span class="rd">${es.some(e => e != null) ? es.map(e => (e == null ? '—' : e)).join(' · ') : '<span class="mut">—</span>'}</span>`;
    }
    case 'ses':
      return `<span class="rd">${ps.length > 1 ? ps.map((p, i) => scH(i, p.sesso || '—')).join(' · ') : a.sesso || '—'}</span>`;
    case 'freq': {
      const tl = (LIV.find(l => l[0] === v) || [0, ''])[1];
      return `<span class="rd fqr">${fqHtml(v, tl)}${tl}</span>`;
    }
    case 'bool':
      return `<span class="tgl ${k}${v ? ' on' : ''}" title="${COLT[k] || COLM[k][1]}: ${v ? 'sì' : 'no'}">${ic(ICB[k])}</span>`;
    case 'num':
      return `<span class="rd">${v}</span>`;
    case 'ruoli': {
      const any = ps.some(p => RUOLI.some(r => p.ruoli[r[0]]));
      const rh = ruoliCella(ps);
      return `<span class="rcb${rh.c}">${any || vistaEl === 'per' ? rh.h : '<span class="mut">—</span>'}</span>`;
    }
    default:
      return `<span class="${k === 'tipo' || k === 'carismaNota' ? 'mut' : ''}" data-v="${k}">${esc(v)}</span>`;
  }
}
/* v0.96: «Sempre incluso» ed «Sempre escluso» sono nascoste: un segno accanto al nome dice quando sono attive. */
function segnoIE(f) {
  const ps = f.ps,
    ex = ps.some(p => p.escludi),
    fz = ps.some(p => p.forza);
  return (
    (ex
      ? ' <span class="ie ex" data-tip="Sempre escluso: mai sorteggiato (si cambia nella scheda)">escluso</span>'
      : '') +
    (fz
      ? ' <span class="ie fz" data-tip="Sempre incluso: entra in ogni sorteggio (si cambia nella scheda)">incluso</span>'
      : '')
  );
}
/* v0.96: ultima Eucaristia (sabato) e ultima Parola (martedì) già avvenute, dagli eventi pubblicati; per fratello.
   v0.98: anche la prossima già programmata (S, M: la più vicina da oggi in poi). */
var ULTC = null;
function ultimePrep() {
  const l = pubblicazioni(),
    g = ymd(new Date());
  if (ULTC && ULTC.l === l && ULTC.g === g) return ULTC.m;
  const m = new Map();
  l.forEach(e => {
    const d = String(e.inizio || '').slice(0, 10),
      c = e.tipo === 'sabato' ? 's' : e.tipo === 'martedi' ? 'm' : '';
    if (!c || !d) return;
    (e.membri || []).forEach(id => {
      const o = m.get(id) || {};
      if (d > g) {
        const C = c.toUpperCase();
        if (!o[C] || o[C] > d) o[C] = d;
      } else if (!o[c] || o[c] < d) o[c] = d;
      m.set(id, o);
    });
  });
  ULTC = { l, g, m };
  return m;
}
const dataUlt = d => {
  const [y, mm, dd] = d.split('-');
  return d < ymd(new Date(Date.now() - 365 * 864e5)) ? `${dd}/${mm}/${y.slice(2)}` : `${dd}/${mm}`;
};
function cellaUltima(f, pross) {
  const u = ultimePrep(),
    rec = c => {
      const d = f.ps
        .map(p => (u.get(p.id) || {})[c] || '')
        .filter(Boolean)
        .sort();
      return (pross ? d[0] : d.pop()) || '';
    },
    s = rec(pross ? 'S' : 's'),
    m = rec(pross ? 'M' : 'm');
  if (!s && !m) return '<span class="rd"><span class="mut">—</span></span>';
  const it = d => d.split('-').reverse().join('/'),
    pa = pross ? 'Prossima' : 'Ultima',
    tip = `${pa} Eucaristia: ${s ? it(s) : 'nessuna'} · ${pa.toLowerCase()} Parola: ${m ? it(m) : 'nessuna'}`;
  return `<span class="rd ult" data-tip="${tip}"><span><i>E</i> ${s ? dataUlt(s) : '—'}</span> <span><i>P</i> ${m ? dataUlt(m) : '—'}</span></span>`;
}
/* v0.96: celle a icona della «Base»: il testo compare al passaggio; l'indirizzo apre Google Maps, il telefono chiama. */
function cellaIcona(f, k) {
  const ps = f.ps,
    a = ps[0];
  if (k === 'tipo') {
    const cp = (f.fam || f).ps.length > 1;
    return `<span class="ico mut" data-tip="${cp ? 'Coppia' : 'Singolo'}" aria-label="${cp ? 'Coppia' : 'Singolo'}">${ic(cp ? 'users' : 'user')}</span>`;
  }
  if (k === 'indirizzo') {
    const ind = (a.indirizzo || '').trim();
    if (!ind) return '';
    return `<a class="ico lk" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ind)}" target="_blank" rel="noopener noreferrer" data-tip="${esc(ind)}. Clic: apri su Google Maps" aria-label="Indirizzo: ${esc(ind)}">${ic('map')}</a>`;
  }
  if (k === 'tel') {
    const ts = ps.filter(p => (p.tel || '').trim());
    if (!ts.length) return '';
    const num = t => t.replace(/[^\d+]/g, ''),
      tip = ts.map(p => (ps.length > 1 ? p.nome + ': ' : '') + p.tel.trim()).join(' · ');
    return `<a class="ico lk" href="tel:${esc(num(ts[0].tel))}" data-tip="${esc(tip)}. Clic: chiama${ts.length > 1 ? ' ' + esc(ts[0].nome) : ''}" aria-label="Telefono: ${esc(tip)}">${ic('tel')}</a>`;
  }
  const n = valCol(f, 'carismaNota');
  return n
    ? `<span class="ico" data-tip="${esc(n)}" aria-label="Nota carisma: ${esc(n)}">${ic('nota')}</span>`
    : '';
}
/* v0.93: «Nome breve» (uno per coniuge) e «Nome di coppia» (uno per famiglia): il valore scritto a mano, altrimenti quello
   automatico in grigio; per i singoli il nome di coppia non c'è. */
function cellaNomeBreve(f, k, ed) {
  const ps = f.ps;
  if (k === 'nb') {
    const v = p => (p.nb ? esc(p.nb) : `<span class="mut nbau">${esc(sigla(p))}</span>`);
    if (ed)
      return `<div class="mm col">${ps.map(p => `<input type="text" data-k="nb" data-pid="${p.id}" value="${esc(p.nb || '')}" placeholder="${esc(sigleMappa().get(p.id) || nomeC(p))}">`).join('')}</div>`;
    return `<span class="rd">${ps.length > 1 ? ps.map((p, i) => scH(i, v(p), 1)).join('') : v(ps[0])}</span>`;
  }
  const fp = upers((f.fam || f).ps.map(p => p.id));
  if (!coppiaDi(fp)) return '<span class="rd"><span class="mut">—</span></span>';
  const m = ncMano(fp),
    au = (coppieMappa().get(fp[0].coppiaId) || {}).l || fp.map(sigla).join(' e ');
  if (ed) return `<input type="text" data-k="nc" value="${esc(m)}" placeholder="${esc(au)}">`;
  return `<span class="rd">${m ? esc(m) : `<span class="mut nbau">${esc(au)}</span>`}</span>`;
}
function cella(f, k) {
  if (!modTab) return celleSola(f, k);
  if (k === 'nb' || k === 'nc') return cellaNomeBreve(f, k, true);
  const ps = f.ps,
    a = ps[0],
    t = COLM[k][3],
    v = valCol(f, k);
  switch (t) {
    case 'txt':
      if (k === 'figli')
        return `<span class="dtf"><input type="text" data-k="figli" value="${esc(a[k])}" placeholder="Anna (12/03/2015), Luca"><button type="button" class="dtb" data-dtb="figli" aria-label="Calendario: data di nascita di un figlio" title="Inserisci la data del figlio">${ic('cal')}</button></span>`;
      return `<input type="text" data-k="${k}"${k === 'cognome' && vistaEl === 'per' ? ` data-pid="${a.id}"` : ''} value="${esc(a[k])}"${k === 'indirizzo' ? ' placeholder="Via, numero, CAP Milano"' : ''}>`;
    case 'nm':
      return `<div class="mm">${ps.map((p, i) => `${i ? '<span class="mut">e</span>' : ''}<input type="text" data-k="nome" data-pid="${p.id}" value="${esc(p.nome)}" placeholder="Nome">`).join('')}</div>`;
    case 'nasc':
      return `<div class="mm col">${ps.map(p => dtHtml(`data-k="nasc" data-pid="${p.id}"`, p.nasc, 'GG/MM/AAAA', { lab: 'Calendario: data di nascita di ' + (p.nome || 'questo fratello') })).join('')}</div>`;
    case 'tel':
      return `<div class="mm col">${ps.map(p => `<input type="text" data-k="tel" data-pid="${p.id}" value="${esc(p.tel)}">`).join('')}</div>`;
    case 'pp':
      return `<div class="mm col">${ps.map(p => `<input type="text" data-k="${k}" data-pid="${p.id}" value="${esc(p[k] || '')}">`).join('')}</div>`;
    case 'eta': {
      const es = ps.map(etaP);
      return `<span class="rd">${es.some(e => e != null) ? es.map(e => (e == null ? '—' : e)).join(' · ') : '<span class="mut">—</span>'}</span>`;
    }
    case 'ses':
      return `<div class="mm">${ps.map(p => `<select data-k="sesso" data-pid="${p.id}">${partner(p) ? '' : `<option value=""${p.sesso ? '' : ' selected'}>—</option>`}<option value="M"${p.sesso === 'M' ? ' selected' : ''}>M</option><option value="F"${p.sesso === 'F' ? ' selected' : ''}>F</option></select>`).join('')}</div>`;
    case 'freq': {
      const tl = (LIV.find(l => l[0] === v) || [0, ''])[1];
      return `<span class="fqr">${fqHtml(v, tl)}<select data-k="livello">${LIV.map(([n, tt]) => `<option value="${n}"${v === n ? ' selected' : ''}>${tt}</option>`).join('')}</select></span>`;
    }
    case 'bool':
      return `<button type="button" class="tgl ${k}${v ? ' on' : ''}" data-b="${k}" aria-pressed="${v}" title="${COLT[k] || COLM[k][1]}: ${v ? 'sì' : 'no'}${ps.length > 1 ? ' (vale per la coppia)' : ''}">${ic(ICB[k])}</button>`;
    case 'num':
      return `<input type="number" min="0" data-k="${k}" value="${v}">`;
    case 'ruoli': {
      const any = ps.some(p => RUOLI.some(r => p.ruoli[r[0]]));
      const rh = ruoliCella(ps);
      return `<button type="button" class="rcb${rh.c}" data-ruoli="1" title="Modifica i ruoli">${any || vistaEl === 'per' ? rh.h : '<span class="mut">—</span>'}</button>`;
    }
    default:
      return `<span class="${k === 'tipo' || k === 'carismaNota' ? 'mut' : ''}" data-v="${k}">${esc(v)}</span>`;
  }
}
/* Numero di figli mostrati con «Con i figli»: uno per ciascuna famiglia visibile. */
function nFigliElenco(l) {
  const s = new Set();
  let n = 0;
  l.forEach(f => {
    const fm = f.fam || f;
    if (s.has(fm.key)) return;
    s.add(fm.key);
    n += figliDi([fm]).length;
  });
  return n;
}
/* Frequenza nella scheda compatta: unica se uguale tra i coniugi, altrimenti una per persona con il simbolo del sesso. */
function fqCard(f) {
  const ps = f.ps,
    tl = v => (LIV.find(x => x[0] === v) || [0, ''])[1];
  if (ps.length < 2 || new Set(ps.map(p => p.livello)).size === 1)
    return fqHtml(ps[0].livello, tl(ps[0].livello));
  return ps
    .map(p => `<span class="fqp">${symS(p)}${fqHtml(p.livello, tl(p.livello))}</span>`)
    .join('');
}
const ST_CARD = ['escludi', 'forza', 'dispS', 'dispM', 'ciclo'];
function cardFigli(fam) {
  return figliDi([fam])
    .map(
      x =>
        `<tr class="fgl cmf" data-id="${fam.ps[0].id}"><td class="cm"><span class="fgn">${esc(x.nome)}</span> <span class="mut">${x.d ? esc(dtFiglio(x.d)) : 'data mancante'}${x.e == null ? '' : ' · ' + x.e + (x.e === 1 ? ' anno' : ' anni')}</span></td></tr>`
    )
    .join('');
}
/* Vista Compatta: stato della casa, dell'auto o di un interruttore per uno o per i due coniugi (una sola icona se coincidono; altrimenti due, una per riga). */
function cptIco(k, v, tt, cl) {
  return `<span class="tgl ${k}${v ? ' on' : ''}${cl || ''}" role="img" aria-label="${esc(tt)}" title="${esc(tt)}">${ic(ICB[k])}</span>`;
}
function cptStato(k, ps, impila) {
  const vs = ps.map(p => !!p[k]),
    t = COLT[k] || COLM[k][1];
  if (vs.every(x => x === vs[0]))
    return `<span class="cps u">${cptIco(k, vs[0], `${t}: ${vs[0] ? 'sì' : 'no'}${ps.length > 1 ? ' (entrambi)' : ''}`)}</span>`;
  if (impila)
    return `<span class="cps d">${ps.map((p, i) => cptIco(k, vs[i], `${t}: ${p.nome} ${vs[i] ? 'sì' : 'no'}`, ' h')).join('')}</span>`;
  return `<span class="cps u">${cptIco(
    k,
    true,
    `${t}: solo ${ps
      .filter(p => p[k])
      .map(p => p.nome)
      .join(' e ')}`,
    ' part'
  )}${ps
    .filter(p => p[k])
    .map(symS)
    .join('')}</span>`;
}
/* v0.69.3: forma breve dei ruoli per la vista Compatta al telefono: la prima targhetta e «+N», con tutti i ruoli nella descrizione. */
function ruoliBrevi(p) {
  const rs = RUOLI.filter(([k]) => p.ruoli[k]);
  if (rs.length < 2) return '';
  return `<span class="rbr" title="${esc(rs.map(r => r[2]).join(', '))}"><i class="bd ${rs[0][0]}">${rs[0][1]}</i><i class="bd piu">+${rs.length - 1}</i></span>`;
}
function cptRiga(f) {
  const ps = f.ps,
    tl = v => (LIV.find(x => x[0] === v) || [0, ''])[1],
    n = ps.length;
  let h = `<div class="mk"><b class="cpc">${esc(ps[0].cognome)}</b><span class="cpi">${['casa', 'auto'].map(k => cptStato(k, ps, false)).join('')}</span>`;
  ps.forEach((p, i) => {
    const e = etaP(p),
      r = ` style="grid-row:${i + 1}"`;
    h += `<span class="cpn"${r}>${symS(p)}<b>${esc(p.nome)}</b>${p.cognome !== ps[0].cognome ? ' ' + esc(p.cognome) : ''}</span><span class="cpe"${r} title="Età">${e == null ? '<span class="mut">—</span>' : e}</span><span class="cpr"${r}><span class="rtu">${badgeR(p)}</span>${ruoliBrevi(p)}</span><span class="cpf"${r}>${fqHtml(p.livello, tl(p.livello))}</span>`;
  });
  ST_COMP.forEach((k, j) => {
    const vs = ps.map(p => !!p[k]),
      t = COLT[k] || COLM[k][1],
      c = ` s${j + 1}`;
    if (vs.every(x => x === vs[0]))
      h += `<span class="cps u${c}" style="grid-row:${n > 1 ? '1 / 3' : '1'}">${cptIco(k, vs[0], `${t}: ${vs[0] ? 'sì' : 'no'}${n > 1 ? ' (entrambi)' : ''}`)}</span>`;
    else
      ps.forEach((p, i) => {
        h += `<span class="cps d${c}" style="grid-row:${i + 1}">${cptIco(k, vs[i], `${t}: ${p.nome} ${vs[i] ? 'sì' : 'no'}`, ' h')}</span>`;
      });
  });
  return h + '</div>';
}
const ST_COMP = ['escludi', 'forza', 'idoneo', 'dispS', 'dispM', 'ciclo'];
function cardHtml(l, comp) {
  const so = vista.sort,
    sk = S.byId.has(S.selId) ? hk(S.byId.get(S.selId)) : null;
  const cf = conFigli && vistaEl !== 'fig',
    ult = new Map();
  if (cf) l.forEach((f, i) => ult.set((f.fam || f).key, i));
  const opz = [
    ['cognome', 'Cognome'],
    ['ruoli', 'Ruolo'],
    ['livello', 'Frequenza'],
    ['casa', 'Casa'],
    ['auto', 'Auto'],
    ...(AVANZ ? [['cont', 'Contatore']] : [])
  ];
  if (!opz.some(o => o[0] === so.k)) opz.push([so.k, COLM[so.k][1]]);
  const bar = `<div class="cm-bar"><label for="cm-ord">Ordina per</label><select id="cm-ord">${opz.map(([k, t]) => `<option value="${k}"${so.k === k ? ' selected' : ''}>${t}</option>`).join('')}</select><button type="button" class="btn sm" data-sortdir="1" aria-label="Inverti l'ordine">${so.d > 0 ? '▲' : '▼'}</button></div>`;
  const rows = l
    .map((f, ri) => {
      const ps = f.ps,
        v = valCol(f, 'livello');
      if (comp)
        return `<tr data-id="${ps[0].id}" class="${f.key === sk ? 'sel' : ''}${vistaEl === 'per' && f.fam.ps.length > 1 ? ' cpr c' + colH(f.key) : ''}${v <= 0 ? ' off' : ''}"><td class="cm cpt">${cptRiga(f)}</td></tr>${cf && ult.get((f.fam || f).key) === ri ? cardFigli(f.fam || f) : ''}`;
      return `<tr data-id="${ps[0].id}" class="${f.key === sk ? 'sel' : ''}${vistaEl === 'per' && f.fam.ps.length > 1 ? ' cpr c' + colH(f.key) : ''}${v <= 0 ? ' off' : ''}"><td class="cm"><div class="cm1"><span class="cmn">${celleSola(f, 'nome')} <b>${esc(ps[0].cognome)}</b></span>${modTab ? cella(f, 'livello') : ''}</div><div class="cm2">${modTab ? '' : fqCard(f)}<span class="cm-ro">${celleSola(f, 'ruoli')}</span><span class="cm-ic">${[
        'casa',
        'auto'
      ]
        .filter(k => modTab || valCol(f, k))
        .map(k => cella(f, k))
        .join(
          ''
        )}</span><span class="cm-st">${ST_CARD.map(k => cella(f, k)).join('')}</span></div></td></tr>${cf && ult.get((f.fam || f).key) === ri ? cardFigli(f.fam || f) : ''}`;
    })
    .join('');
  return `${bar}<table class="ft cardm${comp ? ' compm' : ''}"><tbody>${rows || `<tr><td><div class="vuoto">${S.persone.length ? 'Nessun risultato.' : 'Elenco vuoto. Aggiungi un fratello oppure importa un file CSV.'}</div></td></tr>`}</tbody></table>`;
}
/* ---- v0.58: vista Figli. Una riga per figlio, dalle famiglie che passano i filtri dell'elenco; sola lettura:
   il clic apre la scheda della famiglia, dove i figli si modificano. ---- */
function figliDi(l) {
  const out = [];
  l.forEach(f => {
    const fam = f.fam || f;
    if (out._k && out._k.has(fam.key)) return;
    (out._k = out._k || new Set()).add(fam.key);
    parseFigli(fam.ps[0].figli).forEach((x, i) => {
      let e = null;
      if (x.d && x.d.a) {
        const n = new Date();
        e = n.getFullYear() - x.d.a;
        if (
          x.d.m &&
          (n.getMonth() + 1 < x.d.m || (n.getMonth() + 1 === x.d.m && n.getDate() < (x.d.g || 1)))
        )
          e--;
        if (e < 0 || e > 130) e = null;
      }
      out.push({ f: fam, i, nome: x.nome, d: x.d, e });
    });
  });
  return out.sort(
    (a, b) =>
      String(a.f.ps[0].cognome).localeCompare(String(b.f.ps[0].cognome), 'it') ||
      ((a.d && a.d.a) || 9999) - ((b.d && b.d.a) || 9999) ||
      a.i - b.i
  );
}
/* Genitori con il cognome: «Paolo e Chiara Colombo»; con cognomi diversi «Paolo Rossi e Chiara Bianchi». */
function genitoriTxt(ps) {
  const cg = [...new Set(ps.map(p => p.cognome))];
  return cg.length === 1
    ? ps.map(p => p.nome).join(' e ') + ' ' + cg[0]
    : ps.map(p => `${p.nome} ${p.cognome}`).join(' e ');
}
const dtFiglio = d => (d ? [d.g && z2(d.g), d.m && z2(d.m), d.a].filter(Boolean).join('/') : '');
/* Righe dei figli di una famiglia, sotto i genitori nella vista dei fratelli: solo lettura, fuori dalla griglia delle celle (nessuna modifica, selezione o Canc). */
function figliRighe(fam, cols) {
  const tp =
    ' Sola lettura: nome e nascita dei figli si correggono nel campo «Figli» della famiglia (la scheda si apre con il clic).';
  return figliDi([fam])
    .map(
      x =>
        `<tr class="fgl" role="row" data-id="${fam.ps[0].id}"><td class="rn" aria-hidden="true"></td>${cols
          .map((k, i) => {
            const v =
              k === 'cognome'
                ? esc(fam.ps[0].cognome)
                : k === 'nome'
                  ? `<span class="fgn">${esc(x.nome)}</span>`
                  : k === 'nasc'
                    ? x.d
                      ? esc(dtFiglio(x.d))
                      : '<span class="mut">data mancante</span>'
                    : k === 'eta'
                      ? x.e == null
                        ? ''
                        : x.e
                      : k === 'tipo'
                        ? 'Figlio'
                        : '';
            return `<td class="${i === 0 ? 'stk' : ''}" role="gridcell"${k === 'nome' ? ` data-tip="Figlio di ${esc(genitoriTxt(fam.ps))}.${tp}"` : ''}>${v}</td>`;
          })
          .join('')}</tr>`
    )
    .join('');
}
function figliHtml(l) {
  const fl = figliDi(l),
    sk = S.byId.has(S.selId) ? hk(S.byId.get(S.selId)) : null;
  const et = [
      'Nome del figlio',
      'Cognome della famiglia',
      'Data di nascita',
      'Età calcolata dalla data di nascita',
      'Genitori'
    ],
    dc = ['fnome', 'cognome', 'nasc', 'eta', 'genitori'],
    W = [12, 10, 9.8, 6.2, 18],
    tp = ' Sola lettura: i figli si modificano nella scheda dei genitori (Invio la apre).';
  const td = (ri, i, h, c) =>
    `<td class="${c || ''}" role="gridcell" id="gc${ri}-${i}" data-c="${dc[i]}" data-tip="${et[i] + '.' + tp}">${h}</td>`;
  const rows = fl
    .map(
      (x, ri) =>
        `<tr data-id="${x.f.ps[0].id}" data-r="x${x.f.key}-${x.i}" role="row" aria-selected="${x.f.key === sk}" class="${x.f.key === sk ? 'sel' : ''}">${td(ri, 0, `<b>${esc(x.nome)}</b>`, 'stk')}${td(ri, 1, esc(x.f.ps[0].cognome))}${td(ri, 2, x.d ? esc(dtFiglio(x.d)) : '<span class="mut">data mancante</span>')}${td(ri, 3, x.e == null ? '' : x.e, 'num')}${td(ri, 4, esc(genitoriTxt(x.f.ps)))}</tr>`
    )
    .join('');
  return `<table class="ft fig gr" role="grid" tabindex="0" aria-label="Figli (sola lettura)" aria-readonly="true" style="width:${W.reduce((s, x) => s + x, 0)}rem"><colgroup>${W.map(w => `<col style="width:${w}rem">`).join('')}</colgroup><thead><tr role="row">${['Nome', 'Cognome', 'Nascita', 'Età', 'Genitori'].map((h, i) => `<th role="columnheader"${i === 0 ? ' class="stk"' : ''}><span data-tip="${et[i]}">${h}</span></th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="5"><div class="vuoto">${S.persone.length ? 'Nessun figlio nelle famiglie mostrate.' : 'Elenco vuoto. Aggiungi un fratello oppure importa un file CSV.'}</div></td></tr>`}</tbody></table>`;
}
const COLBI = { tipo: 'users', indirizzo: 'map', tel: 'tel', carismaNota: 'nota' };
const thTesto = k =>
  COLB[k] && modoBase()
    ? `${ic(COLBI[k], 's')}<span class="sr">${COLM[k][1]}</span>`
    : COLH[k] || COLM[k][1];
function rendiFratelli() {
  const l = listaF(),
    cols = colVis(),
    W = cols.reduce((s, k) => s + parseFloat(larg(k)), 0),
    selKey = S.byId.has(S.selId) ? hk(S.byId.get(S.selId)) : null;
  const th = cols
    .map((k, i) => {
      const so = vista.sort.k === k;
      return `<th class="${i === 0 ? 'stk' : ''}${colStretta(k) ? ' hb' : ''}" data-k="${k}" role="columnheader" draggable="true"><span class="ht" data-sort="${k}" data-tip="${esc(colTip(k))}">${thTesto(k)}${so ? `<i class="sa">${vista.sort.d > 0 ? '▲' : '▼'}</i>` : ''}</span><button type="button" class="hf${filtroAttivo(k) ? ' on' : ''}" data-filt="${k}" aria-label="Filtro: ${COLM[k][1]}" data-tip="Filtra l'elenco per ${esc(COLM[k][1].toLowerCase())}">${ic('filter', 's')}</button><i class="rz" data-rz="${k}" aria-hidden="true" title="Trascina per ridimensionare; doppio clic per adattare al contenuto"></i></th>`;
    })
    .join('');
  const tips = Object.fromEntries(cols.map(k => [k, esc(tbTip(k))])),
    rnT = esc(tbTipRn());
  const cf = conFigli && vistaEl !== 'fig',
    ult = new Map();
  if (cf) l.forEach((f, i) => ult.set((f.fam || f).key, i));
  const nFg = cf ? nFigliElenco(l) : 0;
  const rows = l
      .map(
        (f, ri) =>
          `<tr data-id="${f.ps[0].id}" data-r="${tbChiave(f)}" role="row" aria-selected="${f.key === selKey}" class="${f.key === selKey ? 'sel' : ''}${vistaEl === 'per' && f.fam.ps.length > 1 ? ' cpr c' + colH(f.key) : ''}${Math.max(...f.ps.map(p => p.livello)) <= 0 ? ' off' : ''}"><td class="rn" role="rowheader" data-tip="${rnT}">${ri + 1}</td>${cols.map((k, i) => `<td class="${i === 0 ? 'stk' : ''}" data-c="${k}" role="gridcell" id="gc${ri}-${i}" data-tip="${tips[k]}">${celleSola(f, k)}</td>`).join('')}</tr>${cf && ult.get((f.fam || f).key) === ri ? figliRighe(f.fam || f, cols) : ''}`
      )
      .join(''),
    extra = tbRigheNuove(cols, l.length);
  const box = $('#f-tab'),
    sx = box.scrollLeft,
    sy = box.scrollTop,
    tbS = tbPrima();
  if (vistaEl === 'fig') box.innerHTML = figliHtml(l);
  else if (modoComp()) box.innerHTML = cardHtml(l, true);
  else if (modoCard()) box.innerHTML = cardHtml(l);
  else
    box.innerHTML = `<table class="ft gr" role="grid" tabindex="0" aria-multiselectable="true" aria-label="Elenco${modTab ? '' : ' (sola lettura)'}"${modTab ? '' : ' aria-readonly="true"'} style="width:${W + RNW}rem"><colgroup><col class="rn" style="width:${RNW}rem">${cols.map(k => `<col data-k="${k}" style="width:${larg(k)}">`).join('')}</colgroup><thead><tr role="row"><th class="rn" role="columnheader" data-tip="Numero di riga: clic per selezionare la riga, Ctrl+clic per aggiungerla o toglierla, Maiusc+clic per un intervallo (Ctrl+A)"><span aria-hidden="true">#</span><span class="sr">Riga</span></th>${th}</tr></thead><tbody>${rows || `<tr><td colspan="${cols.length + 1}"><div class="vuoto">${S.persone.length ? 'Nessun risultato.' : 'Elenco vuoto. Aggiungi un fratello oppure importa un file CSV.'}</div></td></tr>`}${extra}</tbody></table>`;
  box.scrollLeft = sx;
  box.scrollTop = sy;
  tbDopo(tbS);
  if (vistaEl === 'fig') {
    const fl = figliDi(l),
      tot = figliDi(famiglie()).length;
    $('#f-conta').innerHTML =
      `${fl.length} di ${tot} figli · ${new Set(fl.map(x => x.f.key)).size} famiglie`;
  } else {
    const tot = vistaEl === 'per' ? S.persone.length : famiglie().length,
      fuori = S.persone.filter(p => p.livello < filt.fmin).length;
    $('#f-conta').innerHTML =
      `${l.length} di ${tot} righe · ${S.persone.filter(attiva).length} fratelli attivi` +
      (cf ? ` · ${nFg} figli` : '') +
      (fuori
        ? ` · ${fuori} fuori filtro <button type="button" class="lk" data-showin="1">Mostra</button>`
        : '');
  }
  $('#f-leg').innerHTML =
    vistaEl === 'fig'
      ? ''
      : RUOLI.map(([k, sg, t]) => `<span><i class="bd ${k}">${sg}</i>${t}</span>`).join('') +
        '<span class="mut">Interruttori: casa, auto, «Sempre escluso» (mai sorteggiato), «Sempre incluso» (in ogni sorteggio). Le frequenze «Ha lasciato» e «Salito al Padre» escludono dal sorteggio.</span>';
  rendiToolbar();
  aggiornaCompl();
  requestAnimationFrame(updSB);
}
/* ---- Intestazione e filtri ---- */
function rendiToolbar() {
  $$('#f-mod button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'mod') === modTab));
  $$('#f-ruoli .chip[data-rk]').forEach(b =>
    b.classList.toggle('on', filt.ruoli.has(b.dataset.rk))
  );
  $$('#f-rmode button').forEach(b => b.classList.toggle('on', b.dataset.v === filt.rmode));
  $$('#f-tipo button').forEach(b => b.classList.toggle('on', b.dataset.v === filt.tipo));
  {
    const n =
        filt.ruoli.size +
        filt.fl.size +
        (filt.tipo !== 'tutti' ? 1 : 0) +
        Object.keys(filt.col).length,
      e = $('#f-nfilt');
    e.hidden = !n;
    e.textContent = n;
  }
  $$('#f-vis button').forEach(b => b.classList.toggle('on', b.dataset.v === vistaEl));
  {
    const pc = presetCorr();
    $$('#f-prs button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === pc);
      if (b.dataset.v === 'pers') b.hidden = pc !== 'pers';
    });
  }
  $$('#f-flags .chip[data-fl]').forEach(b => b.classList.toggle('on', filt.fl.has(b.dataset.fl)));
  {
    const fg = vistaEl === 'fig';
    [
      ['f-prs', fg],
      ['f-mod', fg || modoComp()]
    ].forEach(([id, h]) => {
      const e = $('#' + id);
      if (e) e.style.display = h ? 'none' : '';
    });
    const tg = $('#f-figli');
    if (tg) {
      tg.hidden = false;
      tg.disabled = vistaEl === 'fig';
      tg.title =
        vistaEl === 'fig'
          ? "Nella vista Figli i figli sono già l'elenco"
          : 'Mostra anche i figli, sotto i genitori e in sola lettura: compaiono solo se compare almeno un genitore (vale per le viste Famiglie e Fratelli, in tabella e a schede)';
      tg.classList.toggle('on', conFigli);
      tg.setAttribute('aria-pressed', String(conFigli));
    }
  }
  avviso(
    'mod',
    modTab && vistaEl !== 'fig'
      ? {
          liv: 'info',
          pag: 'fratelli',
          t: 'Modifica attiva',
          d: 'I tocchi sulla tabella cambiano i dati. Passa a «Dettaglio» per aprire le schede senza modificare.'
        }
      : null
  );
  $('.card.lst').classList.toggle('editing', modTab);
  if (rngF) rngF.set(filt.fmin, filt.fmax);
  const n = nFiltri(),
    r = $('#f-reset');
  r.hidden = !n;
  r.textContent = `Azzera i filtri (${n})`;
  rendiChipFiltri();
}
function rendiChipFiltri() {
  const b = $('#f-chips');
  if (!b) return;
  const c = [];
  if (filt.tipo !== 'tutti')
    c.push(['tipo', 'Tipo: ' + (filt.tipo === 'singoli' ? 'solo singoli' : 'solo coppie')]);
  filt.ruoli.forEach(k => {
    const r = RUOLI.find(x => x[0] === k);
    c.push(['r:' + k, 'Ruolo: ' + (r ? r[2] : k)]);
  });
  filt.fl.forEach(k => {
    const f = FLAGS.find(x => x[0] === k);
    c.push(['f:' + k, k === 'incompl' ? 'Dati incompleti' : f ? f[1] : k]);
  });
  if (filt.fmin !== 1 || filt.fmax !== 4)
    c.push([
      'liv',
      filt.fmin < 1
        ? 'Frequenza: anche non attivi'
        : 'Frequenza ' + filt.fmin + '\u2013' + filt.fmax
    ]);
  Object.keys(filt.col).forEach(k => {
    if (COLM[k]) c.push(['c:' + k, 'Colonna: ' + COLM[k][1]]);
  });
  b.innerHTML =
    c
      .map(
        ([k, t]) =>
          `<button type="button" class="chip on fc" data-fc="${k}" title="Rimuovi il filtro">${esc(t)} <span aria-hidden="true">\u00d7</span></button>`
      )
      .join('') +
    (c.length
      ? '<button type="button" class="btn sm gh" data-fc="*">Azzera i filtri</button>'
      : '');
}
function azzeraFiltri() {
  filt.q = '';
  filt.ruoli.clear();
  filt.tipo = 'tutti';
  filt.fmin = 1;
  filt.fmax = 4;
  filt.fl.clear();
  filt.col = {};
  $('#f-q').value = '';
  rendiFratelli();
}
const RG_L = [
  [-1, 'Ha lasciato', 'Lasciato'],
  [0, 'Salito al Padre', 'Al Padre'],
  [1, 'Occasionale', 'Occas.'],
  [2, 'Saltuario', 'Saltuario'],
  [3, 'Regolare', 'Regolare'],
  [4, 'Assiduo', 'Assiduo']
];
function creaRange(el, cb) {
  const MIN = -1,
    MAX = 4,
    SP = MAX - MIN,
    nome = n => RG_L.find(x => x[0] === n)[1];
  el.innerHTML = `<div class="rg-t"></div><div class="rg-f"></div><button type="button" class="rg-h" data-h="a" role="slider" aria-label="Frequenza minima"></button><button type="button" class="rg-h" data-h="b" role="slider" aria-label="Frequenza massima"></button>${RG_L.map(([n, t, c]) => `<span class="rg-l" style="left:${((n - MIN) / SP) * 100}%"><span class="f">${t}</span><span class="sh">${c}</span></span>`).join('')}`;
  let a = 1,
    b = 4;
  const pos = n => ((n - MIN) / SP) * 100 + '%';
  const draw = () => {
    const ha = $('[data-h=a]', el),
      hb = $('[data-h=b]', el);
    ha.style.left = pos(a);
    hb.style.left = pos(b);
    ha.setAttribute('aria-valuenow', a);
    hb.setAttribute('aria-valuenow', b);
    ha.setAttribute('aria-valuetext', nome(a));
    hb.setAttribute('aria-valuetext', nome(b));
    const f = $('.rg-f', el);
    f.style.left = pos(a);
    f.style.width = ((b - a) / SP) * 100 + '%';
  };
  const put = (w, n) => {
    n = Math.max(MIN, Math.min(MAX, n));
    if (w === 'a') a = Math.min(n, b);
    else b = Math.max(n, a);
    draw();
    cb(a, b);
  };
  const idx = x => {
    const r = $('.rg-t', el).getBoundingClientRect();
    return Math.round(Math.max(0, Math.min(1, (x - r.left) / r.width)) * SP) + MIN;
  };
  el.addEventListener('pointerdown', e => {
    let w = e.target.closest('.rg-h');
    w = w ? w.dataset.h : null;
    if (!w) {
      const n = idx(e.clientX);
      w = Math.abs(n - a) <= Math.abs(n - b) ? 'a' : 'b';
      put(w, n);
    }
    const h = $(`[data-h=${w}]`, el);
    try {
      h.setPointerCapture(e.pointerId);
    } catch (x) {}
    const mv = ev => put(w, idx(ev.clientX)),
      up = () => {
        h.removeEventListener('pointermove', mv);
        h.removeEventListener('pointerup', up);
      };
    h.addEventListener('pointermove', mv);
    h.addEventListener('pointerup', up);
    e.preventDefault();
  });
  el.addEventListener('keydown', e => {
    const h = e.target.closest('.rg-h');
    if (!h) return;
    const w = h.dataset.h;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      put(w, (w === 'a' ? a : b) - 1);
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      put(w, (w === 'a' ? a : b) + 1);
      e.preventDefault();
    }
  });
  draw();
  return {
    set(x, y) {
      a = x;
      b = y;
      draw();
    }
  };
}
let rngF = null;
function posiziona(p, anchor) {
  const r = anchor.getBoundingClientRect();
  let top = r.bottom + 4,
    left = r.left;
  if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 4);
  if (left + p.offsetWidth > innerWidth - 8) left = innerWidth - p.offsetWidth - 8;
  p.style.top = top + 'px';
  p.style.left = Math.max(8, left) + 'px';
}
function nuovoPop(html, anchor, cls) {
  chiudiPop();
  const p = document.createElement('div');
  p.className = 'pop' + (cls ? ' ' + cls : '');
  p.id = 'pop';
  p.innerHTML = html;
  document.body.appendChild(p);
  posiziona(p, anchor);
  return p;
}
function apriFiltroCol(k, anchor) {
  const t = COLM[k][3],
    c = filt.col[k] || {};
  let h = `<div class="t">Filtro: ${COLM[k][1]}</div><div class="pf">`;
  if (k === 'ruoli')
    h += `<div class="rled">${RUOLI.map(([r, s, n]) => `<button type="button" class="chip${filt.ruoli.has(r) ? ' on' : ''}" data-fr="${r}">${n}</button>`).join('')}</div><div class="seg sm" data-fm>${['O', 'E'].map(v => `<button type="button" data-v="${v}" class="${filt.rmode === v ? 'on' : ''}">${v === 'O' ? 'Almeno uno' : 'Tutti'}</button>`).join('')}</div>`;
  else if (k === 'livello') h += `<div class="rg" id="pf-rg"></div>`;
  else if (t === 'bool')
    h += `<div class="seg sm" data-fb>${[
      [-1, 'Tutti'],
      [1, 'Sì'],
      [0, 'No']
    ]
      .map(
        ([v, n]) =>
          `<button type="button" data-v="${v}" class="${(c.b == null ? -1 : c.b) === v ? 'on' : ''}">${n}</button>`
      )
      .join('')}</div>`;
  else if (numerica(k))
    h += `<div class="inl"><div class="fld"><label>Da</label><input type="number" data-fn="min" value="${c.min == null ? '' : c.min}"></div><div class="fld"><label>A</label><input type="number" data-fn="max" value="${c.max == null ? '' : c.max}"></div></div>`;
  else if (t === 'ses')
    h += `<select data-fs><option value="">Tutti</option><option value="M"${c.v === 'M' ? ' selected' : ''}>Uomini</option><option value="F"${c.v === 'F' ? ' selected' : ''}>Donne</option></select>`;
  else h += `<input type="text" data-ft placeholder="Contiene…" value="${esc(c.t || '')}">`;
  h += `<div class="row" style="margin-top:.6rem"><button type="button" class="btn sm" data-fz>Azzera questo filtro</button></div></div>`;
  const pop = nuovoPop(h, anchor);
  if (k === 'livello') {
    const rg = creaRange($('#pf-rg', pop), (a, b) => {
      filt.fmin = a;
      filt.fmax = b;
      rendiFratelli();
    });
    rg.set(filt.fmin, filt.fmax);
  }
  const agg = () => {
    const o = filt.col[k];
    if (o && (o.t === '' || o.t == null) && o.b == null && o.min == null && o.max == null && !o.v)
      delete filt.col[k];
    rendiFratelli();
  };
  pop.addEventListener('click', e => {
    const fr = e.target.closest('[data-fr]');
    if (fr) {
      const r = fr.dataset.fr;
      filt.ruoli.has(r) ? filt.ruoli.delete(r) : filt.ruoli.add(r);
      fr.classList.toggle('on');
      rendiFratelli();
      return;
    }
    const fm = e.target.closest('[data-fm] button');
    if (fm) {
      filt.rmode = fm.dataset.v;
      $$('[data-fm] button', pop).forEach(x => x.classList.toggle('on', x === fm));
      rendiFratelli();
      return;
    }
    const fb = e.target.closest('[data-fb] button');
    if (fb) {
      const v = +fb.dataset.v;
      if (v < 0) delete filt.col[k];
      else filt.col[k] = { b: v };
      $$('[data-fb] button', pop).forEach(x => x.classList.toggle('on', x === fb));
      rendiFratelli();
      return;
    }
    if (e.target.closest('[data-fz]')) {
      if (k === 'ruoli') filt.ruoli.clear();
      else if (k === 'livello') {
        filt.fmin = 1;
        filt.fmax = 4;
      } else delete filt.col[k];
      chiudiPop();
      rendiFratelli();
    }
  });
  pop.addEventListener('input', e => {
    const t_ = e.target;
    if (t_.dataset.ft != null) {
      filt.col[k] = { t: t_.value };
      agg();
    } else if (t_.dataset.fn) {
      const o = filt.col[k] || (filt.col[k] = {});
      o[t_.dataset.fn] = t_.value === '' ? null : +t_.value;
      agg();
    }
  });
  pop.addEventListener('change', e => {
    if (e.target.dataset.fs != null) {
      filt.col[k] = { v: e.target.value };
      agg();
    }
  });
}
/* ---- Colonne ---- */
function apriColonne(anchor) {
  const draw = () =>
    `<div class="t">Colonne visibili e ordine</div><div class="pf">${vista.ord.map((k, i) => `<div class="cr"><label class="tg" style="margin:0;flex:1"><input type="checkbox" data-cv="${k}"${vista.vis.includes(k) ? ' checked' : ''}><span>${COLM[k][1]}</span></label><button type="button" class="ib" data-cm="${k}" data-d="-1" title="Sposta prima"${i ? '' : ' disabled'}>${ic('cl')}</button><button type="button" class="ib" data-cm="${k}" data-d="1" title="Sposta dopo"${i < vista.ord.length - 1 ? '' : ' disabled'}>${ic('cr')}</button></div>`).join('')}<div class="row" style="margin-top:.5rem"><button type="button" class="btn sm" data-cr>Ripristina</button></div></div>`;
  const pop = nuovoPop(draw(), anchor);
  pop.style.maxHeight = '70vh';
  pop.addEventListener('change', e => {
    const k = e.target.dataset.cv;
    if (!k) return;
    if (e.target.checked) {
      if (!vista.vis.includes(k)) vista.vis.push(k);
    } else if (vista.vis.length > 1) vista.vis = vista.vis.filter(x => x !== k);
    else e.target.checked = true;
    salvaVista();
    rendiFratelli();
  });
  pop.addEventListener('click', e => {
    const m = e.target.closest('[data-cm]');
    if (m) {
      const k = m.dataset.cm,
        i = vista.ord.indexOf(k),
        j = i + +m.dataset.d;
      if (j < 0 || j >= vista.ord.length) return;
      vista.ord.splice(i, 1);
      vista.ord.splice(j, 0, k);
      salvaVista();
      pop.innerHTML = draw();
      rendiFratelli();
      return;
    }
    if (e.target.closest('[data-cr]')) {
      vista.ord = COLS.map(c => c[0]);
      vista.vis = COLV0.slice();
      vista.w = {};
      salvaVista();
      pop.innerHTML = draw();
      rendiFratelli();
    }
  });
}
/* ---- Ruoli ---- */
const ruoliEd = p =>
  `<div class="rled">${RUOLI.map(([k, s, t]) => `<button type="button" class="chip${p.ruoli[k] ? ' on' : ''}" data-rk="${k}" aria-pressed="${!!p.ruoli[k]}">${t}</button>`).join('')}</div>${p.ruoli.carisma ? `<div class="fld" style="margin-top:.5rem"><label>Carisma (nota)</label><input type="text" data-cnota="1" value="${esc(p.carismaNota)}" placeholder="Es. Monastero, Missione in Asia"></div>` : ''}`;
function conferma(tit, html, ok) {
  return new Promise(r => {
    modale(
      `<h2>${tit}</h2><p style="margin:.4rem 0 1rem;line-height:1.5">${html}</p><div class="row" style="justify-content:flex-end"><button class="btn" id="cf-n" type="button">Annulla</button><button class="btn pri" id="cf-y" type="button">${ok || 'Conferma'}</button></div>`,
      h => {
        $('#cf-n', h).addEventListener('click', () => {
          chiudiHost();
          r(false);
        });
        $('#cf-y', h).addEventListener('click', () => {
          chiudiHost();
          r(true);
        });
      },
      true
    );
  });
}
async function impostaRuolo(p, k, val) {
  if (val && (k === 'resp' || k === 'vice')) {
    const altro = S.persone.find(q => q.id !== p.id && q.ruoli[k]);
    if (altro) {
      const ok = await conferma(
        nomeRuolo(k),
        `Il ruolo è già assegnato a <b>${esc(nomeC(altro))}</b>. Può esserci un solo fratello: trasferirlo a <b>${esc(nomeC(p))}</b>?`,
        'Trasferisci'
      );
      if (!ok) return false;
      altro.ruoli[k] = false;
    }
  }
  p.ruoli[k] = val;
  const cq = RUOLI_COPPIA.includes(k) ? partner(p) : null;
  if (cq) cq.ruoli[k] = val;
  modificato(
    `${val ? 'Assegnato' : 'Rimosso'} il ruolo «${nomeRuolo(k)}»: ${nomeC(p)}${cq ? ' e ' + nomeC(cq) : ''}`
  );
  return true;
}
function apriPopRuoli(f, anchor) {
  const draw = () =>
    `<div class="t">Ruoli</div><div class="pf">${f.ps.map(p => `<div class="pers" data-pid="${p.id}"><div class="lbl">${esc(nomeC(p))}</div>${ruoliEd(p)}</div>`).join('')}</div>`;
  const pop = nuovoPop(draw(), anchor, 'pr');
  pop.addEventListener('click', async e => {
    const b = e.target.closest('[data-rk]');
    if (!b) return;
    const p = S.byId.get(+b.closest('.pers').dataset.pid);
    if (!p) return;
    await impostaRuolo(p, b.dataset.rk, !p.ruoli[b.dataset.rk]);
    rendiFratelli();
    rendiDettaglio();
    if ($('#pop') === pop) {
      pop.innerHTML = draw();
    }
  });
  pop.addEventListener('input', e => {
    if (!e.target.dataset.cnota) return;
    const p = S.byId.get(+e.target.closest('.pers').dataset.pid);
    if (p) {
      p.carismaNota = e.target.value;
      modificato('Nota del carisma: ' + nomeC(p), 'cn' + p.id);
    }
  });
}
