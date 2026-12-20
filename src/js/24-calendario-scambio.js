/* ---- Calendario: esportazione e importazione ---- */
const icsEsc = s =>
  String(s || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
const icsUnesc = s =>
  String(s || '')
    .replace(/\\n/gi, '\n')
    .replace(/\\([,;\\])/g, '$1');
const icsDt = s => s.replace(/[-:]/g, '') + '00';
const icsFold = l => {
  const o = [];
  while (l.length > 74) {
    o.push(l.slice(0, 74));
    l = ' ' + l.slice(74);
  }
  o.push(l);
  return o.join('\r\n');
};
const VTZ = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Rome',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE'
];
function costruisciICS(evs) {
  const st = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
    r = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Tesseract//IT',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      ...VTZ
    ];
  evs.forEach(e => {
    r.push(
      'BEGIN:VEVENT',
      'UID:' + e.id + '@tesseract',
      'DTSTAMP:' + st,
      'DTSTART;TZID=Europe/Rome:' + icsDt(e.inizio),
      'DTEND;TZID=Europe/Rome:' + icsDt(e.fine || e.inizio),
      'SUMMARY:' + icsEsc(e.titolo)
    );
    if (e.luogo) r.push('LOCATION:' + icsEsc(e.luogo));
    if (e.descrizione) r.push('DESCRIPTION:' + icsEsc(e.descrizione));
    r.push('X-TESSERACT-TIPO:' + e.tipo, 'END:VEVENT');
  });
  r.push('END:VCALENDAR');
  return r.map(icsFold).join('\r\n') + '\r\n';
}
function icsData(v, par) {
  v = String(v).trim();
  const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(v);
  if (!m) return null;
  if (!m[4]) return { s: `${m[1]}-${m[2]}-${m[3]}T00:00`, g: true };
  if (m[7]) {
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    return { s: dtLocale(d.toISOString()) };
  }
  return { s: `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}` };
}
function leggiICS(t) {
  const ev = [];
  let cur = null,
    ric = 0;
  t.replace(/\r?\n[ \t]/g, '')
    .split(/\r?\n/)
    .forEach(r => {
      if (r === 'BEGIN:VEVENT') {
        cur = { tipo: 'altro', titolo: '', luogo: '', descrizione: '' };
        return;
      }
      if (r === 'END:VEVENT') {
        if (cur && cur.inizio) {
          if (!cur.fine || cur.fine <= cur.inizio) {
            const d = new Date(cur.inizio);
            d.setHours(d.getHours() + 1);
            cur.fine = dtLocale(d.toISOString());
          }
          ev.push(cur);
        }
        cur = null;
        return;
      }
      if (!cur) return;
      const i = r.indexOf(':');
      if (i < 0) return;
      const nome = r.slice(0, i).split(';')[0].toUpperCase(),
        val = r.slice(i + 1);
      if (nome === 'SUMMARY') cur.titolo = icsUnesc(val);
      else if (nome === 'LOCATION') cur.luogo = icsUnesc(val);
      else if (nome === 'DESCRIPTION') cur.descrizione = icsUnesc(val);
      else if (nome === 'UID') cur.id = val.replace(/@tesseract$/, '');
      else if (nome === 'RRULE') ric++;
      else if (nome === 'DTSTART') {
        const d = icsData(val);
        if (d) {
          cur.inizio = d.s;
          if (d.g) cur.tuttoGiorno = true;
        }
      } else if (nome === 'DTEND') {
        const d = icsData(val);
        if (d) cur.fine = d.s;
      }
    });
  ev.ricorrenze = ric;
  return ev;
}
async function eventiExport(tutti) {
  if (G.stato !== 'google') return S.eventi.filter(e => tutti || e.tipo !== 'altro');
  const a = new Date();
  a.setDate(a.getDate() - Math.max(1830, Math.ceil(S.impost.mesi * 30.5)));
  const b = new Date();
  b.setDate(b.getDate() + 400);
  return calLista(a, b, !tutti);
}
async function esportaCal(fmt) {
  const btn = $(`#x-${fmt}`);
  btn.disabled = true;
  try {
    const evs = (await eventiExport($('#x-tutti').checked))
      .filter(e => !evCompleanno(e))
      .sort((a, b) => a.inizio.localeCompare(b.inizio));
    if (!evs.length) {
      toast('Nessun evento da esportare.');
      return;
    }
    const base = `TesserACT_${comSan()}_Calendario_${ymd(new Date())}`,
      nome = base + '.' + (fmt === 'ics' ? 'ics' : 'json'),
      mime = fmt === 'ics' ? 'text/calendar' : 'application/json';
    const testo =
      fmt === 'ics'
        ? costruisciICS(evs)
        : JSON.stringify(
            {
              tesseract: 'eventi',
              versione: 1,
              eventi: evs.map(e => ({
                id: e.id,
                tipo: e.tipo,
                titolo: e.titolo,
                inizio: e.inizio,
                fine: e.fine,
                luogo: e.luogo,
                descrizione: e.descrizione,
                tuttoGiorno: !!e.tuttoGiorno,
                unita: e.unita,
                gruppi: e.gruppi
              }))
            },
            null,
            1
          );
    scarica(nome, testo, mime + ';charset=utf-8');
    if (G.stato === 'google' && $('#x-drive').checked) {
      try {
        await driveCrea(nome, testo, await cartella('export'), mime);
        toast(`Esportati ${evs.length} eventi: file scaricato e copiato su Drive.`);
      } catch (er) {
        errore(er);
      }
    } else toast(`Esportati ${evs.length} eventi.`);
    registra('calendario', `Esportati ${evs.length} eventi (${nome})`);
    aggiornaIndicatore();
  } catch (e) {
    errore(e);
  } finally {
    btn.disabled = false;
  }
}
async function importaCal(file) {
  const t = await file.text();
  let evs = [],
    ric = 0;
  if (/\.json$/i.test(file.name) || t.trim().startsWith('{')) {
    try {
      evs = (JSON.parse(t).eventi || []).filter(e => e && e.inizio);
    } catch (e) {
      toast('File JSON non valido.');
      return;
    }
  } else {
    evs = leggiICS(t);
    ric = evs.ricorrenze || 0;
  }
  evs = evs.map(e =>
    Object.assign({ tipo: 'altro', titolo: '(senza titolo)', luogo: '', descrizione: '' }, e, {
      fine: e.fine || e.inizio
    })
  );
  if (!evs.length) {
    toast('Nessun evento riconosciuto nel file.');
    return;
  }
  const nuovi = evs
    .filter(
      e => !S.eventi.some(x => x.id === e.id || (x.titolo === e.titolo && x.inizio === e.inizio))
    )
    .slice(0, 300);
  modale(
    `<h2>Importa nel calendario</h2><p style="margin:.3rem 0 .8rem;line-height:1.5">Eventi nel file: <b>${evs.length}</b>. Da inserire: <b>${nuovi.length}</b>. Già presenti, saltati: <b>${evs.length - nuovi.length}</b>.${evs.length - nuovi.length < 0 ? '' : ''}</p>${ric ? `<div class="note" style="margin-bottom:.8rem"><svg class="i s"><use href="#i-info"/></svg><span>${ric} eventi sono ricorrenti: le ripetizioni non sono importate, solo la prima occorrenza.</span></div>` : ''}<div class="mut" style="font-size:.8rem;margin-bottom:1rem">${G.stato === 'google' ? "Gli eventi saranno creati nel calendario predefinito dell'account." : 'Modalità demo: gli eventi restano in memoria.'} Nel file JSON di Tesseract i gruppi si riferiscono ai fratelli dello stesso elenco.</div><div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="ic-ok" type="button"${nuovi.length ? '' : ' disabled'}>Importa ${nuovi.length} eventi</button></div>`,
    h => {
      $('#ic-ok', h).addEventListener('click', async () => {
        const b = $('#ic-ok', h);
        b.disabled = true;
        let n = 0,
          ko = 0;
        for (const e of nuovi) {
          b.textContent = `Importazione ${n + ko + 1}/${nuovi.length}…`;
          const o = {
            tipo: e.tipo,
            titolo: e.titolo,
            inizio: e.inizio,
            fine: e.fine,
            luogo: e.luogo,
            descrizione: e.descrizione,
            tuttoGiorno: false,
            membri: []
          };
          if (e.unita) {
            o.unita = e.unita;
            o.membri = e.unita.flat();
          } else if (e.gruppi) {
            o.gruppi = e.gruppi;
            o.membri = e.gruppi.flatMap(g => g.unita).flat();
          }
          try {
            await salvaEvento(o, null);
            n++;
          } catch (er) {
            ko++;
            if (er.sess) {
              errore(er);
              break;
            }
          }
        }
        chiudiHost();
        registra(
          'calendario',
          `Importati ${n} eventi da ${file.name}${ko ? ` (${ko} non riusciti)` : ''}`
        );
        stRecupera();
        aggiornaIndicatore();
        rendiCal();
        toast(`Importati ${n} eventi${ko ? `, ${ko} non riusciti` : ''}.`);
      });
    }
  );
}
$('#x-ics').addEventListener('click', () => esportaCal('ics'));
$('#x-json').addEventListener('click', () => esportaCal('json'));
$('#x-imp').addEventListener('click', () => $('#x-file').click());
const nrm = t =>
  String(t || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
function riconosciRiga(riga, IX) {
  const t = new Set(nrm(riga).split(' ').filter(Boolean)),
    m = new Map();
  for (const x of IX) {
    if (!x.c.length || !x.n.length || !x.c.every(w => t.has(w)) || !t.has(x.n[0])) continue;
    const sc = x.n.every(w => t.has(w)) ? 2 : 1,
      k = x.c.join(' ') + '|' + x.n[0];
    if (!m.has(k) || m.get(k).sc < sc) m.set(k, { id: x.id, sc });
  }
  const r = [...m.values()].map(a => a.id);
  if (r.length) return r;
  /* v0.83.1: testi con i soli nomi e il cognome puntato quando serve («Paola C.»): sigle dei fratelli attivi.
     v0.93: anche i nomi brevi scritti a mano e i nomi di coppia («Massimo e Francesca», «Massimo T. e Francesca T.»). */
  const voci = [];
  S.persone
    .filter(attiva)
    .forEach(p => voci.push({ ids: [p.id], w: nrm(sigla(p)).split(' ').filter(Boolean) }));
  const vc = new Set();
  S.persone
    .filter(p => attiva(p) && p.coppiaId != null)
    .forEach(p => {
      if (vc.has(p.coppiaId)) return;
      vc.add(p.coppiaId);
      const c = partner(p);
      if (!c || !attiva(c)) return;
      const ps = upers([p.id, c.id]);
      voci.push({
        ids: ps.map(q => q.id),
        w: nrm(nomeCoppia(ps)).split(' ').filter(Boolean),
        c: 1
      });
    });
  /* la coppia si riconosce solo come frase intera («Massimo e Francesca»), non con parole sparse nella riga */
  const fr = ' ' + nrm(riga) + ' ',
    tr = voci.filter(
      v => v.w.length && (v.c ? fr.includes(' ' + v.w.join(' ') + ' ') : v.w.every(x => t.has(x)))
    );
  /* una voce contenuta in un'altra («Paola» in «Paola C.», «Massimo» in «Massimo e Francesca») non conta: vince la più lunga */
  const ok = tr.filter(
    v => !tr.some(o => o !== v && o.w.length > v.w.length && v.w.every(x => o.w.includes(x)))
  );
  return [...new Set(ok.flatMap(v => v.ids))];
}
function unitaDa(ids) {
  const s = new Set(ids),
    vis = new Set(),
    out = [];
  ids.forEach(id => {
    if (vis.has(id)) return;
    vis.add(id);
    const p = S.byId.get(id),
      c = p && partner(p);
    if (c && s.has(c.id) && !vis.has(c.id)) {
      vis.add(c.id);
      out.push([id, c.id].sort((a, b) => a - b));
    } else out.push([id]);
  });
  return out;
}
function analizzaTesto(testo) {
  const IX = S.persone.map(p => ({
      id: p.id,
      c: nrm(p.cognome).split(' ').filter(Boolean),
      n: nrm(p.nome).split(' ').filter(Boolean)
    })),
    gruppi = [];
  let cur = null,
    nonric = [],
    resp = null;
  const chiudi = () => {
    if (cur && cur.ids.length) gruppi.push(cur);
    cur = null;
  };
  String(testo || '')
    .split(/\n/)
    .forEach(r0 => {
      const r = r0.replace(/^[\s\-•*·–]+|^\d+[.)]\s+/g, '').trim();
      if (!r) return;
      if (/^gruppo\b/i.test(r)) {
        chiudi();
        cur = { ids: [], resp: null };
        const rest = r.replace(/^gruppo(?:\s+di\s+\w+)?\s*\d*\s*[:\-–]?\s*/i, '').trim();
        if (rest)
          rest
            .split(/\s*[,;]\s*/)
            .filter(Boolean)
            .forEach((pz, k) => {
              const ids = riconosciRiga(pz, IX);
              if (ids.length) {
                ids.forEach(i => {
                  if (!cur.ids.includes(i)) cur.ids.push(i);
                });
                if (
                  /[\[(](?:resp|ref)/i.test(pz) ||
                  (k === 0 && /[A-ZÀ-Ý]{2}/.test(pz) && pz === pz.toUpperCase())
                )
                  cur.resp = Math.min(...ids);
              } else if (pz.length > 2 && pz.length < 70) nonric.push(pz);
            });
        return;
      }
      const ids = riconosciRiga(r, IX);
      if (!cur) cur = { ids: [], resp: null };
      if (ids.length) {
        ids.forEach(i => {
          if (!cur.ids.includes(i)) cur.ids.push(i);
        });
        if (/[\[(](?:resp|ref)/i.test(r) || /\b(?:resp|ref)\./i.test(r))
          cur.resp = Math.min(...ids);
      } else if (
        r.length > 2 &&
        !/^(\d{1,2}[\/.]\d{1,2}|ore\b|luogo|via\b|presso)/i.test(r) &&
        r.length < 70
      )
        nonric.push(r);
    });
  chiudi();
  const tipo = gruppi.length > 1 ? 'martedi' : 'sabato';
  const gs = gruppi.map(g => {
    const us = unitaDa(g.ids);
    const rk = g.resp != null ? us.findIndex(u => u.includes(g.resp)) : -1;
    if (rk > 0) us.unshift(us.splice(rk, 1)[0]);
    return { unita: us, resp: us.length ? uk(us[0]) : null };
  });
  return {
    tipo,
    gruppi: gs,
    unita: gs.length === 1 || tipo === 'sabato' ? gs.flatMap(g => g.unita) : null,
    nonric,
    n: gs.reduce((s, g) => s + g.unita.flat().length, 0)
  };
}
/* ---- v0.72: recupero dello storico dal calendario collegato. Tutto sul dispositivo: nessun nome esce, nessun evento viene modificato. ---- */
/* Righe «Gruppo N: …» (Parola) e «PREPARA: …» (Eucaristia); elenchi separati da virgola, coppie «A e B», «Nome D» con l'iniziale del cognome. */
function recToken(s) {
  return String(s || '')
    .split(/\s*[,;]\s*/)
    .map(t => t.replace(/^[\s\-•*·–]+|[\s.]+$/g, '').trim())
    .filter(
      t =>
        t &&
        t.length <= 60 &&
        !/\d/.test(t) &&
        !/definire|\bpane\b|\bbeta\b|\btbd\b|\?|^x+$/i.test(t)
    );
}
function recParse(testo) {
  const gr = [];
  let prep = null;
  String(testo || '')
    .split(/\n/)
    .forEach(r => {
      const r1 = r.replace(/^[\s\-•*·–]+/, '');
      let m = r1.match(/^gruppo\s*\d*\s*[:\-–]\s*(.*)$/i);
      if (m) {
        gr.push(recToken(m[1]));
        return;
      }
      m = r1.match(/^prepar\w*\s*:\s*(.*)$/i);
      if (m) prep = recToken(m[1]);
    });
  if (gr.length > 1) return { tipo: 'martedi', gruppi: gr.filter(g => g.length) };
  const l = gr.length ? gr[0] : prep;
  return l && l.length ? { tipo: 'sabato', gruppi: [l] } : null;
}
function recIX() {
  return S.persone.map(p => ({
    id: p.id,
    c: nrm(p.cognome).split(' ').filter(Boolean),
    n: nrm(p.nome + ' ' + (p.nome2 || ''))
      .split(' ')
      .filter(Boolean)
  }));
}
/* Il nome del calendario può essere uno qualsiasi dei nomi di battesimo («Laura» o «Maria» per «Laura Maria»); le parole che seguono
   sono altri nomi, oppure l'inizio (anche solo l'iniziale) di un cognome. */
function recCand(parte, IX) {
  const w = nrm(parte).split(' ').filter(Boolean);
  if (!w.length) return [];
  return IX.filter(x => {
    const i = x.n.indexOf(w[0]);
    if (i < 0) return false;
    let k = 1,
      j = i + 1;
    while (k < w.length && j < x.n.length && w[k] === x.n[j]) {
      k++;
      j++;
    }
    return w
      .slice(k)
      .every(r => x.c.some(c => c.startsWith(r)) || x.n.some((n, q) => q !== i && n.startsWith(r)));
  }).map(x => x.id);
}
/* Una voce di elenco → {unita:[[id…]…]} se riconosciuta senza dubbi, altrimenti {amb:[unità probabili]}. */
function recRisolvi(tok, IX) {
  const alt = [],
    base = tok
      .replace(/\(([^)]*)\)/g, (_, a) => {
        alt.push(a);
        return ' ';
      })
      .replace(/\s+/g, ' ')
      .trim();
  const parti = base
    .split(/\s+e\s+/i)
    .map(s => s.trim())
    .filter(Boolean);
  const c = parti.map(p => recCand(p, IX));
  if (parti.length === 1)
    alt.forEach(a =>
      recCand(a, IX).forEach(i => {
        if (!c[0].includes(i)) c[0].push(i);
      })
    );
  if (!c.length) return { amb: [] };
  if (c.every(x => x.length === 1)) return { unita: unitaDa(c.map(x => x[0])) };
  if (c.length === 2) {
    const cp = [];
    c[0].forEach(a =>
      c[1].forEach(b => {
        const p = S.byId.get(a),
          q = partner(p);
        if (q && q.id === b) cp.push([a, b].sort((x, y) => x - y));
      })
    );
    if (cp.length === 1) return { unita: cp };
    if (cp.length > 1) return { amb: cp };
  }
  return { amb: [...new Set(c.flat())].map(i => [i]) };
}
async function importaPassati() {
  if (G.stato !== 'google' && !S.eventi.some(e => e.tipo === 'altro')) {
    toast("Occorre l'accesso Google per leggere il calendario.");
    return;
  }
  modale(
    `<h2>Recupera lo storico dal calendario</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">Legge gli incontri già presenti nel calendario (righe «Gruppo 1: …» o «PREPARA: …»), riconosce i fratelli e li registra nello storico, così contano per la Frequenza e gli Abbinamenti. Gli eventi del calendario non vengono modificati e i nomi non lasciano il dispositivo. Nomi incerti o non trovati vanno confermati qui sotto.</div>
    <div class="fld"><label for="ip-per">Periodo</label><select id="ip-per"><option value="1">ultimo anno</option><option value="2">ultimi 2 anni</option><option value="3">ultimi 3 anni</option><option value="5" selected>ultimi 5 anni</option></select></div>
    <div id="ip-ris"></div><div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="ip-cerca" type="button">Cerca eventi</button><button class="btn pri" id="ip-ok" type="button" hidden>Recupera</button></div>`,
    h => {
      let cand = [],
        tok = new Map();
      const ris = new Map(),
        IX = recIX();
      const pre = /eucar|celebraz|parola|per le case|gruppi/i,
        esc0 = /credo|veglia|pane|catech/i;
      const unTxt = u =>
        u
          .map(i => {
            const p = S.byId.get(i);
            return p ? p.nome : '?';
          })
          .join(' e ');
      const unitaTok = k => {
        const t = tok.get(k);
        if (ris.has(k)) return ris.get(k) || [];
        return t && t.r.unita ? t.r.unita : [];
      };
      const valuta = (x, tipo) => {
        const vis = new Set(),
          gs = x.p.gruppi
            .map(g => {
              const us = [];
              g.forEach(t =>
                unitaTok(nrm(t)).forEach(u => {
                  const nu = u.filter(i => !vis.has(i));
                  nu.forEach(i => vis.add(i));
                  if (nu.length) us.push(nu);
                })
              );
              return us;
            })
            .filter(g => g.length);
        return tipo === 'sabato' ? { n: vis.size, unita: gs.flat() } : { n: vis.size, gruppi: gs };
      };
      const valT = u => u.map(x => x.join(',')).join(';'),
        parT = s => (s === '-' ? null : s.split(';').map(a => a.split(',').map(Number)));
      const agg = () => {
        let n = 0;
        $$('.imp-r', h).forEach(r => {
          const x = cand[+r.dataset.i],
            t = $('select', r).value,
            on = $('input[type=checkbox]', r).checked,
            v = t === '-' ? { n: 0 } : valuta(x, t);
          const dub = x.p.gruppi.flat().filter(k => !unitaTok(nrm(k)).length).length;
          $('.mut', r).textContent =
            `${v.n} fratelli riconosciuti${dub ? ` · ${dub} nomi da confermare` : ''}`;
          if (on && t !== '-' && v.n) n++;
        });
        const b = $('#ip-ok', h);
        b.textContent = `Recupera ${n} ${n === 1 ? 'evento' : 'eventi'}`;
        b.disabled = !n;
      };
      const tutti = () =>
        S.persone
          .slice()
          .sort((a, b) => (a.cognome + a.nome).localeCompare(b.cognome + b.nome, 'it'))
          .map(p => `<option value="${p.id}">${esc(p.nome + ' ' + p.cognome)}</option>`)
          .join('');
      $('#ip-cerca', h).addEventListener('click', async () => {
        const b = $('#ip-cerca', h);
        b.disabled = true;
        b.textContent = 'Ricerca…';
        try {
          const a = new Date();
          a.setFullYear(a.getFullYear() - +$('#ip-per', h).value);
          const now = new Date();
          const l =
            G.stato === 'google'
              ? await calLista(a, now, false)
              : S.eventi.filter(e => new Date(e.inizio) >= a && new Date(e.inizio) <= now);
          cand = l
            .filter(
              e =>
                e.tipo === 'altro' && e.descrizione && !stTrova(e.id) && new Date(e.inizio) <= now
            )
            .map(e => ({ e, p: recParse(e.descrizione) }))
            .filter(x => x.p)
            .sort((x, y) => y.e.inizio.localeCompare(x.e.inizio));
          tok = new Map();
          ris.clear();
          cand.forEach(x =>
            x.p.gruppi.flat().forEach(t => {
              const k = nrm(t);
              if (!k) return;
              if (!tok.has(k)) tok.set(k, { t, r: recRisolvi(t, IX), n: 0 });
              tok.get(k).n++;
            })
          );
          const dub = [...tok].filter(([, v]) => !v.r.unita).sort((x, y) => y[1].n - x[1].n);
          const hd = dub.length
            ? `<div class="mut" style="margin:.6rem 0 .2rem;font-size:.84rem"><b>${dub.length} ${dub.length === 1 ? 'nome da confermare' : 'nomi da confermare'}</b> (scegli il fratello, oppure lascia «Ignora»)</div><div class="imp-l" style="max-height:24vh">${dub.map(([k, v]) => `<div class="ip-tk"><span><b>${esc(v.t)}</b> <span class="mut">(${v.n} ${v.n === 1 ? 'volta' : 'volte'})</span></span><select data-k="${esc(k)}" aria-label="Fratello per ${esc(v.t)}"><option value="-">Ignora</option>${v.r.amb && v.r.amb.length ? `<optgroup label="Probabili">${v.r.amb.map(u => `<option value="${valT([u])}">${esc(unTxt(u))} ${esc(S.byId.get(u[0]).cognome)}</option>`).join('')}</optgroup>` : ''}<optgroup label="Tutti i fratelli">${tutti()}</optgroup></select></div>`).join('')}</div>`
            : '';
          $('#ip-ris', h).innerHTML = cand.length
            ? hd +
              `<div class="mut" style="margin:.6rem 0 .2rem;font-size:.84rem"><b>${cand.length} ${cand.length === 1 ? 'evento' : 'eventi'}</b> con un elenco di nomi</div><div class="imp-l">${cand
                .map((x, i) => {
                  const sel = pre.test(x.e.titolo) && !esc0.test(x.e.titolo);
                  return `<div class="imp-r" data-i="${i}"><input type="checkbox"${sel ? ' checked' : ''} aria-label="Recupera"><div><b>${x.e.inizio.slice(8, 10)}/${x.e.inizio.slice(5, 7)}/${x.e.inizio.slice(0, 4)}</b> · ${esc(x.e.titolo)}<div style="margin-top:.25rem"><select aria-label="Tipo"><option value="sabato"${x.p.tipo === 'sabato' ? ' selected' : ''}>${esc(incNome('sab'))}</option><option value="martedi"${x.p.tipo === 'martedi' ? ' selected' : ''}>${esc(incNome('mar'))}</option><option value="-">Ignora</option></select></div></div><div class="mut"></div></div>`;
                })
                .join('')}</div>`
            : '<div class="note"><svg class="i s"><use href="#i-info"/></svg><span>Nessun evento con righe «Gruppo N:» o «PREPARA:» in questo periodo.</span></div>';
          $('#ip-ok', h).hidden = !cand.length;
          agg();
        } catch (er) {
          errore(er);
        } finally {
          b.disabled = false;
          b.textContent = 'Cerca di nuovo';
        }
      });
      h.addEventListener('change', e => {
        const k = e.target.dataset && e.target.dataset.k;
        if (k != null) ris.set(k, parT(e.target.value));
        agg();
      });
      $('#ip-ok', h).addEventListener('click', () => {
        let n = 0,
          pers = 0;
        $$('.imp-r', h).forEach(r => {
          const x = cand[+r.dataset.i],
            t = $('select', r).value;
          if (!$('input[type=checkbox]', r).checked || t === '-' || stTrova(x.e.id)) return;
          const v = valuta(x, t);
          if (!v.n) return;
          const o = {
            id: 'ev:' + x.e.id,
            ev: String(x.e.id),
            tipo: t,
            inizio: (x.e.inizio.length > 10 ? x.e.inizio : x.e.inizio + 'T00:00').slice(0, 16),
            titolo: x.e.titolo || ''
          };
          if (t === 'sabato') o.unita = v.unita;
          else o.gruppi = v.gruppi.map(g => ({ unita: g, resp: null }));
          o.t = null;
          o.stato = 'pubblicato';
          o.marc = 'ignota';
          o.cic = null;
          o.rec = 1;
          S.storico.push(o);
          n++;
          pers += v.n;
        });
        if (n) {
          stOrdina();
          stCambiato();
          modificato('Storico recuperato dal calendario');
          registra(
            'calendario',
            `Storico recuperato dal calendario: ${n} eventi, ${pers} presenze`
          );
          rinfresca();
        }
        chiudiHost();
        toast(n ? `Recuperati ${n} eventi nello storico.` : 'Nessun evento recuperato.');
      });
    }
  );
}
$('#x-pass').addEventListener('click', importaPassati);
$('#x-file').addEventListener('change', e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) importaCal(f);
});
