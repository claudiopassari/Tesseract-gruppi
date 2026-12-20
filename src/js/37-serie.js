/* ---- v0.67: serie, il terzo tipo di sorteggio ----
   S.serie = {b:[passo], i:indice del passo aperto, blocco:indice dell'ultimo passo bloccato a fine ciclo (-1 nessuno)}.
   passo = {tipo:'sab'|'mar', data:'AAAA-MM-GG', board, hist, lock:[chiavi], conf:bool}. I passi sono sempre in ordine di data.
   Ogni passo si sorteggia e si modifica con la lavagna normale (S.board[tipo] è il passo aperto); i parametri sono quelli delle schede
   «Gruppo unico» e «Distribuzione». La marcatura provvisoria (invisibile) si ricalcola su tutta la serie a ogni modifica: le marcature
   vere si scrivono solo alla pubblicazione (v0.66). La serie resta in memoria: non è nel file dati.
   Solo dichiarazioni di funzione e var: le funzioni servono anche a moduli caricati prima. */
var SER_MAX = 20,
  SER_MIN = 0; /* v0.84.4: la serie parte vuota; i sorteggi si aggiungono toccando i giorni del calendario */
function SER_TIPI() {
  return { sab: 'Gruppo unico · ' + incNome('sab'), mar: 'Distribuzione · ' + incNome('mar') };
}
function serProssima(tipo, dopo) {
  const d = dopo ? new Date(dopo + 'T12:00:00') : new Date();
  d.setHours(12, 0, 0, 0);
  const w = incDow(tipo);
  d.setDate(d.getDate() + ((w - d.getDay() + 7) % 7 || 7));
  return ymd(d);
}
function serPasso(tipo, data) {
  return {
    tipo,
    data,
    luogo: serLuogo0(tipo),
    mod: '' /* v0.91: modello dell'evento; '' = quello scelto per il tipo nella pubblicazione */,
    board: null,
    hist: { u: [], r: [] },
    lock: [],
    conf: false
  };
}
/* v0.88: luogo di ogni sorteggio, facoltativo. Predefinito: «Nelle case» per la distribuzione, nessuno per
   il gruppo unico. Cambiando il tipo cambia solo se era quello predefinito del tipo precedente. */
function serLuogo0(tipo) {
  if (tipo !== 'mar') return '';
  const c = (S.luoghi || []).find(l => l.casa);
  return c ? luogoTesto(c) : '';
}
function serLuogoTipo(p, t) {
  if ((p.luogo || '') === serLuogo0(p.tipo)) p.luogo = serLuogo0(t);
  p.tipo = t;
}
/* Opzioni del menu del luogo: «Nessun luogo», i luoghi dell'elenco, il luogo scritto a mano, «Altro luogo…». */
function serLuogoOpz(v) {
  v = v || '';
  const fuori =
    v && !luogoInElenco(v) ? `<option value="${esc(v)}" selected>${esc(v)}</option>` : '';
  return `<option value=""${v ? '' : ' selected'}>Nessun luogo</option>${luoghiOpz(v)}${fuori}<option value="__alt">Altro luogo…</option>`;
}
function serLuogoAltro(prima) {
  return new Promise(r => {
    modale(
      `<h2>Altro luogo</h2><div class="fld"><label for="sl-t">Nome e indirizzo</label><input type="text" id="sl-t" maxlength="200" value="${esc(prima && !luogoInElenco(prima) ? prima : '')}"></div><div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" id="sl-n" type="button">Annulla</button><button class="btn pri" id="sl-y" type="button">Usa questo luogo</button></div>`,
      h => {
        const i = $('#sl-t', h);
        i.focus();
        $('#sl-n', h).addEventListener('click', () => {
          chiudiHost();
          r(null);
        });
        const ok = () => {
          chiudiHost();
          r(i.value.trim().replace(/\s+/g, ' '));
        };
        $('#sl-y', h).addEventListener('click', ok);
        i.addEventListener('keydown', e => {
          if (e.key === 'Enter') ok();
        });
      }
    );
  });
}
async function serieLuogo(i, v) {
  const p = S.serie.b[i];
  if (!p) return;
  if (v === '__alt') {
    const t = await serLuogoAltro(p.luogo);
    if (t != null) p.luogo = t;
  } else p.luogo = v;
  serieRendi();
}
/* Righe predefinite: tipi alternati (prima la distribuzione), date dal giorno impostato per ciascun tipo, poi in ordine di data. */
/* v0.67.4: le righe nuove non hanno data; l'ordine è quello delle righe (trascinamento, «Ordina per data»). */
function serieNuova(n) {
  const b = [];
  for (let k = 0; k < n; k++) b.push(serPasso(k % 2 ? 'sab' : 'mar', null));
  const se = { b, i: 0, blocco: -1, fase: 'prog', sp: null, t: null };
  se.firma = serFirma(se);
  return se;
}
function serAttiva() {
  return S.srt === 'ser';
}
function serCorr() {
  return S.serie.b[S.serie.i] || null;
}
/* Il passo aperto vive in S.board/S.hist/S.lock: prima di ogni operazione sulla serie lo si riporta nel passo. */
function serSalva() {
  if (!serAttiva() || !S.serie) return;
  const p = serCorr();
  if (!p) return;
  p.board = S.board[p.tipo];
  p.hist = S.hist[p.tipo];
  p.lock = [...S.lock];
}
function serCarica(i) {
  const se = S.serie;
  if (!se.b.length) {
    se.i = 0;
    S.board = { sab: null, mar: null };
    S.hist = { sab: { u: [], r: [] }, mar: { u: [], r: [] } };
    S.lock.clear();
    S.sel = null;
    MULTI.clear();
    aggModoVis();
    return;
  }
  se.i = Math.max(0, Math.min(i, se.b.length - 1));
  const p = se.b[se.i];
  S.mode = p.tipo;
  S.board = { sab: null, mar: null };
  S.hist = { sab: { u: [], r: [] }, mar: { u: [], r: [] } };
  S.board[p.tipo] = p.board;
  S.hist[p.tipo] = p.hist;
  S.lock.clear();
  (p.lock || []).forEach(k => S.lock.add(k));
  S.sel = null;
  MULTI.clear();
  aggModoVis();
}
function boardValido(b) {
  return !b || b.cont.every(c => c.unita.every(u => u.every(id => S.byId.has(id))));
}
function serieEntra() {
  if (serAttiva()) return;
  S.sing = { board: S.board, hist: S.hist, lock: [...S.lock], mode: S.mode };
  S.srt = 'ser';
  if (!S.serie || !Array.isArray(S.serie.b)) S.serie = serieNuova(SER_MIN);
  if (S.serie.blocco == null) S.serie.blocco = -1;
  if (!S.serie.fase) S.serie.fase = 'prog';
  S.serie.b.forEach(p => {
    if (!boardValido(p.board)) {
      p.board = null;
      p.conf = false;
      p.hist = { u: [], r: [] };
    }
  });
  serCarica(S.serie.i || 0);
  if (S.serie.ripresa) {
    S.serie.ripresa = false;
    toast(
      `Ripresa la serie in corso${S.serie.t ? ', ultima modifica il ' + serOra(S.serie.t) : ''}.`
    );
  }
}
/* Azzeramento dei sorteggi (elenco cambiato, nuovo file): si esce dalla serie senza ripristinare i sorteggi singoli.
   v0.67.3: la serie resta (è nel file dati); si scartano solo i sorteggi con fratelli non più nell'elenco. */
function serieAzzera() {
  if (serAttiva()) {
    S.srt = 'sab';
    S.mode = 'sab';
    S.sing = null;
    try {
      aggModoVis();
    } catch (e) {}
  }
  serieVerifica(true);
}
function serieEsci(m) {
  if (!serAttiva()) return;
  serSalva();
  S.srt = m || 'sab';
  const g = S.sing || {
    board: { sab: null, mar: null },
    hist: { sab: { u: [], r: [] }, mar: { u: [], r: [] } },
    lock: []
  };
  S.board = g.board;
  S.hist = g.hist;
  ['sab', 'mar'].forEach(t => {
    if (!boardValido(S.board[t])) {
      S.board[t] = null;
      S.hist[t] = { u: [], r: [] };
    }
  });
  S.lock.clear();
  g.lock.forEach(k => S.lock.add(k));
  S.sing = null;
  S.sel = null;
  MULTI.clear();
}
/* ---- Analisi: marcatura provvisoria in ordine di data, fine del ciclo e conflitti (chi preparerebbe due volte nello stesso ciclo) ----
   Parte dal ciclo reale (quello che la pubblicazione aggiornerà). Per ogni passo di gruppo unico: r = marcaGruppo, conflitti con il
   passo precedente della serie in cui il fratello è stato marcato (o «pubblicazione precedente»), e il passo successivo che lo ripete. */
function serieAnalisi() {
  const se = S.serie,
    out = se.b.map(() => null);
  let s = cicloSet(),
    dove = new Map();
  se.b.forEach((p, i) => {
    if (p.tipo !== 'sab' || !p.board) return;
    const ids = [...new Set(p.board.cont[0].unita.flat())].filter(id => S.byId.has(id)),
      r = marcaGruppo(s, ids);
    const conf = r.gia.map(id => ({ id, prec: dove.has(id) ? dove.get(id) : null }));
    conf.forEach(c => {
      if (c.prec != null && out[c.prec]) out[c.prec].ripete.push({ id: c.id, succ: i });
    });
    out[i] = { r, conf, ripete: [] };
    if (r.chiude) {
      dove = new Map();
      r.nuovi.forEach(id => dove.set(id, i));
    } else
      ids.forEach(id => {
        if (!dove.has(id) || conf.some(c => c.id === id)) dove.set(id, i);
      });
    s = r.set;
  });
  return out;
}
/* Stato del ciclo da usare per sorteggiare il passo i: in modalità «Ciclo» il ciclo reale più i passi precedenti della serie;
   in «Libero» solo i passi precedenti (evita di ripetere chi è già uscito nella serie). */
