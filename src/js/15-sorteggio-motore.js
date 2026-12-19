/* ================= Sorteggio: motore ================= */
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function costruisciUnita(unite, flag) {
  const m = new Map();
  S.persone.filter(attiva).forEach(p => {
    const k = unite ? hk(p) + (flag && p.escludi ? '|x' : '') : 's' + p.id;
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(p.id);
  });
  return [...m.values()];
}
const TOL_SAB = 1;
/* v0.68.1: famiglie di ruoli scelte in «Almeno un ruolo per gruppo» (vuoto se l'opzione è spenta). */
function ruoliSel(p) {
  const t = $('#' + p + '-ruo');
  if (!t || !t.checked) return [];
  return ruoliFam()
    .map(f => f[0])
    .filter(k => {
      const x = $('#' + p + '-ruo-opz input[data-ruo="' + k + '"]');
      return !!(x && x.checked);
    });
}
const parSab = () => ({
  dim: Math.max(1, +$('#s-dim').value || 7),
  tol: TOL_SAB,
  casa: $('#s-casa').checked,
  ruoli: ruoliSel('s'),
  unite: $('#s-unite').checked,
  eq: 0,
  liv: false,
  livf: 0,
  rari: false,
  car: !$('#s-car').checked,
  flag: $('#s-flag').checked,
  rc: $('#s-rc').checked,
  idon: $('#s-idon').checked,
  ciclo: $('#s-ciclo .on').dataset.v === 'ciclo',
  abb: !!($('#s-abb') && $('#s-abb').checked),
  fonte: ($('#s-fonte') || {}).value || 'tutti',
  fmb:
    +(($('#s-fmb .on') || {}).dataset || {}).v ||
    0 /* v0.85: fascia della frequenza media in %, 0 = spenta */
});
const parMar = () => ({
  modo: $('#m-modo .on').dataset.v,
  n: +$('#m-n').value || 1,
  unite: $('#m-unite').checked,
  rc: $('#m-rc').checked,
  idon: $('#m-idon').checked,
  ruoli: ruoliSel('m'),
  casa: $('#m-casa').checked,
  liv: false,
  rari: false,
  car: !$('#m-car').checked,
  flag: $('#m-flag').checked,
  abb: !!($('#m-abb') && $('#m-abb').checked),
  fonte: ($('#m-fonte') || {}).value || 'tutti',
  fmb: +(($('#m-fmb .on') || {}).dataset || {}).v || 0
});
const sincResp = b => {
  b.cont.slice(0, -1).forEach(c => {
    c.resp = c.unita.length ? uk(c.unita[0]) : null;
  });
};
const ordCogn = us =>
  us.slice().sort((a, b) => {
    const x = upers(a)[0],
      y = upers(b)[0];
    return (x ? x.cognome : '').localeCompare(y ? y.cognome : '', 'it');
  });
const rnd = a => a[Math.floor(Math.random() * a.length)];
/* Motivo per cui un'unità (singolo o coppia) non partecipa al sorteggio; null se partecipa. */
function motivoNo(u, o, m) {
  const ps = upers(u);
  if (o.flag) {
    const e = ps.filter(p => p.escludi);
    if (e.length) return e.length === ps.length ? 'Escluso (flag)' : 'Un coniuge escluso (flag)';
  }
  if (o.car && ps.some(p => p.ruoli.carisma)) return 'Carisma';
  const k = m === 'sab' ? 'dispS' : 'dispM',
    nd = ps.filter(p => p[k] === false);
  if (nd.length) {
    const g = 'per «' + incNome(m) + '»';
    return ps.length === 1
      ? 'Non disponibile ' + g
      : (nd.length === ps.length ? 'Non disponibili ' : 'Un coniuge non disponibile ') + g;
  }
  return null;
}
const motivoPool = (u, m) =>
  motivoNo(u, m === 'sab' ? parSab() : parMar(), m) || (m === 'mar' ? 'Non assegnato' : '');
