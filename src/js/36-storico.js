/* ---- v0.66: storico delle pubblicazioni e marcatura alla pubblicazione ----
   S.storico (file dati, schema 4): una voce per evento pubblicato, id = 'ev:' + id dell'evento.
   {id, ev, tipo:'sabato'|'martedi'|'altro' (v0.90: il tipo è libero, la forma segue unita o gruppi), inizio:'AAAA-MM-GGTHH:MM', titolo, unita:[[id]] | gruppi:[{unita,resp}], t (pubblicazione),
    stato:'pubblicato'|'eliminato', marc:'si'|'no'|'ignota', cic:{n, prima:[id], dopo:[id]} | null, rec:1 se recuperata dal calendario}.
   La marcatura avviene solo alla pubblicazione e va sempre insieme a essa. Gli identificativi dei fratelli uniti si traducono
   alla lettura con unAlias (come per gli eventi), senza riscrivere lo storico.
   Solo dichiarazioni di funzione: il modulo è caricato per ultimo, ma le sue funzioni servono già in caricaDati e init. */
function stUnita(a) {
  return (Array.isArray(a) ? a : [])
    .map(u => (Array.isArray(u) ? u : [u]).map(Number).filter(Number.isFinite))
    .filter(u => u.length);
}
function normStorico(a) {
  const out = [],
    visti = new Set();
  (Array.isArray(a) ? a : []).forEach(x => {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return;
    if (!['sabato', 'martedi', 'altro'].includes(x.tipo)) return;
    if (x.tipo === 'altro' && !Array.isArray(x.unita) && !Array.isArray(x.gruppi)) return;
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(x.inizio || ''))) return;
    const ev =
      x.ev != null && x.ev !== ''
        ? String(x.ev)
        : typeof x.id === 'string' && x.id.startsWith('ev:')
          ? x.id.slice(3)
          : '';
    if (!ev) return;
    const id = typeof x.id === 'string' && x.id ? x.id : 'ev:' + ev;
    if (visti.has(id)) return;
    visti.add(id);
    const v = Object.assign({}, x, {
      id,
      ev,
      inizio: String(x.inizio).slice(0, 16),
      titolo: String(x.titolo || ''),
      stato: x.stato === 'eliminato' ? 'eliminato' : 'pubblicato',
      marc: ['si', 'no', 'ignota'].includes(x.marc) ? x.marc : 'ignota'
    });
    if (Array.isArray(x.unita) || (x.tipo === 'sabato' && !Array.isArray(x.gruppi))) {
      v.unita = stUnita(x.unita);
      delete v.gruppi;
    } else {
      v.gruppi = (Array.isArray(x.gruppi) ? x.gruppi : [])
        .filter(g => g && typeof g === 'object')
        .map(g => ({
          unita: stUnita(g.unita),
          resp: g.resp == null || !Number.isFinite(+g.resp) ? null : +g.resp
        }));
      delete v.unita;
    }
    const c = x.cic;
    v.cic =
      v.marc === 'si' && c && Array.isArray(c.prima) && Array.isArray(c.dopo)
        ? {
            n: +c.n || 0,
            prima: c.prima.map(Number).filter(Number.isFinite),
            dopo: c.dopo.map(Number).filter(Number.isFinite)
          }
        : null;
    if (v.marc === 'si' && !v.cic) v.marc = 'ignota';
    out.push(v);
  });
  return out;
}
function stIds(v) {
  return v.unita ? v.unita.flat() : (v.gruppi || []).flatMap(g => g.unita).flat();
}
function stTrova(evId) {
  return evId == null ? null : S.storico.find(v => v.ev === String(evId)) || null;
}
/* Voce dello storico da un evento (o dalla struttura che si sta pubblicando). */
function stDaEvento(e) {
  const v = {
    id: 'ev:' + e.id,
    ev: String(e.id),
    tipo: e.tipo,
    inizio: String(e.inizio).slice(0, 16),
    titolo: e.titolo || ''
  };
  const un = e.orig ? e.orig.unita : e.unita;
  if (un || (e.tipo === 'sabato' && !(e.orig ? e.orig.gruppi : e.gruppi)))
    v.unita = JSON.parse(JSON.stringify((e.orig && e.orig.unita) || e.unita || []));
  else v.gruppi = JSON.parse(JSON.stringify((e.orig && e.orig.gruppi) || e.gruppi || []));
  return v;
}
/* Pubblicazioni valide con gli identificativi tradotti: le voci pubblicate dello storico, più gli eventi Tesseract del calendario
   non ancora nello storico (per prudenza: il recupero li aggiunge alla prima lettura). Risultato in cache finché nulla cambia. */
