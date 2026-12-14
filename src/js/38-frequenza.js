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
function sigla(p) {
  if (!p) return '';
  const s = sigleMappa().get(p.id);
  return s || nomeC(p);
}
function siglaU(u) {
  return upers(u).map(sigla).join(' e ');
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
