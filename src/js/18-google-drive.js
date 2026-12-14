/* ================= Google: accesso, file su Drive, Calendar ================= */
const SCOPE =
  'openid email https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/calendar.events.owned';
const SCOPE_NEC = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/calendar.events.owned'
];
const FILE_LEGACY = 'tesseract-dati.json';
const G = {
  tok: null,
  exp: 0,
  email: '',
  stato: 'demo',
  fitt: false,
  fileId: null,
  fileName: '',
  fileMod: null,
  rev: 1,
  origine: null,
  snap: '',
  sporco: false,
  incorso: false,
  ora: ''
};
const cid = () => ((S.impost.google && S.impost.google.clientId) || CLIENT_ID_FISSO || '').trim();
class ErrSess extends Error {
  constructor() {
    super('Sessione Google scaduta.');
    this.sess = true;
  }
}
function leggiTokSess() {
  try {
    const j = JSON.parse(sessionStorage.getItem('tesseract.tok') || 'null');
    if (j && j.exp > Date.now() + 60000) {
      G.tok = j.tok;
      G.exp = j.exp;
      G.email = j.email || '';
      return true;
    }
  } catch (e) {}
  return false;
}
function scriviTokSess() {
  try {
    sessionStorage.setItem(
      'tesseract.tok',
      JSON.stringify({ tok: G.tok, exp: G.exp, email: G.email })
    );
  } catch (e) {}
}
const libG = () =>
  new Promise((ok, ko) => {
    if (window.google && google.accounts && google.accounts.oauth2) return ok();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = ok;
    s.onerror = () =>
      ko(
        new Error(
          'Libreria Google non raggiungibile. Verificare la connessione e gli eventuali blocchi del browser.'
        )
      );
    document.head.appendChild(s);
  });
async function richiediToken(silent) {
  if (!cid()) throw new Error('ID cliente Google mancante: inserirlo in Impostazioni.');
  await libG();
  return new Promise((ok, ko) => {
    const c = google.accounts.oauth2.initTokenClient({
      client_id: cid(),
      scope: SCOPE,
      callback: r => {
        if (r.error) return ko(new Error(r.error_description || r.error));
        try {
          if (!google.accounts.oauth2.hasGrantedAllScopes(r, ...SCOPE_NEC))
            return ko(
              new Error(
                "Permessi insufficienti: per funzionare servono sia l'accesso a Drive sia quello a Calendar."
              )
            );
        } catch (e) {}
        G.tok = r.access_token;
        G.exp = Date.now() + (+r.expires_in - 90) * 1000;
        programmaRinnovo();
        ok();
      },
      error_callback: e =>
        ko(
          new Error(
            e && e.type === 'popup_closed'
              ? 'Finestra di accesso chiusa.'
              : e && e.type === 'popup_failed_to_open'
                ? 'Il browser ha bloccato la finestra di accesso: consentire i popup per questo sito.'
                : 'Accesso non riuscito (' + ((e && e.type) || 'errore') + ').'
          )
        )
    });
    c.requestAccessToken(
      Object.assign(G.email ? { hint: G.email } : {}, silent ? { prompt: 'none' } : {})
    );
  });
}
function programmaRinnovo() {
  clearTimeout(G.tmr);
  G.tmr = setTimeout(rinnova, Math.max(5000, G.exp - Date.now() - 120000));
}
async function rinnova() {
  if (G.stato !== 'google' || G.rinn) return;
  G.rinn = true;
  try {
    await richiediToken(true);
    scriviTokSess();
    avviso('sess', null);
  } catch (e) {}
  G.rinn = false;
}
document.addEventListener(
  'pointerdown',
  () => {
    if (G.stato === 'google' && G.tok && G.exp - Date.now() < 300000) rinnova();
  },
  true
);
async function api(url, opt) {
  opt = opt || {};
  if (G.stato === 'google' && (!G.tok || Date.now() > G.exp)) {
    try {
      await richiediToken(true);
      scriviTokSess();
    } catch (e) {}
  }
  if (!G.tok || Date.now() > G.exp) throw new ErrSess();
  let r;
  try {
    r = await fetch(url, {
      method: opt.method || 'GET',
      headers: Object.assign({ Authorization: 'Bearer ' + G.tok }, opt.headers || {}),
      body: opt.body
    });
  } catch (e) {
    throw new Error('Connessione non riuscita.');
  }
  if (r.status === 401) {
    G.tok = null;
    throw new ErrSess();
  }
  if (!r.ok) {
    let m = '';
    try {
      m = (await r.json()).error.message;
    } catch (e) {}
    const er = new Error(`Google ${r.status}${m ? ': ' + m : ''}`);
    er.status = r.status;
    throw er;
  }
  if (r.status === 204) return null;
  return r.json();
}
function errore(e) {
  if (e && e.sess) {
    mostraBanner(
      'La sessione Google è scaduta. Le modifiche restano in questa pagina: riconnettersi e poi salvare.'
    );
  } else toast((e && e.message) || 'Errore imprevisto.', { err: true });
}
function mostraBanner(t) {
  avviso('sess', { liv: 'err', t, b: 'Riconnetti', fn: riconnetti });
}
async function riconnetti() {
  try {
    await richiediToken();
    scriviTokSess();
    avviso('sess', null);
    toast('Sessione ripristinata.');
  } catch (e) {
    errore(e);
  }
}
function chiudiDemo() {
  init(false);
  azzeraSessione();
  renderTutto();
  modaleAccesso();
}

