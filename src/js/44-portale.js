/* ---- Portale dei fratelli (v0.71) ----
   Un file cifrato su Drive (`TesserACT_Portale.json`, cartella `DEF_CART.portale`) letto dalla pagina `portale.html`
   con il link unico: identificativo del file, chiave di cifratura e chiave API dopo il `#` (mai inviati a un server da Tesseract).
   Contenuto: incontri da oggi a 6 mesi, gruppi con i soli nomi, referente, luogo com'è scritto nell'evento (v0.92) con
   la ricerca per Google Maps (`q`).
   v0.83 (formato 2): colore e simbolo di ogni evento; se la comunità lo sceglie (`P.mo`), giorni d'incontro senza
   preparazione e compleanni (titolo breve e giorno, mai anno né età) dei fratelli e dei figli.
   Mai telefoni, email, indirizzi dei fratelli, date di nascita. Impostazioni sul dispositivo (`S.impost.portale`) e nel file privato
   su Drive (`portCfgScrivi`), non nel file dati.
   Il modulo può essere chiamato prima di essere eseguito (da `salvaEvento`, `caricaStorico`, `daFare`): solo `function` e `var`. */
var PORT_FILE = 'TesserACT_Portale.json',
  PORT_MESI = 6,
  PORT_IT = 200000,
  LINK_PORTALE = 'https://claudiopassari.github.io/Tesseract-gruppi/portale.html';
var PORT_CHIAVE_FILE = 'TesserACT_ChiavePortale.json';
var PORT_ST = null,
  PORT_T = 0;
function portSt() {
  if (!PORT_ST) PORT_ST = { pronto: false, inCorso: false, err: '', nuovo: false };
  return PORT_ST;
}
function portImp() {
  const P = S.impost.portale || (S.impost.portale = {});
  ['fid', 'k', 'pin', 'url', 'imp', 'ora', 'acc'].forEach(x => {
    if (typeof P[x] !== 'string') P[x] = '';
  });
  P.mo = portMo(P.mo);
  return P;
}
/* v0.83: cosa la comunità mostra nel portale: v giorni senza preparazione, c compleanni dei fratelli, f dei figli;
   v0.84.2: e festività civili e cristiane. */
function portMo(o) {
  o = o && typeof o === 'object' ? o : {};
  return { v: o.v !== false, c: o.c === true, f: o.f === true, e: o.e === true };
}
/* v0.84.2: festività nel periodo, una voce per giorno; v0.97: nomi cristiani e civili separati. */
const festStesso = (cr, cv) => {
  const n = t =>
    String(t)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  return (' ' + n(cr) + ' ').includes(' ' + n(cv) + ' ');
};
function portFeste(oggi, fino) {
  const out = [];
  for (let k = oggi; k <= fino; k = dsAdd(k, 1)) {
    const f = festGiorno(k, { civ: true, cri: true });
    if (!f) continue;
    /* v0.97: cristiane (r) e civili (v) separate, filtrabili nel portale; s = 1 se il nome civile è già nel cristiano
       (Natale, Epifania…). n resta per i portali precedenti. */
    const r = f.cr.join(' · '),
      o = { d: k, n: f.nome, r, v: f.cv };
    if (r && f.cv && festStesso(f.cr[0], f.cv)) o.s = 1;
    out.push(o);
  }
  return out;
}
function portAttivo() {
  return !!portImp().fid;
}
function portScrivibile() {
  return G.stato === 'google' && !G.fitt && !G.bozza;
}
/* ---- Contenuto ---- */
function portFino(oggi) {
  const d = new Date(oggi + 'T12:00:00');
  d.setMonth(d.getMonth() + PORT_MESI);
  return ymd(d);
}
/* v0.92: il luogo dell'evento com'è scritto nel calendario (decisione dell'utente, 19/12/2026: vi si mettono luoghi
   pubblici, chiese, oratori, parrocchie; nessun filtro). Con `q` la ricerca per Google Maps: le coordinate del luogo
   della comunità se georeferenziato, altrimenti il testo; nessuna per «Nelle case». */
/* v0.95: luogo della comunità scritto nell'evento come nome, «nome, indirizzo» o solo indirizzo */
/* v0.96.1: anche quando il testo dell'evento non coincide alla lettera (il calendario lo riscrive: virgole tolte, «, Italia»
   aggiunta, maiuscole, apostrofi): il nome del luogo contenuto nel testo, altrimenti la via con il civico. */