/* Ciclo di preparazione: mappa id -> 1 se ha già preparato nel ciclo. */
const statoCiclo = () => new Map(S.persone.map(p => [p.id, p.ciclo ? 1 : 0]));
const idCiclo = p => attiva(p) && !p.escludi && p.dispS !== false && !p.ruoli.carisma;
/* Vincoli in ordine di priorità: referente, casa, macchina, poi un vincolo per ogni ruolo scelto (responsabili, cantori, lettori, ostiari, didascali). Ogni vincolo ha una catena di criteri (il primo è il preferito). */
function criteri(o) {
  const c = [],
    cg = [];
  if (o.idon && o.rc)
    cg.push(
      i => i.idon && i.coppia,
      i => i.idon
    );
  else if (o.idon) cg.push(i => i.idon);
  else if (o.rc) cg.push(i => i.coppia);
  if (cg.length) c.push({ n: 'referente', fs: cg });
  if (o.casa) c.push({ n: 'casa', fs: [i => i.casa] }, { n: 'macchina', fs: [i => i.auto] });
  const rs = o.ruoli || [];
  ruoliFam().forEach(([k, , s]) => {
    if (rs.includes(k)) c.push({ n: s, fs: [i => !!(i.rf && i.rf[k])] });
  });
  return c;
}
/* Controllo di integrità: ogni unità dell'universo compare una sola volta, nessun fratello è doppia. */
function integrita(b) {
  const err = [],
    seen = new Map(),
    pid = new Map();
  b.cont.forEach(c =>
    c.unita.forEach(u => {
      const k = uk(u);
      seen.set(k, (seen.get(k) || 0) + 1);
      u.forEach(id => pid.set(id, (pid.get(id) || 0) + 1));
    })
  );
  const univ = new Set(b.univ || []);
  univ.forEach(k => {
    const n = seen.get(k) || 0;
    if (!n) err.push('omesso ' + k);
    else if (n > 1) err.push('duplicato ' + k);
  });
  seen.forEach((n, k) => {
    if (!univ.has(k)) err.push('estraneo ' + k);
  });
  pid.forEach((n, id) => {
    if (n > 1) err.push('fratello duplicato ' + id);
  });
  return err;
}
function conIntegrita(gen) {
  let b,
    er = [];
  for (let i = 0; i < 5; i++) {
    b = gen();
    if (b.chiedi) return b;
    er = integrita(b);
    if (!er.length) return b;
  }
  throw new Error('Controllo di integrità non superato: ' + er.slice(0, 3).join(', '));
}
/* Co-preparazione per famiglia, pesata con l'età: ogni evento pesa 1 se è di oggi e cala linearmente fino a 0 al limite dell'orizzonte. */
let _cpSig = '',
  _cpMap = null;
const hkId = id => {
  const p = S.byId.get(id);
  return p ? hk(p) : null;
};
function cpAggiungi(par, ids, w) {
  w = w == null ? 1 : w;
  if (!(w > 0)) return;
  const ks = [...new Set(ids.map(hkId).filter(Boolean))];
  for (let a = 0; a < ks.length; a++)
    for (let b = a + 1; b < ks.length; b++) {
      const k = ks[a] < ks[b] ? ks[a] + '|' + ks[b] : ks[b] + '|' + ks[a];
      par.set(k, (par.get(k) || 0) + w);
    }
}
/* v0.90: un gruppo (unita) o più gruppi (gruppi), qualunque sia il tipo dell'evento */
const gruppiEvento = e =>
  e.unita || (e.tipo === 'sabato' && !e.gruppi)
    ? [e.membri && e.membri.length ? e.membri : e.unita ? e.unita.flat() : []]
    : e.gruppi && e.gruppi.length
      ? e.gruppi.map(x => x.unita.flat())
      : [];
/* v0.69.4: peso degli abbinamenti nel tempo, con l'età misurata in giri (non in mesi).
   W(coppia) = Σ_k r^k · 2^(-età_k/T½), con le preparazioni insieme ordinate dalla più recente (k = 0, 1, …).
   Giro: per la Parola un incontro in distribuzione davvero preparato (età = incontri della Parola successivi);
   per l'Eucaristia un ciclo (età = Eucaristie successive ÷ Eucaristie per ciclo). Pause, settimane alterne e
   sabati di altre comunità non contano. T½ = (N−1)/(g−1) giri: N fratelli attivi, g dimensione media degli ultimi
   30 gruppi (fratelli per gruppo delle Impostazioni se lo storico ne ha meno di 3); forzabile nelle Impostazioni.
   Funzione pura sugli eventi dati: la usano la tabella degli Abbinamenti, il sorteggio e la simulazione dei test. */
