/* ---- v0.67.1: sigle dei nomi, targhette per fratello, frequenza media del gruppo ----
   Sigle: solo il nome se nessun altro fratello attivo ha lo stesso nome; altrimenti nome e lettere del cognome che servono, puntate
   («Paola C.», «Paola Co.»); cognome intero se è l'inizio di un altro cognome; omonimi completi: anno di nascita, altrimenti numero.
   Calcolate sui fratelli attivi e ricalcolate quando cambiano nomi o elenco (chiave della cache): non entrano nel file dati.
   Frequenza: livelli Assiduo 4 … Occasionale 1, media per fratello. Il colore confronta il gruppo con i fratelli sorteggiabili della
   lavagna, rapportando lo scarto alla dimensione del gruppo (errore standard della media, con correzione per popolazione finita).
   Solo dichiarazioni di funzione e var: le funzioni servono anche a moduli caricati prima. */
var SIGC = { k: null, m: null },
  FM_Z = 1.04;
function sgNorm(x) {
  return String(x || '')
    .trim()
    .replace(/\s+/g, ' ');
}
function sgLow(x) {
  return sgNorm(x).toLocaleLowerCase('it');
}
function sigleMappa() {
  const att = S.persone.filter(attiva),
    k = att
      .map(p => p.id + '\u0001' + p.nome + '\u0001' + p.cognome + '\u0001' + p.nasc)
      .join('\u0002');
  if (!SIGC)
    SIGC = { k: null, m: null }; /* chiamata prima dell'esecuzione del modulo (testi della demo) */
  if (SIGC.k === k && SIGC.m) return SIGC.m;
  const m = new Map(),
    gr = new Map();
  att.forEach(p => {
    const n = sgLow(p.nome) || '\u0000' + sgLow(p.cognome);
    if (!gr.has(n)) gr.set(n, []);
    gr.get(n).push(p);
  });
  gr.forEach(ps => {
    if (ps.length === 1) {
      const p = ps[0];
      m.set(p.id, sgNorm(p.nome) || sgNorm(p.cognome) || 'Senza nome');
      return;
    }
    const omo = new Map();
    ps.forEach(p => {
      const n = sgNorm(p.nome),
        c = sgNorm(p.cognome),
        cl = sgLow(c),
        altri = ps.filter(q => q !== p).map(q => sgLow(q.cognome));
      if (!n) {
        m.set(p.id, c || 'Senza nome');
        return;
      }
      let s = null;
      for (let i = 1; i <= c.length && !s; i++) {
        const pre = cl.slice(0, i);
        if (/[\s'’-]$/.test(pre)) continue;
        if (!altri.some(a => a.startsWith(pre)))
          s = i < c.length ? n + ' ' + c.slice(0, i) + '.' : n + ' ' + c;
      }
      if (!s && c && !altri.includes(cl)) s = n + ' ' + c;
      if (s) m.set(p.id, s);
      else {
        const kk = cl;
        if (!omo.has(kk)) omo.set(kk, []);
        omo.get(kk).push(p);
      }
    });
    omo.forEach(qs => {
      qs.sort((a, b) => a.id - b.id);
      const anni = qs.map(p => (String(p.nasc || '').match(/(\d{4})/) || [])[1] || ''),
        ok = anni.every(Boolean) && new Set(anni).size === anni.length;
      qs.forEach((p, i) => {
        const base = sgNorm(p.nome + ' ' + p.cognome);
        m.set(p.id, ok ? base + ' ’' + anni[i].slice(2) : base + ' (' + (i + 1) + ')');
      });
    });
  });
  SIGC.k = k;
  SIGC.m = m;
  return m;
}
/* v0.93: nome breve scritto a mano nell'Elenco (colonna «Nome breve», `p.nb`): sostituisce quello automatico. */
function sigla(p) {
  if (!p) return '';
  const m = String(p.nb || '').trim();
  if (m) return m;
  const s = sigleMappa().get(p.id);
  return s || nomeC(p);
}
/* ---- v0.93: nome di coppia: «Massimo e Francesca» (marito poi moglie), senza cognome se nessun'altra coppia attiva ha gli stessi
   due nomi; altrimenti, sul nome omonimo (su uno o su entrambi), le lettere del cognome che servono a distinguerlo («Massimo T. e
   Francesca T.»); omonimi completi: numero. Calcolato sulle coppie attive e ricalcolato quando cambiano nomi o elenco; un nome di coppia
   scritto a mano (colonna «Nome di coppia», `nc`, uguale sui due coniugi) sostituisce quello automatico. ---- */
var SIGCP = { k: null, m: null };
function coppieMappa() {
  const att = S.persone.filter(p => attiva(p) && p.coppiaId != null),
    k = att
      .map(
        p =>
          p.id +
          '\u0001' +
          p.nome +
          '\u0001' +
          p.cognome +
          '\u0001' +
          p.sesso +
          '\u0001' +
          p.coppiaId
      )
      .join('\u0002');
  if (!SIGCP) SIGCP = { k: null, m: null };
  if (SIGCP.k === k && SIGCP.m) return SIGCP.m;
  const per = new Map();
  att.forEach(p => {
    if (!per.has(p.coppiaId)) per.set(p.coppiaId, []);
    per.get(p.coppiaId).push(p.id);
  });
  const cp = [...per.entries()]
      .filter(([, ids]) => ids.length === 2)
      .map(([c, ids]) => ({ c, ps: upers(ids.sort((x, y) => x - y)) })),
    gr = new Map(),
    m = new Map();
  cp.forEach(x => {
    const n = x.ps
      .map(p => sgLow(p.nome))
      .sort()
      .join('\u0001');
    if (!gr.has(n)) gr.set(n, []);
    gr.get(n).push(x);
  });
  gr.forEach(xs => {
    xs.forEach(x => {
      const parti = x.ps.map(p => {
        const n = sgNorm(p.nome) || sgNorm(p.cognome) || 'Senza nome';
        if (xs.length === 1) return n;
        const c = sgNorm(p.cognome),
          cl = sgLow(c),
          altri = xs
            .filter(y => y !== x)
            .flatMap(y => y.ps)
            .filter(q => sgLow(q.nome) === sgLow(p.nome))
            .map(q => sgLow(q.cognome));
        if (!altri.length || !c) return n;
        for (let i = 1; i <= c.length; i++) {
          const pre = cl.slice(0, i);
          if (/[\s'’-]$/.test(pre)) continue;
          if (!altri.some(a => a.startsWith(pre)))
            return i < c.length ? n + ' ' + c.slice(0, i) + '.' : n + ' ' + c;
        }
        return n + ' ' + c;
      });
      m.set(x.c, { parti, l: parti.join(' e ') });
    });
    /* stessi nomi e stessi cognomi: numero, nell'ordine degli identificativi */
    const vis = new Map();
    xs.forEach(x => {
      const l = m.get(x.c).l;
      if (!vis.has(l)) vis.set(l, []);
      vis.get(l).push(x);
    });
    vis.forEach(ys => {
      if (ys.length < 2) return;
      ys.sort(
        (a, b) => Math.min(...a.ps.map(p => p.id)) - Math.min(...b.ps.map(p => p.id))
      ).forEach((y, i) => {
        const o = m.get(y.c);
        o.l += ' (' + (i + 1) + ')';
        o.parti = null;
      });
    });
  });
  SIGCP.k = k;
  SIGCP.m = m;
  return m;
}
function coppiaDi(ps) {
  return ps.length === 2 && ps[0].coppiaId != null && ps[0].coppiaId === ps[1].coppiaId;
}
function ncMano(ps) {
  return ps.map(p => String(p.nc || '').trim()).find(Boolean) || '';
}
/* ps: i due coniugi (marito poi moglie, `upers`) */
function nomeCoppia(ps) {
  const m = ncMano(ps);
  if (m) return m;
  const x = coppieMappa().get(ps[0].coppiaId);
  return x ? x.l : ps.map(sigla).join(' e ');
}
/* Parti del nome di coppia automatico (una per coniuge), per evidenziare il proprio nome nel portale; null se scritto a mano. */
function partiCoppia(ps) {
  if (ncMano(ps)) return null;
  const x = coppieMappa().get(ps[0].coppiaId);
  return x ? x.parti : ps.map(sigla);
}
function siglaU(u) {
  const ps = upers(u);
  return coppiaDi(ps) ? nomeCoppia(ps) : ps.map(sigla).join(' e ');
}
/* v0.93: nome dell'unità nei testi pubblicati (calendario, bigliettini): breve o di coppia con l'opzione delle Impostazioni
   (accesa per impostazione), altrimenti nome e cognome. */
function nomeUnita(u) {
  return S.impost && S.impost.nomiBrevi === false ? unitLabel(u) : siglaU(u);
}
/* v0.93: avviso dopo un nome scritto a mano uguale a quello di un altro fratello o di un'altra coppia. */
function nomiAvvisaDoppi(v) {
  const d = nomiDoppi().find(x => sgLow(x.t) === sgLow(v));
  if (d)
    toast(
      `«${d.t}» è il nome di più fratelli o coppie (${d.chi.join(', ')}): nei testi pubblicati non si distinguono.`
    );
}
/* v0.93: nomi brevi e di coppia uguali tra fratelli o coppie attive diversi (scritti a mano o, per caso, coincidenti). */
function nomiDoppi() {
  const v = new Map(),
    add = (t, chi) => {
      const k = sgLow(t);
      if (!k) return;
      if (!v.has(k)) v.set(k, { t, chi: [] });
      v.get(k).chi.push(chi);
    };
  S.persone.filter(attiva).forEach(p => add(sigla(p), nomeC(p)));
  const vis = new Set();
  S.persone
    .filter(p => attiva(p) && p.coppiaId != null)
    .forEach(p => {
      if (vis.has(p.coppiaId)) return;
      vis.add(p.coppiaId);
      const c = partner(p);
      if (!c || !attiva(c)) return;
      const ps = upers([p.id, c.id]);
      add(nomeCoppia(ps), unitLabel([p.id, c.id]));
    });
  return [...v.values()].filter(x => x.chi.length > 1);
}
/* ---- Targhetta: una riga per fratello (sesso, sigla, ruoli propri, stanghette del livello) ---- */
function livN(p) {
  const l = +p.livello;
  return l >= 1 && l <= 4 ? l : 3;
}
function chipPers(u, isR, n) {
  return upers(u)
    .map(
      (p, i) =>
        `<span class="upr">${p.sesso ? symS(p) : ''}<b class="unm">${esc(sigla(p))}</b>${i === 0 && isR ? '<span class="rtag">ref.</span>' : ''}${i === 0 && n != null ? `<span class="cn" title="Preparazioni nel periodo">· ${n}</span>` : ''}${RUOLI.filter(
          r => p.ruoli && p.ruoli[r[0]]
        )
          .map(([k, s, t]) => `<i class="bd ${k}" title="${t}">${s}</i>`)
          .join('')}${fqHtml(livN(p), livNome(livN(p)))}</span>`
    )
    .join('');
}
/* ---- Frequenza media del gruppo rispetto alla comunità ---- */
function fmCom(m, b) {
  const o = m === 'sab' ? parSab() : parMar(),
    ids = new Set(),
    last = b.cont.length - 1;
  b.cont.forEach((c, ci) =>
    c.unita.forEach(u => {
      if (ci < last || !motivoNo(u, o, m)) u.forEach(id => ids.add(id));
    })
  );
  const v = [...ids].map(P).filter(Boolean).map(livN),
    N = v.length,
    mu = N ? v.reduce((a, x) => a + x, 0) / N : 0,
    va = N ? v.reduce((a, x) => a + (x - mu) * (x - mu), 0) / N : 0;
  return { N, mu, sd: Math.sqrt(va) };
}
function fmGruppo(m, b, ci, com) {
  const c = b.cont[ci],
    v = c.unita.flat().map(P).filter(Boolean).map(livN),
    n = v.length;
  if (!n) return null;
  com = com || fmCom(m, b);
  const g = v.reduce((a, x) => a + x, 0) / n;
  let z = 0;
  if (com.N > 1 && n < com.N && com.sd > 0) {
    const se = (com.sd / Math.sqrt(n)) * Math.sqrt((com.N - n) / (com.N - 1));
    if (se > 0) z = (g - com.mu) / se;
  }
  return { g, n, mu: com.mu, z, cls: z < -FM_Z ? 'r' : z > FM_Z ? 'v' : 'g' };
}
function fmNum(x) {
  return x.toFixed(1).replace('.', ',');
}
function fmHtml(f) {
  if (!f) return '';
  const seg = f.cls === 'r' ? '▼' : f.cls === 'v' ? '▲' : '≈',
    giud =
      f.cls === 'r'
        ? 'sotto la media della comunità: un gruppo estratto a caso è così debole meno di una volta su sei'
        : f.cls === 'v'
          ? 'sopra la media della comunità: un gruppo estratto a caso è così forte meno di una volta su sei'
          : 'in linea con la media della comunità';
  const t = `Frequenza media del gruppo ${fmNum(f.g)} (${f.n} fratelli), media della comunità ${fmNum(f.mu)}: ${giud}. Livelli: Assiduo 4, Regolare 3, Saltuario 2, Occasionale 1; chi è inserito senza livello conta come Regolare.`;
  return `<span class="mt fmg fmg-${f.cls}" title="${esc(t)}" aria-label="${esc(t)}">${seg} ${fmNum(f.g)}<small> · su ${fmNum(f.mu)}</small></span>`;
}
/* Riepilogo della distribuzione: intervallo delle medie dei gruppi. */
function fmRiep(b) {
  const com = fmCom('mar', b),
    fs = b.cont
      .slice(0, -1)
      .map((_, i) => fmGruppo('mar', b, i, com))
      .filter(Boolean);
  if (!fs.length) return '';
  const lo = Math.min(...fs.map(f => f.g)),
    hi = Math.max(...fs.map(f => f.g));
  return ` · Frequenza media: <b style="color:var(--ink)">${lo === hi ? fmNum(lo) : 'da ' + fmNum(lo) + ' a ' + fmNum(hi)}</b> (comunità ${fmNum(com.mu)})`;
}
Object.assign(window.__tesseract, {
  sigla,
  siglaU,
  sigleMappa,
  fmCom,
  fmGruppo,
  fmHtml,
  livN,
  rendiBoard,
  testoStruttura,
  strutturaDaBoard
});
/* ---- v0.85: frequenza media nella costruzione dei gruppi ----
   Scarto relativo massimo tra la media dei gruppi e quella della comunità (0,1 = 10%). */
function fmScarto(m, b) {
  const com = fmCom(m, b);
  let x = 0;
  b.cont.slice(0, -1).forEach((c, ci) => {
    const f = fmGruppo(m, b, ci, com);
    if (f && f.mu > 0) x = Math.max(x, Math.abs(f.g - f.mu) / f.mu);
  });
  return x;
}
/* Si costruiscono più sorteggi e si tiene il primo con tutti i gruppi nella fascia; con «Favorisci chi ha preparato meno
   insieme», nel gruppo unico, il migliore per peso fra quelli nella fascia (`PESO_K` tentativi). Se nessuno è nella fascia,
   il più vicino, con un messaggio. */
var FM_TENT = 60;
function genFascia(m, o, opz, gen) {
  const q = Object.assign({}, opz, { _uno: true }),
    lim = o.fmb / 100,
    AFF = m === 'sab' && o.abb ? opz.abb || coprepPesi(o.fonte || 'tutti') : null;
  if (AFF) q.abb = AFF;
  let best = null,
    bs = Infinity,
    vic = null,
    vs = Infinity;
  for (let i = 0; i < FM_TENT; i++) {
    const b = gen(q);
    if (b.chiedi) return b;
    const x = fmScarto(m, b);
    if (x <= lim) {
      if (!AFF) return b;
      const v = pesoGruppo(b.cont[0].unita, AFF);
      if (v < bs) {
        bs = v;
        best = b;
      }
      if (i >= PESO_K - 1) break;
    } else if (x < vs) {
      vs = x;
      vic = b;
    }
  }
  if (best) return best;
  vic.msg = (vic.msg || []).concat(
    `Frequenza media: nessun ${m === 'sab' ? 'gruppo' : 'sorteggio'} entro il ${o.fmb}% dalla media della comunità; scelto il più vicino (${Math.round(vs * 100)}%).`
  );
  return vic;
}
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    sigla,
    siglaU,
    nomeCoppia,
    coppieMappa,
    partiCoppia,
    nomeUnita,
    nomiDoppi,
    mancanti,
    upers,
    nomeC
  });
