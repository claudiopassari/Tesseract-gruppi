/* ---- Registro ---- */
function apriRegistro() {
  const tipi = [
    ['', 'Tutto'],
    ['dati', 'Dati'],
    ['sorteggio', 'Sorteggi'],
    ['calendario', 'Calendario'],
    ['file', 'File'],
    ['sistema', 'Sistema']
  ];
  let fl = '';
  const lista = () =>
    [...S.registro]
      .reverse()
      .filter(x => !fl || x.tipo === fl)
      .slice(0, 400)
      .map(
        x =>
          `<div class="lg"><time>${fmtT(x.t)}</time><span class="mt">${esc(x.tipo)}</span><span>${esc(x.m)}</span></div>`
      )
      .join('') || '<div class="vuoto">Nessuna voce.</div>';
  modale(
    `<h2>Registro di sistema</h2><div class="mut" style="font-size:.82rem;margin-bottom:.6rem">Modifiche ai dati, sorteggi, pubblicazioni sul calendario, salvataggi e backup. Il registro è salvato nel file dati.</div><div class="row" id="lg-f" style="margin-bottom:.6rem">${tipi.map(([v, n]) => `<button class="chip${v === '' ? ' on' : ''}" data-t="${v}" type="button">${n}</button>`).join('')}</div><div class="lgl" id="lg-l">${lista()}</div><div class="row" style="justify-content:space-between;margin-top:.8rem"><button class="btn sm" id="lg-x" type="button">Esporta (.txt)</button><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      $('#lg-f', h).addEventListener('click', e => {
        const b = e.target.closest('[data-t]');
        if (!b) return;
        fl = b.dataset.t;
        $$('#lg-f .chip', h).forEach(x => x.classList.toggle('on', x === b));
        $('#lg-l', h).innerHTML = lista();
      });
      $('#lg-x', h).addEventListener('click', () =>
        scarica(
          'tesseract-registro.txt',
          S.registro.map(x => `${fmtT(x.t)}\t${x.tipo}\t${x.m}`).join('\r\n'),
          'text/plain;charset=utf-8'
        )
      );
    }
  );
}
/* ---- CSV ---- */
const XCOLS = [
  { k: 'id', h: 'ID', w: 7, al: 'c', id: 1 },
  { k: 'nome', h: 'Nome', w: 17 },
  { k: 'nome2', h: 'Altri nomi', w: 14 },
  { k: 'cognome', h: 'Cognome', w: 19 },
  { k: 'sesso', h: 'Sesso', w: 8, al: 'c', lista: ['M', 'F'] },
  { k: 'coppia', h: 'Famiglia', w: 24 },
  { k: 'telefono', h: 'Telefono', w: 18 },
  { k: 'email', h: 'Email', w: 30 },
  { k: 'indirizzo', h: 'Indirizzo', w: 44 },
  { k: 'nasc', h: 'Data di nascita', w: 15, al: 'c' },
  { k: 'livello', h: 'Frequenza', w: 17, lista: LIV.map(l => l[1]) },
  { k: 'ruoli', h: 'Ruoli', w: 38 },
  { k: 'casa', h: 'Casa', w: 8, al: 'c', sn: 1 },
  { k: 'auto', h: 'Auto', w: 8, al: 'c', sn: 1 },
  { k: 'escludi', h: 'Sempre escluso', w: 15, al: 'c', sn: 1 },
  { k: 'forza', h: 'Sempre incluso', w: 15, al: 'c', sn: 1 },
  { k: 'idoneo', h: 'Idoneo come referente', w: 12, al: 'c', sn: 1 },
  { k: 'dispS', h: 'Disponibile Gruppo unico', w: 14, al: 'c', sn: 1 },
  { k: 'dispM', h: 'Disponibile Distribuzione', w: 16, al: 'c', sn: 1 },
  { k: 'ciclo', h: 'Preparato nel ciclo', w: 12, al: 'c', sn: 1 },
  { k: 'carismaNota', h: 'Nota carisma', w: 30 },
  { k: 'figli', h: 'Figli', w: 44 },
  { k: 'prec', h: 'Preparazioni precedenti', w: 14, al: 'c' }
];
const hintCol = c =>
  ({
    id: "Numero progressivo, utile per ordinare l'elenco. Lasciare vuoto per una nuovo fratello.",
    nome: 'Nome di battesimo (solo il primo). Obbligatorio.',
    nome2:
      "Altri nomi di battesimo (facoltativo): servono a riconoscere il fratello; si vedono solo nella scheda e nella colonna «Altri nomi» dell'Elenco.",
    cognome: 'Cognome. Obbligatorio.',
    sesso: 'M oppure F.',
    coppia:
      'Solo per i coniugi: scrivere lo stesso testo (ad esempio «Rossi») nelle due righe. Vuoto per i singoli.',
    telefono: 'Numero di telefono (facoltativo).',
    email: 'Indirizzo email del fratello (facoltativo). Ciascun coniuge ha il proprio.',
    indirizzo: 'Via, numero civico, CAP e città: serve per la mappa. Per i coniugi è lo stesso.',
    nasc: "GG/MM/AAAA, oppure GG/MM se l'anno non è noto.",
    livello: "Scegliere dall'elenco: " + LIV.map(l => l[1]).join(', ') + '.',
    ruoli: 'Uno o più ruoli separati da «+». Ruoli: ' + RUOLI.map(r => r[2]).join(', ') + '.',
    casa: 'sì se mette a disposizione la casa. Vuoto = no.',
    auto: "sì se dispone di un'automobile. Vuoto = no.",
    escludi: 'Sempre escluso: sì perché il fratello non sia mai sorteggiata. Vuoto = no.',
    forza: 'Sempre incluso: sì perché il fratello entri in ogni sorteggio. Vuoto = no.',
    idoneo: 'sì se può fare da referente di un gruppo. Vuoto = no.',
    dispS:
      'Disponibile per il sorteggio Gruppo unico (' + incNome('sab') + '): sì o no. Vuoto = sì.',
    dispM:
      'Disponibile per il sorteggio Distribuzione (' + incNome('mar') + '): sì o no. Vuoto = sì.',
    ciclo: 'sì se ha già preparato nel ciclo in corso. Per i coniugi lo stesso valore. Vuoto = no.',
    carismaNota: 'Nota libera sul carisma (facoltativa).',
    figli: 'Nomi separati da virgola; per il compleanno: «Anna (12/03/2015)».',
    prec: 'Numero di preparazioni già svolte (facoltativo).'
  })[c.k] || '';
function csvParse(t) {
  t = t.replace(/^﻿/, '');
  const first = t.split(/\r?\n/)[0] || '';
  const d = [';', '\t', ','].map(c => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let r = [],
    c = '',
    q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"') {
        if (t[i + 1] === '"') {
          c += '"';
          i++;
        } else q = false;
      } else c += ch;
    } else if (ch === '"') q = true;
    else if (ch === d) {
      r.push(c);
      c = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++;
      r.push(c);
      c = '';
      rows.push(r);
      r = [];
    } else c += ch;
  }
  if (c !== '' || r.length) {
    r.push(c);
    rows.push(r);
  }
  return rows.filter(x => x.some(v => v.trim() !== ''));
}
const csvCella = v => {
  v = String(v == null ? '' : v);
  return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
};
const sino = v => /^(s|si|sì|x|1|true|vero|y|yes)$/i.test(String(v || '').trim());
const RUOLI_RE = [
  ['resp', /^resp/],
  ['vice', /^vice/],
  ['corr', /^corr/],
  ['cat', /^cat/],
  ['capoc', /^(capo|capoc|c-?cant)$/],
  ['capol', /^(capol|c-?let)$/],
  ['cant', /^cant/],
  ['ost', /^ost/],
  ['did', /^did/],
  ['lett', /^lett/],
  ['pres', /^pres/],
  ['carisma', /^caris/]
];
function ruoliDa(v) {
  const r = ruoliVuoti();
  const ap = w => {
    let ok = false;
    RUOLI_RE.forEach(([k, re]) => {
      if (re.test(w)) {
        r[k] = true;
        ok = true;
      }
    });
    return ok;
  };
  norm(v)
    .replace(/vice[\s-]+responsabile/g, 'vice')
    .replace(/co[\s-]*responsabile/g, 'corr')
    .replace(/capo[\s-]+cantore/g, 'capo')
    .replace(/capo[\s-]+lettore/g, 'capol')
    .split(/[+,;/\s]+/)
    .filter(Boolean)
    .forEach(ap);
  return r;
}
const statoDa = v => {
  const s = norm(v);
  return /^per/.test(s) ? 'perso' : /^(sal|pad|def|cie)/.test(s) ? 'padre' : 'attivo';
};
function livDa(v) {
  const s = norm(v);
  if (/^-?[0-4]$/.test(s)) return +s;
  if (/^(ha lasc|lasc|usc|pers)/.test(s)) return -1;
  if (/^(salit|al padre|padre|def|mort)/.test(s)) return 0;
  if (/^ass/.test(s)) return 4;
  if (/^reg/.test(s)) return 3;
  if (/^salt/.test(s)) return 2;
  if (/^(occ|lont|out|mai|non)/.test(s)) return 1;
  return 3;
}
const ECC = [
  'andrea',
  'luca',
  'nicola',
  'mattia',
  'elia',
  'tobia',
  'gianluca',
  'joshua',
  'enea',
  'saba'
];
const sessoDaNome = n => {
  const s = norm(n).split(/\s+/)[0];
  return /a$/.test(s) && !ECC.includes(s) ? 'F' : 'M';
};
const SIN = {
  id: 'id',
  altri_nomi: 'nome2',
  altro_nome: 'nome2',
  secondo_nome: 'nome2',
  secondi_nomi: 'nome2',
  famiglia: 'coppia',
  idoneo: 'idoneo',
  disponibile_singolo: 'dispS',
  disponibile_gruppo_unico: 'dispS',
  sempre_escluso: 'escludi',
  sempre_incluso: 'forza',
  idoneo_come_referente: 'idoneo',
  disponibile_distribuzione: 'dispM',
  disp_singolo: 'dispS',
  disp_distribuzione: 'dispM',
  preparato_nel_ciclo: 'ciclo',
  preparato: 'ciclo',
  preparazioni_precedenti: 'prec',
  tel: 'telefono',
  cellulare: 'telefono',
  email: 'email',
  e_mail: 'email',
  mail: 'email',
  telefono: 'telefono',
  via: 'indirizzo',
  residenza: 'indirizzo',
  indirizzo: 'indirizzo',
  ruolo: 'ruoli',
  ruoli: 'ruoli',
  presenza: 'livello',
  livello: 'livello',
  frequenza: 'livello',
  cognome: 'cognome',
  nome: 'nome',
  nomi: 'nome',
  sesso: 'sesso',
  coppia: 'coppia',
  casa: 'casa',
  auto: 'auto',
  macchina: 'auto',
  raro: 'raro',
  escludi: 'escludi',
  forza: 'forza',
  figli: 'figli',
  nota_carisma: 'carismaNota',
  carisma: 'carismaNota',
  precedenti: 'prec',
  stato: 'stato',
  preparazioni: 'prec',
  nascita: 'nasc',
  data_di_nascita: 'nasc',
  compleanno: 'nasc'
};
const slug = h =>
  norm(h)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
function colDa(h) {
  const s = slug(h);
  if (SIN[s]) return SIN[s];
  if (/^disp/.test(s)) {
    const a = slug(incNome('sab')),
      b = slug(incNome('mar'));
    if (/singol|unico|sab|euc/.test(s) || (a.length > 2 && s.includes(a))) return 'dispS';
    if (/distrib|mart|paro/.test(s) || (b.length > 2 && s.includes(b))) return 'dispM';
  }
  return null;
}
const csvLeggi = testo => csvLeggiRighe(csvParse(testo));
function csvLeggiRighe(righe) {
  righe = righe
    .map(r => r.map(v => String(v == null ? '' : v)))
    .filter(x => x.some(v => v.trim() !== ''));
  if (righe.length < 2) return { errore: 'Il file non contiene righe di dati.' };
  const col = righe[0].map(colDa);
  if (!col.includes('nome'))
    return {
      errore:
        'Intestazione non riconosciuta: serve almeno la colonna «nome» (e di norma «cognome»).'
    };
  const avvisi = [],
    out = [],
    coppie = new Map();
  let doppi = 0,
    ncp = 0,
    emSc = 0;
  const emErr = [];
  righe.slice(1).forEach((r, i) => {
    const o = {};
    col.forEach((c, j) => {
      if (c) o[c] = (r[j] || '').trim();
    });
    if (!o.nome && !o.cognome) {
      avvisi.push(`Riga ${i + 2}: senza nome e cognome, ignorata.`);
      return;
    }
    if (!o.nome || !o.cognome) {
      if (!(o.nome && /^(.+?)\s+e\s+(.+)$/i.test(o.nome)))
        avvisi.push(
          `Riga ${i + 2}: ${o.nome ? 'cognome' : 'nome'} mancante (importata: da completare).`
        );
    }
    const base = {
      tel: o.telefono || '',
      email: o.email || '',
      indirizzo: o.indirizzo || '',
      casa: sino(o.casa),
      auto: sino(o.auto),
      escludi: sino(o.escludi),
      forza: sino(o.forza),
      idoneo: sino(o.idoneo),
      dispS: o.dispS == null || o.dispS === '' ? true : sino(o.dispS),
      dispM: o.dispM == null || o.dispM === '' ? true : sino(o.dispM),
      ciclo: sino(o.ciclo) ? 1 : 0,
      livello: o.livello ? livDa(o.livello) : sino(o.raro) ? 2 : 3,
      ruoli: ruoliDa(o.ruoli),
      carismaNota: o.carismaNota || '',
      figli: o.figli || '',
      prec: o.prec || 0,
      stato: statoDa(o.stato),
      nasc: o.nasc || ''
    };
    if (sino(o.raro) && !o.livello) base.livello = 2;
    const mm = !o.coppia && /^(.+?)\s+e\s+(.+)$/i.exec(o.nome || '');
    if (mm) {
      let n1 = mm[1].trim(),
        n2 = mm[2].trim(),
        cg = o.cognome || '';
      if (!cg) {
        const pz = n2.split(/\s+/);
        if (pz.length > 1) {
          cg = pz.pop();
          n2 = pz.join(' ');
        }
      }
      let s1 = sessoDaNome(n1),
        s2 = sessoDaNome(n2);
      if (s1 === s2) {
        s1 = 'M';
        s2 = 'F';
        doppi++;
      }
      const k = '__riga' + ncp++;
      const a = normP(
          Object.assign(
            { id: 0, nome: n1, cognome: cg, sesso: s1 },
            JSON.parse(JSON.stringify(base))
          )
        ),
        b = normP(
          Object.assign(
            { id: 0, nome: n2, cognome: cg, sesso: s2 },
            JSON.parse(JSON.stringify(base))
          )
        );
      if (a.email) emSc++;
      a.nasc = b.nasc = '';
      a.email = b.email = '';
      a._c = b._c = k;
      coppie.set(k, [a, b]);
      out.push(a, b);
      return;
    }
    const p = normP(
      Object.assign(
        {
          id: 0,
          nome: o.nome || '',
          nome2: o.nome2 || '',
          cognome: o.cognome || '',
          sesso: /^(f|donna|moglie)/i.test(o.sesso || '')
            ? 'F'
            : /^(m|uomo|marito)/i.test(o.sesso || '')
              ? 'M'
              : ''
        },
        base
      )
    );
    if (!emailOk(p.email)) emErr.push(i + 2);
    p._c = (o.coppia || '').trim();
    p._id = /^\d+$/.test(o.id || '') ? +o.id : null;
    if (p._c) {
      if (!coppie.has(p._c)) coppie.set(p._c, []);
      coppie.get(p._c).push(p);
    }
    out.push(p);
  });
  let nc = 0;
  const ss = [];
  coppie.forEach((l, k) => {
    if (l.length === 1) avvisi.push(`Famiglia «${k}»: una sola riga, trattata come singolo.`);
    else if (l.length > 2)
      avvisi.push(
        `Famiglia «${k}»: ${l.length} righe con lo stesso valore, abbinate a due a due nell'ordine del file${l.length % 2 ? " (l'ultima resta singola)" : ''}.`
      );
    for (let i = 0; i + 1 < l.length; i += 2) {
      nc++;
      l[i].coppiaId = l[i + 1].coppiaId = nc;
      if (l[i].sesso && l[i].sesso === l[i + 1].sesso) ss.push(k);
    }
  });
  {
    if (ss.length)
      avvisi.push(
        `${ss.length} coppie con fratelli dello stesso sesso (${ss.slice(0, 3).join('; ')}): verificare il sesso dopo l'importazione.`
      );
  }
  if (ncp)
    avvisi.unshift(
      `${ncp} righe con due nomi separati da «e» sono state trasformate in coppie (ruoli e dati comuni applicati a entrambi).` +
        (doppi
          ? ` In ${doppi} casi il sesso non era deducibile dai nomi: assunti marito e moglie.`
          : ' Il sesso è dedotto dai nomi: da verificare.')
    );
  if (emErr.length)
    avvisi.push(
      `Email dal formato non valido (importate comunque, da verificare) alle righe ${emErr.slice(0, 10).join(', ')}${emErr.length > 10 ? '…' : ''}.`
    );
  if (emSc)
    avvisi.push(
      `${emSc} righe con due nomi avevano un'email: non è stata importata, perché ogni coniuge ha la propria.`
    );
  out.forEach(p => {
    delete p._c;
  });
  return { persone: out, coppie: nc, avvisi, cols: new Set(col.filter(Boolean)) };
}
const chiaveP = p => norm(p.nome) + '|' + norm(p.cognome),
  chiaveP2 = p => norm((p.nome + ' ' + (p.nome2 || '')).trim()) + '|' + norm(p.cognome);
