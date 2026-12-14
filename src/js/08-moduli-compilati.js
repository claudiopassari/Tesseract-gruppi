/* ---- Importazione e approvazione dei moduli compilati (v0.41) ---- */
function valutaSorgenti(src) {
  const voci = [],
    errori = [];
  for (const f of src) {
    const bl = blocchi(f.tx);
    bl.forEach((b, i) => {
      const nm = bl.length > 1 ? `${f.nome} · messaggio ${i + 1}` : f.nome,
        o = leggiModulo(b, f.mod);
      if (o.err) errori.push({ file: nm, err: o.err, id: f.id, ric: f.ric });
      else voci.push({ file: nm, v: o.v, an: analizzaVoce(o.v), id: f.id, ric: f.ric });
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

/* ---- Raccolta online: ricevitore (script Google), controllo manuale, risposte da approvare ---- */
const RACC_RE = /^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]{10,200})\/exec$/;
const raccOk = () => {
  const r = S.impost.racc;
  return !!(r && r.url && r.chiave);
};
const raccId = () => {
  const m = RACC_RE.exec((S.impost.racc && S.impost.racc.url) || '');
  return m ? m[1] : '';
};
const fmtISO = d => (d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '');
const fmtOra = i => {
  const d = new Date(i);
  return isNaN(d)
    ? ''
    : d.toLocaleString('it-IT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
};
async function raccChiama(az, o) {
  const r = S.impost.racc;
  if (!raccOk()) throw new Error('Ricevitore non configurato.');
  const ctl = new AbortController(),
    tm = setTimeout(() => ctl.abort(), 30000);
  let tx;
  try {
    const rs = await fetch(r.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ az, adm: r.chiave }, o || {})),
      redirect: 'follow',
      signal: ctl.signal
    });
    tx = await rs.text();
  } catch (e) {
    throw new Error(
      e && e.name === 'AbortError'
        ? 'Il ricevitore non ha risposto in tempo.'
        : "Ricevitore non raggiungibile: verificare la connessione e l'indirizzo."
    );
  } finally {
    clearTimeout(tm);
  }
  let j;
  try {
    j = JSON.parse(tx);
  } catch (e) {
    throw new Error(
      "Risposta non valida dal ricevitore: verificare che la distribuzione sia per «Chiunque» e che l'indirizzo termini con /exec."
    );
  }
  if (!j || !j.ok) {
    const m = {
      chiave: 'Chiave amministratore non valida, oppure non impostata nello script.',
      data: 'Data non valida.',
      interno: 'Errore interno del ricevitore.'
    };
    throw new Error(
      m[j && j.err] || 'Errore del ricevitore (' + ((j && j.err) || 'sconosciuto') + ').'
    );
  }
  return j;
}
function raccAgg(j) {
  const r = S.impost.racc;
  r.codice = j.codice || '';
  r.aperta = !!j.aperta;
  r.scade = j.scade || '';
  r.scaduta = !!j.scaduta;
  r.inAttesa = j.inAttesa;
  salvaImp(false);
  return r;
}
async function raccStato() {
  return raccAgg(await raccChiama('stato'));
}
function raccTesto(r) {
  if (!r.codice) return 'La raccolta non è mai stata aperta: aprila per generare il link.';
  const att = r.inAttesa != null ? ` Risposte in attesa: ${r.inAttesa}.` : '';
  if (r.aperta && r.scaduta)
    return `Raccolta SCADUTA il ${fmtISO(r.scade)}: il modulo rifiuta nuove risposte.${att}`;
  if (r.aperta)
    return `Raccolta APERTA ${r.scade ? 'fino al ' + fmtISO(r.scade) + ' compreso' : 'senza scadenza'}.${att}`;
  return `Raccolta CHIUSA: il modulo rifiuta nuove risposte.${att}`;
}
const raccAttiva = r => !!(r.codice && r.aperta && !r.scaduta);
const raccLink = extra =>
  `${LINK_MODULO}#r=${raccId()}&k=${S.impost.racc.codice}${extra ? '&d=' + extra : ''}`;
