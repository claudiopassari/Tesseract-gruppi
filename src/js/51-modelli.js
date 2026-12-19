/* ---- v0.84: modelli di evento. S.modelli nel file dati (campo «modelli»): [{id, titolo, tipo, orig, s, hex, g, ora, fin,
   luogo, desc, pred, t}]. tipo: sabato | martedi | altro | compleanno | compfiglio; orig: sor (pubblicazione dal Sorteggio e
   dalla serie) | man (Nuovo evento) | auto (compleanni). hex: colore libero per l'app e il portale; g: colore di Google
   (uno degli 11). I 14 predefiniti (pred) hanno identificativi fissi: si modificano, non si eliminano, e la fusione tra
   dispositivi non li duplica. L'evento ricorda il modello in `mod` (proprietà nascosta su Google). Senza `mod`: compleanni e
   incontri con i gruppi prendono il modello predefinito del tipo; gli altri eventi restano con il colore del tipo.
   Solo function e var: chiamato da caricaDati e dallo stile degli eventi prima di essere eseguito. ---- */
function modelliPred() {
  const m = (id, titolo, tipo, orig, s, hex, g, luogo) => ({
    id,
    titolo,
    tipo,
    orig,
    s,
    hex,
    g,
    ora: '',
    fin: '',
    luogo: luogo || '',
    desc: '',
    pred: true,
    t: null
  });
  return [
    m(
      'm-par-case',
      'Parola (nelle case)',
      'martedi',
      'sor',
      '\u{1F4D6}',
      '#0b8043',
      '10',
      'Nelle case'
    ),
    m('m-par-com', 'Parola (in comunità)', 'martedi', 'man', '\u{1F4D6}', '#7cb342', '2'),
    m('m-eu-prep', 'Eucaristia (di preparazione)', 'sabato', 'sor', '✝️', '#e4a400', '5'),
    m('m-eu-osp', 'Eucaristia (ospiti)', 'sabato', 'man', '✝️', '#f6d96b', '5'),
    m('m-conv-m', 'Convivenza mensile', 'altro', 'man', '\u{1F33F}', '#f4511e', '6'),
    m('m-conv-l', 'Convivenza lunga', 'altro', 'man', '\u{1F4AC}', '#c62828', '11'),
    m('m-comp', 'Compleanno', 'compleanno', 'auto', '\u{1F382}', '#ffffff', '7'),
    m('m-compf', 'Compleanno (figlio)', 'compfiglio', 'auto', '\u{1F388}', '#cfcfcf', '1'),
    m('m-cat', 'Incontro con i catechisti', 'altro', 'man', '\u{1F54A}️', '#d50000', '11'),
    m('m-evang', 'Evangelizzazione', 'altro', 'man', '\u{1F465}', '#212121', '8'),
    m('m-trad', 'Traditio', 'altro', 'man', '\u{1F91D}', '#212121', '8'),
    m('m-did', 'Didascali', 'altro', 'man', '\u{1F9F8}', '#f4a7c6', '4'),
    m('m-cant', 'Cantori', 'altro', 'man', '\u{1F3B5}', '#3f51b5', '9'),
    m('m-altro', 'Altro', 'altro', 'man', '\u{1F4C5}', '#8e24aa', '3')
  ];
}
function modHex(h) {
  return /^#[0-9a-f]{6}$/i.test(String(h || '')) ? String(h).toLowerCase() : '';
}
function modOra(h) {
  return /^\d{2}:\d{2}$/.test(String(h || '')) ? String(h) : '';
}
/* Normalizza l'elenco; aggiunge i predefiniti mancanti. cs: colori per tipo della comunità (impost.calStile), usati una sola
   volta per i due modelli dei sorteggi quando il file non ha ancora i modelli (le scelte già fatte non si perdono). */