const lgNorm = t =>
  ' ' +
  String(t || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/ (italia|italy)(?= |$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() +
  ' ';
function portLuogoCom(t) {
  const L = (S.luoghi || []).filter(x => x.nome),
    es = L.find(x => t === x.nome || t === x.nome + ', ' + x.ind || (x.ind && t === x.ind));
  if (es) return es;
  const n = lgNorm(t);
  if (n.trim().length < 4) return undefined;
  const pn = L.filter(x => {
    const nn = lgNorm(x.nome);
    return nn.trim().length >= 4 && n.includes(nn);
  });
  if (pn.length) return pn.sort((a, b) => b.nome.length - a.nome.length)[0];
  return L.find(x => {
    const v = lgNorm(String(x.ind || '').split(',')[0]);
    return /\d/.test(v) && v.trim().length >= 6 && n.includes(v);
  });
}
/* Testo del luogo nel portale: per un luogo della comunità solo il nome (più breve e parlante; il link porta comunque
   all'indirizzo giusto), altrimenti com'è scritto nell'evento. */
function portLuogo(t) {
  t = String(t || '').trim();
  const l = t && !luogoCasaDi(t) && portLuogoCom(t);
  return (l ? l.nome : t.replace(/,\s*(Italia|Italy)\s*$/i, '')).slice(0, 200);
}
function portIndCompleto(ind) {
  const C = geoCitta(geoParti(ind).resto);
  return !!(C.cit || C.cap);
}
function portMappa(t) {
  t = String(t || '').trim();
  if (!t || luogoCasaDi(t)) return '';
  const l = portLuogoCom(t);
  /* v0.95.1: con un indirizzo completo (città o CAP) si passa a Google il testo, che Google cerca da sé (trova i civici anche dove
     la nostra posizione è imprecisa); le coordinate solo come ripiego, per un indirizzo senza città né CAP */
  if (l && l.ind && portIndCompleto(l.ind)) return l.nome + ', ' + l.ind;
  if (l && l.lat != null && l.lng != null) return (+l.lat).toFixed(6) + ',' + (+l.lng).toFixed(6);
  return l && l.ind ? l.nome + ', ' + l.ind : t;
}
function portEventi(oggi, fino) {
  return S.eventi
    .filter(
      e =>
        ['sabato', 'martedi', 'altro'].includes(e.tipo) &&
        !e.ck &&
        (G.stato !== 'google' || e.app) &&
        e.inizio.slice(0, 10) >= oggi &&
        e.inizio.slice(0, 10) <= fino
    )
    .sort((a, b) => (a.inizio < b.inizio ? -1 : a.inizio > b.inizio ? 1 : 0));
}
/* Identificativi rimappati (1, 2, …): il file non porta gli identificativi interni. Fratelli attivi più quelli presenti negli incontri. */
function portaleDati(oggi) {
  oggi = oggi || ymd(new Date());
  const fino = portFino(oggi),
    evs = portEventi(oggi, fino),
    ids = new Set();
  S.persone.forEach(p => {
    if (attiva(p)) ids.add(p.id);
  });
  evs.forEach(e =>
    (e.membri || []).forEach(i => {
      if (S.byId.get(i)) ids.add(i);
    })
  );
  const ps = [...ids]
      .map(i => S.byId.get(i))
      .filter(Boolean)
      .sort((a, b) => nomeC(a).localeCompare(nomeC(b), 'it')),
    mp = new Map();
  ps.forEach((p, i) => mp.set(p.id, i + 1));
  const un = u =>
      upers(u)
        .map(p => mp.get(p.id))
        .filter(Boolean) /* v0.78.1: marito prima della moglie */,
    gr = (us, r) => {
      const u = us.map(un).filter(x => x.length),
        o = { u };
      if (r != null) {
        const j = us.filter(x => un(x).length).findIndex(x => uk(x) === r);
        if (j >= 0) o.r = j;
      }
      return o;
    };
  const T = { sabato: 'sab', martedi: 'mar', altro: 'altro' };
  const ev = evs.map(e => {
    const o = {
      d: e.inizio.slice(0, 10),
      h: e.tuttoGiorno ? '' : e.inizio.slice(11, 16),
      t: T[e.tipo],
      ti: String(e.titolo || '')
    };
    const st = evStileCalc(e),
      c = evHexEv(e) || evColHex(st.c); /* v0.84: colore libero del modello */
    if (c) o.c = c;
    if (st.s) o.s = st.s;
    const l = portLuogo(e.luogo),
      q = portMappa(e.luogo);
    if (l) o.l = l;
    if (q) o.q = q;
    if (e.unita) o.g = [gr(e.unita, null)];
    else if (e.gruppi) o.g = e.gruppi.map(g => gr(g.unita, g.resp));
    return o;
  });
  const mo = portImp().mo,
    r = {
      formato: 2,
      comunita: S.impost.comunita || '',
      inc: { sab: incNome('sab'), mar: incNome('mar') },
      dal: oggi,
      fino,
      persone: ps.map((p, i) => portPersona(p, i)),
      eventi: ev
    };
  if (mo.v) r.vuoti = portVuoti(oggi, fino);
  if (mo.c || mo.f) r.comp = portComp(oggi, fino, mo);
  if (mo.e) r.fe = portFeste(oggi, fino);
  return r;
}
/* v0.83.1: n nome completo (ricerca ed «Elenco» del portale), s solo il nome con il cognome puntato se serve (gruppi). */
/* v0.93: nelle coppie attive k è la parte del nome di coppia («Massimo T.»), K il nome di coppia scritto a mano (intero);
   con l'opzione «Nome breve e nome di coppia» spenta: nome e cognome («Massimo e Francesca Rossi»), niente s. */
function portPersona(p, i) {
  const o = { i: i + 1, n: nomeC(p) },
    br = S.impost.nomiBrevi !== false,
    s = br ? sigla(p) : '';
  if (s && s !== o.n) o.s = s;
  const c = partner(p);
  if (c && attiva(p) && attiva(c)) {
    const ps = upers([p.id, c.id]),
      j = ps.indexOf(p);
    if (br) {
      const m = ncMano(ps),
        pa = m ? null : partiCoppia(ps);
      if (m) o.K = m;
      else if (pa && pa[j] && pa[j] !== (o.s || o.n)) o.k = pa[j];
      else if (!pa) o.K = nomeCoppia(ps);
    } else if (j === 0 && ps[0].cognome === ps[1].cognome && p.nome && p.nome !== o.n) o.k = p.nome;
  }
  return o;
}
/* v0.83: giorni d'incontro senza alcun evento dell'incontro e senza programmazione (serie, bozza); m presente (vuoto) se segnati
   «nessun incontro» (v0.94: il motivo non si invia). */
function portVuoti(oggi, fino) {
  const out = [];
  for (let k = oggi; k <= fino; k = dsAdd(k, 1)) {
    const dw = new Date(k + 'T12:00:00').getDay();
    ['sab', 'mar'].forEach(m => {
      if (dw !== incDow(m)) return;
      const t = dsTipo(m);
      if (S.eventi.some(e => e.tipo === t && e.inizio.slice(0, 10) === k)) return;
      if (['pro', 'sor', 'boz'].includes(dsStato(m, k))) return;
      const o = { d: k, t: m },
        mm = modelloPred(m),
        c = mm ? mm.hex : evColHex(tipoStile(t).c),
        p = pausaDi(m, k);
      if (c) o.c = c;
      if (p) o.m = ''; // v0.94: il portale mostra «no celebrazione» senza il motivo, che non si invia
      out.push(o);
    });
  }
  return out;
}
/* v0.83: compleanni nel periodo, solo titolo breve («Compleanno Paola R.») e giorno: niente anno né età. */
function portComp(oggi, fino, mo) {
  const out = [],
    y0 = +oggi.slice(0, 4),
    y1 = +fino.slice(0, 4);
  compPersone().forEach(x => {
    const fig = x.t !== 'f';
    if (fig ? !mo.f : !mo.c) return;
    for (let y = y0; y <= y1; y++) {
      const v = compVoce(x, y, { eta: false }),
        st = evStileCalc({ tipo: v.tipo }),
        mm = modelloEv({ tipo: v.tipo });
      if (v.k < oggi || v.k > fino) continue;
      const o = { d: v.k, n: v.titolo };
      if (fig) o.f = 1;
      const c = mm ? mm.hex : evColHex(st.c);
      if (c) o.c = c;
      if (st.s) o.s = st.s;
      out.push(o);
    }
  });
  return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.n.localeCompare(b.n, 'it')));
}
/* Impronta del contenuto (senza la data di aggiornamento): FNV-1a su JSON. */
function portImpronta(d) {
  const s = JSON.stringify(d);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36) + '.' + s.length;
}
/* ---- Cifratura (WebCrypto, nessuna libreria) ---- */
function portB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
  return btoa(s);
}
function portB64u(u8) {
  return portB64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function portDaB64(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
function portNuovaChiave() {
  return portB64u(crypto.getRandomValues(new Uint8Array(32)));
}
async function portChiave(k, pin, it) {
  const raw = portDaB64(k);
  if (!pin) return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(pin)),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: raw, iterations: it || PORT_IT, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}
async function portCifra(obj, k, pin) {
  const key = await portChiave(k, pin),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(JSON.stringify(obj))
    )
  );
  const o = { tesseract: 'portale', v: 1, pin: !!pin, iv: portB64(iv), ct: portB64(ct) };
  if (pin) o.it = PORT_IT;
  return o;
}
async function portDecifra(env, k, pin) {
  const key = await portChiave(k, env.pin ? pin : '', env.it);
  return JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: portDaB64(env.iv) },
        key,
        portDaB64(env.ct)
      )
    )
  );
}
/* ---- Link ---- */
function portPagina() {
  const P = portImp();
  if (P.url) return P.url;
  try {
    if (location.protocol === 'https:' && /github\.io$/.test(location.hostname))
      return new URL('portale.html', location.href).href;
  } catch (e) {}
  return LINK_PORTALE;
}
function portaleLink() {
  const P = portImp();
  if (!P.fid || !P.k) return '';
  const a = ((S.impost.google && S.impost.google.apiKey) || '').trim();
  return (
    portPagina().split('#')[0] +
    '#f=' +
    encodeURIComponent(P.fid) +
    '&k=' +
    P.k +
    (a ? '&a=' + encodeURIComponent(a) : '')
  );
}
/* ---- Configurazione condivisa tramite Drive (v0.72.3 chiave API, v0.72.4 portale) ----
   Un piccolo file privato (non condiviso) `TesserACT_ChiavePortale.json` nella cartella del portale porta la chiave API di Google e,
   se il portale esiste, la sua configurazione (`fid`, chiave di cifratura `k`, codice, indirizzo): chi accede con lo stesso account
   la trova da solo, con lo stesso link su ogni dispositivo. Il permesso `drive.file` legge solo i file creati dall'app: il file non si crea
   a mano. Regole: la configurazione del portale su Drive prevale su quella del dispositivo; la chiave API locale non si sovrascrive;
   se sul Drive manca qualcosa che il dispositivo ha, lo si scrive. Errori ignorati (resta la configurazione locale). */