function serStatoPrima(i, ciclo) {
  let s = ciclo ? cicloSet() : new Set();
  S.serie.b.slice(0, i).forEach(p => {
    if (p.tipo === 'sab' && p.board)
      s = marcaGruppo(
        s,
        p.board.cont[0].unita.flat().filter(id => S.byId.has(id))
      ).set;
  });
  return new Map(S.persone.map(p => [p.id, s.has(p.id) ? 1 : 0]));
}
function serEtic(i) {
  const p = S.serie.b[i];
  return `sorteggio ${i + 1} (${p.data ? dCorta(p.data) : 'senza data'})`;
}
/* Segni sui fratelli del passo aperto (o del gruppo unico singolo): conflitti, ripetizioni, chi chiude e chi apre il ciclo. */
function segniSab(b) {
  const M = new Map(),
    note = [];
  if (!b) return { M, note };
  const keyDi = id => {
    const u = b.cont[0].unita.find(x => x.includes(id));
    return u ? uk(u) : null;
  };
  const add = (id, cls, t) => {
    const k = keyDi(id);
    if (k == null) return;
    const x = M.get(k) || { cls: [], t: [] };
    if (!x.cls.includes(cls)) x.cls.push(cls);
    if (!x.t.includes(t)) x.t.push(t);
    M.set(k, x);
  };
  let a = null;
  if (serAttiva()) {
    const an = serieAnalisi();
    a = an[S.serie.i];
    if (!a) return { M, note };
    a.conf.forEach(c =>
      add(
        c.id,
        'cfl',
        c.prec != null ? `già marcato nel ${serEtic(c.prec)}` : 'già marcato nel ciclo in corso'
      )
    );
    a.ripete.forEach(c => add(c.id, 'cfa', `di nuovo nel ${serEtic(c.succ)}`));
  } else {
    if (!parSab().ciclo) return { M, note };
    const ids = [...new Set(b.cont[0].unita.flat())].filter(id => S.byId.has(id));
    a = { r: marcaGruppo(cicloSet(), ids) };
    a.r.gia.forEach(id => add(id, 'cfl', 'già marcato nel ciclo in corso'));
  }
  const r = a.r;
  if (r.chiude) {
    r.fin.forEach(id => add(id, 'cfin', 'chiude il ciclo'));
    r.nuovi.forEach(id => add(id, 'cnuo', 'apre il nuovo ciclo'));
    note.push(
      `<span class="cnota">Con questo gruppo il ciclo si conclude e ne inizia uno nuovo: ${r.fin.length ? `chiudono il ciclo ${esc(nomiIds(r.fin).join(', '))}` : 'nessuno da preparare'}${r.nuovi.length ? `; aprono il nuovo ciclo ${esc(nomiIds(r.nuovi).join(', '))}` : ''}.</span>`
    );
  }
  const nc = a.conf ? a.conf.length : r.gia.length;
  if (nc)
    note.push(
      `<span class="w">${nc === 1 ? '1 fratello preparerebbe' : nc + ' fratelli preparerebbero'} due volte nello stesso ciclo (in rosso)</span>`
    );
  return { M, note };
}
/* ---- Sorteggio del passo aperto ---- */
async function chiediFineCiclo(n, dim) {
  return chiediScelta(
    'Ciclo di preparazione quasi concluso',
    `Restano <b>${n}</b> fratelli che non hanno ancora preparato nel ciclo, meno dei <b>${dim}</b> richiesti.<br><br><b>Sì</b>: li includo tutti; con questo gruppo il ciclo si conclude e ne inizia uno nuovo. Il gruppo è completato con fratelli che hanno già preparato, che contano per il nuovo ciclo.<br><b>No</b>: estraggo solo fra i rimanenti, con un gruppo più piccolo.`,
    [
      ['si', 'Sì', 'pri'],
      ['no', 'No'],
      ['annulla', 'Annulla']
    ]
  );
}
function serAbb(i, base) {
  const m = new Map(base || []);
  S.serie.b.slice(0, i).forEach(p => {
    if (!p.board) return;
    p.board.cont.slice(0, p.tipo === 'sab' ? 1 : -1).forEach(c => cpAggiungi(m, c.unita.flat()));
  });
  return m;
}
async function serieSorteggia() {
  serSalva();
  const se = S.serie,
    i = se.i,
    p = se.b[i];
  if (!p) return;
  if (i <= se.blocco) {
    toast('Sorteggio bloccato a fine ciclo: usa «Sblocca e modifica».');
    return;
  }
  try {
    if (p.tipo === 'sab') {
      const o = parSab(),
        abb = o.abb ? serAbb(i, abbConteggi(o.fonte || 'tutti')) : null;
      const gen = w =>
        conIntegrita(() =>
          genSab(o, serStatoPrima(i, o.ciclo), {
            prev: p.board,
            locks: S.lock,
            wrap: w,
            serie: true,
            abb
          })
        );
      let bd = gen();
      if (bd.chiedi) {
        const r = await chiediFineCiclo(bd.chiedi, o.dim);
        if (r === 'annulla') return;
        bd = gen(r);
      }
      p.board = bd;
    } else {
      const o = parMar(),
        abb = serAbb(i, o.abb ? abbConteggi(o.fonte || 'tutti') : null),
        serS = serAbb(i, null),
        usati = new Set();
      se.b.slice(0, i).forEach(q => {
        if (q.tipo === 'mar' && q.board)
          q.board.cont.slice(0, -1).forEach(c => {
            if (c.resp != null) usati.add(c.resp);
          });
      });
      const nRip = ids => {
        const ks = [...new Set(ids.map(hkId).filter(Boolean))];
        let c = 0;
        for (let x = 0; x < ks.length; x++)
          for (let y = x + 1; y < ks.length; y++)
            if (serS.get(ks[x] < ks[y] ? ks[x] + '|' + ks[y] : ks[y] + '|' + ks[x])) c++;
        return c;
      };
      const val = bd => {
        let rp = 0,
          rr = 0;
        bd.cont.slice(0, -1).forEach(c => {
          rp += nRip(c.unita.flat());
          if (c.resp != null && usati.has(c.resp)) rr++;
        });
        return { rp, rr, pt: rp + rr * 6 };
      };
      let bd = null,
        v = null;
      const tent = serS.size ? 15 : 1;
      for (let t = 0; t < tent; t++) {
        const x = conIntegrita(() =>
            genMar(o, { prev: p.board, locks: S.lock, abb, serie: true, refUsati: usati })
          ),
          y = val(x);
        if (!v || y.pt < v.pt) {
          bd = x;
          v = y;
        }
        if (v.pt === 0) break;
      }
      if (v.rp)
        bd.msg.push(
          `${v.rp} abbinamenti di famiglie già presenti in un sorteggio precedente della serie.`
        );
      if (v.rr)
        bd.msg.push(
          `${v.rr} referenti già scelti in un sorteggio precedente della serie: idonei non sufficienti.`
        );
      p.board = bd;
    }
  } catch (e) {
    errore(e);
    return;
  }
  p.hist = { u: [], r: [] };
  p.conf = false;
  serCarica(i);
  registra(
    'sorteggio',
    `Serie, ${serEtic(i)}: ${p.tipo === 'sab' ? 'gruppo unico di ' + p.board.cont[0].unita.flat().length + ' fratelli' : 'distribuzione in ' + (p.board.cont.length - 1) + ' gruppi'}`
  );
  if (innerWidth <= 760) $$('.par').forEach(x => x.classList.add('coll'));
  serieRendi();
  toast(`Sorteggio ${i + 1} di ${se.b.length} estratto.`);
}
/* ---- Navigazione, conferma, blocco ---- */
function serPrimoVuoto() {
  const k = S.serie.b.findIndex(p => !p.board);
  return k < 0 ? S.serie.b.length - 1 : k;
}
function serieVai(i) {
  serSalva();
  if (i > serPrimoVuoto()) {
    toast('Si procede in ordine: prima i sorteggi precedenti.');
    return;
  }
  serCarica(i);
  serieRendi();
}
async function serieConferma() {
  serSalva();
  const se = S.serie,
    i = se.i,
    p = se.b[i];
  if (!p || !p.board) {
    toast('Prima sorteggia questo passo.');
    return;
  }
  p.conf = true;
  if (p.tipo === 'sab' && se.blocco < i) {
    const a = serieAnalisi()[i];
    if (a && a.r.chiude) {
      const r = await chiediScelta(
        'Fine del ciclo',
        `Con il ${serEtic(i)} il ciclo di preparazione si conclude e ne inizia uno nuovo.<br><br>Confermi che i sorteggi da 1 a ${i + 1} non si modificano più? Le marcature saranno scritte solo alla pubblicazione. Se in seguito modifichi uno di questi sorteggi, quelli successivi saranno scartati e rifatti.`,
        [
          ['no', 'Non bloccare'],
          ['si', 'Conferma e blocca', 'pri']
        ]
      );
      if (r === 'si') {
        se.blocco = i;
        se.b.slice(0, i + 1).forEach(q => {
          if (q.board) q.conf = true;
        });
        registra('sorteggio', `Serie bloccata fino al ${serEtic(i)} (fine del ciclo)`);
      }
    }
  }
  if (i + 1 < se.b.length) {
    serCarica(i + 1);
    serieRendi();
    if (!se.b[i + 1].board) await serieSorteggia();
  } else {
    serieRendi();
    toast('Serie completa: controlla e pubblica con «Pubblica la serie».');
  }
}
function serieIndietro() {
  if (S.serie.i > 0) serieVai(S.serie.i - 1);
}
async function serieSblocca() {
  const se = S.serie,
    i = se.i;
  if (i > se.blocco) return;
  const dopo = se.b.slice(i + 1).filter(p => p.board).length;
  const r = await chiediScelta(
    'Modificare un sorteggio bloccato?',
    `Il ${serEtic(i)} è bloccato a fine ciclo. Modificandolo, il blocco si toglie da qui in avanti${dopo ? ` e i ${dopo} sorteggi successivi saranno scartati e da rifare (il ciclo va ricalcolato)` : ''}.`,
    [
      ['no', 'Annulla'],
      ['si', 'Sblocca e modifica', 'pri']
    ]
  );
  if (r !== 'si') return;
  serSalva();
  se.blocco = i - 1;
  se.b.forEach((p, j) => {
    if (j > i) {
      p.board = null;
      p.conf = false;
      p.hist = { u: [], r: [] };
      p.lock = [];
    }
  });
  se.b[i].conf = false;
  registra('sorteggio', `Serie sbloccata dal ${serEtic(i)}: ${dopo} sorteggi successivi scartati`);
  serCarica(i);
  serieRendi();
}
/* Una modifica al passo aperto è consentita? (bloccato a fine ciclo: no) */
function lavBloccata(avvisa) {
  if (!serAttiva() || S.serie.i > S.serie.blocco) return false;
  if (avvisa) toast('Sorteggio bloccato a fine ciclo: usa «Sblocca e modifica».');
  return true;
}
/* ---- Righe: numero, tipo, data ---- */
function serCmp(x, y) {
  return x.data && y.data ? x.data.localeCompare(y.data) : x.data ? -1 : y.data ? 1 : 0;
}
function serInOrdine() {
  const b = S.serie.b;
  return b.every((p, j) => !j || serCmp(b[j - 1], p) <= 0);
}
function serRiordina() {
  const se = S.serie,
    cur = se.b[se.i],
    prima = se.b.map(p => p);
  se.b.sort(serCmp);
  se.i = Math.max(0, se.b.indexOf(cur));
  if (se.b.some((p, j) => p !== prima[j]) && se.blocco >= 0) {
    se.blocco = -1;
    toast("Le date hanno cambiato l'ordine dei sorteggi: il blocco di fine ciclo è stato tolto.");
  }
  return se.b.some((p, j) => p !== prima[j]);
}
async function serieTipo(i, t) {
  if (t === 'no') return serieNessuno(i);
  serSalva();
  const se = S.serie,
    p = se.b[i];
  if (!p || i <= se.blocco || p.tipo === t) {
    serieRendi();
    return;
  }
  if (p.board) {
    const r = await chiediScelta(
      'Cambiare il tipo?',
      `Il sorteggio ${i + 1} è già estratto: cambiando il tipo sarà cancellato e andrà rifatto.`,
      [
        ['no', 'Annulla'],
        ['si', 'Cambia il tipo', 'pri']
      ]
    );
    if (r !== 'si') {
      serieRendi();
      return;
    }
  }
  const aveva = !!p.board;
  serLuogoTipo(p, t);
  p.board = null;
  p.conf = false;
  p.hist = { u: [], r: [] };
  p.lock = [];
  serCarica(se.i);
  serieRendi();
  if (aveva) toast(`Sorteggio ${i + 1}: tipo cambiato, il sorteggio va rifatto.`);
}
/* Cambio di data: i sorteggi restano in ordine di data; se il sorteggio cambia posto, lo si dice con il nuovo numero. */
function serieData(i, d) {
  serSalva();
  const se = S.serie,
    p = se.b[i];
  if (!p || !d || p.data === d) return;
  if (i <= se.blocco) {
    toast('Sorteggio bloccato a fine ciclo: usa «Sblocca e modifica».');
    serieRendi();
    return;
  }
  if (se.b.some(q => q !== p && q.data === d)) {
    toast("In quella data c'è già un sorteggio della serie.");
    serieRendi();
    return;
  }
  if (!serGiornoOk(p.tipo, d)) {
    serieRendi();
    return;
  }
  p.data = d;
  serRiordina(); /* v0.84.4: i sorteggi sono sempre in ordine di data */
  const j = se.b.indexOf(p);
  serCarica(se.i);
  serieRendi();
  if (j !== i) toast(`Il sorteggio ${i + 1} ora è il ${j + 1}: i sorteggi sono in ordine di data.`);
}
/* ---- Programmazione: aggiunta dal calendario, ricomincia, avvio; esecuzione: comando principale ---- */
function serieAggiungi(t, d) {
  serSalva();
  const se = S.serie,
    T = SER_TIPI();
  if (se.b.length >= SER_MAX) {
    toast(`Al massimo ${SER_MAX} sorteggi.`);
    return null;
  }
  const p = serPasso(t, d),
    cur = se.b[se.i],
    k = se.b.findIndex(q => q.data && q.data > d);
  if (k < 0) se.b.push(p);
  else se.b.splice(k, 0, p);
  se.i = Math.max(0, se.b.indexOf(cur));
  if (k >= 0 && k <= se.blocco) {
    se.blocco = -1;
    toast("Il nuovo sorteggio cambia l'ordine: il blocco di fine ciclo è stato tolto.");
  }
  serCarica(se.i);
  serieRendi();
  toast(`Aggiunto il sorteggio ${se.b.indexOf(p) + 1}: ${T[t]}, ${dataIt(d)}.`);
  return p;
}
/* ---- v0.91: «Programma settimane…»: i sorteggi di più settimane in un colpo, nei giorni d'incontro (gruppo unico
   nel giorno dell'Eucaristia, distribuzione in quello della Parola), con il luogo predefinito del tipo. Le settimane
   contano 7 giorni dalla data d'inizio. Si saltano i giorni con un sorteggio della serie, quelli che non si preparano
   (serGiornoNo) e le settimane senza Parola secondo il ritmo delle Impostazioni (dsAttesa); al massimo SER_MAX. ---- */
