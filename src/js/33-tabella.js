/* ================= v0.60: elenco come tabella a celle =================
   Modello: tabella del pannello Item di VALICO (13-items.js, 15-items-events.js, 39-keyboard.js).
   Vale per la tabella dell'elenco nelle viste «Famiglie» e «Fratelli»; nella vista «Figli» e in modalità
   «Dettaglio» solo cella attiva e frecce, senza modifica. La vista a schede su telefono resta com'è.
   Una cella di una coppia con due valori (nome, sesso, telefono, nascita) ha due sottocelle (.sc),
   una per coniuge, attraversate dalle frecce come celle distinte.
   Stato in TB (04-elenco.js): cur = cella attiva {r: chiave della riga, k: colonna, s: sottocella};
   ed = modifica in corso. Le celle si disegnano in sola lettura (celleSola); la modifica apre un campo
   sopra la cella e scrive i dati solo alla conferma, con una voce di Annulla per ogni conferma.
   v0.61: colonna «#» e selezione di righe (TB.sel; TB.rs = selezione fatta come righe, per Canc che elimina),
   Canc, copia e incolla di celle (anche con Excel), riga «Aggiungi» (TB.nuova: riga non ancora creata). */
/* Funzioni dichiarate (non const): rendiFratelli le usa già durante il caricamento dei moduli precedenti. */
function tbTipo(k) {
  return COLM[k] ? TB_TIPO[COLM[k][3]] || '' : '';
}
function tbChiave(f) {
  return vistaEl === 'per' ? 'p' + f.ps[0].id : f.key;
}
function tbTab() {
  return $('#f-tab table.gr');
}
function tbModificabile(k) {
  /* v0.96: nella «Base» indirizzo e telefono sono icone (link): si modificano nella scheda o nell'«Estesa» */
  return modTab && vistaEl !== 'fig' && !!tbTipo(k) && !(COLB[k] && modoBase());
}
/* Nella riga nuova (non ancora creata) si scrivono solo cognome e nome. */
function tbModCella(c) {
  return (
    !!c && (c.r === 'nuova' ? modTab && (c.k === 'cognome' || c.k === 'nome') : tbModificabile(c.k))
  );
}
function tbTipRn() {
  return 'Clic: seleziona la riga; Ctrl+clic: aggiunge o toglie; Maiusc+clic: intervallo; Alt+trascina: area. Con righe selezionate Canc elimina i fratelli, dopo conferma (Canc)';
}
/* Avvisi della tabella: passano da avviso() e si tolgono alla prossima azione sulla tabella. */
function tbAvvisa(t, d) {
  avviso('tabella', { liv: 'avv', pag: 'fratelli', t, d });
}
/* Descrizione al passaggio di una cella, con la scorciatoia (v0.53). */
function tbTip(k) {
  const b = (COLT[k] || COLD[k] || COLM[k][1]).replace(/\.$/, ''),
    t = tbTipo(k);
  if (!modTab)
    return (
      b +
      '. Sola lettura: per cambiare i dati passa a «Modifica»; la scheda si apre con il clic (Invio)'
    );
  if (t === 'testo') return b + '. Modifica: clic, oppure scrivi direttamente (Invio, F2)';
  if (t === 'si')
    return b + ': sì o no. Il clic inverte il valore; S imposta sì, N imposta no (Spazio, Invio)';
  if (t === 'lista') return b + ". Il clic apre l'elenco dei valori (Invio, Spazio)";
  if (t === 'ruoli') return b + '. Il clic apre la scelta dei ruoli (Invio)';
  return b + '. Valore calcolato: non si modifica';
}
/* ---- Righe, celle e posizioni ---- */
function tbRighe() {
  const t = tbTab();
  return t ? $$('tbody tr[data-r]', t) : [];
}
function tbRiga(tr) {
  const p = tr && S.byId.get(+tr.dataset.id);
  if (!p) return null;
  const fam = famDi(p);
  return vistaEl === 'per' ? { key: fam.key, ps: [p], fam } : fam;
}
/* Posizioni attraversate dalle frecce in una riga: una per cella, due per una cella con sottocelle. */
function tbPos(tr) {
  const o = [];
  $$('td[data-c]', tr).forEach(td => {
    const n = $$('.sc', td).length;
    if (n > 1) for (let i = 0; i < n; i++) o.push({ k: td.dataset.c, s: i });
    else o.push({ k: td.dataset.c, s: 0 });
  });
  return o;
}
function tbTrova(c) {
  const t = tbTab();
  if (!t || !c) return null;
  const tr = t.querySelector(`tbody tr[data-r="${CSS.escape(c.r)}"]`);
  if (!tr) return null;
  const td = tr.querySelector(`td[data-c="${CSS.escape(c.k)}"]`);
  if (!td) return null;
  const sc = $$('.sc', td),
    s = sc.length > 1 ? Math.min(c.s || 0, sc.length - 1) : 0;
  return { tr, td, sub: sc.length > 1 ? sc[s] : null, s };
}
function tbEtichetta(x) {
  const k = x.td.dataset.c,
    f = tbRiga(x.tr),
    c = COLM[k];
  if (!c || !f) return (c ? c[1] + ': ' : '') + ((x.td.textContent || '').trim() || 'vuoto');
  const p = f && x.sub ? f.ps[x.s] : null,
    v =
      tbTipo(k) === 'si'
        ? valCol(f, k)
          ? 'sì'
          : 'no'
        : ((x.sub || x.td).textContent || '').trim() || 'vuoto';
  return `${c[1]}${p ? ' di ' + (p.nome || 'senza nome') : ''}: ${v}`;
}
/* Evidenzia la cella attiva e aggiorna gli attributi per i lettori di schermo. */
function tbMarca() {
  const t = tbTab();
  if (!t) return;
  $$('td.ca', t).forEach(x => {
    x.classList.remove('ca', 'cs');
    x.removeAttribute('aria-label');
  });
  $$('.sc.cas', t).forEach(x => x.classList.remove('cas'));
  tbRighe().forEach(tr => {
    const v = String(tr.classList.contains('sel') || TB.sel.has(tr.dataset.r));
    if (tr.getAttribute('aria-selected') !== v) tr.setAttribute('aria-selected', v);
    tr.classList.toggle('rsel', TB.sel.has(tr.dataset.r));
  });
  const x = tbTrova(TB.cur);
  if (!x) {
    t.removeAttribute('aria-activedescendant');
    return;
  }
  x.td.classList.add('ca');
  if (x.sub) {
    x.td.classList.add('cs');
    x.sub.classList.add('cas');
  }
  t.setAttribute('aria-activedescendant', x.td.id);
  x.td.setAttribute('aria-label', tbEtichetta(x));
}
function tbFuoco() {
  const t = tbTab();
  if (t && document.activeElement !== t) t.focus({ preventScroll: true });
}
/* Porta la cella nel riquadro, tenendo conto dell'intestazione e della prima colonna fisse. */
function tbVedi(el) {
  const box = $('#f-tab'),
    t = tbTab();
  if (!box || !t || !el) return;
  const b = box.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  const hh = t.tHead ? t.tHead.offsetHeight : 0,
    stk = el.closest('td.stk') ? 0 : ($('tbody td.stk', t) || {}).offsetWidth || 0;
  if (r.top < b.top + hh) box.scrollTop -= b.top + hh - r.top;
  else if (r.bottom > b.top + box.clientHeight)
    box.scrollTop += r.bottom - (b.top + box.clientHeight);
  if (r.left < b.left + stk) box.scrollLeft -= b.left + stk - r.left;
  else if (r.right > b.left + box.clientWidth)
    box.scrollLeft += r.right - (b.left + box.clientWidth);
}
/* Rende attiva una cella; la scheda laterale segue la riga attiva (o.apri: apre anche la scheda). */
function tbAttiva(c, o) {
  o = o || {};
  avviso('tabella', null);
  if (TB.nuova && c.r !== 'nuova') {
    const n = TB.nuova;
    TB.nuova = null;
    if (n.cognome || n.nome)
      tbAvvisa('Riga nuova scartata', 'Nome e cognome sono entrambi obbligatori.');
    rendiFratelli();
  }
  const x = tbTrova(c);
  if (!x) return;
  TB.cur = { r: c.r, k: c.k, s: c.s || 0 };
  const id = +x.tr.dataset.id;
  if (S.byId.has(id) && (id !== S.selId || o.apri || o.clic)) seleziona(id, !!o.apri);
  tbMarca();
  const y = tbTrova(TB.cur);
  if (y) tbVedi(y.sub || y.td);
  if (o.fuoco !== false) tbFuoco();
}
/* Movimento con le frecce: ← e → restano nella riga e non cambiano la scheda mostrata. */
function tbMuovi(dir, o) {
  o = o || {};
  const rr = tbRighe();
  if (!rr.length) return;
  const x = tbTrova(TB.cur);
  if (!x) {
    const tr = dir === 'su' || dir === 'ultima' ? rr[rr.length - 1] : rr[0],
      p = tbPos(tr)[0];
    if (p) tbAttiva({ r: tr.dataset.r, k: p.k, s: p.s });
    return;
  }
  if (dir === 'sx' || dir === 'dx' || dir === 'inizio' || dir === 'fine') {
    const ps = tbPos(x.tr),
      i = ps.findIndex(p => p.k === TB.cur.k && p.s === x.s);
    const j =
      dir === 'inizio'
        ? 0
        : dir === 'fine'
          ? ps.length - 1
          : Math.max(0, Math.min(ps.length - 1, i + (dir === 'dx' ? 1 : -1)));
    tbAttiva({ r: TB.cur.r, k: ps[j].k, s: ps[j].s });
    return;
  }
  const i = rr.indexOf(x.tr),
    n = o.n || 1,
    j =
      dir === 'prima'
        ? 0
        : dir === 'ultima'
          ? rr.length - 1
          : Math.max(0, Math.min(rr.length - 1, i + (dir === 'giu' ? n : -n)));
  const nc = { r: rr[j].dataset.r, k: TB.cur.k, s: TB.cur.s };
  if (o.est && nc.r !== 'nuova') tbEstendi(nc.r);
  else {
    if (TB.sel.size && !o.tieni) tbSelAzzera(true);
    TB.anc = nc.r;
  }
  tbAttiva(nc);
}
/* Cella modificabile successiva o precedente; a fine riga si passa alla riga sotto. */
function tbVicina(dir) {
  const rr = tbRighe(),
    x = tbTrova(TB.cur);
  if (!x) return null;
  const seq = [];
  rr.forEach(tr => tbPos(tr).forEach(p => seq.push({ r: tr.dataset.r, k: p.k, s: p.s })));
  let i = seq.findIndex(p => p.r === TB.cur.r && p.k === TB.cur.k && p.s === x.s);
  if (i < 0) return null;
  for (i += dir; i >= 0 && i < seq.length; i += dir) if (tbModCella(seq[i])) return seq[i];
  return null;
}
function tbPerche(k) {
  tbAvvisa(
    vistaEl === 'fig'
      ? 'I figli si modificano nella scheda dei genitori.'
      : !modTab
        ? 'Tabella in sola lettura: per cambiare i dati passa a «Modifica».'
        : COLB[k] && modoBase()
          ? `${COLM[k][1]}: nella vista «Base» si modifica dalla scheda o nella vista «Estesa».`
          : `${COLM[k] ? COLM[k][1] : 'Questa colonna'}: valore calcolato, non si modifica.`,
    "Tasti dell'elenco: menu «Altri comandi»."
  );
}
/* ---- Valori: lettura, normalizzazione e scrittura (la stessa per la scrittura a mano e per l'incolla) ---- */
function tbValore(f, k, s) {
  const p = f.ps[s] || f.ps[0];
  if (k === 'cognome') return vistaEl === 'per' ? p.cognome : f.ps[0].cognome;
  if (SUBK.includes(k)) return String(p[k] == null ? '' : p[k]);
  if (k === 'prec') return String(valCol(f, 'prec'));
  return String(f.ps[0][k] == null ? '' : f.ps[0][k]);
}
/* Restituisce {v} oppure {err, scarta}. Con incolla, i valori non riconosciuti si scartano invece di essere tenuti. */
function tbNorm(k, v, incolla) {
  v = String(v == null ? '' : v)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if ((k === 'nome' || k === 'cognome') && !v)
    return {
      err: 'Nome e cognome sono obbligatori: il valore precedente è stato ripristinato.',
      scarta: true,
      breve: 'nome e cognome obbligatori'
    };
  if (k === 'nasc' && v) {
    const r = pdx(v, false);
    if (!r || r.err) {
      const m = (r && r.err) || 'Data non riconosciuta.';
      return incolla
        ? { err: m, scarta: true, breve: 'data: ' + m.replace(/\.$/, '') }
        : { v, err: 'Data di nascita: ' + m };
    }
    return { v: dtFmt(r) };
  }
  if (k === 'email' && v) {
    const m = normEmail(v);
    if (!emailOk(m))
      return {
        err: 'Email non valida: il valore precedente è stato ripristinato.',
        scarta: true,
        breve: 'email non valida'
      };
    return { v: m };
  }
  if (k === 'tel' && v && incolla && !normNum(v))
    return { err: 'Telefono non riconosciuto.', scarta: true, breve: 'telefono non riconosciuto' };
  if (k === 'prec') {
    const n = +(v || '0').replace(',', '.');
    if (!isFinite(n))
      return {
        err: 'Le preparazioni precedenti sono un numero.',
        scarta: true,
        breve: 'non è un numero'
      };
    return { v: Math.max(0, Math.round(n)) };
  }
  return { v };
}
function tbScrivi(f, k, s, v) {
  const fam = f.fam || f,
    p = f.ps[s] || f.ps[0];
  if (k === 'nc' && fam.ps.length < 2) return;
  if ((k === 'nb' || k === 'nc') && v) setTimeout(() => nomiAvvisaDoppi(v), 0);
  switch (k) {
    case 'cognome':
      if (vistaEl === 'per' || fam.ps.length < 2) p.cognome = v;
      else fam.ps[0].cognome = v;
      break;
    case 'nome':
    case 'tel':
    case 'nasc':
    case 'nome2':
    case 'email':
    case 'nb':
      p[k] = v;
      break;
    case 'indirizzo':
      fam.ps.forEach(q => {
        q.indirizzo = v;
        q.lat = q.lng = null;
      });
      break;
    default:
      fam.ps.forEach(q => {
        q[k] = v;
      });
  }
}
/* ---- Modifica di una cella ---- */
function tbApriEd(o) {
  o = o || {};
  const c = TB.cur,
    x = tbTrova(c);
  if (!x) return;
  const k = c.k,
    nv = c.r === 'nuova';
  if (!tbModCella(c)) {
    tbPerche(k);
    return;
  }
  avviso('tabella', null);
  const t = tbTipo(k),
    f = nv ? null : tbRiga(x.tr);
  if (!nv && !f) return;
  if (t === 'si') {
    tbSiNo(f, k, o.v);
    return;
  }
  if (t === 'lista') {
    tbLista(x, f, k, o.car);
    return;
  }
  if (t === 'ruoli') {
    tbRuoli(x, f);
    return;
  }
  if (k === 'nc' && !nv && (f.fam || f).ps.length < 2) {
    toast('Il nome di coppia vale solo per le coppie: per un singolo si usa il nome breve.');
    return;
  }
  if (TB.ed) tbChiudiEd('resta', true, true);
  const p = nv ? null : f.ps[x.s] || f.ps[0],
    orig = nv ? TB.nuova[k] : tbValore(f, k, x.s),
    el = document.createElement('input');
  el.type = 'text';
  el.className = 'ced';
  el.autocomplete = 'off';
  el.dataset.k = k;
  el.dataset.ed = '1';
  if (p && (SUBK.includes(k) || vistaEl === 'per')) el.dataset.pid = p.id;
  el.value = o.car != null ? o.car : orig;
  el.setAttribute(
    'aria-label',
    `${COLM[k][1]}${x.sub && p ? ' di ' + (p.nome || 'senza nome') : ''}${nv ? ' della nuovo fratello' : ''}: Invio conferma, Esc annulla`
  );
  if (k === 'indirizzo') el.placeholder = 'Via, numero, CAP Milano';
  else if (k === 'nasc') el.placeholder = 'GG/MM/AAAA';
  else if (k === 'nb' && p) el.placeholder = sigleMappa().get(p.id) || nomeC(p);
  else if (k === 'nc' && f) {
    const fp = upers((f.fam || f).ps.map(q => q.id));
    el.placeholder = (coppieMappa().get(fp[0].coppiaId) || {}).l || fp.map(sigla).join(' e ');
  }
  const host = x.sub || x.td;
  host.textContent = '';
  host.appendChild(el);
  x.td.classList.add('ed');
  if (x.sub) x.sub.classList.add('ed');
  TB.ed = {
    r: c.r,
    k,
    s: x.s,
    el,
    orig,
    ac: null,
    geo: nv ? [] : (f.fam || f).ps.map(q => [q.id, q.lat, q.lng])
  };
  el.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing) return;
    const kk = e.key;
    if (kk === 'Enter' && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      e.stopPropagation();
      tbChiudiEd(e.shiftKey ? 'resta' : 'giu', true);
      return;
    }
    if (kk === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      tbChiudiEd(e.shiftKey ? 'prec' : 'succ', true);
      return;
    }
    if (kk === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      tbChiudiEd('resta', false);
      return;
    }
    if (kk === 'F2') {
      e.preventDefault();
      e.stopPropagation();
    }
  });
  /* indirizzo scelto tra i suggerimenti: la posizione trovata resta solo se il valore si conferma */
  el.addEventListener('input', () => {
    if (AC.sk && TB.ed && TB.ed.el === el) TB.ed.ac = el.value;
  });
  el.addEventListener('blur', () => {
    if (TB.ed && TB.ed.el === el && !TB.stacca) tbChiudiEd('resta', true, true);
  });
  el.focus({ preventScroll: true });
  const n = el.value.length;
  try {
    el.setSelectionRange(n, n);
  } catch (e) {}
  tbVedi(host);
}
/* Conferma (salva) o annulla la modifica; modo: resta, giu (riga sotto), succ e prec (cella modificabile vicina). */
function tbChiudiEd(modo, salva, noF) {
  const ed = TB.ed;
  if (!ed) return;
  TB.ed = null;
  const val = ed.el.value,
    t = tbTab();
  if (ed.r === 'nuova') {
    const n = TB.nuova;
    if (!n) {
      rendiFratelli();
      return;
    }
    if (!salva && !noF) {
      tbScartaNuova();
      tbFuoco();
      return;
    }
    if (salva) n[ed.k] = val.replace(/\s+/g, ' ').trim();
    if (n.cognome && n.nome) {
      tbCreaNuova(modo, noF);
      return;
    }
    if (noF && !n.cognome && !n.nome) {
      tbScartaNuova();
      return;
    }
    rendiFratelli();
    if (modo !== 'resta') {
      const k2 = ed.k === 'cognome' ? 'nome' : 'cognome';
      if (tbTrova({ r: 'nuova', k: k2, s: 0 })) {
        tbAttiva({ r: 'nuova', k: k2, s: 0 });
        tbApriEd();
        return;
      }
    }
    if (!noF) tbFuoco();
    return;
  }
  const tr = t && t.querySelector(`tbody tr[data-r="${CSS.escape(ed.r)}"]`),
    f = tr ? tbRiga(tr) : null,
    fam = f && (f.fam || f);
  const rGeo = () =>
    ed.geo.forEach(([id, la, ln]) => {
      const q = S.byId.get(id);
      if (q) {
        q.lat = la;
        q.lng = ln;
      }
    });
  let fatto = false;
  if (salva && f && val !== ed.orig) {
    const n = tbNorm(ed.k, val);
    if (n.scarta) {
      tbAvvisa(n.err);
      if (ed.ac != null) rGeo();
    } else {
      if (n.err) tbAvvisa(n.err, "Il valore è stato salvato com'è: verificarlo.");
      const g = fam.ps.map(q => [q.lat, q.lng]);
      tbScrivi(f, ed.k, ed.s, n.v);
      if (ed.k === 'indirizzo' && ed.ac != null && ed.ac.trim() === String(n.v))
        fam.ps.forEach((q, i) => {
          q.lat = g[i][0];
          q.lng = g[i][1];
        });
      if (ed.k === 'nome' || ed.k === 'cognome') ordina();
      modificato(`Modifica ${COLM[ed.k][1].toLowerCase()}: ${unitLabelF(fam)}`);
      fatto = true;
    }
  } else if (ed.ac != null) rGeo();
  if (fatto) Mappa.sporca = true;
  rendiFratelli();
  if (fatto) rendiDettaglio();
  if (modo === 'giu') {
    tbMuovi('giu', { tieni: true });
    return;
  }
  if (modo === 'succ' || modo === 'prec') {
    const nx = tbVicina(modo === 'succ' ? 1 : -1);
    if (nx) {
      tbAttiva(nx);
      if (tbTipo(nx.k) === 'testo') tbApriEd();
      return;
    }
  }
  if (!noF) tbFuoco();
}
/* Dopo un ridisegno (anche per le modifiche di un altro utente): la cella attiva e la modifica in corso restano. */
function tbPrima() {
  const t = tbTab(),
    a = document.activeElement,
    fu = !!(t && a && (a === t || t.contains(a)));
  let sel = null;
  const ed = TB.ed;
  if (ed && ed.el.isConnected) {
    try {
      sel = [ed.el.selectionStart, ed.el.selectionEnd];
    } catch (e) {}
    TB.stacca = true;
    try {
      ed.el.remove();
    } finally {
      TB.stacca = false;
    }
  }
  return { fu, sel };
}
function tbDopo(o) {
  const t = tbTab();
  if (!t) {
    TB.ed = null;
    return;
  }
  if (TB.cur && !tbTrova(TB.cur)) TB.cur = null;
  tbSelPota();
  tbMarca();
  const ed = TB.ed;
  if (ed) {
    const x = tbTrova(ed);
    if (x && tbModCella(ed)) {
      const host = x.sub || x.td;
      host.textContent = '';
      host.appendChild(ed.el);
      x.td.classList.add('ed');
      if (x.sub) x.sub.classList.add('ed');
      ed.el.focus({ preventScroll: true });
      if (o && o.sel)
        try {
          ed.el.setSelectionRange(o.sel[0], o.sel[1]);
        } catch (e) {}
      return;
    }
    TB.ed = null;
    tbAvvisa('Modifica annullata', "La riga che si stava modificando non è più nell'elenco.");
  }
  if (o && o.fu) tbFuoco();
}
/* Celle sì/no: per la coppia valgono per entrambi, salvo i contrassegni personali nella vista «Fratelli». */
function tbSiNo(f, k, forza) {
  const fam = f.fam || f,
    rp = vistaEl === 'per' && PF.includes(k) ? [f.ps[0]] : fam.ps;
  const cur = k === 'dispS' || k === 'dispM' ? rp.every(q => q[k]) : rp.some(q => q[k]),
    v = forza == null ? !cur : !!forza;
  if (rp.every(q => !!q[k] === v)) return;
  rp.forEach(q => {
    q[k] = v;
  });
  modificato(
    `${COLM[k][1]} ${v ? 'attivato' : 'disattivato'}: ${rp.length === 1 ? nomeC(rp[0]) : unitLabelF(fam)}`
  );
  rendiFratelli();
  rendiDettaglio();
}
/* Celle con elenco (Sesso, Frequenza): elenco dei valori, frecce e Invio per scegliere, Esc per chiudere. */
function tbLista(x, f, k, car) {
  const fam = f.fam || f,
    p = f.ps[x.s] || f.ps[0];
  let op, cv;
  if (k === 'sesso') {
    op = (partner(p) ? [] : [['', 'Non indicato']]).concat([
      ['M', 'Uomo'],
      ['F', 'Donna']
    ]);
    cv = p.sesso || '';
  } else {
    op = LIV.map(l => [String(l[0]), l[1]]);
    cv = String(valCol(f, 'livello'));
  }
  let i = Math.max(
    0,
    op.findIndex(o => o[0] === cv)
  );
  if (car) {
    const j = op.findIndex(o => norm(o[1]).startsWith(norm(car)));
    if (j >= 0) i = j;
  }
  const tit =
    COLM[k][1] + (k === 'sesso' && fam.ps.length > 1 ? ' di ' + (p.nome || 'senza nome') : '');
  const pop = nuovoPop(
    `<div class="t">${esc(tit)}</div><div class="tbl" role="listbox" aria-label="${esc(tit)}">${op.map(o => `<button type="button" role="option" class="tbo${o[0] === cv ? ' cur' : ''}" data-v="${o[0]}" aria-selected="${o[0] === cv}">${esc(o[1])}</button>`).join('')}</div>`,
    x.sub || x.td,
    'tbpop'
  );
  const bt = $$('.tbo', pop);
  bt[i].focus();
  const scegli = v => {
    chiudiPop();
    if (v !== cv) {
      if (k === 'sesso') {
        if (!impostaSesso(p, v)) {
          tbFuoco();
          return;
        }
      } else {
        const rp = vistaEl === 'per' ? [p] : fam.ps;
        setLiv(rp, +v);
        rp.forEach(q => filt.keep.add(q.id));
      }
      modificato(`Modifica ${COLM[k][1].toLowerCase()}: ${unitLabelF(fam)}`);
      rendiFratelli();
      rendiDettaglio();
    }
    tbFuoco();
  };
  pop.addEventListener('click', e => {
    const b = e.target.closest('.tbo');
    if (b) scegli(b.dataset.v);
  });
  pop.addEventListener('keydown', e => {
    const j = bt.indexOf(document.activeElement),
      kk = e.key;
    if (kk === 'ArrowDown' || kk === 'ArrowUp') {
      e.preventDefault();
      bt[((j < 0 ? 0 : j) + (kk === 'ArrowDown' ? 1 : -1) + bt.length) % bt.length].focus();
    } else if (kk === 'Home' || kk === 'End') {
      e.preventDefault();
      bt[kk === 'Home' ? 0 : bt.length - 1].focus();
    } else if (kk === 'Enter' || kk === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (j >= 0) scegli(bt[j].dataset.v);
    } else if (kk === 'Escape' || kk === 'Tab' || kk === 'F2') {
      e.preventDefault();
      e.stopPropagation();
      chiudiPop();
      tbFuoco();
    } else if (kk.length === 1 && !e.ctrlKey && !e.metaKey) {
      const m = bt.findIndex(b => norm(b.textContent).startsWith(norm(kk)));
      if (m >= 0) bt[m].focus();
    }
  });
}
/* Ruoli: la scelta di sempre (apriPopRuoli), raggiungibile da tastiera; Esc torna alla tabella. */
function tbRuoli(x, f) {
  apriPopRuoli(f.fam || f, x.td);
  const pop = $('#pop');
  if (!pop) return;
  const b = $('[data-rk]', pop);
  if (b) b.focus();
  pop.addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'F2') {
      e.preventDefault();
      e.stopPropagation();
      chiudiPop();
      tbFuoco();
    }
  });
  pop.addEventListener('click', e => {
    const b = e.target.closest('[data-rk]');
    if (!b) return;
    const rk = b.dataset.rk,
      pid = b.closest('.pers').dataset.pid;
    setTimeout(() => {
      const q = $('#pop');
      const nb = q && q.querySelector(`.pers[data-pid="${pid}"] [data-rk="${rk}"]`);
      if (nb) nb.focus();
    }, 60);
  });
}
/* ---- v0.61: selezione di righe ----
   Clic sul numero di riga (#): seleziona la riga; Ctrl+clic aggiunge o toglie; Maiusc+clic o Maiusc+frecce: intervallo
   dall'ancora; Alt+trascina: area; Ctrl+A: tutte le righe visibili; Esc: deseleziona. La selezione resta al riordino
   e ai filtri; le righe nascoste escono dalla selezione. */