function portApiLoc() {
  return String((S.impost.google && S.impost.google.apiKey) || '').trim();
}
function portChiaveOk(k) {
  return /^AIza[0-9A-Za-z_-]{30,60}$/.test(String(k || '').trim());
}
async function portChiaveTrova() {
  return driveLista(`name='${PORT_CHIAVE_FILE}' and trashed=false`, 'id,name');
}
function portCfgLoc() {
  const P = portImp();
  return P.fid && P.k ? { fid: P.fid, k: P.k, pin: P.pin, url: P.url, mo: P.mo } : null;
}
function portCfgOk(c) {
  return !!(
    c &&
    typeof c === 'object' &&
    typeof c.fid === 'string' &&
    c.fid &&
    typeof c.k === 'string' &&
    /^[A-Za-z0-9_-]{20,}$/.test(c.k)
  );
}
const portCfgUguali = (a, b) =>
  !!a &&
  !!b &&
  a.fid === b.fid &&
  a.k === b.k &&
  (a.pin || '') === (b.pin || '') &&
  (a.url || '') === (b.url || '') &&
  JSON.stringify(portMo(a.mo)) === JSON.stringify(portMo(b.mo));
/* ---- v0.91.1: configurazione del portale per account ----
   Le impostazioni stanno nel browser, uguali per ogni account: la configurazione del portale (`P.acc` = account a cui
   appartiene) non deve passare da un account all'altro. Al cambio di account quella corrente si mette da parte
   (`tesseract.portAcc`, per email) e si carica quella del nuovo account, oppure nessuna. Una configurazione senza account
   (versioni precedenti) resta solo se il suo file è raggiungibile dall'account attuale. Finché la verifica non è fatta,
   nulla si scrive su Drive (`portAccOk`). La chiave API resta del dispositivo (è dell'app). */