var SER_SETT_MAX = 10;
/* Data proposta: il primo giorno della Parola dopo la più lontana tra l'ultima Parola in calendario e l'ultima data
   della serie; se sono passate (o mancano), il primo giorno della Parola da oggi. */
function serSettData() {
  const oggi = ymd(new Date());
  let l = '';
  (S.eventi || []).forEach(e => {
    const k = String(e.inizio).slice(0, 10);
    if (e.tipo === 'martedi' && k > l) l = k;
  });
  ((S.serie && S.serie.b) || []).forEach(p => {
    if (p.data && p.data > l) l = p.data;
  });
  let k = l && l >= oggi ? dsAdd(l, 1) : oggi;
  for (let i = 0; i < 7 && dsGiorno(k).getDay() !== incDow('mar'); i++) k = dsAdd(k, 1);
  return k;
}
/* Sorteggi da aggiungere e giorni saltati, con il motivo. */
function serSettCalc(d0, n, conS, conM) {
  const se = S.serie,
    add = [],
    salt = [];
  let posti = SER_MAX - se.b.length;
  for (let i = 0; i < 7 * n; i++) {
    const k = dsAdd(d0, i),
      dw = dsGiorno(k).getDay();
    const ts = [];
    if (conS && dw === incDow('sab')) ts.push('sab');
    if (conM && dw === incDow('mar')) ts.push('mar');
    ts.forEach(t => {
      let m = '';
      if (se.b.some(p => p.data === k) || add.some(x => x.k === k))
        m = "c'è già un sorteggio della serie";
      else m = serGiornoNo(t, k);
      if (!m && t === 'mar' && !dsAttesa('mar', k))
        m = 'la Parola non è prevista (ritmo delle Impostazioni)';
      if (!m && posti <= 0) m = `limite di ${SER_MAX} sorteggi raggiunto`;
      if (m) salt.push({ t, k, m });
      else {
        add.push({ t, k });
        posti--;
      }
    });
  }
  return { add, salt };
}
function serieSettimane() {
  serSalva();
  const se = S.serie,
    T = SER_TIPI();
  if (se.fase === 'esec') return;
  modale(
    `<h2>Programma settimane</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Aggiunge i sorteggi nei giorni d'incontro: ${esc(T.sab)} il giorno dell'${esc(incNome('sab'))}, ${esc(T.mar)} quello della ${esc(incNome('mar'))}, con il luogo predefinito. Si saltano i giorni passati, senza incontro o con l'incontro già in calendario.</p>
    <div class="inl"><div class="fld"><label for="sw-d">Dal giorno</label><input type="date" id="sw-d" value="${serSettData()}"></div><div class="fld"><label for="sw-n">Settimane</label><input type="number" id="sw-n" min="1" max="${SER_SETT_MAX}" value="4"></div></div>
    <label class="tg"><input type="checkbox" id="sw-s" checked><span>${esc(incNome('sab'))}<small>${esc(T.sab)}</small></span></label>
    <label class="tg"><input type="checkbox" id="sw-m" checked><span>${esc(incNome('mar'))}<small>${esc(T.mar)}</small></span></label>
    <div class="mut" id="sw-p" style="font-size:.82rem;margin-top:var(--sp2)"></div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn" type="button" data-x>Annulla</button><button class="btn pri" id="sw-y" type="button">Aggiungi</button></div>`,
    h => {
      const leggi = () => {
        const d = $('#sw-d', h).value,
          n = Math.max(1, Math.min(SER_SETT_MAX, Math.round(+$('#sw-n', h).value || 0)));
        return /^\d{4}-\d{2}-\d{2}$/.test(d)
          ? serSettCalc(d, n, $('#sw-s', h).checked, $('#sw-m', h).checked)
          : null;
      };
      const prev = () => {
        const r = leggi(),
          p = $('#sw-p', h);
        if (!r) {
          p.textContent = "Indicare la data d'inizio.";
          return;
        }
        p.textContent =
          (r.add.length
            ? `${r.add.length} ${r.add.length === 1 ? 'sorteggio' : 'sorteggi'}, dal ${dataIt(r.add[0].k)} al ${dataIt(r.add[r.add.length - 1].k)}`
            : 'Nessun sorteggio da aggiungere') +
          (r.salt.length
            ? ` · ${r.salt.length} ${r.salt.length === 1 ? 'giorno saltato' : 'giorni saltati'}`
            : '') +
          '.';
        $('#sw-y', h).disabled = !r.add.length;
      };
      ['input', 'change'].forEach(ev => h.addEventListener(ev, prev));
      prev();
      $('#sw-y', h).addEventListener('click', () => {
        const r = leggi();
        if (!r || !r.add.length) return;
        r.add.forEach(x => se.b.push(serPasso(x.t, x.k)));
        serRiordina();
        serCarica(se.i);
        chiudiHost();
        serieRendi();
        const msg = `Aggiunti ${r.add.length} sorteggi, dal ${dataIt(r.add[0].k)} al ${dataIt(r.add[r.add.length - 1].k)}.`;
        if (!r.salt.length) {
          toast(msg);
          return;
        }
        modale(
          `<h2>Settimane programmate</h2><p style="font-size:.88rem">${msg}</p><p class="mut" style="font-size:.84rem;margin:var(--sp2) 0">Giorni saltati:</p><ul class="sw-salt" style="font-size:.84rem;margin:0;padding-left:1.2rem">${r.salt.map(x => `<li>${dataIt(x.k)} (${esc(incNome(x.t))}): ${esc(x.m)}</li>`).join('')}</ul><div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn pri" type="button" data-x>Chiudi</button></div>`
        );
      });
    }
  );
}
async function serieCalClick(k) {
  serSalva();
  const se = S.serie,
    j = se.b.findIndex(p => p.data === k);
  if (j >= 0) {
    se.sp = se.sp === se.b[j] ? null : se.b[j];
    serieRendi();
    return;
  }
  if (se.sp && se.b.includes(se.sp)) {
    serieData(se.b.indexOf(se.sp), k);
    return;
  }
  if (k < ymd(new Date())) {
    serGiornoOk('sab', k); /* giorno passato: rifiutato prima di chiedere il tipo */
    return;
  }
  if (!se.sp && (await serieTogliPausa(k))) return;
  const dw = new Date(k + 'T12:00:00').getDay();
  let t = dw === incDow('sab') ? 'sab' : dw === incDow('mar') ? 'mar' : null;
  if (!t) {
    const T = SER_TIPI(),
      r = await chiediScelta(
        'Tipo del sorteggio',
        `Il ${dataIt(k)} non è il giorno di nessuno dei due incontri. Che sorteggio vuoi aggiungere?`,
        [
          ['annulla', 'Annulla'],
          ['mar', T.mar],
          ['sab', T.sab, 'pri']
        ]
      );
    if (r !== 'sab' && r !== 'mar') return;
    t = r;
  }
  if (!serGiornoOk(t, k)) return;
  const sd = se.b.filter(q => !q.data),
    q = sd.find(x => x.tipo === t) || sd[0];
  if (q) {
    const T = SER_TIPI(),
      j2 = se.b.indexOf(q),
      cambia = q.tipo !== t;
    serLuogoTipo(q, t);
    q.data = k;
    serRiordina();
    serCarica(se.i);
    serieRendi();
    toast(`Sorteggio ${j2 + 1}: ${cambia ? T[t] + ', ' : ''}${dataIt(k)}.`);
    return;
  }
  serieAggiungi(t, k);
}
/* v0.84.4: giorni in cui non si prepara: passati, segnati senza incontro (v0.82), con un evento dello stesso incontro.
   Restituisce true se il giorno va bene; altrimenti avvisa e restituisce false. */
