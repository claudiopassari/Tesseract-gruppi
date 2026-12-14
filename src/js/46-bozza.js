/* ---- v0.74.1: bozza ----
   Importazione CSV o Excel, «Apri dal dispositivo» e «Apri un backup» non scrivono nel file della
   comunità: aprono una bozza. In bozza il salvataggio automatico è spento, la fascia blu in alto lo
   dice e offre tre comandi: «Torna al file della comunità» (scarta), «Scarica la bozza» e
   «Sostituisci il file della comunità…» (backup di sicurezza e due conferme, la seconda digitando il
   nome della comunità). La bozza resta sul dispositivo (LS 'bozza') e si può riprendere all'accesso.
   Solo function e var: il modulo può essere chiamato prima di essere eseguito. */

var BOZZA_ORIG = {
  csv: 'importazione CSV o Excel',
  dispositivo: 'file aperto dal dispositivo',
  backup: 'backup aperto da Drive',
  ripresa: 'bozza ripresa su questo dispositivo'
};
var bozzaTimer = null;

/* La bozza vale solo con l'accesso a Google; senza Google il comportamento resta quello di sempre. */
function bozzaUsata() {
  return G.stato === 'google' && !G.fitt;
}

/* Copia dei dati nel formato del file, senza toccare la segnalazione di migrazione in sospeso. */
function bozzaDati() {
  var mp = G.migraPend,
    d = datiFile();
  G.migraPend = mp;
  return d;
}

/* Entra in bozza (se non lo è già) e applica le modifiche con fn. */
async function bozzaApri(orig, nome, fn) {
  if (!G.bozza) {
    if (G.sporco && G.fileId && (!G.agg || G.agg === 'ok') && !G.incorso) await salva('sov');
    clearTimeout(G.tAuto);
    clearTimeout(G.tRit);
    G.tAuto = null;
    G.tRit = null;
    G.bozzaPrima = {
      dati: JSON.stringify(bozzaDati()),
      com: S.impost.comunita || '',
      fileId: G.fileId,
      fileName: G.fileName
    };
  }
  G.bozza = { orig: orig, nome: nome || '', dal: Date.now() };
  await fn();
  registra('file', `Bozza aperta (${BOZZA_ORIG[orig] || orig}${nome ? ': ' + nome : ''})`);
  dg('file', 'a', 'bozza aperta · ' + orig);
  bozzaConserva();
  rendiFascia();
  aggiornaIndicatore();
  renderTutto();
}

/* Copia della bozza sul dispositivo, al più una volta al secondo. */
function bozzaConserva() {
  if (!G.bozza) return;
  clearTimeout(bozzaTimer);
  bozzaTimer = setTimeout(function () {
    if (!G.bozza) return;
    try {
      LS.s('bozza', {
        email: G.email || '',
        meta: G.bozza,
        prima: G.bozzaPrima ? { com: G.bozzaPrima.com } : null,
        dati: bozzaDati()
      });
    } catch (e) {
      dg('file', 'e', 'bozza non conservata sul dispositivo');
    }
  }, 1000);
}

function bozzaChiudi() {
  G.bozza = null;
  G.bozzaPrima = null;
  clearTimeout(bozzaTimer);
  LS.s('bozza', null);
  rendiFascia();
}

function bozzaComunita() {
  return (G.bozzaPrima && G.bozzaPrima.com) || S.impost.comunita || 'Comunità';
}

/* Fascia blu fissa sotto l'intestazione, finché la bozza è aperta. */
function rendiFascia() {
  var f = document.getElementById('fascia');
  if (!f) return;
  if (!G.bozza) {
    f.hidden = true;
    f.innerHTML = '';
    return;
  }
  var b = G.bozza,
    da =
      (BOZZA_ORIG[b.orig] || '') +
      (b.nome ? ': ' + b.nome : '') +
      (b.dal ? ' · ' + fmtBk(b.dal) : '');
  f.hidden = false;
  f.innerHTML =
    `<span class="fb-t">${ic('doc', 's')}<b>Bozza: non viene salvata in «${esc(bozzaComunita())}»</b>` +
    `<small>${esc(da)}</small></span>` +
    '<span class="row fb-c">' +
    '<button class="btn sm" type="button" data-fz="torna">Torna al file della comunità</button>' +
    '<button class="btn sm" type="button" data-fz="scarica">Scarica la bozza</button>' +
    '<button class="btn sm pri" type="button" data-fz="sostituisci">Sostituisci il file della comunità…</button>' +
    '</span>';
  if (!f._ok) {
    f._ok = true;
    f.addEventListener('click', function (e) {
      var x = e.target.closest('[data-fz]');
      if (!x) return;
      var a = x.dataset.fz;
      if (a === 'torna') bozzaTorna();
      else if (a === 'scarica') bozzaScarica();
      else bozzaSostituisci();
    });
  }
}

