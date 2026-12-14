/* ---- v0.74: aggancio sicuro al file della comunità ----
   Il file dati è unico, nella cartella fissa Tesseract/SAVE, e si chiama come la comunità.
   Prima di ogni scrittura, all'apertura e a ogni controllo periodico si leggono nome, cestino,
   cartella e ultima modifica del file (una sola richiesta). Se il file è nel cestino, eliminato
   o spostato, il programma si sgancia: niente scritture, indicatore e avviso rossi, comando
   «Risolvi…». Solo function e var: il modulo può essere chiamato prima di essere eseguito. */

/* Errore di aggancio: non si ritenta in automatico, serve una scelta dell'utente. */
function errAggancio(motivo) {
  var e = new Error(aggMotivoTesto(motivo));
  e.aggancio = motivo;
  return e;
}
function aggMotivoTesto(m) {
  return m === 'cestino'
    ? 'Il file della comunità è nel cestino di Drive.'
    : m === 'spostato'
      ? 'Il file della comunità non è più nella cartella ' + DEF_CART.dati + '.'
      : 'Il file della comunità non esiste più su Drive.';
}

/* Legge i metadati del file agganciato e li confronta con l'atteso. Restituisce modifiedTime. */
async function verificaAggancio(senzaRinomina) {
  var f;
  try {
    f = await api(`${DRV}/${G.fileId}?fields=modifiedTime,name,trashed,parents`);
  } catch (e) {
    if (e && e.status === 404) throw aggPerso('eliminato');
    throw e;
  }
  f = f || {};
  if (f.trashed) throw aggPerso('cestino');
  if (Array.isArray(f.parents)) {
    var base = await cartella('dati');
    if (!f.parents.includes(base)) {
      cartellaAzzera();
      base = await cartella('dati');
      if (!f.parents.includes(base)) throw aggPerso('spostato');
    }
  }
  if (typeof f.name === 'string' && f.name) G.fileName = f.name;
  if (G.agg && G.agg !== 'ok') {
    dg('file', 'i', 'aggancio ripristinato');
    G.agg = 'ok';
    avviso('aggancio', null);
  }
  G.agg = 'ok';
  if (typeof f.name === 'string' && f.name && f.name !== nomeFile() && !G.bozza && !senzaRinomina) {
    /* La rinomina cambia l'ultima modifica: se il contenuto era quello noto, si adotta la nuova. */
    var noto = G.fileMod === f.modifiedTime;
    try {
      var mt = await rinominaFile(noto);
      if (noto && mt) return mt;
    } catch (e) {
      if (e instanceof ErrSess) throw e;
    }
  }
  return f.modifiedTime;
}

/* Sgancio: si registra, si mostra l'avviso rosso e si fermano i tentativi automatici. */
function aggPerso(motivo) {
  var nuovo = G.agg !== motivo;
  G.agg = motivo;
  cartellaAzzera();
  clearTimeout(G.tRit);
  G.tRit = null;
  if (nuovo) {
    dg('file', 'e', 'aggancio perso: ' + motivo);
    registra('file', 'File della comunità non agganciato: ' + aggMotivoTesto(motivo));
  }
  avviso('aggancio', {
    liv: 'err',
    t: 'File della comunità non agganciato: le modifiche non vengono salvate.',
    d: aggMotivoTesto(motivo),
    b: 'Risolvi…',
    fn: risolviAggancio
  });
  aggiornaIndicatore();
  return errAggancio(motivo);
}

/* Rinomina il file agganciato col nome della comunità (aggancio per identificativo: nulla si sgancia). */
async function rinominaFile(aggiornaMod) {
  if ((G.stato !== 'google' && !G.tok) || G.fitt || !G.fileId) return;
  var n = nomeFile(),
    vecchio = G.fileName;
  if (vecchio === n) return;
  var r = await api(`${DRV}/${G.fileId}?fields=name,modifiedTime`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: n })
  });
  G.fileName = (r && r.name) || n;
  var mt = r && r.modifiedTime;
  if (mt && (aggiornaMod || aggiornaMod === undefined)) G.fileMod = mt;
  registra('file', `File della comunità rinominato: ${vecchio || '—'} → ${G.fileName}`);
  dg('file', 'i', 'file rinominato col nome della comunità');
  aggStatoFile();
  aggiornaIndicatore();
  return mt;
}

/* Scelte per riagganciare: ripristinare il file (dal cestino o nella cartella) oppure ricrearlo. */
async function risolviAggancio() {
  var m = G.agg;
  if (!m || m === 'ok') return;
  var scelte = [['annulla', 'Annulla']];
  if (m !== 'eliminato')
    scelte.push([
      'ripristina',
      m === 'cestino' ? 'Recupera dal cestino' : 'Riporta nella cartella'
    ]);
  scelte.push(['ricrea', 'Ricrea il file', m === 'eliminato' ? 'pri' : '']);
  if (m !== 'eliminato') scelte[1].push('pri');
  var r = await chiediScelta(
    'File della comunità non agganciato',
    aggMotivoTesto(m) +
      ' I dati di questa pagina non sono stati persi. «' +
      (m === 'cestino' ? 'Recupera dal cestino' : 'Riporta nella cartella') +
      '» riaggancia lo stesso file; «Ricrea il file» salva i dati di questa pagina in un file nuovo nella cartella ' +
      DEF_CART.dati +
      '.',
    scelte
  );
  try {
    if (r === 'ripristina') {
      var base = await cartella('dati'),
        f = await api(`${DRV}/${G.fileId}?fields=parents`),
        pa = (f && f.parents) || [],
        q = pa.includes(base)
          ? ''
          : `&addParents=${enc(base)}` + (pa.length ? '&removeParents=' + enc(pa.join(',')) : '');
      await api(`${DRV}/${G.fileId}?fields=id${q}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trashed: false })
      });
      registra('file', 'File della comunità ripristinato: ' + G.fileName);
    } else if (r === 'ricrea') {
      G.fileId = null;
      G.fileMod = null;
      G.fileName = '';
      G.base = null;
      G.snap = '';
      registra('file', 'File della comunità da ricreare con i dati della pagina');
    } else return;
    G.agg = 'ok';
    avviso('aggancio', null);
    G.forza = r === 'ricrea';
    await salva('sov');
  } catch (e) {
    errore(e);
  }
}

/* Stato dell'indicatore in alto: colore (g verde, y giallo, b blu, r rosso), testo e icona. */
function statoInd() {
  var gg = G.stato === 'google' && !G.fitt;
  if (G.bozza) return { c: 'b', t: 'Bozza', i: 'doc' };
  if (gg && G.agg && G.agg !== 'ok') return { c: 'r', t: 'Non agganciato', i: 'info' };
  if (gg && AVV.has('sess')) return { c: 'r', t: 'Sessione scaduta', i: 'info' };
  if (G.incorso) return { c: 'y', t: 'Salvataggio…', i: 'save' };
  if (G.sporco) {
    if (G.errSalva) return { c: 'r', t: 'Non salvato', i: 'info' };
    return G.pausa ? { c: 'y', t: 'Sospeso', i: 'save' } : { c: 'y', t: 'Da salvare', i: 'save' };
  }
  if (gg && G.errSalva) return { c: 'r', t: 'Non salvato', i: 'info' };
  if (gg && !G.fileId) return { c: 'y', t: 'Nessun file', i: 'save' };
  return { c: 'g', t: 'Salvato', i: 'ck' };
}