function serGiornoNo(t, k) {
  if (k < ymd(new Date())) return 'è passato';
  const pa = pausaDi(t, k);
  if (pa) return `è segnato senza incontro (${incNome(t)}${pa.m ? ': ' + pa.m : ''})`;
  const tp = t === 'sab' ? 'sabato' : 'martedi',
    e = (S.eventi || []).find(x => x.tipo === tp && String(x.inizio).slice(0, 10) === k);
  if (e) return `ha già l'evento «${e.titolo || incNome(t)}» in calendario`;
  return '';
}
function serGiornoOk(t, k) {
  const m = serGiornoNo(t, k);
  if (m) toast(`Il ${dataIt(k)} ${m}: non si può preparare un sorteggio.`);
  return !m;
}
/* v0.85.2: «Nessun incontro» nel menu del tipo della riga: il giorno diventa senza incontro (S.pause, v0.82) per l'incontro
   della riga e la riga esce dalla serie. */
async function serieNessuno(i) {
  serSalva();
  const se = S.serie,
    p = se.b[i];
  if (!p || !p.data || i <= se.blocco) {
    serieRendi();
    return;
  }
  if (p.board) {
    const r = await chiediScelta(
      'Nessun incontro?',
      `Il sorteggio ${i + 1} è già estratto: segnando il giorno senza incontro, i suoi gruppi si perdono.`,
      [
        ['no', 'Annulla'],
        ['si', 'Segna senza incontro', 'pri']
      ]
    );
    if (r !== 'si') {
      serieRendi();
      return;
    }
  }
  const cur = se.b[se.i];
  se.b.splice(i, 1);
  if (se.sp === p) se.sp = null;
  se.i = Math.max(0, cur === p ? Math.min(i, se.b.length - 1) : se.b.indexOf(cur));
  pausaSalva({ t: p.tipo, da: p.data, a: p.data, m: '' });
  serCarica(se.i);
  serieRendi();
  toast(
    `Il ${dataIt(p.data)} è segnato senza incontro (${incNome(p.tipo)}): sorteggio tolto dalla serie.`
  );
}
/* v0.85.2: tocco su un giorno senza incontro nel calendario della serie: si chiede se togliere il segno (solo quel giorno). */
async function serieTogliPausa(k) {
  const pa = (S.pause || []).filter(x => x.da <= k && k <= x.a);
  if (!pa.length) return false;
  const nomi = [...new Set(pa.map(x => pausaTipoNome(x.t)))].join(', '),
    mot = pa.map(x => x.m).filter(Boolean)[0];
  const r = await chiediScelta(
    'Giorno senza incontro',
    `Il ${dataIt(k)} è segnato senza incontro (${esc(nomi)}${mot ? ': ' + esc(mot) : ''}). Togliere il segno da questo giorno per poter preparare un sorteggio?`,
    [
      ['no', 'Annulla'],
      ['si', 'Togli il segno', 'pri']
    ]
  );
  if (r !== 'si') return true;
  const piu = (d, n) => {
    const x = new Date(d + 'T12:00:00');
    x.setDate(x.getDate() + n);
    return ymd(x);
  };
  pa.forEach(x => {
    if (x.da === x.a) {
      pausaElimina(x.id);
      return;
    }
    const dopo = k < x.a ? { t: x.t, da: piu(k, 1), a: x.a, m: x.m } : null;
    if (x.da < k) pausaSalva(Object.assign({}, x, { a: piu(k, -1) }));
    else if (dopo) {
      pausaSalva(Object.assign({}, x, dopo));
      return;
    } else pausaElimina(x.id);
    if (dopo) pausaSalva(dopo);
  });
  serieRendi();
  toast(`Segno tolto dal ${dataIt(k)}: tocca di nuovo il giorno per aggiungere un sorteggio.`);
  return true;
}
/* v0.84.4: toglie un sorteggio dalla serie (comando «Togli» della riga). */
async function serieTogli(i) {
  serSalva();
  const se = S.serie,
    p = se.b[i];
  if (!p) return;
  if (i <= se.blocco) {
    toast('Sorteggio bloccato a fine ciclo: usa «Sblocca e modifica».');
    return;
  }
  if (p.board) {
    const r = await chiediScelta(
      'Togliere il sorteggio?',
      `Il sorteggio ${i + 1} è già estratto: togliendolo, i suoi gruppi si perdono.`,
      [
        ['no', 'Annulla'],
        ['si', 'Togli', 'pri']
      ]
    );
    if (r !== 'si') return;
  }
  const cur = se.b[se.i];
  se.b.splice(i, 1);
  if (se.sp === p) se.sp = null;
  se.i = Math.max(0, cur === p ? Math.min(i, se.b.length - 1) : se.b.indexOf(cur));
  serCarica(se.i);
  serieRendi();
  toast(`Sorteggio ${i + 1} tolto.`);
}
async function serieRicomincia() {
  serSalva();
  const se = S.serie;
  if (se.b.some(p => p.board)) {
    const r = await chiediScelta(
      'Ricominciare la serie?',
      `I sorteggi già estratti (${se.b.filter(p => p.board).length}) saranno cancellati e la serie tornerà vuota: i sorteggi si aggiungono toccando i giorni del calendario.`,
      [
        ['no', 'Annulla'],
        ['si', 'Ricomincia', 'pri']
      ]
    );
    if (r !== 'si') return;
  }
  S.serie = serieNuova(SER_MIN);
  serCarica(0);
  serieRendi();
  registra('sorteggio', 'Serie ricominciata');
}
async function serieAvvia() {
  serSalva();
  const se = S.serie;
  if (!se.b.length) {
    toast('Aggiungi almeno un sorteggio toccando un giorno del calendario.');
    return;
  }
  const sd = se.b.map((p, j) => (p.data ? 0 : j + 1)).filter(Boolean);
  if (sd.length) {
    toast(
      sd.length === 1
        ? `Imposta la data del sorteggio ${sd[0]} prima di avviare la serie.`
        : `Imposta la data dei sorteggi ${sd.join(', ')} prima di avviare la serie.`
    );
    serieRendi();
    return;
  }
  if (!serInOrdine()) {
    const r = await chiediScelta(
      'Sorteggi non in ordine di data',
      'I sorteggi della serie si eseguono e si marcano in ordine di data, ma le righe non lo sono. Le metto in ordine di data e avvio la serie?',
      [
        ['no', 'Annulla'],
        ['si', 'Ordina e avvia', 'pri']
      ]
    );
    if (r !== 'si') return;
    serieOrdina(true);
  }
  se.fase = 'esec';
  se.sp = null;
  const k = serPrimoVuoto();
  serCarica(k);
  serieRendi();
  if (!se.b[k].board) await serieSorteggia();
}
function serieOrdina(zitto) {
  serSalva();
  const se = S.serie;
  if (serInOrdine()) {
    if (!zitto) toast('I sorteggi sono già in ordine di data.');
    return false;
  }
  const ch = serRiordina();
  serCarica(se.i);
  serieRendi();
  if (ch && !zitto) toast('Sorteggi messi in ordine di data, dal più vicino al più lontano.');
  return ch;
}
function serieProg() {
  serSalva();
  S.serie.fase = 'prog';
  serieRendi();
}
/* Comando principale dell'esecuzione: Sorteggia → Conferma e prosegui → (ultimo) Pubblica la serie. */
async function serieAvanti() {
  usoConta('serie');
  serSalva();
  const se = S.serie,
    p = serCorr();
  if (!p) return;
  if (!p.board) {
    await sorteggia();
    return;
  }
  if (se.i + 1 < se.b.length) {
    await serieConferma();
    return;
  }
  p.conf = true;
  pubblicaSerieX();
}
/* ---- Disegno: pannello delle righe e intestazione della lavagna ---- */
function serStatoTxt(p, j) {
  const se = S.serie;
  if (p.board && p.board.eventoId && S.eventi.some(e => e.id === p.board.eventoId))
    return 'pubblicato';
  if (j <= se.blocco) return 'bloccato';
  if (p.conf) return 'confermato';
  return p.board ? 'sorteggiato' : 'da sorteggiare';
}
function serieRendi() {
  if (serAttiva()) rendiBoard(S.mode);
}
/* Pannello delle righe: chiamato da rendiBoard a ogni modifica, così stato e conflitti restano aggiornati. */
function serieRighe() {
  if (!serAttiva()) return;
  const se = S.serie,
    an = serieAnalisi(),
    T = SER_TIPI(),
    el = $('#sx-righe');
  if (!el) return;
  if (!se.b.length) {
    el.innerHTML =
      '<div class="mut sxvuota">Nessun sorteggio. Tocca un giorno del calendario per aggiungerne uno: nel giorno dell\'incontro il tipo è già scelto.</div>';
  } else
    el.innerHTML = se.b
      .map((p, j) => {
        const a = an[j],
          nc = a ? a.conf.length : 0,
          bl = j <= se.blocco;
        const fo = !!p.data && se.b.slice(0, j).some(q => q.data && q.data > p.data);
        return `<div class="sxr${p === se.sp ? ' sel' : ''}${bl ? ' bl' : ''}${p.data ? '' : ' nd'}${fo ? ' fo' : ''}" data-sx="${j}"><button class="sxn sc-${p.tipo}" type="button" data-sxs="${j}" title="Seleziona il sorteggio ${j + 1} nel calendario">${j + 1}</button>
      <select data-sxt="${j}" aria-label="Tipo del sorteggio ${j + 1}"${bl ? ' disabled' : ''}>${['sab', 'mar'].map(t => `<option value="${t}"${p.tipo === t ? ' selected' : ''}>${esc(T[t])}</option>`).join('')}${p.data && !bl ? '<option value="no">Nessun incontro</option>' : ''}</select>
      <span class="sxd">${dpHtml(null, p.data, null, { single: true, attr: `data-sxd="${j}"`, label: 'Data del sorteggio ' + (j + 1) })}</span>
      <select class="sxl" data-sxl="${j}" aria-label="Luogo del sorteggio ${j + 1}">${serLuogoOpz(p.luogo)}</select>
      <small class="sxs">${p.data ? '' : '<b class="w">senza data</b> · '}${fo ? '<b class="w">prima del precedente</b> · ' : ''}${serStatoTxt(p, j)}${a && a.r.chiude ? ' · fine ciclo' : ''}${nc ? ` · <b class="w">${nc} due volte</b>` : ''}</small>${bl ? '' : `<button class="btn gh sm sxx" type="button" data-sxx="${j}" title="Togli il sorteggio ${j + 1} dalla serie">Togli</button>`}</div>`;
      })
      .join('');
  iniDP(el);
  el.querySelectorAll('[data-sxd]').forEach(x => {
    const w = x.closest('.dp'),
      b = w && w.querySelector('.dpb');
    if (b && +x.dataset.sxd <= se.blocco) b.disabled = true;
  });
  {
    const inf = $('#sx-info');
    if (inf)
      inf.textContent = se.t
        ? `Ultima modifica il ${serOra(se.t)}. La serie si salva nel file dati con il resto dei dati e si riprende anche da un altro dispositivo.`
        : 'La serie si salva nel file dati con il resto dei dati e si riprende anche da un altro dispositivo.';
  }
  const fatti = se.b.filter(p => p.board).length;
  $('#sx-avvia').disabled = !se.b.length;
  $('#sx-avvia').textContent = fatti
    ? `Riprendi la serie (${fatti} di ${se.b.length} estratti)`
    : 'Avvia la serie';
}
/* Calendario della programmazione: mesi dal primo all'ultimo sorteggio (almeno due), sorteggi colorati per tipo e numerati,
   eventi già nel calendario in grigio, sorteggio selezionato evidenziato. */
