/* ---- v0.84.8: ribilanciamento della frequenza media dei gruppi (comando «Ribilancia» della lavagna) ----
   Solo a richiesta dell'utente. Scambi di unità della stessa dimensione (fratello con fratello, coppia con coppia):
   distribuzione tra i gruppi della sera; gruppo unico, solo se rosso, con chi è ancora da preparare e non estratto.
   v0.84.9: nella serie, su tutti i sorteggi estratti e non bloccati: ogni distribuzione tra i suoi gruppi; i gruppi unici
   tra di loro (stesso ciclo, unità presenti in un solo gruppo unico della serie) e, se rossi, con chi è ancora da preparare.
   Obiettivo: prima togliere i gruppi rossi (`fmGruppo`, z < −FM_Z), poi ridurre lo scarto tra la media più bassa e la più alta
   (per ogni distribuzione e tra i gruppi unici). Uno scambio si accetta solo se: non tocca unità col lucchetto, referenti e
   inseriti d'ufficio; non aumenta gli avvisi dei gruppi (`avvisi`/`avvisiSab`); non peggiora il peso degli abbinamenti oltre
   `RB_PESO`. Anteprima con i bigliettini dei gruppi cambiati e gli spostamenti evidenziati: Applica, Riprova, Annulla.
   Solo function e var (modulo dopo 30-finale). */
var RB_MAX = 60,
  RB_PESO = 0.1,
  RB_EPS = 1e-9;
function rbAvvisi(m, c) {
  return (m === 'mar' ? avvisi(c) : avvisiSab(c)).length;
}
function rbFissi(m, b, lock) {
  const o = m === 'sab' ? parSab() : parMar(),
    f = new Set(lock || S.lock);
  b.cont.slice(0, -1).forEach(c => {
    if (c.resp != null) f.add(c.resp);
    else if (m === 'sab' && c.unita[0]) f.add(uk(c.unita[0]));
    if (m === 'sab' && o.flag)
      c.unita.forEach(u => {
        if (info(u).forza) f.add(uk(u));
      });
  });
  return f;
}
/* Unità del gruppo unico che possono entrare: disponibili e, con il ciclo, ancora da preparare. */
function rbEntraSab(b, st) {
  const o = parSab();
  return new Set(
    b.cont[1].unita
      .filter(u => !motivoNo(u, o, 'sab') && (!st || u.every(id => !st.get(id))))
      .map(uk)
  );
}
function rbStatoCiclo(k) {
  const o = parSab();
  if (k >= 0) return serStatoPrima(k, o.ciclo);
  return o.ciclo ? statoCiclo() : null;
}
/* Piano: lavagne (copie) con tipo, passo della serie, unità fisse, media della comunità e chi può entrare (gruppo unico). */
function rbPiano(voci) {
  const B = voci.map(v => {
    const b = JSON.parse(JSON.stringify(v.b));
    return {
      b,
      b0: v.b,
      m: v.m,
      k: v.k,
      fissi: rbFissi(v.m, b, v.lock),
      com: fmCom(v.m, v.b),
      entra: v.m === 'sab' ? rbEntraSab(b, rbStatoCiclo(v.k)) : null,
      seg: v.seg || 0,
      da: new Map()
    };
  });
  B.forEach(x => x.b.cont.forEach((c, ci) => c.unita.forEach(u => x.da.set(uk(u), ci))));
  return B;
}
function rbFm(x, ci) {
  return fmGruppo(x.m, x.b, ci, x.com);
}
/* Punteggio: deficit dei rossi R; scarto D (somma per ogni distribuzione e per l'insieme dei gruppi unici). */
/* v0.85: con la fascia della frequenza media attiva (`fmb`), lo scarto D è solo quanto si esce dalla fascia: ci si ferma
   quando tutti i gruppi sono nella fascia (meno scambi, meno effetto sui fratelli più assidui). */
