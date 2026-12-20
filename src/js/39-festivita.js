/* ================= Festività (v0.67.5) =================
   Festività civili italiane e festività cristiane (calendario liturgico cattolico in uso in Italia), in italiano.
   Calcolate sul dispositivo per ogni anno, Pasqua compresa (algoritmo gregoriano): nessun servizio esterno.
   Mostrate nella scheda Calendario (mese e agenda) e nel calendario della serie; si attivano nelle Impostazioni
   (preferenza del dispositivo, non nel file dati). Solo dichiarazioni function e var: il modulo è caricato per ultimo. */
var FEST_CACHE; /* creata al primo uso: il calendario può essere disegnato prima che questo modulo sia eseguito */
function festPref() {
  const p = LS.g('festivita', null) || {};
  return { civ: p.civ !== false, cri: p.cri !== false };
}
function festPasqua(y) {
  const a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    mo = Math.floor((h + l - 7 * m + 114) / 31),
    gi = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, gi, 12);
}
function festK(d) {
  return `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`;
}
function festPiu(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
/* Mappa giorno → {civ: nome della festività civile o null, cri: [nomi delle festività cristiane]} per l'anno y. */
function festivita(y) {
  if (!FEST_CACHE) FEST_CACHE = new Map();
  if (FEST_CACHE.has(y)) return FEST_CACHE.get(y);
  const M = new Map(),
    dt = (mo, g) => new Date(y, mo - 1, g, 12);
  const voce = k => {
      if (!M.has(k)) M.set(k, { civ: null, cri: [] });
      return M.get(k);
    },
    civ = (d, n) => {
      voce(festK(d)).civ = n;
    },
    cri = (d, n) => {
      voce(festK(d)).cri.push(n);
    };
  const P = festPasqua(y),
    E = n => festPiu(P, n);
  /* Civili (legge 260/1949 e successive; San Francesco d'Assisi di nuovo festa nazionale dal 2026). */
  civ(dt(1, 1), 'Capodanno');
  civ(dt(1, 6), 'Epifania');
  civ(P, 'Pasqua');
  civ(E(1), "Lunedì dell'Angelo");
  civ(dt(4, 25), 'Festa della Liberazione');
  civ(dt(5, 1), 'Festa dei Lavoratori');
  civ(dt(6, 2), 'Festa della Repubblica');
  civ(dt(8, 15), 'Ferragosto');
  if (y >= 2026) civ(dt(10, 4), "San Francesco d'Assisi");
  civ(dt(11, 1), 'Ognissanti');
  civ(dt(12, 8), 'Immacolata Concezione');
  civ(dt(12, 25), 'Natale');
  civ(dt(12, 26), 'Santo Stefano');
  /* Cristiane: tempi forti e feste mobili (in Italia Ascensione e Corpus Domini la domenica). */
  cri(E(-46), 'Mercoledì delle Ceneri');
  cri(E(-7), 'Domenica delle Palme');
  cri(E(-3), 'Giovedì santo');
  cri(E(-2), 'Venerdì santo');
  cri(E(-1), 'Sabato santo · Veglia pasquale');
  cri(P, 'Pasqua di Risurrezione');
  cri(E(1), "Lunedì dell'Angelo");
  cri(E(7), 'Domenica della Divina Misericordia');
  cri(E(42), 'Ascensione del Signore');
  cri(E(49), 'Pentecoste');
  cri(E(56), 'Santissima Trinità');
  cri(E(63), 'Corpus Domini');
  cri(E(68), 'Sacratissimo Cuore di Gesù');
  const nat = dt(12, 25),
    av1 = festPiu(
      nat,
      -(((nat.getDay() + 6) % 7) + 1) - 21
    ); /* I domenica di Avvento: quarta domenica prima di Natale */
  ['I', 'II', 'III', 'IV'].forEach((r, j) => cri(festPiu(av1, 7 * j), `${r} domenica di Avvento`));
  cri(festPiu(av1, -7), "Cristo Re dell'Universo");
  /* Cristiane a data fissa, con gli spostamenti del calendario liturgico. */
  cri(dt(1, 1), 'Maria Santissima Madre di Dio');
  cri(dt(1, 6), 'Epifania del Signore');
  {
    const e6 = dt(1, 6);
    cri(festPiu(e6, 7 - e6.getDay()), 'Battesimo del Signore');
  }
  cri(dt(2, 2), 'Presentazione del Signore');
  {
    let g = dt(3, 19);
    if (g >= E(-7) && g <= P) g = E(-8);
    else if (g.getDay() === 0) g = festPiu(g, 1);
    cri(g, 'San Giuseppe');
  }
  {
    let g = dt(3, 25);
    if (g >= E(-7) && g <= E(7)) g = E(8);
    else if (g.getDay() === 0) g = festPiu(g, 1);
    cri(g, 'Annunciazione del Signore');
  }
  cri(dt(4, 29), "Santa Caterina da Siena, patrona d'Italia");
  cri(dt(6, 24), 'Natività di San Giovanni Battista');
  cri(dt(6, 29), 'Santi Pietro e Paolo');
  cri(dt(8, 6), 'Trasfigurazione del Signore');
  cri(dt(8, 15), 'Assunzione della Beata Vergine Maria');
  cri(dt(9, 14), 'Esaltazione della Santa Croce');
  cri(dt(10, 4), "San Francesco d'Assisi, patrono d'Italia");
  cri(dt(11, 1), 'Tutti i Santi');
  cri(dt(11, 2), 'Commemorazione dei fedeli defunti');
  cri(dt(12, 8), 'Immacolata Concezione della Beata Vergine Maria');
  cri(nat, 'Natale del Signore');
  cri(dt(12, 26), 'Santo Stefano');
  {
    let sf = null;
    for (let g = 26; g <= 31; g++) if (dt(12, g).getDay() === 0) sf = dt(12, g);
    cri(sf || dt(12, 30), 'Santa Famiglia di Gesù, Maria e Giuseppe');
  }
  FEST_CACHE.set(y, M);
  return M;
}
/* Festività del giorno k (aaaa-mm-gg) secondo le preferenze: {nome, civ, righe} oppure null. */
function festGiorno(k, pref) {
  pref = pref || festPref();
  if (!pref.civ && !pref.cri) return null;
  const v = festivita(+String(k).slice(0, 4)).get(String(k).slice(0, 10));
  if (!v) return null;
  const cr = pref.cri ? v.cri : [],
    cv = pref.civ ? v.civ : null;
  if (!cr.length && !cv) return null;
  return {
    nome: cr[0] || cv,
    civ: !!cv,
    /* v0.97: nomi separati, per distinguere cristiane e civili */
    cr: cr.slice(),
    cv: cv || '',
    righe: [
      ...cr,
      ...(cv ? [cr.length ? 'Festività civile: ' + cv : cv + ' (festività civile)'] : [])
    ]
  };
}
/* Impostazioni */
function festAggImp() {
  const p = festPref(),
    a = $('#i-fciv'),
    b = $('#i-fcri');
  if (a) a.checked = p.civ;
  if (b) b.checked = p.cri;
}
function festCambia() {
  const a = $('#i-fciv'),
    b = $('#i-fcri');
  LS.s('festivita', { civ: !!(a && a.checked), cri: !!(b && b.checked) });
  try {
    rendiCal();
  } catch (e) {}
  try {
    if (serAttiva() && S.serie && S.serie.fase === 'prog') serieRendi();
  } catch (e) {}
}
{
  const a = $('#i-fciv'),
    b = $('#i-fcri');
  festAggImp();
  if (a) a.addEventListener('change', festCambia);
  if (b) b.addEventListener('change', festCambia);
}
Object.assign(window.__tesseract, { festivita, festGiorno, festPasqua, festPref });
