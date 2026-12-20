/* ---- v0.21: abbinamenti (co-preparazione) ---- */
(function () {
  const AB = {
    tipo: 'sabato',
    modo: 'fam',
    vista: 'matrice',
    mis: 'volte',
    mesi: 0,
    mesiMan: false,
    ord: 'alf',
    ordF: 'ult',
    sel: null,
    prog: true /* v0.89: incontri programmati (pubblicati con data futura) inclusi */
  };
  /* v0.69.1: periodo predefinito per incontro (sempre per l'Eucaristia, un anno per la Parola e per entrambi) finché non lo si sceglie. */
  const perDef = t => (t === 'sabato' ? 0 : 12);
  const MS = 30.44 * 864e5;
  const fmtD = d => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
  /* v0.92.1: prima il nome, poi l'iniziale del cognome («Mario R.») */
  const inC = p =>
    ((p.cognome || '').trim()[0] || '').toUpperCase() + ((p.cognome || '').trim() ? '.' : '');
  const NM = {
    get sabato() {
      return incNome('sab');
    },
    get martedi() {
      return incNome('mar');
    },
    get tutti() {
      return incNome('sab') + ' e ' + incNome('mar');
    }
  };
  function voci(o) {
    o = o || AB;
    const base = S.persone
      .filter(attiva)
      .slice()
      .sort((a, b) =>
        ((a.cognome || '') + ' ' + (a.nome || '')).localeCompare(
          (b.cognome || '') + ' ' + (b.nome || ''),
          'it'
        )
      );
    if (o.modo === 'per')
      return base.map(p => ({ k: 'p' + p.id, l: nomeC(p), c: `${p.nome} ${inC(p)}`.trim() }));
    const m = new Map();
    base.forEach(p => {
      const k = hk(p);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(p);
    });
    return [...m.entries()].map(([k, ps]) => ({
      k,
      l: unitLabel(ps.map(p => p.id)),
      c:
        ps.length === 2 && ps[0].cognome === ps[1].cognome
          ? `${ps[0].nome} e ${ps[1].nome} ${inC(ps[0])}`.trim()
          : ps.map(p => `${p.nome} ${inC(p)}`.trim()).join(' / ')
    }));
  }
  function calcola(o) {
    o = o || AB;
    const fine = new Date();
    fine.setHours(23, 59, 59, 999);
    const da = o.mesi ? new Date(Date.now() - o.mesi * MS) : null,
      prog = o.prog !== false;
    const tutti = pubblicazioni().filter(
      e =>
        /* v0.90: gli altri eventi con i gruppi contano solo in «Entrambi» */
        (e.tipo === 'sabato' ||
          e.tipo === 'martedi' ||
          (e.tipo === 'altro' && o.tipo === 'tutti')) &&
        (o.tipo === 'tutti' || e.tipo === o.tipo)
    );
    const key = id => {
      const p = S.byId.get(id);
      return p ? (o.modo === 'fam' ? hk(p) : 'p' + id) : null;
    };
    const cnt = new Map(),
      par = new Map(),
      ult = new Map(),
      add = (m, k) => m.set(k, (m.get(k) || 0) + 1),
      lista = [];
    let n = 0,
      nf = 0,
      esc = 0,
      gr = 0,
      d0 = null,
      d1 = null;
    tutti.forEach(e => {
      const t = new Date(e.inizio),
        g = gruppiEvento(e),
        d = e.inizio.slice(0, 10);
      let st = 'incluso',
        mot = '';
      if (t > fine && !prog) {
        st = 'escluso';
        mot = 'incontro programmato (non incluso)';
      } else if (da && t < da) {
        st = 'escluso';
        mot = 'fuori dal periodo scelto';
      } else if (!g.some(x => x.length)) {
        st = 'escluso';
        mot = 'nessuna composizione dei gruppi riconosciuta';
        esc++;
      }
      lista.push({
        e,
        d,
        st,
        mot,
        fut: t > fine,
        np: new Set(g.flat().filter(id => S.byId.has(id))).size,
        ng: g.filter(x => x.length).length
      });
      if (st !== 'incluso') return;
      n++;
      if (t > fine) nf++;
      if (!d0 || d < d0) d0 = d;
      if (!d1 || d > d1) d1 = d;
      g.forEach(x => {
        const ks = [...new Set(x.map(key).filter(Boolean))];
        if (!ks.length) return;
        gr++;
        ks.forEach(k => add(cnt, k));
        for (let a = 0; a < ks.length; a++)
          for (let b = a + 1; b < ks.length; b++) {
            const k = ks[a] < ks[b] ? ks[a] + '|' + ks[b] : ks[b] + '|' + ks[a];
            add(par, k);
            if (!ult.get(k) || ult.get(k) < d) ult.set(k, d);
          }
      });
    });
    const D = { n, nf, esc, gr, cnt, par, ult, d0, d1, lista, peso: false };
    /* v0.69.4: «Peso nel tempo»: al posto del numero di volte, il peso di ogni coppia (pesoGiri) sugli stessi eventi. */
    if (o.mis === 'peso') {
      const P = pesoGiri(
        lista.filter(r => r.st === 'incluso').map(r => r.e),
        { key }
      );
      D.vol = par;
      D.par = P.w;
      D.peso = true;
      D.P = P;
    }
    return D;
  }
  const fmtV = (D, n) => (D.peso ? n.toFixed(n >= 10 ? 0 : 1).replace('.', ',') : String(n));
  const txV = (D, n) => (D.peso ? 'peso ' + fmtV(D, n) : n + ' ' + (n === 1 ? 'volta' : 'volte'));
  const pk2 = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const pv = (D, a, b) => D.par.get(pk2(a, b)) || 0;
  /* v0.89: «ultima volta» di una coppia: una data futura è un incontro programmato. */
  const ultTx = d =>
    d > ymd(new Date()) ? 'ultima il ' + fmtD(d) + ' (programmato)' : 'ultima ' + mesiFa(d);
  const mesiFa = d => {
    const m = Math.floor((Date.now() - new Date(d + 'T12:00:00').getTime()) / MS);
    return m < 1
      ? 'meno di 1 mese fa'
      : m === 1
        ? '1 mese fa'
        : m < 24
          ? m + ' mesi fa'
          : (m / 12).toFixed(1).replace('.', ',') + ' anni fa';
  };
  function matrice(c, D, V) {
    const mai = new Map(V.map(v => [v.k, V.filter(w => w.k !== v.k && !pv(D, v.k, w.k)).length])),
      ord = V.slice();
    if (AB.ord === 'mai')
      ord.sort((a, b) => mai.get(b.k) - mai.get(a.k) || a.l.localeCompare(b.l, 'it'));
    let mx = 1;
    D.par.forEach(v => {
      if (v > mx) mx = v;
    });
    let h = `<table class="abt"><thead><tr><th class="ab-c0 ab-r"></th><th class="ab-n" title="Gruppi in cui è presente">Gr.</th><th class="ab-n" title="Fratelli con cui non ha mai preparato">Mai</th>${ord.map(v => `<th class="ab-h" title="${esc(v.l)}"><span>${esc(v.c)}</span></th>`).join('')}</tr></thead><tbody>`;
    ord.forEach(r => {
      const z = mai.get(r.k);
      h += `<tr><th class="ab-r" data-k="${esc(r.k)}" title="Dettaglio di ${esc(r.l)}">${esc(r.l)}</th><td class="ab-n">${D.cnt.get(r.k) || 0}</td><td class="ab-n${z ? ' z' : ''}">${z}</td>`;
      ord.forEach(cl => {
        if (cl.k === r.k) {
          h += '<td class="ab-d"></td>';
          return;
        }
        const n = pv(D, r.k, cl.k);
        h += n
          ? `<td class="ab-v${n / mx > 0.55 ? ' hi' : ''}" style="--p:${Math.round(18 + (72 * n) / mx)}%" title="${esc(r.l)} e ${esc(cl.l)}: ${D.peso ? txV(D, n) + ' (' + (D.vol.get(pk2(r.k, cl.k)) || 0) + ' volte)' : txV(D, n)}, ${ultTx(D.ult.get(pk2(r.k, cl.k)))}">${fmtV(D, n)}</td>`
          : `<td class="ab-0" title="${esc(r.l)} e ${esc(cl.l)}: mai insieme"></td>`;
      });
      h += '</tr>';
    });
    c.innerHTML = h + '</tbody></table>';
  }
  function fratello(c, D, V) {
    const sel = V.find(v => v.k === AB.sel) || V[0];
    if (!sel) {
      c.innerHTML = '<div class="abv">Nessun fratello attiva.</div>';
      return;
    }
    AB.sel = sel.k;
    const li = V.filter(v => v.k !== sel.k).map(v => ({
      v,
      n: pv(D, sel.k, v.k),
      u: D.ult.get(pk2(sel.k, v.k)) || ''
    }));
    const L = (a, b) => a.v.l.localeCompare(b.v.l, 'it');
    li.sort(
      AB.ordF === 'cnt'
        ? (a, b) => a.n - b.n || a.u.localeCompare(b.u) || L(a, b)
        : AB.ordF === 'alf'
          ? L
          : (a, b) => a.u.localeCompare(b.u) || a.n - b.n || L(a, b)
    );
    const z = li.filter(x => !x.n).length;
    let mx = 1;
    li.forEach(x => {
      if (x.n > mx) mx = x.n;
    });
    c.innerHTML = `<div class="abf"><div class="abf-t"><label for="ab-sel">${AB.modo === 'fam' ? 'Famiglia' : 'Fratello'}</label><select id="ab-sel">${V.map(v => `<option value="${esc(v.k)}"${v.k === sel.k ? ' selected' : ''}>${esc(v.l)}</option>`).join('')}</select><span class="mut">Gruppi: <b>${D.cnt.get(sel.k) || 0}</b> · mai insieme a <b>${z}</b> su ${li.length}</span></div>${li.map(x => `<div class="abr${x.n ? '' : ' z'}"><span class="abn" title="${esc(x.v.l)}">${esc(x.v.l)}</span><span class="abb"><i style="width:${Math.round((100 * x.n) / mx)}%"></i></span><b>${x.n ? fmtV(D, x.n) : 'mai'}</b><small class="abu">${x.u ? (x.u > ymd(new Date()) ? 'programmato il ' + fmtD(x.u) : mesiFa(x.u)) : '—'}</small></div>`).join('')}</div>`;
  }
  /* v0.69.1: fasce e graduatoria. Eucaristia: fasce assolute (mai, 1, 2, 3–4, 5 o più); Parola ed entrambi: fasce relative al
   valore atteso (media delle coppie). Graduatoria: meno volte insieme, poi ultima volta più lontana. */
  function fasceDi(D, V, tipo) {
    const set = new Set(V.map(v => v.k)),
      cp = [];
    for (let a = 0; a < V.length; a++)
      for (let b = a + 1; b < V.length; b++) {
        const k = pk2(V[a].k, V[b].k);
        cp.push({ a: V[a], b: V[b], n: D.par.get(k) || 0, u: D.ult.get(k) || '' });
      }
    const tot = cp.length,
      med = tot ? cp.reduce((s, x) => s + x.n, 0) / tot : 0,
      rel = tipo !== 'sabato' || !!D.peso;
    let F;
    if (!rel)
      F = [
        ['Mai insieme', x => x.n === 0, 'z'],
        ['Una volta', x => x.n === 1],
        ['Due volte', x => x.n === 2],
        ['3–4 volte', x => x.n >= 3 && x.n <= 4],
        ['5 o più', x => x.n >= 5]
      ];
    else
      F = [
        ['Mai insieme', x => x.n === 0, 'z'],
        ['Molto sotto la media', x => x.n > 0 && x.n < med * 0.5],
        ['Sotto la media', x => x.n >= med * 0.5 && x.n < med * 0.85],
        ['Nella media', x => x.n >= med * 0.85 && x.n <= med * 1.15],
        ['Sopra la media', x => x.n > med * 1.15]
      ];
    const fasce = F.map(([t, f, c]) => ({ t, n: cp.filter(f).length, c: c || '' }));
    const grad = cp
      .slice()
      .sort((x, y) => x.n - y.n || x.u.localeCompare(y.u) || x.a.l.localeCompare(y.a.l, 'it'));
    return { tot, med, rel, fasce, grad };
  }
  function voceGrad(x, D) {
    return x.n
      ? `${D && D.peso ? txV(D, x.n) : x.n + ' ' + (x.n === 1 ? 'volta' : 'volte')}, ${ultTx(x.u)}`
      : 'mai insieme';
  }
  function fasce(c, D, V) {
    const r = fasceDi(D, V, AB.tipo),
      mx = Math.max(1, ...r.fasce.map(f => f.n));
    c.innerHTML = `<div class="abfa"><div class="abfa-c"><h3>Coppie ${AB.modo === 'fam' ? 'di famiglie' : 'di fratelli'} per ${D.peso ? 'peso nel tempo' : 'numero di volte insieme'}</h3>
    ${r.fasce.map(f => `<div class="abr abfa-r"><span class="abn">${esc(f.t)}</span><span class="abb"><i style="width:${Math.max(2, (f.n / mx) * 100)}%"${f.c ? ' class="z"' : ''}></i></span><b>${f.n}</b><span class="mut">${r.tot ? Math.round((f.n / r.tot) * 100) : 0}%</span></div>`).join('')}
    <div class="mut abfa-n">${r.tot} coppie${r.rel ? ` · in media ${D.peso ? 'peso ' + r.med.toFixed(2).replace('.', ',') : r.med.toFixed(1).replace('.', ',') + ' volte'} per coppia` : ''}</div></div>
    <div class="abfa-c"><h3>Da abbinare per primi</h3>${r.grad
      .slice(0, 15)
      .map(
        x =>
          `<div class="abr abfa-g"><span class="abn"><b>${esc(x.a.l)}</b> · <b>${esc(x.b.l)}</b></span><span class="mut">${voceGrad(x, D)}</span></div>`
      )
      .join('')}</div></div>`;
  }
  /* Calcolo per la Dashboard, senza toccare lo stato della scheda. */
  function stat(tipo, mesi, modo) {
    const o = { tipo, mesi: mesi == null ? perDef(tipo) : mesi, modo: modo || 'fam' },
      D = calcola(o),
      V = voci(o);
    return Object.assign(fasceDi(D, V, tipo), {
      n: D.n,
      nf: D.nf,
      d0: D.d0,
      d1: D.d1,
      mesi: o.mesi
    });
  }
  function controllo() {
    const D = calcola(),
      rows = D.lista.slice().sort((a, b) => b.d.localeCompare(a.d)),
      inc = rows.filter(r => r.st === 'incluso').length;
    modale(`<h2>Controllo dei dati</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin-bottom:.6rem">Pubblicazioni di tipo «${NM[AB.tipo]}» nello storico: <b>${inc}</b> considerati, <b>${rows.length - inc}</b> esclusi. Gli eventi di altro tipo non sono considerati. Un evento senza composizione dei gruppi riconosciuta non produce abbinamenti.</div>
    <div class="cands" style="max-height:52vh;overflow:auto"><table class="abk"><thead><tr><th>Data</th><th>Tipo</th><th>Titolo</th><th>Fratelli</th><th>Gruppi</th><th>Esito</th></tr></thead><tbody>${rows
      .slice(0, 400)
      .map(
        r =>
          `<tr><td>${fmtD(r.d)}</td><td>${esc(incTipoNome(r.e.tipo))}</td><td>${esc(r.e.titolo || '')}</td><td>${r.np}</td><td>${r.ng}</td><td${r.st === 'incluso' ? '' : ' class="x"'}>${r.st === 'incluso' ? (r.fut ? 'Considerato (programmato)' : 'Considerato') : 'Escluso: ' + esc(r.mot)}</td></tr>`
      )
      .join(
        ''
      )}</tbody></table></div>${rows.length > 400 ? '<div class="mut" style="font-size:.78rem;margin-top:.4rem">Sono mostrati i 400 eventi più recenti.</div>' : ''}
    <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn pri" data-x="1" type="button">Chiudi</button></div>`);
  }
  function rendi() {
    const c = $('#ab-corpo');
    if (!c) return;
    const D = calcola(),
      V = voci();
    [
      ['ab-tipo', 'tipo'],
      ['ab-modo', 'modo'],
      ['ab-vista', 'vista'],
      ['ab-mis', 'mis']
    ].forEach(([id, k]) =>
      $$('#' + id + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === AB[k]))
    );
    $('#ab-per').value = String(AB.mesi);
    $('#ab-ord').hidden = AB.vista === 'fasce';
    const oo =
        AB.vista === 'matrice'
          ? [
              ['alf', 'Ordine alfabetico'],
              ['mai', 'Più abbinamenti mancanti']
            ]
          : [
              ['ult', 'Ultima volta più lontana'],
              ['cnt', 'Meno volte insieme'],
              ['alf', 'Ordine alfabetico']
            ],
      cur = AB.vista === 'matrice' ? AB.ord : AB.ordF;
    $('#ab-ord').innerHTML = oo
      .map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`)
      .join('');
    const tot = (V.length * (V.length - 1)) / 2,
      set = new Set(V.map(v => v.k));
    let pres = 0;
    D.par.forEach((n, k) => {
      const [a, b] = k.split('|');
      if (set.has(a) && set.has(b)) pres++;
    });
    const pa = $('#ab-prog');
    if (pa) {
      pa.setAttribute('aria-pressed', String(AB.prog));
      pa.classList.toggle('on', AB.prog);
    }
    $('#ab-info').innerHTML = D.n
      ? `${D.n} eventi (${NM[AB.tipo]}) dal ${fmtD(D.d0)} al ${fmtD(D.d1)}${D.nf ? `, di cui ${D.nf} programmati` : ''} · ${D.gr} gruppi · coppie ${AB.modo === 'fam' ? 'di famiglie' : 'di fratelli'} mai abbinate: <b>${tot - pres}</b> su ${tot}${tot ? ' (' + Math.round((100 * (tot - pres)) / tot) + '%)' : ''}${D.esc ? ` · ${D.esc} eventi senza composizione dei gruppi, esclusi (vedi «Controllo dati»)` : ''}${D.peso ? ` · peso nel tempo: emivita ${D.P.T.toFixed(1).replace('.', ',')} giri${pesoParam().th ? ' (forzata)' : ' (automatica)'}, volte precedenti al ${Math.round(D.P.r * 100)}%` : ''}`
      : `Nessun incontro con i gruppi nel periodo scelto${D.esc ? ` (${D.esc} eventi senza composizione, esclusi)` : ''}: per ora tutti i valori sono 0. Gli abbinamenti si ricavano dagli incontri pubblicati, anche programmati; «Controllo dati» elenca gli eventi.`;
    if (!S.persone.length) {
      c.innerHTML =
        '<div class="abv">Nessun fratello nell\'elenco: aprire un file o importare un elenco.</div>';
      return;
    }
    if (AB.vista === 'matrice') matrice(c, D, V);
    else if (AB.vista === 'fasce') fasce(c, D, V);
    else fratello(c, D, V);
    abPost();
  }
  const P = $('#p-abbinamenti');
  P.addEventListener('click', e => {
    if (e.target.closest('#ab-ctl')) {
      controllo();
      return;
    }
    if (e.target.closest('#ab-prog')) {
      AB.prog = !AB.prog;
      rendi();
      return;
    }
    const b = e.target.closest('.seg button');
    if (e.target.closest('#ab-back')) {
      mostra('dashboard');
      return;
    }
    if (b) {
      const id = b.parentElement.id;
      AB[{ 'ab-tipo': 'tipo', 'ab-modo': 'modo', 'ab-vista': 'vista', 'ab-mis': 'mis' }[id]] =
        b.dataset.v;
      if (id === 'ab-tipo' && !AB.mesiMan) AB.mesi = perDef(AB.tipo);
      rendi();
      return;
    }
    const r = e.target.closest('.ab-r[data-k]');
    if (r) {
      AB.sel = r.dataset.k;
      AB.vista = 'fratello';
      rendi();
    }
  });
  P.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'ab-per') {
      AB.mesi = +t.value;
      AB.mesiMan = true;
      rendi();
    } else if (t.id === 'ab-ord') {
      if (AB.vista === 'matrice') AB.ord = t.value;
      else AB.ordF = t.value;
      rendi();
    } else if (t.id === 'ab-sel') {
      AB.sel = t.value;
      rendi();
    }
  });
  /* ---- v0.30: zoom e barre di scorrimento con maniglie per la matrice ---- */
  const ZC = $('#ab-corpo'),
    ZV = $('#ab-sv'),
    ZH = $('#ab-sh');
  const abKc = () => AB.k || AB.ka || 1;
  const abTab = () => ZC.querySelector('.abt');
  function abBars() {
    const t = abTab(),
      on = !!t && AB.vista === 'matrice';
    $('#ab-zoom').hidden = AB.vista !== 'matrice';
    ZV.hidden = ZH.hidden = !on;
    if (!on) return;
    $('#ab-zp').textContent = Math.round(abKc() * 100) + '%';
    [
      [ZV, true],
      [ZH, false]
    ].forEach(([bar, v]) => {
      const th = $('.zth', bar),
        sz = v ? ZC.scrollHeight : ZC.scrollWidth,
        cl = v ? ZC.clientHeight : ZC.clientWidth,
        tr = v ? bar.clientHeight : bar.clientWidth;
      if (sz <= cl + 1 || !tr) {
        th.style.display = 'none';
        return;
      }
      th.style.display = 'block';
      const len = Math.max(36, (tr * cl) / sz),
        pos = (tr - len) * ((v ? ZC.scrollTop : ZC.scrollLeft) / (sz - cl));
      if (v) {
        th.style.height = len + 'px';
        th.style.top = pos + 'px';
      } else {
        th.style.width = len + 'px';
        th.style.left = pos + 'px';
      }
    });
  }
  function abSetK(k, cx, cy) {
    k = Math.min(3, Math.max(0.4, k));
    const t = abTab(),
      w = ZC.clientWidth,
      h = ZC.clientHeight;
    if (cx == null) cx = w / 2;
    if (cy == null) cy = h / 2;
    const fx = t ? (ZC.scrollLeft + cx) / ZC.scrollWidth : 0,
      fy = t ? (ZC.scrollTop + cy) / ZC.scrollHeight : 0;
    AB.k = k;
    ZC.style.setProperty('--abk', k);
    if (t) {
      ZC.scrollLeft = fx * ZC.scrollWidth - cx;
      ZC.scrollTop = fy * ZC.scrollHeight - cy;
    }
    abBars();
  }
  function abMis() {
    const t = abTab();
    ZC.style.setProperty('--abk', 1);
    return [t.offsetWidth + 18, t.offsetHeight + 18];
  }
  function abAuto() {
    const t = abTab();
    if (!t || !ZC.clientWidth) return;
    AB.k = null;
    const [w1] = abMis();
    AB.ka = Math.min(2.2, Math.max(1, (ZC.clientWidth - 2) / w1));
    ZC.style.setProperty('--abk', AB.ka);
    ZC.scrollLeft = 0;
    abBars();
  }
  function abFit() {
    const t = abTab();
    if (!t || !ZC.clientWidth) return;
    const [w1, h1] = abMis();
    AB.k = Math.min(
      3,
      Math.max(0.4, Math.min((ZC.clientWidth - 2) / w1, (ZC.clientHeight - 2) / h1))
    );
    ZC.style.setProperty('--abk', AB.k);
    ZC.scrollLeft = 0;
    ZC.scrollTop = 0;
    abBars();
  }
  function abPost() {
    if (AB.vista === 'matrice' && abTab()) {
      if (AB.k == null) abAuto();
      else {
        ZC.style.setProperty('--abk', AB.k);
        abBars();
      }
    } else abBars();
  }
  function abBarInit(bar, v) {
    const th = $('.zth', bar),
      pos = e => (v ? e.clientY : e.clientX),
      len = () => (v ? th.offsetHeight : th.offsetWidth),
      trk = () => (v ? bar.clientHeight : bar.clientWidth);
    th.addEventListener('pointerdown', e => {
      if (e.target.classList.contains('zh')) return;
      e.preventDefault();
      th.setPointerCapture(e.pointerId);
      const p0 = pos(e),
        s0 = v ? ZC.scrollTop : ZC.scrollLeft,
        tot = v ? ZC.scrollHeight - ZC.clientHeight : ZC.scrollWidth - ZC.clientWidth,
        k = tot / Math.max(1, trk() - len());
      const mv = ev => {
          const s = s0 + (pos(ev) - p0) * k;
          if (v) ZC.scrollTop = s;
          else ZC.scrollLeft = s;
        },
        up = () => {
          th.removeEventListener('pointermove', mv);
          th.removeEventListener('pointerup', up);
        };
      th.addEventListener('pointermove', mv);
      th.addEventListener('pointerup', up);
    });
    $$('.zh', th).forEach(h =>
      h.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        h.setPointerCapture(e.pointerId);
        const p0 = pos(e),
          k0 = abKc(),
          l0 = len(),
          tr = trk(),
          fine = h.classList.contains('b');
        const mv = ev => {
            const d = pos(ev) - p0,
              ln = Math.min(tr, Math.max(36, l0 + (fine ? d : -d)));
            abSetK((k0 * l0) / ln);
          },
          up = () => {
            h.removeEventListener('pointermove', mv);
            h.removeEventListener('pointerup', up);
          };
        h.addEventListener('pointermove', mv);
        h.addEventListener('pointerup', up);
      })
    );
    bar.addEventListener('pointerdown', e => {
      if (e.target !== bar) return;
      const r = bar.getBoundingClientRect(),
        f = v ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      if (v) ZC.scrollTop = f * (ZC.scrollHeight - ZC.clientHeight);
      else ZC.scrollLeft = f * (ZC.scrollWidth - ZC.clientWidth);
    });
  }
  abBarInit(ZV, true);
  abBarInit(ZH, false);
  ZC.addEventListener('scroll', abBars);
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (abTab() && AB.vista === 'matrice') {
        if (AB.k == null) abAuto();
        else abBars();
      }
    }).observe(ZC);
  ZC.addEventListener(
    'wheel',
    e => {
      if (!e.ctrlKey || AB.vista !== 'matrice' || !abTab()) return;
      e.preventDefault();
      const r = ZC.getBoundingClientRect();
      abSetK(abKc() * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false }
  );
  const abPt = new Map();
  let abPz = null;
  ZC.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    abPt.set(e.pointerId, [e.clientX, e.clientY]);
    if (abPt.size === 2) {
      const [a, b] = [...abPt.values()];
      abPz = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: abKc() };
    }
  });
  ZC.addEventListener('pointermove', e => {
    if (!abPt.has(e.pointerId)) return;
    abPt.set(e.pointerId, [e.clientX, e.clientY]);
    if (abPt.size === 2 && abPz) {
      const [a, b] = [...abPt.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        r = ZC.getBoundingClientRect();
      abSetK((abPz.k * d) / abPz.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n =>
    ZC.addEventListener(n, e => {
      abPt.delete(e.pointerId);
      if (abPt.size < 2) abPz = null;
    })
  );
  $('#ab-zm').addEventListener('click', () => abSetK(abKc() / 1.2));
  $('#ab-zpl').addEventListener('click', () => abSetK(abKc() * 1.2));
  $('#ab-zfit').addEventListener('click', abFit);
  $('#ab-zp').addEventListener('click', abAuto);
  window.__abb = {
    AB,
    calcola,
    voci,
    rendi,
    stat,
    fasceDi,
    perDef,
    pv,
    controllo,
    abSetK,
    abFit,
    abAuto,
    abBars
  };
})();