function normModelli(a, cs) {
  const P = modelliPred(),
    pid = new Map(P.map(x => [x.id, x])),
    visti = new Set(),
    out = [];
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object') return;
    const id = String(x.id || '');
    if (!/^[a-z0-9-]{2,40}$/i.test(id) || visti.has(id)) return;
    visti.add(id);
    const p = pid.get(id),
      g = evColore(x.g) ? String(x.g) : p ? p.g : '8',
      o = {
        id,
        titolo: String(x.titolo || (p ? p.titolo : '') || 'Evento').slice(0, 80),
        tipo: p ? p.tipo : ['sabato', 'martedi'].includes(x.tipo) ? x.tipo : 'altro',
        orig: p ? p.orig : x.orig === 'sor' ? 'sor' : 'man',
        s: x.s === '' ? '' : evSimValido(x.s) ? String(x.s).trim() : p ? p.s : '',
        hex: modHex(x.hex) || evColHex(g),
        g,
        ora: modOra(x.ora),
        fin: modOra(x.fin),
        luogo: String(x.luogo || '').slice(0, 200),
        desc: String(x.desc || '').slice(0, 2000),
        pred: !!p,
        t: typeof x.t === 'string' ? x.t : null
      };
    if (o.orig === 'sor' && !['sabato', 'martedi'].includes(o.tipo)) o.orig = 'man';
    out.push(o);
  });
  const nuovo = !Array.isArray(a) || !a.length;
  P.forEach(p => {
    if (visti.has(p.id)) return;
    const o = Object.assign({}, p),
      v =
        nuovo && cs
          ? cs[p.id === 'm-eu-prep' ? 'sabato' : p.id === 'm-par-case' ? 'martedi' : '']
          : null;
    if (v && v.c && evColore(v.c)) {
      o.g = String(v.c);
      o.hex = evColHex(o.g);
    }
    if (v && v.s) o.s = v.s === 'nessuno' ? '' : evSimValido(v.s) ? v.s : o.s;
    out.push(o);
  });
  return out.slice(0, 200);
}
function modelliFile() {
  return normModelli(S.modelli);
}
function modelliL() {
  if (!Array.isArray(S.modelli) || !S.modelli.length) S.modelli = normModelli([]);
  return S.modelli;
}
function modello(id) {
  return (id && modelliL().find(m => m.id === id)) || null;
}
/* Modello in vigore per un evento (o per i dati di un evento da pubblicare). */
function modelloEv(o) {
  if (!o) return null;
  const m = modello(o.mod);
  if (m) return m;
  if (o.tipo === 'compleanno') return modello('m-comp');
  if (o.tipo === 'compfiglio') return modello('m-compf');
  if (o.tipo === 'sabato' && o.unita) return modello('m-eu-prep');
  if (o.tipo === 'martedi' && o.gruppi) return modello('m-par-case');
  return null;
}
/* Modello predefinito della pubblicazione dal Sorteggio: 'sab' o 'mar'. */
function modelloPred(m) {
  return modello(m === 'sab' ? 'm-eu-prep' : 'm-par-case');
}
/* Modelli tra cui scegliere. v0.90: sempre tutti (tranne i compleanni), con prima quelli del caso: con i gruppi, quelli
   della pubblicazione dal Sorteggio dello stesso tipo, poi gli altri del Sorteggio; senza gruppi, prima quelli manuali. */