function tbRigheVis() {
  return tbRighe()
    .map(tr => tr.dataset.r)
    .filter(r => r !== 'nuova');
}
function tbTrRiga(r) {
  const t = tbTab();
  return t && t.querySelector(`tbody tr[data-r="${CSS.escape(r)}"]`);
}
function tbSelPota() {
  if (!TB.sel.size) return;
  const v = new Set(tbRigheVis());
  [...TB.sel].forEach(r => {
    if (!v.has(r)) TB.sel.delete(r);
  });
  if (!TB.sel.size) TB.rs = false;
  if (TB.anc && !v.has(TB.anc)) TB.anc = null;
}
function tbSelAzzera(muto) {
  if (!TB.sel.size && !TB.rs) return;
  TB.sel.clear();
  TB.rs = false;
  if (!muto) tbMarca();
}
function tbEstendi(r) {
  const v = tbRigheVis();
  const a = TB.anc && v.includes(TB.anc) ? TB.anc : TB.cur && v.includes(TB.cur.r) ? TB.cur.r : r;
  TB.anc = a;
  const i = v.indexOf(a),
    j = v.indexOf(r);
  if (i < 0 || j < 0) return;
  TB.sel = new Set(v.slice(Math.min(i, j), Math.max(i, j) + 1));
}
/* Pressione con i tasti di selezione o sul numero di riga; restituisce true se gestita. */
function tbMouseSel(e, c) {
  if (c.r === 'nuova') return false;
  const rn = !!e.target.closest('td.rn');
  if (rn && TB.cur && TB.cur.r !== 'nuova') c = { r: c.r, k: TB.cur.k, s: TB.cur.s };
  if (e.altKey && e.type === 'mousedown') {
    tbArea(e);
    return true;
  }
  if (e.shiftKey) {
    tbEstendi(c.r);
    if (rn) TB.rs = true;
    tbAttiva(c, { clic: true });
    return true;
  }
  if (e.ctrlKey || e.metaKey) {
    if (!TB.sel.size && TB.cur && tbRigheVis().includes(TB.cur.r)) TB.sel.add(TB.cur.r);
    if (TB.sel.has(c.r)) TB.sel.delete(c.r);
    else TB.sel.add(c.r);
    TB.anc = c.r;
    if (rn) TB.rs = true;
    if (!TB.sel.size) TB.rs = false;
    tbAttiva(c, { clic: true });
    return true;
  }
  if (rn) {
    TB.sel = new Set([c.r]);
    TB.anc = c.r;
    TB.rs = true;
    tbAttiva(c, { clic: true });
    return true;
  }
  tbSelAzzera(true);
  TB.anc = c.r;
  return false;
}
/* Alt+trascina: righe toccate dall'area; Maiusc o Ctrl all'inizio aggiungono alla selezione; Esc annulla. */
function tbArea(e0) {
  const box = $('#f-tab'),
    y0 = e0.clientY,
    base = e0.ctrlKey || e0.metaKey || e0.shiftKey ? new Set(TB.sel) : new Set(),
    prev = [new Set(TB.sel), TB.rs];
  const rq = document.createElement('div');
  rq.className = 'tbmq';
  box.appendChild(rq);
  let mosso = false;
  const app = ev => {
    const y1 = ev.clientY;
    if (!mosso && Math.abs(y1 - y0) < 4) return;
    mosso = true;
    const lo = Math.min(y0, y1),
      hi = Math.max(y0, y1),
      out = new Set(base);
    tbRighe().forEach(tr => {
      if (tr.dataset.r === 'nuova') return;
      const r = tr.getBoundingClientRect();
      if (r.bottom > lo && r.top < hi) out.add(tr.dataset.r);
    });
    TB.sel = out;
    TB.rs = true;
    const b = box.getBoundingClientRect();
    rq.style.cssText = `display:block;top:${lo - b.top + box.scrollTop}px;height:${hi - lo}px;width:${box.scrollWidth}px`;
    tbMarca();
  };
  const fine = annulla => {
    document.removeEventListener('mousemove', app, true);
    document.removeEventListener('mouseup', su, true);
    document.removeEventListener('keydown', kd, true);
    rq.remove();
    if (annulla || !mosso) {
      TB.sel = prev[0];
      TB.rs = prev[1];
      tbMarca();
      return;
    }
    const v = tbRigheVis().filter(r => TB.sel.has(r));
    if (!v.length) {
      TB.rs = false;
      tbMarca();
      return;
    }
    TB.anc = v[0];
    const k = TB.cur && TB.cur.r !== 'nuova' ? TB.cur.k : (tbPos(tbTrRiga(v[0]))[0] || {}).k;
    tbAttiva({ r: v[v.length - 1], k, s: 0 }, { clic: true });
  };
  const su = () => fine(false),
    kd = ev => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        fine(true);
      }
    };
  document.addEventListener('mousemove', app, true);
  document.addEventListener('mouseup', su, true);
  document.addEventListener('keydown', kd, true);
}
/* Tasti della selezione e delle righe (prima degli altri tasti della tabella); restituisce true se gestito. */
function tbTastiSel(e) {
  const k = e.key,
    mod = e.ctrlKey || e.metaKey;
  if (mod && !e.altKey && !e.shiftKey && k.toLowerCase() === 'a') {
    e.preventDefault();
    const v = tbRigheVis();
    if (v.length) {
      TB.sel = new Set(v);
      TB.rs = true;
      TB.anc = v[0];
      if (!TB.cur || !tbTrova(TB.cur)) tbMuovi('prima');
      tbMarca();
    }
    return true;
  }
  if (k === 'Escape' && !mod) {
    if (TB.sel.size) {
      e.preventDefault();
      e.stopPropagation();
      tbSelAzzera();
      return true;
    }
    if (TB.nuova) {
      e.preventDefault();
      e.stopPropagation();
      tbScartaNuova();
      tbFuoco();
      return true;
    }
    return false;
  }
  if (k === 'Delete' && !mod && !e.altKey) {
    e.preventDefault();
    if (TB.cur || TB.sel.size) tbCanc();
    return true;
  }
  if (k === 'Enter' && e.altKey && !mod) {
    e.preventDefault();
    tbAggiungi();
    return true;
  }
  return false;
}
/* ---- v0.61: Canc ---- */
function tbCanc() {
  if (!modTab || vistaEl === 'fig') {
    tbPerche(TB.cur ? TB.cur.k : '');
    return;
  }
  if (TB.rs && TB.sel.size) {
    tbElimina();
    return;
  }
  tbSvuota();
}
/* Elimina i fratelli delle righe selezionate, con una sola conferma e una sola voce di Annulla. */
async function tbElimina() {
  const v = tbRigheVis().filter(r => TB.sel.has(r)),
    ps = [];
  v.forEach(r => {
    const f = tbRiga(tbTrRiga(r));
    if (f)
      f.ps.forEach(p => {
        if (!ps.includes(p)) ps.push(p);
      });
  });
  if (!ps.length) return;
  const ids = new Set(ps.map(p => p.id)),
    sciolte = ps.map(partner).filter((q, i, a) => q && !ids.has(q.id) && a.indexOf(q) === i);
  const coppie =
    vistaEl !== 'per' &&
    v.some(r => {
      const f = tbRiga(tbTrRiga(r));
      return f && f.ps.length > 1;
    });
  const nomi = ps.map(p => `<span>${esc(nomeC(p))}</span>`).join(''),
    uno = ps.length === 1;
  const testo =
    (uno
      ? `Eliminare <b>${esc(nomeC(ps[0]))}</b> dall'elenco?`
      : `Eliminare dall'elenco questi ${ps.length} fratelli?<span class="tbel">${nomi}</span>`) +
    (coppie
      ? ` Nella vista «Famiglie» una riga è la famiglia intera: per ogni coppia si eliminano <b>entrambi i coniugi</b>.`
      : '') +
    (sciolte.length
      ? sciolte.length === 1 && uno
        ? ` La coppia viene sciolta: <b>${esc(nomeC(sciolte[0]))}</b> resta nell'elenco come singolo.`
        : ` Le coppie vengono sciolte: ${sciolte.map(q => `<b>${esc(nomeC(q))}</b>`).join(', ')} ${sciolte.length === 1 ? 'resta' : 'restano'} nell'elenco come ${sciolte.length === 1 ? 'singolo' : 'singoli'}.`
      : '') +
    (S.board.sab || S.board.mar ? ' I sorteggi in corso vengono azzerati.' : '') +
    ` L'eliminazione si può annullare con Annulla (Ctrl + Z).`;
  if (
    !(await conferma(uno ? 'Elimina fratello' : `Elimina ${ps.length} fratelli`, testo, 'Elimina'))
  ) {
    tbFuoco();
    return;
  }
  if (!ps.every(p => S.byId.has(p.id))) return;
  const k0 = TB.cur && TB.cur.r !== 'nuova' ? TB.cur.k : 'cognome';
  const rv = tbRigheVis(),
    i0 = Math.max(0, Math.min(...v.map(r => rv.indexOf(r))));
  sciolte.forEach(q => {
    q.coppiaId = null;
  });
  S.persone = S.persone.filter(p => !ids.has(p.id));
  riindicizza();
  S.board = { sab: null, mar: null };
  serieAzzera();
  S.lock.clear();
  if (ids.has(S.selId)) S.selId = null;
  modificato(
    uno
      ? 'Eliminato: ' + nomeC(ps[0])
      : `Eliminati ${ps.length} fratelli: ${ps.slice(0, 3).map(nomeC).join(', ')}${ps.length > 3 ? '…' : ''}`
  );
  TB.sel.clear();
  TB.rs = false;
  rendiFratelli();
  rendiDettaglio();
  const r2 = tbRigheVis();
  if (r2.length) tbAttiva({ r: r2[Math.min(i0, r2.length - 1)], k: k0, s: 0 });
  else tbFuoco();
  toast(
    uno
      ? ps[0].sesso === 'F'
        ? 'Sorella eliminata.'
        : 'Fratello eliminato.'
      : ps.length + ' fratelli eliminati.'
  );
}
/* Svuota la cella attiva (o la stessa colonna delle righe selezionate): non nome e cognome, non i valori da elenco. */
function tbSvuota() {
  const c = TB.cur,
    x = tbTrova(c);
  if (!x || c.r === 'nuova') return;
  const k = c.k,
    tipo = tbTipo(k);
  if (k === 'nome' || k === 'cognome') {
    tbAvvisa(
      'Nome e cognome non si svuotano',
      'Sono obbligatori: per cambiarli si scrive il nuovo valore (Invio o F2).'
    );
    return;
  }
  if (!tipo || tipo === 'ruoli' || k === 'livello') {
    tbAvvisa(
      `${COLM[k][1]}: la cella non si svuota`,
      tipo ? "Il valore si sceglie dall'elenco (Invio)." : 'È un valore calcolato.'
    );
    return;
  }
  const rr = TB.sel.size ? tbRigheVis().filter(r => TB.sel.has(r)) : [c.r];
  let n = 0,
    cp = 0;
  rr.forEach(r => {
    const f = tbRiga(tbTrRiga(r));
    if (!f) return;
    const s = SUBK.includes(k) ? Math.min(c.s || 0, f.ps.length - 1) : 0,
      p = f.ps[s];
    if (tipo === 'testo') {
      const vuoto = k === 'prec' ? '0' : '';
      if (tbValore(f, k, s) !== vuoto) {
        tbScrivi(f, k, s, k === 'prec' ? 0 : '');
        n++;
      }
    } else if (tipo === 'si') {
      const rp = vistaEl === 'per' && PF.includes(k) ? [f.ps[0]] : (f.fam || f).ps;
      if (rp.some(q => q[k])) {
        rp.forEach(q => {
          q[k] = false;
        });
        n++;
      }
    } else if (k === 'sesso') {
      if (partner(p)) cp++;
      else if (p.sesso) {
        p.sesso = '';
        n++;
      }
    }
  });
  if (n) {
    modificato(`Svuotata la colonna ${COLM[k][1]}: ${n} ${n === 1 ? 'cella' : 'celle'}`);
    if (k === 'indirizzo') Mappa.sporca = true;
    rendiFratelli();
    rendiDettaglio();
  }
  if (cp)
    tbAvvisa(
      'Sesso: nelle coppie non si svuota',
      'In una coppia il sesso è sempre indicato: marito uomo, moglie donna.'
    );
}
/* ---- v0.61: copia e incolla di celle (Ctrl+C, Ctrl+V), anche da e verso Excel ----
   Gli appunti di sistema passano dal testo: una riga per riga dell'elenco, colonne separate da tabulazioni.
   Con righe selezionate come righe (#) si copiano tutte le colonne visibili; altrimenti la colonna della cella attiva. */
