/* ---- v0.98: tempo di riferimento, precedenza nei turni (v0.99.3) e scambi di miglioramento del sorteggio ----
   Tempo di riferimento: le preparazioni che servono perché ognuno possa preparare con tutti, (N − 1) ÷ (g − 1) con N fratelli
   attivi e g fratelli per gruppo (media degli ultimi 30 gruppi pubblicati, altrimenti 7), con un margine di una volta e mezza;
   in giorni è il tempo coperto dalle ultime K Parole pubblicate (una a settimana se lo storico è più corto). Cambia da solo
   quando cambia il numero dei fratelli.
   Scambi: dopo l'estrazione (che rispetta lucchetti, ciclo, disponibilità e vincoli) si provano scambi in ordine casuale, fra
   gruppi (Parola) o fra il gruppo e chi può entrare (Eucaristia), di unità della stessa dimensione: le dimensioni restano
   identiche e uno scambio si tiene solo se nessun vincolo resta scoperto e se il costo scende (a parità, a caso). Costo in
   quest'ordine di importanza: presenti attesi (nessun gruppo rosso), precedenza nel ciclo (v0.99.3: prima chi aspetta da
   più tempo, a parità chi ha preparato meno nel tempo di riferimento), abbinamenti (coppie di famiglie già insieme nel tempo di riferimento). Prima i primi
   due, poi gli abbinamenti con un numero di scambi che dipende dal livello (Normale, Forte).
   Simulazione di due anni su dati dimostrativi (58 fratelli, gruppi da 7, comunità con molti fratelli poco presenti): nella
   Parola i gruppi rossi scendono da circa 1 su 3 a quasi nessuno. La modalità «Automatico» della v0.98 (turni senza ciclo)
   è stata tolta nella v0.99.3: ignorava le marcature manuali del ciclo. Solo function e var. */
var SC_ABB_MAR = [0, 300, 1500],
  SC_ABB_SAB = [0, 800, 3000],
  SC_BASE = 1500,
  SC_STALLO = 300,
  TRC = null;
