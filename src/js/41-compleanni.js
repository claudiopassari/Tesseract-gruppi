/* ================= Compleanni nel calendario (v0.67.6) =================
   Compleanni dei fratelli attivi e dei figli delle famiglie attive, calcolati sul dispositivo dall'Elenco (`compDati`),
   mostrati nella scheda Calendario e nel calendario della serie con colore e simbolo del tipo. Preferenza del dispositivo
   (`LS` `compleanniVista`): fratelli sì, figli no. Gli eventi di compleanno pubblicati (tipo 'compleanno'/'compfiglio',
   chiave `ck`) sostituiscono quelli calcolati dello stesso anno e seguono la stessa preferenza.
   Solo dichiarazioni function e var: il modulo è caricato dopo `30-finale`. */
var CV_CACHE = null;
function compPrefVista() {
  const p = LS.g('compleanniVista', null) || {};
  return { fr: p.fr !== false, fi: p.fi === true };
}
/* Opzioni della comunità (file dati, v0.67.7): pubblicazione, età, figli. */
function compOpz() {
  const o = (S.impost && S.impost.comp) || {};
  return { pub: o.pub === true, eta: o.eta !== false, figli: o.figli === true };
}
function evCompleanno(e) {
  return !!e && (e.tipo === 'compleanno' || e.tipo === 'compfiglio');
}
function evVisibile(e) {
  if (!evCompleanno(e)) return true;
  const p = compPrefVista();
  return e.tipo === 'compleanno' ? p.fr : p.fi;
}
function compHash(s) {
  let h = 0x811c9dc5;
  for (const ch of String(s)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(32);
}
/* Data del compleanno nell'anno y (29 febbraio → 28 negli anni non bisestili). */
function compData(d, y) {
  let dt = new Date(y, d.m - 1, d.g, 12);
  if (dt.getMonth() !== d.m - 1) dt = new Date(y, d.m - 1, d.g - 1, 12);
  return ymd(dt);
}
/* Persone con compleanno noto: fratelli attivi e figli (un solo elemento per figlio anche con due genitori nell'elenco). */
function compPersone() {
  const l = [],
    fig = new Map();
  compDati().forEach(e => {
    if (!e.d) return;
    if (e.t === 'f') {
      l.push({
        t: 'f',
        ck: 'f' + e.p.id,
        pid: e.p.id,
        nome: String(e.nome || '').trim(),
        cog: String(e.cog || '').trim(),
        d: e.d
      });
      return;
    }
    const nome = String(e.nome || '').trim(),
      cog = String(e.cog || '').trim(),
      k = norm(cog + ' ' + nome) + '|' + e.d.m + '-' + e.d.g,
      gs = String(e.genit || '')
        .split(' e ')
        .map(x => x.trim())
        .filter(Boolean);
    if (fig.has(k)) {
      const x = fig.get(k);
      gs.forEach(g => {
        if (!x.gen.includes(g)) x.gen.push(g);
      });
      if (!x.d.a && e.d.a) x.d = e.d;
      return;
    }
    const x = { t: 'c', ck: 'c' + compHash(k), nome, cog, d: e.d, gen: gs };
    fig.set(k, x);
    l.push(x);
  });
  /* Titolo abbreviato «Paola R.»; cognome intero se l'abbreviazione coincide con quella di un altro. */
  const ab = x => norm(x.nome) + '|' + norm(x.cog).charAt(0),
    n = new Map();
  l.forEach(x => n.set(ab(x), (n.get(ab(x)) || 0) + 1));
  l.forEach(x => {
    x.breve =
      x.nome +
      (x.cog ? ' ' + (n.get(ab(x)) > 1 ? x.cog : x.cog.charAt(0).toUpperCase() + '.') : '');
  });
  return l;
}
/* Voce di compleanno per l'anno y: titolo, descrizione (testo semplice), giorno, tipo. */
function compVoce(x, y, opz) {
  opz = opz || compOpz();
  const eta = opz.eta && x.d.a ? y - x.d.a : null,
    et = eta != null && eta >= 0 ? ` (${eta} ${eta === 1 ? 'anno' : 'anni'})` : '';
  const gen = x.t === 'c' && x.gen.length ? ' di ' + x.gen.join(' e ') : '';
  return {
    tipo: x.t === 'f' ? 'compleanno' : 'compfiglio',
    ck: x.ck,
    pid: x.pid,
    k: compData(x.d, y),
    titolo: 'Compleanno ' + x.breve,
    desc: `${x.nome} ${x.cog}`.trim() + gen + et
  };
}
/* Mappa giorno → voci dell'anno y (con cache sui dati dell'elenco). */
function compAnno(y) {
  const opz = compOpz(),
    chiave = (typeof DH !== 'undefined' ? DH.cur : '') + '|' + S.persone.length + '|' + opz.eta;
  if (!CV_CACHE || CV_CACHE.ref !== chiave) {
    CV_CACHE = { ref: chiave, anni: new Map(), pers: compPersone() };
  }
  if (CV_CACHE.anni.has(y)) return CV_CACHE.anni.get(y);
  const M = new Map();
  CV_CACHE.pers.forEach(x => {
    const v = compVoce(x, y, opz);
    if (!M.has(v.k)) M.set(v.k, []);
    M.get(v.k).push(v);
  });
  M.forEach(l =>
    l.sort(
      (a, b) =>
        (a.tipo === 'compfiglio') - (b.tipo === 'compfiglio') ||
        a.titolo.localeCompare(b.titolo, 'it')
    )
  );
  CV_CACHE.anni.set(y, M);
  return M;
}
/* Compleanni calcolati da mostrare nel giorno k, secondo la preferenza, esclusi quelli già pubblicati come eventi. */
function compGiornoVis(k) {
  const p = compPrefVista();
  if (!p.fr && !p.fi) return [];
  k = String(k).slice(0, 10);
  const y = +k.slice(0, 4);
  const l = (compAnno(y).get(k) || []).filter(v => (v.tipo === 'compleanno' ? p.fr : p.fi));
  if (!l.length) return [];
  const pub = new Set(
    S.eventi.filter(evCompleanno).map(e => e.ck + '|' + String(e.inizio).slice(0, 4))
  );
  return l
    .filter(v => !pub.has(v.ck + '|' + y))
    .map(v => {
      const st = evStileCalc({ tipo: v.tipo });
      return Object.assign({}, v, { colorId: st.c, sim: st.s });
    });
}
/* Un evento di compleanno pubblicato si apre in sola lettura: è gestito da Tesseract. */
function apriCompleannoEv(e) {
  const p = String(e.ck || '').charAt(0) === 'f' ? S.byId.get(+String(e.ck).slice(1)) : null;
  modale(
    `<h2>${esc(evTit(e))}</h2><p style="margin:.4rem 0;line-height:1.5"><b>${esc(dataIt(e.inizio))}</b></p><p style="margin:.4rem 0 1rem;line-height:1.5;white-space:pre-line">${esc(e.descrizione || '')}</p>
    <div class="note">${ic('info', 's')}<span>Evento gestito da Tesseract: si aggiorna dai dati dell'Elenco con «Verifica e aggiorna…» nelle Impostazioni, riquadro «Calendario della comunità».</span></div>
    <div class="row" style="justify-content:flex-end;margin-top:1rem">${p ? '<button class="btn" id="ce-sch" type="button">Apri la scheda</button>' : ''}<button class="btn pri" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      const b = $('#ce-sch', h);
      if (b)
        b.addEventListener('click', () => {
          chiudiHost();
          mostra('fratelli');
          S.selId = p.id;
          rendiFratelli();
          rendiDettaglio();
        });
    }
  );
}
/* Impostazioni: «Calendario: cosa mostrare» */
function compAggImp() {
  const p = compPrefVista(),
    a = $('#i-cfr'),
    b = $('#i-cfi');
  if (a) a.checked = p.fr;
  if (b) b.checked = p.fi;
}
function compCambiaVista() {
  const a = $('#i-cfr'),
    b = $('#i-cfi');
  LS.s('compleanniVista', { fr: !!(a && a.checked), fi: !!(b && b.checked) });
  try {
    rendiCal();
  } catch (e) {}
  try {
    if (serAttiva() && S.serie && S.serie.fase === 'prog') serieRendi();
  } catch (e) {}
}
{
  const a = $('#i-cfr'),
    b = $('#i-cfi');
  compAggImp();
  if (a) a.addEventListener('change', compCambiaVista);
  if (b) b.addEventListener('change', compCambiaVista);
}

/* ================= Compleanni nel calendario della comunità (v0.67.7) =================
   Eventi annuali (non ricorrenti) per l'anno in corso e il successivo, tutto il giorno, senza promemoria, con identificativo
   fisso ricavato dalla chiave del fratello o del figlio e dall'anno (`tesscomp` + anno + `ck`: caratteri ammessi da Google, 0-9 e a-v).
   Opzioni nel file dati (`impost.comp`: pub, eta, figli). Verifica in sola lettura a ogni accesso con Google; si scrive solo
   dopo l'anteprima e la conferma. Chi non è più previsto perde solo i compleanni futuri. */
var CP = null; /* ultima verifica: {t, y0, crea, mod, togli, inv, err} */
var COMP_ANNO0 = 2026; /* primo anno in cui Tesseract può aver pubblicato compleanni (v0.67.7) */
var COMP_RIATTIVA =
  "Per riavere i compleanni di Google Contatti: sull'account della comunità, in Google Calendar, rimettere la spunta su «Compleanni» tra «I miei calendari».";
var COMP_NOTA =
  'Evento gestito da Tesseract: le modifiche fatte qui vengono sovrascritte al prossimo aggiornamento.';
function normComp(o) {
  o = o && typeof o === 'object' ? o : {};
  return { pub: o.pub === true, eta: o.eta !== false, figli: o.figli === true };
}
function compIdEv(y, ck) {
  return ('tesscomp' + y + String(ck)).toLowerCase().replace(/[^0-9a-v]/g, '0');
}
function compDesc(v) {
  return v.desc + '\n\n' + COMP_NOTA;
}
/* Eventi desiderati per gli anni y0 e y0+1: Map chiave (ck|anno) → {id, voce, body}. */
function compDesiderati(y0) {
  const opz = compOpz(),
    M = new Map();
  compPersone()
    .filter(x => x.t === 'f' || opz.figli)
    .forEach(x => {
      [y0, y0 + 1].forEach(y => {
        const v = compVoce(x, y, opz),
          st = evStileCalc({ tipo: v.tipo }),
          d = new Date(v.k + 'T12:00:00');
        d.setDate(d.getDate() + 1);
        const id = compIdEv(y, x.ck),
          body = {
            summary: evTitoloG(v.titolo, st.s),
            description: compDesc(v),
            start: { date: v.k },
            end: { date: ymd(d) },
            colorId: st.c,
            transparency: 'transparent',
            reminders: { useDefault: false, overrides: [] },
            extendedProperties: {
              private: {
                tess: '1',
                tipo: v.tipo,
                ck: x.ck,
                anno: String(y),
                cs: '',
                ss: '',
                sim: st.s
              }
            }
          };
        M.set(x.ck + '|' + y, { id, v, body, nome: `${x.nome} ${x.cog}`.trim(), x });
      });
    });
  return M;
}
function compMotivoTogli(e) {
  const ck = String(e.ck || ''),
    opz = compOpz();
  if (ck.charAt(0) === 'c')
    return opz.figli ? "figlio non più nell'elenco o senza data" : 'compleanni dei figli esclusi';
  const p = S.byId.get(+ck.slice(1));
  if (!p) return "non più nell'elenco";
  if (!attiva(p)) return livNome(p.livello).toLowerCase();
  if (!p.nasc) return 'data di nascita tolta';
  return 'non più previsto';
}
/* Confronto tra il calendario (eventi di compleanno letti) e i desiderati. */
function compConfronta(esist, y0) {
  const des = compDesiderati(y0),
    oggi = ymd(new Date()),
    crea = [],
    mod = [],
    togli = [];
  let inv = 0;
  const visti = new Set();
  esist
    .filter(evCompleanno)
    .sort((a, b) => String(a.id).localeCompare(String(b.id)))
    .forEach(e => {
      const k = e.ck + '|' + String(e.inizio).slice(0, 4),
        d = des.get(k);
      if (d && !visti.has(k)) {
        visti.add(k);
        const b = d.body,
          dif = [];
        if (String(e.inizio).slice(0, 10) !== b.start.date || !e.tuttoGiorno) dif.push('data');
        if (
          evTitoloG(e.titolo, e.sim) !== b.summary ||
          String(e.descrizione || '').trim() !== b.description.trim()
        )
          dif.push('nome o età');
        if ((e.colorId || '') !== b.colorId && !dif.length) dif.push('colore o simbolo');
        if (dif.length) mod.push({ e, d, motivo: dif.join(', ') });
        else inv++;
        return;
      }
      if (String(e.inizio).slice(0, 10) >= oggi)
        togli.push({ e, motivo: d ? 'doppione' : compMotivoTogli(e) });
    });
  des.forEach((d, k) => {
    if (!visti.has(k)) crea.push({ d });
  });
  return { t: new Date().toISOString(), y0, crea, mod, togli, inv, err: null };
}
async function compLeggi(y0) {
  const a = new Date(y0, 0, 1),
    b = new Date(y0 + 2, 0, 1);
  return (await calLista(a, b, true)).filter(evCompleanno);
}
async function compVerifica() {
  const y0 = new Date().getFullYear();
  try {
    const l = await compLeggi(y0);
    unisciEv(l);
    CP = compConfronta(l, y0);
    LS.s('compVerifica', { t: CP.t, n: compDaAgg(CP) });
  } catch (e) {
    CP = { t: new Date().toISOString(), y0, crea: [], mod: [], togli: [], inv: 0, err: e };
    if (e && e.sess) throw e;
  }
  compAggImpCom();
  try {
    aggNotifiche();
  } catch (e) {}
  return CP;
}
function compDaAgg(c) {
  return c ? c.crea.length + c.mod.length + c.togli.length : 0;
}
/* Verifica a ogni accesso con Google; a gennaio, se c'è da aggiornare, l'anteprima si apre da sola (al più una volta al giorno). */
async function compVerificaAccesso() {
  if (!compOpz().pub || G.stato !== 'google') return;
  let c;
  try {
    c = await compVerifica();
  } catch (e) {
    return;
  }
  if (c.err || !compDaAgg(c)) return;
  const oggi = ymd(new Date());
  if (new Date().getMonth() === 0 && LS.g('compAutoGiorno', '') !== oggi) {
    LS.s('compAutoGiorno', oggi);
    compAnteprima(c);
  }
}
/* Voce «Da fare» (modulo 32). */
function compDaFare() {
  if (!compOpz().pub || !CP || CP.err) return null;
  const n = compDaAgg(CP);
  if (!n) return null;
  return {
    id: 'compleanni',
    liv: 'info',
    t: n === 1 ? 'Compleanni: 1 evento da aggiornare' : `Compleanni: ${n} eventi da aggiornare`,
    d: `Calendario della comunità, ${CP.y0} e ${CP.y0 + 1}: si scrive solo dopo il riepilogo.`,
    b: 'Verifica',
    fn: () => compApriVerifica()
  };
}
function compStatoTesto() {
  const o = compOpz();
  if (!o.pub) return 'Pubblicazione spenta.';
  if (G.stato !== 'google') return "La verifica richiede l'accesso Google.";
  const v = LS.g('compVerifica', null);
  if (!CP && !v) return 'Non ancora verificato.';
  const t = CP ? CP.t : v.t,
    d = new Date(t),
    q =
      d.toDateString() === new Date().toDateString()
        ? `oggi alle ${z2(d.getHours())}:${z2(d.getMinutes())}`
        : `il ${dataIt(ymd(d))}`;
  if (CP && CP.err) return `Verifica non riuscita ${q}.`;
  const n = CP ? compDaAgg(CP) : v.n,
    y = CP ? CP.y0 : new Date().getFullYear();
  return n
    ? `${n === 1 ? '1 evento' : n + ' eventi'} da aggiornare · verificato ${q}`
    : `${y} e ${y + 1} allineati · verificato ${q}`;
}
async function compApriVerifica() {
  if (G.stato !== 'google') {
    toast("Per verificare il calendario della comunità serve l'accesso Google.");
    return;
  }
  const b = $('#i-cver');
  if (b) b.disabled = true;
  let c;
  try {
    c = await compVerifica();
  } catch (e) {
    errore(e);
    return;
  } finally {
    if (b) b.disabled = false;
  }
  if (c.err) {
    errore(c.err);
    return;
  }
  compAnteprima(c);
}
/* Anteprima: Da creare, Da modificare, Da togliere, Invariati. */
function compAnteprima(c) {
  const y = c.y0,
    n = compDaAgg(c);
  const cy = c.crea.filter(x => x.d.v.k.slice(0, 4) === String(y)).length,
    cy1 = c.crea.length - cy;
  const el = (l, f) =>
    l.length
      ? `<span style="display:block;font-size:.84rem;max-height:7.5rem;overflow:auto;margin:.2rem 0 .4rem 1rem" class="mut">${l
          .slice(0, 30)
          .map(x => `<span style="display:block">${f(x)}</span>`)
          .join(
            ''
          )}${l.length > 30 ? `<span style="display:block">… e altri ${l.length - 30}</span>` : ''}</span>`
      : '';
  const riga = (t, k, extra) =>
    `<div class="cmp-r"><span>${t}</span><b>${k}</b>${extra ? `<small class="mut">${extra}</small>` : ''}</div>`;
  modale(
    `<h2>Compleanni nel calendario della comunità · ${y} e ${y + 1}</h2>
    <div class="cmp-tab">${riga('Da creare', c.crea.length, c.crea.length ? `${y}: ${cy} · ${y + 1}: ${cy1}` : '')}${el(
      c.crea
        .slice()
        .sort((a, b) => a.d.v.k.localeCompare(b.d.v.k) || a.d.nome.localeCompare(b.d.nome, 'it')),
      x => `${esc(dataIt(x.d.v.k))} · ${esc(x.d.nome)}`
    )}
    ${riga('Da modificare', c.mod.length)}${el(c.mod, x => `${esc(x.d.nome)}: ${esc(x.motivo)}`)}
    ${riga('Da togliere', c.togli.length)}${el(c.togli, x => `${esc(dataIt(x.e.inizio))} · ${esc(x.e.titolo.replace(/^Compleanno /, ''))}: ${esc(x.motivo)}`)}
    ${riga('Invariati', c.inv)}</div>
    <p class="mut" style="font-size:.8rem;line-height:1.45;margin:.6rem 0 0">${n ? "Si scrive nel calendario predefinito dell'account Google, visibile a chi lo condivide. Restano invariati i compleanni già trascorsi di chi non è più previsto." : "Il calendario è già allineato con l'Elenco."}</p>
    <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">${n ? 'Annulla' : 'Chiudi'}</button>${n ? '<button class="btn pri" id="cmp-ok" type="button">Aggiorna il calendario</button>' : ''}</div>`,
    h => {
      const ok = $('#cmp-ok', h);
      if (ok)
        ok.addEventListener('click', async () => {
          ok.disabled = true;
          const r = await compApplica(c, (i, t) => {
            ok.textContent = `Aggiornamento ${i} di ${t}…`;
          });
          chiudiHost();
          if (r.sess) {
            errore(r.sess);
            return;
          }
          toast(
            r.ko
              ? `Calendario aggiornato: ${r.n} operazioni riuscite, ${r.ko} non riuscite.`
              : `Calendario aggiornato: ${r.n === 1 ? '1 evento' : r.n + ' eventi'}.`
          );
        });
    }
  );
}
async function compRichiesta(fn) {
  for (let t = 0; t < 4; t++) {
    try {
      return await fn();
    } catch (e) {
      if (e && e.sess) throw e;
      if (e && (e.status === 429 || e.status >= 500) && t < 3) {
        await attendi(1000 * (t + 1));
        continue;
      }
      throw e;
    }
  }
}
var COMP_JSON = { 'Content-Type': 'application/json' };
async function compCrea(d) {
  try {
    return daG(
      await compRichiesta(() =>
        api(CAL, {
          method: 'POST',
          headers: COMP_JSON,
          body: JSON.stringify(Object.assign({ id: d.id }, d.body))
        })
      )
    );
  } catch (e) {
    if (!e || e.status !== 409)
      throw e; /* identificativo già usato (evento cancellato o creato altrove): si ripristina e si aggiorna */
    return daG(
      await compRichiesta(() =>
        api(`${CAL}/${enc(d.id)}`, {
          method: 'PATCH',
          headers: COMP_JSON,
          body: JSON.stringify(Object.assign({ status: 'confirmed' }, d.body))
        })
      )
    );
  }
}
async function compElimina(id) {
  try {
    await compRichiesta(() => api(`${CAL}/${enc(id)}`, { method: 'DELETE' }));
  } catch (e) {
    if (!e || (e.status !== 404 && e.status !== 410)) throw e;
  }
}
/* Scrive le differenze, al più 4 richieste insieme. */
async function compApplica(c, prog) {
  const op = [
    ...c.crea.map(
      x => () =>
        compCrea(x.d).then(r => {
          unisciEv([r]);
        })
    ),
    ...c.mod.map(
      x => () =>
        compRichiesta(() =>
          api(`${CAL}/${enc(x.e.id)}`, {
            method: 'PATCH',
            headers: COMP_JSON,
            body: JSON.stringify(x.d.body)
          })
        ).then(j => {
          unisciEv([daG(j)]);
        })
    ),
    ...c.togli.map(
      x => () =>
        compElimina(x.e.id).then(() => {
          S.eventi = S.eventi.filter(e => e.id !== x.e.id);
        })
    )
  ];
  let i = 0,
    n = 0,
    ko = 0,
    sess = null;
  const tot = op.length;
  const lavora = async () => {
    while (i < op.length && !sess) {
      const f = op[i++];
      if (prog) prog(Math.min(i, tot), tot);
      try {
        await f();
        n++;
      } catch (e) {
        if (e && e.sess) sess = e;
        else ko++;
      }
    }
  };
  await Promise.all([lavora(), lavora(), lavora(), lavora()]);
  registra(
    'calendario',
    `Compleanni nel calendario della comunità: ${c.crea.length} creati, ${c.mod.length} modificati, ${c.togli.length} tolti` +
      (ko ? ` (${ko} operazioni non riuscite)` : '')
  );
  try {
    await compVerifica();
  } catch (e) {}
  try {
    rendiCal();
  } catch (e) {}
  return { n, ko, sess };
}
/* Toglie tutti i compleanni di Tesseract dal calendario (dall'inizio dell'anno) e spegne la pubblicazione. */
async function compTogliTutti() {
  if (G.stato !== 'google') {
    toast("Per modificare il calendario della comunità serve l'accesso Google.");
    return;
  }
  /* v0.67.8: tutti gli anni dalla prima pubblicazione possibile (2026), non solo dall'anno in corso. */
  const y0 = new Date().getFullYear(),
    da = Math.min(COMP_ANNO0, y0);
  let l;
  try {
    l = (await calLista(new Date(da, 0, 1), new Date(y0 + 6, 0, 1), true)).filter(evCompleanno);
  } catch (e) {
    errore(e);
    return;
  }
  if (!l.length) {
    toast('Nel calendario non ci sono compleanni di Tesseract. ' + COMP_RIATTIVA);
    if (compOpz().pub) compImposta('pub', false);
    return;
  }
  const ok = await conferma(
    'Togliere tutti i compleanni?',
    `Si cancellano dal calendario della comunità ${l.length === 1 ? '1 evento' : l.length + ' eventi'} di compleanno creati da Tesseract, di tutti gli anni dal ${da} in poi, e la pubblicazione si spegne. Gli altri eventi non si toccano.<span style="display:block;margin-top:.6rem"><b>Dopo:</b> ${COMP_RIATTIVA}</span>`,
    'Togli i compleanni'
  );
  if (!ok) return;
  const c = { y0, crea: [], mod: [], togli: l.map(e => ({ e, motivo: 'tolti tutti' })), inv: 0 };
  compImposta('pub', false);
  const r = await compApplica(c);
  if (r.sess) {
    errore(r.sess);
    return;
  }
  toast(
    (r.ko
      ? `Tolti ${r.n} eventi; ${r.ko} non tolti.`
      : `Tolti ${r.n === 1 ? '1 evento' : r.n + ' eventi'} di compleanno.`) +
      ' ' +
      COMP_RIATTIVA
  );
}
/* Opzioni della comunità (file dati). */
function compImposta(k, v) {
  S.impost.comp = Object.assign(normComp(S.impost.comp), { [k]: !!v });
  salvaImp();
  CP = null;
  compAggImpCom();
  try {
    rendiCal();
  } catch (e) {}
  try {
    aggNotifiche();
  } catch (e) {}
  if (compOpz().pub && G.stato === 'google') compVerifica().catch(() => {});
}
function compAggImpCom() {
  const w = $('#i-comp');
  if (!w) return;
  const o = compOpz(),
    gg = G.stato === 'google';
  w.innerHTML = `<div class="lbl" style="margin:.4rem 0 .3rem">Compleanni nel calendario della comunità</div>
    <label class="tg"><input type="checkbox" id="i-cpub"${o.pub ? ' checked' : ''}><span>Pubblica i compleanni<small>Eventi per l'intera giornata, uno per fratello e per anno, per l'anno in corso e il successivo; a gennaio si aggiunge l'anno nuovo. Si scrive solo dopo un riepilogo. Titolo «Compleanno Paola R.», descrizione «Paola Rossi (45 anni)».</small></span></label>
    <label class="tg"><input type="checkbox" id="i-ceta"${o.eta ? ' checked' : ''}><span>Mostra l'età<small>Nella descrizione. Dall'età si ricava l'anno di nascita, leggibile da chi vede il calendario.</small></span></label>
    <label class="tg"><input type="checkbox" id="i-cfig"${o.figli ? ' checked' : ''}><span>Includi i figli<small>Nome, iniziale del cognome ed età dei figli, anche minorenni, diventano leggibili da chiunque veda il calendario della comunità: attivare solo se le famiglie ne sono informate.</small></span></label>
    <div class="mut" id="i-cstato" style="font-size:.8rem;margin:.3rem 0 .5rem">${esc(compStatoTesto())}</div>
    <div class="row"><button class="btn" id="i-cver" type="button"${o.pub && gg ? '' : ' disabled'} title="Confronta il calendario con l'Elenco e mostra un riepilogo prima di scrivere">Verifica e aggiorna…</button><button class="btn" id="i-ctogli" type="button"${gg ? '' : ' disabled'} title="Cancella dal calendario tutti i compleanni creati da Tesseract e spegne la pubblicazione">Togli tutti i compleanni…</button><button class="btn" id="i-ccsv" type="button" title="Legge le date di nascita dal file CSV esportato da Google Contatti; il file resta su questo dispositivo">Recupera le date da Google Contatti (CSV)…</button></div>`;
}
async function compCambiaPub(on) {
  if (!on) {
    compImposta('pub', false);
    toast(
      'Pubblicazione dei compleanni spenta: gli eventi già nel calendario restano. Per toglierli: «Togli tutti i compleanni…».'
    );
    return;
  }
  const ok = await conferma(
    'Pubblicare i compleanni?',
    'Tesseract scriverà nel calendario della comunità i compleanni dell\'anno in corso e del successivo, dopo un riepilogo.<span style="display:block;margin-top:.6rem"><b>Prima:</b> sull\'account Google della comunità, in Google Calendar, togliere la spunta da «Compleanni» tra «I miei calendari», così i compleanni di Google Contatti non compaiono due volte. Google Contatti resta come riserva.</span>',
    'Attiva'
  );
  if (!ok) {
    compAggImpCom();
    return;
  }
  compImposta('pub', true);
  if (G.stato === 'google') compApriVerifica();
  else toast('Pubblicazione attiva: il calendario si aggiornerà al prossimo accesso Google.');
}
{
  const w = $('#i-comp');
  if (w) {
    compAggImpCom();
    w.addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'i-cpub') compCambiaPub(t.checked);
      else if (t.id === 'i-ceta') compImposta('eta', t.checked);
      else if (t.id === 'i-cfig') compImposta('figli', t.checked);
    });
    w.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.id === 'i-cver') compApriVerifica();
      else if (b.id === 'i-ctogli') compTogliTutti();
      else if (b.id === 'i-ccsv') compCsvApri();
    });
  }
}

