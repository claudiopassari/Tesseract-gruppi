/* ---- v0.63: unione dei contatti simili. Il programma propone, l'utente decide. ----
   Dati nel file: S.unite = [{da,a}] (il fratello «da» è stata unita ad «a»: l'identificativo eliminato resta risolvibile ovunque compaia,
   anche negli eventi del calendario, che stanno su Google e non vengono riscritti) e S.respinti = ['a-b'] (coppie dichiarate diverse).
   Il resto (proposte in attesa) è solo di sessione e si ricalcola con «Cerca doppioni». ---- */
const UN = { noti: new Set(), prop: [], t: 0, dlg: null };
const unChiave = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
const unRespinto = (a, b) => S.respinti.includes(unChiave(a, b));
/* ---- Identificativi eliminati: «da» → «a», con catene (A in B, poi B in C). Un alias vale solo se «da» non esiste più e «a» esiste. ---- */
function unAlias() {
  const m = new Map();
  (S.unite || []).forEach(r => {
    if (r && r.da != null) m.set(+r.da, +r.a);
  });
  const out = new Map();
  m.forEach((a, da) => {
    if (S.byId.has(da)) return;
    let x = a,
      n = 0;
    while (m.has(x) && !S.byId.has(x) && n++ < 50) x = m.get(x);
    if (S.byId.has(x) && x !== da) out.set(da, x);
  });
  return out;
}
const unRisolvi = id => {
  const a = unAlias();
  return a.has(id) ? a.get(id) : id;
};
/* Riscrive nell'evento gli identificativi eliminati con quelli conservati. L'originale resta in e.orig, così l'annullamento li ripristina. */
function unRimappaEv(e, m) {
  m = m || unAlias();
  if (!e || !(e.unita || e.gruppi || e.orig)) return;
  const b = e.orig || { unita: e.unita, gruppi: e.gruppi };
  const ru = us => {
    const tutti = new Set(us.flat());
    return us
      .map(u => {
        const r = [];
        u.forEach(id => {
          const x = m.get(id);
          if (x == null) {
            if (!r.includes(id)) r.push(id);
          } else if (!tutti.has(x) && !r.includes(x)) r.push(x);
        });
        return r;
      })
      .filter(u => u.length);
  };
  if (!m.size) {
    if (e.orig) {
      e.unita = e.orig.unita;
      e.gruppi = e.orig.gruppi;
      delete e.orig;
      e.membri = e.unita ? e.unita.flat() : (e.gruppi || []).flatMap(g => g.unita).flat();
    }
    return;
  }
  const cl = JSON.parse(JSON.stringify({ unita: b.unita, gruppi: b.gruppi }));
  let cambia = false;
  if (cl.unita) {
    const n = ru(cl.unita);
    cambia = JSON.stringify(n) !== JSON.stringify(cl.unita);
    cl.unita = n;
  }
  if (cl.gruppi)
    cl.gruppi = cl.gruppi.map(g => {
      const n = ru(g.unita),
        r0 = g.resp == null ? null : m.has(g.resp) ? m.get(g.resp) : g.resp,
        u = r0 == null ? null : n.find(x => x.includes(r0)),
        resp = u ? uk(u) : r0;
      if (JSON.stringify(n) !== JSON.stringify(g.unita) || resp !== g.resp) cambia = true;
      return { unita: n, resp };
    });
  if (!cambia) {
    if (e.orig) {
      e.unita = e.orig.unita;
      e.gruppi = e.orig.gruppi;
      delete e.orig;
    }
    return;
  }
  if (!e.orig) e.orig = JSON.parse(JSON.stringify({ unita: e.unita, gruppi: e.gruppi }));
  if (cl.unita) e.unita = cl.unita;
  if (cl.gruppi) e.gruppi = cl.gruppi;
  e.membri = e.unita ? e.unita.flat() : (e.gruppi || []).flatMap(g => g.unita).flat();
}
function unRimappaTutti() {
  const m = unAlias();
  S.eventi.forEach(e => unRimappaEv(e, m));
}
/* ---- Confronto di due fratelli ---- */
const unN = s => nrm(s);
function unLev(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  const d = [];
  for (let i = 0; i <= a.length; i++) {
    d[i] = [i];
    for (let j = 1; j <= b.length; j++) d[i][j] = i ? 0 : j;
  }
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return d[a.length][b.length];
}
/* Nome simile: uguale, iniziale («M.»), uno contenuto nell'altro («Maria» e «Maria Grazia») o con una lettera di differenza (refuso). */
function unNomeSim(a, b) {
  a = unN(a);
  b = unN(b);
  if (!a || !b) return null;
  if (a === b) return 'uguale';
  const ia = a.replace(/ /g, ''),
    ib = b.replace(/ /g, '');
  if (ia === ib) return 'uguale';
  if ((ia.length === 1 && ib.startsWith(ia)) || (ib.length === 1 && ia.startsWith(ib)))
    return 'iniziale';
  const ta = a.split(' '),
    tb = b.split(' '),
    [c, l] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  if (c.every(t => l.includes(t))) return 'parziale';
  if (Math.min(ia.length, ib.length) >= 4 && unLev(ia, ib) <= 1) return 'simile';
  return null;
}
const unCogEq = (a, b) => {
  a = unN(a).replace(/ /g, '');
  b = unN(b).replace(/ /g, '');
  return !!a && a === b;
};
function unGenere(p, q) {
  return !p.sesso || !q.sesso || p.sesso === q.sesso;
}
const unVuota = p => !unN(p.nome) && !unN(p.cognome);
/* null se le due fratelli non sono candidate; altrimenti {liv:'forte'|'media', deb, motivi}. Mai tra i coniugi della stessa coppia. */
function unConfronta(p, q) {
  if (!p || !q || p.id === q.id) return null;
  if (p.coppiaId != null && p.coppiaId === q.coppiaId) return null;
  if (unVuota(p) || unVuota(q) || !unGenere(p, q)) return null;
  const mot = [];
  let forte = false,
    media = false;
  const tp = normNum(p.tel),
    tq = normNum(q.tel);
  if (tp && tq && tp === tq) {
    forte = true;
    mot.push('stesso telefono');
  }
  if (p.email && q.email && normEmail(p.email) === normEmail(q.email)) {
    forte = true;
    mot.push('stessa email');
  }
  if (unCogEq(p.cognome, q.cognome)) {
    const s = unNomeSim(p.nome, q.nome);
    if (s) {
      media = true;
      mot.push(
        s === 'uguale'
          ? 'stesso nome e cognome'
          : 'stesso cognome e nome simile (' +
              (s === 'iniziale'
                ? 'iniziale'
                : s === 'parziale'
                  ? 'nome incompleto'
                  : 'scritto in modo diverso') +
              ')'
      );
    }
  } else if (
    unNomeSim(p.nome, q.cognome) &&
    unNomeSim(p.cognome, q.nome) &&
    unN(p.nome) !== unN(p.cognome)
  ) {
    media = true;
    mot.push('nome e cognome invertiti');
  }
  if (!media)
    return null; /* v0.65.4: telefono o email uguali non bastano da soli (genitori e figli adulti, numeri condivisi): serve anche un nome simile */
  let deb = false;
  const ia = unN(p.indirizzo),
    ib = unN(q.indirizzo);
  if (ia && ia === ib) {
    deb = true;
    mot.push('stesso indirizzo');
  } else if (
    p.lat != null &&
    q.lat != null &&
    Math.abs(p.lat - q.lat) < 1e-5 &&
    Math.abs(p.lng - q.lng) < 1e-5
  ) {
    deb = true;
    mot.push('stesse coordinate');
  }
  return { liv: forte ? 'forte' : 'media', deb, motivi: mot };
}
/* Tutte le coppie candidate tra due gruppi di fratelli (xs contro tutte le altre se ys è omesso). */
function unCerca(xs, ys) {
  const out = new Map();
  (ys || S.persone).forEach(y =>
    xs.forEach(x => {
      if (x === y) return;
      const k = unChiave(x.id, y.id);
      if (out.has(k) || unRespinto(x.id, y.id)) return;
      const c = unConfronta(x, y);
      if (c) out.set(k, { a: Math.min(x.id, y.id), b: Math.max(x.id, y.id) });
    })
  );
  return [...out.values()];
}
/* Proposte ancora valide (i fratelli esistono, non respinte, ancora simili): sparisce da sola quando il problema è risolto. */
function unValide() {
  UN.prop = UN.prop.filter(x => {
    const p = S.byId.get(x.a),
      q = S.byId.get(x.b);
    return p && q && !unRespinto(x.a, x.b) && unConfronta(p, q);
  });
  return UN.prop;
}
function unAvviso() {
  let n = 0;
  try {
    n = unValide().length;
  } catch (e) {}
  if (!n) {
    avviso('unioni');
    return;
  }
  const p = n === 1 ? [S.byId.get(UN.prop[0].a), S.byId.get(UN.prop[0].b)] : null;
  avviso('unioni', {
    liv: 'avv',
    t: p ? `Possibile doppione: ${nomeC(p[0])} e ${nomeC(p[1])}` : `${n} possibili doppioni`,
    d: 'Il programma propone, decidi tu: confronta i dati e scegli se unirli.',
    b: 'Esamina',
    fn: unApri,
    pag: 'fratelli'
  });
  const c = $('#f-nunio');
  if (c) {
    c.hidden = !n;
    c.textContent = n;
  }
}
/* ---- Rilevamento automatico: dopo ogni aggiunta o importazione, solo tra i nominativi nuovi e gli altri ---- */
function unBase() {
  UN.noti = new Set(S.persone.map(p => p.id));
}
function unOsserva() {
  clearTimeout(UN.t);
  UN.t = setTimeout(unScan, 600);
}
function unScan() {
  clearTimeout(UN.t);
  const nuovi = S.persone.filter(p => !UN.noti.has(p.id));
  if (!nuovi.length) {
    unAvviso();
    return;
  }
  nuovi.forEach(p => UN.noti.add(p.id));
  const tr = unCerca(nuovi);
  tr.forEach(c => {
    if (!UN.prop.some(x => x.a === c.a && x.b === c.b)) UN.prop.push(c);
  });
  unAvviso();
}
/* ---- Dettagli dei campi confrontati ---- */
const UN_CAMPI = [
  ['cognome', 'Cognome'],
  ['nome', 'Nome'],
  ['nome2', 'Altri nomi'],
  ['sesso', 'Sesso'],
  ['tel', 'Telefono'],
  ['email', 'Email'],
  ['nasc', 'Nascita'],
  ['indirizzo', 'Indirizzo'],
  ['figli', 'Figli'],
  ['ruoli', 'Ruoli'],
  ['carismaNota', 'Nota carisma'],
  ['livello', 'Frequenza'],
  ['casa', 'Casa'],
  ['auto', 'Auto'],
  ['forza', 'Sempre incluso'],
  ['escludi', 'Sempre escluso'],
  ['idoneo', 'Idoneo come referente'],
  ['dispS', 'Disponibile al Gruppo unico'],
  ['dispM', 'Disponibile alla Distribuzione'],
  ['ciclo', 'Preparato nel ciclo'],
  ['prec', 'Preparazioni precedenti']
];
const unRuoliTxt = p =>
  RUOLI.filter(r => p.ruoli[r[0]])
    .map(r => r[2])
    .join(', ');