/* v0.67.4: il calendario compare con la prima data impostata. Nei giorni, gli eventi già nel calendario (titolo abbreviato; per intero,
   con l'orario, nella descrizione al passaggio). Con Google si caricano gli eventi dei mesi mostrati. */
var SER_CAL = { inCorso: false };
async function serCalCarica(mesi) {
  if (G.stato !== 'google' || SER_CAL.inCorso) return;
  const chiavi = mesi.map(m => 'm' + m.getFullYear() + '-' + m.getMonth()),
    manca = chiavi.filter(k => !S.cal.caricati.has(k));
  if (!manca.length) return;
  SER_CAL.inCorso = true;
  try {
    const a = new Date(mesi[0].getFullYear(), mesi[0].getMonth(), -7),
      u = mesi[mesi.length - 1],
      b = new Date(u.getFullYear(), u.getMonth() + 1, 9);
    const l = await calLista(a, b, false);
    unisciEv(l);
    stRecupera(l);
    chiavi.forEach(k => S.cal.caricati.add(k));
  } catch (e) {
  } finally {
    SER_CAL.inCorso = false;
  }
  if (serAttiva() && S.serie && S.serie.fase === 'prog') serieRendi();
}
/* v0.84.4: sempre due mesi, dal mese scelto con ‹ › (all'inizio il mese corrente); SER_CAL.m solo in memoria. */
function serCalMesi() {
  const o = new Date();
  if (!SER_CAL.m) SER_CAL.m = ymd(new Date(o.getFullYear(), o.getMonth(), 1)).slice(0, 7);
  const a = new Date(SER_CAL.m + '-01T12:00:00');
  return [a, new Date(a.getFullYear(), a.getMonth() + 1, 1, 12)];
}
function serCalSposta(n) {
  const a = new Date(serCalMesi()[0]);
  a.setMonth(a.getMonth() + n);
  SER_CAL.m = ymd(a).slice(0, 7);
  serieRendi();
}
function serieCal() {
  const se = S.serie,
    T = SER_TIPI(),
    oggi = ymd(new Date()),
    mesi = serCalMesi();
  serCalCarica(mesi);
  const evD = new Map();
  (S.eventi || []).filter(evVisibile).forEach(e => {
    const k = String(e.inizio || '').slice(0, 10);
    if (!k) return;
    if (!evD.has(k)) evD.set(k, []);
    evD.get(k).push(e);
  });
  evD.forEach(l => l.sort((x, y) => String(x.inizio).localeCompare(String(y.inizio))));
  const ora = e => {
      const h = String(e.inizio || '').slice(11, 16);
      return h && h !== '00:00' ? h + ' ' : '';
    },
    tit = e => evTitoloG(e.titolo || 'Evento', e.sim);
  const idx = new Map(se.b.map((p, j) => [p.data, j]).filter(x => x[0])),
    fp = festPref();
  const mese = m => {
    const y = m.getFullYear(),
      mo = m.getMonth(),
      primo = (new Date(y, mo, 1).getDay() + 6) % 7,
      nd = new Date(y, mo + 1, 0).getDate();
    let h = `<div class="scm"><h4>${MESI_IT[mo]} ${y}</h4><div class="scg">${['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => `<b>${x}</b>`).join('')}${'<span></span>'.repeat(primo)}`;
    for (let g = 1; g <= nd; g++) {
      const k = `${y}-${z2(mo + 1)}-${z2(g)}`,
        j = idx.get(k),
        p = j != null ? se.b[j] : null,
        ev = evD.get(k) || null,
        pass = k < oggi,
        pa = ['sab', 'mar'].filter(
          m =>
            pausaDi(m, k) &&
            (incDow(m) === new Date(k + 'T12:00:00').getDay() ||
              (S.pause || []).some(x => x.t === m && x.da === k && x.a === k))
        );
      const fs = festGiorno(k, fp),
        cv = compGiornoVis(k),
        tt = [
          p ? `Sorteggio ${j + 1}: ${T[p.tipo]}` : '',
          ...pa.map(
            m =>
              `${incNome(m)}: nessun incontro${pausaDi(m, k).m ? ' (' + pausaDi(m, k).m + ')' : ''}`
          ),
          ...(fs ? fs.righe : []),
          ...cv.map(x => tit(x) + ' · ' + x.desc),
          ...(ev || []).map(e => ora(e) + tit(e))
        ]
          .filter(Boolean)
          .join('\n');
      const ne = fs ? 1 : 2,
        vv = [
          ...cv.map(x => `<span class="sce scb${evCls(x)}"${evSty(x)}>${esc(tit(x))}</span>`),
          ...(ev || []).map(e => `<span class="sce${evCls(e)}"${evSty(e)}>${esc(tit(e))}</span>`)
        ],
        lab =
          (pa.length ? '<span class="sce scpa">nessun incontro</span>' : '') +
          (fs ? `<span class="sce scf">${esc(fs.nome)}</span>` : '') +
          vv.slice(0, ne).join('') +
          (vv.length > ne ? `<span class="sce sce-n">+${vv.length - ne}</span>` : '');
      h += `<button type="button" class="scd${p ? ' sc-' + p.tipo : ''}${p && p === se.sp ? ' sel' : ''}${ev || cv.length ? ' cev' : ''}${fs && fs.civ ? ' fciv' : ''}${fs ? ' fest' : ''}${pa.length ? ' scno' : ''}${k === oggi ? ' oggi' : ''}" data-cd="${k}"${pass && !p ? ' disabled' : ''}${tt ? ` title="${esc(tt)}"` : ''} aria-label="${esc(dataIt(k) + (tt ? ' · ' + tt.replace(/\n/g, ' · ') : ''))}"><span class="scn">${g}</span>${p ? `<i>${j + 1}</i>` : ''}${lab}</button>`;
    }
    return h + '</div></div>';
  };
  const nd = se.b.filter(p => !p.data).length,
    nm = d => `${MESI_IT[d.getMonth()]} ${d.getFullYear()}`;
  const hint =
    se.sp && se.b.includes(se.sp)
      ? `<b>Sorteggio ${se.b.indexOf(se.sp) + 1} selezionato</b>: tocca un giorno libero per spostarlo, oppure tocca di nuovo il sorteggio per deselezionarlo.`
      : (nd
          ? `Tocca un giorno libero per dargli la data di un sorteggio ancora senza data (${nd}); `
          : 'Tocca un giorno libero per aggiungere un sorteggio; ') +
        "il tipo segue il giorno dell'incontro (negli altri giorni si sceglie). Tocca un sorteggio per selezionarlo, poi un giorno libero per spostarlo. I giorni passati, senza incontro o con l'incontro già in calendario non si preparano.";
  return `<div class="card sxcal"><div class="sxcal-h"><span class="sxnav"><button type="button" class="btn sm" data-scm="-1" aria-label="Mese precedente" title="Mese precedente">‹</button><b>${esc(nm(mesi[0]))} – ${esc(nm(mesi[1]))}</b><button type="button" class="btn sm" data-scm="1" aria-label="Mese successivo" title="Mese successivo">›</button></span><span class="sxleg"><i class="sc-mar"></i>${esc(T.mar)}<i class="sc-sab"></i>${esc(T.sab)}<i class="cev"></i>già nel calendario<i class="scpa"></i>nessun incontro${fp.civ || fp.cri ? '<i class="scf"></i>festività' : ''}</span></div><div class="mut sxhint">${hint}</div><div class="scms">${mesi.map(mese).join('')}</div></div>`;
}
/* Esecuzione: barra dei sorteggi, intestazione del sorteggio aperto (tipo e data modificabili) e un solo gruppo di comandi. */
function serieTesta() {
  if (!serAttiva() || S.serie.fase === 'prog') return '';
  const se = S.serie,
    p = serCorr(),
    T = SER_TIPI(),
    an = serieAnalisi(),
    tot = an.reduce((n, a) => n + (a ? a.conf.length : 0), 0),
    bl = se.i <= se.blocco,
    ult = se.i + 1 >= se.b.length;
  const nav = `<div class="serie" role="tablist" aria-label="Sorteggi della serie">${se.b.map((q, j) => `<button class="chip${j === se.i ? ' on' : ''}${an[j] && an[j].conf.length ? ' cflc' : ''}" data-sxv="${j}" type="button" role="tab" aria-selected="${j === se.i}"${j > serPrimoVuoto() ? ' disabled' : ''} title="${esc(T[q.tipo])} · ${serStatoTxt(q, j)}">${j + 1} · ${q.tipo === 'sab' ? esc(incSig('sab')) : esc(incSig('mar'))} · ${q.data ? dCorta(q.data) : 'senza data'}${q.conf ? ' ✓' : ''}</button>`).join('')}</div>`;
  const pri = !p.board ? 'Sorteggia' : ult ? 'Pubblica la serie' : 'Conferma e prosegui',
    priDis = ult && p.board && !se.b.every(q => q.board);
  const head = `<div class="sxh"><b>Sorteggio ${se.i + 1} di ${se.b.length}</b><select data-sxt="${se.i}" aria-label="Tipo del sorteggio ${se.i + 1}"${bl ? ' disabled' : ''}>${['sab', 'mar'].map(t => `<option value="${t}"${p.tipo === t ? ' selected' : ''}>${esc(T[t])}</option>`).join('')}</select><span class="sxd">${dpHtml(null, p.data, null, { single: true, attr: `data-sxd="${se.i}"`, label: 'Data del sorteggio ' + (se.i + 1) })}</span>${bl ? '<span class="w">bloccato a fine ciclo</span><button class="btn sm" id="sx-sblocca" type="button">Sblocca e modifica</button>' : ''}${tot ? `<span class="w">${tot === 1 ? '1 fratello prepara' : tot + ' fratelli preparano'} due volte nello stesso ciclo</span>` : ''}</div>`;
  return (
    nav +
    head +
    `<div class="row sxbar"><button class="btn sm" data-sxa="prog" type="button">Torna alla programmazione</button>${p.board && !bl ? '<button class="btn sm" data-sxa="rif" type="button" title="Estrae di nuovo questo sorteggio con i parametri della scheda">Rifai il sorteggio</button>' : ''}<span class="sp"></span><button class="btn" data-sxa="ind" type="button"${se.i === 0 ? ' disabled' : ''}>Indietro</button><button class="btn pri" id="sx-pri" data-sxa="pri" type="button"${priDis ? ' disabled' : ''}>${pri}</button></div>`
  );
}
function serieVuoto() {
  const p = serCorr();
  return `<div class="card vuoto">${ic('shuffle')}Sorteggio ${S.serie.i + 1} di ${S.serie.b.length} non ancora estratto.<br><span style="font-size:.85rem">Premi «Sorteggia»: si usano i parametri della scheda «${p && p.tipo === 'mar' ? 'Distribuzione' : 'Gruppo unico'}».</span></div>`;
}
/* ---- Pubblicazione della serie: una sola operazione, con le conferme della v0.66 ---- */
function pubblicaSerieX() {
  serSalva();
  const se = S.serie;
  if (se.b.some(p => !p.board)) {
    toast('Prima sorteggia tutti i passi della serie.');
    return;
  }
  if (se.b.some(p => !p.data)) {
    toast('Imposta la data di tutti i sorteggi della serie.');
    return;
  }
  const ha = { sab: se.b.some(p => p.tipo === 'sab'), mar: se.b.some(p => p.tipo === 'mar') },
    T = SER_TIPI(),
    MP = { sab: modelloPred('sab'), mar: modelloPred('mar') }; /* v0.84: modelli predefiniti */
  const fin = o => {
    const [h, mi] = String(o || '21:00')
      .split(':')
      .map(Number);
    return `${z2((h + 2) % 24)}:${z2(mi)}`;
  };
  const blocco =
    t => `<div class="sxp"><h3>${esc(T[t])}</h3><div class="fld"><label for="sp-mod-${t}">Modello</label><select id="sp-mod-${t}">${modelliPer(
      true,
      t === 'sab' ? 'sabato' : 'martedi'
    )
      .map(
        m =>
          `<option value="${esc(m.id)}"${MP[t] && m.id === MP[t].id ? ' selected' : ''}>${esc((m.s ? m.s + ' ' : '') + m.titolo)}</option>`
      )
      .join(
        ''
      )}</select></div><div class="fld"><label for="sp-tit-${t}">Titolo</label><input type="text" id="sp-tit-${t}" value="${esc(MP[t] ? MP[t].titolo : incNome(t))}"></div>
    <div class="inl"><div class="fld"><label for="sp-ini-${t}">Inizio</label><input type="time" id="sp-ini-${t}" value="${(MP[t] && MP[t].ora) || S.impost.orari[t] || '21:00'}"></div><div class="fld"><label for="sp-fin-${t}">Fine</label><input type="time" id="sp-fin-${t}" value="${(MP[t] && MP[t].fin) || fin(S.impost.orari[t])}"></div></div></div>`;
  modale(
    `<h2>Pubblica la serie</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">${se.b.length} sorteggi in una sola pubblicazione. Gli eventi già inseriti sono aggiornati, non duplicati.</div>
    ${ha.sab ? blocco('sab') : ''}${ha.mar ? blocco('mar') : ''}
    <div class="sxpl">${se.b
      .map((p, j) => {
        const ex = p.board.eventoId && S.eventi.some(e => e.id === p.board.eventoId),
          gia = S.eventi.some(
            e =>
              e.tipo === (p.tipo === 'sab' ? 'sabato' : 'martedi') &&
              e.inizio.slice(0, 10) === p.data &&
              e.id !== p.board.eventoId
          );
        return `<div><span><b>${j + 1}</b> ${esc(T[p.tipo])} · ${dataIt(p.data)}${ex ? ' <small class="mut">sarà aggiornato</small>' : ''}${gia ? ' <small class="w">esiste già un evento dello stesso tipo in questa data</small>' : ''}</span><select data-spm="${j}" aria-label="Modello del sorteggio ${j + 1}"><option value="">Modello del tipo (sopra)</option>${modelliPer(
          true,
          p.tipo === 'sab' ? 'sabato' : 'martedi'
        )
          .map(
            m =>
              `<option value="${esc(m.id)}"${m.id === p.mod ? ' selected' : ''}>${esc((m.s ? m.s + ' ' : '') + m.titolo)}</option>`
          )
          .join(
            ''
          )}</select><select data-spl="${j}" aria-label="Luogo del sorteggio ${j + 1}">${serLuogoOpz(p.luogo)}</select><input type="text" data-spa="${j}" maxlength="200" placeholder="Nome e indirizzo, poi Invio" aria-label="Altro luogo del sorteggio ${j + 1}" hidden></div>`;
      })
      .join('')}</div>
    <div class="mut sp-mem" id="sp-mem"${se.b.some(p => !p.luogo) ? '' : ' hidden'}>Promemoria: inserisci i luoghi che già conosci. Si può pubblicare anche senza luogo e aggiungerlo dopo.</div>
    ${ha.sab ? '<label class="tg" style="margin-top:.8rem"' + (turnoEu() === 'auto' ? ' hidden' : '') + '><input type="checkbox" id="sp-marca" checked><span>Marca i fratelli alla pubblicazione<small>I fratelli dei gruppi unici saranno marcati come «Preparato nel ciclo», in ordine di data. Prima di pubblicare è chiesta conferma.</small></span></label>' : ''}
    <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="sp-ok" type="button">Pubblica ${se.b.length} eventi</button></div>`,
    h => {
      h.querySelector('.modal').classList.add('sxm');
      ['sab', 'mar'].forEach(t => {
        const sm = $('#sp-mod-' + t, h);
        if (!sm) return;
        let ant = MP[t];
        sm.addEventListener('change', () => {
          const m = modello(sm.value),
            ti = $('#sp-tit-' + t, h);
          if (!m) return;
          if (!ti.value.trim() || (ant && ti.value.trim() === ant.titolo)) ti.value = m.titolo;
          if (m.ora) $('#sp-ini-' + t, h).value = m.ora;
          if (m.fin) $('#sp-fin-' + t, h).value = m.fin;
          ant = m;
        });
      });
      /* v0.88: il luogo di ogni sorteggio si può cambiare anche qui; resta nella serie */
      const memo = () => {
        $('#sp-mem', h).hidden = se.b.every(q => q.luogo);
        serieRighe();
      };
      $('.sxpl', h).addEventListener('change', e => {
        const smr = e.target.closest('[data-spm]');
        if (smr) {
          /* v0.91: modello del singolo sorteggio; resta nella serie */
          se.b[+smr.dataset.spm].mod = modello(smr.value) ? smr.value : '';
          serieRighe();
          return;
        }
        const sl = e.target.closest('[data-spl]'),
          ia = e.target.closest('[data-spa]');
        if (ia) {
          const p = se.b[+ia.dataset.spa],
            sel = $(`[data-spl="${ia.dataset.spa}"]`, h);
          const v = ia.value.trim().replace(/\s+/g, ' ');
          if (v) p.luogo = v;
          sel.innerHTML = serLuogoOpz(p.luogo);
          ia.hidden = true;
          sel.hidden = false;
          memo();
          return;
        }
        if (!sl) return;
        const p = se.b[+sl.dataset.spl];
        if (sl.value === '__alt') {
          const ia2 = $(`[data-spa="${sl.dataset.spl}"]`, h);
          sl.hidden = true;
          ia2.hidden = false;
          ia2.value = p.luogo && !luogoInElenco(p.luogo) ? p.luogo : '';
          ia2.focus();
          return;
        }
        p.luogo = sl.value;
        memo();
      });
      $('#sp-ok', h).addEventListener('click', async () => {
        const b = $('#sp-ok', h);
        b.disabled = true;
        const items = se.b.map((p, j) => {
          const tp = p.tipo === 'sab' ? 'sabato' : 'martedi';
          if (p.tipo === 'mar') sincResp(p.board);
          const st =
            p.tipo === 'sab'
              ? { unita: p.board.cont[0].unita.map(u => u.slice()) }
              : {
                  gruppi: p.board.cont
                    .slice(0, -1)
                    .map(c => ({ unita: c.unita.map(u => u.slice()), resp: c.resp }))
                };
          const sm = $('#sp-mod-' + p.tipo, h),
            mt = sm ? modello(sm.value) : null,
            mr = p.mod ? modello(p.mod) : null /* v0.91: modello scelto nella riga */,
            mm = mr || mt,
            pr = mr && (!mt || mr.id !== mt.id);
          const o = {
            tipo: mm ? mm.tipo : tp /* v0.90: il tipo segue il modello */,
            mod: mm ? mm.id : '',
            titolo: (pr ? mr.titolo : $('#sp-tit-' + p.tipo, h).value.trim()) || incNome(p.tipo),
            inizio: p.data + 'T' + ((pr && mr.ora) || $('#sp-ini-' + p.tipo, h).value || '21:00'),
            fine:
              p.data +
              'T' +
              ((pr && (mr.fin || (mr.ora && fin(mr.ora)))) ||
                $('#sp-fin-' + p.tipo, h).value ||
                '23:00'),
            luogo: p.luogo || '',
            descrizione:
              (mm && mm.desc ? mm.desc + '\n\n' : '') +
              testoStruttura(Object.assign({ tipo: tp }, st))
          };
          if (st.unita) {
            o.unita = st.unita;
            o.membri = st.unita.flat();
          } else {
            o.gruppi = st.gruppi;
            o.membri = st.gruppi.flatMap(g => g.unita).flat();
          }
          return {
            o,
            e: p.board.eventoId ? S.eventi.find(v => v.id === p.board.eventoId) || null : null,
            n: j + 1
          };
        });
        const mk = $('#sp-marca', h),
          x = await pubblicaLista(items, !!(mk && mk.checked), {
            prog: k => {
              b.textContent = `Pubblicazione ${k + 1}/${se.b.length}…`;
            }
          });
        if (!x) {
          b.disabled = false;
          return;
        }
        x.fatti.forEach(f => {
          se.b[f.x.n - 1].board.eventoId = f.r.id;
        });
        if (x.err) {
          b.disabled = false;
          b.textContent = `Pubblica ${se.b.length} eventi`;
          serieRendi();
          if (x.fatti.length)
            toast(
              `Inseriti ${x.fatti.length} eventi su ${se.b.length}; la pubblicazione si è interrotta.`
            );
          errore(x.err);
          return;
        }
        chiudiHost();
        rendiCal();
        rinfresca();
        serieRendi();
        toast(testoEsito(x, x.fatti.length));
      });
    }
  );
}
/* ---- Eventi del pannello e della testata della lavagna ---- */
{
  const pn = document.getElementById('par-ser'),
    bs = document.getElementById('b-ser');
  const cambio = e => {
    const t = e.target;
    if (t.dataset.sxt != null) serieTipo(+t.dataset.sxt, t.value);
    else if (t.dataset.sxd != null) serieData(+t.dataset.sxd, t.value);
    else if (t.dataset.sxl != null) serieLuogo(+t.dataset.sxl, t.value);
  };
  if (pn) {
    pn.addEventListener('click', e => {
      const v = e.target.closest('[data-sxs]');
      if (v) {
        const se = S.serie,
          q = se.b[+v.dataset.sxs];
        se.sp = se.sp === q ? null : q;
        serieRendi();
        return;
      }
      const x = e.target.closest('[data-sxx]');
      if (x) {
        serieTogli(+x.dataset.sxx);
        return;
      }
      if (e.target.closest('#sx-reset')) serieRicomincia();
      else if (e.target.closest('#sx-sett')) serieSettimane();
      else if (e.target.closest('#sx-avvia')) serieAvvia();
    });
    pn.addEventListener('change', cambio);
  }
  if (bs) {
    bs.addEventListener('click', e => {
      const nv = e.target.closest('[data-scm]');
      if (nv) {
        serCalSposta(+nv.dataset.scm);
        return;
      }
      const d = e.target.closest('[data-cd]');
      if (d) {
        serieCalClick(d.dataset.cd);
        return;
      }
      const v = e.target.closest('[data-sxv]');
      if (v) {
        serieVai(+v.dataset.sxv);
        return;
      }
      if (e.target.closest('#sx-sblocca')) {
        serieSblocca();
        return;
      }
      const x = e.target.closest('[data-sxa]');
      if (x) {
        const a = x.dataset.sxa;
        if (a === 'pri') serieAvanti();
        else if (a === 'ind') serieIndietro();
        else if (a === 'prog') serieProg();
        else if (a === 'rif') sorteggia();
      }
    });
    bs.addEventListener('change', cambio);
  }
}
/* ---- v0.67.3: la serie in corso nel file dati (campo «serie») ----
   Formato: {t, fase, i, blocco, b:[{tipo, data (null se non impostata), luogo (v0.88), mod (v0.91), board, lock, conf}]}, nell'ordine delle righe; t = ultima modifica (ISO). Non si salvano la cronologia di
   annulla/ripeti né la selezione. Una serie interamente pubblicata, o mai modificata (t nullo), non si salva (campo null). Nella fusione tra utenti la serie
   è un blocco unico: vale la parte che l'ha modificata; se l'hanno modificata entrambe, la modifica più recente (una serie pubblicata
   prevale). Gli identificativi passano da unAlias; i sorteggi con fratelli non più nell'elenco si scartano. */