var PUBC = null;
function pubblicazioni() {
  const k =
    S.storico.length +
    '|' +
    S.eventi.length +
    '|' +
    (S.unite || []).length +
    '|' +
    S.byId.size +
    '|' +
    (G.stGen || 0);
  if (PUBC && PUBC.s === S.storico && PUBC.e === S.eventi && PUBC.k === k) return PUBC.l;
  const m = unAlias(),
    visti = new Set(),
    l = [];
  S.storico.forEach(v => {
    visti.add(v.ev);
    if (v.stato !== 'pubblicato') return;
    const e = { id: v.ev, tipo: v.tipo, inizio: v.inizio, fine: v.inizio, titolo: v.titolo, st: v };
    if (v.unita) e.unita = v.unita;
    else e.gruppi = v.gruppi;
    try {
      unRimappaEv(e, m);
    } catch (x) {}
    delete e.orig;
    e.membri = stIds(e);
    l.push(e);
  });
  S.eventi.forEach(e => {
    if (
      ['sabato', 'martedi', 'altro'].includes(e.tipo) &&
      (e.unita || e.gruppi) &&
      !visti.has(String(e.id))
    )
      l.push(e);
  });
  PUBC = { s: S.storico, e: S.eventi, k, l };
  return l;
}
function stCambiato() {
  G.stGen = (G.stGen || 0) + 1;
}
/* ---- Recupero dal calendario: eventi Tesseract con composizione riconosciuta e assenti dallo storico. Non annullabile con Ctrl+Z
   (non è una modifica dell'utente): si aggiorna lo stato di riferimento della cronologia e il file risulta da salvare. ---- */
function stRecupera(eventi, silenzioso) {
  const l = (eventi || S.eventi).filter(
    e =>
      ['sabato', 'martedi', 'altro'].includes(e.tipo) &&
      (e.unita || e.gruppi) &&
      stIds(e.orig || e).length &&
      !stTrova(e.id)
  );
  if (!l.length) return 0;
  l.forEach(e => {
    const v = stDaEvento(e);
    v.t = null;
    v.stato = 'pubblicato';
    v.marc = 'ignota';
    v.cic = null;
    v.rec = 1;
    S.storico.push(v);
  });
  stOrdina();
  stCambiato();
  if (!silenzioso) {
    const t = `Storico delle pubblicazioni: ${l.length} ${l.length === 1 ? 'evento recuperato' : 'eventi recuperati'} dal calendario (marcatura non nota).`;
    registra('sistema', t);
    try {
      if (DH.cur) DH.cur = statoDati();
      aggiornaIndicatore();
    } catch (x) {}
  }
  return l.length;
}
function stOrdina() {
  S.storico.sort((a, b) => a.inizio.localeCompare(b.inizio) || a.id.localeCompare(b.id));
}
/* ---- Marcatura ---- */
function cicloSet() {
  return new Set(S.persone.filter(p => p.ciclo).map(p => p.id));
}
/* Marca un gruppo su uno stato del ciclo (insieme degli id marcati). Il gruppo chiude il ciclo se contiene tutti i fratelli
   ancora da preparare: allora il ciclo riparte, chi lo chiude torna da preparare e chi era già marcato conta per il nuovo ciclo.
   Altrimenti tutti i fratelli del gruppo sono marcati; chi lo era già è restituito in «gia» (preparerebbe due volte). */