function pesoParam() {
  const d = (S.impost && S.impost.dash) || {};
  return { th: +d.th || 0, r: (d.r == null ? 50 : +d.r) / 100, dim: +d.dim || 7 };
}
function pesoGiri(ev, o) {
  o = o || {};
  const key = o.key || hkId,
    prm = Object.assign(pesoParam(), o.prm || {});
  const per = { sabato: [], martedi: [] };
  (ev || []).forEach(e => {
    if (per[e.tipo] && gruppiEvento(e).some(g => g.length)) per[e.tipo].push(e);
  });
  const cr = (a, b) => (a.inizio < b.inizio ? -1 : a.inizio > b.inizio ? 1 : 0);
  per.sabato.sort(cr);
  per.martedi.sort(cr);
  const media = (l, n) => {
    const gs = [];
    l.slice()
      .reverse()
      .some(e => {
        gruppiEvento(e).forEach(g => {
          if (g.length) gs.push(g.length);
        });
        return gs.length >= n;
      });
    const q = gs.slice(0, n);
    return q.length >= 3 ? q.reduce((a, b) => a + b, 0) / q.length : null;
  };
  const g = Math.max(2, media(per.sabato.concat(per.martedi).sort(cr), 30) || prm.dim);
  const N = Math.max(2, o.N || S.persone.filter(attiva).length);
  const Tauto = (N - 1) / (g - 1),
    T = prm.th > 0 ? prm.th : Tauto;
  const nS = Math.max(
      1,
      o.NS || S.persone.filter(p => attiva(p) && p.dispS !== false && !p.escludi).length
    ),
    gS = Math.max(1, media(per.sabato, 30) || prm.dim),
    c = Math.max(1, Math.round(nS / gS));
  const eta = new Map();
  per.martedi.forEach((e, i) => eta.set(e, per.martedi.length - 1 - i));
  per.sabato.forEach((e, i) => eta.set(e, (per.sabato.length - 1 - i) / c));
  const et = new Map();
  eta.forEach((a, e) =>
    gruppiEvento(e).forEach(x => {
      const ks = [...new Set(x.map(key).filter(Boolean))];
      for (let i = 0; i < ks.length; i++)
        for (let j = i + 1; j < ks.length; j++) {
          const k = ks[i] < ks[j] ? ks[i] + '|' + ks[j] : ks[j] + '|' + ks[i];
          if (!et.has(k)) et.set(k, []);
          et.get(k).push(a);
        }
    })
  );
  const w = new Map();
  et.forEach((l, k) => {
    l.sort((a, b) => a - b);
    let t = 0;
    l.forEach((a, i) => {
      t += Math.pow(prm.r, i) * Math.pow(2, -a / T);
    });
    w.set(k, t);
  });
  return {
    w,
    T,
    Tauto,
    r: prm.r,
    N,
    g,
    c,
    giri: { sabato: per.sabato.length / c, martedi: per.martedi.length }
  };
}
/* Peso delle coppie di famiglie per il sorteggio, dagli eventi pubblicati: dalla v0.89 anche quelli programmati
   (data futura), perché i sorteggi seguenti devono tenerne conto. */
function coprepPesi(fonte) {
  const ev = pubblicazioni().filter(e =>
    fonte === 'tutti' ? e.tipo === 'sabato' || e.tipo === 'martedi' : e.tipo === fonte
  );
  const prm = pesoParam(),
    sig =
      fonte +
      '|' +
      JSON.stringify(prm) +
      '|' +
      ev.map(e => e.id + e.inizio + gruppiEvento(e).length + (e.membri || []).length).join(',') +
      '#' +
      S.persone.length +
      '#' +
      S.persone.filter(attiva).length +
      '#' +
      S.persone.reduce((a, p) => a + (p.coppiaId == null ? 0 : (p.coppiaId + 1) * p.id), 0);
  if (sig === _cpSig && _cpMap) return _cpMap;
  _cpSig = sig;
  _cpMap = pesoGiri(ev).w;
  return _cpMap;
}
/* Estrazione pesata (v0.69.4): probabilità proporzionale a e^(−β·(peso medio − peso medio minimo)). β = 40. Simulazione di 3 anni
   (tests/peso.js, 120 Eucaristie, dati dimostrativi da 60): con il peso e il «migliore tra K» i fratelli «mai insieme» a uno dato
   scendono da circa 16 a circa 3 su 51 (−80% circa). */
