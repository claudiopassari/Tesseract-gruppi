/* ---- Salvataggio automatico: ogni modifica viene scritta subito nel file dati su Drive ---- */
/* ---- Salvataggio condiviso tra più utenti (v0.44): fusione a tre vie, controllo periodico, nessuna finestra di conflitto ---- */
const clonaJ = o => JSON.parse(JSON.stringify(o));
const eqJ = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const conTimeout = (p, ms) => {
  let t;
  return Promise.race([
    p,
    new Promise((_, rj) => {
      t = setTimeout(
        () =>
          rj(new Error('Tempo scaduto nella comunicazione con Drive: nuovo tentativo automatico.')),
        ms || 40000
      );
    })
  ]).finally(() => clearTimeout(t));
};
function datiBase() {
  return {
    comunita: S.impost.comunita || '',
    persone: clonaJ(S.persone),
    luoghi: clonaJ(S.luoghi),
    unite: clonaJ(S.unite),
    respinti: clonaJ(S.respinti),
    storico: clonaJ(S.storico),
    impost: clonaJ({
      orari: S.impost.orari,
      mesi: S.impost.mesi,
      regCiclo: S.impost.regCiclo,
      inc: S.impost.inc,
      descFmt: S.impost.descFmt,
      nomiBrevi: S.impost.nomiBrevi !== false,
      calStile: S.impost.calStile || {},
      comp: normComp(S.impost.comp),
      dash: normDash(S.impost.dash)
    }),
    serie: clonaJ(serieFile()),
    bozze: clonaJ(bozzeFile()),
    pause: clonaJ(pauseFile()),
    modelli: clonaJ(modelliFile())
  };
}
const baseStr = () => JSON.stringify(datiBase());
function luoghiDaFile(lu) {
  const a = lu.map((l, i) => ({
    id: +l.id || i + 1,
    nome: String(l.nome || ''),
    ind: String(l.ind || ''),
    lat: typeof l.lat === 'number' ? l.lat : null,
    lng: typeof l.lng === 'number' ? l.lng : null,
    casa: l.casa === true
  }));
  luoghiCasaNorm(a);
  return a;
}
function daFile(j) {
  const im = j.impost || {};
  return {
    comunita: String(j.comunita || ''),
    persone: (j.persone || []).map(p => normP(clonaJ(p))),
    luoghi: luoghiDaFile(j.luoghi || im.luoghi || []),
    unite: normUnite(j.unite),
    respinti: normRespinti(j.respinti),
    storico: normStorico(j.storico),
    impost: clonaJ({
      orari: im.orari,
      mesi: im.mesi,
      regCiclo: im.regCiclo,
      inc: im.inc,
      descFmt: im.descFmt,
      nomiBrevi: im.nomiBrevi !== false,
      calStile: normCalStile(im.calStile),
      comp: normComp(im.comp),
      dash: normDash(im.dash)
    }),
    registro: Array.isArray(j.registro)
      ? j.registro
          .filter(x => x && x.m)
          .map(x => ({ t: x.t, tipo: x.tipo || 'sistema', m: String(x.m) }))
      : [],
    serie: normSerie(j.serie),
    bozze: normBozze(j.bozze),
    pause: normPause(j.pause),
    modelli: normModelli(j.modelli, normCalStile(im.calStile))
  };
}
const isOgg = x => x && typeof x === 'object' && !Array.isArray(x);
/* Regola: un campo modificato qui prevale; un campo modificato soltanto altrove viene accolto. */
function mergeVal(b, l, r) {
  if (r === undefined) return l;
  if (l === undefined) return r;
  if (isOgg(l) && isOgg(r)) {
    const bb = isOgg(b) ? b : {},
      o = {};
    new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => {
      const v = mergeVal(bb[k], l[k], r[k]);
      if (v !== undefined) o[k] = v;
    });
    return o;
  }
  if (eqJ(l, r)) return l;
  return eqJ(l, b) ? r : l;
}
function unisciLista(b, l, r) {
  const mb = new Map(b.map(x => [x.id, x])),
    ml = new Map(l.map(x => [x.id, x])),
    mr = new Map(r.map(x => [x.id, x])),
    ids = [],
    visti = new Set();
  [l, r, b].forEach(a =>
    a.forEach(x => {
      if (!visti.has(x.id)) {
        visti.add(x.id);
        ids.push(x.id);
      }
    })
  );
  const out = [];
  ids.forEach(id => {
    const B = mb.get(id),
      L = ml.get(id),
      R = mr.get(id);
    if (L && R) out.push(mergeVal(B, L, R));
    else if (L) {
      if (B && eqJ(L, B)) return;
      out.push(L);
    } /* eliminata altrove e non modificata qui: resta eliminata; altrimenti si conserva */
    else if (R) {
      if (B && eqJ(R, B)) return;
      out.push(R);
    }
  }); /* eliminata qui e non modificata altrove: resta eliminata; altrimenti si conserva */
  return out;
}
/* Due utenti che aggiungono un fratello nello stesso momento ottengono lo stesso numero: la versione locale riceve un nuovo numero. */
function rimappaCollisioni(b, l, r) {
  const bi = new Set(b.persone.map(x => x.id)),
    mr = new Map(r.persone.map(x => [x.id, x])),
    mapId = new Map();
  let mx = Math.max(
    0,
    ...l.persone.map(x => x.id),
    ...r.persone.map(x => x.id),
    ...b.persone.map(x => x.id)
  );
  l.persone.forEach(x => {
    const y = mr.get(x.id);
    if (!bi.has(x.id) && y && !eqJ(x, y)) {
      mapId.set(x.id, ++mx);
      x.id = mx;
    }
  });
  const cb = new Set(b.persone.map(x => x.coppiaId).filter(v => v != null)),
    cr = new Set(r.persone.map(x => x.coppiaId).filter(v => v != null)),
    mapC = new Map();
  let mc = Math.max(
    0,
    ...[...l.persone, ...r.persone, ...b.persone].map(x => (x.coppiaId == null ? 0 : x.coppiaId))
  );
  l.persone.forEach(x => {
    if (x.coppiaId != null && !cb.has(x.coppiaId) && cr.has(x.coppiaId)) {
      const stessi = r.persone
        .filter(y => y.coppiaId === x.coppiaId)
        .every(y => l.persone.some(q => q.id === y.id && q.coppiaId === x.coppiaId));
      if (!stessi) {
        if (!mapC.has(x.coppiaId)) mapC.set(x.coppiaId, ++mc);
        x.coppiaId = mapC.get(x.coppiaId);
      }
    }
  });
  return mapId;
}
function sanaCoppie(ps) {
  const g = new Map();
  ps.forEach(p => {
    if (p.coppiaId != null) {
      if (!g.has(p.coppiaId)) g.set(p.coppiaId, []);
      g.get(p.coppiaId).push(p);
    }
  });
  g.forEach(a => {
    if (a.length === 1) a[0].coppiaId = null;
    else if (a.length > 2)
      a.slice(2).forEach(p => {
        p.coppiaId = null;
      });
  });
}
function unisciReg(a, b) {
  const m = new Map();
  [...b, ...a].forEach(x => {
    if (x && x.m) m.set(x.t + '|' + x.m, x);
  });
  return [...m.values()].sort((p, q) => String(p.t).localeCompare(String(q.t))).slice(-1000);
}
/* v0.63: elenchi di chiavi (unite, respinti) a tre vie: presente se è in entrambi, oppure se è nuovo da una parte; tolto da una parte e già presente nella base, resta tolto. */
function unisciChiavi(b, l, r, kf) {
  const mk = a => new Map((a || []).map(x => [kf(x), x])),
    B = mk(b),
    L = mk(l),
    R = mk(r),
    out = [];
  new Set([...L.keys(), ...R.keys()]).forEach(k => {
    const inL = L.has(k),
      inR = R.has(k),
      inB = B.has(k);
    if ((inL && inR) || (inL && !inB) || (inR && !inB)) out.push(L.get(k) || R.get(k));
  });
  return out;
}
/* Un fratello unita su un dispositivo e modificata su un altro: la modifica passa al fratello conservata e la fratello eliminato non risorge. */
function fondiUnite(u, base) {
  let n = 0;
  (u.unite || []).forEach(r => {
    const i = u.persone.findIndex(p => p.id === r.da),
      K = u.persone.find(p => p.id === r.a);
    if (i < 0 || !K) return;
    const X = u.persone[i],
      B = (base.persone || []).find(p => p.id === r.da);
    if (!B) return;
    Object.keys(X).forEach(k => {
      if (['id', 'coppiaId'].includes(k) || eqJ(X[k], B[k])) return;
      if (k === 'lat' || k === 'lng') return;
      if (k === 'ruoli') {
        Object.keys(X.ruoli).forEach(q => {
          if (X.ruoli[q] !== (B.ruoli || {})[q]) K.ruoli[q] = X.ruoli[q];
        });
        return;
      }
      if (k === 'indirizzo') {
        K.indirizzo = X.indirizzo;
        K.lat = X.lat;
        K.lng = X.lng;
        return;
      }
      K[k] = X[k];
    });
    u.persone.splice(i, 1);
    n++;
  });
  return n;
}
function applicaUnione(u) {
  S.persone = u.persone.map(p => normP(clonaJ(p)));
  S.luoghi = u.luoghi;
  S.unite = u.unite;
  S.respinti = u.respinti;
  S.storico = normStorico(u.storico);
  stOrdina();
  const im = u.impost || {};
  if (im.orari) S.impost.orari = Object.assign({}, S.impost.orari, im.orari);
  if (im.regCiclo) S.impost.regCiclo = im.regCiclo;
  if (im.inc) S.impost.inc = normInc(im.inc);
  if (im.descFmt) S.impost.descFmt = im.descFmt === 'compatto' ? 'compatto' : 'esteso';
  S.impost.nomiBrevi = im.nomiBrevi !== false;
  if (im.mesi) S.impost.mesi = clampMesi(im.mesi);
  S.impost.calStile = normCalStile(im.calStile);
  try {
    stileAggImp();
  } catch (e) {}
  S.impost.comp = normComp(im.comp);
  try {
    compAggImpCom();
  } catch (e) {}
  S.impost.dash = normDash(im.dash);
  try {
    dsAggImp();
  } catch (e) {}
  S.impost.comunita = u.comunita;
  S.registro = u.registro;
  sanaCoppie(S.persone);
  ordina();
  riindicizza();
  unicitaRuoli();
  sincronizzaCoppie();
  LS.s('impost', S.impost);
  aggInc();
  try {
    unRimappaTutti();
  } catch (e) {}
  if (!eqJ(u.serie || null, serieFile())) serieApplica(u.serie || null);
  S.bozze = normBozze(u.bozze);
  S.pause = normPause(u.pause);
  S.modelli = normModelli(u.modelli);
  try {
    bozzeAggUI();
  } catch (e) {}
}
/* v0.66: un fratello aggiunto qui ha ricevuto un nuovo numero (collisione): lo storico locale lo segue. */
function rimappaStorico(l, mp) {
  if (!mp || !mp.size) return;
  const f = id => (mp.has(id) ? mp.get(id) : id);
  (l || []).forEach(v => {
    if (v.unita) v.unita = v.unita.map(u => u.map(f));
    if (v.gruppi)
      v.gruppi.forEach(g => {
        g.unita = g.unita.map(u => u.map(f));
        if (g.resp != null) g.resp = f(g.resp);
      });
    if (v.cic) {
      v.cic.prima = v.cic.prima.map(f);
      v.cic.dopo = v.cic.dopo.map(f);
    }
  });
}
/* Legge il file su Drive e lo integra con i dati locali; restituisce true se i dati locali sono cambiati. */
async function integraRemoto(m) {
  try {
    geoScan(true);
  } catch (e) {} /* v0.62: gli indirizzi cambiati qui si accodano prima di fondere; quelli arrivati da altri non si accodano */
  const j = await conTimeout(driveLeggi(G.fileId)),
    rem = daFile(j),
    loc = datiBase();
  let base = null;
  try {
    base = G.base ? JSON.parse(G.base) : null;
  } catch (e) {}
  if (!base) base = clonaJ(rem);
  const mp = rimappaCollisioni(base, loc, rem);
  const u = {
    comunita: mergeVal(base.comunita, loc.comunita, rem.comunita),
    persone: unisciLista(base.persone, loc.persone, rem.persone),
    luoghi: unisciLista(base.luoghi, loc.luoghi, rem.luoghi),
    impost: mergeVal(base.impost, loc.impost, rem.impost),
    registro: unisciReg(S.registro, rem.registro)
  };
  rimappaSerie(loc.serie, mp);
  u.serie = unisciSerie(base.serie, loc.serie, rem.serie);
  rimappaBozze(loc.bozze, mp);
  u.bozze = unisciLista(base.bozze || [], loc.bozze, rem.bozze);
  u.pause = unisciLista(base.pause || [], loc.pause, rem.pause);
  u.modelli = unisciLista(base.modelli || [], loc.modelli, rem.modelli);
  rimappaStorico(loc.storico, mp);
  u.storico = unisciLista(base.storico || [], loc.storico, rem.storico);
  u.unite = unisciChiavi(base.unite, loc.unite, rem.unite, x => x.da);
  u.respinti = unisciChiavi(base.respinti, loc.respinti, rem.respinti, x => x);
  const ripristinate = fondiUnite(u, base);
  if (ripristinate)
    registra(
      'file',
      `${ripristinate} ${ripristinate === 1 ? 'modifica' : 'modifiche'} a fratelli uniti su un altro dispositivo passate al fratello conservata`
    );
  sanaCoppie(u.persone);
  const cambiato = !eqJ(
    {
      c: u.comunita,
      p: u.persone,
      l: u.luoghi,
      i: u.impost,
      u: u.unite,
      r: u.respinti,
      s: u.storico,
      z: u.serie,
      b: u.bozze,
      q: u.pause,
      j: u.modelli
    },
    {
      c: loc.comunita,
      p: loc.persone,
      l: loc.luoghi,
      i: loc.impost,
      u: loc.unite,
      r: loc.respinti,
      s: loc.storico,
      z: loc.serie,
      b: loc.bozze,
      q: loc.pause,
      j: loc.modelli
    }
  );
  if (cambiato) {
    applicaUnione(u);
    if (S.selId != null && mp.has(S.selId)) S.selId = mp.get(S.selId);
  } else S.registro = u.registro;
  G.base = JSON.stringify({
    comunita: rem.comunita,
    persone: rem.persone,
    luoghi: rem.luoghi,
    unite: rem.unite,
    respinti: rem.respinti,
    storico: rem.storico,
    impost: rem.impost,
    serie: rem.serie,
    bozze: rem.bozze,
    pause: rem.pause,
    modelli: rem.modelli
  });
  G.fileMod = m;
  if (cambiato) resetDH();
  return cambiato;
}
function renderSicuro() {
  const a = document.activeElement;
  let k = null;
  if (a && a.dataset && a.dataset.k && !a.dataset.ed)
    k = { k: a.dataset.k, pid: a.dataset.pid, s: a.selectionStart, e: a.selectionEnd };
  renderTutto();
  if (k) {
    const q = document.querySelector(`[data-k="${k.k}"]` + (k.pid ? `[data-pid="${k.pid}"]` : ''));
    if (q) {
      q.focus();
      try {
        q.setSelectionRange(k.s, k.e);
      } catch (e) {}
    }
  }
}
/* Controllo periodico (30 s e al ritorno sulla pagina): le modifiche degli altri utenti vengono integrate senza domande. */
async function sincronizza(forzato) {
  if (G.stato !== 'google' || G.fitt || !G.fileId || G.incorso || G.pausa || G.sync) return;
  if (G.bozza || (G.agg && G.agg !== 'ok')) return;
  if (!forzato && (document.hidden || Date.now() - (G.ultimoInput || 0) < 4000)) return;
  G.sync = true;
  try {
    const m = await conTimeout(verificaAggancio(), 30000);
    if (!G.fileMod || m === G.fileMod || G.incorso) return;
    const sporco = G.sporco,
      camb = await integraRemoto(m);
    if (!sporco) {
      G.snap = contenuto();
      aggiornaIndicatore();
    } else aggiornaIndicatore();
    if (camb) {
      renderSicuro();
      registra('file', 'Integrate le modifiche di un altro utente');
      toast('Dati aggiornati con le modifiche di un altro utente.');
    }
  } catch (e) {
  } finally {
    G.sync = false;
  }
}
setInterval(() => sincronizza(false), 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sincronizza(true);
});
window.addEventListener('focus', () => sincronizza(true));
document.addEventListener(
  'input',
  () => {
    G.ultimoInput = Date.now();
  },
  true
);
async function salva(modo) {
  const auto = modo === 'auto';
  if (modo === 'sov') usoConta('salva');
  if (G.fitt) {
    if (!auto) toast('Dati dimostrativi: non vengono salvati.');
    return;
  }
  if (auto && (G.stato !== 'google' || G.pausa || (contenuto() === G.snap && !G.migraPend))) return;
  if (G.stato !== 'google') {
    if (!auto) salvaLocale();
    return;
  }
  /* v0.74.1: la bozza non si scrive mai nel file della comunità (solo con «Sostituisci»). */
  if (G.bozza) {
    if (!auto) bozzaAvvisoSalva();
    return;
  }
  if (G.agg && G.agg !== 'ok') {
    if (!auto) risolviAggancio();
    return;
  }
  if (modo === 'sov') G.pausa = false;
  if (G.incorso) return;
  if (G.sync) {
    clearTimeout(G.tRit);
    G.tRit = setTimeout(() => {
      G.tRit = null;
      salva(modo);
    }, 500);
    return;
  }
  G.incorso = true;
  clearTimeout(G.tRit);
  G.tRit = null;
  aggiornaIndicatore();
  let integrato = false;
  try {
    if (G.fileId) {
      const forza = !!G.forza || modo === 'forza';
      G.forza = false;
      const m = await conTimeout(verificaAggancio());
      if (!forza && G.fileMod && m !== G.fileMod) integrato = await integraRemoto(m);
      const c = contenuto(),
        nb = baseStr(),
        testo = JSON.stringify(datiFile());
      const r = await conTimeout(driveScrivi(G.fileId, testo));
      G.fileMod = r.modifiedTime;
      G.base = nb;
      if (!auto) {
        registra('file', 'Salvato ' + G.fileName);
        toast('Salvato: ' + G.fileName);
      }
      G.incorso = false;
      G.errSalva = false;
      G.tentativi = 0;
      segnaSalvato(c);
    } else {
      const base = await cartella('dati'),
        n = nomeFile(),
        ex = await fileDati();
      if (ex.length) {
        G.incorso = false;
        G.pausa = true;
        aggiornaIndicatore();
        await adottaFileComparso(ex);
        return;
      }
      const c = contenuto(),
        nb = baseStr(),
        testo = JSON.stringify(datiFile());
      const r = await driveCrea(n, testo, base);
      G.fileId = r.id;
      G.fileName = n;
      G.fileMod = r.modifiedTime;
      G.origine = 'drive';
      G.base = nb;
      registra('file', 'Creato ' + n);
      toast('File dati creato su Drive: ' + n);
      G.incorso = false;
      G.errSalva = false;
      G.tentativi = 0;
      segnaSalvato(c);
    }
    rendiImp();
    if (integrato) {
      renderSicuro();
      toast('Integrate le modifiche di un altro utente.');
    }
  } catch (e) {
    G.incorso = false;
    if (e && e.aggancio) {
      aggiornaIndicatore();
      return;
    }
    G.errSalva = true;
    const k = G.tentativi || 0;
    G.tentativi = k + 1;
    G.tRit = setTimeout(
      () => {
        G.tRit = null;
        salva('auto');
      },
      Math.min(60000, 5000 * Math.pow(2, k))
    );
    aggiornaIndicatore();
    if (!auto || k === 0) errore(e);
  }
}
function salvaLocale() {
  const n = G.fileName || nomeFile(),
    c = contenuto();
  registra('file', 'Scaricato ' + n);
  scarica(n, JSON.stringify(datiFile()), 'application/json;charset=utf-8');
  G.fileName = n;
  G.origine = 'locale';
  segnaSalvato(c);
  rendiImp();
  toast('File scaricato: ' + n);
}
function azzeraSessione() {
  S.board = { sab: null, mar: null };
  serieAzzera();
  S.hist = { sab: { u: [], r: [] }, mar: { u: [], r: [] } };
  S.lock.clear();
  S.sel = null;
  S.selId = null;
  S.mapSel = null;
  S.cal.caricati = new Set();
}
function renderTutto() {
  rendiFratelli();
  rendiDettaglio();
  rendiBoard('sab');
  rendiBoard('mar');
  rendiCal();
  rendiImp();
  aggiornaAccount();
  aggiornaIndicatore();
  rendiLuoghi();
  Mappa.sporca = true;
  if (S.tab === 'abbinamenti' && window.__abb) window.__abb.rendi();
}
async function caricaDaDrive(f) {
  const j = await driveLeggi(f.id);
  const prec = { id: G.fileId, name: G.fileName, agg: G.agg };
  G.fileId = f.id;
  G.fileName = f.name;
  G.agg = 'ok';
  avviso('aggancio', null);
  try {
    G.fileMod = await verificaAggancio(true);
  } catch (e) {
    if (!e.aggancio) Object.assign(G, { fileId: prec.id, fileName: prec.name, agg: prec.agg });
    throw e;
  }
  caricaDati(j);
  G.pausa = false;
  rinominaFile().catch(e => {
    if (e instanceof ErrSess) errore(e);
  });
  G.origine = 'drive';
  G.base = baseStr();
  azzeraSessione();
  resetDH();
  segnaSalvato();
  renderTutto();
}
