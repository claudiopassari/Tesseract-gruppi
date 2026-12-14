/* ---- Condividi contatto, richiesta dati, incolla risposta ---- */
const ruoliTxt = p =>
  RUOLI.filter(r => p.ruoli[r[0]])
    .map(r => r[2])
    .join(', ');
function testoContatto(f) {
  const ps = f.ps.slice().sort((a, b) => (a.sesso === b.sesso ? 0 : a.sesso === 'M' ? -1 : 1)),
    a = ps[0],
    L = [];
  const riga = p => `${p.nome} ${p.cognome}`.trim() + (ruoliTxt(p) ? ` (${ruoliTxt(p)})` : '');
  if (ps.length > 1) {
    L.push(`Famiglia ${a.cognome}`);
    ps.forEach(p => {
      L.push(riga(p));
      if (p.tel) L.push('Tel. ' + p.tel);
      if (p.email) L.push('Email: ' + p.email);
    });
  } else {
    L.push(riga(a));
    if (a.tel) L.push('Tel. ' + a.tel);
    if (a.email) L.push('Email: ' + a.email);
  }
  const ind = ps.map(p => p.indirizzo).find(Boolean);
  if (ind) L.push('Indirizzo: ' + ind);
  return L.join('\n');
}
async function condividi(titolo, testo) {
  if (navigator.share) {
    try {
      await navigator.share({ title: titolo, text: testo });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  modale(
    `<h2>${esc(titolo)}</h2><div class="fld"><textarea class="rich-t" rows="9" readonly>${esc(testo)}</textarea></div><div class="mut" style="font-size:.8rem;margin-bottom:.8rem">Questo dispositivo non offre la condivisione diretta: apri WhatsApp oppure copia il testo.</div><div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="sh-c" type="button">Copia testo</button><a class="btn pri" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(testo)}">WhatsApp</a></div>`,
    h => {
      $('#sh-c', h).addEventListener('click', () => copiaTesto(testo));
    }
  );
}
const FIG_ET = 'Figli (es. Anna (12/03/2015), Luca (01/07/2018))';
function testoModFam(a, b) {
  const v = x => x || '';
  return `DATI DELLA FAMIGLIA\nCognome della famiglia: ${v(a.cognome)}\nIndirizzo (via, numero, CAP, città): ${v(a.indirizzo) || v(b.indirizzo)}\nCasa per i gruppi (sì/no): ${v(a.casa) || v(b.casa)}\nAuto disponibile (sì/no): ${v(a.auto) || v(b.auto)}\n${FIG_ET}: ${v(a.figli) || v(b.figli)}\n\nMARITO\nNome: ${v(a.nome)}\nTelefono: ${v(a.tel)}\nData di nascita (gg/mm/aaaa): ${v(a.nasc)}\n\nMOGLIE\nNome: ${v(b.nome)}\nCognome: ${v(b.cognome)}\nTelefono: ${v(b.tel)}\nData di nascita (gg/mm/aaaa): ${v(b.nasc)}`;
}
function testoModSing(p) {
  const v = x => x || '';
  return `DATI DELLA CASA\nIndirizzo (via, numero, CAP, città): ${v(p.indirizzo)}\nCasa per i gruppi (sì/no): ${v(p.casa)}\nAuto disponibile (sì/no): ${v(p.auto)}\n${FIG_ET}: ${v(p.figli)}\n\nDATI PERSONALI\nNome: ${v(p.nome)}\nCognome: ${v(p.cognome)}\nSesso (M/F): ${v(p.sesso)}\nTelefono: ${v(p.tel)}\nData di nascita (gg/mm/aaaa): ${v(p.nasc)}`;
}
const datiForm = p => ({
  nome: p.nome,
  cognome: p.cognome,
  sesso: p.sesso,
  tel: p.tel,
  indirizzo: p.indirizzo,
  nasc: p.nasc,
  figli: p.figli,
  casa: p.casa ? 'sì' : 'no',
  auto: p.auto ? 'sì' : 'no'
});
function testoRichiesta(p, modo) {
  const c = p ? partner(p) : null;
  modo = modo || (c ? 'fam' : p ? 'sing' : 'fam');
  if (modo === 'sing') return testoModSing(p ? datiForm(p) : {});
  if (!p) return testoModFam({}, {});
  if (c) {
    const [a, b] = [p, c].sort((x, y) => (x.sesso === y.sesso ? 0 : x.sesso === 'M' ? -1 : 1));
    return testoModFam(datiForm(a), datiForm(b));
  }
  return p.sesso === 'F' ? testoModFam({}, datiForm(p)) : testoModFam(datiForm(p), {});
}
function apriRichiesta(p) {
  let modo = p && partner(p) ? 'fam' : p ? 'sing' : 'fam';
  const righe = m => (m === 'fam' ? 22 : 15);
  modale(
    `<h2>${p ? "Richiedi l'aggiornamento dei dati" : 'Richiedi i dati a un fratello'}</h2><div class="seg sm" id="rq-m" role="group" aria-label="Tipo di modulo" style="margin:.4rem 0 .6rem"><button data-m="fam" type="button" class="${modo === 'fam' ? 'on' : ''}">Famiglia (coppia)</button><button data-m="sing" type="button" class="${modo === 'sing' ? 'on' : ''}">Singolo</button></div><div class="mut" style="font-size:.84rem;line-height:1.5;margin:0 0 .8rem">Modulo da inviare su WhatsApp o altrove: chi lo riceve risponde scrivendo i dati dopo i due punti. Per leggere la risposta usa «Incolla una risposta».</div><div class="fld"><textarea class="rich-t" id="rq-t" rows="${righe(modo)}">${esc(testoRichiesta(p || null, modo))}</textarea></div><div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="rq-c" type="button"><svg class="i s"><use href="#i-copy"/></svg>Copia</button><button class="btn pri" id="rq-s" type="button"><svg class="i s"><use href="#i-share"/></svg>Invia</button></div>`,
    h => {
      $('#rq-m', h).addEventListener('click', e => {
        const b = e.target.closest('[data-m]');
        if (!b) return;
        modo = b.dataset.m;
        $$('#rq-m button', h).forEach(x => x.classList.toggle('on', x === b));
        const ta = $('#rq-t', h);
        ta.value = testoRichiesta(p || null, modo);
        ta.rows = righe(modo);
      });
      $('#rq-c', h).addEventListener('click', () => copiaTesto($('#rq-t', h).value));
      $('#rq-s', h).addEventListener('click', () => condividi('Modulo dati', $('#rq-t', h).value));
    }
  );
}
const ALIAS = {
  cognomeFam: ['cognome della famiglia', 'cognome famiglia', 'cognome del marito'],
  nome: ['nome'],
  cognome: ['cognome'],
  sesso: ['sesso'],
  tel: ['telefono', 'tel', 'cellulare', 'cell', 'numero'],
  indirizzo: ['indirizzo', 'via', 'residenza', 'abitazione', 'domicilio'],
  nasc: ['data di nascita', 'nascita', 'nato', 'nata', 'compleanno'],
  coniuge: ['coniuge', 'moglie', 'marito', 'sposo', 'sposa'],
  figli: ['figli', 'figlio', 'figlie'],
  casa: ['casa'],
  auto: ['auto', 'automobile', 'macchina']
};
const optSN = v =>
  `<option value="">—</option><option value="sì"${v === 'sì' ? ' selected' : ''}>Sì</option><option value="no"${v === 'no' ? ' selected' : ''}>No</option>`;
function estraiRisposta(t) {
  const o = {};
  let sz = null,
    txt = String(t || '');
  const SK = ['nome', 'cognome', 'sesso', 'tel', 'nasc'];
  if (!/^[\s\-*#]*(marito|moglie|sposo|sposa)[\s:\-]*$/im.test(txt)) {
    const L = txt.split(/\r?\n/),
      ix = [];
    L.forEach((r, i) => {
      if (/^\s*nome\s*[:=]/i.test(r)) ix.push(i);
    });
    if (ix.length >= 2) {
      L.splice(ix[1], 0, 'MOGLIE');
      L.splice(ix[0], 0, 'MARITO');
      o.senzaInt = true;
      txt = L.join('\n');
    }
  }
  txt.split(/\r?\n/).forEach(r => {
    const hd =
      /^[\s\-\u2014\u2013*#]*(marito|moglie|sposo|sposa|dati della famiglia|dati della casa|dati personali|famiglia)[\s:\-\u2014\u2013]*$/i.exec(
        r
      );
    if (hd) {
      const w = hd[1].toLowerCase();
      sz = /^(marito|sposo)$/.test(w) ? 'M' : /^(moglie|sposa)$/.test(w) ? 'F' : null;
      return;
    }
    const m = /^\s*([^:=]{2,70}?)\s*[:=]\s*(.*)$/.exec(r);
    if (!m) return;
    const k0 = nrm(m[1]),
      v = m[2].trim();
    if (!v) return;
    for (const k of Object.keys(ALIAS)) {
      const T = sz && SK.includes(k) ? ((o.sez = o.sez || {})[sz] = o.sez[sz] || {}) : o;
      if (ALIAS[k].some(a => k0 === a || k0.startsWith(a + ' '))) {
        if (!T[k]) T[k] = v;
        else if (k === 'figli') T[k] += ', ' + v;
        break;
      }
    }
  });
  if (o.sez) {
    Object.keys(o.sez).forEach(c => {
      const d = o.sez[c];
      if (d.nasc) {
        const x = nascParse(d.nasc);
        if (x) d.nasc = `${z2(x.g)}/${z2(x.m)}${x.a ? '/' + x.a : ''}`;
      }
    });
    if (o.cognomeFam && o.sez.M) o.sez.M.cognome = o.cognomeFam;
    else if (!o.cognomeFam && o.sez.M && o.sez.M.cognome) o.cognomeFam = o.sez.M.cognome;
  }
  if (!Object.keys(o).length) {
    const tel = /(\+?\d[\d\s().-]{7,}\d)/.exec(t),
      dt = /\b(\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4})\b/.exec(t);
    if (tel) o.tel = tel[1].trim();
    if (dt) o.nasc = dt[1];
    const r1 = String(t || '')
      .split(/\r?\n/)
      .map(x => x.trim())
      .find(Boolean);
    if (r1 && !/\d/.test(r1)) {
      const w = r1.split(/\s+/);
      if (w.length >= 2) {
        o.nome = w[0];
        o.cognome = w.slice(1).join(' ');
      }
    }
  }
  ['casa', 'auto'].forEach(k => {
    if (o[k] !== undefined) {
      const s = nrm(o[k]);
      const v = /^(s|si|x|1|yes|vero|true|certo|ok)(\s|$)/.test(s)
        ? 'sì'
        : /^(n|no|0|false|falso)(\s|$)/.test(s)
          ? 'no'
          : '';
      if (v) o[k] = v;
      else delete o[k];
    }
  });
  if (o.sesso)
    o.sesso = /^\s*(f|donna|femmina)/i.test(o.sesso)
      ? 'F'
      : /^\s*(m|uomo|maschio)/i.test(o.sesso)
        ? 'M'
        : '';
  if (o.nasc) {
    const d = nascParse(o.nasc);
    if (d) o.nasc = `${z2(d.g)}/${z2(d.m)}${d.a ? '/' + d.a : ''}`;
  }
  return o;
}
function cercaPersona(txt, escl) {
  const t = new Set(nrm(txt).split(' ').filter(Boolean));
  if (!t.size) return null;
  return (
    S.persone.find(
      q =>
        q !== escl &&
        nrm(q.nome).split(' ')[0] &&
        t.has(nrm(q.nome).split(' ')[0]) &&
        (nrm(q.cognome)
          .split(' ')
          .every(w => t.has(w)) ||
          (t.size === 1 && escl && q.cognome === escl.cognome))
    ) || null
  );
}
const SEZ_T = { M: 'Marito', F: 'Moglie' };
/* Ricerca di una scheda esistente: nome e cognome uguali; se in elenco il cognome manca (elenco di soli nomi) basta il nome,
   a patto che il candidato sia uno solo, eventualmente individuato dal nome del coniuge indicato nel modulo. Nel dubbio: nuova scheda. */
const cercaSez = (d, altro, pn) => {
  const n = nrm(d.nome || ''),
    c = nrm(d.cognome || '');
  if (!n) return null;
  const stessi = S.persone.filter(q => nrm(q.nome) === n),
    esatti = c ? stessi.filter(q => nrm(q.cognome) === c) : [];
  if (esatti.length === 1) return esatti[0];
  const cand =
    esatti.length > 1 ? esatti : stessi.filter(q => !c || !nrm(q.cognome) || nrm(q.cognome) === c);
  const pp = pn ? nrm(pn) : '';
  const f = pp
    ? cand.filter(q => {
        const x = partner(q);
        return x && nrm(x.nome) === pp;
      })
    : cand;
  return f.length === 1 ? f[0] : null;
};
/* La moglie si riconosce attraverso il marito già in elenco; senza di lui, solo se ha un cognome proprio. */
const cercaMog = (d, mar, pn) => {
  const n = nrm(d.nome || '');
  if (!n) return null;
  const x = mar ? partner(mar) : null;
  if (x && nrm(x.nome) === n) return x;
  return nrm(d.cognome || '') ? cercaSez(d, null, pn) : null;
};
function sezHtml(o) {
  const ks = Object.keys(o.sez).sort((a, b) => (a === 'M' ? -1 : b === 'M' ? 1 : 0));
  let prev = null;
  const exM = o.sez.M ? cercaSez(o.sez.M, null, o.sez.F && o.sez.F.nome) : null;
  const sez = ks
    .map(c => {
      const d = o.sez[c],
        ex = c === 'M' ? exM : cercaMog(d, exM, o.sez.M && o.sez.M.nome);
      return `<div class="sez" data-sez="${c}"><h3>${SEZ_T[c] || c} · ${ex ? 'scheda esistente: ' + esc(nomeC(ex)) : 'nuova scheda'}</h3><div class="inl"><div class="fld in-c"><label>Nome</label><input type="text" data-s="nome" value="${esc(d.nome || '')}"></div>${c === 'F' ? `<div class="fld in-c"><label>Cognome</label><input type="text" data-s="cognome" value="${esc(d.cognome || '')}"></div>` : ''}</div><div class="inl"><div class="fld in-c"><label>Telefono</label><input type="text" data-s="tel" value="${esc(d.tel || '')}"></div><div class="fld in-c"><label>Data di nascita</label>${dtHtml('data-s="nasc"', d.nasc || '')}</div></div></div>`;
    })
    .join('');
  return (
    `<div class="note" style="margin-bottom:.7rem"><svg class="i s"><use href="#i-info"/></svg><span>Risposta di una famiglia: sono riconosciuti i dati di ${ks.length > 1 ? 'entrambi i coniugi' : 'un coniuge'}. I dati vuoti non cancellano quelli presenti.${o.senzaInt ? " Le intestazioni «Marito» e «Moglie» mancavano: i due blocchi «Nome» sono stati assegnati nell'ordine a marito e moglie; da verificare." : ''}</span></div>
  <div class="inl"><div class="fld in-c"><label>Cognome della famiglia (del marito)</label><input type="text" data-c="cognomeFam" value="${esc(o.cognomeFam || '')}"></div><div class="fld in-c"><label>Indirizzo</label><input type="text" data-c="indirizzo" value="${esc(o.indirizzo || '')}"></div></div>
  <div class="fld in-c"><label>Figli</label><input type="text" data-c="figli" value="${esc(o.figli || '')}"></div>
  <div class="inl"><div class="fld in-c"><label>Casa per i gruppi</label><select data-c="casa">${optSN(o.casa)}</select></div><div class="fld in-c"><label>Auto disponibile</label><select data-c="auto">${optSN(o.auto)}</select></div></div>` +
    sez
  );
}
function salvaSez(h) {
  const com = {};
  $$('[data-c]', h).forEach(x => {
    com[x.dataset.c] = x.value.trim();
  });
  const vals = {};
  ['M', 'F'].forEach(c => {
    const b = $(`[data-sez="${c}"]`, h);
    if (!b) return;
    const v = {};
    $$('[data-s]', b).forEach(x => {
      v[x.dataset.s] = x.value.trim();
    });
    v.sesso = c;
    if (c === 'M' && com.cognomeFam) v.cognome = com.cognomeFam;
    if (v.nome) vals[c] = v;
  });
  const pers = [];
  let prev = null;
  ['M', 'F'].forEach(c => {
    const v = vals[c];
    if (!v) return;
    let p =
      c === 'M'
        ? cercaSez(v, null, vals.F && vals.F.nome)
        : cercaMog(v, prev, vals.M && vals.M.nome);
    if (!p) {
      p = normP({
        id: nuovoId(),
        nome: v.nome,
        cognome: v.cognome || (prev && prev.cognome) || '',
        sesso: c,
        casa: true,
        auto: true
      });
      S.persone.push(p);
      riindicizza();
    }
    ['nome', 'cognome', 'sesso', 'tel', 'nasc'].forEach(k => {
      if (v[k]) p[k] = v[k];
    });
    pers.push(p);
    if (c === 'M') prev = p;
  });
  if (!pers.length) {
    toast('Indicare almeno un nome.');
    return;
  }
  if (pers.some(q => !String(q.nome).trim() || !String(q.cognome).trim())) {
    toast('Nome e cognome sono obbligatori per ogni fratello.');
    return;
  }
  if (pers.length === 2) {
    const c = pers[0].coppiaId != null ? pers[0].coppiaId : pers[1].coppiaId;
    const nc = c != null ? c : nuovaCoppia();
    pers[0].coppiaId = nc;
    pers[1].coppiaId = nc;
  }
  {
    const fam = famDi(pers[0]).ps;
    if (com.indirizzo && com.indirizzo !== pers[0].indirizzo)
      fam.forEach(q => {
        q.indirizzo = com.indirizzo;
        q.lat = null;
        q.lng = null;
      });
    if (com.figli)
      fam.forEach(q => {
        q.figli = com.figli;
      });
    ['casa', 'auto'].forEach(k => {
      if (com[k])
        fam.forEach(q => {
          q[k] = com[k] === 'sì';
        });
    });
  }
  sincronizzaCoppie();
  ordina();
  riindicizza();
  modificato(`Aggiornati i dati della famiglia: ${pers.map(nomeC).join(' e ')}`);
  S.selId = pers[0].id;
  rendiFratelli();
  rendiDettaglio();
  chiudiHost();
  toast(`Famiglia aggiornata: ${pers.map(nomeC).join(' e ')}.`);
}
function apriIncolla() {
  modale(
    `<h2>Incolla una o più risposte</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">Incolla il messaggio ricevuto (WhatsApp, SMS, email). Sono riconosciuti i campi «Nome: …», «Telefono: …» e simili; prima di salvare puoi correggere ogni dato. Se incolli più messaggi del modulo insieme (ad esempio copiati da una chat), sono letti tutti e proposti per l'approvazione.</div><div class="fld"><textarea class="rich-t" id="in-t" rows="8" placeholder="Nome: Mario&#10;Cognome: Rossi&#10;Telefono: 333 1234567"></textarea></div><div id="in-ris"></div><div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="in-an" type="button">Analizza</button><button class="btn pri" id="in-ok" type="button" hidden>Salva nell'elenco</button></div>`,
    h => {
      let ex = null,
        sezMode = false;
      $('#in-an', h).addEventListener('click', () => {
        const tx0 = $('#in-t', h).value;
        if ((tx0.match(/TESSERACT\s*-\s*RACCOLTA ANAGRAFICA/gi) || []).length >= 2) {
          chiudiHost();
          importaModuli([new File([tx0], 'Testo incollato', { type: 'text/plain' })]);
          return;
        }
        const o = estraiRisposta(tx0);
        if (!Object.keys(o).length) {
          $('#in-ris', h).innerHTML =
            '<div class="note"><svg class="i s"><use href="#i-info"/></svg><span>Nessun dato riconosciuto. Il testo deve contenere righe del tipo «Nome: Mario».</span></div>';
          return;
        }
        if (o.sez) {
          sezMode = true;
          $('#in-ris', h).innerHTML = sezHtml(o);
          $('#in-ok', h).hidden = false;
          $('#in-an', h).textContent = 'Analizza di nuovo';
          return;
        }
        sezMode = false;
        ex = cercaSez({ nome: o.nome, cognome: o.cognome }, null, o.coniuge || '');
        const att = k => {
          if (!ex) return '';
          const c = ex.coniuge;
          const m = {
            nome: ex.nome,
            cognome: ex.cognome,
            sesso: ex.sesso,
            tel: ex.tel,
            indirizzo: ex.indirizzo,
            nasc: ex.nasc,
            figli: ex.figli
          }[k];
          return m && m !== o[k] && o[k] ? `<small>Attuale: ${esc(m)}</small>` : '';
        };
        $('#in-ris', h).innerHTML =
          (ex
            ? `<div class="note" style="margin-bottom:.7rem"><svg class="i s"><use href="#i-info"/></svg><span>Nell'elenco esiste già <b>${esc(nomeC(ex))}</b>: i dati vuoti non cancellano quelli presenti.</span></div><div class="fld"><label for="in-m">Azione</label><select id="in-m"><option value="agg">Aggiorna la scheda esistente</option><option value="nuovo">Crea una nuova scheda</option></select></div>`
            : '<div class="note" style="margin-bottom:.7rem"><svg class="i s"><use href="#i-info"/></svg><span>Nessuna scheda corrispondente: sarà creata una nuova scheda.</span></div>') +
          `<div class="inl"><div class="fld in-c"><label>Nome</label><input type="text" data-c="nome" value="${esc(o.nome || '')}">${att('nome')}</div><div class="fld in-c"><label>Cognome</label><input type="text" data-c="cognome" value="${esc(o.cognome || '')}">${att('cognome')}</div></div>
        <div class="inl"><div class="fld in-c" style="max-width:7rem"><label>Sesso</label><select data-c="sesso"><option value="">—</option><option value="M"${o.sesso === 'M' ? ' selected' : ''}>Uomo</option><option value="F"${o.sesso === 'F' ? ' selected' : ''}>Donna</option></select></div><div class="fld in-c"><label>Telefono</label><input type="text" data-c="tel" value="${esc(o.tel || '')}">${att('tel')}</div></div>
        <div class="fld in-c"><label>Indirizzo</label><input type="text" data-c="indirizzo" value="${esc(o.indirizzo || '')}">${att('indirizzo')}</div>
        <div class="inl"><div class="fld in-c"><label>Data di nascita</label>${dtHtml('data-c="nasc"', o.nasc || '')}${att('nasc')}</div><div class="fld in-c"><label>Coniuge</label><input type="text" data-c="coniuge" value="${esc(o.coniuge || '')}"></div></div>
        <div class="inl"><div class="fld in-c"><label>Casa per i gruppi</label><select data-c="casa">${optSN(o.casa)}</select></div><div class="fld in-c"><label>Auto disponibile</label><select data-c="auto">${optSN(o.auto)}</select></div></div>
        <div class="fld in-c"><label>Figli (nome e data di nascita)</label><input type="text" data-c="figli" value="${esc(o.figli || '')}">${att('figli')}</div>`;
        $('#in-ok', h).hidden = false;
        $('#in-an', h).textContent = 'Analizza di nuovo';
      });
      $('#in-ok', h).addEventListener('click', () => {
        if (sezMode) {
          salvaSez(h);
          return;
        }
        const v = {};
        $$('[data-c]', h).forEach(x => {
          v[x.dataset.c] = x.value.trim();
        });
        if (!v.nome || !v.cognome) {
          toast('Nome e cognome sono entrambi obbligatori.');
          return;
        }
        const m = $('#in-m', h),
          agg = ex && (!m || m.value === 'agg');
        let p;
        if (agg) p = ex;
        else {
          p = normP({
            id: nuovoId(),
            nome: v.nome,
            cognome: v.cognome,
            sesso: v.sesso || '',
            casa: true,
            auto: true
          });
          S.persone.push(p);
          riindicizza();
        }
        ['nome', 'cognome', 'sesso', 'tel', 'nasc'].forEach(k => {
          if (v[k]) p[k] = v[k];
        });
        let cn = false;
        if (v.coniuge && p.coppiaId == null) {
          const q = cercaPersona(v.coniuge, p);
          if (q && q.coppiaId == null) {
            const nc = nuovaCoppia();
            p.coppiaId = nc;
            q.coppiaId = nc;
            cn = true;
          }
        }
        {
          const fam = famDi(p).ps;
          if (v.indirizzo && v.indirizzo !== p.indirizzo)
            fam.forEach(q => {
              q.indirizzo = v.indirizzo;
              q.lat = null;
              q.lng = null;
            });
          if (v.figli)
            fam.forEach(q => {
              q.figli = v.figli;
            });
          ['casa', 'auto'].forEach(k => {
            if (v[k])
              fam.forEach(q => {
                q[k] = v[k] === 'sì';
              });
          });
        }
        sincronizzaCoppie();
        ordina();
        riindicizza();
        modificato(`${agg ? 'Aggiornati i dati di' : 'Nuovo fratello da risposta:'} ${nomeC(p)}`);
        S.selId = p.id;
        rendiFratelli();
        rendiDettaglio();
        chiudiHost();
        toast(
          `${agg ? 'Scheda aggiornata' : 'Scheda creata'}: ${nomeC(p)}.${v.coniuge && !cn && p.coppiaId == null ? ' Coniuge non trovato: collegalo dalla scheda.' : ''}`
        );
      });
    }
  );
}
const MODULO_VER = 8,
  LINK_MODULO = 'https://claudiopassari.github.io/Tesseract-gruppi/modulo.html';
const MODULO_HTML = /*@file modulo.html*/;
const RICEVITORE_GS = /*@file Ricevitore_Tesseract.gs*/;
/* numero WhatsApp del responsabile: solo cifre con prefisso; '' = vuoto, null = non valido */
function normNum(v) {
  let d = String(v || '').trim();
  const ex = /^\s*(\+|00)/.test(d);
  d = d.replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  else if (!ex && !(d.length >= 11 && d.length <= 13 && d.startsWith('39'))) d = '39' + d;
  return d.length >= 8 && d.length <= 15 ? d : null;
}
function istruzioniModulo(conChat, tipo) {
  const link = tipo === 'link';
  return `Buongiorno,
per organizzare i gruppi ho bisogno dei tuoi dati. Tra poco ti invio ${link ? 'un link' : 'un file (' + 'Tesseract_raccolta_anagrafica_v' + MODULO_VER + '.html' + ')'}: ecco come compilare il modulo.

1. Tocca ${link ? 'il link: si apre' : 'il file e aprilo'} con il browser del telefono (su iPhone, con Safari).
2. Scegli «Famiglia (coppia)» oppure «Singolo» e compila i campi. L'indirizzo si completa scegliendo un suggerimento dall'elenco che compare mentre scrivi. I figli si aggiungono con «+ Aggiungi un figlio», in qualsiasi numero. Le date si possono scrivere come 10/10/2012 oppure scegliere dal calendario.
3. In fondo ci sono quattro pulsanti numerati: prova in ordine. Con «1. Condividi» scegli WhatsApp (o un'altra app) e invia il file con i dati${conChat ? ' a me' : ''}.
4. Se «1. Condividi» non funziona (capita su alcuni iPhone), tocca «2. Invia testo su WhatsApp»: si apre WhatsApp${conChat ? ' direttamente nella mia chat' : ''} con i dati già scritti, e basta premere Invia. In ultimo puoi provare «3. Salva file» (allega a mano il file salvato) oppure «4. Copia testo» (incolla i dati in un messaggio).

Grazie.`;
}
function normNumLink(n) {
  return n ? '#n=' + n : '';
}
function dialogoModulo(tipo) {
  const link = tipo === 'link';
  modale(
    `<h2>${link ? 'Copia il link del modulo' : 'Scarica il modulo'}</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:0 0 .7rem">${link ? 'Pagina web del modulo: si apre da qualsiasi telefono, anche iPhone, e restituisce un file o un testo da inviare.' : 'File da inviare a chi non riesce ad aprire il link: si compila sul telefono e restituisce un file o un testo da inviare.'} Conviene inviare prima le istruzioni qui sotto.</div>
<label style="display:flex;gap:.5rem;align-items:center;margin:0 0 .5rem;font-size:.9rem;cursor:pointer"><input type="checkbox" id="sm-on" checked>Apri direttamente la mia chat WhatsApp all'invio</label>
<div class="fld" id="sm-f"><label for="sm-n">Il tuo numero di telefono</label><input id="sm-n" type="tel" inputmode="tel" placeholder="es. 333 1234567" autocomplete="off"><div class="mut" style="font-size:.78rem;line-height:1.4">Il numero viene inserito ${link ? 'nel link copiato' : 'nel file scaricato'} (chi lo riceve può leggerlo); non è salvato in Tesseract né nel repository e va reinserito ogni volta. Senza numero, WhatsApp chiede il destinatario.</div><span class="er" id="sm-e"></span></div>
<div class="fld"><label for="sm-t">Istruzioni da inviare prima ${link ? 'del link' : 'del file'}</label><textarea class="rich-t" id="sm-t" rows="16" readonly></textarea></div>
<div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="sm-c" type="button"><svg class="i s"><use href="#i-copy"/></svg>Copia istruzioni</button><button class="btn pri" id="sm-ok" type="button"><svg class="i s"><use href="#i-${link ? 'copy' : 'save'}"/></svg>${link ? 'Copia il link' : 'Scarica il modulo'}</button></div>`,
    h => {
      const on = $('#sm-on', h),
        f = $('#sm-f', h),
        t = $('#sm-t', h),
        agg = () => {
          f.style.display = on.checked ? 'flex' : 'none';
          t.value = istruzioniModulo(on.checked, tipo);
        };
      agg();
      on.addEventListener('change', agg);
      $('#sm-c', h).addEventListener('click', () =>
        copiaTesto(t.value, 'Istruzioni copiate: incollale in un messaggio.')
      );
      $('#sm-ok', h).addEventListener('click', async () => {
        let n = '';
        if (on.checked) {
          n = normNum($('#sm-n', h).value);
          if (n === '' || n === null) {
            $('#sm-e', h).textContent =
              n === '' ? "Inserisci il numero oppure disattiva l'opzione." : 'Numero non valido.';
            return;
          }
        }
        if (link) {
          await copiaTesto(
            LINK_MODULO + normNumLink(n),
            'Link del modulo copiato: incollalo in un messaggio.'
          );
          registra(
            'file',
            'Copiato il link del modulo di raccolta' +
              (n ? ' (con chat WhatsApp preselezionata)' : '')
          );
          chiudiHost();
          return;
        }
        const html = n ? MODULO_HTML.replace("var NUM='';", "var NUM='" + n + "';") : MODULO_HTML;
        if (n && html === MODULO_HTML) {
          toast('Impossibile inserire il numero nel modulo.');
          return;
        }
        const nome = `Tesseract_raccolta_anagrafica_v${MODULO_VER}.html`;
        scarica(nome, html, 'text/html;charset=utf-8');
        registra(
          'file',
          'Scaricato il modulo di raccolta anagrafica v' +
            MODULO_VER +
            (n ? ' (con chat WhatsApp preselezionata)' : '')
        );
        chiudiHost();
        toast(`Modulo scaricato: ${nome}. Per iPhone e iPad è preferibile inviare il link.`);
      });
    }
  );
}
function scaricaModulo() {
  dialogoModulo('file');
}
function copiaLinkModulo() {
  dialogoModulo('link');
}
const pul = (x, n) =>
  String(x == null ? '' : x)
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n || 200);
const SNv = x => {
  x = pul(x, 5).toLowerCase();
  return x === 'sì' || x === 'si' ? 'sì' : x === 'no' ? 'no' : '';
};
const figliTxt = a =>
  (Array.isArray(a) ? a : [])
    .slice(0, 300)
    .map(f => {
      const n = pul(f && f.nome, 60),
        d = pul(f && f.nasc, 10);
      return n ? n + (d ? ` (${d})` : '') : '';
    })
    .filter(Boolean)
    .join(', ');
function leggiModulo(tx, mod) {
  if (/^\s*</.test(tx)) return { err: 'Non è un file di testo del modulo (è una pagina HTML).' };
  if (!/^\s*DATI DELLA (FAMIGLIA|CASA)\s*$/im.test(tx))
    return { err: 'Non è un modulo di raccolta anagrafica compilato.' };
  const rv = /^\s*Modulo:\s*(?:Rev\.?|v)\s*(\d+)/im.exec(tx);
  if (rv && +rv[1] > MODULO_VER)
    return { err: `Modulo di una versione più recente (v${rv[1]}): aggiornare Tesseract.` };
  const o = estraiRisposta(tx);
  const w = /^\s*Compilato il:\s*(\S+)/im.exec(tx);
  const when = w ? pul(w[1], 40) : mod ? new Date(mod).toISOString() : '';
  const com = () => ({
    indirizzo: pul(o.indirizzo, 200),
    figli: pul(o.figli, 8000),
    casa: SNv(o.casa),
    auto: SNv(o.auto)
  });
  if (o.sez) {
    if (o.senzaInt)
      return { err: 'Intestazioni «Marito» e «Moglie» mancanti: usare «Incolla una risposta».' };
    const cg = pul(o.cognomeFam, 60);
    const mk = (s, cog) => ({
      nome: pul(s && s.nome, 60),
      cognome: cog,
      tel: pul(s && s.tel, 30),
      nasc: pul(s && s.nasc, 10)
    });
    const v = {
      tipo: 'fam',
      compilato: when,
      M: mk(o.sez.M, cg),
      F: mk(o.sez.F, pul(o.sez.F && o.sez.F.cognome, 60)),
      com: com()
    };
    if (!v.M.nome && !v.F.nome) return { err: 'Nessun nome indicato.' };
    if (!v.M.cognome && !v.F.cognome) return { err: 'Cognome non indicato.' };
    return { v };
  }
  if (o.nome) {
    const v = {
      tipo: 'sing',
      compilato: when,
      s: {
        nome: pul(o.nome, 60),
        cognome: pul(o.cognome, 60),
        sesso: o.sesso === 'F' ? 'F' : o.sesso === 'M' ? 'M' : '',
        tel: pul(o.tel, 30),
        nasc: pul(o.nasc, 10)
      },
      com: com()
    };
    if (!v.s.nome || !v.s.cognome) return { err: 'Nome e cognome sono obbligatori.' };
    return { v };
  }
  return { err: 'Nessun dato riconosciuto: non è un modulo compilato.' };
}
const sezioni = v =>
  v.tipo === 'fam'
    ? [
        ['M', v.M],
        ['F', v.F]
      ].filter(x => x[1].nome)
    : [[v.s.sesso || 'M', v.s]];
const cercaVoce = (v, c, d, exM) =>
  v.tipo === 'fam'
    ? c === 'M'
      ? d.nome
        ? cercaSez(d, null, v.F.nome)
        : null
      : cercaMog(d, exM, v.M.nome)
    : cercaSez(d, null, '');
function analizzaVoce(v) {
  const r = [],
    campi = new Set();
  let pers0 = null,
    exM = null;
  sezioni(v).forEach(([c, d]) => {
    const ex = cercaVoce(v, c, d, exM);
    if (c === 'M') exM = ex;
    if (!pers0 && ex) pers0 = ex;
    const dif = [];
    if (ex) {
      [
        ['tel', 'telefono'],
        ['nasc', 'nascita'],
        ['cognome', 'cognome']
      ].forEach(([k, e]) => {
        if (d[k] && d[k] !== ex[k]) dif.push(e);
      });
    }
    r.push({ nome: (d.nome + ' ' + (d.cognome || '')).trim(), ex: ex ? nomeC(ex) : null, dif });
  });
  if (pers0) {
    const fam = famDi(pers0).ps,
      com = v.com;
    if (com.indirizzo && fam.some(q => q.indirizzo !== com.indirizzo)) campi.add('indirizzo');
    if (com.figli && fam.some(q => q.figli !== com.figli)) campi.add('figli');
    if (com.casa && fam.some(q => q.casa !== (com.casa === 'sì'))) campi.add('casa');
    if (com.auto && fam.some(q => q.auto !== (com.auto === 'sì'))) campi.add('auto');
  }
  return { r, campi: [...campi] };
}
function applicaVoce(v) {
  const pers = [];
  let prev = null,
    nuove = 0;
  sezioni(v).forEach(([c, d]) => {
    let p = cercaVoce(v, c, d, prev);
    if (!p) {
      p = normP({
        id: nuovoId(),
        nome: d.nome,
        cognome: d.cognome || (prev && prev.cognome) || '',
        sesso: c,
        casa: true,
        auto: true
      });
      S.persone.push(p);
      riindicizza();
      nuove++;
    }
    ['nome', 'cognome', 'sesso', 'tel', 'nasc'].forEach(k => {
      if (d[k]) p[k] = d[k];
    });
    pers.push(p);
    if (c === 'M') prev = p;
  });
  if (pers.length === 2) {
    const c = pers[0].coppiaId != null ? pers[0].coppiaId : pers[1].coppiaId;
    const nc = c != null ? c : nuovaCoppia();
    pers[0].coppiaId = nc;
    pers[1].coppiaId = nc;
  }
  const com = v.com,
    fam = famDi(pers[0]).ps;
  if (com.indirizzo && fam.some(q => q.indirizzo !== com.indirizzo))
    fam.forEach(q => {
      q.indirizzo = com.indirizzo;
      q.lat = null;
      q.lng = null;
    });
  if (com.figli)
    fam.forEach(q => {
      q.figli = com.figli;
    });
  ['casa', 'auto'].forEach(k => {
    if (com[k])
      fam.forEach(q => {
        q[k] = com[k] === 'sì';
      });
  });
  return { pers, nuove };
}
const ILL = /[\u200e\u200f\u202a-\u202e]/g;
function blocchi(tx) {
  tx = String(tx || '').replace(ILL, '');
  const re = /^.*TESSERACT - RACCOLTA ANAGRAFICA.*$/gim,
    ix = [];
  let m;
  while ((m = re.exec(tx))) ix.push([m.index, m.index + m[0].length]);
  if (!ix.length) return [tx];
  return ix.map((a, i) => tx.slice(a[1], i + 1 < ix.length ? ix[i + 1][0] : tx.length));
}
