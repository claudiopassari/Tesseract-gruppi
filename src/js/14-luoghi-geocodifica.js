/* ---- Luoghi degli incontri ---- */
function rendiLuoghi() {
  const b = $('#m-luoghi');
  if (!b) return;
  b.innerHTML =
    S.luoghi
      .map(l =>
        l.casa
          ? `<div class="lu" data-id="${l.id}"><div class="inl" style="align-items:center"><input type="text" data-c="nome" value="${esc(l.nome)}" placeholder="Nome del luogo"></div><small class="mut">Incontri nelle case: senza indirizzo e senza posizione sulla mappa; la casa si scrive nell'evento. Il luogo c'è sempre e non si elimina.</small></div>`
          : `<div class="lu${S.mapSel === 'L' + l.id ? ' sel' : ''}" data-id="${l.id}"><div class="inl" style="align-items:center"><input type="text" data-c="nome" value="${esc(l.nome)}" placeholder="Nome del luogo"><button class="btn gh sm" data-vai="1" title="Mostra sulla mappa" style="flex:none"${l.lat == null ? ' disabled' : ''}>${ic('map', 's')}</button><button class="btn gh sm" data-del="1" aria-label="Rimuovi il luogo" style="flex:none">${ic('x', 's')}</button></div><input type="text" data-c="ind" value="${esc(l.ind)}" placeholder="Indirizzo"><small class="mut">${l.lat == null ? (l.ind ? 'senza posizione: usare «Georeferenzia indirizzi»' : 'indirizzo mancante') : 'posizionato sulla mappa'}</small></div>`
      )
      .join('') ||
    '<div class="mut" style="font-size:.84rem;margin-bottom:.4rem">Nessun luogo inserito.</div>';
}
$('#m-luoghi').addEventListener('input', e => {
  const t = e.target,
    r = t.closest('.lu');
  if (!r || !t.dataset.c) return;
  const l = S.luoghi.find(x => x.id === +r.dataset.id);
  if (!l) return;
  l[t.dataset.c] = t.value;
  if (t.dataset.c === 'ind') {
    l.lat = l.lng = null;
  }
  modificato("Luogo d'incontro modificato: " + (l.nome || 'senza nome'), 'L' + l.id + t.dataset.c);
});
$('#m-luoghi').addEventListener('change', e => {
  if (e.target.dataset.c === 'ind') {
    Mappa.sporca = true;
    rendiLuoghi();
    rendiMapLista();
    Mappa.mostra();
  }
});
$('#m-luoghi').addEventListener('click', e => {
  const r = e.target.closest('.lu');
  if (!r) return;
  const l = S.luoghi.find(x => x.id === +r.dataset.id);
  if (!l) return;
  if (e.target.closest('[data-vai]')) selFam('L' + l.id, true);
  else if (e.target.closest('[data-del]') && !l.casa) {
    S.luoghi = S.luoghi.filter(x => x !== l);
    if (S.mapSel === 'L' + l.id) S.mapSel = null;
    modificato("Luogo d'incontro eliminato: " + (l.nome || 'senza nome'));
    Mappa.sporca = true;
    rendiLuoghi();
    Mappa.mostra();
  }
});
$('#m-luogo-add').addEventListener('click', () => {
  const l = {
    id: S.luoghi.reduce((m, x) => Math.max(m, x.id), 0) + 1,
    nome: '',
    ind: '',
    lat: null,
    lng: null,
    casa: false
  };
  S.luoghi.push(l);
  modificato("Luogo d'incontro aggiunto");
  rendiLuoghi();
  const i = $(`#m-luoghi .lu[data-id="${l.id}"] input`);
  if (i) i.focus();
});
$('#m-luogo-casa').addEventListener('click', () => {
  if (!luogoCasaAggiungi()) return;
  rendiLuoghi();
});
/* ---- v0.62: georeferenziazione. Si invia solo il testo dell'indirizzo, mai i nomi. Il testo dell'indirizzo non si modifica mai:
   si scrivono solo le coordinate. Nessun filtro di area: si preferisce l'Italia, poi si cerca ovunque. ---- */