function bozzaAvvisoSalva() {
  toast(
    'Bozza: non viene salvata nel file della comunità. Usa «Sostituisci il file della comunità…» o «Scarica la bozza».'
  );
}

/* Scarta la bozza e torna al file della comunità (riletto da Drive, se esiste). */
async function bozzaTorna(senzaConferma) {
  if (!G.bozza) return;
  if (
    !senzaConferma &&
    !(await conferma(
      'Torna al file della comunità',
      `La bozza sarà scartata e si riapre «${esc(bozzaComunita())}» con il salvataggio automatico.`,
      'Scarta la bozza'
    ))
  )
    return;
  chiudiHost();
  var pr = G.bozzaPrima;
  bozzaChiudi();
  try {
    if (pr && pr.fileId) await caricaDaDrive({ id: pr.fileId, name: pr.fileName });
    else {
      if (pr) caricaDati(JSON.parse(pr.dati));
      G.fileId = null;
      azzeraSessione();
      resetDH();
      segnaSalvato();
      renderTutto();
    }
  } catch (e) {
    errore(e);
  }
  registra('file', 'Bozza scartata: ritorno al file della comunità');
  dg('file', 'i', 'bozza scartata');
  aggiornaIndicatore();
  toast('Salvataggio automatico ripreso su «' + bozzaComunita() + '».');
}

function bozzaScarica() {
  var n = `TesserACT_${comSan()}_bozza_${ymd(new Date())}.json`;
  scarica(n, JSON.stringify(bozzaDati()), 'application/json;charset=utf-8');
  registra('file', 'Bozza scaricata sul dispositivo: ' + n);
  toast('Bozza scaricata: ' + n);
}

/* Sostituzione del file della comunità con la bozza: backup di sicurezza e due conferme. */
async function bozzaSostituisci() {
  if (!G.bozza) return;
  var com = bozzaComunita(),
    n = S.persone.length;
  if (
    !(await conferma(
      'Sostituisci il file della comunità',
      `I dati della bozza (${esc(nPers(n))}) sostituiranno quelli del file «${esc(com)}» per tutti i dispositivi. Prima viene creato un backup di sicurezza del file attuale.${n === 0 ? ' <b>Attenzione: la bozza è vuota.</b>' : ''}`,
      'Continua'
    ))
  )
    return;
  chiudiHost();
  var v = await chiediTesto(
    'Conferma la sostituzione',
    `Per confermare scrivi il nome della comunità: <b>${esc(com)}</b>`,
    '',
    'Sostituisci'
  );
  if (v == null) return;
  if (v.trim().toLowerCase() !== com.trim().toLowerCase()) {
    toast('Il nome non corrisponde: sostituzione annullata.', { err: true });
    return;
  }
  var pr = G.bozzaPrima;
  try {
    if (pr && pr.fileId) {
      var vecchi = await driveLeggi(pr.fileId);
      await backupCrea('sicurezza', vecchi);
      registra('sistema', 'Backup di sicurezza prima della sostituzione con la bozza');
    }
  } catch (e) {
    errore(e);
    toast('Backup di sicurezza non riuscito: sostituzione annullata.');
    return;
  }
  var orig = G.bozza.orig;
  bozzaChiudi();
  if (pr && pr.fileId) {
    G.fileId = pr.fileId;
    G.fileName = pr.fileName;
  }
  G.forza = true;
  G.pausa = false;
  registra('file', `File della comunità sostituito con la bozza (${BOZZA_ORIG[orig] || orig})`);
  dg('file', 'a', 'file della comunità sostituito con la bozza');
  await salva('sov');
  aggiornaIndicatore();
  renderTutto();
  if (!G.errSalva && !(G.agg && G.agg !== 'ok'))
    toast(
      'File della comunità sostituito. Salvataggio automatico ripreso su «' +
        (S.impost.comunita || com) +
        '».'
    );
}

/* All'accesso: una bozza rimasta sul dispositivo per questo account si può riprendere o scartare. */
async function bozzaOffri() {
  var x = LS.g('bozza', null);
  if (!x || !x.dati || !bozzaUsata()) return;
  if (x.email && G.email && x.email !== G.email) return;
  var r = await chiediScelta(
    'Bozza non conclusa',
    `Su questo dispositivo c'è una bozza del ${esc(fmtBk((x.meta && x.meta.dal) || 0))} (${esc((x.meta && BOZZA_ORIG[x.meta.orig]) || 'bozza')}, ${esc(nPers((x.dati.persone || []).length))}). Riprenderla? Il file della comunità non è stato modificato.`,
    [
      ['scarta', 'Scartala'],
      ['riprendi', 'Riprendi la bozza', 'pri']
    ]
  );
  if (r === 'riprendi')
    await bozzaApri('ripresa', '', function () {
      caricaDati(x.dati);
      azzeraSessione();
      resetDH();
    });
  else if (r === 'scarta') {
    LS.s('bozza', null);
    registra('file', 'Bozza del dispositivo scartata');
  }
}
