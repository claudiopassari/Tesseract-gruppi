/* ---- Importazione e approvazione dei moduli compilati (v0.41) ---- */
function valutaSorgenti(src) {
  const voci = [],
    errori = [];
  for (const f of src) {
    const bl = blocchi(f.tx);
    bl.forEach((b, i) => {
      const nm = bl.length > 1 ? `${f.nome} · messaggio ${i + 1}` : f.nome,
        o = leggiModulo(b, f.mod);
      if (o.err) errori.push({ file: nm, err: o.err });
      else voci.push({ file: nm, v: o.v, an: analizzaVoce(o.v) });
    });
  }
  const chiave = x => {
    const s = sezioni(x.v)[0][1];
    return nrm(s.nome) + '|' + nrm(s.cognome);
  };
  const conta = {};
  voci.forEach(x => {
    x.k = chiave(x);
    (conta[x.k] = conta[x.k] || []).push(x);
  });
  Object.values(conta).forEach(a => {
    a.sort((p, q) => String(p.v.compilato).localeCompare(String(q.v.compilato)));
    a.forEach((x, i) => {
      x.vecchio = i < a.length - 1;
    });
  });
  return { voci, errori };
}
async function applicaVoci(sel, eti, mot) {
  sel.sort((p, q) => String(p.v.compilato).localeCompare(String(q.v.compilato)));
  if (G.stato === 'google' && !G.fitt) {
    try {
      await backupSicurezza(mot);
    } catch (e) {
      errore(e);
      toast('Backup di sicurezza non riuscito: operazione annullata.');
      return null;
    }
  }
  let nu = 0,
    ag = 0,
    ultimo = null;
  sel.forEach(x => {
    const r = applicaVoce(x.v);
    nu += r.nuove;
    ag += r.pers.length - r.nuove;
    ultimo = r.pers[0];
  });
  sincronizzaCoppie();
  ordina();
  riindicizza();
  modificato(`${eti}: ${nu} nuove schede, ${ag} aggiornate`);
  if (ultimo) S.selId = ultimo.id;
  rendiFratelli();
  rendiDettaglio();
  return { nu, ag, ultimo };
}
async function importaModuli(files) {
  files = [...(files || [])].slice(0, 200);
  if (!files.length) return;
  const src = [],
    err0 = [];
  for (const f of files) {
    if (f.size > 8e6) {
      err0.push({ file: f.name, err: 'File troppo grande.' });
      continue;
    }
    let tx;
    try {
      tx = await f.text();
    } catch (e) {
      err0.push({ file: f.name, err: 'File non leggibile.' });
      continue;
    }
    src.push({ nome: f.name, tx, mod: f.lastModified });
  }
  const va = valutaSorgenti(src),
    voci = va.voci,
    errori = err0.concat(va.errori);
  if (!voci.length) {
    modale(
      `<h2>Importa moduli compilati</h2><div class="note" style="margin:.5rem 0"><svg class="i s"><use href="#i-info"/></svg><span>Nessun modulo valido tra i ${files.length} file selezionati (servono i file di testo «Modulo_Tesseract_….txt» o l'esportazione di una chat con i messaggi del modulo).</span></div>${errori.map(e => `<div class="imv er"><span><b>${esc(e.file)}</b><small>${esc(e.err)}</small></span></div>`).join('')}<div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`
    );
    return;
  }
  const riga = (x, i) => {
    const a = x.an,
      tit =
        x.v.tipo === 'fam'
          ? 'Famiglia ' + esc((x.v.M.cognome || x.v.F.cognome || '').trim())
          : 'Singolo';
    const pers = a.r
      .map(
        p =>
          `${esc(p.nome)} <span class="mut">(${p.ex ? 'scheda esistente' : 'nuova scheda'})</span>`
      )
      .join(' · ');
    const agg = [...new Set(a.r.flatMap(p => p.dif).concat(a.campi))];
    const nuova = a.r.every(p => !p.ex);
    return `<label class="imv"><input type="checkbox" data-i="${i}"${x.vecchio ? '' : ' checked'}><span><b>${tit}</b> — ${pers}<small>${esc(x.file)}${nuova ? ' · tutte schede nuove' : agg.length ? ' · aggiorna: ' + esc(agg.join(', ')) : ' · nessuna differenza'}${x.vecchio ? ' · sostituito da un modulo più recente della stesso fratello' : ''}</small></span></label>`;
  };
  modale(
    `<h2>Importa moduli compilati</h2><div class="note" style="margin:.5rem 0 .3rem"><svg class="i s"><use href="#i-info"/></svg><span>${voci.length} moduli validi${errori.length ? ` e ${errori.length} non validi` : ''}. Spunta quelli da importare: le schede esistenti sono aggiornate, i dati vuoti non cancellano quelli presenti e le coppie sono create con entrambi i coniugi.</span></div><div id="im-l" style="max-height:52vh;overflow:auto;margin:.4rem 0">${voci.map(riga).join('')}${errori.map(e => `<div class="imv er"><span><b>${esc(e.file)}</b><small>Non importabile: ${esc(e.err)}</small></span></div>`).join('')}</div><div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn pri" id="im-go" type="button">Importa</button></div>`,
    h => {
      const cb = () => $$('#im-l input[data-i]', h);
      const agg = () => {
        const n = cb().filter(x => x.checked).length;
        const b = $('#im-go', h);
        b.textContent = n ? `Importa ${n} ${n === 1 ? 'modulo' : 'moduli'}` : 'Importa';
        b.disabled = !n;
      };
      agg();
      $('#im-l', h).addEventListener('change', agg);
      $('#im-go', h).addEventListener('click', async () => {
        const sel = cb()
          .filter(x => x.checked)
          .map(x => voci[+x.dataset.i]);
        if (!sel.length) return;
        const r = await applicaVoci(
          sel,
          `Importati ${sel.length} moduli compilati`,
          "prima dell'importazione di " + sel.length + ' moduli compilati'
        );
        if (!r) return;
        chiudiHost();
        toast(`Importati ${sel.length} moduli: ${r.nu} nuove schede, ${r.ag} aggiornate.`);
      });
    }
  );
}