const PESO_BETA = 40;
function rouletteE(c, m) {
  const mn = Math.min(...m),
    w = m.map(x => Math.exp(-PESO_BETA * (x - mn)));
  let r = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let i = 0; i < c.length; i++) {
    r -= w[i];
    if (r <= 0) return c[i];
  }
  return c[c.length - 1];
}
/* Sabato: un solo gruppo, estrazione costruttiva a quote. */
/* v0.69.4: con «Favorisci chi ha preparato meno insieme» si costruiscono PESO_K gruppi e si tiene quello con il peso medio
   per coppia più basso (la media, non la somma: la somma premierebbe i gruppi con più coppie di sposi) (a parità, il primo): l'estrazione pesata da sola lascia molte coppie mai abbinate. */
const PESO_K = 24;
function pesoGruppo(us, AFF) {
  const ks = [...new Set(us.flat().map(hkId).filter(Boolean))];
  let t = 0,
    n = 0;
  for (let i = 0; i < ks.length; i++)
    for (let j = i + 1; j < ks.length; j++) {
      t += AFF.get(ks[i] < ks[j] ? ks[i] + '|' + ks[j] : ks[j] + '|' + ks[i]) || 0;
      n++;
    }
  return n ? t / n : 0;
}
function genSab(o, st, opz) {
  opz = opz || {};
  if (o.fmb && !opz._uno) return genFascia('sab', o, opz, q => genSab(o, st, q));
  if (o.abb && !opz._uno) {
    const AFF = opz.abb || coprepPesi(o.fonte || 'tutti'),
      q = Object.assign({}, opz, { abb: AFF, _uno: true });
    let best = null,
      bs = Infinity;
    for (let i = 0; i < PESO_K; i++) {
      const b = genSab(o, st, q);
      if (b.chiedi) return b;
      const v = pesoGruppo(b.cont[0].unita, AFF);
      if (v < bs) {
        bs = v;
        best = b;
      }
      if (!bs) break;
    }
    return best;
  }
  const tutte = costruisciUnita(o.unite, o.flag),
    I = new Map(tutte.map(u => [uk(u), info(u)])),
    ii = u => I.get(uk(u));
  const ok = tutte.filter(u => !motivoNo(u, o, 'sab'));
  const prevKeys = new Set(opz.prev ? opz.prev.cont[0].unita.map(uk) : []);
  const bloc = opz.locks ? tutte.filter(u => opz.locks.has(uk(u)) && prevKeys.has(uk(u))) : [];
  const fissi = new Set(bloc.map(uk));
  const forz = o.flag ? ok.filter(u => !fissi.has(uk(u)) && ii(u).forza) : [];
  forz.forEach(u => fissi.add(uk(u)));
  const lib = ok.filter(u => !fissi.has(uk(u))),
    msg = [],
    dim = o.dim;
  const AFF = o.abb ? opz.abb || coprepPesi(o.fonte || 'tutti') : null;
  const gr = [...bloc, ...forz];
  let tot = gr.reduce((s, u) => s + u.length, 0),
    pool = lib,
    wrap = false,
    rem = [];
  const cOn = o.ciclo || !!opz.serie;
  if (cOn) {
    const da = lib.filter(u => u.every(id => !st.get(id))),
      nDa = da.reduce((s, u) => s + u.length, 0);
    if (nDa < dim - tot) {
      if (opz.wrap === 'no') {
        pool = da;
        msg.push(`Gruppo ridotto: restano solo ${nDa} fratelli da preparare nel ciclo.`);
      } else if (opz.wrap === 'si' || nDa === 0) {
        wrap = true;
        rem = da;
        gr.push(...da);
        tot += nDa;
        pool = lib.filter(u => !da.includes(u));
        if (!o.ciclo)
          msg.push(
            nDa
              ? `Nella serie restano solo ${nDa} fratelli non ancora estratti: sono inclusi e il gruppo è completato con fratelli già estratti.`
              : 'Nella serie sono stati estratti tutti i fratelli disponibili: si riparte da capo.'
          );
      } else return { chiedi: nDa };
    } else pool = da;
  }
  const dentro = u => gr.includes(u),
    lim = u => tot + u.length <= dim + o.tol;
  /* Estrazione pesata: la probabilità cala con la media delle volte in cui il candidato ha già preparato con chi è nel gruppo. */
  const pk = c => {
    if (!AFF || !gr.length || c.length < 2) return rnd(c);
    const fg = [...new Set(gr.flatMap(u => u.map(hkId)).filter(Boolean))];
    const m = c.map(u => {
      const fu = [...new Set(u.map(hkId).filter(Boolean))];
      let t = 0,
        n = 0;
      fu.forEach(a =>
        fg.forEach(b => {
          if (a !== b) {
            t += AFF.get(a < b ? a + '|' + b : b + '|' + a) || 0;
            n++;
          }
        })
      );
      return n ? t / n : 0;
    });
    return rouletteE(c, m);
  };
  for (const c of criteri(o)) {
    let fatto = false,
      uso = -1;
    for (let k = 0; k < c.fs.length && !fatto; k++) {
      const f = c.fs[k];
      if (gr.some(u => f(ii(u)))) {
        fatto = true;
        uso = k;
        break;
      }
      let cand = pool.filter(u => !dentro(u) && f(ii(u)) && lim(u)),
        fb = false;
      if (!cand.length && cOn) {
        cand = lib.filter(u => !dentro(u) && f(ii(u)) && lim(u));
        fb = cand.length > 0;
      }
      if (cand.length) {
        const u = pk(cand);
        gr.push(u);
        tot += u.length;
        fatto = true;
        uso = k;
        if (fb)
          msg.push(
            `Vincolo «${c.n}» soddisfatto da un fratello ${o.ciclo ? 'che ha già preparato nel ciclo' : 'già estratto nella serie'}.`
          );
      }
    }
    if (!fatto) msg.push(`Vincolo «${c.n}» non soddisfatto: nessun candidato.`);
    else if (uso > 0 && c.n === 'referente')
      msg.push("Nessuna coppia idonea disponibile: la precedenza va all'idoneità.");
  }
  if (AFF) {
    while (tot < dim) {
      const r = pool.filter(u => !dentro(u));
      if (!r.length) break;
      const u = pk(r);
      gr.push(u);
      tot += u.length;
    }
  } else
    for (const u of shuffle(pool.filter(u => !dentro(u)))) {
      if (tot >= dim) break;
      gr.push(u);
      tot += u.length;
    }
  if (tot < dim)
    msg.push(`Gruppo di ${tot} fratelli: candidati insufficienti per arrivare a ${dim}.`);
  const cgc = criteri(o).find(c => c.n === 'referente');
  let resp = null;
  if (cgc) {
    for (const f of cgc.fs) {
      const c = gr.filter(u => f(ii(u)));
      if (c.length) {
        resp = rnd(c);
        break;
      }
    }
  }
  const inG = new Set(gr.map(uk));
  let us = ordCogn(gr);
  if (resp) {
    const i = us.findIndex(u => uk(u) === uk(resp));
    if (i > 0) us.unshift(us.splice(i, 1)[0]);
  }
  return {
    cont: [
      { unita: us, resp: cgc && us.length ? uk(us[0]) : null },
      { unita: ordCogn(tutte.filter(u => !inG.has(uk(u)))), resp: null }
    ],
    eventoId: null,
    par: { dim, tol: o.tol, rsp: !!cgc },
    univ: tutte.map(uk),
    msg,
    wrap,
    remIds: rem.flat(),
    ciclo: o.ciclo,
    reg: null
  };
}
/* Martedì: i vincoli sono assegnati a tutti i gruppi per primi, poi si riempie sempre il gruppo più piccolo. */
function genMar(o, opz) {
  opz = opz || {};
  if (o.fmb && !opz._uno) return genFascia('mar', o, opz, q => genMar(o, q));
  const tutte = costruisciUnita(o.unite, o.flag),
    prev = opz.prev;
  const ok = tutte.filter(u => !motivoNo(u, o, 'mar')),
    escl = tutte.filter(u => motivoNo(u, o, 'mar'));
  const tot = ok.reduce((s, u) => s + u.length, 0),
    G = Math.max(
      1,
      Math.min(o.modo === 'n' ? o.n : Math.round(tot / Math.max(1, o.n)), ok.length || 1)
    );
  const U = ok.map(u => ({ u, i: info(u), g: -1 })),
    M = Array.from({ length: G }, () => []),
    msg = [];
  if (prev && opz.locks)
    prev.cont.slice(0, -1).forEach((c, gi) => {
      if (gi >= G) return;
      c.unita.forEach(pu => {
        if (!opz.locks.has(uk(pu))) return;
        const x = U.find(z => z.i.key === uk(pu) && z.i.n === pu.length);
        if (x && x.g < 0) {
          x.g = gi;
          M[gi].push(x);
        }
      });
    });
  const libere = () => U.filter(x => x.g < 0),
    size = g => M[g].reduce((s, x) => s + x.i.n, 0),
    ordine = shuffle([...Array(G).keys()]);
  const AFF = o.abb || opz.serie ? opz.abb || coprepPesi(o.fonte || 'tutti') : null;
  const aff = (x, g) => {
    if (!AFF || !M[g].length) return 0;
    const fg = [...new Set(M[g].flatMap(z => z.u.map(hkId)).filter(Boolean))],
      fx = [...new Set(x.u.map(hkId).filter(Boolean))];
    let t = 0,
      n = 0;
    fx.forEach(a =>
      fg.forEach(b => {
        if (a !== b) {
          t += AFF.get(a < b ? a + '|' + b : b + '|' + a) || 0;
          n++;
        }
      })
    );
    return n ? t / n : 0;
  };
  const roul = (c, wf) => {
    const w = c.map(wf);
    let r = Math.random() * w.reduce((p, q) => p + q, 0);
    for (let i = 0; i < c.length; i++) {
      r -= w[i];
      if (r <= 0) return c[i];
    }
    return c[c.length - 1];
  };
  for (const c of criteri(o)) {
    let manca = 0,
      fb = 0;
    for (const g of ordine) {
      let fatto = false;
      for (let k = 0; k < c.fs.length && !fatto; k++) {
        const f = c.fs[k];
        if (M[g].some(x => f(x.i))) {
          fatto = true;
          if (k > 0) fb++;
          break;
        }
        let cand = libere().filter(x => f(x.i));
        if (c.n === 'referente' && opz.refUsati) {
          const cn = cand.filter(x => !opz.refUsati.has(x.i.key));
          if (cn.length) cand = cn;
        }
        if (cand.length) {
          const x =
            AFF && cand.length > 1 && M[g].length
              ? rouletteE(
                  cand,
                  cand.map(y => aff(y, g))
                )
              : rnd(cand);
          x.g = g;
          M[g].push(x);
          fatto = true;
          if (k > 0) fb++;
        }
      }
      if (!fatto) manca++;
    }
    if (fb && c.n === 'referente')
      msg.push(`Referente: in ${fb} gruppi non c'era una coppia idonea, scelto un idoneo.`);
    if (manca)
      msg.push(`Vincolo «${c.n}» non soddisfatto in ${manca} gruppi: candidati insufficienti.`);
  }
  shuffle(libere()).forEach(x => {
    const sz = M.map((_, g) => size(g)),
      mn = Math.min(...sz),
      cg = sz.map((s, i) => (s === mn ? i : -1)).filter(i => i >= 0),
      g =
        AFF && cg.length > 1
          ? rouletteE(
              cg,
              cg.map(h => aff(x, h))
            )
          : rnd(cg);
    x.g = g;
    M[g].push(x);
  });
  const cgc = criteri(o).find(c => c.n === 'referente');
  const cont_ = M.map((m, gi) => {
    let pick = null;
    const pr = prev && opz.locks && prev.cont[gi] && prev.cont[gi].resp;
    if (pr != null && opz.locks.has(pr)) pick = m.find(z => z.i.key === pr) || null;
    if (!pick) {
      let c = [];
      if (cgc) {
        for (const f of cgc.fs) {
          c = m.filter(x => f(x.i));
          if (c.length) break;
        }
      }
      if (!c.length) c = m;
      if (opz.refUsati) {
        const cu = c.filter(x => !opz.refUsati.has(x.i.key));
        if (cu.length) c = cu;
      }
      if (c.length) pick = rnd(c);
    }
    const us = ordCogn(m.map(x => x.u));
    if (pick) {
      const i = us.findIndex(u => uk(u) === pick.i.key);
      if (i > 0) us.unshift(us.splice(i, 1)[0]);
    }
    return { unita: us, resp: us.length ? uk(us[0]) : null };
  });
  return {
    cont: [...cont_, { unita: ordCogn(escl), resp: null }],
    eventoId: null,
    par: { G },
    univ: tutte.map(uk),
    msg
  };
}
const indiceCas = () => null;
const msgHtml = b => {
  const w = [...(b.msg || [])],
    er = b.univ ? integrita(b) : [];
  if (er.length) w.push('Controllo di integrità non superato: ' + er.slice(0, 3).join(', '));
  return w.map(x => ` · <span class="w">${esc(x)}</span>`).join('');
};
function chiediScelta(titolo, testo, bott) {
  return new Promise(ris => {
    modale(
      `<h2>${titolo}</h2><p style="line-height:1.55;margin:.5rem 0 1rem">${testo}</p><div class="row" style="justify-content:flex-end">${bott.map(([v, t, c]) => `<button class="btn ${c || ''}" data-r="${v}" type="button">${t}</button>`).join('')}</div>`,
      h => {
        h.onclick = e => {
          const b = e.target.closest('[data-r]');
          if (b) {
            h.onclick = null;
            chiudiHost();
            ris(b.dataset.r);
          }
        };
      },
      true
    );
  });
}
/* Esecuzione del sorteggio */
async function sorteggia() {
  usoConta('sorteggio');
  if (SOST) {
    SOST = null;
    sostClassi();
  }
  if (!S.persone.some(attiva)) {
    toast("Nessun fratello attivo nell'elenco: aprire un file o importare un elenco.");
    return;
  }
  if (serAttiva()) {
    if (S.serie.fase === 'prog') {
      toast('Prima avvia la serie con «Avvia la serie».');
      return;
    }
    await serieSorteggia();
    return;
  }
  if (S.mode === 'sab') {
    const o = parSab();
    try {
      const gen = w =>
        conIntegrita(() => genSab(o, statoCiclo(), { prev: S.board.sab, locks: S.lock, wrap: w }));
      let bd = gen();
      if (bd.chiedi) {
        const r = await chiediFineCiclo(bd.chiedi, o.dim);
        if (r === 'annulla') return;
        bd = gen(r);
      }
      S.board.sab = bd;
      S.hist.sab = { u: [], r: [] };
    } catch (e) {
      errore(e);
      return;
    }
  } else {
    const o = parMar();
    try {
      S.board.mar = conIntegrita(() => genMar(o, { prev: S.board.mar, locks: S.lock }));
      S.hist.mar = { u: [], r: [] };
    } catch (e) {
      errore(e);
      return;
    }
  }
  S.sel = null;
  MULTI.clear();
  {
    const b = S.board[S.mode];
    registra(
      'sorteggio',
      S.mode === 'sab'
        ? `Gruppo unico: ${b.cont[0].unita.flat().length} fratelli`
        : `Distribuzione in ${b.cont.length - 1} gruppi`
    );
    aggiornaIndicatore();
  }
  if (innerWidth <= 760) $$('.par').forEach(x => x.classList.add('coll'));
  rendiBoard(S.mode);
  toast(S.mode === 'sab' ? 'Gruppo estratto.' : 'Gruppi creati.');
}
