/* ================= Stato ================= */
const CLIENT_ID_FISSO = '724989840732-ji76qebfifufk1le0t9a6rn2cem9iuoc.apps.googleusercontent.com';
const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
const attiva = p => p.livello >= 1;
const MIGR = { perso: 0, padre: 0 };
const LIV = [
  [4, 'Assiduo', 'partecipa sempre'],
  [3, 'Regolare', 'partecipa con regolarità'],
  [2, 'Saltuario', 'manca di tanto in tanto'],
  [1, 'Occasionale', "partecipa una volta l'anno, o poco più"],
  [0, 'Salito al Padre', 'è salito al Padre'],
  [-1, 'Ha lasciato', 'non partecipa più']
];
const FATT = { 4: 1, 3: 0.55, 2: 0.2, 1: 0.04 };
const LUOGHI0 = [
  {
    id: 1,
    nome: 'Luogo A (esempio)',
    ind: 'Via Esempio 1, 20100 Milano',
    lat: 45.4685,
    lng: 9.1824,
    casa: false
  },
  {
    id: 2,
    nome: 'Luogo B (esempio)',
    ind: 'Via Esempio 2, 20100 Milano',
    lat: 45.4521,
    lng: 9.2034,
    casa: false
  },
  {
    id: 3,
    nome: 'Luogo C (esempio)',
    ind: 'Via Esempio 3, 20100 Milano',
    lat: 45.4803,
    lng: 9.1702,
    casa: false
  }
];
const IMP0 = {
  mappa: { fornitore: 'osm', chiave: '', stile: 'standard' },
  orari: { sab: '21:00', mar: '21:00' },
  mesi: 12,
  comunita: '',
  google: { clientId: '', apiKey: '', appId: '' },
  drive: { dati: null, backup: null, export: null, portale: null },
  portale: { fid: '', k: '', pin: '', url: '', imp: '', ora: '' },
  tema: 'scuro',
  font: 'sistema',
  regCiclo: 'chiedi',
  descFmt: 'esteso',
  nomiBrevi: true /* v0.93: nome breve e nome di coppia nei testi pubblicati */
};
const clampMesi = n => {
  n = +n || 12;
  return [6, 12, 36].reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
};
const S = {
  persone: [],
  byId: new Map(),
  eventi: [],
  luoghi: [],
  unite: [],
  respinti: [],
  storico: [],
  registro: [],
  tab: 'fratelli',
  selId: null,
  mode: 'sab',
  impost: null,
  board: { sab: null, mar: null },
  srt: 'sab',
  serie: null,
  bozze: [],
  pause: [],
  modelli: [],
  sing: null,
  hist: { sab: { u: [], r: [] }, mar: { u: [], r: [] } },
  lock: new Set(),
  sel: null,
  cal: { mese: new Date(), vista: 'mese', caricati: new Set(), sel: null },
  mapSel: null,
  mapQ: '',
  mapF: new Set(),
  mapR: new Set(),
  mapRM: 'O',
  mapVis: { fr: true, lu: true }
};
const MAPH = new Set();
let MAPANC = null;
TEX = LS.g('tex', true);
/* I due incontri: nomi e giorni si scelgono nelle Impostazioni (S.impost.inc). I nomi interni restano quelli storici, legati ai giorni
   della comunità d'origine, e non si mostrano mai: «sab» (tipo di evento «sabato», campo dispS, parSab, #s-*) è l'incontro «Eucaristia»,
   Gruppo unico; «mar» («martedi», dispM, parMar, #m-*) è l'incontro «Parola», Distribuzione. Non si rinominano: sono nel file dati, nelle
   proprietà nascoste degli eventi già pubblicati su Google Calendar e nella fusione (v0.68.4). I testi visibili usano incNome/incCol/incT. */
const INC0 = { sab: { nome: 'Eucaristia', dow: 6 }, mar: { nome: 'Parola', dow: 2 } };
function normInc(x) {
  const o = {};
  ['sab', 'mar'].forEach(m => {
    const s = (x && x[m]) || {},
      d = INC0[m],
      w = parseInt(s.dow, 10);
    o[m] = {
      nome:
        String(s.nome || '')
          .trim()
          .slice(0, 24) || d.nome,
      dow: w >= 0 && w <= 6 ? w : d.dow
    };
  });
  return o;
}
const incNome = m => S.impost.inc[m].nome,
  incDow = m => S.impost.inc[m].dow,
  incKey = t => (t === 'sabato' ? 'sab' : 'mar'),
  incTipoNome = t => incNome(incKey(t));