function modelliPer(conGruppi, tipo) {
  const pri = m =>
    conGruppi
      ? m.orig === 'sor' && m.tipo === tipo
        ? 0
        : m.orig === 'sor'
          ? 1
          : 2
      : m.orig === 'sor'
        ? 1
        : 0;
  return modelliL()
    .filter(m => m.tipo !== 'compleanno' && m.tipo !== 'compfiglio')
    .map((m, i) => [m, i])
    .sort((a, b) => pri(a[0]) - pri(b[0]) || a[1] - b[1])
    .map(x => x[0]);
}
function modOraInc(tipo) {
  const k = tipo === 'sabato' ? 'sab' : tipo === 'martedi' ? 'mar' : '';
  return (k && S.impost.orari && S.impost.orari[k]) || '21:00';
}
/* Dati iniziali di un nuovo evento dal modello. */
function modelloDef(m, data) {
  return {
    tipo: m.tipo,
    titolo: m.titolo,
    data,
    ora: m.ora || modOraInc(m.tipo),
    fin: m.fin || '',
    luogo: m.luogo || '',
    desc: m.desc || '',
    mod: m.id
  };
}
/* Colore libero dell'evento per l'app e il portale: quello del modello, salvo un colore scelto per il singolo evento. */
function evHexEv(e) {
  if (!e) return '';
  if (e.app !== false && !e.cs) {
    const m = modelloEv(e);
    if (m) return m.hex;
  }
  return e.colorId ? evColHex(e.colorId) : '';
}
function modChiaro(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150;
}
function modTipoNome(t) {
  return t === 'sabato'
    ? incNome('sab')
    : t === 'martedi'
      ? incNome('mar')
      : t === 'compleanno'
        ? 'Compleanni dei fratelli'
        : t === 'compfiglio'
          ? 'Compleanni dei figli'
          : 'Nessun incontro';
}
function modOrigNome(o) {
  return o === 'sor' ? 'Pubblicazione dal Sorteggio' : o === 'auto' ? 'Automatico' : 'Nuovo evento';
}
function modSwatch(m) {
  return `<span class="mod-sw" style="background:${esc(m.hex)}"></span>`;
}
/* ---- Scelta del modello per un nuovo evento (Calendario) ---- */
function nuovoEventoScegli(data) {
  data = data || ymd(new Date());
  const l = modelliPer(false);
  modale(
    `<h2>Nuovo evento</h2>
    <p class="mut" style="font-size:.84rem;margin:var(--sp1) 0 var(--sp3)">${esc(dataIt(data))}. Si parte da un modello: tutto resta modificabile prima di pubblicare.</p>
    <div class="mod-sc">${l.map(m => `<button type="button" class="mod-b" data-mod="${esc(m.id)}">${modSwatch(m)}<span class="mod-s">${esc(m.s)}</span><span>${esc(m.titolo)}</span></button>`).join('')}<button type="button" class="mod-b" data-mod="">${modSwatch({ hex: 'transparent' })}<span class="mod-s"></span><span>Evento vuoto</span></button></div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp3)"><button class="btn" type="button" data-x>Annulla</button></div>`,
    h =>
      $('.mod-sc', h).addEventListener('click', e => {
        const b = e.target.closest('[data-mod]');
        if (!b) return;
        const m = modello(b.dataset.mod);
        chiudiHost();
        apriEvento(null, m ? modelloDef(m, data) : { tipo: 'altro', titolo: '', data });
      })
  );
}
/* ---- Gestione dei modelli (Calendario → Altro) ---- */
function modelloSalva(o) {
  const l = modelliL(),
    i = l.findIndex(x => x.id === o.id),
    n = normModelli([Object.assign({}, o, { t: new Date().toISOString() })]).find(
      x => x.id === o.id
    );
  if (!n) return null;
  if (i >= 0) l[i] = n;
  else l.push(n);
  modificato(`${i >= 0 ? 'Modificato' : 'Aggiunto'} il modello di evento «${n.titolo}»`);
  try {
    if (S.tab === 'calendario') rendiCal();
  } catch (e) {}
  return n;
}
function modelloNuovoId() {
  let id;
  do {
    id = 'mu' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  } while (modello(id));
  return id;
}
function modelloElimina(id) {
  const m = modello(id);
  if (!m || m.pred) return false;
  S.modelli = modelliL().filter(x => x !== m);
  modificato(`Eliminato il modello di evento «${m.titolo}»`);
  return true;
}
function modelliElenco() {
  const riga = m =>
    `<div class="mod-r" data-mid="${esc(m.id)}">${modSwatch(m)}<span class="mod-s">${esc(m.s)}</span><div class="mod-t"><b>${esc(m.titolo)}</b><small class="mut">${esc(modOrigNome(m.orig))} · ${esc(modTipoNome(m.tipo))} · Google: ${esc((evColore(m.g) || [0, ''])[1])}</small></div><div class="mod-az"><button class="btn sm" type="button" data-ma="mod">Modifica</button><button class="btn sm" type="button" data-ma="dup">Duplica</button>${m.pred ? '' : `<button class="btn sm" type="button" data-ma="del">${ic('trash', 's')}Elimina</button>`}</div></div>`;
  modale(
    `<h2>Modelli di evento</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Titolo, simbolo, colori, orario, luogo e descrizione proposti quando si crea un evento («Nuovo evento») o si pubblica un sorteggio. Il colore libero vale nell'app e nel portale; su Google si usa il colore di Google scelto (ce ne sono 11). I modelli predefiniti si modificano ma non si eliminano.</p>
    <div class="mod-l">${modelliL().map(riga).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn" type="button" id="mod-nuovo">${ic('plus', 's')}Nuovo modello</button><button class="btn pri" type="button" data-x>Chiudi</button></div>`,
    h => {
      $('#mod-nuovo', h).addEventListener('click', () => modelloDlg(null));
      $('.mod-l', h).addEventListener('click', e => {
        const b = e.target.closest('[data-ma]'),
          r = e.target.closest('[data-mid]');
        if (!b || !r) return;
        const m = modello(r.dataset.mid);
        if (!m) return;
        if (b.dataset.ma === 'mod') modelloDlg(m.id);
        else if (b.dataset.ma === 'dup') {
          const c = Object.assign({}, m, {
            id: modelloNuovoId(),
            titolo: m.titolo + ' (copia)',
            pred: false,
            orig: m.orig === 'auto' ? 'man' : m.orig,
            tipo: /^comp/.test(m.tipo) ? 'altro' : m.tipo
          });
          modelloSalva(c);
          modelloDlg(c.id);
        } else if (modelloElimina(m.id)) modelliElenco();
      });
    }
  );
}
function modelloDlg(id, base) {
  const m = id ? modello(id) : null,
    v = m || base || { titolo: '', tipo: 'altro', orig: 'man', s: '', g: '8', hex: '#616161' },
    blocc = !!(m && m.pred);
  let g = v.g,
    s = v.s;
  const opz = (l, sel) =>
    l
      .map(([k, n]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(n)}</option>`)
      .join('');
  modale(
    `<h2>${m ? 'Modifica il modello' : 'Nuovo modello'}</h2>
    <div class="fld"><label for="md-tit">Titolo</label><input type="text" id="md-tit" maxlength="80" value="${esc(v.titolo)}"></div>
    <div class="inl"><div class="fld"><label for="md-tipo">Incontro</label><select id="md-tipo"${blocc ? ' disabled' : ''}>${opz(
      /^comp/.test(v.tipo)
        ? [[v.tipo, modTipoNome(v.tipo)]]
        : [
            ['sabato', incNome('sab')],
            ['martedi', incNome('mar')],
            ['altro', 'Nessun incontro']
          ],
      v.tipo
    )}</select></div>
    <div class="fld"><label for="md-orig">Si usa in</label><select id="md-orig"${blocc ? ' disabled' : ''}>${opz(
      v.orig === 'auto'
        ? [['auto', 'Automatico']]
        : [
            ['man', 'Nuovo evento'],
            ['sor', 'Pubblicazione dal Sorteggio']
          ],
      v.orig
    )}</select></div></div>
    <div class="inl"><div class="fld"><label>Simbolo e colore di Google</label><div><button type="button" class="btn sm stb" id="md-stile" aria-haspopup="dialog"></button></div></div>
    <div class="fld"><label for="md-hex">Colore nell'app e nel portale</label><input type="color" id="md-hex" value="${esc(v.hex)}"></div></div>
    ${
      /^comp/.test(v.tipo)
        ? ''
        : `<div class="inl"><div class="fld"><label for="md-ora">Inizio</label><input type="time" id="md-ora" value="${esc(v.ora || '')}"></div><div class="fld"><label for="md-fin">Fine</label><input type="time" id="md-fin" value="${esc(v.fin || '')}"></div></div>
    <div class="fld"><label for="md-luogo">Luogo proposto</label><select id="md-luogo"><option value="">Nessuno: si sceglie ogni volta</option>${luoghiOpz(v.luogo || '')}</select></div>
    <div class="fld"><label for="md-desc">Descrizione</label><textarea id="md-desc" rows="4" placeholder="Per gli incontri con i gruppi si mette prima del testo dei gruppi">${esc(v.desc || '')}</textarea></div>`
    }
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp3)"><button class="btn" type="button" id="md-ann">Annulla</button><button class="btn pri" type="button" id="md-ok">Salva</button></div>`,
    h => {
      const bs = $('#md-stile', h),
        agg = () => {
          bs.innerHTML = stileBott({ c: g, s }, false);
        };
      agg();
      bs.addEventListener('click', () =>
        apriStilePick(bs, { c: g, s }, { evento: true, pred: { c: g, s } }, (c, x) => {
          if (c) g = c;
          s = x === 'nessuno' ? '' : x || s;
          agg();
        })
      );
      $('#md-ann', h).addEventListener('click', () => modelliElenco());
      $('#md-ok', h).addEventListener('click', () => {
        const t = $('#md-tit', h).value.trim();
        if (!t) {
          toast('Indicare il titolo.');
          return;
        }
        const val = s => {
          const x = $(s, h);
          return x ? x.value : '';
        };
        const n = modelloSalva(
          Object.assign({}, v, {
            id: m ? m.id : v.id || modelloNuovoId(),
            titolo: t,
            tipo: val('#md-tipo') || v.tipo,
            orig: val('#md-orig') || v.orig,
            s,
            g,
            hex: val('#md-hex') || v.hex,
            ora: val('#md-ora'),
            fin: val('#md-fin'),
            luogo: val('#md-luogo'),
            desc: val('#md-desc')
          })
        );
        if (n) {
          toast('Modello salvato.');
          modelliElenco();
        }
      });
    }
  );
}
/* «Salva come modello» dal pannello dell'evento: nessuna finestra (il pannello resta aperto). */
function modelloDaEvento(o) {
  const st = evStileCalc(o),
    n = modelloSalva({
      id: modelloNuovoId(),
      titolo: o.titolo || 'Evento',
      tipo: o.tipo,
      orig: o.conGruppi ? 'sor' : 'man',
      s: st.s,
      g: st.c,
      hex: evHexEv(Object.assign({ app: true }, o)) || evColHex(st.c),
      ora: o.ora,
      fin: o.fin,
      luogo: o.luogo,
      desc: o.conGruppi ? '' : o.desc
    });
  if (n)
    toast(`Modello «${n.titolo}» salvato: si modifica da Calendario → Altro → Modelli di evento.`);
  return n;
}
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    modelliPred,
    normModelli,
    modelliFile,
    modelliL,
    modello,
    modelloEv,
    modelloPred,
    modelliPer,
    modelloDef,
    evHexEv,
    nuovoEventoScegli,
    modelliElenco,
    modelloDlg,
    modelloSalva,
    modelloElimina,
    modelloDaEvento
  });