function tempoRif() {
  const l = pubblicazioni(),
    chiave = l.length + '|' + S.persone.length + '|' + ymd(new Date());
  if (TRC && TRC.l === l && TRC.k === chiave) return TRC.v;
  const gs = [];
  l.filter(e => e.tipo === 'sabato' || e.tipo === 'martedi')
    .slice()
    .sort((a, b) => (a.inizio < b.inizio ? 1 : -1))
    .some(e => {
      gruppiEvento(e).forEach(g => {
        if (g.length) gs.push(g.length);
      });
      return gs.length >= 30;
    });
  const g = Math.max(2, gs.length >= 3 ? gs.reduce((a, b) => a + b, 0) / gs.length : 7),
    N = Math.max(2, S.persone.filter(attiva).length),
    K = Math.max(2, Math.ceil(((N - 1) / (g - 1)) * 1.5)),
    oggi = ymd(new Date()),
    mar = l
      .filter(e => e.tipo === 'martedi' && String(e.inizio).slice(0, 10) <= oggi)
      .map(e => String(e.inizio).slice(0, 10))
      .sort()
      .reverse();
  let dal;
  if (mar.length >= K) dal = mar[K - 1];
  else {
    const d = new Date();
    d.setDate(d.getDate() - 7 * K);
    dal = ymd(d);
  }
  const giorni = Math.max(7, Math.round((new Date(oggi) - new Date(dal)) / 864e5));
  TRC = { l, k: chiave, v: { K, N, g, dal, giorni } };
  return TRC.v;
}
/* Coppie di famiglie già insieme dal `dal` del tempo di riferimento (anche gli eventi già programmati). */
function abbConteggi(fonte) {
  const dal = tempoRif().dal,
    m = new Map();
  pubblicazioni()
    .filter(
      e =>
        (fonte === 'tutti' ? e.tipo === 'sabato' || e.tipo === 'martedi' : e.tipo === fonte) &&
        String(e.inizio).slice(0, 10) >= dal
    )
    .forEach(e => gruppiEvento(e).forEach(g => cpAggiungi(m, g)));
  return m;
}
/* Eucaristie per fratello nel tempo di riferimento e data dell'ultima (o della prossima già programmata). */
function turniEu() {
  const dal = tempoRif().dal,
    n = new Map(),
    ult = new Map();
  pubblicazioni()
    .filter(e => e.tipo === 'sabato')
    .forEach(e => {
      const d = String(e.inizio).slice(0, 10);
      (e.membri || []).forEach(id => {
        if (d >= dal) n.set(id, (n.get(id) || 0) + 1);
        if (!ult.has(id) || ult.get(id) < d) ult.set(id, d);
      });
    });
  return { n, ult };
}
/* Dati per unità, calcolati una volta per sorteggio: presenti attesi, fratelli, vincoli soddisfatti. */
function scDati(crit) {
  const C = new Map();
  return u => {
    const k = uk(u);
    let d = C.get(k);
    if (!d) {
      const inf = info(u);
      let e = 0;
      u.forEach(id => {
        e += presP(P(id));
      });
      d = {
        e,
        n: u.length,
        c: crit.map(c => (c.fs.some(f => f(inf)) ? 1 : 0)),
        f: [...new Set(u.map(hkId).filter(Boolean))]
      };
      C.set(k, d);
    }
    return d;
  };
}
function scSoddisfa(us, crit, ud) {
  const r = crit.map(() => 0);
  us.forEach(u =>
    ud(u).c.forEach((x, k) => {
      if (x) r[k] = 1;
    })
  );
  return r;
}
function scPres(us) {
  let e = 0,
    n = 0;
  us.forEach(u =>
    u.forEach(id => {
      e += presP(P(id));
      n++;
    })
  );
  return { e, n };
}
function scCostoFr(us, ud) {
  let e = 0,
    n = 0;
  us.forEach(u => {
    const d = ud(u);
    e += d.e;
    n += d.n;
  });
  const x = Math.max(0, presSoglia(n) - e);
  return x * x * 100;
}
/* Coppie di famiglie in una tabella annidata (famiglia → famiglia → volte), per i conteggi rapidi degli scambi. */
function scTab(AFF) {
  const W = new Map(),
    put = (a, b, v) => {
      let m = W.get(a);
      if (!m) W.set(a, (m = new Map()));
      m.set(b, v);
    };
  AFF.forEach((v, k) => {
    const i = k.indexOf('|'),
      a = k.slice(0, i),
      b = k.slice(i + 1);
    put(a, b, v);
    put(b, a, v);
  });
  return W;
}
function scCostoAbb(us, W, ud) {
  if (!W) return 0;
  const ks = [];
  us.forEach(u =>
    ud(u).f.forEach(f => {
      if (!ks.includes(f)) ks.push(f);
    })
  );
  let c = 0;
  for (let i = 0; i < ks.length; i++) {
    const m = W.get(ks[i]);
    if (m) for (let j = i + 1; j < ks.length; j++) c += m.get(ks[j]) || 0;
  }
  return c;
}
/* Contesto degli scambi per il tipo m: {fr, AFF, liv, eq} (null se non c'è nulla da migliorare). */
function scContesto(m, o, opz) {
  const liv = o.abbL || (m === 'mar' && opz && opz.serie && opz.abb ? 1 : 0),
    fr = !!o.fr,
    eq = m === 'sab' && !!o.prec;
  if (!liv && !fr && !eq) return null;
  const AFF = liv ? (opz && opz.abb) || abbConteggi(o.fonte || 'tutti') : null;
  return {
    fr,
    liv,
    AFF,
    W: AFF ? scTab(AFF) : null,
    eq: eq ? turniEu() : null,
    oggi: ymd(new Date())
  };
}
/* Parola: G = gruppi (liste di unità), fissi = chiavi che non si spostano. Modifica G sul posto.
   Fase di base (presenti attesi): si ferma quando nessun gruppo è rosso o dopo SC_STALLO tentativi senza miglioramenti;
   fase degli abbinamenti: numero fisso di tentativi secondo il livello. */
