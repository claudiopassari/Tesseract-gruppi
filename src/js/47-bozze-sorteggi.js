/* ---- v0.78: bozze dei sorteggi. S.bozze nel file dati (campo «bozze»):
   [{id, tipo:'sab'|'mar', titolo, data:'aaaa-mm-gg'|null, cont:[{unita:[[id]], resp}], par, cre, t}].
   Solo identificativi dei fratelli e parametri numerici, mai nomi. Il sorteggio unico e la distribuzione si salvano con
   «Salva in bozza», si riaprono sulla lavagna (S.board[m].bozza = id, solo in memoria) e si pubblicano con il flusso esistente
   (pubblicaDaBoard → apriEvento → pubblicaLista). Più bozze per la stessa data; pubblicandone una, la bozza e le alternative
   per la stessa data e lo stesso incontro si tolgono. La serie resta nel suo campo (S.serie) e compare nell'elenco come riga
   a sé (apri, elimina). Fusione per identificativo con unisciLista (19-sincronizzazione); numeri cambiati per collisione con
   rimappaBozze; fratelli uniti tradotti con unAlias all'apertura. Può essere chiamato prima di essere eseguito (caricaDati):
   solo function e var. ---- */
var BZ_MAX = 200;
function bzNum(x) {
  return typeof x === 'number' && Number.isFinite(x);
}
function normBozzaPar(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const o = {};
  Object.keys(p)
    .sort()
    .forEach(k => {
      const v = p[k];
      if (bzNum(v) || typeof v === 'boolean') o[k] = v;
    });
  return Object.keys(o).length ? o : null;
}
function normBozzaCont(a) {
  if (!Array.isArray(a) || a.length < 2) return null;
  const ok = a.every(
    c =>
      c &&
      Array.isArray(c.unita) &&
      c.unita.every(u => Array.isArray(u) && u.length && u.every(bzNum))
  );
  if (!ok) return null;
  return a.map(c => ({
    unita: c.unita.map(u => u.slice()),
    resp: bzNum(c.resp) ? c.resp : null
  }));
}
function normBozze(a) {
  const visti = new Set(),
    out = [];
  (Array.isArray(a) ? a : []).forEach(z => {
    if (!z || typeof z !== 'object') return;
    const id = String(z.id || '');
    if (!/^[a-z0-9]{4,40}$/i.test(id) || visti.has(id)) return;
    const cont = normBozzaCont(z.cont);
    if (!cont) return;
    visti.add(id);
    out.push({
      id,
      tipo: z.tipo === 'mar' ? 'mar' : 'sab',
      titolo: String(z.titolo || '').slice(0, 80),
      data: /^\d{4}-\d{2}-\d{2}$/.test(String(z.data)) ? String(z.data) : null,
      cont,
      par: normBozzaPar(z.par),
      cre: typeof z.cre === 'string' ? z.cre : null,
      t: typeof z.t === 'string' ? z.t : null
    });
  });
  return out.slice(0, BZ_MAX);
}
function bozzeFile() {
  return normBozze(S.bozze);
}
/* Fratello aggiunto qui con un numero usato anche altrove (fusione): le bozze locali seguono il nuovo numero. */
function rimappaBozze(l, mp) {
  if (!l || !mp || !mp.size) return;
  const f = id => (mp.has(id) ? mp.get(id) : id);
  l.forEach(z => {
    z.cont.forEach(c => {
      c.unita = c.unita.map(u => u.map(f));
      if (c.resp != null) c.resp = f(c.resp);
    });
  });
}
function bozzaTrova(id) {
  return (S.bozze || []).find(z => z.id === id) || null;
}
function bozzeData(k, m) {
  return (S.bozze || []).filter(z => z.data === k && (!m || z.tipo === m));
}
function bozzaNomeTipo(m) {
  return m === 'mar' ? 'Distribuzione' : 'Gruppo unico';
}
function bozzaTitolo0(m, k) {
  return incNome(m) + (k ? ' del ' + dataIt(k) : '');
}
function bozzaProssima(m) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + ((incDow(m) - d.getDay() + 7) % 7 || 7));
  return ymd(d);
}
function bozzaNFratelli(z) {
  return z.cont.slice(0, -1).reduce((a, c) => a + c.unita.flat().length, 0);
}
function bozzaDaBoard(m) {
  const b = S.board[m];
  if (!b) return null;
  return {
    cont: b.cont.map(c => ({
      unita: c.unita.map(u => u.slice()),
      resp: c.resp == null ? null : c.resp
    })),
    par: normBozzaPar(b.par)
  };
}
/* Fratelli uniti tradotti, fratelli non più nell'elenco tolti, fratelli attivi aggiunti dopo messi nell'ultima colonna. */
function bozzaVerifica(z) {
  const al = unAlias(),
    f = id => (al.has(id) ? al.get(id) : id),
    visti = new Set(),
    n = z.cont.length;
  let tolti = 0;
  const cont = z.cont.map((c, ci) => {
    const unita = c.unita
      .map(u =>
        u.map(f).filter(id => {
          const ok = S.byId.has(id) && !visti.has(id);
          if (ok) visti.add(id);
          else if (ci < n - 1) tolti++;
          return ok;
        })
      )
      .filter(u => u.length);
    let resp = c.resp == null ? null : f(c.resp);
    const ur = resp == null ? null : unita.find(u => u.includes(resp));
    if (ur) resp = uk(ur);
    else resp = ci < n - 1 && resp != null && unita.length ? uk(unita[0]) : null;
    return { unita, resp };
  });
  let nuovi = 0;
  costruisciUnita(true, false).forEach(u => {
    if (u.some(id => visti.has(id))) return;
    cont[n - 1].unita.push(u.slice());
    nuovi += u.length;
  });
  return { cont, tolti, nuovi };
}
function bozzaBoard(z) {
  const v = bozzaVerifica(z),
    b = {
      cont: v.cont,
      eventoId: null,
      par: z.par ? JSON.parse(JSON.stringify(z.par)) : null,
      univ: v.cont.flatMap(c => c.unita.map(uk)),
      msg: [],
      bozza: z.id
    };
  return { b, tolti: v.tolti, nuovi: v.nuovi };
}
function bozzeCambiate(desc) {
  if (desc) registra('sorteggio', desc);
  try {
    aggiornaIndicatore();
  } catch (e) {}
  try {
    bozzeAggUI();
  } catch (e) {}
}
function bozzaNuovoId() {
  let id;
  do {
    id = 'bz' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  } while (bozzaTrova(id));
  return id;
}
/* Salva il sorteggio della lavagna m: nuova bozza, oppure aggiorna quella da cui la lavagna è stata aperta (o.id). */
function bozzaSalva(m, o) {
  const d = bozzaDaBoard(m);
  if (!d) return null;
  o = o || {};
  if (!Array.isArray(S.bozze)) S.bozze = [];
  const ora = new Date().toISOString(),
    data = /^\d{4}-\d{2}-\d{2}$/.test(String(o.data)) ? String(o.data) : null,
    titolo =
      String(o.titolo || '')
        .trim()
        .slice(0, 80) || bozzaTitolo0(m, data);
  let z = o.id ? bozzaTrova(o.id) : null;
  if (z) Object.assign(z, { tipo: m, titolo, data, cont: d.cont, par: d.par, t: ora });
  else {
    z = { id: bozzaNuovoId(), tipo: m, titolo, data, cont: d.cont, par: d.par, cre: ora, t: ora };
    S.bozze.push(z);
  }
  S.board[m].bozza = z.id;
  const qd = data ? ' per il ' + dataIt(data) : ' senza data';
  bozzeCambiate(
    `${o.id ? 'Aggiornata' : 'Salvata'} la bozza «${titolo}» (${bozzaNomeTipo(m)}${qd})`
  );
  return z;
}
function bozzaElimina(id, desc) {
  const z = bozzaTrova(id);
  if (!z) return false;
  S.bozze = S.bozze.filter(x => x !== z);
  ['sab', 'mar'].forEach(m => {
    if (S.board[m] && S.board[m].bozza === id) S.board[m].bozza = null;
  });
  bozzeCambiate(desc === false ? '' : desc || `Eliminata la bozza «${z.titolo}»`);
  return true;
}
function bozzaModifica(id, titolo, data) {
  const z = bozzaTrova(id);
  if (!z) return false;
  z.titolo =
    String(titolo || '')
      .trim()
      .slice(0, 80) || z.titolo;
  z.data = /^\d{4}-\d{2}-\d{2}$/.test(String(data)) ? String(data) : null;
  z.t = new Date().toISOString();
  bozzeCambiate(`Modificata la bozza «${z.titolo}» (${z.data ? dataIt(z.data) : 'senza data'})`);
  return true;
}
/* Riapre la bozza sulla lavagna del suo tipo (esce dalla serie se è aperta). */
function bozzaCarica(id) {
  const z = bozzaTrova(id);
  if (!z) return false;
  const r = bozzaBoard(z);
  try {
    mostra('sorteggio');
  } catch (e) {}
  if (S.bzVista) bozzeVista(false);
  impostaModo(z.tipo);
  S.board[z.tipo] = r.b;
  S.hist[z.tipo] = { u: [], r: [] };
  S.lock.clear();
  S.sel = null;
  rendiBoard(z.tipo);
  registra('sorteggio', `Aperta la bozza «${z.titolo}»`);
  const nt = [];
  if (r.tolti) nt.push(`${r.tolti} fratelli non più nell'elenco tolti dai gruppi`);
  if (r.nuovi) nt.push(`${r.nuovi} fratelli aggiunti dopo messi nell'ultima colonna`);
  toast(`Aperta la bozza «${z.titolo}».` + (nt.length ? ' ' + nt.join('; ') + '.' : ''));
  return true;
}
async function bozzaApriUI(id) {
  const z = bozzaTrova(id);
  if (!z) return;
  const b = S.board[z.tipo];
  if (b && b.bozza !== z.id) {
    const ok = await conferma(
      'Aprire la bozza?',
      `Il sorteggio che è sulla lavagna di «${esc(bozzaNomeTipo(z.tipo))}» sarà sostituito dalla bozza «${esc(z.titolo)}». Per conservarlo, prima salvalo in bozza.`,
      'Apri la bozza'
    );
    if (!ok) return;
  }
  chiudiHost();
  bozzaCarica(id);
}
/* Pubblicazione: la bozza si apre sulla lavagna e passa dal flusso consueto, con la data prevista. */
async function bozzaPubblicaUI(id) {
  const z = bozzaTrova(id);
  if (!z) return;
  const alt = z.data ? bozzeData(z.data, z.tipo).filter(x => x !== z) : [];
  if (alt.length) {
    const ok = await conferma(
      'Pubblicare la bozza?',
      `Per il ${esc(dataIt(z.data))} ci sono altre ${alt.length === 1 ? 'una bozza' : alt.length + ' bozze'} di «${esc(incNome(z.tipo))}» (${alt.map(x => '«' + esc(x.titolo) + '»').join(', ')}): dopo la pubblicazione ${alt.length === 1 ? 'sarà eliminata' : 'saranno eliminate'}.`,
      'Continua'
    );
    if (!ok) return;
  }
  chiudiHost();
  if (!bozzaCarica(id)) return;
  pubblicaDaBoard(z.tipo);
}
/* Dopo la pubblicazione dell'evento dalla lavagna aperta da una bozza: si tolgono la bozza e le alternative della stessa data. */
function bozzaPubblicata(m, ev) {
  const b = S.board[m],
    z = b && b.bozza ? bozzaTrova(b.bozza) : null;
  if (!z) return 0;
  const k = ev && ev.inizio ? String(ev.inizio).slice(0, 10) : z.data,
    via = new Set([z.id]);
  if (z.data) bozzeData(z.data, z.tipo).forEach(x => via.add(x.id));
  S.bozze = S.bozze.filter(x => !via.has(x.id));
  ['sab', 'mar'].forEach(q => {
    if (S.board[q] && via.has(S.board[q].bozza)) S.board[q].bozza = null;
  });
  const al = via.size - 1;
  bozzeCambiate(
    `Pubblicata la bozza «${z.titolo}»${k ? ' il ' + dataIt(k) : ''}` +
      (al
        ? `; ${al === 1 ? 'eliminata 1 bozza alternativa' : 'eliminate ' + al + ' bozze alternative'}`
        : '')
  );
  return via.size;
}
function bozzaDlgSalva(m) {
  if (!S.board[m]) return;
  const b = S.board[m],
    z = b.bozza ? bozzaTrova(b.bozza) : null,
    data = z ? z.data || '' : bozzaProssima(m),
    tit = z ? z.titolo : bozzaTitolo0(m, data);
  const bott = z
    ? `<button class="btn" type="button" data-x>Annulla</button><button class="btn" type="button" id="bz-nuova">Salva come nuova</button><button class="btn pri" type="button" id="bz-ok">Aggiorna la bozza</button>`
    : `<button class="btn" type="button" data-x>Annulla</button><button class="btn pri" type="button" id="bz-ok">Salva in bozza</button>`;
  modale(
    `<h2>${z ? 'Aggiorna la bozza' : 'Salva in bozza'}</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">${esc(bozzaNomeTipo(m))}: i gruppi restano nel file della comunità e si possono riaprire, discutere e pubblicare dopo, anche da un altro dispositivo. Nel file si salvano solo gli identificativi dei fratelli.</p>
    <div class="fld"><label for="bz-tit">Nome</label><input type="text" id="bz-tit" maxlength="80" value="${esc(tit)}" autofocus></div>
    <div class="fld"><label for="bz-data">Data prevista</label><input type="date" id="bz-data" value="${esc(data)}"></div>
    <div class="mut" style="font-size:.78rem;margin-bottom:var(--sp3)">La data si può lasciare vuota. Per la stessa data si possono tenere più bozze da confrontare: se ne pubblica una sola.</div>
    <div class="row" style="justify-content:flex-end">${bott}</div>`,
    h => {
      const fai = nuova => {
        const r = bozzaSalva(m, {
          id: nuova || !z ? null : z.id,
          titolo: $('#bz-tit', h).value,
          data: $('#bz-data', h).value
        });
        chiudiHost();
        if (r) toast(`Bozza «${r.titolo}» salvata.`);
      };
      $('#bz-ok', h).addEventListener('click', () => fai(false));
      const nv = $('#bz-nuova', h);
      if (nv) nv.addEventListener('click', () => fai(true));
      $('#bz-tit', h).addEventListener('keydown', e => {
        if (e.key === 'Enter') fai(false);
      });
    }
  );
}
function bozzaDlgModifica(id) {
  const z = bozzaTrova(id);
  if (!z) return;
  modale(
    `<h2>Rinomina o cambia la data</h2>
    <div class="fld"><label for="bz-tit">Nome</label><input type="text" id="bz-tit" maxlength="80" value="${esc(z.titolo)}" autofocus></div>
    <div class="fld"><label for="bz-data">Data prevista</label><input type="date" id="bz-data" value="${esc(z.data || '')}"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" type="button" id="bz-x">Annulla</button><button class="btn pri" type="button" id="bz-ok">Salva</button></div>`,
    h => {
      $('#bz-x', h).addEventListener('click', chiudiHost);
      $('#bz-ok', h).addEventListener('click', () => {
        bozzaModifica(id, $('#bz-tit', h).value, $('#bz-data', h).value);
        chiudiHost();
      });
    }
  );
}
/* ---- v0.81: scheda «Bozze» del Sorteggio. Non è un tipo di sorteggio: S.bzVista (solo in memoria) nasconde
   parametri, lavagna e comandi (classe .bzv su #p-sorteggio) e mostra #bz-pag; S.mode resta quello della lavagna.
   Filtri in BZV, solo in memoria. Card raggruppate per data e incontro: le alternative hanno la lettera A, B, C. ---- */