function unTesto(p, k) {
  switch (k) {
    case 'sesso':
      return p.sesso === 'M' ? 'Maschio' : p.sesso === 'F' ? 'Femmina' : '';
    case 'ruoli':
      return unRuoliTxt(p);
    case 'livello': {
      const l = LIV.find(x => x[0] === p.livello);
      return l ? l[1] : '';
    }
    case 'casa':
    case 'auto':
    case 'forza':
    case 'escludi':
    case 'idoneo':
    case 'dispS':
    case 'dispM':
    case 'ciclo':
      return p[k] ? 'Sì' : 'No';
    case 'prec':
      return String(p.prec || 0);
    default:
      return String(p[k] || '');
  }
}
const unUguali = (p, q, k) =>
  k === 'ruoli'
    ? JSON.stringify(RUOLI.map(r => !!p.ruoli[r[0]])) ===
      JSON.stringify(RUOLI.map(r => !!q.ruoli[r[0]]))
    : k === 'indirizzo'
      ? unN(p.indirizzo) === unN(q.indirizzo)
      : unTesto(p, k) === unTesto(q, k);
const unEventi = id => S.eventi.filter(e => (e.membri || []).includes(id)).length;
/* Più dati compilati; a parità più eventi nel calendario; a parità l'identificativo più basso (la più vecchia). */
function unPunti(p) {
  return (
    [
      'nome',
      'nome2',
      'cognome',
      'sesso',
      'tel',
      'email',
      'nasc',
      'indirizzo',
      'figli',
      'carismaNota'
    ].filter(k => String(p[k] || '').trim()).length +
    RUOLI.filter(r => p.ruoli[r[0]]).length +
    (p.lat != null ? 1 : 0)
  );
}
function unTenuta(p, q) {
  const a = unPunti(p),
    b = unPunti(q);
  if (a !== b)
    return a > b
      ? [p, q, `ha più dati compilati (${Math.max(a, b)} contro ${Math.min(a, b)})`]
      : [q, p, `ha più dati compilati (${Math.max(a, b)} contro ${Math.min(a, b)})`];
  const x = unEventi(p.id),
    y = unEventi(q.id);
  if (x !== y)
    return x > y
      ? [p, q, 'compare in più eventi del calendario']
      : [q, p, 'compare in più eventi del calendario'];
  return p.id < q.id ? [p, q, 'è la più vecchia'] : [q, p, 'è la più vecchia'];
}
/* Scelta predefinita per un campo diverso: 'k' tiene la scheda tenuta, 'r' prende l'altra, 'u' le unisce. */
function unPredef(K, R, k) {
  if (k === 'ruoli') return 'u';
  if (k === 'figli')
    return String(K.figli || '').trim() ? (String(R.figli || '').trim() ? 'u' : 'k') : 'r';
  if (k === 'casa' || k === 'auto' || k === 'ciclo') return !K[k] && R[k] ? 'r' : 'k';
  if (['livello', 'forza', 'escludi', 'idoneo', 'dispS', 'dispM', 'prec'].includes(k)) return 'k';
  return String(K[k] || '').trim() ? 'k' : 'r';
}
function unFigliUnione(a, b) {
  const v = new Map();
  [a, b].forEach(t =>
    String(t || '')
      .split(/[,;]/)
      .map(x => x.trim())
      .filter(Boolean)
      .forEach(x => {
        const n = nrm(parseFigli(x)[0].nome);
        if (!v.has(n) || (!/\d/.test(v.get(n)) && /\d/.test(x))) v.set(n, x);
      })
  );
  return [...v.values()].join(', ');
}
/* ---- Finestra di confronto ---- */
function unApri() {
  const v = unValide();
  if (!v.length) {
    toast('Nessun possibile doppione da esaminare.');
    unAvviso();
    return;
  }
  unDlg(v[0]);
}
function unStato(c, inv) {
  const p = S.byId.get(c.a),
    q = S.byId.get(c.b);
  let [K, R, mot] = unTenuta(p, q);
  if (inv) {
    [K, R] = [R, K];
    mot = 'scelta manuale';
  }
  const sc = {};
  UN_CAMPI.forEach(([k]) => {
    if (!unUguali(K, R, k)) sc[k] = unPredef(K, R, k);
  });
  return { c, K, R, mot, sc, inv: !!inv };
}
function unDlg(c, inv, sc0) {
  const st = unStato(c, inv);
  if (sc0)
    Object.keys(sc0).forEach(k => {
      if (k in st.sc) st.sc[k] = sc0[k];
    });
  UN.dlg = st;
  const { K, R } = st,
    cd = unConfronta(K, R) || { motivi: [] },
    tot = UN.prop.length,
    pos = UN.prop.findIndex(x => x.a === c.a && x.b === c.b) + 1;
  const dif = UN_CAMPI.filter(([k]) => k in st.sc),
    ug = UN_CAMPI.filter(
      ([k]) =>
        !(k in st.sc) &&
        unTesto(K, k) !== '' &&
        ![
          'casa',
          'auto',
          'forza',
          'escludi',
          'idoneo',
          'dispS',
          'dispM',
          'ciclo',
          'prec',
          'livello'
        ].includes(k)
    );
  const radio = (k, v, t) =>
    `<label class="unr"><input type="radio" name="un-${k}" value="${v}"${st.sc[k] === v ? ' checked' : ''}><span>${t}</span></label>`;
  const cella = (k, p, v) => {
    const t = unTesto(p, k);
    return radio(k, v, esc(t) || '<i class="mut">vuoto</i>');
  };
  const righe = dif
    .map(([k, et]) => {
      const u =
        k === 'figli' || k === 'ruoli' || k === 'prec'
          ? radio(k, 'u', k === 'prec' ? 'Somma' : 'Unisci')
          : '';
      return `<tr class="und"><th scope="row">${esc(et)}</th><td>${cella(k, K, 'k')}</td><td>${cella(k, R, 'r')}</td><td>${u}</td></tr>`;
    })
    .join('');
  const righeUg = ug
    .map(
      ([k, et]) =>
        `<tr><th scope="row">${esc(et)}</th><td colspan="3">${esc(unTesto(K, k))}</td></tr>`
    )
    .join('');
  const fam = p => {
    const q = S.persone.find(x => x !== p && p.coppiaId != null && x.coppiaId === p.coppiaId);
    return q ? 'in coppia con ' + nomeC(q) : 'singolo';
  };
  modale(
    `<div class="un-w"><h2>Unisci contatti simili${tot > 1 ? ` <span class="mut" style="font-size:.8rem">(${pos} di ${tot})</span>` : ''}</h2>
    <div class="note" style="margin:.4rem 0 .6rem"><svg class="i s"><use href="#i-info"/></svg><span><b>${esc(nomeC(K))}</b> e <b>${esc(nomeC(R))}</b>: ${esc(cd.motivi.join(', '))}. Il programma propone, decidi tu: con «Unisci» resta una sola scheda, e i riferimenti nel calendario passano a quella tenuta.</span></div>
    <div class="mut" style="font-size:.84rem;margin-bottom:.5rem">Scheda tenuta: <b>${esc(nomeC(K))}</b> (${esc(fam(K))}), perché ${esc(st.mot)}. Verrà eliminata: ${esc(nomeC(R))} (${esc(fam(R))}). <button class="lk" type="button" id="un-inv">Inverti</button></div>
    ${righe ? `<div class="un-sc"><table class="unt"><thead><tr><th>Campo</th><th>Tieni da ${esc(nomeC(K))}</th><th>Prendi da ${esc(nomeC(R))}</th><th></th></tr></thead><tbody>${righe}</tbody></table></div>` : '<div class="mut" style="margin:.4rem 0">I dati compilati coincidono.</div>'}
    ${righeUg ? `<details class="un-ug"><summary>Dati uguali (${ug.length})</summary><table class="unt"><tbody>${righeUg}</tbody></table></details>` : ''}
    <div class="row" style="justify-content:space-between;margin-top:.8rem;flex-wrap:wrap;gap:.4rem"><div class="row"><button class="btn" id="un-no" type="button" title="Le due schede restano e la proposta non si ripresenta">Non sono lo stesso fratello</button></div><div class="row"><button class="btn" id="un-x" type="button">Chiudi</button><button class="btn pri" id="un-ok" type="button" title="Unisce le due schede; si annulla con Ctrl+Z">Unisci</button></div></div></div>`,
    h => {
      const leggi = () => {
        $$('input[type=radio]:checked', h).forEach(i => {
          st.sc[i.name.slice(3)] = i.value;
        });
      };
      $('#un-inv', h).addEventListener('click', () => {
        leggi();
        unDlg(c, !st.inv);
      });
      $('#un-x', h).addEventListener('click', () => {
        UN.dlg = null;
        chiudiHost();
      });
      $('#un-no', h).addEventListener('click', () => {
        UN.dlg = null;
        unRespingi(c.a, c.b);
        unProssima();
      });
      $('#un-ok', h).addEventListener('click', async () => {
        leggi();
        const b = $('#un-ok', h);
        b.disabled = true;
        const ok = await unUnisci(st.K.id, st.R.id, st.sc);
        if (!ok) {
          b.disabled = false;
          return;
        }
        unProssima();
      });
    }
  );
}
function unProssima() {
  chiudiHost();
  const v = unValide();
  if (v.length) unDlg(v[0]);
  else unAvviso();
}
function unRespingi(a, b) {
  const k = unChiave(a, b);
  if (!S.respinti.includes(k)) S.respinti.push(k);
  const p = S.byId.get(a),
    q = S.byId.get(b);
  UN.prop = UN.prop.filter(x => !(x.a === a && x.b === b));
  modificato(
    `Proposta di unione respinta: ${p ? nomeC(p) : a} e ${q ? nomeC(q) : b} non sono lo stesso fratello`
  );
  unAvviso();
  aggNotifiche();
}
/* ---- Unione ---- */
function unApplicaCampi(K, R, sc) {
  Object.entries(sc).forEach(([k, v]) => {
    if (v === 'k') return;
    if (k === 'figli') {
      K.figli = v === 'u' ? unFigliUnione(K.figli, R.figli) : R.figli;
      return;
    }
    if (k === 'ruoli') {
      RUOLI.forEach(r => {
        K.ruoli[r[0]] = v === 'u' ? !!K.ruoli[r[0]] || !!R.ruoli[r[0]] : !!R.ruoli[r[0]];
      });
      return;
    }
    if (k === 'prec') {
      K.prec = v === 'u' ? (K.prec || 0) + (R.prec || 0) : R.prec;
      return;
    }
    if (k === 'indirizzo') {
      K.indirizzo = R.indirizzo;
      K.lat = R.lat;
      K.lng = R.lng;
      return;
    }
    if (v === 'r') K[k] = R[k];
  });
}
/* Unisce R in K: rimappa gli identificativi, tiene una sola famiglia, un solo salvataggio, annullabile. */
async function unUnisci(idK, idR, sc) {
  const K = S.byId.get(idK),
    R = S.byId.get(idR);
  if (!K || !R || K === R) return false;
  if (G.stato === 'google' && !G.fitt) {
    try {
      await backupSicurezza(`prima dell'unione di ${nomeC(R)} in ${nomeC(K)}`);
    } catch (e) {
      errore(e);
      toast('Backup di sicurezza non riuscito: unione annullata.');
      return false;
    }
  }
  const nK = nomeC(K),
    nR = nomeC(R);
  let avv = '';
  unApplicaCampi(K, R, sc || {});
  if (R.coppiaId != null) {
    const sp = S.persone.find(q => q !== R && q.coppiaId === R.coppiaId);
    if (K.coppiaId == null) {
      K.coppiaId = R.coppiaId;
    } /* la scheda tenuta prende il posto dell'altra nella sua coppia: nessun coniuge perso */
    else if (K.coppiaId !== R.coppiaId && sp) {
      sp.coppiaId = null;
      avv = `${nomeC(sp)}, coniuge di ${nR}, resta ora come singolo: verificare la famiglia.`;
    }
  }
  S.persone = S.persone.filter(p => p !== R);
  S.unite.push({ da: R.id, a: K.id });
  S.respinti = [
    ...new Set(
      S.respinti
        .map(k => {
          const [x, y] = k.split('-').map(Number);
          const x2 = x === R.id ? K.id : x,
            y2 = y === R.id ? K.id : y;
          return x2 === y2 ? null : unChiave(x2, y2);
        })
        .filter(Boolean)
    )
  ];
  riindicizza();
  sanaCoppie(S.persone);
  {
    const fam = S.persone.filter(p => K.coppiaId != null && p.coppiaId === K.coppiaId);
    fam.forEach(p => {
      if (p !== K)
        COMUNI.forEach(k => {
          p[k] = K[k];
        });
    });
  }
  sincronizzaCoppie();
  unicitaRuoli();
  ordina();
  riindicizza();
  S.board = { sab: null, mar: null };
  serieAzzera();
  S.lock.clear();
  S.sel = null;
  S.selId = K.id;
  unRimappaTutti();
  UN.prop = UN.prop.filter(x => x.a !== R.id && x.b !== R.id);
  UN.noti.delete(R.id);
  {
    const sp = S.persone.find(q => q !== K && K.coppiaId != null && q.coppiaId === K.coppiaId);
    if (sp && sp.sesso && sp.sesso === K.sesso)
      avv =
        (avv ? avv + ' ' : '') +
        'La coppia risulta ora formata da due fratelli dello stesso sesso: verificare il sesso.';
  }
  modificato(`Unione di contatti: ${nR} unito a ${nK}`);
  registra(
    'dati',
    `Identificativo ${R.id} sostituito da ${K.id} negli eventi del calendario e nei gruppi`
  );
  renderSicuro();
  unAvviso();
  aggNotifiche();
  toast(`Unione completata: ${nR} unito a ${nK}. Ctrl+Z annulla.`);
  if (avv) toast(avv);
  return true;
}
/* ---- Comando «Cerca doppioni» ---- */
function unRicerca() {
  const tr = unCerca(S.persone);
  UN.prop = tr;
  unBase();
  if (!tr.length) {
    toast('Nessun possibile doppione tra i contatti.');
    unAvviso();
    return;
  }
  unAvviso();
  unApri();
}
$('#f-unione').addEventListener('click', () => {
  $('#f-amenu').hidden = true;
  $('#f-altro').setAttribute('aria-expanded', 'false');
  unRicerca();
});
/* ---- v0.72.2: «Separa i secondi nomi…»: i nomi di più parole (o con parentesi) si dividono in nome e altri nomi, con anteprima e conferma. ---- */
function nomiDaSeparare() {
  return S.persone.filter(p => {
    const [a, b] = separaNome(p.nome);
    return b && a !== p.nome.trim();
  });
}
function apriSeparaNomi() {
  const l = nomiDaSeparare();
  if (!l.length) {
    toast('Nessun nome di più parole da separare.');
    return;
  }
  modale(
    `<h2>Separa i secondi nomi</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">Per ogni fratello scelto resta come nome solo la prima parola; le altre vanno in «Altri nomi», che si vedono solo nella scheda e nella colonna «Altri nomi» dell'Elenco, mai nei bigliettini, nel calendario o nel portale. Togli la spunta ai nomi composti che vuoi mostrare per intero. Si può annullare.</div>
    <div class="imp-l">${l
      .map(p => {
        const [a, b] = separaNome(p.nome);
        return `<label class="imp-r sn-r"><input type="checkbox" data-sn="${p.id}" checked><div><b>${esc(p.nome)}</b> ${esc(p.cognome)}<div class="mut">nome «${esc(a)}» · altri nomi «${esc([b, p.nome2].filter(Boolean).join(' '))}»</div></div></label>`;
      })
      .join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="sn-ok" type="button"></button></div>`,
    h => {
      const conta = () => {
        const n = $$('[data-sn]:checked', h).length,
          b = $('#sn-ok', h);
        b.textContent = `Separa ${n} ${n === 1 ? 'nome' : 'nomi'}`;
        b.disabled = !n;
      };
      conta();
      h.addEventListener('change', conta);
      $('#sn-ok', h).addEventListener('click', () => {
        const ids = $$('[data-sn]:checked', h).map(i => +i.dataset.sn);
        ids.forEach(id => {
          const p = S.byId.get(id);
          if (!p) return;
          const [a, b] = separaNome(p.nome);
          p.nome = a;
          p.nome2 = [b, p.nome2].filter(Boolean).join(' ');
        });
        chiudiHost();
        if (!ids.length) return;
        ordina();
        modificato(`Secondi nomi separati: ${ids.length}`);
        rendiFratelli();
        rendiDettaglio();
        rinfresca();
        toast(`Separati ${ids.length} nomi.`);
      });
    }
  );
}
$('#f-nomi2').addEventListener('click', () => {
  $('#f-amenu').hidden = true;
  $('#f-altro').setAttribute('aria-expanded', 'false');
  apriSeparaNomi();
});
Object.assign(window.__tesseract, {
  datiFile,
  nuovoId,
  UN,
  unConfronta,
  unCerca,
  unScan,
  unRicerca,
  unUnisci,
  unRespingi,
  unAlias,
  unRimappaTutti,
  unBase,
  unApri,
  unDlg,
  unValide,
  unChiave,
  unPunti,
  unTenuta
});