const GEO_TIT = {
  rete: 'Georeferenziazione dei contatti interrotta per mancanza di rete',
  troppe: 'Georeferenziazione dei contatti interrotta: troppe richieste al servizio',
  chiave: 'Georeferenziazione dei contatti interrotta: chiave del servizio non valida'
};
function geoErr(tipo, m) {
  const x = new Error(m || GEO_TIT[tipo] || 'Errore del servizio di georeferenziazione');
  x.fatale = !!GEO_TIT[tipo];
  x.tipo = tipo;
  return x;
}
async function geoGet(u) {
  if (navigator.onLine === false) throw geoErr('rete');
  let r;
  try {
    r = await fetch(u);
  } catch (e) {
    throw geoErr('rete');
  }
  if (r.status === 401 || r.status === 403) throw geoErr('chiave');
  if (r.status === 429) throw geoErr('troppe');
  if (!r.ok) throw geoErr('http', 'Errore ' + r.status);
  return r.json();
}
const geoNorm = s =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
/* Scompone un indirizzo italiano: via, civico (12, 12/A, 12 B), resto (CAP, comune). «Via 4 Novembre» non ha civico. */
function geoParti(ind) {
  const s = String(ind || '')
      .replace(/\b(?:nr?\.?|n°|num\.?)\s*(?=\d)/gi, '')
      .replace(/\s+/g, ' ')
      .trim(),
    seg = s
      .split(',')
      .map(x => x.trim())
      .filter(Boolean);
  if (!seg.length) return { via: '', civ: '', resto: '' };
  let a = seg[0],
    resto = seg.slice(1),
    civ = '';
  const mc = /^(.*?)\s+(\d{5}\b.*)$/.exec(a);
  if (mc && /[a-zà-ÿ]/i.test(mc[1])) {
    a = mc[1];
    resto = [mc[2], ...resto];
  }
  const C = '(\\d{1,4}(?:\\s?[\\/-]?\\s?[a-z](?![a-zà-ÿ]))?)',
    m = new RegExp('^(.*\\D)\\s+' + C + '$', 'i').exec(a);
  if (m && /[a-zà-ÿ]/i.test(m[1])) {
    a = m[1].trim();
    civ = m[2];
  } else if (resto.length && !/^\d{5}\b/.test(resto[0])) {
    const n = new RegExp('^' + C + '(?:\\s+(.*))?$', 'i').exec(resto[0]);
    if (n) {
      civ = n[1];
      resto = [(n[2] || '').replace(/^[-–]\s*/, ''), ...resto.slice(1)].filter(Boolean);
    }
  }
  return { via: a, civ: civ.replace(/[\s\/-]/g, '').toUpperCase(), resto: resto.join(', ') };
}
/* v0.92.2: città e CAP dal resto dell'indirizzo («20139 Milano», «Milano (MI)»), per la ricerca strutturata. */
function geoCitta(resto) {
  const s = String(resto || ''),
    cap = (/\b(\d{5})\b/.exec(s) || [])[1] || '',
    cit =
      s
        .split(',')
        .map(x =>
          x
            .replace(/\b\d{5}\b/, '')
            .replace(/\(\s*[a-z]{2}\s*\)/i, '')
            .replace(/\s+/g, ' ')
            .trim()
        )
        .find(x => /[a-zà-ÿ]/i.test(x)) || '';
  return { cap, cit };
}
/* Una ricerca presso il servizio scelto: {lat,lng,civ,via,cit} oppure null. it: solo Italia.
   q testo libero, oppure (v0.92.2) {via, civ, cap, cit}: ricerca strutturata di Nominatim, più affidabile sui civici. */