function serOra(t) {
  const d = new Date(t);
  return isNaN(d)
    ? ''
    : `${z2(d.getDate())}/${z2(d.getMonth() + 1)} alle ${z2(d.getHours())}:${z2(d.getMinutes())}`;
}
function serieDati(se, conT) {
  if (!se || !Array.isArray(se.b) || !se.b.length) return null;
  if (se.b.every(p => p.board && p.board.eventoId)) return null;
  const o = {
    fase: se.fase === 'esec' ? 'esec' : 'prog',
    i: se.i || 0,
    blocco: se.blocco == null ? -1 : se.blocco,
    b: se.b.map(p => ({
      tipo: p.tipo,
      data: p.data,
      luogo: p.luogo || '',
      mod: p.mod || '',
      board: p.board || null,
      lock: [...(p.lock || [])],
      conf: !!p.conf
    }))
  };
  return conT ? Object.assign({ t: se.t || null }, o) : o;
}
function serieFile() {
  if (serAttiva()) serSalva();
  return S.serie && S.serie.t ? serieDati(S.serie, true) : null;
} /* una serie mai modificata non si salva */
function serFirma(se) {
  const d = serieDati(se, false);
  return d ? JSON.stringify(d) : '';
}
function serBoardOk(b) {
  return (
    !!b &&
    typeof b === 'object' &&
    Array.isArray(b.cont) &&
    b.cont.length > 0 &&
    b.cont.every(
      c =>
        c &&
        Array.isArray(c.unita) &&
        c.unita.every(u => Array.isArray(u) && u.length && u.every(id => Number.isFinite(id)))
    )
  );
}
/* Normalizzazione di quanto letto dal file (stessa forma di serieDati, così la fusione confronta valori omogenei). */
function normSerie(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.b)) return null;
  const b = x.b
    .filter(p => p && typeof p === 'object')
    .slice(0, SER_MAX)
    .map(p => {
      const dt = /^\d{4}-\d{2}-\d{2}$/.test(String(p.data)) ? String(p.data) : null,
        bd = dt && serBoardOk(p.board) ? JSON.parse(JSON.stringify(p.board)) : null;
      const tp = p.tipo === 'mar' ? 'mar' : 'sab';
      return {
        tipo: tp,
        data: dt,
        /* v0.88: i file precedenti non hanno il luogo: quello predefinito del tipo */
        luogo: typeof p.luogo === 'string' ? p.luogo.trim().slice(0, 200) : serLuogo0(tp),
        /* v0.91: i file precedenti non hanno il modello: quello del tipo */
        mod: /^[a-z0-9-]{2,40}$/i.test(String(p.mod || '')) ? String(p.mod) : '',
        board: bd,
        lock: bd && Array.isArray(p.lock) ? p.lock.filter(k => Number.isFinite(k)) : [],
        conf: !!(bd && p.conf)
      };
    });
  if (!b.length) return null; /* v0.67.4: l'ordine delle righe è dell'utente e si conserva */
  const i = Math.max(0, Math.min(b.length - 1, Math.round(+x.i || 0))),
    bl = Math.max(-1, Math.min(b.length - 1, Math.round(x.blocco == null ? -1 : +x.blocco)));
  return {
    t: typeof x.t === 'string' ? x.t : null,
    fase: x.fase === 'esec' ? 'esec' : 'prog',
    i,
    blocco: Number.isFinite(bl) ? bl : -1,
    b
  };
}
function serieDaDati(d, ripresa) {
  if (!d) return null;
  const se = {
    b: d.b.map(p => ({
      tipo: p.tipo,
      data: p.data,
      luogo: p.luogo || '',
      mod: p.mod || '',
      board: p.board ? JSON.parse(JSON.stringify(p.board)) : null,
      hist: { u: [], r: [] },
      lock: [...p.lock],
      conf: p.conf
    })),
    i: d.i,
    blocco: d.blocco,
    fase: d.fase,
    sp: null,
    t: d.t || null,
    ripresa: !!ripresa
  };
  se.firma = serFirma(se);
  return se;
}
/* Dopo ogni disegno della serie: se è cambiata, aggiorna l'ora dell'ultima modifica e segnala i dati da salvare. */
function serieTocca() {
  const se = S.serie;
  if (!se) return;
  const f = serFirma(se);
  if (f === se.firma) return;
  se.firma = f;
  se.t = new Date().toISOString();
  try {
    aggiornaIndicatore();
  } catch (e) {}
}
/* Identificativi dei fratelli uniti tradotti; i fratelli non più nell'elenco si tolgono dai sorteggi (che restano). Se erano in un
   gruppo estratto, un messaggio indica i sorteggi da controllare. */