function rbPunti(B, F) {
  let R = 0,
    rossi = 0,
    D = 0;
  const fam = {},
    fasc = { sab: parSab().fmb / 100, mar: parMar().fmb / 100 };
  B.forEach((x, bi) =>
    F[bi].forEach(f => {
      if (!f) return;
      R += Math.max(0, -FM_Z - f.z);
      if (f.cls === 'r') rossi++;
      if (fasc[x.m] && f.mu > 0) {
        D += Math.max(0, Math.abs(f.g - f.mu) / f.mu - fasc[x.m]);
        return;
      }
      const k = x.m === 'mar' ? 'm' + bi : 's';
      (fam[k] = fam[k] || []).push(f.g);
    })
  );
  Object.values(fam).forEach(a => {
    if (a.length > 1) D += Math.max(...a) - Math.min(...a);
  });
  const med = t => B.flatMap((x, bi) => (x.m === t ? F[bi].filter(Boolean).map(f => f.g) : []));
  const rng = a => (a.length ? { min: Math.min(...a), max: Math.max(...a) } : null);
  const mu = B.length && F[0][0] ? F[0][0].mu : 0;
  return { R, D, rossi, sab: rng(med('sab')), mar: rng(med('mar')), mu };
}
function rbMeglio(a, b) {
  if (a.R < b.R - RB_EPS) return true;
  return a.R <= b.R + RB_EPS && a.D < b.D - RB_EPS;
}
function rbMotore(B) {
  const AFF = {
      sab: parSab().abb ? coprepPesi(parSab().fonte || 'tutti') : null,
      mar: parMar().abb ? coprepPesi(parMar().fonte || 'tutti') : null
    },
    F = B.map((x, bi) => x.b.cont.slice(0, -1).map((_, ci) => rbFm(x, ci))),
    peso = (x, c) => (AFF[x.m] ? pesoGruppo(c.unita, AFF[x.m]) : 0);
  /* quante volte un'unità compare nei gruppi unici: si sposta tra sorteggi solo se compare una volta */
  const nSab = new Map();
  B.forEach(x => {
    if (x.m === 'sab') x.b.cont[0].unita.forEach(u => nSab.set(uk(u), (nSab.get(uk(u)) || 0) + 1));
  });
  B.forEach(x => {
    if (x.entra) [...x.entra].forEach(k => nSab.get(k) && x.entra.delete(k));
  });
  const prima = rbPunti(B, F);
  let cur = prima,
    scambi = 0;
  for (let it = 0; it < RB_MAX; it++) {
    const cand = [];
    /* scambio tra il contenitore (bi,ci) e (bj,cj): cj può essere il resto del gruppo unico (dai non estratti) */
    const prova = (bi, ci, ui, bj, cj, uj, pool) => {
      const X = B[bi],
        Y = B[bj],
        A = X.b.cont[ci],
        C = Y.b.cont[cj],
        x = A.unita[ui],
        y = C.unita[uj];
      const wA = rbAvvisi(X.m, A),
        wC = pool ? 0 : rbAvvisi(Y.m, C),
        p0 = peso(X, A) + (pool ? 0 : peso(Y, C)),
        fA = F[bi][ci],
        fC = pool ? null : F[bj][cj];
      A.unita[ui] = y;
      C.unita[uj] = x;
      let s = null;
      if (
        rbAvvisi(X.m, A) <= wA &&
        (pool || rbAvvisi(Y.m, C) <= wC) &&
        peso(X, A) + (pool ? 0 : peso(Y, C)) <= p0 + RB_PESO
      ) {
        F[bi][ci] = rbFm(X, ci);
        if (!pool) F[bj][cj] = rbFm(Y, cj);
        s = rbPunti(B, F);
        F[bi][ci] = fA;
        if (!pool) F[bj][cj] = fC;
      }
      A.unita[ui] = x;
      C.unita[uj] = y;
      if (s && rbMeglio(s, cur)) cand.push({ bi, ci, ui, bj, cj, uj, pool, s });
    };
    B.forEach((X, bi) => {
      const n = X.b.cont.length - 1;
      if (X.m === 'mar') {
        for (let ci = 0; ci < n; ci++)
          for (let cj = ci + 1; cj < n; cj++)
            X.b.cont[ci].unita.forEach((x, ui) => {
              if (X.fissi.has(uk(x))) return;
              X.b.cont[cj].unita.forEach((y, uj) => {
                if (y.length === x.length && !X.fissi.has(uk(y))) prova(bi, ci, ui, bi, cj, uj);
              });
            });
        return;
      }
      const G = X.b.cont[0];
      /* gruppo unico rosso: scambio con chi è ancora da preparare e non estratto */
      if (F[bi][0] && F[bi][0].cls === 'r')
        G.unita.forEach((x, ui) => {
          if (X.fissi.has(uk(x))) return;
          X.b.cont[1].unita.forEach((y, uj) => {
            if (y.length === x.length && X.entra.has(uk(y))) prova(bi, 0, ui, bi, 1, uj, true);
          });
        });
      /* gruppi unici della serie tra loro, nello stesso ciclo */
      B.forEach((Y, bj) => {
        if (bj <= bi || Y.m !== 'sab' || Y.seg !== X.seg) return;
        G.unita.forEach((x, ui) => {
          if (X.fissi.has(uk(x)) || Y.fissi.has(uk(x)) || nSab.get(uk(x)) !== 1) return;
          Y.b.cont[0].unita.forEach((y, uj) => {
            if (
              y.length === x.length &&
              !Y.fissi.has(uk(y)) &&
              !X.fissi.has(uk(y)) &&
              nSab.get(uk(y)) === 1 &&
              !motivoNo(x, parSab(), 'sab')
            )
              prova(bi, 0, ui, bj, 0, uj);
          });
        });
      });
    });
    if (!cand.length) break;
    cand.sort((p, q) => (rbMeglio(p.s, q.s) ? -1 : rbMeglio(q.s, p.s) ? 1 : 0));
    const k = cand[Math.floor(Math.random() * Math.min(3, cand.length))],
      X = B[k.bi],
      Y = B[k.bj],
      A = X.b.cont[k.ci],
      C = Y.b.cont[k.cj],
      x = A.unita[k.ui],
      y = C.unita[k.uj];
    A.unita[k.ui] = y;
    C.unita[k.uj] = x;
    F[k.bi][k.ci] = rbFm(X, k.ci);
    if (!k.pool) F[k.bj][k.cj] = rbFm(Y, k.cj);
    if (k.pool) {
      B.forEach(Z => Z.entra && Z.entra.delete(uk(y)));
      X.entra.add(uk(x));
      nSab.set(uk(y), 1);
      nSab.set(uk(x), 0);
    }
    cur = k.s;
    scambi++;
  }
  /* il resto del gruppo unico: tutti tranne il gruppo, in ordine di cognome */
  B.forEach(X => {
    if (X.m !== 'sab') return;
    const tutte = new Map();
    X.b0.cont.forEach(c => c.unita.forEach(u => tutte.set(uk(u), u)));
    const dentro = new Set(X.b.cont[0].unita.map(uk));
    X.b.cont[1].unita = ordCogn([...tutte.values()].filter(u => !dentro.has(uk(u))));
  });
  return { prima, dopo: cur, scambi };
}
/* Spostati in una lavagna: chiave → da dove vengono. */
function rbSpostati(B, X) {
  const mv = new Map(),
    n = X.b.cont.length - 1;
  X.b.cont.slice(0, -1).forEach((c, ci) =>
    c.unita.forEach(u => {
      const k = uk(u),
        o = X.da.get(k);
      if (o === ci) return;
      if (X.m === 'mar') mv.set(k, o === n ? 'dagli esclusi' : 'da ' + nomeCont('mar', X.b0, o));
      else {
        const Y = B.find(Z => Z !== X && Z.m === 'sab' && Z.da.get(k) === 0);
        mv.set(k, Y ? 'dal sorteggio ' + (Y.k + 1) : 'dai non estratti');
      }
    })
  );
  return mv;
}
/* Calcolo sul solo sorteggio indicato (usato anche dai test). */
function rbCalcola(m, b0) {
  const B = rbPiano([{ b: b0, m, k: -1 }]),
    X = B[0];
  const r = rbMotore(B);
  return {
    b: X.b,
    mv: rbSpostati(B, X),
    prima: rbRiep(r.prima, m),
    dopo: rbRiep(r.dopo, m),
    scambi: r.scambi
  };
}
function rbRiep(p, m) {
  const g = p[m] || { min: 0, max: 0 };
  return { R: p.R, D: p.D, rossi: p.rossi, min: g.min, max: g.max, mu: p.mu };
}
/* Piano della serie: sorteggi estratti dopo l'ultimo bloccato; ciclo dei gruppi unici dall'analisi della serie. */
function rbPianoSerie() {
  const se = S.serie,
    an = serieAnalisi(),
    voci = [];
  let seg = 0;
  se.b.forEach((p, k) => {
    const chiude = p.tipo === 'sab' && an[k] && an[k].r.chiude;
    /* il sorteggio che chiude il ciclo non scambia con gli altri: mescola fratelli di due cicli */
    if (p.tipo === 'sab' && p.board && k > se.blocco)
      voci.push({ b: p.board, m: 'sab', k, lock: p.lock || [], seg: chiude ? 'c' + k : seg });
    if (p.tipo === 'mar' && p.board && k > se.blocco)
      voci.push({ b: p.board, m: 'mar', k, lock: p.lock || [] });
    if (chiude) seg++;
  });
  return voci;
}
function rbNumeri(g) {
  return g ? `${fmNum(g.min)}${g.max !== g.min ? '–' + fmNum(g.max) : ''}` : '';
}
/* Comando della lavagna: sorteggio aperto, oppure tutti i sorteggi della serie. */
function ribilancia() {
  usoConta('ribilancia');
  const ser = serAttiva(),
    m = S.mode;
  if (lavBloccata(true)) return;
  if (ser) {
    serSalva();
    if (S.serie.fase !== 'esec') {
      toast('Prima avvia la serie con «Avvia la serie».');
      return;
    }
    const voci = rbPianoSerie();
    if (!voci.length) {
      toast('Nessun sorteggio estratto da ribilanciare nella serie.');
      return;
    }
    rbProponi(voci, true);
    return;
  }
  const b0 = S.board[m];
  if (!b0) return;
  if (m === 'mar' && b0.cont.length < 3) {
    toast('Serve almeno due gruppi per ribilanciare.');
    return;
  }
  if (m === 'sab' && (fmGruppo('sab', b0, 0) || {}).cls !== 'r') {
    toast('Il gruppo non è sotto la media della comunità: niente da ribilanciare.');
    return;
  }
  rbProponi([{ b: b0, m, k: -1 }], false);
}
function rbProponi(voci, ser) {
  const B = rbPiano(voci),
    r = rbMotore(B);
  if (!r.scambi) {
    toast('Nessuno scambio migliora i gruppi rispettando i vincoli: i gruppi restano come sono.');
    return;
  }
  rbAnteprima(voci, ser, B, r);
}
function rbTesto(B, r, ser) {
  const sc = r.scambi === 1 ? 'Uno scambio' : r.scambi + ' scambi',
    p = r.prima,
    d = r.dopo,
    parti = [];
  if (p.sab && (ser || B[0].m === 'sab'))
    parti.push(
      `${ser ? 'medie dei gruppi unici' : 'media del gruppo'}: da ${rbNumeri(p.sab)} a ${rbNumeri(d.sab)}`
    );
  if (p.mar)
    parti.push(
      `medie dei gruppi${ser ? ' delle distribuzioni' : ''}: da ${rbNumeri(p.mar)} a ${rbNumeri(d.mar)}`
    );
  return `${sc}${ser ? ' nei sorteggi della serie' : ''}. ${parti.join('; ')} (media della comunità ${fmNum(p.mu)}); gruppi sotto la media: da ${p.rossi} a ${d.rossi}.`;
}
function rbAnteprima(voci, ser, B, r) {
  const T = SER_TIPI(),
    sez = [];
  B.forEach(X => {
    const mv = rbSpostati(B, X),
      n = X.b.cont.length - 1,
      cambiati = [];
    for (let ci = 0; ci < n; ci++)
      if (X.b.cont[ci].unita.some(u => mv.has(uk(u)))) cambiati.push(ci);
    if (!cambiati.length) return;
    const p = ser ? S.serie.b[X.k] : null,
      usciti =
        X.m === 'sab'
          ? X.b0.cont[0].unita.filter(u => !X.b.cont[0].unita.some(q => uk(q) === uk(u)))
          : [];
    sez.push({ X, mv, cambiati, p, usciti });
  });
  const html = sez
    .map(
      z =>
        `${ser ? `<h3 class="rb-h">Sorteggio ${z.X.k + 1} · ${esc(T[z.X.m])}${z.p.data ? ' · ' + esc(dataIt(z.p.data)) : ''}</h3>` : ''}<div class="rb-g${z.X.m === 'sab' ? ' rb-sab' : ''}" data-rbx="${B.indexOf(z.X)}">${z.cambiati.map(ci => colHTML(z.X.m, z.X.b, ci)).join('')}</div>${z.usciti.length ? `<p class="rb-u mut">Escono dal gruppo: ${z.usciti.map(u => esc(unitLabel(u))).join(', ')}.</p>` : ''}`
    )
    .join('');
  modale(
    `<h2>Ribilanciamento proposto</h2><p class="rb-t">${esc(rbTesto(B, r, ser))} I fratelli spostati sono evidenziati. Vincoli, lucchetti e referenti restano rispettati.</p>
    <p class="rb-w">Attenzione: il ribilanciamento riduce la casualità del sorteggio. Tende a separare i fratelli più assidui, che così preparano meno spesso tra loro: usalo solo quando serve.</p>
    ${html}
    <div class="row rb-b"><button class="btn" data-rb="no" type="button">Annulla</button><button class="btn" data-rb="ri" type="button">Riprova</button><button class="btn pri" data-rb="si" type="button">Applica</button></div>`,
    h => {
      $('.modal', h).classList.add('rb-m');
      sez.forEach(z => {
        const g = $(`[data-rbx="${B.indexOf(z.X)}"]`, h);
        $$('.uchip', g).forEach(c => {
          c.removeAttribute('data-ci');
          const k = +c.dataset.key;
          if (!z.mv.has(k)) return;
          c.classList.add('rbmv');
          const s = document.createElement('small');
          s.className = 'rbda';
          s.textContent = z.mv.get(k);
          const sm = $('.un > small', c) || $('.un', c) || c;
          sm.appendChild(s);
        });
      });
      $$('.grip,input', h).forEach(x => x.remove());
      h.onclick = e => {
        const bt = e.target.closest('[data-rb]');
        if (!bt) return;
        if (bt.dataset.rb === 'ri') {
          const B2 = rbPiano(voci),
            r2 = rbMotore(B2);
          if (r2.scambi) rbAnteprima(voci, ser, B2, r2);
          else toast('Nessun altro scambio utile trovato.');
          return;
        }
        h.onclick = null;
        chiudiHost();
        if (bt.dataset.rb === 'si') rbApplica(ser, B, r);
      };
    },
    true
  );
}
function rbCopiaCampi(nb, b0) {
  nb.reg = b0.reg;
  nb.eventoId = b0.eventoId;
  nb.bozza = b0.bozza;
  return nb;
}
function rbApplica(ser, B, r) {
  if (lavBloccata(true)) return;
  const cambiati = B.filter(X => JSON.stringify(X.b.cont) !== JSON.stringify(X.b0.cont));
  if (ser) {
    serSalva();
    const se = S.serie;
    if (cambiati.some(X => se.b[X.k].board !== X.b0)) {
      toast('La serie è cambiata nel frattempo: ripeti «Ribilancia».');
      return;
    }
    cambiati.forEach(X => {
      const p = se.b[X.k];
      p.hist = p.hist || { u: [], r: [] };
      p.hist.u.push(JSON.stringify(p.board));
      p.hist.r = [];
      p.board = rbCopiaCampi(X.b, X.b0);
    });
    serCarica(se.i);
    rendiBoard(S.mode);
  } else {
    const X = B[0];
    if (S.board[X.m] !== X.b0) return;
    snap(X.m);
    S.board[X.m] = rbCopiaCampi(X.b, X.b0);
    rendiBoard(X.m);
  }
  registra('sorteggio', `Ribilanciamento: ${r.scambi} scambi`);
  toast(
    `Gruppi ribilanciati con ${r.scambi === 1 ? 'uno scambio' : r.scambi + ' scambi'}: «Annulla» li riporta com'erano${ser ? ', un sorteggio alla volta' : ''}.`
  );
}
/* v0.85: comando «Frequenza media dei gruppi» nei parametri (Spenta, Lieve, Media, Forte) */
['s', 'm'].forEach(p => {
  const g = $('#' + p + '-fmb');
  if (!g) return;
  g.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('button', g).forEach(x => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    if (p === 'm') aggMar();
    aggIxD();
  });
});
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    fmScarto,
    genFascia,
    rbCalcola,
    ribilancia,
    rbAvvisi,
    rbFissi,
    rbPiano,
    rbMotore,
    rbPianoSerie,
    fmCom
  });