/* ---- Drive: cartelle, revisioni, backup ---- */
const DRV = 'https://www.googleapis.com/drive/v3/files',
  UPL = 'https://www.googleapis.com/upload/drive/v3/files',
  enc = encodeURIComponent,
  MIME_F = 'application/vnd.google-apps.folder';
const qEsc = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
async function driveLista(q, campi) {
  let pt = '',
    out = [];
  do {
    const j = await api(
      `${DRV}?q=${enc(q)}&fields=${enc('nextPageToken,files(' + (campi || 'id,name,modifiedTime') + ')')}&pageSize=100&orderBy=${enc('modifiedTime desc')}` +
        (pt ? `&pageToken=${enc(pt)}` : '')
    );
    out.push(...(j.files || []));
    pt = j.nextPageToken || '';
  } while (pt && out.length < 500);
  return out;
}
const driveLeggi = id => api(`${DRV}/${id}?alt=media`);
const driveMod = async id => (await api(`${DRV}/${id}?fields=modifiedTime`)).modifiedTime;
function driveCrea(nome, testo, padre, mime) {
  mime = mime || 'application/json';
  const b = 'tess' + Math.random().toString(36).slice(2),
    meta = { name: nome, mimeType: mime };
  if (padre && padre !== 'root') meta.parents = [padre];
  const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${mime}; charset=UTF-8\r\n\r\n${testo}\r\n--${b}--`;
  return api(`${UPL}?uploadType=multipart&fields=${enc('id,name,modifiedTime')}`, {
    method: 'POST',
    headers: { 'Content-Type': 'multipart/related; boundary=' + b },
    body
  });
}
const driveScrivi = (id, testo) =>
  api(`${UPL}/${id}?uploadType=media&fields=modifiedTime`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: testo
  });
async function cartellaFiglia(padre, nome) {
  const l = await driveLista(
    `name='${qEsc(nome)}' and mimeType='${MIME_F}' and '${padre}' in parents and trashed=false`,
    'id,name'
  );
  if (l.length) return l[0].id;
  const r = await api(`${DRV}?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: nome,
      mimeType: MIME_F,
      parents: padre === 'root' ? undefined : [padre]
    })
  });
  return r.id;
}
const DEF_CART = {
    dati: 'Tesseract/SAVE',
    backup: 'Tesseract/Backup',
    export: 'Tesseract/Esportazioni',
    portale: 'Tesseract/Portale'
  },
  CC = {};