function tbAppunti() {
  const t = tbTab();
  if (
    !t ||
    document.activeElement !== t ||
    TB.ed ||
    !TB.cur ||
    TB.cur.r === 'nuova' ||
    $('#host').firstElementChild
  )
    return false;
  try {
    if (String(getSelection()).length) return false;
  } catch (e) {}
  return true;
}
function tbTestoCella(f, k, s, td) {
  const t = tbTipo(k),
    p = f.ps[s] || f.ps[0];
  if (t === 'testo') return tbValore(f, k, s);
  if (t === 'si') return valCol(f, k) ? 'sì' : 'no';
  if (k === 'sesso') return p.sesso === 'M' ? 'Uomo' : p.sesso === 'F' ? 'Donna' : '';
  if (k === 'livello') return livNome(valCol(f, 'livello'));
  if (k === 'ruoli')
    return RUOLI.filter(r => f.ps.some(q => q.ruoli[r[0]]))
      .map(r => r[2])
      .join(', ');
  /* v0.96: le celle a icona della «Base» non hanno testo: si copia il valore */
  return (td ? (td.textContent || '').replace(/\s+/g, ' ').trim() : '') || String(valCol(f, k));
}
function tbCopiaTesto() {
  if (!TB.cur) return '';
  const v = tbRigheVis(),
    rr = TB.sel.size ? v.filter(r => TB.sel.has(r)) : [TB.cur.r],
    righe = [];
  rr.forEach(r => {
    const tr = tbTrRiga(r),
      f = tr && tbRiga(tr);
    if (!f) return;
    if (TB.rs && TB.sel.size)
      righe.push(
        $$('td[data-c]', tr)
          .map(td => {
            const k = td.dataset.c;
            return (
              SUBK.includes(k) && f.ps.length > 1
                ? f.ps.map((p, i) => tbTestoCella(f, k, i)).join(' e ')
                : tbTestoCella(f, k, 0, td)
            ).replace(/[\t\r\n]+/g, ' ');
          })
          .join('\t')
      );
    else {
      const k = TB.cur.k,
        s = SUBK.includes(k) ? Math.min(TB.cur.s || 0, f.ps.length - 1) : 0;
      righe.push(
        String(tbTestoCella(f, k, s, tr.querySelector(`td[data-c="${k}"]`))).replace(
          /[\t\r\n]+/g,
          ' '
        )
      );
    }
  });
  return righe.join('\n');
}
const tbSiDa = v => {
  const x = norm(v);
  if (['si', 's', 'x', '1', 'vero', 'true', 'yes', 'y', '✓', '✔'].includes(x)) return true;
  if (['no', 'n', '0', 'falso', 'false', ''].includes(x)) return false;
  return null;
};
const tbSessoDa = v => {
  const x = norm(v);
  if (['m', 'uomo', 'maschio', 'u', 'marito'].includes(x)) return 'M';
  if (['f', 'donna', 'femmina', 'd', 'moglie'].includes(x)) return 'F';
  if (['', '—', '-', 'non indicato'].includes(x)) return '';
  return null;
};
const tbLivDa = v => {
  const x = norm(v);
  if (/^-?\d$/.test(x) && LIV.some(l => l[0] === +x)) return +x;
  const l =
    LIV.find(l => norm(l[1]) === x) || (x.length >= 3 && LIV.find(l => norm(l[1]).startsWith(x)));
  return l ? l[0] : null;
};
/* Un valore incollato: true se scritto, false se uguale, altrimenti il motivo dello scarto. Stessa normalizzazione della scrittura a mano. */
function tbIncollaVal(f, k, s, val) {
  const t = tbTipo(k),
    fam = f.fam || f,
    p = f.ps[s] || f.ps[0];
  if (t === 'testo') {
    const n = tbNorm(k, val, true);
    if (n.scarta) return n.breve;
    if (tbValore(f, k, s) === String(n.v)) return false;
    tbScrivi(f, k, s, n.v);
    return true;
  }
  if (t === 'si') {
    const b = tbSiDa(val);
    if (b == null) return 'sì o no non riconosciuto';
    const rp = vistaEl === 'per' && PF.includes(k) ? [f.ps[0]] : fam.ps;
    if (rp.every(q => !!q[k] === b)) return false;
    rp.forEach(q => {
      q[k] = b;
    });
    return true;
  }
  if (k === 'sesso') {
    const v = tbSessoDa(val);
    if (v == null) return 'sesso non riconosciuto';
    if (p.sesso === v) return false;
    if (partner(p) && !v) return 'in una coppia il sesso è sempre indicato';
    impostaSesso(p, v);
    return true;
  }
  if (k === 'livello') {
    const n = tbLivDa(val);
    if (n == null) return 'frequenza non riconosciuta';
    const rp = vistaEl === 'per' ? [p] : fam.ps;
    if (rp.every(q => q.livello === n)) return false;
    setLiv(rp, n);
    rp.forEach(q => filt.keep.add(q.id));
    return true;
  }
  if (t === 'ruoli') return "i ruoli si scelgono dall'elenco";
  return 'valore calcolato';
}
/* Incolla: un valore su tutte le righe selezionate (o sulla cella attiva); una colonna di valori sulle righe selezionate
   o dalla cella attiva in giù; più colonne a partire dalla cella attiva. Una sola voce di Annulla e un riepilogo degli scarti. */