function marcaGruppo(set, ids) {
  ids = [...new Set(ids)];
  const E = S.persone.filter(idCiclo).map(p => p.id),
    aperti = E.filter(id => !set.has(id)),
    g = new Set(ids),
    gia = ids.filter(id => set.has(id));
  if (E.length && aperti.every(id => g.has(id))) {
    const fin = ids.filter(id => !set.has(id));
    return { set: new Set(gia), chiude: true, fin, nuovi: gia, gia: [] };
  }
  const n = new Set(set);
  ids.forEach(id => n.add(id));
  return { set: n, chiude: false, fin: [], nuovi: [], gia };
}
function stUltimoN() {
  return S.storico.reduce((m, v) => (v.marc === 'si' && v.cic ? Math.max(m, v.cic.n || 0) : m), 0);
}
/* Marca le voci indicate (sorteggi unici), in ordine di data; restituisce i dettagli per i messaggi. Non chiama modificato. */
function stMarca(voci) {
  voci = voci.filter(v => v.unita).sort((a, b) => a.inizio.localeCompare(b.inizio));
  if (!voci.length) return [];
  let s = cicloSet(),
    n = stUltimoN();
  const out = [],
    m = unAlias(),
    tr = id => (m.has(id) ? m.get(id) : id);
  voci.forEach(v => {
    const ids = [...new Set(stIds(v).map(tr))].filter(id => S.byId.has(id)),
      r = marcaGruppo(s, ids);
    v.marc = 'si';
    v.cic = { n: ++n, prima: [...s].sort((a, b) => a - b), dopo: [...r.set].sort((a, b) => a - b) };
    s = r.set;
    out.push({ v, r });
  });
  S.persone.forEach(p => {
    p.ciclo = s.has(p.id) ? 1 : 0;
  });
  stCambiato();
  return out;
}
/* Anteprima della marcatura (stessi calcoli, senza scrivere): per l'avviso prima della pubblicazione. */
function stAnteprima(gruppi) {
  let s = cicloSet();
  return gruppi.map(ids => {
    const r = marcaGruppo(
      s,
      ids.filter(id => S.byId.has(id))
    );
    s = r.set;
    return r;
  });
}
/* Annullamento pulito di un insieme di marcature: solo se sono le ultime registrate e il ciclo non è cambiato da allora. */
function stAnnullabile(voci) {
  const mv = voci.filter(v => v.marc === 'si' && v.cic);
  if (!mv.length) return { ok: false, motivo: 'nessuna' };
  const tutte = S.storico.filter(v => v.marc === 'si' && v.cic).sort((a, b) => a.cic.n - b.cic.n),
    k = mv.length,
    ult = tutte.slice(-k),
    ins = new Set(mv);
  if (!ult.every(v => ins.has(v))) return { ok: false, motivo: 'dopo' };
  const fine = ult[ult.length - 1].cic.dopo,
    cur = [...cicloSet()].sort((a, b) => a - b);
  if (JSON.stringify(fine) !== JSON.stringify(cur)) return { ok: false, motivo: 'ciclo' };
  return { ok: true, prima: ult[0].cic.prima };
}
function stAnnullaMarc(voci) {
  const a = stAnnullabile(voci);
  if (!a.ok) return a;
  const pr = new Set(a.prima);
  S.persone.forEach(p => {
    p.ciclo = pr.has(p.id) ? 1 : 0;
  });
  voci.forEach(v => {
    if (v.marc === 'si') {
      v.marc = 'no';
      v.cic = null;
    }
  });
  stCambiato();
  return a;
}
function stMotivo(m) {
  return m === 'dopo'
    ? 'dopo questo evento sono stati marcati altri gruppi'
    : m === 'ciclo'
      ? 'il ciclo è stato modificato dopo la marcatura'
      : 'la marcatura non è nota';
}
/* ---- Conferme sopra la finestra aperta (non la sostituiscono): Esc e il fondo annullano ---- */
function confermaSopra(tit, html, bott) {
  return new Promise(ris => {
    const w = document.createElement('div');
    w.id = 'cnf';
    w.innerHTML = `<div class="scrim mod cnf"><div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="cnf-t"><h2 id="cnf-t">${tit}</h2><div class="cnf-b">${html}</div><div class="row" style="justify-content:flex-end;margin-top:1rem">${bott.map(([v, t, c]) => `<button class="btn ${c || ''}" data-r="${v}" type="button">${t}</button>`).join('')}</div></div></div>`;
    const fine = v => {
      document.removeEventListener('keydown', kd, true);
      w.remove();
      ris(v);
    };
    const kd = e => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        fine(null);
      }
    };
    w.addEventListener('click', e => {
      const b = e.target.closest('[data-r]');
      if (b) {
        fine(b.dataset.r);
        return;
      }
      if (e.target.classList.contains('scrim')) fine(null);
    });
    document.addEventListener('keydown', kd, true);
    document.body.appendChild(w);
    const p = w.querySelector('.btn.pri') || w.querySelector('[data-r]');
    if (p) p.focus();
  });
}
function nomiIds(ids) {
  return ids.map(P).filter(Boolean).map(nomeC);
}
function elencoNomi(ids, max) {
  const n = nomiIds(ids),
    m = max || 12;
  return esc(n.slice(0, m).join(', ')) + (n.length > m ? ` e altri ${n.length - m}` : '');
}
function dataIt(s) {
  return String(s).slice(0, 10).split('-').reverse().join('/');
}
/* Testo dell'avviso di marcatura per uno o più gruppi (sorteggi unici). g = [{ids, data, n}] in ordine di data. */
function testoMarcatura(g) {
  const an = stAnteprima(g.map(x => x.ids)),
    tot = new Set(g.flatMap(x => x.ids)).size,
    uno = g.length === 1;
  let h = '';
  h += uno
    ? `<p>Tutti i fratelli del gruppo (<b>${g[0].ids.length}</b>) verranno marcati come «Preparato nel ciclo» e non rientreranno nei prossimi sorteggi unici finché il ciclo non sarà concluso.</p>`
    : `<p>I fratelli di <b>${g.length}</b> sorteggi unici (<b>${tot}</b> fratelli) verranno marcati come «Preparato nel ciclo», in ordine di data, e non rientreranno nei prossimi sorteggi unici finché il ciclo non sarà concluso.</p>`;
  h += `<p class="mut cnf-l">${uno ? elencoNomi(g[0].ids, 20) : g.map(x => `${x.n != null ? 'Sorteggio ' + x.n + ' · ' : ''}${dataIt(x.data)}: ${elencoNomi(x.ids, 8)}`).join('<br>')}</p>`;
  const etg = i => `Sorteggio ${g[i].n != null ? g[i].n : i + 1} (${dataIt(g[i].data)})`;
  let dove = new Map();
  an.forEach((r, i) => {
    const pre = uno ? '' : etg(i) + ': ';
    if (r.chiude)
      h += `<p class="cnf-a">${pre}con questo gruppo il ciclo si conclude e ne inizia uno nuovo.${r.nuovi.length ? ` Contano già per il nuovo ciclo: ${elencoNomi(r.nuovi)}.` : ''}</p>`;
    if (r.gia.length) {
      const prec = r.gia.filter(id => dove.has(id)),
        ciclo = r.gia.filter(id => !dove.has(id));
      h += `<p class="cnf-w">${pre}${r.gia.length === 1 ? 'risulta già marcato' : 'risultano già marcati'}${ciclo.length ? ` nel ciclo in corso: <b>${elencoNomi(ciclo)}</b>` : ''}${prec.length ? `${ciclo.length ? '; ' : ' '}${[...new Set(prec.map(id => dove.get(id)))].map(k => `nel ${etg(k)}: <b>${elencoNomi(prec.filter(id => dove.get(id) === k))}</b>`).join('; ')}` : ''}. ${r.gia.length === 1 ? 'Preparerebbe' : 'Prepareranno'} due volte nello stesso ciclo: se non è voluto, annulla e modifica il gruppo.</p>`;
    }
    if (r.chiude) {
      dove = new Map();
      r.nuovi.forEach(id => dove.set(id, i));
    } else
      g[i].ids.forEach(id => {
        if (!dove.has(id) || r.gia.includes(id)) dove.set(id, i);
      });
  });
  return h;
}
/* Sequenza di conferma: (1) marcatura, se attiva; (2) pubblicazione. Restituisce true solo se entrambe sono confermate. */
async function confermePubblicazione(o) {
  /* o: {marca, gruppi:[{ids,data,n}], n:eventi, agg:aggiorna, titolo, data} */
  /* v0.98: con i turni automatici le marcature si aggiornano in silenzio, senza conferma. */
  if (o.marca && o.gruppi.length && turnoEu() !== 'auto') {
    const r = await confermaSopra('Marcatura dei fratelli', testoMarcatura(o.gruppi), [
      ['no', 'Annulla'],
      ['si', 'Procedi', 'pri']
    ]);
    if (r !== 'si') return false;
  }
  const gg = G.stato === 'google',
    dove = gg ? 'sul calendario di Google' : 'nel calendario';
  const cosa =
    o.cosa ||
    (o.n > 1
      ? `i <b>${o.n}</b> eventi della serie`
      : `«${esc(o.titolo || '')}» del ${dataIt(o.data)}`);
  const nota =
    o.sab && !o.marca
      ? '<p class="cnf-w">I fratelli non verranno marcati.</p>'
      : o.sab && o.marca && !o.gruppi.length && turnoEu() !== 'auto'
        ? '<p class="mut">I fratelli risultano già marcati per questo evento.</p>'
        : '';
  const r = await confermaSopra(
    o.agg ? "Aggiornare l'evento pubblicato?" : 'Pubblicare nel calendario?',
    `<p>${o.agg ? 'Aggiornare' : 'Pubblicare'} ${cosa} ${dove}?${gg ? " L'evento sarà visibile a chi ha accesso al calendario." : ''}</p>${gg ? '' : '<p class="mut">Senza accesso Google l\'evento resta in memoria e non è inviato a Google Calendar.</p>'}${nota}`,
    [
      ['no', 'Annulla'],
      ['si', o.agg ? 'Aggiorna' : 'Pubblica', 'pri']
    ]
  );
  return r === 'si';
}
/* Registra nello storico gli eventi appena pubblicati (r = evento salvato, st = struttura) e, se richiesto, li marca.
   Una sola modifica annullabile e una voce nel registro. Restituisce i dettagli della marcatura. */