let _rp = Promise.resolve();
function risolviPercorso(txt) {
  const p = _rp.then(async () => {
    let id = 'root';
    for (const seg of String(txt)
      .split('/')
      .map(s => s.trim())
      .filter(Boolean))
      id = await cartellaFiglia(id, seg);
    return id;
  });
  _rp = p.catch(() => {});
  return p;
}
/* v0.74: cartelle fisse (le cartelle personalizzate sono tolte); l'identificativo risolto vale 10 minuti,
   poi si ricerca per percorso, così una cartella cestinata viene ricreata. */
async function cartella(tipo) {
  if (!CC[tipo] || Date.now() - CC[tipo].t > 6e5) {
    const p = risolviPercorso(DEF_CART[tipo]).catch(e => {
      if (CC[tipo] && CC[tipo].p === p) delete CC[tipo];
      throw e;
    });
    CC[tipo] = { p, t: Date.now() };
  }
  return CC[tipo].p;
}
function cartellaAzzera() {
  Object.keys(CC).forEach(k => delete CC[k]);
}
/* Porta nelle cartelle fisse i file dati e i backup rimasti altrove (anche nelle cartelle personalizzate
   delle versioni precedenti alla v0.74). Gli altri file di Tesseract (portale, esportazioni) non si toccano. */