function incSig(m) {
  const a = (incNome('sab')[0] || 'E').toUpperCase(),
    b = (incNome('mar')[0] || 'P').toUpperCase();
  return m === 'sab' ? a : (a === b ? incNome('mar')[1] || b : b).toUpperCase();
}
const incCol = m => {
  const n = incNome(m);
  return n.length > 5 ? n.slice(0, 4) + '.' : n;
};
(() => {
  const l = LS.g('impost', {}),
    o = Object.assign({}, IMP0, l);
  ['mappa', 'orari', 'google', 'drive', 'portale'].forEach(k => {
    o[k] = Object.assign({}, IMP0[k], l[k] || {});
  });
  if (l.mesi == null) o.mesi = { mese: 3, anno: 12, sempre: 1200 }[l.finestra] || 12;
  o.mesi = clampMesi(o.mesi);
  delete o.finestra;
  delete o.luoghi;
  delete o.racc;
  o.inc = normInc(l.inc);
  o.dash = normDash(l.dash);
  S.impost = o;
})();
const P = id => S.byId.get(id);
const uk = u => Math.min(...u);
const hk = p => (p.coppiaId != null ? 'c' + p.coppiaId : 's' + p.id);
const colH = k => {
  let h = 0;
  for (const c of String(k)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 6;
};
const iniz = p => ((p.nome[0] || '') + (p.cognome[0] || '')).toUpperCase() || '?';
const nomeC = p => `${p.nome} ${p.cognome}`.trim() || 'Senza nome';
/* v0.78.1: in una coppia il marito precede la moglie (bigliettini, testi del calendario, lavagna, sigle, portale). Stesso sesso o
   sesso mancante: ordine dell'unità. L'identificativo dell'unità (uk, il più basso) non cambia: sorteggi, storico e file restano uguali. */
const upers = u => {
  const ps = u.map(P).filter(Boolean);
  if (ps.length === 2 && ps[0].sesso === 'F' && ps[1].sesso === 'M') ps.reverse();
  return ps;
};
/* v0.69: impostazioni della Dashboard nel file dati (impost.dash). dim: fratelli per gruppo (predefinito di «Fratelli nel gruppo»
   e base dei gruppi da programmare); soglia: mesi senza preparare; anticipo: giorni per l'avviso di incontro senza programmazione;
   parola: ritmo della Distribuzione ('1' ogni settimana, '2' a settimane alterne, '0' nessuno). */
function normDash(o) {
  o = o && typeof o === 'object' ? o : {};
  const n = (v, a, b, d) => {
    v = Math.round(+v);
    return Number.isFinite(v) && v >= a && v <= b ? v : d;
  };
  return {
    dim: n(o.dim, 1, 40, 7),
    soglia: n(o.soglia, 1, 36, 12),
    anticipo: n(o.anticipo, 1, 60, 14),
    parola: ['1', '2', '0'].includes(String(o.parola)) ? String(o.parola) : '1',
    th: n(o.th, 0, 100, 0),
    r: n(o.r, 10, 90, 50)
  };
}
function unitLabelC(u) {
  return unitLabel(u);
}
function unitLabel(u) {
  const ps = upers(u);
  if (!ps.length) return '';
  return ps.length === 2 && ps[0].cognome === ps[1].cognome
    ? `${ps[0].nome} e ${ps[1].nome} ${ps[0].cognome}`
    : ps.map(nomeC).join(' e ');
}
const RUOLI = [
  ['resp', 'Resp', 'Responsabile'],
  ['vice', 'Vice', 'Vice responsabile'],
  ['corr', 'Corr', 'Corresponsabile'],
  ['cat', 'Cat', 'Catechista'],
  ['capoc', 'C-cant', 'Capo-cantore'],
  ['cant', 'Cant', 'Cantore'],
  ['ost', 'Ost', 'Ostiario'],
  ['did', 'Did', 'Didascalo'],
  ['capol', 'C-let', 'Capo-lettore'],
  ['lett', 'Lett', 'Lettore'],
  ['pres', 'Pres', 'Presbitero'],
  ['carisma', 'Car', 'Carisma']
];
const RUOLI_COPPIA = ['did', 'cat'];
const nomeRuolo = k => (RUOLI.find(r => r[0] === k) || [0, 0, k])[2];
const eCant = p => !!(p.ruoli.cant || p.ruoli.capoc);
/* v0.68.1: famiglie di ruoli per il vincolo «Almeno un ruolo per gruppo»: [chiave, nome plurale, nome singolare, ruoli compresi, descrizione].
   «capol» (Capo-lettore) dalla v0.68.3. Esclusi catechisti, presbiteri, carisma. */
function ruoliFam() {
  return [
    [
      'resp',
      'Responsabili',
      'responsabile',
      ['resp', 'vice', 'corr'],
      'Responsabile, vice responsabile, corresponsabile'
    ],
    ['cant', 'Cantori', 'cantore', ['cant', 'capoc'], 'Cantore e capo-cantore'],
    ['lett', 'Lettori', 'lettore', ['lett', 'capol'], 'Lettore e capo-lettore'],
    ['ost', 'Ostiari', 'ostiario', ['ost'], 'Ostiario'],
    ['did', 'Didascali', 'didascalo', ['did'], 'Didascalo']
  ];
}
const haFam = (p, k) => {
  const f = ruoliFam().find(x => x[0] === k);
  return !!f && f[3].some(r => p.ruoli[r]);
};
const ruoliVuoti = () => Object.fromEntries(RUOLI.map(r => [r[0], false]));
const badgeR = p =>
  RUOLI.filter(([k]) => p.ruoli[k])
    .map(
      ([k, s, t]) =>
        `<i class="bd ${k}" title="${t}${k === 'carisma' && p.carismaNota ? ': ' + esc(p.carismaNota) : ''}">${s}</i>`
    )
    .join('');
const badgeU = u => {
  const ps = upers(u);
  return RUOLI.map(([k, s, t]) =>
    ps.some(p => p.ruoli[k]) ? `<i class="bd ${k}" title="${t}">${s}</i>` : ''
  ).join('');
};
const lvBars = n => {
  const l = LIV.find(x => x[0] === n) || LIV[1];
  return `<span class="lv" title="${l[1]}: ${l[2]}">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
};
const fmtT = iso => {
  const d = new Date(iso);
  return `${z2(d.getDate())}/${z2(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)} ${z2(d.getHours())}:${z2(d.getMinutes())}`;
};
/* Una riga dell'elenco è una famiglia: un singolo oppure una coppia (marito per primo). */
function famiglie() {
  const m = new Map();
  S.persone.forEach(p => {
    const k = hk(p);
    if (!m.has(k)) m.set(k, { key: k, ps: [], lat: null, lng: null, ind: p.indirizzo });
    const f = m.get(k);
    f.ps.push(p);
    if (f.lat == null && p.lat != null) {
      f.lat = p.lat;
      f.lng = p.lng;
    }
  });
  const l = [...m.values()];
  l.forEach(f =>
    f.ps.sort((a, b) => (a.sesso < b.sesso ? 1 : a.sesso > b.sesso ? -1 : 0) || a.id - b.id)
  );
  return l;
}
const famDi = p =>
  famiglie().find(f => f.key === hk(p)) || {
    key: hk(p),
    ps: [p],
    lat: p.lat,
    lng: p.lng,
    ind: p.indirizzo
  };
const nFigli = s =>
  String(s || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean).length;
function cont(p) {
  const lim = S.impost.mesi * 30.44,
    now = Date.now();
  return (
    (p.prec || 0) +
    pubblicazioni().filter(
      e =>
        e.tipo === 'sabato' &&
        e.membri.includes(p.id) &&
        (now - new Date(e.inizio).getTime()) / 864e5 <= lim
    ).length
  );
}
function info(u) {
  const ps = upers(u);
  return {
    u,
    key: uk(u),
    n: u.length,
    casa: ps.some(p => p.casa),
    auto: ps.some(p => p.auto),
    cant: ps.some(eCant),
    rf: Object.fromEntries(ruoliFam().map(f => [f[0], ps.some(p => haFam(p, f[0]))])),
    raro: ps.some(p => p.livello <= 1),
    carisma: ps.some(p => p.ruoli.carisma),
    escl: ps.some(p => p.escludi),
    idon: ps.some(p => p.idoneo),
    forza: ps.some(p => p.forza),
    liv: Math.max(1, ...ps.map(p => p.livello || 3)),
    cnt: Math.max(0, ...ps.map(p => cont(p))),
    coppia: u.length > 1
  };
}
/* v0.93: nome breve o di coppia (`nomeUnita`), oppure nome e cognome se l'opzione è spenta. v0.83.1: nei testi del calendario solo i nomi, con le lettere del cognome puntate quando servono a distinguere (`sigla`);
   il terzo argomento (sigle, v0.67.1) resta per compatibilità ma non cambia più il risultato. */
function testoStruttura(e, fmt) {
  fmt = fmt || (S.impost && S.impost.descFmt) || 'esteso';
  const cmp = fmt === 'compatto',
    unitLabel = nomeUnita;
  /* v0.90: il testo segue la forma (un gruppo o più gruppi), non il tipo dell'evento */
  if (e.unita)
    return cmp
      ? 'Gruppo di preparazione: ' + e.unita.map(u => unitLabel(u)).join(', ')
      : 'Gruppo di preparazione:\n' + e.unita.map(u => '- ' + unitLabel(u)).join('\n');
  if (e.gruppi)
    return e.gruppi
      .map((g, i) => {
        const r = g.unita.find(u => uk(u) === g.resp),
          us = r ? [r, ...g.unita.filter(u => u !== r)] : g.unita;
        const lab = u => (u === r ? unitLabel(u) + ' [ref.]' : unitLabel(u));
        if (cmp) return `Gruppo ${i + 1}: ` + us.map(lab).join(', ');
        return `Gruppo ${i + 1}\n` + us.map(u => '- ' + lab(u)).join('\n');
      })
      .join('\n\n');
  return '';
}
const riindicizza = () => {
  S.byId = new Map(S.persone.map(p => [p.id, p]));
};
const ordina = () => {
  S.persone.sort(
    (a, b) =>
      a.cognome.localeCompare(b.cognome, 'it') ||
      a.nome.localeCompare(b.nome, 'it') ||
      (a.sesso < b.sesso ? 1 : -1)
  );
};
const nuovoId = () =>
  Math.max(
    S.persone.reduce((m, p) => Math.max(m, p.id), 0),
    ...(S.unite || []).map(r => +r.da || 0)
  ) + 1; /* un identificativo unito non si riusa */
const nuovaCoppia = () => S.persone.reduce((m, p) => Math.max(m, p.coppiaId || 0), 0) + 1;
/* Email della singolo fratello (v0.49): spazi tolti, minuscole. Il controllo del formato avvisa ma non blocca. Non è un dato comune ai coniugi. */
const normEmail = s =>
  String(s == null ? '' : s)
    .replace(/\s+/g, '')
    .toLowerCase();
const emailOk = s => !s || /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(s);
/* v0.72.2: altri nomi di battesimo («Laura Maria» → nome «Laura», altri nomi «Maria»; «Agata (Irene)» → «Agata», «Irene»).
   Gli altri nomi si salvano e servono a riconoscere il fratello (ricerca, doppioni, recupero dello storico): non si mostrano mai. */
function separaNome(s) {
  const al = [];
  let b = String(s || '')
    .replace(/\(([^)]*)\)/g, (_, a) => {
      if (a.trim()) al.push(a.trim());
      return ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
  const w = b.split(' ').filter(Boolean);
  return [w[0] || '', [...w.slice(1), ...al].join(' ')];
}
function normP(p) {
  p.nome = String(p.nome || '');
  p.nome2 = String(p.nome2 || '').trim();
  /* v0.93: nome breve e nome di coppia scritti a mano (vuoti = automatici) */
  p.nb = String(p.nb || '')
    .trim()
    .slice(0, 60);
  p.nc = String(p.nc || '')
    .trim()
    .slice(0, 80);
  p.cognome = String(p.cognome || '');
  p.sesso = p.sesso === 'F' ? 'F' : p.sesso === 'M' ? 'M' : '';
  p.tel = String(p.tel || '');
  p.email = normEmail(p.email);
  p.nasc = String(p.nasc || '').trim();
  p.indirizzo = String(p.indirizzo || '');
  p.ruoli = Object.assign(ruoliVuoti(), p.ruoli || {});
  Object.keys(p.ruoli).forEach(k => {
    p.ruoli[k] = !!p.ruoli[k];
  });
  {
    let lv = +p.livello;
    if (![-1, 0, 1, 2, 3, 4].includes(lv)) lv = 3;
    if (p.raro) lv = Math.min(lv, 2);
    if (p.stato === 'perso') {
      lv = -1;
      MIGR.perso++;
    } else if (p.stato === 'padre') {
      lv = 0;
      MIGR.padre++;
    }
    p.livello = lv;
    delete p.raro;
    delete p.stato;
  }
  ['casa', 'auto', 'escludi', 'forza', 'idoneo'].forEach(k => {
    p[k] = !!p[k];
  });
  p.dispS = p.dispS !== false;
  p.dispM = p.dispM !== false;
  p.ciclo = p.ciclo ? 1 : 0;
  p.carismaNota = String(p.carismaNota || '');
  p.figli = String(p.figli || '');
  p.prec = Math.max(0, Math.round(+p.prec || 0));
  p.lat = typeof p.lat === 'number' ? p.lat : null;
  p.lng = typeof p.lng === 'number' ? p.lng : null;
  p.coppiaId = p.coppiaId == null ? null : +p.coppiaId;
  p.id = +p.id;
  return p;
}
/* I dati comuni a una coppia (casa, auto, indirizzo, figli, frequenza, flag) sono resi uguali per i due coniugi; il cognome è quello del marito. */
const COMUNI = ['indirizzo', 'lat', 'lng', 'figli', 'nc'];
const sessoOk = (p, v) => !famDi(p).ps.some(q => q !== p && q.sesso === v);
/* Sesso (v0.52): nella coppia è sempre indicato e opposto a quello del coniuge (cambiandone uno si adegua l'altro);
   per il singolo va dichiarato e può restare «non indicato» (''). Restituisce false se il valore non è ammesso. */
function impostaSesso(p, v) {
  v = v === 'F' ? 'F' : v === 'M' ? 'M' : '';
  const c = partner(p);
  if (c) {
    if (!v) {
      toast('In una coppia il sesso è sempre indicato: marito uomo, moglie donna.');
      return false;
    }
    p.sesso = v;
    c.sesso = v === 'M' ? 'F' : 'M';
    return true;
  }
  p.sesso = v;
  return true;
}
const coppieStessoSesso = () =>
  famiglie().filter(f => f.ps.length === 2 && f.ps[0].sesso && f.ps[0].sesso === f.ps[1].sesso);
function sincronizzaCoppie() {
  let n = 0;
  famiglie().forEach(f => {
    if (f.ps.length < 2) return;
    const a = f.ps[0];
    {
      const [x, y] = f.ps.slice().sort((p, q) => p.id - q.id);
      if (!x.sesso && !y.sesso) {
        x.sesso = 'M';
        y.sesso = 'F';
        n++;
      } else if (!x.sesso) {
        x.sesso = y.sesso === 'M' ? 'F' : 'M';
        n++;
      } else if (!y.sesso) {
        y.sesso = x.sesso === 'M' ? 'F' : 'M';
        n++;
      }
    }
    const si = f.ps.find(p => p.indirizzo);
    if (si && !a.indirizzo) {
      a.indirizzo = si.indirizzo;
      a.lat = si.lat;
      a.lng = si.lng;
    }
    const sf = f.ps.find(p => p.figli);
    if (sf && !a.figli) a.figli = sf.figli;
    const sn = f.ps.find(p => p.nc);
    if (sn && !a.nc) a.nc = sn.nc;
    const c = { casa: f.ps.some(p => p.casa), auto: f.ps.some(p => p.auto) };
    f.ps.forEach(p => {
      if (p !== a) {
        COMUNI.forEach(k => {
          if (p[k] !== a[k]) {
            p[k] = a[k];
            n++;
          }
        });
      }
      Object.assign(p, c);
    });
    RUOLI_COPPIA.forEach(k => {
      const v = f.ps.some(p => p.ruoli[k]);
      f.ps.forEach(p => {
        if (!!p.ruoli[k] !== v) {
          p.ruoli[k] = v;
          n++;
        }
      });
    });
  });
  return n;
}
function unicitaRuoli() {
  let n = 0;
  ['resp', 'vice'].forEach(k => {
    S.persone
      .filter(p => p.ruoli[k])
      .slice(1)
      .forEach(p => {
        p.ruoli[k] = false;
        n++;
      });
  });
  return n;
}
const contenuto = () =>
  JSON.stringify({
    p: S.persone,
    l: S.luoghi,
    u: S.unite,
    x: S.respinti,
    s: S.storico,
    o: S.impost.orari,
    m: S.impost.mesi,
    g: S.impost.regCiclo,
    c: S.impost.comunita,
    n: S.impost.inc,
    f: S.impost.descFmt,
    nb: S.impost.nomiBrevi !== false,
    k: S.impost.calStile || {},
    b: normComp(S.impost.comp),
    d: normDash(S.impost.dash),
    r: S.registro.filter(x => x.tipo !== 'file'),
    z: serieFile(),
    y: bozzeFile(),
    q: pauseFile(),
    j: modelliFile()
  });
const SW_VER = '0.99.1',
  SW_DATA = '20/12/2026';
const datiFile = () => (
  (G.migraPend = false),
  {
    versione: 4,
    sw: SW_VER,
    comunita: S.impost.comunita,
    aggiornato: new Date().toISOString(),
    persone: S.persone,
    luoghi: S.luoghi,
    unite: S.unite,
    respinti: S.respinti,
    storico: S.storico,
    impost: {
      orari: S.impost.orari,
      mesi: S.impost.mesi,
      regCiclo: S.impost.regCiclo,
      inc: S.impost.inc,
      descFmt: S.impost.descFmt,
      nomiBrevi: S.impost.nomiBrevi !== false,
      calStile: S.impost.calStile || {},
      comp: normComp(S.impost.comp),
      dash: normDash(S.impost.dash)
    },
    registro: S.registro.slice(-500),
    serie: serieFile(),
    bozze: bozzeFile(),
    pause: pauseFile(),
    modelli: modelliFile()
  }
);
/* v0.63: fratelli uniti (id eliminato → id conservato) e coppie dichiarate diverse. Campi facoltativi: i file precedenti si aprono con elenchi vuoti. */
function normUnite(a) {
  const m = new Map();
  (Array.isArray(a) ? a : []).forEach(r => {
    if (r && Number.isFinite(+r.da) && Number.isFinite(+r.a) && +r.da !== +r.a)
      m.set(+r.da, { da: +r.da, a: +r.a });
  });
  return [...m.values()];
}
function normRespinti(a) {
  return [
    ...new Set(
      (Array.isArray(a) ? a : [])
        .map(k => {
          const m = /^(\d+)-(\d+)$/.exec(String(k));
          return m && m[1] !== m[2] ? Math.min(+m[1], +m[2]) + '-' + Math.max(+m[1], +m[2]) : null;
        })
        .filter(Boolean)
    )
  ];
}
function caricaDati(j) {
  G.fitt = false;
  MIGR.perso = 0;
  MIGR.padre = 0;
  const vecchio = (+j.versione || 1) < 3;
  let riall = 0;
  S.persone = (j.persone || []).map(p => {
    if (vecchio && p && !p.stato && (+p.livello === 0 || +p.livello === -1)) {
      p.livello = -1 - +p.livello;
      riall++;
    }
    return normP(p);
  });
  const lu = j.luoghi || (j.impost && j.impost.luoghi) || [];
  S.luoghi = lu.map((l, i) => ({
    id: +l.id || i + 1,
    nome: String(l.nome || ''),
    ind: String(l.ind || ''),
    lat: typeof l.lat === 'number' ? l.lat : null,
    lng: typeof l.lng === 'number' ? l.lng : null,
    casa: l.casa === true /* v0.79.1: luogo «Case dei fratelli», senza indirizzo */
  }));
  const casaMig = luoghiCasaNorm(S.luoghi); /* v0.84: «Nelle case» sempre presente */
  S.unite = normUnite(j.unite);
  S.respinti = normRespinti(j.respinti);
  S.storico = normStorico(j.storico); /* v0.66, schema 4: i file precedenti non hanno lo storico */
  const im = j.impost || {};
  if (im.orari) S.impost.orari = Object.assign({}, S.impost.orari, im.orari);
  if (im.regCiclo) S.impost.regCiclo = im.regCiclo;
  if (im.inc) S.impost.inc = normInc(im.inc);
  if (im.descFmt) S.impost.descFmt = im.descFmt === 'compatto' ? 'compatto' : 'esteso';
  S.impost.nomiBrevi = im.nomiBrevi !== false; /* v0.93: i file precedenti: accesa */
  S.impost.dash = normDash(
    im.dash
  ); /* v0.69: impostazioni della Dashboard; i file precedenti: valori predefiniti */
  S.impost.comp = normComp(
    im.comp
  ); /* v0.67.7: compleanni nel calendario della comunità; i file precedenti: spenta */
  S.impost.calStile = normCalStile(
    im.calStile
  ); /* v0.67.6: colori e simboli per tipo; i file precedenti usano i predefiniti */
  if (im.mesi) S.impost.mesi = clampMesi(im.mesi);
  else if (im.finestra) S.impost.mesi = { mese: 3, anno: 12, sempre: 1200 }[im.finestra] || 12;
  if (j.comunita) S.impost.comunita = String(j.comunita);
  S.registro = Array.isArray(j.registro)
    ? j.registro
        .filter(x => x && x.m)
        .map(x => ({ t: x.t, tipo: x.tipo || 'sistema', m: String(x.m) }))
    : [];
  ordina();
  riindicizza();
  unicitaRuoli();
  sincronizzaCoppie();
  if (S.srt === 'ser') {
    S.srt = 'sab';
    S.mode = 'sab';
    S.sing = null;
  }
  S.serie = serieDaDati(
    normSerie(j.serie),
    true
  ); /* v0.67.3: serie in corso; i file precedenti non l'hanno */
  S.bozze = normBozze(j.bozze); /* v0.78: bozze dei sorteggi; i file precedenti non le hanno */
  S.pause = normPause(j.pause); /* v0.82: giorni senza incontro; i file precedenti non li hanno */
  S.modelli = normModelli(
    j.modelli,
    S.impost.calStile
  ); /* v0.84: modelli di evento; i file precedenti hanno solo i predefiniti */
  if (casaMig && lu.length)
    registra('sistema', 'Luogo «Nelle case» aggiunto o rinominato (v0.84).');
  if (+j.rev) G.rev = +j.rev;
  LS.s('impost', S.impost);
  aggInc();
  resetDH();
  if (riall) {
    const t = `Aggiornamento dello schema dati (versione 3): la scala Frequenza ora pone «Ha lasciato» sotto «Salito al Padre». ${riall} fratelli riallineati; le classificazioni restano invariate. Salvare per completare la conversione.`;
    G.migraPend = true;
    registra('sistema', t);
    setTimeout(() => toast(t), 600);
  }
  {
    const ss = coppieStessoSesso();
    if (ss.length) {
      const t = `${ss.length} ${ss.length === 1 ? 'coppia è formata' : 'coppie sono formate'} da due fratelli dello stesso sesso (${ss.slice(0, 3).map(unitLabelF).join('; ')}${ss.length > 3 ? '…' : ''}). Verificare il sesso nell\'Elenco oppure separare la coppia.`;
      registra('sistema', t);
      setTimeout(() => toast(t), 900);
    }
  }
  if (MIGR.perso || MIGR.padre) {
    const t = `Conversione dello Stato in Frequenza: ${MIGR.perso} «persi» diventano «Ha lasciato», ${MIGR.padre} «saliti al Padre» diventano «Salito al Padre». Verificare nell'Elenco e salvare.`;
    registra('sistema', t);
    setTimeout(() => toast(t), 600);
  }
}
function init(demo) {
  if (S.srt === 'ser') {
    S.srt = 'sab';
    S.mode = 'sab';
    S.sing = null;
  }
  S.serie = null;
  if (demo) {
    const d = genera(typeof demo === 'number' ? demo : 70);
    S.persone = d.persone.map(normP);
    sincronizzaCoppie();
    S.luoghi = JSON.parse(JSON.stringify(LUOGHI0));
    S.unite = [];
    S.respinti = [];
    S.storico = [];
    S.registro = [];
    S.bozze = [];
    S.pause = [];
    luoghiCasaNorm(S.luoghi);
    S.modelli = normModelli([]);
    riindicizza();
    S.eventi = d.eventi;
    S.eventi.forEach(e => {
      e.descrizione = testoStruttura(e);
      evStileLocale(e);
    });
    stRecupera(S.eventi, true);
  } else {
    S.persone = [];
    S.luoghi = [];
    S.unite = [];
    S.respinti = [];
    S.storico = [];
    S.registro = [];
    S.bozze = [];
    S.pause = [];
    luoghiCasaNorm(S.luoghi);
    S.modelli = normModelli([]);
    riindicizza();
    S.eventi = [];
  }
  Object.assign(G, {
    fileId: null,
    fileName: '',
    fileMod: null,
    origine: null,
    rev: 1,
    ora: '',
    fitt: !!demo
  });
  resetDH();
  G.snap = contenuto();
}
/* ---- Registro e cronologia delle modifiche ---- */
let DH = { u: [], r: [], cur: '', ch: null, t: 0 };
const statoDati = () =>
  JSON.stringify({ p: S.persone, l: S.luoghi, u: S.unite, r: S.respinti, s: S.storico });