function stPubblicati(lista, marca) {
  const voci = [],
    nuoveM = [],
    avvisi = [];
  lista.forEach(({ r, o }) => {
    let v = stTrova(r.id);
    const prec = v ? JSON.stringify(stIds(v)) : null,
      nv = stDaEvento(Object.assign({}, o, { id: r.id }));
    if (!v) {
      v = Object.assign(nv, {
        t: new Date().toISOString(),
        stato: 'pubblicato',
        marc: 'no',
        cic: null
      });
      S.storico.push(v);
    } else {
      const marc = v.marc,
        cic = v.cic;
      Object.assign(v, nv, { t: v.t || new Date().toISOString(), stato: 'pubblicato', marc, cic });
      delete v.rec;
    }
    voci.push(v);
    if (!v.unita || !marca) return;
    if (v.marc === 'si') {
      if (prec === JSON.stringify(stIds(v))) return;
      const a = stAnnullabile([v]);
      if (a.ok) {
        stAnnullaMarc([v]);
        nuoveM.push(v);
      } else
        avvisi.push(
          `La marcatura dell'evento del ${dataIt(v.inizio)} non è stata aggiornata (${stMotivo(a.motivo)}): verificare «Preparato nel ciclo» nell'elenco.`
        );
      return;
    }
    nuoveM.push(v);
  });
  stOrdina();
  const det = stMarca(nuoveM);
  stCambiato();
  return { voci, det, avvisi };
}
/* Gruppi da marcare per l'avviso (ids tradotti e attuali), saltando le voci già marcate con la stessa composizione. */
function stDaMarcare(lista) {
  const m = unAlias(),
    tr = id => (m.has(id) ? m.get(id) : id);
  return lista
    .filter(x => x.o.unita)
    .filter(x => {
      const v = x.e ? stTrova(x.e.id) : null;
      return !(
        v &&
        v.marc === 'si' &&
        JSON.stringify(stIds(v)) === JSON.stringify(x.o.unita.flat())
      );
    })
    .map(x => ({
      ids: [...new Set(x.o.unita.flat().map(tr))].filter(id => S.byId.has(id)),
      data: x.o.inizio.slice(0, 10),
      n: x.n
    }));
}
/* ---- Eliminazione di eventi: lo storico segna «eliminato»; per gli eventi marcati si chiede se togliere anche la marcatura.
   Restituisce null se l'utente annulla, altrimenti {togli:bool}. ---- */