function raccScadenzaDlg(apri) {
  return new Promise(res => {
    const r = S.impost.racc,
      oggi = ymd(new Date());
    const d0 = r.scade && r.scade >= oggi ? r.scade : ymd(new Date(Date.now() + 14 * 864e5));
    modale(
      `<h2>${apri ? 'Apri la raccolta' : 'Scadenza della raccolta'}</h2><p class="mut" style="font-size:.88rem;line-height:1.5;margin:.3rem 0 .8rem">Il modulo accetta risposte fino al giorno indicato, compreso. Dopo la scadenza il link mostra «raccolta scaduta». La data si può cambiare in qualsiasi momento.</p><div class="fld"><label for="rs-d">Data di scadenza</label>${dtHtml('id="rs-d"', dtFmt({ g: +d0.slice(8, 10), m: +d0.slice(5, 7), a: +d0.slice(0, 4) }), 'GG/MM/AAAA', { fut: true, lab: 'Calendario: data di scadenza' })}</div><label class="imv" style="border:0"><input type="checkbox" id="rs-n"${!apri && !r.scade ? ' checked' : ''}><span>Nessuna scadenza</span></label><div class="row" style="justify-content:flex-end;margin-top:.6rem"><button class="btn" id="rs-x" type="button">Annulla</button><button class="btn pri" id="rs-ok" type="button">${apri ? 'Apri' : 'Imposta'}</button></div>`,
      h => {
        const n = $('#rs-n', h),
          d = $('#rs-d', h);
        const sy = () => {
          d.disabled = n.checked;
          const bb = $('.dtb', h);
          if (bb) bb.disabled = n.checked;
        };
        sy();
        n.addEventListener('change', sy);
        $('#rs-x', h).addEventListener('click', () => {
          chiudiHost();
          res(null);
        });
        $('#rs-ok', h).addEventListener('click', () => {
          let iso = '';
          if (!n.checked) {
            const r = pdx(d.value, true);
            if (!r || r.err) {
              toast(r && r.err ? r.err : 'Indicare una data valida.');
              return;
            }
            let a = r.a;
            if (!a) {
              a = new Date().getFullYear();
              if (ymd(new Date(a, r.m - 1, r.g)) < oggi) a++;
            }
            iso = ymd(new Date(a, r.m - 1, r.g));
            if (iso < oggi) {
              toast('La data non può essere nel passato.');
              return;
            }
          }
          chiudiHost();
          res({ scade: n.checked ? '' : iso });
        });
      },
      true
    );
  });
}
function raccInstalla() {
  modale(
    `<h2>Installazione del ricevitore</h2><div class="mut" style="font-size:.86rem;line-height:1.55;margin:.3rem 0 .6rem">Il ricevitore è un piccolo programma da installare una sola volta nell'account Google della comunità, lo stesso usato per accedere a Tesseract. Riceve i moduli compilati e li conserva in «Tesseract / Raccolta anagrafiche» sul Drive; Tesseract li legge solo quando premi «Controlla le risposte online».</div>
    <ol style="margin:.2rem 0 .8rem 1.1rem;padding:0;font-size:.86rem;line-height:1.55">
      <li>Con l'account della comunità apri <a href="https://script.google.com" target="_blank" rel="noopener noreferrer">script.google.com</a> e scegli «Nuovo progetto».</li>
      <li>Cancella il codice presente e incolla lo script (pulsante «Copia lo script»).</li>
      <li>Nella prima riga dello script sostituisci <b>SCEGLI-UNA-CHIAVE-LUNGA</b> con una chiave a tua scelta, di almeno 16 caratteri tra lettere e cifre. Non è la password di Google: serve solo a Tesseract per controllare il ricevitore. Salva il progetto.</li>
      <li>«Distribuisci» → «Nuova distribuzione» → tipo «Applicazione web». Imposta «Esegui come: Me» e «Chi ha accesso: Chiunque», poi «Distribuisci».</li>
      <li>Autorizza l'accesso al Drive: Google mostra «App non verificata» perché lo script è tuo. Scegli «Avanzate» e «Vai a … (non sicuro)».</li>
      <li>Copia l'URL dell'applicazione web (termina con <b>/exec</b>) e usa «Imposta il ricevitore» qui sotto, inserendo l'URL e la chiave.</li>
    </ol>
    <div class="note" style="margin:.2rem 0 .8rem"><svg class="i s"><use href="#i-info"/></svg><span>Dopo una modifica allo script serve una nuova versione della distribuzione. L'URL e la chiave restano salvati solo in questo browser, non nel file dei dati.</span></div>
    <div style="display:grid;gap:.45rem"><button class="btn sm" id="ri-c" type="button"><svg class="i s"><use href="#i-copy"/></svg>Copia lo script</button><button class="btn sm" id="ri-d" type="button"><svg class="i s"><use href="#i-doc"/></svg>Scarica lo script (file)</button><button class="btn pri sm" id="ri-i" type="button">Imposta il ricevitore…</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      $('#ri-c', h).addEventListener('click', () =>
        copiaTesto(RICEVITORE_GS, 'Script copiato: incollalo nel progetto Google.')
      );
      $('#ri-d', h).addEventListener('click', () => {
        scarica('Ricevitore_Tesseract.gs.txt', RICEVITORE_GS, 'text/plain;charset=utf-8');
        toast('Script scaricato.');
      });
      $('#ri-i', h).addEventListener('click', raccConfigura);
    }
  );
}
async function raccConfigura() {
  const r0 = S.impost.racc;
  const url = await chiediTesto(
    'Indirizzo del ricevitore',
    "Incolla l'URL dell'applicazione web ottenuto con la distribuzione (inizia con https://script.google.com/macros/s/ e termina con /exec).",
    r0.url || '',
    'Avanti'
  );
  if (url == null) return apriRaccolta();
  const u = url.trim();
  if (!RACC_RE.test(u)) {
    toast('Indirizzo non valido: deve avere la forma https://script.google.com/macros/s/…/exec');
    return raccConfigura();
  }
  const ch = await chiediTesto(
    'Chiave amministratore',
    'Inserisci la chiave scritta nella prima riga dello script (almeno 12 caratteri). Resta salvata solo in questo browser.',
    r0.chiave || '',
    'Collega'
  );
  if (ch == null) return apriRaccolta();
  const k = ch.trim();
  if (k.length < 12) {
    toast('Chiave troppo corta: almeno 12 caratteri.');
    return raccConfigura();
  }
  S.impost.racc = Object.assign({}, IMP0.racc, { url: u, chiave: k });
  try {
    await raccStato();
    salvaImp(false);
    registra('sistema', 'Ricevitore della raccolta online collegato');
    toast('Ricevitore collegato.');
  } catch (e) {
    S.impost.racc = r0;
    salvaImp(false);
    errore(e);
  }
  apriRaccolta();
}
function apriRaccolta() {
  if (!raccOk()) {
    raccInstalla();
    return;
  }
  modale(
    `<h2>Raccolta online</h2><div class="note" style="margin:.4rem 0 .8rem"><svg class="i s"><use href="#i-info"/></svg><span id="rc-st">Verifica dello stato in corso…</span></div>
    <div style="display:grid;gap:.45rem"><button class="btn sm" id="rc-ctrl" type="button" disabled>Controlla le risposte</button><button class="btn sm" id="rc-ap" type="button" disabled>Apri la raccolta…</button><button class="btn sm" id="rc-sc" type="button" disabled>Scadenza…</button><button class="btn sm" id="rc-link" type="button" disabled>Copia il link del modulo</button><button class="btn sm" id="rc-nc" type="button" disabled>Nuovo codice (annulla i link già inviati)</button><button class="btn sm" id="rc-cfg" type="button">Ricevitore…</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      const r = S.impost.racc,
        st = $('#rc-st', h);
      const mostra = () => {
        st.textContent = raccTesto(r);
        $('#rc-ap', h).textContent = raccAttiva(r) ? 'Chiudi la raccolta' : 'Apri la raccolta…';
        ['rc-ctrl', 'rc-ap', 'rc-sc', 'rc-link', 'rc-nc'].forEach(i => {
          $('#' + i, h).disabled = false;
        });
        $('#rc-sc', h).disabled = !r.codice;
        $('#rc-link', h).disabled = !r.codice;
        $('#rc-nc', h).disabled = !r.codice;
      };
      raccStato()
        .then(() => {
          if ($('#rc-st')) mostra();
        })
        .catch(e => {
          if ($('#rc-st')) {
            st.textContent = e.message;
            $('#rc-cfg', h).disabled = false;
          }
        });
      $('#rc-ctrl', h).addEventListener('click', () => controllaRisposte());
      $('#rc-ap', h).addEventListener('click', async () => {
        if (raccAttiva(S.impost.racc)) {
          try {
            raccAgg(await raccChiama('imposta', { aperta: false }));
            registra('file', 'Raccolta online chiusa');
            toast('Raccolta chiusa.');
          } catch (e) {
            errore(e);
          }
          apriRaccolta();
          return;
        }
        const x = await raccScadenzaDlg(true);
        if (!x) {
          apriRaccolta();
          return;
        }
        try {
          raccAgg(await raccChiama('imposta', { aperta: true, scade: x.scade }));
          registra(
            'file',
            'Raccolta online aperta' + (x.scade ? ' fino al ' + fmtISO(x.scade) : '')
          );
          toast('Raccolta aperta.');
        } catch (e) {
          errore(e);
        }
        apriRaccolta();
      });
      $('#rc-sc', h).addEventListener('click', async () => {
        const x = await raccScadenzaDlg(false);
        if (x) {
          try {
            raccAgg(await raccChiama('imposta', { scade: x.scade }));
            registra(
              'file',
              'Scadenza della raccolta ' + (x.scade ? 'impostata al ' + fmtISO(x.scade) : 'rimossa')
            );
            toast('Scadenza aggiornata.');
          } catch (e) {
            errore(e);
          }
        }
        apriRaccolta();
      });
      $('#rc-link', h).addEventListener('click', async () => {
        const q = S.impost.racc;
        await copiaTesto(
          raccLink(),
          'Link del modulo copiato: incollalo in un messaggio.' +
            (raccAttiva(q)
              ? ''
              : ' La raccolta non è attiva: le risposte saranno rifiutate finché non la apri.')
        );
        registra('file', 'Copiato il link della raccolta online');
      });
      $('#rc-nc', h).addEventListener('click', async () => {
        if (
          !(await conferma(
            'Nuovo codice',
            'I link già inviati smetteranno di funzionare: dovrai inviare il nuovo link. Le risposte già ricevute non vengono toccate.',
            'Genera'
          ))
        ) {
          apriRaccolta();
          return;
        }
        try {
          raccAgg(await raccChiama('imposta', { codice: 'nuovo' }));
          registra('file', 'Codice della raccolta online sostituito');
          toast('Nuovo codice generato: copia il nuovo link.');
        } catch (e) {
          errore(e);
        }
        apriRaccolta();
      });
      $('#rc-cfg', h).addEventListener('click', () => {
        modale(
          `<h2>Ricevitore</h2><div class="mut" style="font-size:.86rem;line-height:1.55;margin:.3rem 0 .8rem">L'indirizzo e la chiave sono salvati solo in questo browser.</div><div style="display:grid;gap:.45rem"><button class="btn sm" id="rg-c" type="button">Modifica indirizzo e chiave…</button><button class="btn sm" id="rg-i" type="button">Istruzioni di installazione</button><button class="btn sm dg" id="rg-s" type="button">Scollega il ricevitore</button></div><div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" id="rg-x" type="button">Indietro</button></div>`,
          g => {
            $('#rg-x', g).addEventListener('click', apriRaccolta);
            $('#rg-c', g).addEventListener('click', raccConfigura);
            $('#rg-i', g).addEventListener('click', raccInstalla);
            $('#rg-s', g).addEventListener('click', async () => {
              if (
                !(await conferma(
                  'Scollega il ricevitore',
                  'Tesseract dimentica indirizzo e chiave in questo browser. Il ricevitore su Google e le risposte già ricevute restano dove sono.',
                  'Scollega'
                ))
              ) {
                apriRaccolta();
                return;
              }
              S.impost.racc = Object.assign({}, IMP0.racc);
              salvaImp(false);
              registra('sistema', 'Ricevitore della raccolta online scollegato');
              toast('Ricevitore scollegato.');
              chiudiHost();
            });
          },
          true
        );
      });
    }
  );
}
async function controllaRisposte(dopo) {
  if (!raccOk()) {
    toast('Ricevitore non configurato: apri «Raccolta online».');
    apriRaccolta();
    return;
  }
  if (!dopo) toast('Controllo in corso…');
  let j;
  try {
    j = await raccChiama('elenco');
  } catch (e) {
    errore(e);
    return;
  }
  const src = (j.voci || []).map(v => ({
    nome: 'Risposta',
    tx: v.testo,
    mod: Date.parse(v.ric),
    id: v.id,
    ric: v.ric
  }));
  const va = valutaSorgenti(src);
  if (!va.voci.length && !va.errori.length) {
    chiudiHost();
    toast(dopo ? 'Nessuna altra risposta in attesa.' : 'Nessuna nuova risposta in attesa.');
    return;
  }
  presentaRisposte(va.voci, va.errori, j.totale || src.length);
}
const dtPers = d =>
  [d.tel && 'tel. ' + d.tel, d.nasc && 'nato/a il ' + d.nasc].filter(Boolean).join(', ');
