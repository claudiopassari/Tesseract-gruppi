/* ---- v0.67.1: sigle dei nomi, targhette per fratello, frequenza media del gruppo ----
   Sigle: solo il nome se nessun altro fratello attivo ha lo stesso nome; altrimenti nome e lettere del cognome che servono, puntate
   («Paola C.», «Paola Co.»); cognome intero se è l'inizio di un altro cognome; omonimi completi: anno di nascita, altrimenti numero.
   Calcolate sui fratelli attivi e ricalcolate quando cambiano nomi o elenco (chiave della cache): non entrano nel file dati.
   v0.98: al posto della frequenza media, i presenti attesi nel gruppo (vedi sotto).
   Solo dichiarazioni di funzione e var: le funzioni servono anche a moduli caricati prima. */
var SIGC = { k: null, m: null };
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
/* ---- v0.98: presenti attesi nel gruppo (sostituisce la frequenza media) ----
   Ogni livello vale una probabilità di presenza (Assiduo 95%, Regolare 75%, Saltuario 45%, Occasionale 15%; senza livello
   come Regolare). Presenti attesi = somma delle probabilità. Colore, uguale per ogni dimensione del gruppo: rosso sotto il 50%
   o sotto 3 presenti attesi (un gruppo così non riesce a preparare), giallo sotto il 65%, verde dal 65%. */
var PRES = { 4: 0.95, 3: 0.75, 2: 0.45, 1: 0.15 },
  PRES_R = 0.5,
  PRES_V = 0.65,
  PRES_MIN = 3;
function presP(p) {
  return p ? PRES[livN(p)] : PRES[3];
}
function presSoglia(n) {
  return Math.max(PRES_MIN, n * PRES_R);
}
function presCls(e, n) {
  return e < presSoglia(n) ? 'r' : e < n * PRES_V ? 'g' : 'v';
}
function fmCom(m, b) {
  const o = m === 'sab' ? parSab() : parMar(),
    ids = new Set(),
    last = b.cont.length - 1;
  b.cont.forEach((c, ci) =>
    c.unita.forEach(u => {
      if (ci < last || !motivoNo(u, o, m)) u.forEach(id => ids.add(id));
    })
  );
  const v = [...ids].map(P).filter(Boolean).map(presP),
    N = v.length;
  return { N, mu: N ? v.reduce((a, x) => a + x, 0) / N : 0 };
}
/* {e: presenti attesi, n, g: quota (e/n), mu: quota della comunità, def: presenti che mancano alla soglia del rosso, cls} */
function fmGruppo(m, b, ci, com) {
  const c = b.cont[ci],
    ps = c.unita.flat().map(P).filter(Boolean),
    n = ps.length;
  if (!n) return null;
  com = com || fmCom(m, b);
  const e = ps.reduce((a, p) => a + presP(p), 0);
  return {
    e,
    n,
    g: e / n,
    mu: com.mu,
    def: Math.max(0, presSoglia(n) - e),
    cls: presCls(e, n)
  };
}
function fmNum(x) {
  return x.toFixed(1).replace('.', ',');
}
function fmHtml(f) {
  if (!f) return '';
  const giud =
    f.cls === 'r'
      ? 'rischia di non riuscire a preparare'
      : f.cls === 'g'
        ? "da tenere d'occhio"
        : 'dovrebbe reggere le assenze';
  const t = `Presenti attesi: circa ${fmNum(f.e)} su ${f.n} (${Math.round(f.g * 100)}%), ${giud}. Verde dal 65%, giallo dal 50%, rosso sotto il 50% o sotto 3 presenti. Si calcolano dalla frequenza: Assiduo 95%, Regolare 75%, Saltuario 45%, Occasionale 15%; senza frequenza come Regolare.`;
  return `<span class="mt fmg fmg-${f.cls}" title="${esc(t)}" aria-label="${esc(t)}">≈ ${Math.round(f.e)} su ${f.n}</span>`;
}
/* Riepilogo della distribuzione: gruppi per colore. */
function fmRiep(b) {
  const com = fmCom('mar', b),
    fs = b.cont
      .slice(0, -1)
      .map((_, i) => fmGruppo('mar', b, i, com))
      .filter(Boolean);
  if (!fs.length) return '';
  const n = c => fs.filter(f => f.cls === c).length,
    r = n('r'),
    g = n('g'),
    v = n('v');
  return ` · Presenti attesi: <b style="color:var(--ink)">${v} ${v === 1 ? 'gruppo verde' : 'gruppi verdi'}, ${g} ${g === 1 ? 'giallo' : 'gialli'}, ${r} ${r === 1 ? 'rosso' : 'rossi'}</b>`;
}
Object.assign(window.__tesseract, {
  sigla,
  siglaU,
  sigleMappa,
  fmCom,
  fmGruppo,
  fmHtml,
  presP,
  presCls,
  presSoglia,
  livN,
  rendiBoard,
  testoStruttura,
  strutturaDaBoard
});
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