async function stChiediElimina(ids) {
  const voci = ids.map(stTrova).filter(v => v && v.stato === 'pubblicato' && v.marc === 'si');
  if (!voci.length) return { togli: false, voci: [] };
  const n = new Set(voci.flatMap(stIds)).size,
    a = stAnnullabile(voci),
    uno = voci.length === 1;
  const h =
    `<p>${uno ? 'Stai eliminando un evento già pubblicato e marcato.' : `Tra gli eventi da eliminare, ${voci.length} sono stati marcati.`} Vuoi eliminare anche la marcatura dei <b>${n}</b> fratelli ${uno ? 'del gruppo' : 'dei gruppi'}? Torneranno disponibili nei prossimi sorteggi unici del ciclo in corso.</p>` +
    (a.ok
      ? ''
      : `<p class="cnf-w">La marcatura non si può togliere in modo sicuro: ${stMotivo(a.motivo)}. Il ciclo non sarà modificato; si può correggere a mano «Preparato nel ciclo» nell'elenco.</p>`);
  const r = await confermaSopra(
    uno ? 'Eliminare anche la marcatura?' : 'Eliminare anche le marcature?',
    h,
    a.ok
      ? [
          ['annulla', 'Annulla'],
          ['solo', "Elimina solo l'evento"],
          ['si', 'Elimina evento e marcatura', 'pri']
        ]
      : [
          ['annulla', 'Annulla'],
          ['solo', "Elimina l'evento", 'pri']
        ]
  );
  if (!r || r === 'annulla') return null;
  return { togli: r === 'si', voci };
}
function stEliminati(ids, chi) {
  const set = new Set(ids.map(String));
  let tolte = null;
  if (chi && chi.togli && chi.voci.length) {
    const a = stAnnullaMarc(chi.voci);
    tolte = a.ok ? chi.voci.length : null;
  }
  S.storico.forEach(v => {
    if (set.has(v.ev)) v.stato = 'eliminato';
  });
  stCambiato();
  return tolte;
}
/* ---- Finestre: storico generale e per fratello ---- */
var ST_F = { tipo: 'tutti', pid: null };
function stRighe() {
  const m = unAlias(),
    tr = id => (m.has(id) ? m.get(id) : id);
  return S.storico
    .slice()
    .sort((a, b) => b.inizio.localeCompare(a.inizio))
    .filter(
      v =>
        (ST_F.tipo === 'tutti' || v.tipo === ST_F.tipo) &&
        (ST_F.pid == null || stIds(v).map(tr).includes(ST_F.pid))
    );
}
function stMarcTxt(v) {
  return !v.unita ? '—' : v.marc === 'si' ? 'Sì' : v.marc === 'no' ? 'No' : 'Non nota';
}
function apriStorico(pid) {
  ST_F.pid = pid == null ? null : pid;
  ST_F.tipo = 'tutti';
  const corpo = () => {
    const r = stRighe(),
      p = ST_F.pid != null ? P(ST_F.pid) : null;
    return `<div class="row" style="gap:.5rem;flex-wrap:wrap;margin:.2rem 0 .7rem"><span class="seg sm" id="st-tipo" role="group" aria-label="Tipo di sorteggio">${[
      ['tutti', 'Tutti'],
      ['sabato', esc(incNome('sab'))],
      ['martedi', esc(incNome('mar'))],
      ['altro', 'Altri eventi']
    ]
      .map(
        ([v, t]) =>
          `<button type="button" data-v="${v}" class="${ST_F.tipo === v ? 'on' : ''}">${t}</button>`
      )
      .join(
        ''
      )}</span>${p ? `<span class="chip on" id="st-pers">${esc(nomeC(p))} <button type="button" class="ib" id="st-tutti" title="Mostra tutte le pubblicazioni" aria-label="Mostra tutte le pubblicazioni">${ic('x', 's')}</button></span>` : ''}<span class="mut" style="font-size:.8rem">${r.length} ${r.length === 1 ? 'voce' : 'voci'}</span></div>
    <div class="cands st-l" style="max-height:56vh;overflow:auto"><table class="abk" id="st-tab"><thead><tr><th>Data</th><th>Tipo</th><th>Titolo</th><th>Fratelli</th><th>Marcatura</th><th>Stato</th></tr></thead><tbody>${
      r
        .slice(0, 1000)
        .map(
          v =>
            `<tr data-ev="${esc(v.ev)}"><td>${dataIt(v.inizio)}</td><td>${esc(v.tipo === 'altro' ? 'Altro' : incTipoNome(v.tipo))}</td><td>${esc(v.titolo || '')}</td><td>${new Set(stIds(v)).size}</td><td>${stMarcTxt(v)}</td><td${v.stato === 'eliminato' ? ' class="x"' : ''}>${v.stato === 'eliminato' ? 'Eliminato' : v.rec ? 'Recuperato dal calendario' : 'Pubblicato'}</td></tr>`
        )
        .join('') || '<tr><td colspan="6" class="mut">Nessuna pubblicazione.</td></tr>'
    }</tbody></table></div>`;
  };
  modale(
    `<h2>Storico delle pubblicazioni</h2><div class="mut" style="font-size:.84rem;line-height:1.5">Ogni evento pubblicato dal programma, con la sua composizione e la marcatura. Alimenta gli Abbinamenti e il contatore delle preparazioni; gli eventi eliminati restano registrati ma non sono contati.</div><div id="st-c">${corpo()}</div><div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn pri" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      h.querySelector('.modal').classList.add('st-m');
      h.addEventListener('click', e => {
        const b = e.target.closest('#st-tipo button');
        if (b) {
          ST_F.tipo = b.dataset.v;
          $('#st-c', h).innerHTML = corpo();
          return;
        }
        if (e.target.closest('#st-tutti')) {
          ST_F.pid = null;
          $('#st-c', h).innerHTML = corpo();
          return;
        }
        const tr = e.target.closest('#st-tab tr[data-ev]');
        if (tr && S.eventi.some(x => x.id === tr.dataset.ev)) {
          chiudiHost();
          apriEvento(tr.dataset.ev);
        }
      });
    }
  );
}
/* Riga nella scheda del fratello: numero di pubblicazioni e ultima data. */
function stScheda(p) {
  const l = pubblicazioni()
      .filter(e => e.membri.includes(p.id))
      .sort((a, b) => b.inizio.localeCompare(a.inizio)),
    u = l[0];
  return `<div class="mut st-sk" style="font-size:.84rem;margin-top:.3rem">Pubblicazioni: <b style="color:var(--ink)">${l.length}</b>${u ? ` · ultima ${dataIt(u.inizio)} (${esc(incTipoNome(u.tipo))})` : ''} <button class="btn sm gh" data-st-pid="${p.id}" type="button" title="Storico delle pubblicazioni di ${esc(nomeC(p))}">Storico</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-st-pid]');
  if (b) {
    e.preventDefault();
    apriStorico(+b.dataset.stPid);
  }
});
Object.assign(window.__tesseract, {
  seleziona,
  pubblicaLista,
  stEliminati,
  stChiediElimina,
  stOrdina,
  normStorico,
  pubblicazioni,
  stRecupera,
  stMarca,
  stAnteprima,
  marcaGruppo,
  stAnnullabile,
  stAnnullaMarc,
  stTrova,
  stPubblicati,
  apriStorico,
  confermaSopra,
  cicloSet,
  statoDati
});
/* Pubblicazione con conferme, storico e marcatura: items = [{o (evento da scrivere), e (evento esistente o null), n (numero nella serie)}].
   Restituisce null se l'utente annulla; altrimenti {fatti, err, res}. Una sola modifica annullabile per tutta l'operazione. */
