/* ---- v0.65: maschera di inserimento a passi ----
   «+ Nuovo» chiede prima «Famiglia» o «Singolo». Singolo: i dati di un solo fratello. Famiglia: dati comuni, marito, moglie, poi i figli
   uno alla volta; infine riepilogo e «Salva» o «Salva e aggiungi un altro» (si torna alla scelta iniziale). A destra l'elenco di quanto
   inserito in questa sessione. Nessun controllo dei doppioni nella maschera: la proposta di unione (v0.63) parte dopo l'inserimento.
   Ogni salvataggio è una modifica annullabile; la georeferenziazione parte dalla modifica dei dati. ---- */
const INS = {
  tipo: null,
  passo: 'tipo',
  sub: 'chiedi',
  v: {},
  figli: [],
  geo: null,
  n: 0,
  ultimo: '',
  ids: [],
  lista: [],
  chiedi: false
};
const INS_IND = 'Indirizzo (via, numero, CAP, città)';
const INS_PASSI = {
  fam: ['comuni', 'marito', 'moglie', 'figli', 'fine'],
  sing: ['sing', 'figli', 'fine']
};
const INS_CAMPI = {
  comuni: [
    'La famiglia',
    [
      ['fam_cognome', 'Cognome della famiglia * (quello del marito)'],
      ['indirizzo', INS_IND],
      ['casa', 'Casa per i gruppi', 'sn'],
      ['auto', 'Auto disponibile', 'sn']
    ]
  ],
  marito: [
    'Il marito',
    [
      ['m_nome', 'Nome'],
      ['m_tel', 'Telefono'],
      ['m_nasc', 'Data di nascita', 'data']
    ]
  ],
  moglie: [
    'La moglie',
    [
      ['f_nome', 'Nome'],
      ['f_cognome', 'Cognome (solo se diverso)'],
      ['f_tel', 'Telefono'],
      ['f_nasc', 'Data di nascita', 'data']
    ]
  ],
  figli: [
    'Un figlio',
    [
      ['c_nome', 'Nome del figlio'],
      ['c_nasc', 'Data di nascita', 'data']
    ]
  ],
  sing: [
    'Il fratello',
    [
      ['s_nome', 'Nome *'],
      ['s_cognome', 'Cognome *'],
      ['s_sesso', 'Sesso', 'ses'],
      ['s_tel', 'Telefono'],
      ['s_nasc', 'Data di nascita', 'data'],
      ['indirizzo', INS_IND],
      ['casa', 'Casa per i gruppi', 'sn'],
      ['auto', 'Auto disponibile', 'sn']
    ]
  ]
};
const INS_NOTE = {
  comuni: 'Il cognome è obbligatorio; gli altri dati si possono completare dopo.',
  marito: 'Se manca il marito, lascia vuoto e passa alla moglie.',
  moglie:
    'Serve almeno il nome del marito o della moglie; con entrambi i nomi si forma una coppia.',
  figli:
    'Un figlio alla volta, con la data di nascita se la conosci. Se non ce ne sono o hai finito, premi «Avanti».',
  sing: 'Nome e cognome sono obbligatori; gli altri dati si possono completare dopo.',
  fine: 'Controlla i dati e salva.'
};
function insCampo([k, et, t], v) {
  const id = 'ins-' + k,
    val = v == null ? '' : esc(v);
  if (t === 'sn')
    return `<div class="fld in-c"><label for="${id}">${et}</label><select id="${id}" data-c="${k}"><option value="sì"${v === 'no' ? '' : ' selected'}>Sì</option><option value="no"${v === 'no' ? ' selected' : ''}>No</option></select></div>`;
  if (t === 'ses')
    return `<div class="fld in-c"><label for="${id}">${et}</label><select id="${id}" data-c="${k}"><option value=""${v ? '' : ' selected'}>Non indicato</option><option value="M"${v === 'M' ? ' selected' : ''}>Maschio</option><option value="F"${v === 'F' ? ' selected' : ''}>Femmina</option></select></div>`;
  if (t === 'data')
    return `<div class="fld in-c"><label for="${id}">${et}</label>${dtHtml(`id="${id}" data-c="${k}" inputmode="numeric"`, v || '', 'gg/mm/aaaa')}</div>`;
  return `<div class="fld in-c"><label for="${id}">${et}</label><input type="text" id="${id}" data-c="${k}"${k === 'indirizzo' ? ' data-ins="1"' : ''} autocomplete="off" value="${val}"></div>`;
}
const insFigliTxt = () => INS.figli.map(c => c.nome + (c.nasc ? ` (${c.nasc})` : '')).join(', ');
function insLeggi(h) {
  const v = {};
  $$('#ins-body [data-c]', h).forEach(x => {
    v[x.dataset.c] = x.value.replace(/\s+/g, ' ').trim();
  });
  return v;
}
/* I dati scritti nel passo corrente entrano nello stato (senza figlio in corso, che ha il suo pulsante). */
function insRaccogli(h) {
  const v = insLeggi(h);
  Object.keys(v).forEach(k => {
    if (!/^c_/.test(k)) INS.v[k] = v[k];
  });
  const gi = $('[data-c="indirizzo"]', h);
  if (gi) INS.geo = gi._geo && gi._geo.t === v.indirizzo ? gi._geo : null;
  return v;
}
const insSporca = h =>
  INS.tipo !== null &&
  (Object.values(INS.v).some(x => x && x !== 'sì' && x !== 'no') ||
    INS.figli.length > 0 ||
    $$('#ins-body input[data-c]', h).some(x => x.value.trim()));