function resetDH() {
  DH = { u: [], r: [], cur: statoDati(), ch: null, t: 0 };
  aggiornaUndo();
  try {
    geoBase();
  } catch (e) {}
  try {
    unBase();
  } catch (e) {}
}
function registra(tipo, m) {
  S.registro.push({ t: new Date().toISOString(), tipo, m });
  if (S.registro.length > 1000) S.registro.splice(0, S.registro.length - 1000);
}
function modificato(desc, chiave) {
  Mappa.sporca = true;
  const n = statoDati();
  if (n !== DH.cur) {
    const t = Date.now();
    if (!(chiave && DH.ch === chiave && t - DH.t < 2500)) {
      DH.u.push({ s: DH.cur, d: desc || 'Modifica' });
      if (DH.u.length > 100) DH.u.shift();
      registra('dati', desc || 'Modifica');
    }
    DH.r = [];
    DH.cur = n;
    DH.ch = chiave || null;
    DH.t = t;
  }
  aggiornaIndicatore();
  aggiornaUndo();
  try {
    geoOsserva();
  } catch (e) {}
  try {
    unOsserva();
  } catch (e) {}
  try {
    portaleProgramma(); /* v0.78.1: nomi e frequenza dei fratelli nel portale; scrive solo se il contenuto cambia */
  } catch (e) {}
}
function applicaStato(s) {
  const o = JSON.parse(s),
    ids = new Set(S.persone.map(p => p.id));
  S.persone = o.p;
  S.luoghi = o.l;
  S.unite = o.u || [];
  S.respinti = o.r || [];
  S.storico = o.s || [];
  riindicizza();
  try {
    geoBase();
  } catch (e) {}
  try {
    unBase();
    unRimappaTutti();
    unAvviso();
  } catch (e) {}
  if (o.p.length !== ids.size || o.p.some(p => !ids.has(p.id))) {
    S.board = { sab: null, mar: null };
    serieAzzera();
    S.hist = { sab: { u: [], r: [] }, mar: { u: [], r: [] } };
    S.lock.clear();
    S.sel = null;
  }
  if (!S.byId.has(S.selId)) S.selId = null;
  Mappa.sporca = true;
  rendiFratelli();
  rendiDettaglio();
  rendiLuoghi();
  rendiMapLista();
  rendiBoard('sab');
  rendiBoard('mar');
  try {
    portaleProgramma(); /* v0.78.1 */
  } catch (e) {}
}
function annullaDati() {
  if (!DH.u.length) return;
  const e = DH.u.pop();
  DH.r.push({ s: DH.cur, d: e.d });
  DH.cur = e.s;
  DH.ch = null;
  applicaStato(e.s);
  registra('dati', 'Annullato: ' + e.d);
  aggiornaIndicatore();
  aggiornaUndo();
  toast('Annullato: ' + e.d);
}
function ripetiDati() {
  if (!DH.r.length) return;
  const e = DH.r.pop();
  DH.u.push({ s: DH.cur, d: e.d });
  DH.cur = e.s;
  DH.ch = null;
  applicaStato(e.s);
  registra('dati', 'Ripetuto: ' + e.d);
  aggiornaIndicatore();
  aggiornaUndo();
  toast('Ripetuto: ' + e.d);
}
function aggiornaUndo() {
  const u = $('#f-undo'),
    r = $('#f-redo');
  if (!u) return;
  u.disabled = !DH.u.length;
  r.disabled = !DH.r.length;
  u.title = DH.u.length ? 'Annulla: ' + DH.u[DH.u.length - 1].d : 'Nessuna modifica da annullare';
  r.title = DH.r.length ? 'Ripeti: ' + DH.r[DH.r.length - 1].d : 'Nessuna modifica da ripetere';
}
const salvaImp = c => {
  LS.s('impost', S.impost);
  if (c !== false) modificato('Impostazioni modificate', 'imp');
};

const famiglieAttive = () => famiglie().filter(f => f.ps.some(attiva));