async function pubblicaLista(items, marca, opz) {
  usoConta('pubblicazione');
  opz = opz || {};
  const sab = items.some(x => x.o.unita) /* v0.90: gruppo unico, qualunque sia il tipo */,
    mk = !!marca && sab,
    gruppi = mk ? stDaMarcare(items) : [];
  const ok = await confermePubblicazione({
    cosa: opz.cosa,
    marca: mk,
    gruppi,
    n: items.length,
    agg: items.length === 1 && !!items[0].e,
    titolo: items[0].o.titolo,
    data: items[0].o.inizio.slice(0, 10),
    sab
  });
  if (!ok) return null;
  const fatti = [];
  let err = null;
  for (let i = 0; i < items.length; i++) {
    if (opz.prog) opz.prog(i);
    try {
      const r = await salvaEvento(items[i].o, items[i].e || null);
      fatti.push({ r, o: items[i].o, x: items[i] });
    } catch (e) {
      err = e;
      break;
    }
  }
  let res = null;
  const cs = fatti.filter(f => f.o.unita || f.o.gruppi);
  if (cs.length) {
    res = stPubblicati(cs, mk);
    const nm = res.det.length,
      nf = new Set(res.det.flatMap(d => stIds(d.v))).size;
    res.nf = nf;
    modificato(
      `${fatti.length > 1 ? `Pubblicati ${fatti.length} eventi` : `${items[0].e ? 'Aggiornato' : 'Pubblicato'} «${fatti[0].o.titolo}» del ${dataIt(fatti[0].o.inizio)}`}${nm ? `; marcati ${nf} fratelli (${nm === 1 ? '1 gruppo' : nm + ' gruppi'})` : ''}`
    );
    if (nm)
      registra(
        'sorteggio',
        `Marcatura alla pubblicazione: ${nf} fratelli «Preparato nel ciclo»` +
          (res.det.some(d => d.r.chiude) ? '; il ciclo si è concluso ed è ripartito' : '')
      );
    res.avvisi.forEach(t => {
      registra('sistema', t);
      toast(t);
    });
  }
  return { fatti, err, res };
}
function testoEsito(x, n) {
  const nf = x && x.res && x.res.nf;
  return (
    (n > 1 ? `Inseriti ${n} eventi nel calendario` : 'Evento inserito nel calendario') +
    (nf ? ` e ${nf} fratelli marcati.` : '.')
  );
}