function insMsg(h, t) {
  const e = $('#ins-e', h);
  e.hidden = !t;
  e.textContent = t || '';
}
function insLista(h) {
  const l = $('#ins-l', h);
  l.innerHTML = INS.lista.length
    ? INS.lista.map(x => `<li>${esc(x)}</li>`).join('')
    : '<li class="mut">Nessuno ancora</li>';
  $('#ins-c', h).textContent = INS.n ? `Totale: ${INS.n}` : '';
  l.scrollTop = l.scrollHeight;
}
function insRiepilogo() {
  const v = INS.v,
    r = [];
  if (INS.tipo === 'sing')
    r.push(
      [
        'Fratello',
        [v.s_nome, v.s_cognome].filter(Boolean).join(' ') +
          (v.s_sesso ? ` (${v.s_sesso === 'M' ? 'maschio' : 'femmina'})` : '')
      ],
      ['Telefono', v.s_tel],
      ['Nascita', v.s_nasc]
    );
  else
    r.push(
      ['Famiglia', v.fam_cognome],
      ['Marito', v.m_nome && [v.m_nome, v.m_tel, v.m_nasc].filter(Boolean).join(' · ')],
      [
        'Moglie',
        v.f_nome &&
          [v.f_nome + (v.f_cognome ? ' ' + v.f_cognome : ''), v.f_tel, v.f_nasc]
            .filter(Boolean)
            .join(' · ')
      ]
    );
  r.push(
    ['Indirizzo', v.indirizzo],
    ['Casa / auto', `casa ${v.casa === 'no' ? 'no' : 'sì'} · auto ${v.auto === 'no' ? 'no' : 'sì'}`]
  );
  r.push(['Figli', INS.figli.length ? insFigliTxt() : '']);
  return `<dl class="ins-r">${r.map(([k, x]) => `<dt>${k}</dt><dd>${x ? esc(x) : '<span class="mut">—</span>'}</dd>`).join('')}</dl>`;
}
function insDisegna(h) {
  const k = INS.passo,
    fam = INS.tipo === 'fam',
    ps = INS_PASSI[INS.tipo] || [],
    i = ps.indexOf(k),
    b = $('#ins-body', h);
  $('#ins-t', h).textContent =
    k === 'tipo'
      ? 'Che cosa vuoi inserire?'
      : INS.tipo === 'fam'
        ? `Famiglia · passo ${i + 1} di ${ps.length}`
        : `Singolo · passo ${i + 1} di ${ps.length}`;
  $('#ins-nota', h).textContent =
    k === 'figli' && INS.sub === 'scrivi'
      ? 'Scrivi il nome e, se la conosci, la data di nascita; poi «Aggiungi».'
      : k === 'tipo'
        ? 'Scegli «Famiglia» (marito, moglie e figli) oppure «Singolo» (un solo fratello).'
        : INS_NOTE[k];
  let foot = '';
  if (k === 'tipo') {
    b.innerHTML = `<div class="ins-sc"><button type="button" class="btn pri" data-s="fam" title="Marito e moglie in una scheda, con indirizzo e figli in comune (tasto F)">Famiglia</button><button type="button" class="btn pri" data-s="sing" title="Un solo fratello (tasto S)">Singolo</button></div>`;
    foot = `<button class="btn" id="ins-x" type="button" title="Chiude la maschera (Esc)">Chiudi</button>`;
  } else {
    if (k === 'fine') {
      b.innerHTML = insRiepilogo();
      foot = `<button class="btn" data-a="indietro" type="button">Indietro</button>${INS.tipo === 'sing' ? '<button class="btn" data-a="famiglia" type="button" title="Salva e apre l\'elenco dei fratelli con cui formare una famiglia">Salva e unisci come famiglia…</button>' : ''}<button class="btn" data-a="altro" type="button" title="Salva e torna alla scelta Famiglia o Singolo (Ctrl+Invio)">Salva e aggiungi un altro</button><button class="btn pri" data-a="salva" type="button" title="Salva e chiude la maschera">Salva</button>`;
    } else if (k === 'figli' && INS.sub === 'chiedi') {
      const n = INS.figli.length;
      b.innerHTML = `<div class="ins-s"><h3>I figli</h3><div class="ins-fl">${n ? `<b>Già indicati:</b> ${esc(insFigliTxt())}` : '<span class="mut">Nessun figlio indicato.</span>'}</div><p style="margin:.5rem 0 0">${n ? 'Vuoi aggiungerne un altro?' : 'Ci sono figli da aggiungere?'}</p></div>`;
      foot = `<button class="btn" data-a="indietro" type="button">Indietro</button><button class="btn" data-a="figlio" type="button">Aggiungi un figlio</button><button class="btn pri" data-a="avanti" type="button">Avanti</button>`;
    } else if (k === 'figli') {
      const [tit, cs] = INS_CAMPI.figli;
      b.innerHTML = `<div class="ins-s"><h3>${tit}</h3><div class="ins-g">${cs.map(c => insCampo(c, '')).join('')}</div></div>`;
      foot = `<button class="btn" data-a="fanulla" type="button">Annulla il figlio</button><button class="btn pri" data-a="fsalva" type="button">Aggiungi</button>`;
    } else {
      const [tit, cs] = INS_CAMPI[k];
      b.innerHTML = `<div class="ins-s"><h3>${tit}</h3><div class="ins-g">${cs.map(c => insCampo(c, INS.v[c[0]])).join('')}</div></div>`;
      foot = `<button class="btn" data-a="indietro" type="button">Indietro</button><button class="btn pri" data-a="avanti" type="button">Avanti</button>`;
    }
  }
  if (k !== 'tipo')
    foot =
      `<button class="btn" id="ins-x" type="button" title="Chiude la maschera (Esc)" style="margin-right:auto">Chiudi</button>` +
      foot;
  $('#ins-foot', h).innerHTML = foot;
  insMsg(h, '');
  const p = $('#ins-body [data-c]', h) || $('#ins-body button', h) || $('#ins-foot .pri', h);
  if (p) p.focus();
}
function insVai(h, passo) {
  INS.passo = passo;
  insDisegna(h);
}
/* Controlla i dati del passo corrente; true se si può proseguire. */
function insValida(h, k, v) {
  const campo = c => $(`#ins-body [data-c="${c}"]`, h),
    err = (m, c) => {
      insMsg(h, m);
      if (c && campo(c)) campo(c).focus();
      return false;
    },
    nasc = c => {
      if (!v[c]) return true;
      const n = tbNorm('nasc', v[c]);
      if (n.err) return err(n.err, c);
      v[c] = n.v;
      INS.v[c] = n.v;
      return true;
    };
  if (k === 'comuni' && !v.fam_cognome)
    return err('Il cognome della famiglia è obbligatorio.', 'fam_cognome');
  if (k === 'marito') return nasc('m_nasc');
  if (k === 'moglie') {
    if (!nasc('f_nasc')) return false;
    if (!INS.v.m_nome && !v.f_nome)
      return err('Indica almeno il nome del marito o della moglie.', 'f_nome');
    return true;
  }
  if (k === 'sing') {
    if (!v.s_nome || !v.s_cognome)
      return err('Nome e cognome sono entrambi obbligatori.', v.s_nome ? 's_cognome' : 's_nome');
    return nasc('s_nasc');
  }
  return true;
}
/* Figlio in corso: lo aggiunge all'elenco. false se manca il nome o la data non è valida. */
function insFiglioSalva(h) {
  const v = insLeggi(h);
  if (!v.c_nome) {
    insMsg(h, 'Indica il nome del figlio.');
    $('[data-c="c_nome"]', h).focus();
    return false;
  }
  let nasc = v.c_nasc;
  if (nasc) {
    const n = tbNorm('nasc', nasc);
    if (n.err) {
      insMsg(h, n.err);
      $('[data-c="c_nasc"]', h).focus();
      return false;
    }
    nasc = n.v;
  }
  INS.figli.push({ nome: v.c_nome, nasc });
  INS.sub = 'chiedi';
  insDisegna(h);
  return true;
}
function insAvanti(h) {
  const k = INS.passo,
    ps = INS_PASSI[INS.tipo];
  if (k === 'figli') {
    if (INS.sub === 'scrivi') {
      insFiglioSalva(h);
      return;
    }
    INS.sub = 'chiedi';
    insVai(h, ps[ps.indexOf(k) + 1]);
    return;
  }
  const v = insRaccogli(h);
  if (!insValida(h, k, v)) return;
  INS.sub = 'chiedi';
  insVai(h, ps[ps.indexOf(k) + 1]);
}
function insIndietro(h) {
  const ps = INS_PASSI[INS.tipo],
    i = ps.indexOf(INS.passo);
  if (INS.passo !== 'fine' && INS.passo !== 'figli') insRaccogli(h);
  INS.sub = 'chiedi';
  if (i <= 0) {
    INS.tipo = null;
    INS.passo = 'tipo';
  } else INS.passo = ps[i - 1];
  insDisegna(h);
}
function insScegli(h, t) {
  INS.tipo = t;
  LS.s('insTipo', t);
  INS.passo = INS_PASSI[t][0];
  INS.sub = 'chiedi';
  insDisegna(h);
}
function insAzzera() {
  INS.tipo = null;
  INS.passo = 'tipo';
  INS.sub = 'chiedi';
  INS.v = {};
  INS.figli = [];
  INS.geo = null;
  INS.chiedi = false;
}
/* Singolo appena salvato: elenco dei fratelli con cui formare una famiglia. */
async function insUnisci(p0) {
  const c = await dlgFamiglia(p0);
  if (!c || c.coppiaId != null || p0.coppiaId != null) return;
  unisciFamiglia(p0, c);
  rendiFratelli();
  rendiDettaglio();
  toast(`Famiglia formata: ${nomeC(p0)} e ${nomeC(c)}.`);
}
/* Dopo l'ultimo salvataggio o alla chiusura: la lista mostra l'ultimo inserito. */
function insFine() {
  const h = $('#host');
  h.onkeydown = null;
  chiudiHost();
  if (!INS.ids.length) return;
  const id = INS.ids[INS.ids.length - 1];
  INS.ids = [];
  INS.n = 0;
  INS.ultimo = '';
  INS.lista = [];
  azzeraFiltri();
  if (!S.byId.has(id)) return;
  S.selId = id;
  rendiFratelli();
  rendiDettaglio();
  const r = $(`#f-tab tr[data-id="${id}"]`);
  if (r) r.scrollIntoView({ block: 'center' });
  if (innerWidth <= 1000) pannelloOv(true);
  else if ($('#split-fr').classList.contains('coll')) comprimi(false);
}
/* Salva i dati raccolti: true se salvato. altro: si torna alla scelta Famiglia o Singolo. */
function insSalva(h, altro) {
  const v = INS.v;
  let spec;
  if (INS.tipo === 'fam') {
    if (!v.fam_cognome || (!v.m_nome && !v.f_nome)) {
      insMsg(h, 'Mancano il cognome della famiglia o almeno un nome.');
      return false;
    }
    spec = [];
    if (v.m_nome)
      spec.push({
        nome: v.m_nome,
        cognome: v.fam_cognome,
        sesso: 'M',
        tel: v.m_tel,
        nasc: v.m_nasc
      });
    if (v.f_nome)
      spec.push({
        nome: v.f_nome,
        cognome: v.f_cognome || v.fam_cognome,
        sesso: 'F',
        tel: v.f_tel,
        nasc: v.f_nasc
      });
  } else {
    if (!v.s_nome || !v.s_cognome) {
      insMsg(h, 'Nome e cognome sono entrambi obbligatori.');
      return false;
    }
    spec = [
      { nome: v.s_nome, cognome: v.s_cognome, sesso: v.s_sesso, tel: v.s_tel, nasc: v.s_nasc }
    ];
  }
  const geo = INS.geo && INS.geo.t === v.indirizzo ? INS.geo : null,
    figli = insFigliTxt(),
    ps = [];
  spec.forEach(x => {
    const p = normP({
      id: nuovoId(),
      nome: x.nome,
      cognome: x.cognome,
      sesso: x.sesso || '',
      tel: x.tel || '',
      nasc: x.nasc || '',
      indirizzo: v.indirizzo || '',
      figli,
      casa: v.casa !== 'no',
      auto: v.auto !== 'no',
      lat: geo ? geo.lat : null,
      lng: geo ? geo.lng : null
    });
    S.persone.push(p);
    ps.push(p);
  });
  if (ps.length === 2) {
    const c = nuovaCoppia();
    ps.forEach(p => {
      p.coppiaId = c;
    });
  }
  riindicizza();
  sincronizzaCoppie();
  ordina();
  riindicizza();
  const et = ps.map(nomeC).join(' e ');
  modificato(`Inserimento: ${et}`);
  INS.n++;
  INS.ultimo = et;
  INS.ids.push(ps[0].id);
  INS.lista.push(
    et + (figli ? ` · ${INS.figli.length} ${INS.figli.length === 1 ? 'figlio' : 'figli'}` : '')
  );
  S.selId = ps[0].id;
  rendiFratelli();
  if (altro) {
    insAzzera();
    insDisegna(h);
    insLista(h);
    toast(`Inserito: ${et}.`);
  }
  return true;
}
function insAnnulla(h) {
  if (insSporca(h) && !INS.chiedi) {
    INS.chiedi = true;
    insMsg(
      h,
      'Ci sono dati non salvati. Premi di nuovo «Chiudi» (o Esc) per chiudere senza salvarli.'
    );
    return;
  }
  INS.chiedi = false;
  insFine();
}
function apriInserimento() {
  insAzzera();
  INS.n = 0;
  INS.ultimo = '';
  INS.ids = [];
  INS.lista = [];
  modale(
    `<div class="ins-w" id="ins-w"><h2>Nuovi fratelli</h2>
    <div class="ins-2"><div class="ins-main"><h3 id="ins-t" style="margin:.1rem 0 .2rem"></h3><div class="mut" id="ins-nota" style="font-size:.8rem;margin:.1rem 0 .6rem"></div>
      <div id="ins-body"></div><div class="note" id="ins-e" hidden></div>
      <div class="row" id="ins-foot" style="justify-content:flex-end;flex-wrap:wrap;gap:.4rem;margin-top:.6rem"></div></div>
    <aside class="ins-side" aria-label="Inseriti in questa sessione"><h3>Inseriti in questa sessione</h3><ul id="ins-l"></ul><div class="mut" id="ins-c" style="font-size:.8rem"></div></aside></div></div>`,
    h => {
      insDisegna(h);
      insLista(h);
      h.addEventListener('click', e => {
        if (!e.target.closest('#ins-w')) return;
        const s = e.target.closest('[data-s]');
        if (s) {
          insScegli(h, s.dataset.s);
          return;
        }
        if (e.target.closest('#ins-x')) {
          insAnnulla(h);
          return;
        }
        const a = e.target.closest('[data-a]');
        if (!a) return;
        const k = a.dataset.a;
        if (k === 'avanti') insAvanti(h);
        else if (k === 'indietro') insIndietro(h);
        else if (k === 'figlio') {
          INS.sub = 'scrivi';
          insDisegna(h);
        } else if (k === 'fsalva') insFiglioSalva(h);
        else if (k === 'fanulla') {
          INS.sub = 'chiedi';
          insDisegna(h);
        } else if (k === 'salva') {
          if (insSalva(h, false)) insFine();
        } else if (k === 'famiglia') {
          if (insSalva(h, false)) {
            const p0 = S.byId.get(INS.ids[INS.ids.length - 1]);
            insFine();
            if (p0) insUnisci(p0);
          }
        } else if (k === 'altro') insSalva(h, true);
      });
      h.onkeydown = e => {
        if (!$('#ins-w', h)) {
          h.onkeydown = null;
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          insAnnulla(h);
          return;
        }
        const tx = e.target.closest('input,select,textarea');
        if (
          INS.passo === 'tipo' &&
          !tx &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          /^[fFsS]$/.test(e.key)
        ) {
          e.preventDefault();
          insScegli(h, /f/i.test(e.key) ? 'fam' : 'sing');
          return;
        }
        if (e.key !== 'Enter') return;
        if (INS.passo === 'fine') {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            insSalva(h, true);
          }
          return;
        }
        if (e.target.closest('button')) return;
        if (!tx) return;
        e.preventDefault();
        const cs = $$('#ins-body [data-c]', h),
          i = cs.indexOf(e.target);
        if (i < 0) return;
        if (i < cs.length - 1 && !e.ctrlKey && !e.metaKey) cs[i + 1].focus();
        else insAvanti(h);
      };
    },
    true
  );
}
$('#f-nuovo').addEventListener('click', apriInserimento);
Object.assign(window.__tesseract, {
  INS,
  apriInserimento,
  insSalva,
  insLeggi,
  insAvanti,
  insScegli,
  modElenco,
  apriPdfElenco
});
