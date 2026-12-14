/* ---- v0.84.8: ribilanciamento della frequenza media dei gruppi (comando «Ribilancia» della lavagna) ----
   Solo a richiesta dell'utente. Scambi di unità della stessa dimensione (fratello con fratello, coppia con coppia):
   distribuzione tra i gruppi della sera; gruppo unico, solo se rosso, con chi è ancora da preparare e non estratto.
   Obiettivo: prima togliere i gruppi rossi (`fmGruppo`, z < −FM_Z), poi ridurre lo scarto tra la media più bassa e la più alta.
   Uno scambio si accetta solo se: non tocca unità col lucchetto, referenti e inseriti d'ufficio; non aumenta gli avvisi dei
   gruppi (`avvisi`/`avvisiSab`: casa, auto, ruoli, referente); non peggiora il peso degli abbinamenti oltre `RB_PESO`.
   Anteprima con i bigliettini dei gruppi cambiati e gli spostamenti evidenziati: Applica, Riprova, Annulla.
   Solo function e var (modulo dopo 30-finale). */
var RB_MAX = 40,
  RB_PESO = 0.1,
  RB_EPS = 1e-9;
function rbAvvisi(m, c) {
  return (m === 'mar' ? avvisi(c) : avvisiSab(c)).length;
}
function rbFissi(m, b) {
  const o = m === 'sab' ? parSab() : parMar(),
    f = new Set(S.lock);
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
function rbEntraSab(b) {
  const o = parSab(),
    ser = serAttiva(),
    cOn = o.ciclo || ser,
    st = cOn ? (ser ? serStatoPrima(S.serie.i, o.ciclo) : statoCiclo()) : null;
  return new Set(
    b.cont[1].unita
      .filter(u => !motivoNo(u, o, 'sab') && (!st || u.every(id => !st.get(id))))
      .map(uk)
  );
}
function rbStato(m, b, com) {
  const n = b.cont.length - 1,
    f = [];
  for (let ci = 0; ci < n; ci++) f.push(fmGruppo(m, b, ci, com));
  const v = f.filter(Boolean),
    g = v.map(x => x.g);
  return {
    R: v.reduce((a, x) => a + Math.max(0, -FM_Z - x.z), 0),
    D: m === 'mar' && g.length > 1 ? Math.max(...g) - Math.min(...g) : 0,
    rossi: v.filter(x => x.cls === 'r').length,
    min: g.length ? Math.min(...g) : 0,
    max: g.length ? Math.max(...g) : 0,
    mu: v.length ? v[0].mu : 0
  };
}
function rbMeglio(a, b) {
  if (a.R < b.R - RB_EPS) return true;
  return a.R <= b.R + RB_EPS && a.D < b.D - RB_EPS;
}
/* Calcolo su una copia della lavagna: restituisce la nuova lavagna, le unità spostate e i numeri prima e dopo. */
function rbCalcola(m, b0) {
  const b = JSON.parse(JSON.stringify(b0)),
    o = m === 'sab' ? parSab() : parMar(),
    com = fmCom(m, b0),
    fissi = rbFissi(m, b),
    AFF = o.abb ? coprepPesi(o.fonte || 'tutti') : null,
    n = b.cont.length - 1,
    da = new Map();
  b.cont.forEach((c, ci) => c.unita.forEach(u => da.set(uk(u), ci)));
  const prima = rbStato(m, b, com);
  let cur = prima,
    scambi = 0;
  const entra = m === 'sab' ? rbEntraSab(b) : null;
  if (m === 'sab' && !prima.rossi) return { b, mv: new Map(), prima, dopo: prima, scambi: 0, da };
  const peso = c => (AFF ? pesoGruppo(c.unita, AFF) : 0);
  for (let it = 0; it < RB_MAX; it++) {
    const cand = [];
    const prova = (ci, ui, cj, uj) => {
      const A = b.cont[ci],
        B = b.cont[cj],
        x = A.unita[ui],
        y = B.unita[uj];
      const wA = rbAvvisi(m, A),
        wB = cj < n ? rbAvvisi(m, B) : 0,
        pA = peso(A),
        pB = cj < n ? peso(B) : 0;
      A.unita[ui] = y;
      B.unita[uj] = x;
      const ok =
        rbAvvisi(m, A) <= wA &&
        (cj === n || rbAvvisi(m, B) <= wB) &&
        (!AFF || peso(A) + (cj < n ? peso(B) : 0) <= pA + pB + RB_PESO);
      const s = ok ? rbStato(m, b, com) : null;
      A.unita[ui] = x;
      B.unita[uj] = y;
      if (s && rbMeglio(s, cur)) cand.push({ ci, ui, cj, uj, s });
    };
    if (m === 'sab') {
      const G = b.cont[0],
        P_ = b.cont[1];
      G.unita.forEach((x, ui) => {
        if (fissi.has(uk(x))) return;
        P_.unita.forEach((y, uj) => {
          if (y.length === x.length && entra.has(uk(y))) prova(0, ui, 1, uj);
        });
      });
    } else
      for (let ci = 0; ci < n; ci++)
        for (let cj = ci + 1; cj < n; cj++)
          b.cont[ci].unita.forEach((x, ui) => {
            if (fissi.has(uk(x))) return;
            b.cont[cj].unita.forEach((y, uj) => {
              if (y.length === x.length && !fissi.has(uk(y))) prova(ci, ui, cj, uj);
            });
          });
    if (!cand.length) break;
    cand.sort((p, q) => (rbMeglio(p.s, q.s) ? -1 : rbMeglio(q.s, p.s) ? 1 : 0));
    const k = cand[Math.floor(Math.random() * Math.min(3, cand.length))],
      A = b.cont[k.ci],
      B = b.cont[k.cj],
      x = A.unita[k.ui];
    A.unita[k.ui] = B.unita[k.uj];
    B.unita[k.uj] = x;
    if (m === 'sab') {
      entra.delete(uk(A.unita[k.ui]));
      entra.add(uk(x));
    }
    cur = k.s;
    scambi++;
  }
  if (m === 'sab') b.cont[1].unita = ordCogn(b.cont[1].unita);
  const mv = new Map();
  b.cont.forEach((c, ci) =>
    c.unita.forEach(u => {
      if (da.get(uk(u)) !== ci) mv.set(uk(u), da.get(uk(u)));
    })
  );
  return { b, mv, prima, dopo: cur, scambi, da };
}
function rbNumeri(s) {
  return `${fmNum(s.min)}${s.max !== s.min ? '–' + fmNum(s.max) : ''}`;
}
/* Comando della lavagna. */
function ribilancia() {
  const m = S.mode,
    b0 = S.board[m];
  if (!b0 || lavBloccata(true)) return;
  if (m === 'mar' && b0.cont.length < 3) {
    toast('Serve almeno due gruppi per ribilanciare.');
    return;
  }
  const r = rbCalcola(m, b0);
  if (m === 'sab' && !r.prima.rossi) {
    toast('Il gruppo non è sotto la media della comunità: niente da ribilanciare.');
    return;
  }
  if (!r.scambi) {
    toast('Nessuno scambio migliora i gruppi rispettando i vincoli: i gruppi restano come sono.');
    return;
  }
  rbAnteprima(m, b0, r);
}
function rbAnteprima(m, b0, r) {
  const n = r.b.cont.length - 1,
    cambiati = [];
  for (let ci = 0; ci < n; ci++)
    if (r.b.cont[ci].unita.some(u => r.mv.has(uk(u)))) cambiati.push(ci);
  const nomeDa = ci =>
    ci === n ? (m === 'sab' ? 'non estratti' : 'esclusi') : nomeCont(m, b0, ci);
  const usciti = m === 'sab' ? b0.cont[0].unita.filter(u => r.mv.has(uk(u))) : [];
  const t =
    m === 'sab'
      ? `${r.scambi === 1 ? 'Uno scambio' : r.scambi + ' scambi'} con chi è ancora da preparare. Frequenza media del gruppo: da ${fmNum(r.prima.min)} a ${fmNum(r.dopo.min)} (media della comunità ${fmNum(r.prima.mu)}).`
      : `${r.scambi === 1 ? 'Uno scambio' : r.scambi + ' scambi'} tra i gruppi. Medie dei gruppi: da ${rbNumeri(r.prima)} a ${rbNumeri(r.dopo)} (media della comunità ${fmNum(r.prima.mu)}); gruppi sotto la media: da ${r.prima.rossi} a ${r.dopo.rossi}.`;
  modale(
    `<h2>Ribilanciamento proposto</h2><p class="rb-t">${esc(t)} I fratelli spostati sono evidenziati. Vincoli, lucchetti e referenti restano rispettati.</p>
    <div class="rb-g${m === 'sab' ? ' rb-sab' : ''}">${cambiati.map(ci => colHTML(m, r.b, ci)).join('')}</div>
    ${usciti.length ? `<p class="rb-u mut">Escono dal gruppo: ${usciti.map(u => esc(unitLabel(u))).join(', ')}.</p>` : ''}
    <div class="row rb-b"><button class="btn" data-rb="no" type="button">Annulla</button><button class="btn" data-rb="ri" type="button">Riprova</button><button class="btn pri" data-rb="si" type="button">Applica</button></div>`,
    h => {
      $('.modal', h).classList.add('rb-m');
      $$('.uchip', h).forEach(c => {
        c.removeAttribute('data-ci');
        const k = +c.dataset.key;
        if (!r.mv.has(k)) return;
        c.classList.add('rbmv');
        const s = document.createElement('small');
        s.className = 'rbda';
        s.textContent = 'da ' + nomeDa(r.mv.get(k));
        const sm = $('.un > small', c) || $('.un', c) || c;
        sm.appendChild(s);
      });
      $$('.grip,input', h).forEach(x => x.remove());
      h.onclick = e => {
        const bt = e.target.closest('[data-rb]');
        if (!bt) return;
        if (bt.dataset.rb === 'ri') {
          const r2 = rbCalcola(m, b0);
          if (r2.scambi) rbAnteprima(m, b0, r2);
          else toast('Nessun altro scambio utile trovato.');
          return;
        }
        h.onclick = null;
        chiudiHost();
        if (bt.dataset.rb === 'si') rbApplica(m, b0, r);
      };
    },
    true
  );
}
function rbApplica(m, b0, r) {
  if (S.board[m] !== b0 || lavBloccata(true)) return;
  snap(m);
  const nb = r.b;
  nb.reg = b0.reg;
  nb.eventoId = b0.eventoId;
  nb.bozza = b0.bozza;
  S.board[m] = nb;
  rendiBoard(m);
  registra('sorteggio', `Ribilanciamento: ${r.scambi} scambi`);
  toast(
    `Gruppi ribilanciati con ${r.scambi === 1 ? 'uno scambio' : r.scambi + ' scambi'}: «Annulla» li riporta com'erano.`
  );
}
if (window.__tesseract)
  Object.assign(window.__tesseract, { rbCalcola, ribilancia, rbStato, rbAvvisi, rbFissi, fmCom });