var BZV = null;
function bzv() {
  if (!BZV) BZV = { tipo: 'tutte', passate: false, data: null, evid: null };
  return BZV;
}
function bozzeVista(on, o) {
  S.bzVista = !!on;
  const v = bzv();
  if (on) {
    o = o || {};
    v.data = o.data || null;
    v.evid = o.id || null;
    if (v.data && v.tipo === 'ser') v.tipo = 'tutte';
  }
  try {
    chiudiPop();
  } catch (e) {}
  $('#p-sorteggio').classList.toggle('bzv', S.bzVista);
  $('#bz-pag').hidden = !S.bzVista;
  aggModoVis();
  if (S.bzVista) bozzePagRendi();
  bozzaFasciaAgg();
}
/* Dashboard, Calendario e altri rimandi: apre la scheda, eventualmente limitata a una data. */
function bozzeElenco(o) {
  try {
    chiudiHost();
  } catch (e) {}
  mostra('sorteggio');
  bozzeVista(true, o);
}
function bozzaGruppi(z) {
  return bozzaVerifica(z).cont.slice(0, -1);
}
function bozzaStruttura(z) {
  const g = bozzaGruppi(z);
  if (z.tipo === 'sab') return { tipo: 'sabato', unita: g[0] ? g[0].unita : [] };
  return { tipo: 'martedi', gruppi: g.map(c => ({ unita: c.unita, resp: c.resp })) };
}
function bozzaNonAttivi(z) {
  const att = new Set(costruisciUnita(true, false).flat());
  return bozzaGruppi(z).reduce(
    (a, c) => a + c.unita.flat().filter(id => S.byId.has(id) && !att.has(id)).length,
    0
  );
}
function bozzaDataLunga(k) {
  const s = new Date(k + 'T12:00:00').toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function bozzaOra(t) {
  if (!t) return '';
  const d = new Date(t);
  return isNaN(d) ? '' : dataIt(ymd(d)) + ' ' + z2(d.getHours()) + ':' + z2(d.getMinutes());
}
function bozzaRiepilogo(z, gr) {
  const nf = c => c.unita.flat().length;
  if (z.tipo === 'sab') {
    const c = gr[0] || { unita: [] };
    return `<div>Gruppo unico: ${nf(c)} fratelli (${c.unita.length} tra coppie e singoli)</div>`;
  }
  return gr
    .map((c, i) => {
      const r = c.unita.find(u => uk(u) === c.resp);
      return `<div>Gruppo ${i + 1} · ${nf(c)} fratelli${r ? ' · ref. ' + esc(unitLabel(r)) : ''}</div>`;
    })
    .join('');
}
function bozzaDettaglio(z, gr) {
  return gr
    .map((c, i) => {
      const tit = z.tipo === 'sab' ? 'Gruppo unico' : 'Gruppo ' + (i + 1);
      const li = c.unita
        .map(
          u =>
            `<li>${esc(unitLabel(u))}${uk(u) === c.resp && z.tipo === 'mar' ? ' <span class="mut">(ref.)</span>' : ''}</li>`
        )
        .join('');
      return `<div class="bz-g"><b>${tit}</b><ul>${li}</ul></div>`;
    })
    .join('');
}
function bozzaCard(z, lettera) {
  const gr = bozzaGruppi(z),
    v = bozzaVerifica(z),
    na = bozzaNonAttivi(z),
    nf = bozzaNFratelli(z),
    q = z.data ? dataIt(z.data) : 'senza data',
    ng = z.tipo === 'mar' ? ` · ${gr.length} gruppi` : '',
    mo = bozzaOra(z.t),
    av = [];
  if (v.tolti) av.push(`${v.tolti} non più nell'elenco`);
  if (na) av.push(`${na} non più attivi`);
  const ev = bzv().evid === z.id ? ' evid' : '';
  return `<article class="bz-r${ev}" data-bz="${esc(z.id)}"><div class="bz-tt"><span class="bz-sig bz-${z.tipo}" title="${esc(incNome(z.tipo))}">${esc(incSig(z.tipo))}</span><b>${esc(z.titolo)}</b>${lettera ? `<span class="bz-alt" title="Alternative per la stessa data: se ne pubblica una">Alternativa ${lettera}</span>` : ''}</div>
    <div class="mut bz-meta">${esc(bozzaNomeTipo(z.tipo))} · ${esc(q)} · ${nf} fratelli${ng}${mo ? ' · modificata il ' + esc(mo) : ''}</div>
    ${av.length ? `<div class="bz-avv">${ic('info', 's')}<span>${esc(av.join('; '))}: all'apertura si tolgono dai gruppi.</span></div>` : ''}
    <div class="bz-ries">${bozzaRiepilogo(z, gr)}</div>
    <details class="bz-det"><summary>Mostra i fratelli</summary><div class="bz-gs">${bozzaDettaglio(z, gr)}</div></details>
    <div class="bz-az"><button class="btn sm pri" type="button" data-bza="apri">Apri sulla lavagna</button><button class="btn sm" type="button" data-bza="pub">${ic('send', 's')}Pubblica…</button><button class="btn sm" type="button" data-bza="altro" aria-haspopup="menu" aria-label="Altri comandi della bozza" title="Altri comandi">${ic('more', 's')}</button></div></article>`;
}
function bozzaSerieCard() {
  const se = S.serie;
  if (!se || !se.t || !Array.isArray(se.b)) return '';
  const est = se.b.filter(p => p.board).length,
    pub = se.b.filter(
      p => p.board && p.board.eventoId && S.eventi.some(e => e.id === p.board.eventoId)
    ).length,
    dd = se.b
      .map(p => p.data)
      .filter(Boolean)
      .sort(),
    per = dd.length ? ` · dal ${dataIt(dd[0])} al ${dataIt(dd[dd.length - 1])}` : '';
  return `<article class="bz-r bz-ser"><div class="bz-tt"><span class="bz-sig bz-ser-s">S</span><b>Serie in corso</b></div>
    <div class="mut bz-meta">${se.b.length} sorteggi, ${est} estratti, ${pub} pubblicati${per}</div>
    <div class="bz-ries"><div>Salvata nel file da sola; si pubblica riga per riga dalla serie.</div></div>
    <div class="bz-az"><button class="btn sm pri" type="button" data-bzs="apri">Apri la serie</button><button class="btn sm" type="button" data-bzs="del">${ic('trash', 's')}Elimina</button></div></article>`;
}
function bozzeGruppiData(l) {
  const mp = new Map();
  l.forEach(z => {
    const k = z.data ? z.data + '|' + z.tipo : 'nd|' + z.id;
    if (!mp.has(k)) mp.set(k, []);
    mp.get(k).push(z);
  });
  mp.forEach(a => a.sort((x, y) => String(x.cre || '').localeCompare(String(y.cre || ''))));
  return [...mp.entries()].map(([k, a]) => ({ k, data: a[0].data, tipo: a[0].tipo, a }));
}
function bozzeSezione(tit, gs, cls) {
  if (!gs.length) return '';
  const g = x => {
    const multi = x.a.length > 1,
      tt = x.data
        ? `<div class="bz-gh"><b>${esc(bozzaDataLunga(x.data))}</b> · ${esc(incNome(x.tipo))}${multi ? ` <span class="mut">· ${x.a.length} alternative, se ne pubblica una</span><button class="btn sm" type="button" data-bzc="${esc(x.k)}">Confronta</button>` : ''}</div>`
        : '';
    return `<div class="bz-grp">${tt}<div class="bz-cards">${x.a.map((z, i) => bozzaCard(z, multi ? 'ABCDEFGHIJ'[i] || String(i + 1) : '')).join('')}</div></div>`;
  };
  return `<section class="bz-sez${cls ? ' ' + cls : ''}"><h3>${esc(tit)}</h3>${gs.map(g).join('')}</section>`;
}
function bozzePagRendi() {
  const pag = $('#bz-pag');
  if (!pag || !S.bzVista) return;
  const v = bzv(),
    oggi = ymd(new Date()),
    l = (S.bozze || []).filter(
      z => (v.tipo === 'tutte' || v.tipo === z.tipo) && (!v.data || z.data === v.data)
    ),
    gs = bozzeGruppiData(v.tipo === 'ser' ? [] : l),
    pro = gs.filter(x => x.data && x.data >= oggi).sort((a, b) => a.k.localeCompare(b.k)),
    nd = gs.filter(x => !x.data),
    pas = gs.filter(x => x.data && x.data < oggi).sort((a, b) => b.k.localeCompare(a.k)),
    ser = !v.data && (v.tipo === 'tutte' || v.tipo === 'ser') ? bozzaSerieCard() : '',
    mostraPas = v.passate || !!v.data;
  const f = [
    ['tutte', 'Tutte'],
    ['sab', incNome('sab')],
    ['mar', incNome('mar')],
    ['ser', 'Delle serie']
  ]
    .map(
      ([k, t]) =>
        `<button type="button" data-bzf="${k}" class="${v.tipo === k ? 'on' : ''}">${esc(t)}</button>`
    )
    .join('');
  let corpo =
    (ser
      ? `<section class="bz-sez"><h3>Serie</h3><div class="bz-cards">${ser}</div></section>`
      : '') +
    bozzeSezione('Prossime', pro) +
    bozzeSezione('Senza data', nd) +
    (mostraPas ? bozzeSezione('Passate', pas, 'bz-pas') : '');
  if (!corpo)
    corpo = `<div class="card vuoto">${ic('doc')}${v.data || v.tipo !== 'tutte' || (pas.length && !mostraPas) ? 'Nessuna bozza con questi filtri.' : 'Nessuna bozza salvata.'}<br><span style="font-size:.85rem">Dopo un sorteggio, «Salva in bozza» lo conserva nel file della comunità: qui si riapre, si confronta con le alternative e si pubblica.</span></div>`;
  pag.innerHTML = `<div class="bz-bar"><div class="seg sm" id="bz-f" role="group" aria-label="Tipo di bozza">${f}</div><label class="bz-chk"><input type="checkbox" id="bz-pas"${mostraPas ? ' checked' : ''}${v.data ? ' disabled' : ''}>Mostra le passate${pas.length && !mostraPas ? ` (${pas.reduce((n, x) => n + x.a.length, 0)})` : ''}</label>${v.data ? `<button class="chip on" type="button" id="bz-tutte" title="Mostra tutte le date">Solo il ${esc(dataIt(v.data))} ×</button>` : ''}<span class="mut bz-nota">Pubblicando una bozza, le alternative per la stessa data e lo stesso incontro si eliminano.</span></div><div class="bz-l">${corpo}</div>`;
  const e = pag.querySelector('.bz-r.evid');
  if (e) e.scrollIntoView({ block: 'nearest' });
}
function bozzaDuplica(id) {
  const z = bozzaTrova(id);
  if (!z) return null;
  const ora = new Date().toISOString(),
    c = JSON.parse(JSON.stringify(z));
  Object.assign(c, {
    id: bozzaNuovoId(),
    titolo: (z.titolo.slice(0, 72) + ' (copia)').slice(0, 80),
    cre: ora,
    t: ora
  });
  S.bozze.push(c);
  bozzeCambiate(`Duplicata la bozza «${z.titolo}»`);
  return c;
}
function bozzaTesto(id) {
  const z = bozzaTrova(id);
  return z ? testoStruttura(bozzaStruttura(z), null, true) : '';
}
function bozzaModelloPdf(z) {
  const gr = bozzaGruppi(z),
    body = [];
  gr.forEach((c, i) => {
    body.push({ g: z.tipo === 'sab' ? 'Gruppo unico' : 'Gruppo ' + (i + 1) });
    c.unita.forEach(u =>
      body.push([unitLabel(u), z.tipo === 'mar' && uk(u) === c.resp ? 'sì' : ''])
    );
  });
  return {
    titolo: z.titolo,
    sotto: `${bozzaNomeTipo(z.tipo)} · ${z.data ? dataIt(z.data) : 'senza data'} · ${bozzaNFratelli(z)} fratelli · bozza non pubblicata`,
    head: ['Fratelli', 'Referente'],
    w: [82, 18],
    orient: 'p',
    body
  };
}
function bozzaPdf(id) {
  const z = bozzaTrova(id);
  if (!z) return;
  const nome = String(z.titolo)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  creaDoc(bozzaModelloPdf(z), `tesseract-bozza-${nome || 'sorteggio'}-${bollo()}.pdf`);
}
async function bozzaEliminaUI(id) {
  const z = bozzaTrova(id);
  if (!z) return;
  const ok = await conferma(
    'Eliminare la bozza?',
    `La bozza «${esc(z.titolo)}» sarà eliminata dal file della comunità.`,
    'Elimina'
  );
  if (ok) bozzaElimina(id);
}
function bozzaAltro(id, anchor) {
  const v = [
    ['mod', 'Rinomina o cambia la data'],
    ['dup', 'Duplica'],
    ['txt', 'Copia il testo dei gruppi'],
    ['pdf', 'PDF della bozza'],
    ['del', 'Elimina']
  ];
  const p = nuovoPop(
    v.map(([k, t]) => `<button type="button" data-bzm="${k}">${esc(t)}</button>`).join(''),
    anchor,
    'alt'
  );
  p.addEventListener('click', ev => {
    const b = ev.target.closest('[data-bzm]');
    if (!b) return;
    chiudiPop();
    const k = b.dataset.bzm;
    if (k === 'mod') bozzaDlgModifica(id);
    else if (k === 'dup') bozzaDuplica(id);
    else if (k === 'txt')
      copiaTesto(bozzaTesto(id), 'Testo dei gruppi copiato: incollalo in un messaggio.');
    else if (k === 'pdf') bozzaPdf(id);
    else if (k === 'del') bozzaEliminaUI(id);
  });
}
/* Confronto semplice delle alternative: chi è in una sola, chi cambia compagni di gruppo, referente diverso. */
function bozzeConfronto(l) {
  const alt = l.map(z => {
    const gr = bozzaGruppi(z),
      gi = new Map();
    gr.forEach((c, i) => c.unita.flat().forEach(id => gi.set(id, i)));
    const comp = id => {
      const c = gr[gi.get(id)];
      return c
        ? c.unita
            .flat()
            .filter(x => x !== id)
            .sort((a, b) => a - b)
            .join(',')
        : '';
    };
    const resp = new Set(gr.map(c => c.resp).filter(x => x != null));
    return { z, gr, gi, comp, resp };
  });
  const tutti = new Set(alt.flatMap(a => [...a.gi.keys()])),
    comuni = [...tutti].filter(id => alt.every(a => a.gi.has(id)));
  const segno = (a, id) => {
    if (!alt.every(b => b.gi.has(id))) return 'solo';
    if (a.z.tipo === 'mar' && !alt.every(b => b.comp(id) === a.comp(id))) return 'cambia';
    return '';
  };
  const col = a =>
    a.gr
      .map((c, i) => {
        const li = c.unita
          .map(u => {
            const s = u.map(id => segno(a, id)).find(Boolean) || '',
              rd = a.z.tipo === 'mar' && uk(u) === c.resp,
              rx = rd && !alt.every(b => b.resp.has(uk(u)));
            return `<li class="${s ? 'bz-' + s : ''}${rx ? ' bz-rx' : ''}">${esc(unitLabel(u))}${rd ? ' <span class="mut">(ref.)</span>' : ''}</li>`;
          })
          .join('');
        return `<div class="bz-g"><b>${a.z.tipo === 'sab' ? 'Gruppo unico' : 'Gruppo ' + (i + 1)}</b><ul>${li}</ul></div>`;
      })
      .join('');
  return {
    comuni: comuni.length,
    diversi: tutti.size - comuni.length,
    html: alt
      .map(
        (a, i) =>
          `<div class="bz-cc"><h3>${'ABCDEFGHIJ'[i] || i + 1} · ${esc(a.z.titolo)}</h3>${col(a)}</div>`
      )
      .join('')
  };
}
function bozzeConfrontaUI(k) {
  const [data, tipo] = String(k).split('|'),
    l = bozzeData(data, tipo).sort((x, y) =>
      String(x.cre || '').localeCompare(String(y.cre || ''))
    );
  if (l.length < 2) return;
  const r = bozzeConfronto(l);
  modale(
    `<h2>Confronto delle alternative · ${esc(dataIt(data))}</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">${esc(incNome(tipo))}: ${r.comuni} fratelli in tutte le alternative, ${r.diversi} solo in alcune. <span class="bz-leg bz-solo">non in tutte</span>${tipo === 'mar' ? ' <span class="bz-leg bz-cambia">compagni di gruppo diversi</span> <span class="bz-leg bz-rx">referente solo qui</span>' : ''}</p>
    <div class="bz-cfr">${r.html}</div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn pri" type="button" data-x>Chiudi</button></div>`,
    h => h.querySelector('.modal').classList.add('bz-cfm')
  );
}
async function bozzaSerieElimina() {
  const ok = await conferma(
    'Eliminare la serie?',
    'La serie in corso, con i sorteggi già estratti e non pubblicati, sarà eliminata dal file della comunità. Gli eventi già pubblicati restano nel calendario.',
    'Elimina la serie'
  );
  if (ok) {
    if (serAttiva()) impostaModo('sab');
    S.serie = null;
    bozzeCambiate('Eliminata la serie in corso');
  }
}
/* Fascia sulla lavagna aperta da una bozza. */
function bozzaFasciaAgg() {
  const f = document.getElementById('bz-fas');
  if (!f) return;
  const b = !serAttiva() && S.board ? S.board[S.mode] : null,
    z = b && b.bozza ? bozzaTrova(b.bozza) : null;
  f.hidden = !z;
  if (!z) return;
  f.innerHTML = `${ic('doc', 's')}<span>Bozza aperta: <b>${esc(z.titolo)}</b> (${esc(z.data ? dataIt(z.data) : 'senza data')}). Le modifiche alla lavagna restano fuori dalla bozza finché non la aggiorni.</span><button class="btn sm" type="button" id="bz-fas-agg">Aggiorna la bozza</button><button class="btn sm" type="button" id="bz-fas-tor">Torna alle bozze</button>`;
}
$('#bz-fas').addEventListener('click', e => {
  if (e.target.closest('#bz-fas-agg')) bozzaDlgSalva(S.mode);
  else if (e.target.closest('#bz-fas-tor')) {
    const b = S.board[S.mode];
    bozzeVista(true, { id: b && b.bozza });
  }
});
$('#bz-pag').addEventListener('change', e => {
  if (e.target.id === 'bz-pas') {
    bzv().passate = e.target.checked;
    bozzePagRendi();
  }
});
$('#bz-pag').addEventListener('click', e => {
  const v = bzv(),
    f = e.target.closest('[data-bzf]');
  if (f) {
    v.tipo = f.dataset.bzf;
    bozzePagRendi();
    return;
  }
  if (e.target.closest('#bz-tutte')) {
    v.data = null;
    bozzePagRendi();
    return;
  }
  const c = e.target.closest('[data-bzc]');
  if (c) {
    bozzeConfrontaUI(c.dataset.bzc);
    return;
  }
  const s = e.target.closest('[data-bzs]');
  if (s) {
    if (s.dataset.bzs === 'apri') {
      bozzeVista(false);
      impostaModo('ser');
    } else bozzaSerieElimina();
    return;
  }
  const a = e.target.closest('[data-bza]'),
    r = e.target.closest('[data-bz]');
  if (!a || !r) return;
  const id = r.dataset.bz;
  if (!bozzaTrova(id)) return;
  v.evid = id;
  const k = a.dataset.bza;
  if (k === 'apri') bozzaApriUI(id);
  else if (k === 'pub') bozzaPubblicaUI(id);
  else if (k === 'altro') bozzaAltro(id, a);
  else if (k === 'mod') bozzaDlgModifica(id);
  else if (k === 'del') bozzaEliminaUI(id);
});
/* Pulsanti della lavagna e numero delle bozze. */
function bozzeContaUI() {
  const n = (S.bozze || []).length + (S.serie && S.serie.t ? 1 : 0),
    c = document.getElementById('b-bozze-n');
  if (c) c.textContent = n ? String(n) : '';
  bozzaFasciaAgg();
}
function bozzeAggUI() {
  bozzeContaUI();
  try {
    if (S.tab === 'sorteggio' && S.bzVista) bozzePagRendi();
  } catch (e) {}
  try {
    if (S.tab === 'calendario') rendiCal();
  } catch (e) {}
  try {
    if (S.tab === 'dashboard') dsRendi();
  } catch (e) {}
}
$('#b-bozza').addEventListener('click', () => bozzaDlgSalva(S.mode));
Object.assign(window.__tesseract, {
  normBozze,
  bozzeFile,
  bozzaSalva,
  bozzaCarica,
  bozzaElimina,
  bozzaModifica,
  bozzaPubblicata,
  bozzaVerifica,
  bozzeData,
  bozzeElenco,
  bozzeVista,
  bozzaDuplica,
  bozzaTesto,
  bozzaModelloPdf,
  bozzeConfronto,
  bozzeConfrontaUI,
  bozzaDlgSalva,
  bozzaPubblicaUI,
  rimappaBozze
});