var PORT_ACC = '';
function portEmail() {
  return String(G.email || '').toLowerCase() || '(account)';
}
function portAccOk() {
  return PORT_ACC === portEmail();
}
var PORT_CAMPI = ['fid', 'k', 'pin', 'url', 'imp', 'ora', 'mo'];
function portAccMetti(P) {
  if (!P.fid) return;
  const m = LS.g('portAcc', {}) || {},
    o = {};
  PORT_CAMPI.forEach(x => {
    o[x] = P[x];
  });
  m[P.acc || '?'] = o;
  LS.s('portAcc', m);
}
function portAccPrendi(P, chi) {
  const m = LS.g('portAcc', {}) || {},
    o = m[chi] || null;
  PORT_CAMPI.forEach(x => {
    P[x] = o && o[x] != null ? o[x] : x === 'mo' ? P.mo : '';
  });
  P.mo = portMo(P.mo);
  if (o) {
    delete m[chi];
    LS.s('portAcc', m);
  }
  return !!o;
}
async function portFileRaggiungibile(fid) {
  try {
    await api(`${DRV}/${encodeURIComponent(fid)}?fields=id`);
    return true;
  } catch (e) {
    if (e.status === 404 || e.status === 403) return false;
    throw e;
  }
}
async function portAccVerifica() {
  const em = portEmail(),
    P = portImp();
  if (PORT_ACC === em) return;
  PORT_ACC = '';
  let cambio = false;
  if (P.acc && P.acc !== em) {
    portAccMetti(P);
    portAccPrendi(P, em);
    cambio = true;
  } else if (!P.acc && P.fid && !(await portFileRaggiungibile(P.fid))) {
    portAccMetti(P);
    portAccPrendi(P, em);
    cambio = true;
  }
  if (!P.fid) {
    /* una configurazione messa da parte senza account può essere di questo */
    const m = LS.g('portAcc', {}) || {};
    if (m['?'] && m['?'].fid && (await portFileRaggiungibile(m['?'].fid))) {
      portAccPrendi(P, '?');
      cambio = true;
    }
  }
  P.acc = em;
  PORT_ACC = em;
  if (cambio) {
    P.imp = '';
    portSt().nuovo = false;
    salvaImp(false);
    registra(
      'sistema',
      "Portale: configurazione dell'account attuale" + (P.fid ? '' : ' (nessun portale)')
    );
    try {
      rendiPortaleImp();
    } catch (e) {}
  } else salvaImp(false);
}
/* Scrive sul Drive lo stato del dispositivo (chiave API e configurazione del portale). */
async function portCfgScrivi() {
  if (!portAccOk()) return 'no';
  const l = await portChiaveTrova(),
    t = JSON.stringify({
      tesseract: 'chiave-portale',
      apiKey: portApiLoc(),
      portale: portCfgLoc()
    });
  if (l.length) {
    await driveScrivi(l[0].id, t);
    l.slice(1).forEach(f => api(`${DRV}/${f.id}`, { method: 'DELETE' }).catch(() => {}));
    return 'aggiornato';
  }
  await driveCrea(PORT_CHIAVE_FILE, t, await cartella('portale'));
  return 'creato';
}
var portChiaveScrivi = portCfgScrivi;
function portCfgSalva() {
  if (portScrivibile()) portCfgScrivi().catch(() => {});
}
async function portChiaveCarica() {
  if (!portScrivibile()) return 'no';
  try {
    await portAccVerifica();
    const l = await portChiaveTrova(),
      loc = portApiLoc(),
      P = portImp(),
      cl = portCfgLoc();
    if (!l.length) return portChiaveOk(loc) || cl ? await portCfgScrivi() : 'nessuna';
    const j = (await driveLeggi(l[0].id)) || {},
      k = String(j.apiKey || '').trim(),
      cf0 = portCfgOk(j.portale) ? j.portale : null,
      /* v0.91.1: una configurazione con un file che questo account non raggiunge (copiata da un altro account) non vale */
      cfNo = !!cf0 && cf0.fid !== P.fid && !(await portFileRaggiungibile(cf0.fid)),
      cf = cfNo ? null : cf0;
    let es = [];
    if (!loc && portChiaveOk(k)) {
      S.impost.google = Object.assign({}, S.impost.google, { apiKey: k });
      es.push('chiave');
    }
    if (cf && !portCfgUguali(cf, cl)) {
      P.fid = cf.fid;
      P.k = cf.k;
      P.pin = String(cf.pin || '');
      P.url = String(cf.url || '');
      P.mo = portMo(cf.mo);
      P.imp = '';
      P.ora = '';
      portSt().nuovo = false;
      es.push('portale');
    }
    if (es.length) {
      salvaImp(false);
      registra('sistema', 'Letto dal file su Drive: ' + es.join(' e '));
      try {
        rendiPortaleImp();
      } catch (e) {}
      try {
        aggNotifiche();
      } catch (e) {}
      if (es.includes('portale')) portaleProgramma(1500);
    }
    const ap = portApiLoc(),
      pr = portCfgLoc();
    if ((!portChiaveOk(k) && portChiaveOk(ap)) || (!cf && pr) || cfNo)
      await portCfgScrivi(); /* manca sul Drive qualcosa che il dispositivo ha */
    return es.includes('portale')
      ? 'portale'
      : es.includes('chiave')
        ? 'letta'
        : !portChiaveOk(k) && !cf
          ? 'non valida'
          : 'locale';
  } catch (e) {
    return 'errore';
  }
}
/* ---- Scrittura su Drive ---- */
async function portTesto(P, d) {
  return JSON.stringify(
    await portCifra(Object.assign({ agg: new Date().toISOString() }, d), P.k, P.pin)
  );
}
async function portCreaFile(P, d) {
  const padre = await cartella('portale'),
    r = await driveCrea(PORT_FILE, await portTesto(P, d), padre);
  await api(`${DRV}/${r.id}/permissions?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'reader', type: 'anyone', allowFileDiscovery: false })
  });
  return r.id;
}
function portFatto(P, d) {
  P.imp = portImpronta(d);
  P.ora = new Date().toISOString();
  const st = portSt();
  st.err = '';
  salvaImp(false);
  try {
    rendiPortaleImp();
  } catch (e) {}
  try {
    aggNotifiche();
  } catch (e) {}
}
async function portaleCrea() {
  if (!portScrivibile()) {
    toast("Per creare il portale accedi con l'account Google.");
    return false;
  }
  const P = portImp(),
    d = portaleDati(),
    st = portSt();
  if (!P.fid) {
    await portChiaveCarica();
    if (P.fid) {
      toast('Il portale esiste già su Drive: adottato, il link è lo stesso.');
      return true;
    }
  }
  /* v0.72.4: mai due portali */ if (st.inCorso) return false;
  st.inCorso = true;
  try {
    P.k = portNuovaChiave();
    P.fid = await portCreaFile(P, d);
    st.nuovo = false;
    portFatto(P, d);
    registra('sistema', 'Creato il portale dei fratelli su Drive');
    portCfgSalva();
    return true;
  } catch (e) {
    P.fid = '';
    P.k = '';
    salvaImp(false);
    errore(e);
    return false;
  } finally {
    st.inCorso = false;
    try {
      rendiPortaleImp();
    } catch (e) {}
  }
}
/* Aggiornamento: scrive solo se il contenuto è cambiato (o `forza`). File sparito: lo ricrea e segnala che il link è cambiato. */
async function portaleAggiorna(forza) {
  if (forza) usoConta('portale');
  const P = portImp(),
    st = portSt();
  if (P.fid && portScrivibile() && !portAccOk())
    try {
      await portAccVerifica();
    } catch (e) {
      return 'no';
    }
  if (!P.fid || !portScrivibile() || st.inCorso || !portAccOk()) return 'no';
  const d = portaleDati();
  if (!forza && portImpronta(d) === P.imp && !st.err) return 'uguale';
  st.inCorso = true;
  try {
    try {
      await driveScrivi(P.fid, await portTesto(P, d));
    } catch (e) {
      if (e.status !== 404) throw e;
      P.fid = await portCreaFile(P, d);
      st.nuovo = true;
      portCfgSalva();
      registra('sistema', 'Il file del portale mancava ed è stato ricreato: il link è cambiato');
      toast('Il file del portale è stato ricreato: invia il nuovo link.');
    }
    portFatto(P, d);
    return 'scritto';
  } catch (e) {
    if (e instanceof ErrSess) st.err = 'sessione';
    else st.err = e.message || 'errore';
    try {
      aggNotifiche();
    } catch (x) {}
    return 'errore';
  } finally {
    st.inCorso = false;
  }
}
function portaleProgramma(ms) {
  const st = portSt();
  if (!portAttivo() || !portScrivibile() || !st.pronto) return;
  clearTimeout(PORT_T);
  PORT_T = setTimeout(
    () => {
      PORT_T = 0;
      portaleAggiorna(false);
    },
    ms == null ? 2500 : ms
  );
}
/* Chiamato quando gli eventi dei prossimi mesi sono stati caricati (o subito senza Google). */
function portalePronto() {
  portSt().pronto = true;
  portaleProgramma(1500);
}
async function portaleNuovoLink() {
  const P = portImp();
  if (!P.fid) return portaleCrea();
  if (
    !(await conferma(
      'Nuovo link del portale',
      'Viene creato un nuovo file con una nuova chiave e quello attuale viene eliminato: il link inviato finora smette di funzionare. Dovrai inviare il nuovo link nel gruppo. Continuare?',
      'Crea il nuovo link'
    ))
  )
    return false;
  const vec = P.fid,
    ok = await portaleCrea();
  if (ok) {
    try {
      await api(`${DRV}/${vec}`, { method: 'DELETE' });
    } catch (e) {}
    registra('sistema', 'Nuovo link del portale: il precedente non funziona più');
    toast('Nuovo link creato: copialo e invialo nel gruppo.');
  }
  return ok;
}
async function portaleElimina() {
  const P = portImp();
  if (!P.fid) return;
  if (
    !(await conferma(
      'Elimina il portale',
      'Il file del portale viene eliminato da Drive e il link inviato smette di funzionare. Il calendario non cambia. Continuare?',
      'Elimina'
    ))
  )
    return;
  try {
    if (portScrivibile()) await api(`${DRV}/${P.fid}`, { method: 'DELETE' });
  } catch (e) {
    if (e.status !== 404 && e.status !== 410) {
      errore(e);
      return;
    }
  }
  P.fid = '';
  P.k = '';
  P.imp = '';
  P.ora = '';
  const st = portSt();
  st.err = '';
  st.nuovo = false;
  salvaImp(false);
  registra('sistema', 'Portale dei fratelli eliminato');
  portCfgSalva();
  rendiPortaleImp();
  try {
    aggNotifiche();
  } catch (e) {}
  toast('Portale eliminato.');
}
async function portaleCopia() {
  const l = portaleLink();
  if (!l) return;
  portSt().nuovo = false;
  await copiaTesto(l, 'Link del portale copiato: incollalo nel gruppo.');
  try {
    aggNotifiche();
  } catch (e) {}
}
/* ---- «Da fare» ---- */
function portDaFare() {
  const P = portImp(),
    st = portSt();
  if (!P.fid) return null;
  if (st.err)
    return {
      id: 'portale',
      liv: 'avv',
      t: 'Portale dei fratelli non aggiornato',
      d:
        st.err === 'sessione'
          ? 'La sessione Google è scaduta: riconnettersi e aggiornare il portale.'
          : "L'ultima scrittura su Drive non è riuscita (" + st.err + ').',
      b: 'Aggiorna ora',
      fn: () => portaleAggiorna(true)
    };
  if (st.nuovo)
    return {
      id: 'portale-link',
      liv: 'avv',
      t: 'Il link del portale è cambiato',
      d: 'Il file del portale è stato ricreato: il vecchio link non funziona più. Copia il nuovo e invialo nel gruppo.',
      b: 'Copia il link',
      fn: portaleCopia
    };
  if (!st.pronto || st.inCorso) return null;
  let cambiato = false;
  try {
    cambiato = portImpronta(portaleDati()) !== P.imp;
  } catch (e) {}
  if (!cambiato) return null;
  if (portScrivibile()) {
    portaleProgramma(500);
    return null;
  }
  return {
    id: 'portale',
    liv: 'info',
    t: 'Portale dei fratelli da aggiornare',
    d: "Gli incontri sono cambiati dall'ultimo aggiornamento del portale: accedi con Google per aggiornarlo.",
    b: 'Impostazioni',
    fn: () => {
      try {
        mostra('impostazioni');
      } catch (e) {}
    }
  };
}
/* ---- Impostazioni ---- */
function rendiPortaleImp() {
  const b = document.getElementById('i-portale');
  if (!b) return;
  const P = portImp(),
    st = portSt(),
    gg = portScrivibile(),
    link = portaleLink(),
    api0 = ((S.impost.google && S.impost.google.apiKey) || '').trim(),
    coll = b.classList.contains('coll');
  const nota = t =>
    `<div class="mut" style="font-size:.8rem;line-height:1.5;margin-top:.5rem">${t}</div>`;
  b.innerHTML = `<h2>Portale dei fratelli</h2>
    <div class="mut" style="font-size:.84rem;line-height:1.5;margin-bottom:.6rem">Un link unico da inviare nel gruppo: ogni fratello sceglie il proprio nome e vede i suoi prossimi incontri, senza account. Contiene date, orari, colori e simboli degli eventi, gruppi con i soli nomi e il luogo se è tra i luoghi della comunità; a scelta, i giorni senza preparazione e i compleanni (senza anno né età); mai telefoni, email, indirizzi o date di nascita. Il file su Drive è cifrato con una chiave contenuta nel link: chi ha il link legge tutto.</div>
    ${
      P.fid
        ? `<div class="sf" id="po-stato"><div class="sf-r"><span class="mut">Stato</span><span>${st.err ? '<span class="sf-ko">aggiornamento non riuscito</span>' : st.inCorso ? 'aggiornamento in corso…' : 'attivo'}</span></div><div class="sf-r"><span class="mut">Ultimo aggiornamento</span><span>${P.ora ? quando(P.ora) : '—'}</span></div><div class="sf-r"><span class="mut">Cartella</span><span>${esc(S.impost.drive.portale ? S.impost.drive.portale.nome : DEF_CART.portale)} (Drive)</span></div></div>
      <div class="row" style="margin-bottom:.4rem"><button class="btn pri" id="po-copia" type="button">Copia il link</button><button class="btn" id="po-agg" type="button"${gg ? '' : ' disabled'}>Aggiorna ora</button><button class="btn" id="po-nuovo" type="button"${gg ? '' : ' disabled'} title="Nuova chiave e nuovo file: il link attuale smette di funzionare">Nuovo link…</button><button class="btn gh" id="po-elim" type="button"${gg ? '' : ' disabled'}>Elimina il portale…</button></div>
      <input type="text" id="po-link" readonly value="${esc(link)}" aria-label="Link del portale" style="width:100%;font-size:.78rem">`
        : `<div class="row"><button class="btn pri" id="po-crea" type="button"${gg ? '' : ' disabled'}>Crea il portale</button></div>${gg ? '' : nota("Disponibile con l'account Google collegato (non con i dati dimostrativi).")}`
    }
    <h3>Cosa mostra il portale</h3>
    <label class="tg"><input type="checkbox" id="po-mv"${P.mo.v ? ' checked' : ''}><span>Giorni d'incontro senza preparazione<small>Una riga nei giorni di ${esc(incNome('sab'))} e ${esc(incNome('mar'))} senza evento: «da programmare», oppure «no celebrazione» con l'indicazione LIBERO se sono segnati «nessun incontro» (il motivo non compare).</small></span></label>
    <label class="tg"><input type="checkbox" id="po-mc"${P.mo.c ? ' checked' : ''}><span>Compleanni dei fratelli<small>Nome, iniziale del cognome e giorno; mai l'anno né l'età.</small></span></label>
    <label class="tg"><input type="checkbox" id="po-mf"${P.mo.f ? ' checked' : ''}><span>Compleanni dei figli<small>Come sopra.</small></span></label>
    <label class="tg"><input type="checkbox" id="po-me"${P.mo.e ? ' checked' : ''}><span>Festività civili e cristiane<small>Una riga sottile con il nome della festa: cristiane e civili distinte, ognuna con il suo filtro (all'apertura le cristiane accese, le civili spente). Ogni fratello sceglie poi sul suo telefono cosa vedere tra queste voci.</small></span></label>
    <h3>Lettura dalla pagina</h3>
    <div class="fld"><label for="po-api">Chiave API di Google</label><input type="text" id="po-api" value="${esc(api0)}" placeholder="AIza…" autocomplete="off" spellcheck="false"><small class="mut" style="font-size:.76rem">Serve alla pagina per leggere il file da Drive. Si crea nel progetto Google di Tesseract (Credenziali → Chiave API), limitata all'API Google Drive e all'indirizzo della pagina. Si incolla una volta sola: l'app la salva in un file privato nel Drive dell'account e gli altri dispositivi la trovano da soli all'accesso. Entra nel link.</small></div>
    <div class="fld"><label for="po-url">Indirizzo della pagina</label><input type="text" inputmode="url" id="po-url" value="${esc(P.url)}" placeholder="${esc(portPagina())}" autocomplete="off" spellcheck="false"><small class="mut" style="font-size:.76rem">Vuoto: la pagina ufficiale. Da cambiare solo se ne ospiti una copia.</small></div>
    <h3>Codice di accesso (facoltativo)</h3>
    <div class="fld"><label for="po-pin">Codice da 4 a 6 cifre</label><input type="text" id="po-pin" inputmode="numeric" maxlength="6" value="${esc(P.pin)}" placeholder="nessuno" autocomplete="off"><small class="mut" style="font-size:.76rem">Chiesto una volta sola su ogni telefono. Protezione debole: utile solo contro chi vede il link ma non il codice; invialo in un messaggio separato.</small></div>`;
  if (coll) b.classList.add('coll');
  try {
    const h = b.querySelector(':scope>h2');
    h.tabIndex = 0;
    h.setAttribute('role', 'button');
    h.setAttribute('aria-expanded', String(!coll));
  } catch (e) {}
}
function portImpInit() {
  const b = document.getElementById('i-portale');
  if (!b || b.dataset.on) return;
  b.dataset.on = '1';
  b.addEventListener('click', async e => {
    const x = e.target.closest('button');
    if (!x) return;
    if (x.id === 'po-crea') {
      x.disabled = true;
      if (await portaleCrea()) {
        await portaleCopia();
      }
      rendiPortaleImp();
    } else if (x.id === 'po-copia') portaleCopia();
    else if (x.id === 'po-agg') {
      x.disabled = true;
      const r = await portaleAggiorna(true);
      toast(r === 'scritto' ? 'Portale aggiornato.' : 'Aggiornamento del portale non riuscito.');
      rendiPortaleImp();
    } else if (x.id === 'po-nuovo') {
      if (await portaleNuovoLink()) await portaleCopia();
      rendiPortaleImp();
    } else if (x.id === 'po-elim') portaleElimina();
  });
  b.addEventListener('change', async e => {
    const t = e.target,
      P = portImp();
    if (t.id === 'po-api') {
      const v = t.value.trim();
      if (v && !portChiaveOk(v)) {
        toast('La chiave non sembra valida: inizia con «AIza».');
        t.value = portApiLoc();
        return;
      }
      S.impost.google = Object.assign({}, S.impost.google, { apiKey: v });
      salvaImp(false);
      let sal = '';
      if (v && portScrivibile()) {
        try {
          await portChiaveScrivi(v);
          sal = ' Salvata anche su Drive: gli altri dispositivi la trovano da soli.';
        } catch (er) {
          sal = ' Non è stato possibile salvarla su Drive: resta su questo dispositivo.';
        }
      }
      rendiPortaleImp();
      toast(
        'Chiave salvata.' + sal + (P.fid ? ' Copia di nuovo il link e invialo nel gruppo.' : '')
      );
    } else if (/^po-m[vcfe]$/.test(t.id)) {
      P.mo = portMo(Object.assign({}, P.mo, { [t.id.slice(4)]: t.checked }));
      salvaImp(false);
      portCfgSalva();
      if (P.fid) {
        const r = await portaleAggiorna(true);
        toast(
          r === 'scritto'
            ? 'Portale aggiornato.'
            : 'Scelta salvata, ma il portale non è stato aggiornato: riprova con «Aggiorna ora».'
        );
      }
    } else if (t.id === 'po-url') {
      const v = t.value.trim();
      if (v && !/^https:\/\/\S+$/.test(v)) {
        toast("L'indirizzo deve iniziare con https://");
        t.value = P.url;
        return;
      }
      P.url = v;
      salvaImp(false);
      portCfgSalva();
      rendiPortaleImp();
      if (P.fid) toast('Indirizzo salvato: copia di nuovo il link e invialo nel gruppo.');
    } else if (t.id === 'po-pin') {
      const v = t.value.trim();
      if (v && !/^\d{4,6}$/.test(v)) {
        toast('Il codice deve avere da 4 a 6 cifre.');
        t.value = P.pin;
        return;
      }
      if (v === P.pin) return;
      P.pin = v;
      salvaImp(false);
      portCfgSalva();
      if (P.fid) {
        const r = await portaleAggiorna(true);
        toast(
          r === 'scritto'
            ? v
              ? 'Codice impostato: comunicalo ai fratelli.'
              : 'Codice tolto.'
            : 'Codice salvato, ma il portale non è stato aggiornato: riprova con «Aggiorna ora».'
        );
      }
      rendiPortaleImp();
    }
  });
}
/* Agganci per i test (tests/portale.js). */
Object.assign(window.__tesseract, {
  ymd,
  nomeC,
  datiFile,
  eliminaEvento,
  portaleDati,
  portVuoti,
  portComp,
  portMo,
  portFeste,
  portImpronta,
  portCifra,
  portDecifra,
  portaleCrea,
  portaleAggiorna,
  portaleLink,
  portaleProgramma,
  portalePronto,
  portaleNuovoLink,
  portaleElimina,
  portSt,
  portImp,
  portDaFare,
  portLuogo,
  portPagina,
  portChiaveCarica,
  portAccVerifica,
  portAccOk,
  portChiaveScrivi,
  portCfgScrivi,
  portCfgLoc,
  portChiaveOk,
  rendiPortaleImp,
  portImpInit,
  LINK_PORTALE,
  PORT_FILE
});