function tbIncolla(txt) {
  if (!TB.cur) return;
  if (!modTab || vistaEl === 'fig') {
    tbPerche(TB.cur.k);
    return;
  }
  const righe = String(txt == null ? '' : txt)
    .replace(/\r/g, '')
    .split('\n');
  if (righe.length > 1 && righe[righe.length - 1] === '') righe.pop();
  const M = righe.map(l => l.split('\t')),
    v = tbRigheVis(),
    c = TB.cur;
  let tg = TB.sel.size ? v.filter(r => TB.sel.has(r)) : [c.r],
    vals,
    oltre = 0;
  if (M.length === 1) vals = tg.map(() => M[0]);
  else if (tg.length === 1) {
    const i = v.indexOf(tg[0]);
    tg = v.slice(i, i + M.length);
    vals = M.slice(0, tg.length);
    oltre = M.length - tg.length;
  } else if (tg.length === M.length) vals = M;
  else {
    tbAvvisa(
      `Le righe copiate (${M.length}) non corrispondono alle righe selezionate (${tg.length})`,
      'Selezionare una sola cella di partenza oppure lo stesso numero di righe.'
    );
    return;
  }
  const scarti = [];
  let n = 0;
  tg.forEach((r, ri) => {
    const tr = tbTrRiga(r),
      f = tr && tbRiga(tr);
    if (!f) return;
    const pos = tbPos(tr),
      nm = vistaEl === 'per' ? nomeC(f.ps[0]) : unitLabelF(f.fam || f);
    let i0 = pos.findIndex(p => p.k === c.k && p.s === Math.min(c.s || 0, f.ps.length - 1));
    if (i0 < 0) i0 = pos.findIndex(p => p.k === c.k);
    vals[ri].forEach((val, j) => {
      const q = pos[i0 + j];
      if (!q) {
        scarti.push([nm, "oltre l'ultima colonna"]);
        return;
      }
      const e = tbIncollaVal(f, q.k, q.s, val);
      if (e === true) n++;
      else if (e) scarti.push([`${nm} · ${COLM[q.k] ? COLM[q.k][1] : q.k}`, e]);
    });
  });
  if (oltre) scarti.push(["Fine dell'elenco", `${oltre} ${oltre === 1 ? 'riga' : 'righe'} in più`]);
  if (n) {
    const col = M[0].length > 1 ? 'più colonne' : COLM[c.k][1].toLowerCase();
    modificato(`Incolla in ${col}: ${n} ${n === 1 ? 'cella' : 'celle'}`);
    sincronizzaCoppie();
    ordina();
    rendiFratelli();
    rendiDettaglio();
  }
  if (scarti.length) {
    const d =
      scarti
        .slice(0, 4)
        .map(([a, b]) => a + ': ' + b)
        .join('; ') + (scarti.length > 4 ? `; altre ${scarti.length - 4}` : '');
    tbAvvisa(
      `${n} ${n === 1 ? 'cella incollata' : 'celle incollate'}, ${scarti.length} ${scarti.length === 1 ? 'scartata' : 'scartate'}`,
      d
    );
    registra(
      'dati',
      "Incolla nell'elenco, celle scartate: " + scarti.map(([a, b]) => a + ': ' + b).join('; ')
    );
  } else
    toast(
      n ? `${n} ${n === 1 ? 'cella incollata' : 'celle incollate'}.` : 'Nessuna cella cambiata.'
    );
  tbFuoco();
}
document.addEventListener('copy', e => {
  if (!tbAppunti()) return;
  const t = tbCopiaTesto();
  if (!t) return;
  try {
    e.clipboardData.setData('text/plain', t);
    e.preventDefault();
  } catch (x) {
    return;
  }
  const n = t.split('\n').length;
  toast(
    n === 1 && !(TB.rs && TB.sel.size)
      ? 'Cella copiata.'
      : n +
          (TB.rs && TB.sel.size
            ? n === 1
              ? ' riga copiata.'
              : ' righe copiate.'
            : ' celle copiate.')
  );
});
document.addEventListener('paste', e => {
  if (!tbAppunti()) return;
  let t = '';
  try {
    t = e.clipboardData.getData('text/plain');
  } catch (x) {
    return;
  }
  e.preventDefault();
  tbIncolla(t);
});
/* ---- v0.61: riga «Aggiungi» in fondo. Clic (o Alt+Invio) crea una riga vuota e apre il Cognome; il fratello nasce
   quando cognome e nome sono scritti (con il controllo dei doppioni di «Nuovo fratello»); se si esce lasciandoli vuoti
   la riga si scarta. Il fratello appena creata resta visibile finché non cambiano i filtri (TB.nuovi). */