/* ---- Modulo precompilato dalla scheda ---- */
const b64u = t => {
  const u = new TextEncoder().encode(t);
  let b = '';
  for (let i = 0; i < u.length; i++) b += String.fromCharCode(u[i]);
  return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const figliPre = t => {
  const o = [];
  String(t || '').replace(/\s*([^,(]+?)\s*(?:\(([^)]*)\))?\s*(?:,|$)/g, (m, n, d) => {
    n = (n || '').trim();
    if (n) o.push([n, (d || '').trim()]);
    return m;
  });
  return o;
};
function waNum(t) {
  let d = String(t || '').replace(/[^\d+]/g, '');
  if (!d) return '';
  if (d[0] === '+') d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (/^3\d{8,9}$/.test(d)) d = '39' + d;
  else return '';
  return /^\d{9,15}$/.test(d) ? d : '';
}
function datiPre(p0) {
  const ps = famDi(p0).ps,
    a = ps[0],
    sn = v => (v ? 'sì' : 'no'),
    g = figliPre(a.figli),
    M = ps.find(q => q.sesso === 'M'),
    F = ps.find(q => q.sesso === 'F');
  if (ps.length > 1 && M && F)
    return {
      t: 'f',
      c: M.cognome || F.cognome || '',
      i: a.indirizzo || '',
      h: sn(a.casa),
      a: sn(a.auto),
      g,
      m: [M.nome, M.tel, M.nasc],
      w: [F.nome, F.cognome && F.cognome !== M.cognome ? F.cognome : '', F.tel, F.nasc]
    };
  const p = ps[0];
  return {
    t: 's',
    p: [p.nome, p.cognome, p.sesso, p.tel, p.nasc],
    i: p.indirizzo || '',
    h: sn(p.casa),
    a: sn(p.auto),
    g
  };
}
async function apriPrecompilato(p0) {
  const f = famDi(p0),
    ps = f.ps,
    pre = b64u(JSON.stringify(datiPre(p0)));
  const link = `${LINK_MODULO}#d=${pre}`;
  const nomi = ps
    .map(q => q.nome)
    .filter(Boolean)
    .join(' e ');
  const msg = `Buongiorno ${nomi}, per verificare i dati anagrafici della comunità apri questo link, correggi ciò che non è esatto e rimandami i dati con uno dei pulsanti in fondo:\n${link}`;
  const wa = ps.map(q => ({ q, n: waNum(q.tel) })).filter(x => x.n);
  modale(
    `<h2>Modulo precompilato</h2><div class="mut" style="font-size:.86rem;line-height:1.55;margin:.3rem 0 .6rem">Il link contiene i dati già registrati di ${esc(unitLabelF(f))}, che il destinatario può verificare e correggere. I dati viaggiano nel link e non vengono inviati ai server del sito.</div><div class="fld"><textarea class="rich-t" id="pc-t" rows="8">${esc(msg)}</textarea></div>
    <div style="display:grid;gap:.45rem">${wa.map((x, i) => `<button class="btn sm" data-wa="${i}" type="button"><svg class="i s"><use href="#i-share"/></svg>Invia con WhatsApp a ${esc(x.q.nome || 'questo numero')}</button>`).join('')}<button class="btn sm" id="pc-s" type="button"><svg class="i s"><use href="#i-share"/></svg>Condividi…</button><button class="btn sm" id="pc-c" type="button"><svg class="i s"><use href="#i-copy"/></svg>Copia il messaggio</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      const ta = $('#pc-t', h);
      $$('[data-wa]', h).forEach(b =>
        b.addEventListener('click', () => {
          window.open(
            'https://wa.me/' + wa[+b.dataset.wa].n + '?text=' + encodeURIComponent(ta.value),
            '_blank',
            'noopener'
          );
          registra('file', 'Inviato su WhatsApp il modulo precompilato: ' + unitLabelF(f));
        })
      );
      $('#pc-s', h).addEventListener('click', () => {
        condividi('Modulo dati', ta.value);
        registra('file', 'Condiviso il modulo precompilato: ' + unitLabelF(f));
      });
      $('#pc-c', h).addEventListener('click', () => {
        copiaTesto(ta.value, 'Messaggio copiato: incollalo in una chat.');
        registra('file', 'Copiato il modulo precompilato: ' + unitLabelF(f));
      });
    }
  );
}