function presentaRisposte(voci, errori, tot) {
  const riga = (x, i) => {
    const a = x.an,
      v = x.v,
      tit =
        v.tipo === 'fam' ? 'Famiglia ' + esc((v.M.cognome || v.F.cognome || '').trim()) : 'Singolo';
    const pers = a.r
      .map(
        p =>
          `${esc(p.nome)} <span class="mut">(${p.ex ? 'scheda esistente' : 'nuova scheda'})</span>`
      )
      .join(' · ');
    const dett = sezioni(v)
      .map(
        ([c, d]) =>
          esc((d.nome + ' ' + (d.cognome || '')).trim()) + (dtPers(d) ? ' — ' + esc(dtPers(d)) : '')
      )
      .join('<br>');
    const com = v.com,
      cm = [
        com.indirizzo && 'Indirizzo: ' + esc(com.indirizzo),
        com.figli && 'Figli: ' + esc(com.figli),
        com.casa && 'Casa: ' + com.casa,
        com.auto && 'Auto: ' + com.auto
      ]
        .filter(Boolean)
        .join(' · ');
    const agg = [...new Set(a.r.flatMap(p => p.dif).concat(a.campi))],
      nuova = a.r.every(p => !p.ex);
    return `<label class="imv"><input type="checkbox" data-i="${i}"><span><b>${tit}</b> — ${pers}<small>${dett}</small>${cm ? `<small>${cm}</small>` : ''}<small>Ricevuta il ${esc(fmtOra(x.ric))}${nuova ? ' · tutte schede nuove' : agg.length ? ' · aggiorna: ' + esc(agg.join(', ')) : ' · nessuna differenza'}${x.vecchio ? ' · sostituita da una risposta più recente della stesso fratello' : ''}</small></span></label>`;
  };
  modale(
    `<h2>Risposte da approvare</h2><div class="note" style="margin:.5rem 0 .3rem"><svg class="i s"><use href="#i-info"/></svg><span>${voci.length} ${voci.length === 1 ? 'risposta valida' : 'risposte valide'}${errori.length ? ` e ${errori.length} non ${errori.length === 1 ? 'valida' : 'valide'}` : ''}${tot > voci.length + errori.length ? ` (mostrate le prime ${voci.length + errori.length} di ${tot}: dopo averle gestite, controlla di nuovo)` : ''}. Spunta quelle da gestire, poi «Accetta» per inserirle in anagrafica oppure «Scarta» per eliminarle. Quelle non spuntate restano in attesa. Le schede esistenti sono aggiornate e i dati vuoti non cancellano quelli presenti.</span></div>
    <div class="row" style="justify-content:flex-start;margin:.2rem 0"><button class="btn sm" id="rv-all" type="button">Seleziona tutte</button></div>
    <div id="rv-l" style="max-height:50vh;overflow:auto;margin:.2rem 0">${voci.map(riga).join('')}${errori.map((e, j) => `<label class="imv er"><input type="checkbox" data-e="${j}"><span><b>Risposta non valida</b><small>${esc(e.err)}${e.ric ? ' · ricevuta il ' + esc(fmtOra(e.ric)) : ''}</small></span></label>`).join('')}</div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn dg" id="rv-sc" type="button">Scarta</button><button class="btn pri" id="rv-ok" type="button">Accetta</button></div>`,
    h => {
      const cv = () => $$('#rv-l input[data-i]', h),
        ce = () => $$('#rv-l input[data-e]', h);
      const agg = () => {
        const c = cv().filter(x => x.checked).length,
          e = ce().filter(x => x.checked).length,
          ok = $('#rv-ok', h),
          sc = $('#rv-sc', h);
        ok.textContent = c ? `Accetta ${c}` : 'Accetta';
        ok.disabled = !c;
        sc.textContent = c + e ? `Scarta ${c + e}` : 'Scarta';
        sc.disabled = !(c + e);
        $('#rv-all', h).textContent =
          cv().length && cv().every(x => x.checked) ? 'Deseleziona tutte' : 'Seleziona tutte';
      };
      agg();
      $('#rv-l', h).addEventListener('change', agg);
      $('#rv-all', h).addEventListener('click', () => {
        const t = !(cv().length && cv().every(x => x.checked));
        cv().forEach(x => {
          x.checked = t;
        });
        agg();
      });
      $('#rv-ok', h).addEventListener('click', async () => {
        const sel = cv()
          .filter(x => x.checked)
          .map(x => voci[+x.dataset.i]);
        if (!sel.length) return;
        const r = await applicaVoci(
          sel,
          `Accettate ${sel.length} risposte online`,
          "prima dell'accettazione di " + sel.length + ' risposte online'
        );
        if (!r) return;
        let m = `Accettate ${sel.length} ${sel.length === 1 ? 'risposta' : 'risposte'}: ${r.nu} nuove schede, ${r.ag} aggiornate.`;
        try {
          await raccChiama('esito', { acc: sel.map(x => x.id) });
        } catch (e) {
          m += ` Attenzione: non è stato possibile segnarle come elaborate nel ricevitore (${e.message}); compariranno ancora nell'elenco.`;
        }
        registra('file', `Accettate ${sel.length} risposte online`);
        toast(m);
        controllaRisposte(true);
      });
      $('#rv-sc', h).addEventListener('click', async () => {
        const ids = [
          ...cv()
            .filter(x => x.checked)
            .map(x => voci[+x.dataset.i].id),
          ...ce()
            .filter(x => x.checked)
            .map(x => errori[+x.dataset.e].id)
        ].filter(Boolean);
        if (!ids.length) return;
        if (
          !(await conferma(
            'Scartare le risposte',
            `${ids.length} ${ids.length === 1 ? 'risposta sarà eliminata' : 'risposte saranno eliminate'}: finiscono nel cestino di Drive, dove restano recuperabili per 30 giorni. Continuare?`,
            'Scarta'
          ))
        ) {
          presentaRisposte(voci, errori, tot);
          return;
        }
        try {
          await raccChiama('esito', { scar: ids });
          registra('file', `Scartate ${ids.length} risposte online`);
          toast(`Scartate ${ids.length} ${ids.length === 1 ? 'risposta' : 'risposte'}.`);
        } catch (e) {
          errore(e);
        }
        controllaRisposte(true);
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
  let link,
    nota = '';
  if (raccOk()) {
    try {
      await raccStato();
    } catch (e) {}
  }
  const r = S.impost.racc;
  if (raccOk() && r.codice && raccId()) {
    link = raccLink(pre);
    if (!raccAttiva(r))
      nota =
        'La raccolta online è ' +
        (r.scaduta ? 'scaduta' : 'chiusa') +
        ": finché non la riapri, il modulo rifiuterà l'invio.";
  } else {
    link = `${LINK_MODULO}#d=${pre}`;
    nota =
      "Raccolta online non attiva: il modulo si apre con i dati già inseriti, ma l'invio avviene con «Altre opzioni» e le risposte si importano da file o da chat.";
  }
  const nomi = ps
    .map(q => q.nome)
    .filter(Boolean)
    .join(' e ');
  const msg = `Buongiorno ${nomi}, per verificare i dati anagrafici della comunità apri questo link, correggi ciò che non è esatto e tocca «Invia»:\n${link}`;
  const wa = ps.map(q => ({ q, n: waNum(q.tel) })).filter(x => x.n);
  modale(
    `<h2>Modulo precompilato</h2><div class="mut" style="font-size:.86rem;line-height:1.55;margin:.3rem 0 .6rem">Il link contiene i dati già registrati di ${esc(unitLabelF(f))}, che il destinatario può verificare e correggere. I dati viaggiano nel link e non vengono inviati ai server del sito.</div>${nota ? `<div class="note" style="margin:.2rem 0 .6rem"><svg class="i s"><use href="#i-info"/></svg><span>${esc(nota)}</span></div>` : ''}<div class="fld"><textarea class="rich-t" id="pc-t" rows="8">${esc(msg)}</textarea></div>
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