async function geoCerca(q, it) {
  const m = S.impost.mappa,
    k = encodeURIComponent(m.chiave || ''),
    so = q && typeof q === 'object',
    e = encodeURIComponent(so ? [q.via + ' ' + q.civ, q.cap + ' ' + q.cit].join(', ') : q);
  if (m.fornitore === 'geoapify' && m.chiave) {
    const j = await geoGet(
      `https://api.geoapify.com/v1/geocode/search?text=${e}${it ? '&filter=countrycode:it' : ''}&limit=1&format=json&apiKey=${k}`
    );
    const x = j.results && j.results[0];
    return x
      ? {
          lat: x.lat,
          lng: x.lon,
          civ: x.housenumber || '',
          via: x.street || '',
          cit: x.city || x.town || x.village || ''
        }
      : null;
  }
  if (m.fornitore === 'maptiler' && m.chiave) {
    const j = await geoGet(
      `https://api.maptiler.com/geocoding/${e}.json?${it ? 'country=it&' : ''}limit=1&key=${k}`
    );
    const x = j.features && j.features[0];
    return x
      ? { lat: x.center[1], lng: x.center[0], civ: x.address || '', via: x.text || '', cit: '' }
      : null;
  }
  /* v0.92.2: risultati in italiano («Milano», non «Milan»), qualunque sia la lingua del browser */
  const par = so
    ? `street=${encodeURIComponent(q.civ + ' ' + q.via)}${q.cit ? '&city=' + encodeURIComponent(q.cit) : ''}${q.cap ? '&postalcode=' + q.cap : ''}`
    : `q=${e}`;
  const j = await geoGet(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=it${it ? '&countrycodes=it' : ''}&${par}`
  );
  const x = Array.isArray(j) && j[0];
  if (!x) return null;
  const a = x.address || {};
  return {
    lat: +x.lat,
    lng: +x.lon,
    civ: a.house_number || '',
    via: a.road || a.pedestrian || a.square || a.footway || a.path || '',
    cit: a.city || a.town || a.village || a.municipality || ''
  };
}
const geoKm = (a, b) =>
  Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180)) * 111.2;
/* Il servizio ha trovato la via ma non il civico: posizione stimata dai civici vicini della stessa via (Photon, dati OpenStreetMap),
   sullo stesso lato (pari o dispari), interpolando tra il precedente e il successivo. null se non ci sono civici vicini. */
async function geoStima(r, P) {
  const n = parseInt(P.civ, 10);
  if (!n || !r.via) return null;
  const q = encodeURIComponent([r.via, P.civ, r.cit].filter(Boolean).join(' '));
  const j = await geoGet(`https://photon.komoot.io/api/?q=${q}&limit=30&lat=${r.lat}&lon=${r.lng}`),
    nv = geoNorm(r.via);
  const pts = (j.features || [])
    .map(f => {
      const p = f.properties || {},
        h = parseInt(p.housenumber, 10),
        c = f.geometry && f.geometry.coordinates;
      /* v0.92.2: la città non si confronta più (un servizio può scrivere «Milan», l'altro «Milano»):
         bastano la stessa via e la distanza entro 3 km */
      if (!h || !c || geoNorm(p.street) !== nv) return null;
      return {
        h,
        civ: String(p.housenumber)
          .replace(/[\s\/-]/g, '')
          .toUpperCase(),
        lat: c[1],
        lng: c[0]
      };
    })
    .filter(x => x && geoKm(x, r) < 3);
  if (!pts.length) return null;
  const es = pts.find(x => x.civ === P.civ) || pts.find(x => x.h === n && !/\D/.test(P.civ));
  if (es) return { lat: es.lat, lng: es.lng, prec: 'civico' };
  const lato = pts.filter(x => x.h % 2 === n % 2),
    L = lato.length ? lato : pts;
  const lo = L.filter(x => x.h < n).sort((a, b) => b.h - a.h)[0],
    hi = L.filter(x => x.h > n).sort((a, b) => a.h - b.h)[0];
  if (lo && hi && hi.h !== lo.h) {
    const t = (n - lo.h) / (hi.h - lo.h);
    return {
      lat: lo.lat + (hi.lat - lo.lat) * t,
      lng: lo.lng + (hi.lng - lo.lng) * t,
      prec: 'stima'
    };
  }
  const v = lo || hi;
  return { lat: v.lat, lng: v.lng, prec: 'stima' };
}
/* v0.95: Comune di Milano. OpenStreetMap non ha molti civici di Milano; lo stradario ufficiale del Comune (dataset ds634
   «Numeri civici coordinate», licenza CC BY 2.5 IT) li ha tutti, con le coordinate. Si interroga per via e numero con l'API CKAN
   del portale open data (lettura dal browser consentita). Si invia solo il nome della via e il numero. */
const GEO_MI = 'https://dati.comune.milano.it/api/3/action/',
  GEO_MI_DS = 'ds634-numeri-civici-coordinate',
  GEO_MI_TIPI = {
    via: 'VIA',
    v: 'VIA',
    viale: 'VIALE',
    vle: 'VIALE',
    corso: 'CORSO',
    cso: 'CORSO',
    piazza: 'PIAZZA',
    pza: 'PIAZZA',
    pzza: 'PIAZZA',
    p: 'PIAZZA',
    piazzale: 'PIAZZALE',
    ple: 'PIAZZALE',
    largo: 'LARGO',
    lgo: 'LARGO',
    vicolo: 'VICOLO',
    vic: 'VICOLO',
    strada: 'STRADA',
    alzaia: 'ALZAIA',
    bastioni: 'BASTIONI',
    galleria: 'GALLERIA',
    passaggio: 'PASSAGGIO',
    piazzetta: 'PIAZZETTA',
    foro: 'FORO',
    ripa: 'RIPA',
    cavalcavia: 'CAVALCAVIA',
    sottopasso: 'SOTTOPASSO'
  },
  /* parole che lo stradario scrive in modo diverso o omette («Corso di Porta Romana» → «DI PORTA ROMANA», «Via privata …») */
  GEO_MI_VUOTE = new Set([
    'di',
    'del',
    'della',
    'dello',
    'dei',
    'degli',
    'delle',
    'da',
    'dal',
    'dalla',
    'de',
    'd',
    'l',
    'la',
    'il',
    'lo',
    'le',
    'gli',
    'i',
    'e',
    'privata'
  ]);
let GEO_MI_RIS = null,
  GEO_MI_KO = false;
/* L'indirizzo è nel Comune di Milano: città «Milano» (non «Milano 2», non un'altra città con CAP 201xx), oppure CAP 201xx senza città. */
function geoMiDentro(C) {
  const c = geoNorm(C.cit);
  return c ? c === 'milano' || c === 'milan' : /^201\d\d$/.test(C.cap);
}
/* Via scomposta: tipo dello stradario (VIA, VIALE…) e parole del nome in maiuscolo, senza accenti né preposizioni. */
function geoMiVia(via) {
  /* abbreviazioni del tipo con il punto («P.za», «V.le», «C.so»): il punto si toglie solo nella prima parola */
  const t = String(via || '').trim(),
    i = t.search(/\s/),
    a = i < 0 ? t : t.slice(0, i),
    w = geoNorm(a.replace(/\./g, '') + ' ' + (i < 0 ? '' : t.slice(i)).replace(/[’'`.]/g, ' '))
      .split(' ')
      .filter(Boolean);
  let tipo = '';
  if (w.length > 1 && GEO_MI_TIPI[w[0]]) tipo = GEO_MI_TIPI[w.shift()];
  if (w[0] === 'privata') w.shift();
  /* lettere isolate («S. Ambrogio») non si cercano: restano le altre parole */
  const parole = w.filter(x => x.length > 1 && !GEO_MI_VUOTE.has(x)).map(x => x.toUpperCase());
  return { tipo, parole };
}
/* Identificativo della tabella dei civici: cambia a ogni aggiornamento del dataset, si legge dalla scheda e si tiene per la sessione. */
async function geoMiRisorsa() {
  if (GEO_MI_RIS) return GEO_MI_RIS;
  const j = await geoGet(GEO_MI + 'package_show?id=' + GEO_MI_DS),
    r =
      j &&
      j.success &&
      j.result &&
      (j.result.resources || []).find(x => x.datastore_active && /csv/i.test(x.format || ''));
  if (!r || !/^[0-9a-f-]{36}$/i.test(r.id)) return null;
  return (GEO_MI_RIS = r.id);
}
/* Posizione dallo stradario: civico esatto, altrimenti stima dai civici dello stesso lato (pari o dispari) della stessa via.
   null se la via non è nello stradario o non ha civici vicini. */
async function geoMilano(P) {
  const n = parseInt(P.civ, 10),
    V = geoMiVia(P.via);
  if (!n || !V.parole.length || V.parole.some(x => !/^[A-Z0-9]+$/.test(x))) return null;
  const id = await geoMiRisorsa();
  if (!id) return null;
  const q = c => `"${c}"`,
    dove = [`${q('NUMERO')} BETWEEN ${Math.max(0, n - 60)} AND ${n + 60}`].concat(
      V.parole.map(x => `${q('DESCRITTIVO')} LIKE '%${x}%'`)
    ),
    sql = `SELECT ${['TIPO', 'DESCRITTIVO', 'NUMERO', 'NUMEROCOMPLETO', 'LAT_WGS84', 'LONG_WGS84'].map(q).join(',')} FROM ${q(id)} WHERE ${dove.join(' AND ')} LIMIT 400`;
  const j = await geoGet(GEO_MI + 'datastore_search_sql?sql=' + encodeURIComponent(sql)),
    rs = ((j && j.result && j.result.records) || [])
      .map(r => ({
        via: String(r.DESCRITTIVO || ''),
        tipo: String(r.TIPO || '')
          .toUpperCase()
          .split(' ')[0],
        h: +r.NUMERO,
        civ: String(r.NUMEROCOMPLETO || '').toUpperCase(),
        lat: +r.LAT_WGS84,
        lng: +r.LONG_WGS84
      }))
      /* parole intere: «MONZA» non deve trovare «MONZAMBANO» */
      .filter(
        r =>
          r.h &&
          isFinite(r.lat) &&
          isFinite(r.lng) &&
          r.lat &&
          V.parole.every(x => r.via.split(/[^A-Z0-9]+/).includes(x))
      );
  /* tipo scritto (Via, Viale…) confrontato per intero; se nessuna via di quel tipo, si accetta il tipo dello stradario */
  const rt = V.tipo ? rs.filter(r => r.tipo === V.tipo) : [],
    rb = rt.length ? rt : rs;
  if (!rb.length) return null;
  /* più vie con le stesse parole («Via Monza», «Via Monzambano» già escluse; «Via Giovanni Rossi», «Via Rossi»): quella con meno
     parole in più; se restano due vie diverse, nessuna risposta (si prosegue con OpenStreetMap) */
  const extra = r =>
      r.via
        .split(/[^A-Z0-9]+/)
        .filter(x => x && !V.parole.includes(x) && !GEO_MI_VUOTE.has(x.toLowerCase())).length,
    nome = r => r.tipo + ' ' + r.via,
    min = Math.min(...rb.map(extra)),
    vie = new Set(rb.filter(r => extra(r) === min).map(nome));
  if (vie.size > 1) return null;
  const pts = rb.filter(r => vie.has(nome(r)));
  const es =
    pts.find(x => x.civ === P.civ) ||
    pts.find(x => x.h === n && !/\D/.test(P.civ) && x.civ === String(n));
  if (es) return { lat: es.lat, lng: es.lng, prec: 'civico' };
  const lato = pts.filter(x => x.h % 2 === n % 2);
  if (!lato.length) return null;
  const lo = lato.filter(x => x.h <= n).sort((a, b) => b.h - a.h)[0],
    hi = lato.filter(x => x.h > n).sort((a, b) => a.h - b.h)[0];
  if (lo && hi && hi.h !== lo.h) {
    const t = (n - lo.h) / (hi.h - lo.h);
    return {
      lat: lo.lat + (hi.lat - lo.lat) * t,
      lng: lo.lng + (hi.lng - lo.lng) * t,
      prec: 'stima'
    };
  }
  const v = lo || hi;
  return { lat: v.lat, lng: v.lng, prec: 'stima' };
}
/* Cascata (v0.95: a Milano prima lo stradario del Comune): indirizzo completo in Italia; v0.92.2: se manca il civico, ricerca strutturata (via e civico, CAP, città);
   poi ovunque; poi senza civico. att(): pausa tra due richieste allo stesso servizio.
   Risultato: {lat,lng,prec:'civico'|'stima'|'via'} oppure null. */
async function geocodifica(ind, att) {
  const P = geoParti(ind),
    sc = [P.via, P.resto].filter(Boolean).join(', '),
    C = geoCitta(P.resto),
    m = S.impost.mappa,
    str =
      P.civ && P.via && (C.cit || C.cap) && !(m.chiave && m.fornitore !== 'osm')
        ? { via: P.via, civ: P.civ, cap: C.cap, cit: C.cit }
        : null;
  /* v0.95: a Milano prima lo stradario del Comune; se non risponde o non trova la via, si prosegue con OpenStreetMap */
  if (P.civ && P.via && !GEO_MI_KO && geoMiDentro(C)) {
    try {
      const mi = await geoMilano(P);
      if (mi) return mi;
    } catch (e) {
      /* servizio del Comune non raggiungibile: per questa sessione solo OpenStreetMap (che segnala da sé la mancanza di rete) */
      GEO_MI_KO = true;
    }
  }
  const tent = [[ind, 0]];
  if (P.civ && sc && geoNorm(sc) !== geoNorm(ind)) tent.push([sc, 1], [sc, 0]);
  let r = await geoCerca(ind, 1);
  if (str && (!r || !r.civ)) {
    if (att) await att();
    const s = await geoCerca(str, 1);
    if (s && (s.civ || !r)) r = s;
  }
  for (const [q, it] of r ? [] : tent) {
    if (att) await att();
    r = await geoCerca(q, it);
    if (r) break;
  }
  if (!r) return null;
  if (r.civ || !P.civ) return { lat: r.lat, lng: r.lng, prec: r.civ ? 'civico' : 'via' };
  let s = null;
  try {
    s = await geoStima(r, P);
  } catch (e) {
    if (e.tipo === 'rete') throw e;
  }
  return s || { lat: r.lat, lng: r.lng, prec: 'via' };
}
/* ---- Coda in sottofondo: una sola per tutto il programma, un indirizzo alla volta. Parte da sola per gli indirizzi aggiunti o cambiati
   su questo dispositivo (non con i dati dimostrativi, non per quelli arrivati con la sincronizzazione). ---- */
const GQ = {
  q: [],
  on: false,
  ferma: null,
  fatti: 0,
  ris: [],
  vis: new Map(),
  t: 0,
  att: 1100,
  tot: { civico: 0, stima: 0, via: 0, ko: 0, scart: 0 }
};
const geoAuto = () => LS.g('geoAuto', true) !== false;
const geoLento = () => {
  const m = S.impost.mappa;
  return !(m.chiave && m.fornitore !== 'osm');
};
const geoPausa = () =>
  GQ.att && geoLento() ? new Promise(r => setTimeout(r, GQ.att)) : Promise.resolve();
/* Indirizzi noti: dopo un caricamento, una sincronizzazione o un annullamento non c'è nulla da accodare. */
function geoBase() {
  GQ.vis = new Map();
  S.persone.forEach(p => GQ.vis.set(p.id, p.indirizzo || ''));
  S.luoghi.forEach(l => GQ.vis.set('L' + l.id, l.ind || ''));
}
function geoInModifica() {
  const a = document.activeElement;
  return !!(a && a.matches && a.matches(AC_SEL));
}
function geoOsserva() {
  clearTimeout(GQ.t);
  GQ.t = setTimeout(() => geoScan(), 600);
}
/* Confronta gli indirizzi con quelli noti; accoda quelli nuovi o cambiati senza coordinate. forza: anche durante la scrittura. */
function geoScan(forza) {
  clearTimeout(GQ.t);
  if (!forza && geoInModifica()) return;
  const nuovi = new Map(),
    add = (ind, k, id) => {
      if (!String(ind).trim()) return;
      if (!nuovi.has(ind)) nuovi.set(ind, { ind, p: new Set(), l: new Set() });
      nuovi.get(ind)[k].add(id);
    };
  S.persone.forEach(p => {
    const v = p.indirizzo || '';
    if (GQ.vis.get(p.id) !== v) {
      GQ.vis.set(p.id, v);
      if (p.lat == null) add(v, 'p', p.id);
    }
  });
  S.luoghi.forEach(l => {
    const v = l.ind || '';
    if (GQ.vis.get('L' + l.id) !== v) {
      GQ.vis.set('L' + l.id, v);
      if (l.lat == null) add(v, 'l', l.id);
    }
  });
  if (!nuovi.size || G.fitt || !geoAuto()) return;
  geoAccoda([...nuovi.values()]);
  if (GQ.ferma) geoProgresso();
  else geoAvvia();
}
document.addEventListener('focusout', e => {
  if (e.target && e.target.matches && e.target.matches(AC_SEL)) geoOsserva();
});
function geoAccoda(l) {
  l.forEach(x => {
    const y = GQ.q.find(v => v.ind === x.ind && v !== GQ.cur);
    if (y) {
      x.p.forEach(i => y.p.add(i));
      x.l.forEach(i => y.l.add(i));
    } else GQ.q.push(x);
  });
}
function geoProgresso() {
  const n = GQ.q.length,
    tot = GQ.fatti + n,
    b = $('#m-geo');
  if (GQ.ferma && n)
    avviso('geo', {
      liv: 'avv',
      t: GEO_TIT[GQ.ferma] || GEO_TIT.rete,
      d: `${n} ${n === 1 ? 'indirizzo' : 'indirizzi'} in attesa.`,
      b: 'Riprova',
      fn: geoRiprendi
    });
  else if (GQ.on && n)
    avviso('geo', {
      liv: 'info',
      t: `Georeferenziazione dei contatti ${GQ.fatti + 1}/${tot}`,
      d: "Posizionamento sulla mappa degli indirizzi nuovi, in sottofondo: al servizio si invia solo l'indirizzo."
    });
  else avviso('geo');
  if (b) {
    b.disabled = GQ.on;
    if (GQ.on) b.textContent = `Georeferenziazione ${Math.min(GQ.fatti + 1, tot)}/${tot}…`;
  }
  if (!GQ.on) rendiMapLista();
}
function geoRiprendi() {
  GQ.ferma = null;
  if (!GQ.q.length) {
    geoProgresso();
    return;
  }
  geoAvvia();
}
async function geoAvvia() {
  if (GQ.on || GQ.ferma || !GQ.q.length) return;
  GQ.on = true;
  try {
    while (GQ.q.length) {
      const it = GQ.q[0];
      GQ.cur = it;
      geoProgresso();
      let r = null;
      try {
        r = await geocodifica(it.ind, geoPausa);
      } catch (e) {
        if (e.fatale) {
          GQ.ferma = e.tipo;
          GQ.cur = null;
          break;
        }
      }
      GQ.q.shift();
      GQ.cur = null;
      GQ.fatti++;
      if (r) GQ.ris.push({ it, r });
      else GQ.tot.ko++;
      if (GQ.ris.length >= 10) geoApplica();
      if (GQ.q.length) await geoPausa();
    }
  } finally {
    GQ.on = false;
    geoApplica();
    geoFine();
  }
}
/* Applica i risultati: solo se l'indirizzo è ancora quello inviato e senza coordinate. Una voce nel registro per gruppo di risultati. */
function geoApplica() {
  const rs = GQ.ris.splice(0);
  if (!rs.length) return;
  const c = { civico: 0, stima: 0, via: 0 };
  rs.forEach(({ it, r }) => {
    let ok = false;
    it.p.forEach(id => {
      const p = S.byId.get(id);
      if (!p || p.indirizzo !== it.ind || p.lat != null) return;
      famDi(p)
        .ps.filter(q => q.indirizzo === it.ind && q.lat == null)
        .forEach(q => {
          q.lat = r.lat;
          q.lng = r.lng;
        });
      ok = true;
    });
    it.l.forEach(id => {
      const l = S.luoghi.find(x => x.id === id);
      if (!l || l.ind !== it.ind || l.lat != null) return;
      l.lat = r.lat;
      l.lng = r.lng;
      ok = true;
    });
    if (ok) c[r.prec]++;
    else GQ.tot.scart++;
  });
  const n = c.civico + c.stima + c.via;
  Object.keys(c).forEach(k => {
    GQ.tot[k] += c[k];
  });
  if (!n) return;
  modificato(`Georeferenziazione dei contatti: ${geoDescr(c)}`, 'geo');
  Mappa.sporca = true;
  renderSicuro();
  if (S.tab === 'mappa') Mappa.mostra();
}
function geoDescr(c) {
  const n = c.civico + c.stima + c.via,
    p = [];
  if (c.stima) p.push(`${c.stima} ${c.stima === 1 ? 'stimata' : 'stimate'} dai civici vicini`);
  if (c.via) p.push(`${c.via} solo sulla via`);
  return `${n} ${n === 1 ? 'posizione trovata' : 'posizioni trovate'}${p.length ? ' (' + p.join(', ') + ')' : ''}`;
}
function geoFine() {
  if (GQ.ferma) {
    geoProgresso();
    return;
  }
  const t = GQ.tot,
    n = t.civico + t.stima + t.via;
  if (GQ.fatti && !GQ.q.length) {
    if (n || t.ko)
      toast(
        `Georeferenziazione dei contatti: ${geoDescr(t)}${t.ko ? `; ${t.ko} non ${t.ko === 1 ? 'trovato' : 'trovati'}` : ''}.`
      );
    GQ.fatti = 0;
    GQ.tot = { civico: 0, stima: 0, via: 0, ko: 0, scart: 0 };
  }
  geoProgresso();
}
/* Pulsante della mappa: accoda tutti gli indirizzi senza posizione, anche quelli non trovati prima, e riprende la coda ferma. */
function geocodificaMancanti() {
  const l = [];
  const add = (ind, k, id) => {
    let x = l.find(v => v.ind === ind);
    if (!x) {
      x = { ind, p: new Set(), l: new Set() };
      l.push(x);
    }
    x[k].add(id);
  };
  S.persone
    .filter(p => attiva(p) && p.lat == null && (p.indirizzo || '').trim())
    .forEach(p => add(p.indirizzo, 'p', p.id));
  S.luoghi.filter(x => x.lat == null && x.ind.trim()).forEach(x => add(x.ind, 'l', x.id));
  if (!l.length && !GQ.q.length) {
    toast('Tutti gli indirizzi hanno già una posizione.');
    return;
  }
  geoAccoda(l);
  GQ.ferma = null;
  geoAvvia();
}
$('#m-geo').addEventListener('click', geocodificaMancanti);
{
  const c = $('#i-geo');
  if (c) {
    c.checked = geoAuto();
    c.addEventListener('change', () => {
      LS.s('geoAuto', c.checked);
      toast(
        c.checked
          ? 'Georeferenziazione automatica attiva su questo dispositivo.'
          : 'Georeferenziazione automatica spenta: resta il pulsante «Georeferenzia indirizzi» della mappa.'
      );
    });
  }
}
/* ---- Suggerimenti per gli indirizzi: il testo digitato è inviato al servizio di geocodifica scelto in Impostazioni ---- */
const AC_SEL =
  '#m-luoghi input[data-c="ind"], #detail-body input[data-k="indirizzo"], #f-tab input[data-k="indirizzo"], #host input[data-ins="1"]';
const AC = { t: 0, n: 0, box: null, idx: -1, items: [], inp: null, sk: false };
function acChiudi() {
  clearTimeout(AC.t);
  AC.n++;
  if (AC.box) {
    AC.box.remove();
    AC.box = null;
  }
  AC.items = [];
  AC.idx = -1;
}
/* Centro dei contatti già posizionati: orienta i suggerimenti senza escludere nulla (prima l'Italia, poi il resto). */
function acCentro() {
  const l = [...S.persone, ...S.luoghi].filter(x => x.lat != null && x.lng != null);
  if (!l.length) return null;
  return {
    lat: l.reduce((s, x) => s + x.lat, 0) / l.length,
    lng: l.reduce((s, x) => s + x.lng, 0) / l.length
  };
}
async function acCerca(q) {
  const m = S.impost.mappa,
    k = encodeURIComponent(m.chiave || ''),
    e = encodeURIComponent(q),
    c = acCentro();
  const comp = (n, via, civ, cap, cit) =>
    [
      n && n !== via ? n : '',
      [via, civ].filter(Boolean).join(' '),
      [cap, cit].filter(Boolean).join(' ')
    ]
      .filter(Boolean)
      .join(', ');
  const get = async u => {
    const r = await fetch(u);
    if (!r.ok) throw new Error('ac ' + r.status);
    return r.json();
  };
  let l = [];
  if (m.fornitore === 'geoapify' && m.chiave) {
    const j = await get(
      `https://api.geoapify.com/v1/geocode/autocomplete?text=${e}&bias=${c ? `proximity:${c.lng},${c.lat}|` : ''}countrycode:it&limit=6&format=json&apiKey=${k}`
    );
    l = (j.results || []).map(x => ({
      t: comp(
        x.name && x.street ? x.name : '',
        x.street || x.name,
        x.housenumber,
        x.postcode,
        x.city || x.town || x.village
      ),
      lat: x.lat,
      lng: x.lon,
      it: x.country_code === 'it'
    }));
  } else if (m.fornitore === 'maptiler' && m.chiave) {
    const j = await get(
      `https://api.maptiler.com/geocoding/${e}.json?autocomplete=true&limit=6${c ? `&proximity=${c.lng},${c.lat}` : ''}&key=${k}`
    );
    l = (j.features || []).map(x => ({
      t: x.place_name || x.text,
      lat: x.center[1],
      lng: x.center[0],
      it: true
    }));
  } else {
    const j = await get(
      `https://photon.komoot.io/api/?q=${e}&limit=10${c ? `&lat=${c.lat}&lon=${c.lng}&location_bias_scale=0.5` : ''}`
    );
    l = (j.features || [])
      .filter(f => f.properties && f.geometry)
      .map(f => {
        const p = f.properties,
          via = p.street || (p.osm_key === 'highway' ? p.name : ''),
          nome = p.street ? p.name : p.osm_key === 'highway' ? '' : p.name;
        return {
          t: comp(nome, via, p.housenumber, p.postcode, p.city || p.district || p.county),
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          it: p.countrycode === 'IT'
        };
      });
  }
  const v = new Set();
  l = l.filter(x => x.t && !v.has(x.t) && v.add(x.t));
  return [...l.filter(x => x.it), ...l.filter(x => !x.it)].slice(0, 6);
}
/* Il civico scritto dal fratello non si perde: se il suggerimento scelto non lo ha, si reinserisce dopo la via. */
function acConCivico(dig, sug) {
  const P = geoParti(dig),
    Q = geoParti(sug);
  if (!P.civ || Q.civ || !Q.via) return null;
  return [Q.via + ' ' + P.civ, Q.resto].filter(Boolean).join(', ');
}
function acMostra(inp, l) {
  acChiudi();
  if (!l.length) return;
  AC.inp = inp;
  AC.items = l;
  const b = document.createElement('div');
  b.className = 'acbox';
  b.setAttribute('role', 'listbox');
  b.innerHTML =
    l
      .map((x, i) => `<button type="button" role="option" data-i="${i}">${esc(x.t)}</button>`)
      .join('') + '<div class="acfn">Suggerimenti da un servizio esterno di geocodifica</div>';
  document.body.appendChild(b);
  const r = inp.getBoundingClientRect(),
    w = Math.max(r.width, 260);
  b.style.width = w + 'px';
  b.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  let top = r.bottom + 4;
  if (top + b.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - b.offsetHeight - 4);
  b.style.top = top + 'px';
  b.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    const bt = ev.target.closest('button[data-i]');
    if (bt) acScegli(+bt.dataset.i);
  });
  AC.box = b;
}
function acScegli(i) {
  const x = AC.items[i],
    inp = AC.inp;
  if (!x || !inp) return;
  const cc = acConCivico(inp.value, x.t);
  if (inp.dataset.ins) inp._geo = cc ? null : { t: x.t, lat: x.lat, lng: x.lng };
  acChiudi();
  AC.sk = true;
  inp.value = cc || x.t;
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  if (cc && geoAuto()) {
    Mappa.sporca = true;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    AC.sk = false;
    return;
  } /* posizione del civico: la cerca la coda in sottofondo */
  const lu = inp.closest('.lu');
  if (lu) {
    const l = S.luoghi.find(v => v.id === +lu.dataset.id);
    if (l) {
      l.lat = x.lat;
      l.lng = x.lng;
    }
  } else if (!inp.dataset.ins) {
    const tr = inp.closest('tr[data-id]'),
      p0 = tr ? S.byId.get(+tr.dataset.id) : S.byId.get(S.selId);
    if (p0)
      famDi(p0).ps.forEach(p => {
        p.lat = x.lat;
        p.lng = x.lng;
      });
  }
  Mappa.sporca = true;
  inp.dispatchEvent(new Event('change', { bubbles: true }));
  AC.sk = false;
}
document.addEventListener('input', e => {
  const t = e.target;
  if (AC.sk || !(t instanceof HTMLInputElement) || !t.matches(AC_SEL)) return;
  clearTimeout(AC.t);
  const q = t.value.trim();
  if (q.length < 3) {
    acChiudi();
    return;
  }
  const my = ++AC.n;
  AC.t = setTimeout(async () => {
    try {
      const r = await acCerca(q);
      if (my !== AC.n || document.activeElement !== t) return;
      acMostra(t, r);
    } catch (x) {
      acChiudi();
    }
  }, 350);
});
document.addEventListener(
  'keydown',
  e => {
    if (!AC.box || e.target !== AC.inp) return;
    const bt = $$('button', AC.box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      AC.idx = (AC.idx + (e.key === 'ArrowDown' ? 1 : -1) + bt.length) % bt.length;
      bt.forEach((b, i) => b.classList.toggle('on', i === AC.idx));
    } else if (e.key === 'Enter' && AC.idx >= 0) {
      e.preventDefault();
      acScegli(AC.idx);
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      acChiudi();
    }
  },
  true
);
document.addEventListener('focusout', e => {
  if (e.target === AC.inp) acChiudi();
});
addEventListener('resize', acChiudi);
