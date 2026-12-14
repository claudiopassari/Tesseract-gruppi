/* ---- v0.82: giorni senza incontro (pause). S.pause nel file dati (campo «pause»):
   [{id, t:'sab'|'mar'|'ent', da:'aaaa-mm-gg', a:'aaaa-mm-gg', m:'motivo', cre}].
   Ogni giorno d'incontro si presume da programmare; una pausa è l'eccezione: la data non è scoperta (dsStato 'ni'),
   niente «Da fare» né allerta. Un evento in calendario prevale sulla pausa. Le pause non si pubblicano su Google.
   Fusione per identificativo con unisciLista. Solo function e var: chiamato da caricaDati prima di essere eseguito. ---- */
var PAUSE_MAX = 300;
function normPause(a) {
  const ok = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s)),
    visti = new Set(),
    out = [];
  (Array.isArray(a) ? a : []).forEach(p => {
    if (!p || typeof p !== 'object') return;
    const id = String(p.id || '');
    if (!/^[a-z0-9]{4,40}$/i.test(id) || visti.has(id) || !ok(p.da)) return;
    let da = String(p.da),
      fi = ok(p.a) ? String(p.a) : da;
    if (fi < da) [da, fi] = [fi, da];
    visti.add(id);
    out.push({
      id,
      t: ['sab', 'mar', 'ent'].includes(p.t) ? p.t : 'ent',
      da,
      a: fi,
      m: String(p.m || '').slice(0, 120),
      cre: typeof p.cre === 'string' ? p.cre : null
    });
  });
  return out.slice(0, PAUSE_MAX);
}
function pauseFile() {
  return normPause(S.pause);
}
function pausaDi(m, k) {
  return (S.pause || []).find(p => (p.t === m || p.t === 'ent') && p.da <= k && k <= p.a) || null;
}
function pausaTipoNome(t) {
  return t === 'ent' ? incNome('sab') + ' e ' + incNome('mar') : incNome(t);
}
function pausaPeriodo(p) {
  return p.da === p.a ? dataIt(p.da) : 'dal ' + dataIt(p.da) + ' al ' + dataIt(p.a);
}
function pausaNuovoId() {
  let id;
  do {
    id = 'pa' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  } while ((S.pause || []).some(p => p.id === id));
  return id;
}
function pausaAggiorna(desc) {
  modificato(desc);
  try {
    if (S.tab === 'calendario') rendiCal();
  } catch (e) {}
  try {
    if (S.tab === 'dashboard') dsRendi();
  } catch (e) {}
  try {
    aggiornaIndicatore();
  } catch (e) {}
}
function pausaSalva(o) {
  if (!Array.isArray(S.pause)) S.pause = [];
  const n = normPause([Object.assign({}, o, { id: o.id || pausaNuovoId() })])[0];
  if (!n) return null;
  const i = S.pause.findIndex(p => p.id === n.id);
  if (i >= 0) {
    n.cre = S.pause[i].cre;
    S.pause[i] = n;
  } else {
    n.cre = new Date().toISOString();
    S.pause.push(n);
  }
  pausaAggiorna(
    `${i >= 0 ? 'Modificato' : 'Segnato'} «nessun incontro» (${pausaTipoNome(n.t)}, ${pausaPeriodo(n)})${n.m ? ': ' + n.m : ''}`
  );
  return n;
}
function pausaElimina(id) {
  const p = (S.pause || []).find(x => x.id === id);
  if (!p) return false;
  S.pause = S.pause.filter(x => x !== p);
  pausaAggiorna(`Tolto «nessun incontro» (${pausaTipoNome(p.t)}, ${pausaPeriodo(p)})`);
  return true;
}
/* Finestra: nuova pausa (o.k data, o.m tipo) o modifica (o.id). */
function pausaDlg(o) {
  o = o || {};
  const p = o.id ? (S.pause || []).find(x => x.id === o.id) : null,
    t = p ? p.t : o.m || 'ent',
    da = p ? p.da : o.k || ymd(new Date()),
    fi = p ? p.a : o.k || da;
  const opz = [
    ['sab', incNome('sab')],
    ['mar', incNome('mar')],
    ['ent', 'Entrambi']
  ]
    .map(
      ([v, n]) =>
        `<button type="button" data-pt="${v}" class="${v === t ? 'on' : ''}">${esc(n)}</button>`
    )
    .join('');
  modale(
    `<h2>${p ? 'Modifica «nessun incontro»' : 'Nessun incontro'}</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Ogni giorno d'incontro si considera da programmare. Qui si segnano le eccezioni: una data o un periodo (per esempio le vacanze) in cui l'incontro non c'è. Niente avvisi né «Da fare» per quelle date; non si pubblica nulla su Google.</p>
    <div class="fld"><label>Incontro</label><div class="seg sm" id="pa-t" role="group" aria-label="Incontro">${opz}</div></div>
    <div class="inl"><div class="fld"><label for="pa-da">Dal</label><input type="date" id="pa-da" value="${esc(da)}"></div><div class="fld"><label for="pa-a">Al (compreso)</label><input type="date" id="pa-a" value="${esc(fi)}"></div></div>
    <div class="fld"><label for="pa-m">Motivo (facoltativo)</label><input type="text" id="pa-m" maxlength="120" placeholder="es. vacanze estive, ritiro della comunità" value="${esc(p ? p.m : '')}"></div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp3)">${p ? '<button class="btn dg" type="button" id="pa-del">Togli</button><span style="flex:1"></span>' : ''}<button class="btn" type="button" data-x>Annulla</button><button class="btn pri" type="button" id="pa-ok">Salva</button></div>`,
    h => {
      let tt = t;
      $('#pa-t', h).addEventListener('click', e => {
        const b = e.target.closest('[data-pt]');
        if (!b) return;
        tt = b.dataset.pt;
        $$('#pa-t button', h).forEach(x => x.classList.toggle('on', x === b));
      });
      $('#pa-da', h).addEventListener('change', e => {
        const a = $('#pa-a', h);
        if (!a.value || a.value < e.target.value) a.value = e.target.value;
      });
      const d = $('#pa-del', h);
      if (d)
        d.addEventListener('click', () => {
          pausaElimina(p.id);
          chiudiHost();
        });
      $('#pa-ok', h).addEventListener('click', () => {
        const v = $('#pa-da', h).value;
        if (!v) {
          toast('Indicare la data.');
          return;
        }
        pausaSalva({
          id: p && p.id,
          t: tt,
          da: v,
          a: $('#pa-a', h).value || v,
          m: $('#pa-m', h).value.trim()
        });
        chiudiHost();
      });
    }
  );
}
/* Elenco di tutte le pause (comando del Calendario). */
function pauseElenco() {
  const oggi = ymd(new Date()),
    l = (S.pause || []).slice().sort((a, b) => a.da.localeCompare(b.da)),
    riga = p =>
      `<div class="cdr pa-r${p.a < oggi ? ' pa-pas' : ''}" data-pa="${esc(p.id)}"><div><b>${esc(pausaPeriodo(p))}</b> <span class="mut">${esc(pausaTipoNome(p.t))}</span>${p.m ? `<small class="mut">${esc(p.m)}</small>` : ''}</div><div class="bz-az"><button class="btn sm" type="button" data-pam="mod">Modifica</button><button class="btn sm" type="button" data-pam="del">${ic('trash', 's')}Togli</button></div></div>`;
  modale(
    `<h2>Giorni senza incontro</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Date e periodi in cui l'incontro non c'è: non risultano da programmare. Un evento inserito in una di queste date prevale.</p>
    <div class="cands pa-l">${l.map(riga).join('') || '<div class="mut" style="padding:var(--sp2) 0">Nessuna data segnata.</div>'}</div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn" type="button" id="pa-nuova">${ic('plus', 's')}Aggiungi</button><button class="btn pri" type="button" data-x>Chiudi</button></div>`,
    h => {
      $('#pa-nuova', h).addEventListener('click', () => pausaDlg());
      $('.pa-l', h).addEventListener('click', e => {
        const b = e.target.closest('[data-pam]'),
          r = e.target.closest('[data-pa]');
        if (!b || !r) return;
        if (b.dataset.pam === 'mod') pausaDlg({ id: r.dataset.pa });
        else {
          pausaElimina(r.dataset.pa);
          pauseElenco();
        }
      });
    }
  );
}
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    normPause,
    pauseFile,
    pausaDi,
    pausaSalva,
    pausaElimina,
    pausaDlg,
    pauseElenco,
    rendiCal
  });
