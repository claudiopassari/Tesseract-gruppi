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
      $('#bz-x', h).addEventListener('click', () => bozzeElenco());
      $('#bz-ok', h).addEventListener('click', () => {
        bozzaModifica(id, $('#bz-tit', h).value, $('#bz-data', h).value);
        bozzeElenco();
      });
    }
  );
}
function bozzaSerieRiga() {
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
  return `<div class="cdr bz-r bz-ser"><div><b>Serie in corso</b> <span class="mut">(${se.b.length} sorteggi, ${est} estratti, ${pub} pubblicati${per})</span><small class="mut">Salvata nel file da sola; si pubblica riga per riga dalla serie.</small></div><div class="bz-az"><button class="btn sm" type="button" data-bzs="apri">Apri</button><button class="btn sm gh" type="button" data-bzs="del" title="Elimina la serie" aria-label="Elimina la serie">${ic('trash', 's')}</button></div></div>`;
}
function bozzaRiga(z) {
  const alt = z.data ? bozzeData(z.data, z.tipo).length - 1 : 0,
    v = bozzaVerifica(z),
    nf = bozzaNFratelli(z),
    q = z.data ? dataIt(z.data) : 'senza data',
    gr = z.tipo === 'mar' ? ` · ${z.cont.length - 1} gruppi` : '';
  return `<div class="cdr bz-r" data-bz="${esc(z.id)}"><div><b>${esc(z.titolo)}</b> <span class="mut">${esc(bozzaNomeTipo(z.tipo))} · ${esc(q)} · ${nf} fratelli${gr}</span>${alt ? ` <span class="bz-alt" title="Altre bozze per la stessa data: se ne pubblica una sola">${alt === 1 ? '1 alternativa' : alt + ' alternative'}</span>` : ''}${v.tolti ? ` <span class="bz-alt">${v.tolti} non più nell'elenco</span>` : ''}<small class="mut">Salvata il ${esc(dataIt(z.t || z.cre || ''))}</small></div><div class="bz-az"><button class="btn sm" type="button" data-bza="apri">Apri</button><button class="btn sm" type="button" data-bza="mod">Rinomina…</button><button class="btn sm dk" type="button" data-bza="pub">Pubblica</button><button class="btn sm gh" type="button" data-bza="del" title="Elimina la bozza" aria-label="Elimina la bozza">${ic('trash', 's')}</button></div></div>`;
}
/* Elenco delle bozze; o.data limita a una data (Dashboard, Calendario). */
function bozzeElenco(o) {
  o = o || {};
  const tutte = (S.bozze || [])
    .filter(z => !o.data || z.data === o.data)
    .sort(
      (a, b) =>
        (a.data || '9999').localeCompare(b.data || '9999') ||
        String(a.cre || '').localeCompare(String(b.cre || ''))
    );
  const ser = o.data ? '' : bozzaSerieRiga(),
    vuoto = !tutte.length && !ser;
  modale(
    `<h2>Bozze dei sorteggi${o.data ? ' · ' + esc(dataIt(o.data)) : ''}</h2>
    <div class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Sorteggi salvati per discuterne e pubblicarli dopo. Pubblicando una bozza, le altre per la stessa data e lo stesso incontro si eliminano.</div>
    <div class="cands bz-l">${vuoto ? '<div class="mut" style="padding:var(--sp2) 0">Nessuna bozza. Dopo un sorteggio, «Salva in bozza» la conserva nel file della comunità.</div>' : ser + tutte.map(bozzaRiga).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)">${o.data ? '<button class="btn" type="button" id="bz-tutte">Tutte le bozze</button>' : ''}<button class="btn pri" type="button" data-x>Chiudi</button></div>`,
    h => {
      const tt = $('#bz-tutte', h);
      if (tt) tt.addEventListener('click', () => bozzeElenco());
      $('.bz-l', h).addEventListener('click', async e => {
        const s = e.target.closest('[data-bzs]');
        if (s) {
          if (s.dataset.bzs === 'apri') {
            chiudiHost();
            mostra('sorteggio');
            impostaModo('ser');
          } else bozzaSerieElimina();
          return;
        }
        const a = e.target.closest('[data-bza]'),
          r = e.target.closest('[data-bz]');
        if (!a || !r) return;
        const id = r.dataset.bz,
          z = bozzaTrova(id);
        if (!z) return;
        const k = a.dataset.bza;
        if (k === 'apri') bozzaApriUI(id);
        else if (k === 'mod') bozzaDlgModifica(id);
        else if (k === 'pub') bozzaPubblicaUI(id);
        else if (k === 'del') {
          const ok = await conferma(
            'Eliminare la bozza?',
            `La bozza «${esc(z.titolo)}» sarà eliminata dal file della comunità.`,
            'Elimina'
          );
          if (ok) bozzaElimina(id);
          bozzeElenco(o);
        }
      });
    }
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
  bozzeElenco();
}
/* Pulsanti della lavagna e numero delle bozze. */
function bozzeContaUI() {
  const n = (S.bozze || []).length + (S.serie && S.serie.t ? 1 : 0),
    c = document.getElementById('b-bozze-n');
  if (c) c.textContent = n ? String(n) : '';
}
function bozzeAggUI() {
  bozzeContaUI();
  try {
    if (S.tab === 'calendario') rendiCal();
  } catch (e) {}
  try {
    if (S.tab === 'dashboard') dsRendi();
  } catch (e) {}
}
$('#b-bozza').addEventListener('click', () => bozzaDlgSalva(S.mode));
$('#b-bozze').addEventListener('click', () => bozzeElenco());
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
  bozzaDlgSalva,
  bozzaPubblicaUI,
  rimappaBozze
});