function applicaImport(nuovi, modo, cols) {
  if (modo === 'sostituisci') {
    const vecchi = new Map(),
      usati = new Set();
    S.persone.forEach(p =>
      [chiaveP2(p), chiaveP(p)].forEach(k => {
        if (!vecchi.has(k)) vecchi.set(k, p);
      })
    );
    const vecId = new Map(S.persone.map(p => [p.id, p]));
    nuovi.forEach(n => {
      let v = null;
      if (n._id != null) {
        const c = vecId.get(n._id);
        if (
          c &&
          !usati.has(c) &&
          (norm(c.cognome) === norm(n.cognome) || norm(c.nome) === norm(n.nome))
        )
          v = c;
      }
      if (!v)
        for (const k of [chiaveP(n), chiaveP2(n)]) {
          const c = vecchi.get(k);
          if (c && !usati.has(c)) {
            v = c;
            break;
          }
        }
      if (v) {
        n.id = v.id;
        usati.add(v);
        if (v.indirizzo === n.indirizzo && v.lat != null) {
          n.lat = v.lat;
          n.lng = v.lng;
        }
        if (cols)
          ['idoneo', 'dispS', 'dispM', 'ciclo', 'email'].forEach(k => {
            if (!cols.has(k)) n[k] = v[k];
          });
      }
    });
    nuovi.forEach(n => {
      delete n._id;
    });
    let nx = Math.max(0, ...S.persone.map(p => p.id), ...nuovi.map(p => p.id)) + 1;
    nuovi.forEach(n => {
      if (!n.id) n.id = nx++;
    });
    S.persone = nuovi;
  } else {
    nuovi.forEach(n => {
      delete n._id;
    });
    const ex = new Set(S.persone.flatMap(p => [chiaveP(p), chiaveP2(p)]));
    let nx = nuovoId(),
      off = S.persone.reduce((m, p) => Math.max(m, p.coppiaId || 0), 0),
      sal = 0;
    const mp = new Map();
    nuovi.forEach(n => {
      if (ex.has(chiaveP(n)) || ex.has(chiaveP2(n))) {
        sal++;
        return;
      }
      n.id = nx++;
      if (n.coppiaId != null) {
        if (!mp.has(n.coppiaId)) mp.set(n.coppiaId, ++off);
        n.coppiaId = mp.get(n.coppiaId);
      }
      S.persone.push(n);
    });
    if (sal) toast(`${sal} fratelli già presenti sono stati saltati.`);
  }
  S.persone.forEach(p => {
    if (p.coppiaId != null && S.persone.filter(q => q.coppiaId === p.coppiaId).length !== 2)
      p.coppiaId = null;
  });
  const du = unicitaRuoli();
  sincronizzaCoppie();
  ordina();
  riindicizza();
  S.selId = null;
  S.board = { sab: null, mar: null };
  serieAzzera();
  S.lock.clear();
  modificato(`Importazione da file (${modo}): ${nuovi.length} fratelli`);
  rendiFratelli();
  rendiDettaglio();
  rendiBoard('sab');
  rendiBoard('mar');
  if (du) toast('Responsabile e vice duplicati nel file: mantenuto il primo di ciascuno.');
}
function scarica(nome, testo, tipo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([testo], { type: tipo || 'text/csv;charset=utf-8' }));
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}