/* ---- Recupero una tantum delle date di nascita dal CSV di Google Contatti: il file resta sul dispositivo ---- */
function compCsvData(s) {
  s = String(s || '').trim();
  if (!s) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return { g: +m[3], m: +m[2], a: +m[1] };
  m = /^--(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return { g: +m[2], m: +m[1], a: null };
  const r = nascParse(s);
  return r && r.g && r.m ? { g: r.g, m: r.m, a: r.a || null } : null;
}
/* Righe del CSV con nome, cognome e compleanno (intestazioni del CSV di Google: «First Name»/«Last Name» o «Given Name»/«Family Name», «Birthday»). */
function compCsvRighe(testo) {
  const rows = csvParse(testo);
  if (rows.length < 2) return [];
  const h = rows[0].map(x => norm(x));
  const ix = (...n) => {
    for (const k of n) {
      const i = h.indexOf(k);
      if (i >= 0) return i;
    }
    return -1;
  };
  const iN = ix('first name', 'given name', 'nome'),
    iC = ix('last name', 'family name', 'cognome'),
    iF = ix('name', 'nome completo'),
    iB = ix('birthday', 'compleanno', 'data di nascita');
  if (iB < 0) return [];
  return rows
    .slice(1)
    .map(r => {
      let n = iN >= 0 ? r[iN] : '',
        c = iC >= 0 ? r[iC] : '';
      if (!n && !c && iF >= 0) {
        const p = String(r[iF] || '')
          .trim()
          .split(/\s+/);
        c = p.length > 1 ? p.pop() : '';
        n = p.join(' ');
      }
      return {
        nome: String(n || '').trim(),
        cog: String(c || '').trim(),
        d: compCsvData(r[iB]),
        raw: String(r[iB] || '').trim()
      };
    })
    .filter(x => x.d && (x.nome || x.cog));
}
/* Abbinamento per somiglianza: cognome uguale e nome simile; un solo fratello candidato. */
function compCsvAbbina(righe) {
  const out = [];
  righe.forEach(r => {
    const cand = S.persone.filter(
      p =>
        unCogEq(p.cognome, r.cog) &&
        ['uguale', 'parziale', 'simile'].includes(unNomeSim(p.nome, r.nome))
    );
    if (cand.length !== 1) {
      out.push({ r, p: null, stato: cand.length ? 'ambiguo' : 'nessuno' });
      return;
    }
    const p = cand[0],
      att = p.nasc ? nascParse(p.nasc) : null,
      nuova = dtFmt(r.d);
    if (!p.nasc) out.push({ r, p, stato: 'manca', nuova });
    else if (att && att.g === r.d.g && att.m === r.d.m && (!r.d.a || att.a === r.d.a))
      out.push({ r, p, stato: 'uguale', nuova });
    else if (att && att.g === r.d.g && att.m === r.d.m && !att.a && r.d.a)
      out.push({ r, p, stato: 'anno', nuova });
    else out.push({ r, p, stato: 'diversa', nuova });
  });
  /* Uno stesso fratello abbinato a più righe: si propone solo la prima. */
  const vis = new Set();
  out.forEach(x => {
    if (x.p) {
      if (vis.has(x.p.id)) x.stato = 'doppia';
      vis.add(x.p.id);
    }
  });
  return out;
}
function compCsvApri() {
  modale(
    `<h2>Date di nascita da Google Contatti</h2>
  <p style="margin:.4rem 0 .6rem;line-height:1.5">Recupero una tantum. In Google Contatti (contacts.google.com) scegliere «Esporta», poi «CSV Google», e aprire qui il file scaricato. Il file si legge su questo dispositivo e non si invia a nessuno.</p>
  <p class="mut" style="font-size:.84rem;line-height:1.45;margin:0 0 .8rem">Si abbinano i contatti ai fratelli per cognome e nome simile. Si riempiono solo le date mancanti; quelle diverse si mostrano per la scelta. I figli non sono compresi.</p>
  <input type="file" id="cc-f" accept=".csv,text/csv"><div id="cc-ris" style="margin-top:.8rem"></div>
  <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="cc-ok" type="button" disabled>Applica le date scelte</button></div>`,
    h => {
      let L = [];
      const ris = $('#cc-ris', h),
        ok = $('#cc-ok', h);
      const conta = () => {
        const n = $$('#cc-ris input[data-i]:checked', h).length;
        ok.disabled = !n;
        ok.textContent = n
          ? `Applica ${n === 1 ? '1 data' : n + ' date'}`
          : 'Applica le date scelte';
      };
      $('#cc-f', h).addEventListener('change', async ev => {
        const f = ev.target.files[0];
        if (!f) return;
        let t = '';
        try {
          t = await f.text();
        } catch (e) {
          toast('File non leggibile.');
          return;
        }
        const righe = compCsvRighe(t);
        if (!righe.length) {
          ris.innerHTML =
            '<div class="note">Nel file non ci sono contatti con il compleanno, oppure il formato non è quello di Google Contatti («CSV Google»).</div>';
          L = [];
          conta();
          return;
        }
        L = compCsvAbbina(righe);
        compCsvMostra(ris, L, righe.length);
        conta();
      });
      ris.addEventListener('change', conta);
      ok.addEventListener('click', () => {
        const sel = $$('#cc-ris input[data-i]:checked', h).map(x => L[+x.dataset.i]);
        if (!sel.length) return;
        sel.forEach(x => {
          x.p.nasc = x.nuova;
        });
        modificato(`Date di nascita recuperate da Google Contatti: ${sel.length}`);
        chiudiHost();
        try {
          rendiFratelli();
          rendiDettaglio();
          rendiCal();
        } catch (e) {}
        toast(
          sel.length === 1
            ? '1 data di nascita aggiunta.'
            : `${sel.length} date di nascita aggiunte.`
        );
      });
    }
  );
}
function compCsvMostra(w, L, nr) {
  const da = L.map((x, i) => Object.assign({ i }, x)).filter(
    x => x.stato === 'manca' || x.stato === 'anno' || x.stato === 'diversa'
  );
  const n = s => L.filter(x => x.stato === s).length,
    fr = x => `<b>${esc(x.p.nome)}</b> ${esc(x.p.cognome)}`;
  const riga = x =>
    `<label class="cc-r"><input type="checkbox" data-i="${x.i}"${x.stato !== 'diversa' ? ' checked' : ''}><span>${fr(x)} · ${esc(x.nuova)}<small class="mut">${x.stato === 'manca' ? 'data mancante' : x.stato === 'anno' ? "si aggiunge l'anno a " + esc(x.p.nasc) : 'diversa: in Tesseract ' + esc(x.p.nasc) + '; scegliere per sostituirla'}</small></span></label>`;
  w.innerHTML = `<div class="mut" style="font-size:.84rem;margin-bottom:.4rem">${nr} contatti con il compleanno: ${da.length} da applicare, ${n('uguale')} già uguali, ${n('nessuno') + n('ambiguo') + n('doppia')} non abbinati${n('ambiguo') ? ` (${n('ambiguo')} con più fratelli possibili)` : ''}.</div>
    <div class="cc-l">${da.map(riga).join('') || '<div class="mut">Nessuna data da aggiungere.</div>'}</div>`;
}
Object.assign(window.__tesseract, {
  chiudiHost,
  compAggImpCom,
  normComp,
  compIdEv,
  compDesiderati,
  compConfronta,
  compVerifica,
  compVerificaAccesso,
  compApplica,
  compAnteprima,
  compDaFare,
  compImposta,
  compTogliTutti,
  compCsvRighe,
  compCsvAbbina,
  compCsvApri,
  compStatoTesto,
  compPersone,
  compVoce,
  compAnno,
  compGiornoVis,
  compPrefVista,
  compOpz,
  evVisibile,
  evCompleanno,
  compData
});