const RE_ALTRI = /^TesserACT_(?:Portale|ChiavePortale)\b|_Calendario_/;
async function migraDrive() {
  let n = 0;
  try {
    const base = await cartella('dati'),
      bk = await cartella('backup');
    const l = await driveLista(
      `trashed=false and mimeType='application/json' and name contains 'TesserACT'`,
      'id,name,parents,modifiedTime'
    );
    for (const f of l) {
      if (RE_ALTRI.test(f.name || '') || !RE_NOME.test(f.name || '')) continue;
      const bak = /_Backup_/.test(f.name || '');
      const dest = bak ? bk : base,
        pa = f.parents || [];
      if (pa.includes(dest)) continue;
      await api(
        `${DRV}/${f.id}?addParents=${enc(dest)}${pa.length ? '&removeParents=' + enc(pa.join(',')) : ''}&fields=id`,
        { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{}' }
      );
      n++;
    }
    if (n)
      registra(
        'sistema',
        `Spostati ${n} file nelle cartelle ${DEF_CART.dati} e ${DEF_CART.backup}`
      );
  } catch (e) {
    if (e instanceof ErrSess) throw e;
    errore(e);
  }
  return n;
}
const RE_NOME = /^TesserACT(?:_(.+?))?(?:_Rev\.(\d+)(?: del (\d\d-\d\d-\d\d))?)?\.json$/;
const comSan = () =>
  String(S.impost.comunita || '')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-') || 'Comunità';
const dataBreve = d => `${z2(d.getDate())}-${z2(d.getMonth() + 1)}-${z2(d.getFullYear() % 100)}`;
/* v0.74: il file dati porta il nome della comunità (si rinomina quando il nome cambia). */
const nomeFile = () => `TesserACT_${comSan()}.json`;
const revDa = n => {
  const m = RE_NOME.exec(n || '');
  return m && m[2] ? +m[2] : null;
};
/* Nella cartella dei dati ogni file JSON conta, anche con un nome diverso (es. «Copia di …»). */
const mappaFile = l =>
  l
    .filter(f => !/_Backup_| · [a-z]+ · \d{4}-/.test(f.name || '') && !RE_ALTRI.test(f.name || ''))
    .map(f => {
      const m = RE_NOME.exec(f.name || '');
      return Object.assign({}, f, { rev: m && m[2] ? +m[2] : null, comu: m ? m[1] : null });
    });
const ordinaFile = l =>
  l.sort(
    (a, b) =>
      (b.rev == null) - (a.rev == null) ||
      (b.rev || 0) - (a.rev || 0) ||
      String(b.modifiedTime).localeCompare(String(a.modifiedTime))
  );
async function fileOvunque() {
  const l = await driveLista(
    `trashed=false and mimeType='application/json' and name contains 'TesserACT_'`
  );
  return ordinaFile(mappaFile(l.filter(f => RE_NOME.test(f.name || ''))));
}
async function fileDati() {
  const base = await cartella('dati'),
    l = await driveLista(`'${base}' in parents and trashed=false and mimeType='application/json'`);
  return ordinaFile(mappaFile(l));
}
/* ---- Indicatore di salvataggio (v0.74: verde salvato, giallo in corso o da salvare, blu bozza, rosso problema) ---- */
function pianificaAuto() {
  if (!G.sporco || G.stato !== 'google' || G.fitt || G.incorso || G.pausa || G.tAuto || G.tRit)
    return;
  if (G.bozza || (G.agg && G.agg !== 'ok')) return;
  G.tAuto = setTimeout(() => {
    G.tAuto = null;
    salva('auto');
  }, 300);
}
function aggiornaIndicatore() {
  G.sporco = contenuto() !== G.snap || !!G.migraPend;
  pianificaAuto();
  aggStatoFile();
  const b = $('#ind');
  if (!b) return;
  const s = statoInd(),
    gg = G.stato === 'google' && !G.fitt,
    com = gg && S.impost.comunita ? String(S.impost.comunita).trim() : '';
  b.className = 'ind st-' + s.c + (s.c === 'g' ? ' ok' : ' ko');
  b.innerHTML =
    ic(s.i, 's') +
    (com ? `<span class="it ind-c">${esc(com)}</span>` : '') +
    `<span class="it">${s.t}</span>`;
  b.title =
    (G.bozza
      ? 'Bozza: non viene salvata nel file della comunità. '
      : s.c === 'r'
        ? s.t + ': le modifiche non vengono salvate su Drive. '
        : G.sporco
          ? G.pausa && !G.errSalva
            ? 'Salvataggio sospeso: clic per riprendere. '
            : 'Ci sono modifiche non salvate. '
          : "Nessuna modifica dall'ultimo salvataggio" +
            (G.ora ? ' (alle ' + G.ora + ')' : '') +
            '. ') +
    (G.fileName ? 'File: ' + G.fileName + '. ' : 'Nessun file associato. ') +
    (G.stato === 'google'
      ? 'Le modifiche sono salvate automaticamente su Drive. Clic per salvare subito (Ctrl+S).'
      : 'Clic per salvare (Ctrl+S).');
  b.setAttribute('aria-label', (com ? com + ': ' : '') + s.t);
  aggiornaAccount();
  aggNotifiche();
}
function segnaSalvato(c) {
  G.snap = c !== undefined ? c : contenuto();
  const d = new Date();
  G.ora = z2(d.getHours()) + ':' + z2(d.getMinutes());
  aggiornaIndicatore();
}
const chiediTesto = (tit, testo, val, ok) =>
  new Promise(r => {
    modale(
      `<h2>${tit}</h2><p class="mut" style="font-size:.88rem;line-height:1.5;margin:.3rem 0 .8rem">${testo}</p><div class="fld"><input type="text" id="ct-v" value="${esc(val)}" autocomplete="off"></div><div class="row" style="justify-content:flex-end"><button class="btn" id="ct-n" type="button">Annulla</button><button class="btn pri" id="ct-y" type="button">${ok || 'Conferma'}</button></div>`,
      h => {
        const v = $('#ct-v', h),
          f = () => {
            const x = v.value.trim();
            chiudiHost();
            r(x || null);
          };
        v.focus();
        v.select();
        v.addEventListener('keydown', e => {
          if (e.key === 'Enter') f();
        });
        $('#ct-y', h).addEventListener('click', f);
        $('#ct-n', h).addEventListener('click', () => {
          chiudiHost();
          r(null);
        });
      },
      true
    );
  });
async function confermaScarto() {
  if (G.sporco && G.stato === 'google' && !G.fitt) {
    await salva('sov');
    aggiornaIndicatore();
  }
  return G.sporco
    ? conferma(
        'Modifiche non salvate',
        'Le modifiche non salvate andranno perse. Continuare?',
        'Continua'
      )
    : true;
}