function serieVerifica(avvisa) {
  const se = S.serie;
  if (!se || !Array.isArray(se.b)) return 0;
  const m = unAlias(),
    f = id => (m.has(id) ? m.get(id) : id),
    toc = [];
  se.b.forEach((p, j) => {
    if (!p.board) return;
    const b = p.board,
      visti = new Set();
    let tolti = false;
    b.cont.forEach((c, ci) => {
      const gr = ci < b.cont.length - 1;
      c.unita = c.unita
        .map(u =>
          u.map(f).filter(id => {
            const ok = S.byId.has(id) && !visti.has(id);
            if (ok) visti.add(id);
            else if (gr) tolti = true;
            return ok;
          })
        )
        .filter(u => u.length);
      if (c.resp != null && !c.unita.some(u => uk(u) === c.resp)) c.resp = f(c.resp);
      if (c.resp != null && !c.unita.some(u => uk(u) === c.resp))
        c.resp = gr && c.unita.length ? uk(c.unita[0]) : null;
    });
    const chiavi = new Set(b.cont.flatMap(c => c.unita.map(uk)));
    if (Array.isArray(b.univ)) b.univ = [...new Set(b.univ.map(f))].filter(k => chiavi.has(k));
    if (Array.isArray(b.remIds))
      b.remIds = [...new Set(b.remIds.map(f))].filter(id => S.byId.has(id));
    p.lock = [...new Set((p.lock || []).map(f))].filter(k => chiavi.has(k));
    const ok = x => {
      try {
        return boardValido(JSON.parse(x));
      } catch (e) {
        return false;
      }
    };
    p.hist = {
      u: ((p.hist && p.hist.u) || []).filter(ok),
      r: ((p.hist && p.hist.r) || []).filter(ok)
    };
    if (tolti) toc.push(j + 1);
  });
  if (serAttiva()) {
    const p = serCorr();
    if (p) {
      S.board[p.tipo] = p.board;
      S.hist[p.tipo] = p.hist;
      S.lock.clear();
      p.lock.forEach(k => S.lock.add(k));
    }
  }
  if (toc.length && avvisa)
    toast(
      `Fratelli non più nell'elenco tolti anche ${toc.length === 1 ? 'dal sorteggio ' + toc[0] : 'dai sorteggi ' + toc.join(', ')} della serie: controlla i gruppi.`
    );
  serieTocca();
  return toc.length;
}
/* Fusione a tre vie della serie come blocco unico. */
function unisciSerie(b, l, r) {
  b = b || null;
  l = l || null;
  r = r || null;
  if (eqJ(l, r)) return l;
  if (eqJ(l, b)) return r;
  if (eqJ(r, b)) return l;
  if (!l || !r) return null;
  const v = String(r.t || '') > String(l.t || '') ? r : l;
  if (v === r)
    toast(
      'La serie in corso è stata modificata anche su un altro dispositivo: si tiene la versione modificata per ultima.'
    );
  return v;
}
function rimappaSerie(d, mp) {
  if (!d || !mp || !mp.size) return;
  const f = id => (mp.has(id) ? mp.get(id) : id);
  d.b.forEach(p => {
    if (!p.board) return;
    p.board.cont.forEach(c => {
      c.unita = c.unita.map(u => u.map(f));
      if (c.resp != null) c.resp = f(c.resp);
    });
    if (Array.isArray(p.board.univ)) p.board.univ = p.board.univ.map(f);
    p.lock = p.lock.map(f);
  });
}
/* Serie arrivata da un altro dispositivo: se è aperta, si esce e si rientra sulla nuova. */
function serieApplica(d) {
  const att = serAttiva();
  if (att) serieEsci(S.mode);
  S.serie = serieDaDati(d, false);
  if (S.serie) serieVerifica(false);
  if (att && S.serie) {
    serieEntra();
    S.srt = 'ser';
  }
  try {
    aggModoVis();
  } catch (e) {}
}
Object.assign(window.__tesseract, {
  serieRendi,
  serieOrdina,
  serieTogli,
  serieNessuno,
  serieTogliPausa,
  serGiornoNo,
  serInOrdine,
  serProssima,
  azzeraSessione,
  renderTutto,
  init,
  rimuoviPersone,
  serieFile,
  normSerie,
  unisciSerie,
  serieVerifica,
  serieDaDati,
  serieNuova,
  serieEntra,
  serieEsci,
  serieAnalisi,
  serieSorteggia,
  serieVai,
  serieConferma,
  serieIndietro,
  serieSblocca,
  serieTipo,
  serieData,
  serStatoPrima,
  segniSab,
  pubblicaSerieX,
  lavBloccata,
  impostaModo,
  chiediFineCiclo,
  marcaGruppo,
  serieAzzera,
  serPrimoVuoto,
  idCiclo,
  costruisciUnita,
  aggInc,
  serieAvvia,
  serieProg,
  serieRicomincia,
  serieSettimane,
  serSettData,
  serSettCalc,
  serieCalClick,
  serieAvanti,
  serieAggiungi
});