function scambiMar(G, o, ctx, fissi) {
  if (!ctx || G.length < 2) return;
  const crit = criteri(o),
    ud = scDati(crit);
  const giro = (N, costo, stallo) => {
    const cg = G.map(us => costo(us)),
      sd = G.map(us => scSoddisfa(us, crit, ud));
    let tot = cg.reduce((a, b) => a + b, 0),
      fermo = 0;
    for (let it = 0; it < N; it++) {
      if (stallo && (tot <= 0 || fermo > stallo)) break;
      fermo++;
      const g = Math.floor(Math.random() * G.length),
        h = Math.floor(Math.random() * G.length);
      if (g === h || !G[g].length || !G[h].length) continue;
      const i = Math.floor(Math.random() * G[g].length),
        a = G[g][i];
      if (fissi.has(uk(a))) continue;
      const cj = [];
      G[h].forEach((u, j) => {
        if (u.length === a.length && !fissi.has(uk(u))) cj.push(j);
      });
      if (!cj.length) continue;
      const j = cj[Math.floor(Math.random() * cj.length)],
        ng = G[g].slice(),
        nh = G[h].slice();
      ng[i] = G[h][j];
      nh[j] = a;
      const sg = scSoddisfa(ng, crit, ud),
        sh = scSoddisfa(nh, crit, ud);
      if (sg.some((x, k) => x + sh[k] < sd[g][k] + sd[h][k])) continue;
      const c1 = costo(ng),
        c2 = costo(nh),
        d = c1 + c2 - cg[g] - cg[h];
      if (d < 0 || (d === 0 && Math.random() < 0.5)) {
        if (d < 0) fermo = 0;
        tot += d;
        G[g] = ng;
        G[h] = nh;
        cg[g] = c1;
        cg[h] = c2;
        sd[g] = sg;
        sd[h] = sh;
      }
    }
  };
  if (ctx.fr) giro(SC_BASE, us => scCostoFr(us, ud), SC_STALLO);
  if (ctx.liv)
    giro(
      SC_ABB_MAR[ctx.liv],
      us => (ctx.fr ? scCostoFr(us, ud) * 1e4 : 0) + scCostoAbb(us, ctx.W, ud),
      0
    );
}
/* Eucaristia: gr = gruppo (lista di unità), pool = chi può entrare, fissi = chiavi che restano nel gruppo. Restituisce il gruppo. */
function scambiSab(gr, pool, o, ctx, fissi) {
  if (!ctx || !pool.length) return gr;
  const crit = criteri(o),
    ud = scDati(crit),
    P2 = pool.slice();
  let G = gr.slice();
  const attesa = id => {
    const d = ctx.eq.ult.get(id);
    return d ? Math.max(0, Math.min(60, (new Date(ctx.oggi) - new Date(d)) / 6048e5)) : 60;
  };
  const UB = new Map(),
    ub = u => {
      const k = uk(u);
      if (!UB.has(k))
        UB.set(
          k,
          ctx.eq
            ? u.reduce((s, id) => {
                const n = ctx.eq.n.get(id) || 0;
                return s + n - attesa(id) * 1e3;
              }, 0)
            : 0
        );
      return UB.get(k);
    };
  /* v0.99.3: i presenti attesi prevalgono sulla precedenza (un gruppo rosso non prepara). */
  const base = us => us.reduce((s, u) => s + ub(u), 0) + (ctx.fr ? scCostoFr(us, ud) * 1e8 : 0);
  const giro = (N, costo, stallo) => {
    let cc = costo(G),
      sd = scSoddisfa(G, crit, ud),
      fermo = 0;
    for (let it = 0; it < N; it++) {
      if (stallo && fermo > stallo) break;
      fermo++;
      const i = Math.floor(Math.random() * G.length),
        a = G[i];
      if (fissi.has(uk(a))) continue;
      const cj = [];
      P2.forEach((u, j) => {
        if (u.length === a.length) cj.push(j);
      });
      if (!cj.length) continue;
      const j = cj[Math.floor(Math.random() * cj.length)],
        ng = G.slice();
      ng[i] = P2[j];
      const s2 = scSoddisfa(ng, crit, ud);
      if (s2.some((x, k) => x < sd[k])) continue;
      const c2 = costo(ng),
        d = c2 - cc;
      if (d < 0 || (d === 0 && Math.random() < 0.5)) {
        if (d < 0) fermo = 0;
        P2[j] = a;
        G = ng;
        cc = c2;
        sd = s2;
      }
    }
  };
  if (ctx.fr || ctx.eq) giro(SC_BASE, base, SC_STALLO);
  if (ctx.liv) giro(SC_ABB_SAB[ctx.liv], us => base(us) + scCostoAbb(us, ctx.W, ud), 0);
  return G;
}
/* Copertura nel tempo di riferimento: per ogni famiglia attiva, la quota delle altre famiglie attive con cui ha
   preparato (Eucaristia e Parola, anche gli eventi programmati). {F: famiglie, med, min} in percentuale. */
function copertura() {
  const ks = [...new Set(S.persone.filter(attiva).map(hk))],
    F = ks.length;
  if (F < 2) return { F, med: 0, min: 0 };
  const m = abbConteggi('tutti'),
    n = new Map(ks.map(k => [k, 0])),
    set = new Set(ks);
  m.forEach((v, k) => {
    const [a, b] = k.split('|');
    if (v > 0 && set.has(a) && set.has(b)) {
      n.set(a, n.get(a) + 1);
      n.set(b, n.get(b) + 1);
    }
  });
  const q = [...n.values()].map(x => (100 * x) / (F - 1));
  return {
    F,
    med: Math.round(q.reduce((x, y) => x + y, 0) / F),
    min: Math.round(Math.min(...q))
  };
}
/* Avviso per i gruppi rimasti rossi con l'opzione dei presenti attesi accesa. */
function scAvviso(gruppi, uno) {
  const r = gruppi.filter(us => {
    const { e, n } = scPres(us);
    return n && presCls(e, n) === 'r';
  }).length;
  if (!r) return null;
  return uno
    ? 'Presenti attesi: il gruppo resta rosso, non ci sono abbastanza fratelli assidui o regolari disponibili.'
    : `Presenti attesi: ${r === 1 ? 'un gruppo resta rosso' : r + ' gruppi restano rossi'}, non ci sono abbastanza fratelli assidui o regolari per tutti.`;
}
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    tempoRif,
    copertura,
    abbConteggi,
    turniEu,
    scambiMar,
    scambiSab,
    scContesto
  });