function tbRigheNuove(cols) {
  if (!modTab || vistaEl === 'fig' || modoCard() || modoComp()) return '';
  let h = '';
  if (TB.nuova)
    h += `<tr data-r="nuova" data-id="" class="nuova" role="row"><td class="rn" role="rowheader" data-tip="Riga nuova: si crea scrivendo cognome e nome">*</td>${cols.map((k, i) => `<td class="${i === 0 ? 'stk' : ''}${k === 'cognome' || k === 'nome' ? '' : ' tbnv'}" data-c="${k}" role="gridcell" id="gcn-${i}" data-tip="${k === 'cognome' || k === 'nome' ? COLM[k][1] + ' della nuovo fratello (Invio, Tab)' : 'Si compila dopo aver scritto cognome e nome'}">${k === 'cognome' || k === 'nome' ? `<span class="rd">${esc(TB.nuova[k])}</span>` : ''}</td>`).join('')}</tr>`;
  return (
    h +
    `<tr class="tbadd"><td colspan="${cols.length + 1}"><button type="button" class="tbadd-b" data-tip="Aggiunge una riga vuota in fondo e apre il Cognome (Alt+Invio)">${ic('plus', 's')}Aggiungi</button></td></tr>`
  );
}
function tbAggiungi() {
  if (!modTab || vistaEl === 'fig') {
    tbPerche('');
    return;
  }
  if (!colVis().includes('cognome') || !colVis().includes('nome')) {
    $('#f-nuovo').click();
    return;
  }
  if (TB.ed) tbChiudiEd('resta', true, true);
  TB.sel.clear();
  TB.rs = false;
  TB.nuova = { cognome: '', nome: '' };
  rendiFratelli();
  TB.cur = null;
  tbAttiva({ r: 'nuova', k: 'cognome', s: 0 });
  tbApriEd();
}
function tbScartaNuova() {
  if (!TB.nuova) return;
  TB.nuova = null;
  if (TB.cur && TB.cur.r === 'nuova') TB.cur = null;
  rendiFratelli();
}
async function tbCreaNuova(modo, noF) {
  const n = TB.nuova;
  if (!n) return;
  const ex = S.persone.find(
    q => norm(q.nome) === norm(n.nome) && norm(q.cognome) === norm(n.cognome)
  );
  if (ex) {
    rendiFratelli();
    if (
      !(await conferma(
        'Nuovo fratello',
        `Esiste già un fratello con questo nome e cognome: <b>${esc(nomeC(ex))}</b>. Aggiungerla comunque?`,
        'Aggiungi comunque'
      ))
    ) {
      if (TB.nuova) {
        rendiFratelli();
        tbAttiva({ r: 'nuova', k: 'nome', s: 0 });
        tbApriEd();
      }
      return;
    }
  }
  if (TB.nuova !== n) return;
  const p = normP({
    id: nuovoId(),
    nome: n.nome,
    cognome: n.cognome,
    sesso: '',
    casa: true,
    auto: true
  });
  S.persone.push(p);
  riindicizza();
  ordina();
  TB.nuova = null;
  TB.nuovi.add(p.id);
  modificato('Nuovo fratello: ' + nomeC(p));
  S.selId = p.id;
  rendiFratelli();
  rendiDettaglio();
  const r = vistaEl === 'per' ? 'p' + p.id : hk(p);
  tbAttiva({ r, k: 'nome', s: 0 }, { fuoco: !noF });
  if (modo === 'succ') {
    const nx = tbVicina(1);
    if (nx) {
      tbAttiva(nx);
      if (tbTipo(nx.k) === 'testo') tbApriEd();
    }
  }
}
/* ---- Eventi ---- */
(() => {
  const box = $('#f-tab');
  /* Clic: alla pressione la cella diventa attiva; v0.99.4: al rilascio si apre subito la modifica di una cella modificabile
     (campo di testo, elenco, ruoli; Sì/No si inverte). Il secondo clic di un doppio clic non fa nulla. Modifica al rilascio, così l'evento click raggiunge gli altri gestori. Un click senza pressione (lettori di schermo,
     codice) rende attiva la cella o la riga. */
  const cellaDi = e => {
    const t = tbTab();
    if (!t) return null;
    const tr = e.target.closest('tbody tr[data-r]');
    if (!tr || !t.contains(tr)) return null;
    const td = e.target.closest('td[data-c]') || tr.querySelector('td[data-c]');
    if (!td) return null;
    const sc = e.target.closest('.sc');
    const c = { r: tr.dataset.r, k: td.dataset.c, s: sc ? +sc.dataset.s : 0 };
    if (!sc && $$('.sc', td).length > 1 && TB.cur && TB.cur.r === c.r && TB.cur.k === c.k)
      c.s = TB.cur.s;
    return c;
  };
  const premi = (e, c) => {
    const x0 = tbTrova(TB.cur),
      gia = !!x0 && TB.cur.r === c.r && TB.cur.k === c.k && x0.s === c.s && !TB.ed;
    if (TB.ed) tbChiudiEd('resta', true, true);
    if (tbMouseSel(e, c)) return null;
    tbAttiva(c, { apri: vistaEl === 'fig' || !modTab, clic: true });
    /* v0.96: nella «Base» la scheda resta chiusa al clic (si apre col pulsante o con Invio) */
    if (!modTab && innerWidth > 1000 && !modoBase() && $('#split-fr').classList.contains('coll'))
      comprimi();
    return gia;
  };
  box.addEventListener('mousedown', e => {
    TB.lento = null;
    if (e.button !== 0) return;
    /* v0.99.4: «Aggiungi» con una cella in modifica: niente blur, che ridisegnerebbe la tabella e perderebbe il click. */
    if (e.target.closest('.tbadd-b')) {
      e.preventDefault();
      return;
    }
    const c = cellaDi(e);
    if (!c || (TB.ed && TB.ed.el.contains(e.target))) return;
    e.preventDefault();
    TB.md = Date.now();
    TB.mdT = e.target;
    /* v0.99.4: modifica al primo clic, se non è una selezione (Ctrl, Maiusc, Alt, numero di riga) */
    if (e.detail < 2 && premi(e, c) !== null && modTab && tbModCella(c)) TB.lento = c;
    else if (e.detail >= 2) TB.md = 0;
  });
  /* v0.99.4: se la conferma della modifica precedente ha ridisegnato la tabella dopo la pressione, il browser non manda
     il click: la modifica si apre al rilascio, sulla stessa cella. */
  box.addEventListener('mouseup', e => {
    const l = TB.lento;
    if (!l || e.button !== 0 || !TB.mdT || TB.mdT.isConnected) return;
    const c = cellaDi(e);
    if (!c || c.r !== l.r || c.k !== l.k || c.s !== l.s) return;
    TB.lento = null;
    tbApriEd();
  });
  box.addEventListener('click', e => {
    if (e.target.closest('.tbadd-b')) {
      tbAggiungi();
      return;
    }
    {
      const fg = e.target.closest('tr.fgl');
      if (fg) {
        const id = +fg.dataset.id;
        if (S.byId.has(id)) seleziona(id, false);
        return;
      }
    }
    const c = cellaDi(e),
      l = TB.lento;
    TB.lento = null;
    if (!c || (TB.ed && TB.ed.el.contains(e.target))) return;
    if (e.detail >= 2) return;
    if (Date.now() - (TB.md || 0) > 800) {
      premi(e, c);
      return;
    }
    if (l && l.r === c.r && l.k === c.k && l.s === c.s) tbApriEd();
  });
  box.addEventListener('keydown', e => {
    const t = tbTab();
    if (!t || e.target !== t || e.isComposing) return;
    const k = e.key,
      mod = e.ctrlKey || e.metaKey;
    if (tbTastiSel(e)) return;
    const fr = { ArrowUp: 'su', ArrowDown: 'giu', ArrowLeft: 'sx', ArrowRight: 'dx' }[k];
    if (fr && !mod && !e.altKey) {
      e.preventDefault();
      tbMuovi(fr, { est: e.shiftKey });
      return;
    }
    if ((k === 'Home' || k === 'End') && !e.altKey) {
      e.preventDefault();
      tbMuovi(mod ? (k === 'Home' ? 'prima' : 'ultima') : k === 'Home' ? 'inizio' : 'fine');
      return;
    }
    if ((k === 'PageUp' || k === 'PageDown') && !mod && !e.altKey) {
      e.preventDefault();
      tbMuovi(k === 'PageUp' ? 'su' : 'giu', { n: 10 });
      return;
    }
    if (!TB.cur || !tbTrova(TB.cur)) return;
    const tipo = tbTipo(TB.cur.k),
      mf = tbModCella(TB.cur);
    if (k === 'F2') {
      e.preventDefault();
      e.stopPropagation();
      if (mf) tbApriEd();
      else tbPerche(TB.cur.k);
      return;
    }
    if (k === 'Enter' && !mod && !e.altKey) {
      e.preventDefault();
      if ((!modTab || vistaEl === 'fig') && TB.cur.r !== 'nuova') {
        const x = tbTrova(TB.cur);
        seleziona(+x.tr.dataset.id, true);
        if (innerWidth > 1000 && $('#split-fr').classList.contains('coll')) comprimi(false);
        return;
      }
      if (mf) tbApriEd();
      else tbPerche(TB.cur.k);
      return;
    }
    if (k === 'Tab' && !mod && !e.altKey) {
      const nx = modTab && vistaEl !== 'fig' ? tbVicina(e.shiftKey ? -1 : 1) : null;
      if (nx) {
        e.preventDefault();
        tbAttiva(nx);
      }
      return;
    }
    if (mod || e.altKey) return;
    if (k === ' ') {
      e.preventDefault();
      if (mf && tipo !== 'testo') tbApriEd();
      return;
    }
    if (k.length === 1 && mf) {
      if (tipo === 'si') {
        const c = k.toLowerCase();
        if (c === 's' || c === 'n') {
          e.preventDefault();
          tbApriEd({ v: c === 's' });
        }
        return;
      }
      if (tipo === 'testo' || tipo === 'lista') {
        e.preventDefault();
        tbApriEd({ car: k });
      }
    }
  });
  /* una cella attiva perde il bordo pieno quando la tabella non ha il fuoco (CSS); il fuoco da tastiera ne attiva una */
  box.addEventListener('focusin', e => {
    const t = tbTab();
    if (t && e.target === t && !TB.cur && !TB.ed) {
      const x = S.byId.has(S.selId) && t.querySelector(`tbody tr[data-id="${S.selId}"]`);
      if (x) {
        const p = tbPos(x)[0];
        if (p) {
          TB.cur = { r: x.dataset.r, k: p.k, s: p.s };
          tbMarca();
        }
      }
    }
  });
})();
/* Guida dei tasti dell'elenco (menu «Altri comandi»). */
const TB_TASTI = [
  [
    'Spostarsi',
    [
      [
        'Clic',
        'rende attiva la cella e seleziona la riga; la scheda segue la riga. In «Modifica» apre subito la modifica della cella'
      ],
      ['Frecce', 'spostano la cella attiva; ← e → non cambiano la scheda'],
      ['Home, Fine', 'prima e ultima cella della riga'],
      ['Ctrl+Home, Ctrl+Fine', 'prima e ultima riga'],
      ['Pag↑, Pag↓', 'dieci righe sopra o sotto'],
      [
        'Tab, Maiusc+Tab',
        'cella modificabile successiva o precedente; a fine riga passa alla riga sotto'
      ]
    ]
  ],
  [
    'Modificare (modalità «Modifica», viste «Famiglie» e «Fratelli»)',
    [
      ['Clic, Invio, F2', 'aprono la modifica della cella (Sì/No: il clic inverte il valore)'],
      ['Un carattere', 'apre la modifica e sostituisce il contenuto'],
      ['Invio', 'conferma e passa alla riga sotto'],
      ['Maiusc+Invio', 'conferma e resta sulla cella'],
      ['Tab, Maiusc+Tab', 'confermano e passano alla cella successiva o precedente'],
      ['Esc', 'annulla la modifica e ripristina il valore'],
      ['Spazio, Invio', 'cambiano le celle sì/no (Casa, Auto, …)'],
      ['S, N', 'impostano sì o no'],
      [
        'Invio, Spazio',
        "aprono l'elenco di Sesso e Frequenza e i Ruoli; frecce e Invio per scegliere"
      ],
      ['Ctrl+Z, Ctrl+Y', 'annullano e ripetono; ogni conferma è una voce']
    ]
  ],
  [
    'Altro',
    [
      ['F2 fuori dalla tabella', 'apre la pagina Elenco'],
      ['Vista «Figli» e modalità «Dettaglio»', 'solo cella attiva e frecce; Invio apre la scheda']
    ]
  ]
];
function tbAggiungiTasti(g, l) {
  const x = TB_TASTI.find(v => v[0] === g);
  if (x) x[1].push(...l);
  else TB_TASTI.splice(TB_TASTI.length - 1, 0, [g, l]);
}
function apriTastiElenco() {
  modale(
    `<h2>Tasti dell'elenco</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.2rem 0 .6rem">La tabella risponde ai tasti quando ha il fuoco: un clic su una cella. Su telefono l'elenco a schede resta com'è.</div>
  <div class="tbk">${TB_TASTI.map(([g, l]) => `<h3>${esc(g)}</h3><dl>${l.map(([k, d]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join('')}</div>
  <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn pri" id="tbk-ok" type="button">Chiudi</button></div>`,
    h => {
      $('#tbk-ok', h).addEventListener('click', chiudiHost);
    }
  );
}
$('#f-tasti').addEventListener('click', apriTastiElenco);
tbAggiungiTasti('Selezionare e aggiungere righe', [
  ['Clic sul numero (#)', 'seleziona la riga'],
  ['Ctrl+clic', 'aggiunge o toglie una riga'],
  ['Maiusc+clic, Maiusc+frecce', 'selezionano un intervallo'],
  ['Alt+trascina', "seleziona le righe dell'area"],
  ['Ctrl+A', 'seleziona tutte le righe visibili'],
  ['Esc', 'deseleziona'],
  [
    'Canc',
    'con righe selezionate dal numero (#) elimina i fratelli, dopo conferma; altrimenti svuota la cella (non nome e cognome)'
  ],
  [
    'Ctrl+C, Ctrl+V',
    'copiano e incollano celle, anche da e verso Excel: un valore su tutte le righe selezionate, una colonna sulle righe selezionate o dalla cella attiva in giù'
  ],
  [
    'Alt+Invio, riga «Aggiungi»',
    'nuova riga in fondo: si scrivono cognome e nome; lasciandoli vuoti la riga si scarta'
  ]
]);
Object.assign(window.__tesseract, {
  TB,
  tbAttiva,
  tbMuovi,
  tbApriEd,
  tbChiudiEd,
  tbNorm,
  tbVicina,
  tbTrova,
  apriTastiElenco,
  TB_TASTI,
  renderSicuro,
  tbCopiaTesto,
  tbIncolla,
  tbAggiungi,
  tbCanc
});
