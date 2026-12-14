/* ================= Host (drawer/modale) ================= */
/* Clic fuori dalla finestra: chiude solo se il gesto inizia e finisce sullo sfondo. Una selezione di testo
   iniziata nella finestra e rilasciata fuori (o il contrario) produce un «click» sullo sfondo e non deve chiudere (v0.50). */
let hostGiu = null;
document.addEventListener(
  'pointerdown',
  e => {
    hostGiu = e.target;
  },
  true
);
function hostClick(ev) {
  if (ev.target.closest('[data-x]') || (ev.target.id === 'scr' && hostGiu === ev.target))
    chiudiHost();
}
function chiudiHost() {
  const h = $('#host');
  h.removeEventListener('click', hostClick);
  h.innerHTML = '';
}
function modale(html, fn, forzato) {
  const h = $('#host');
  h.removeEventListener('click', hostClick);
  h.innerHTML = `<div class="scrim mod" id="scr"><div class="modal" role="dialog">${html}</div></div>`;
  if (!forzato) h.addEventListener('click', hostClick);
  if (fn) fn(h);
  const a = $('[autofocus]', h);
  if (a) a.focus();
}

/* ================= Account, file e impostazioni ================= */
function aggiornaAccount() {
  const a = $('#acct');
  if (!a) return;
  const ko = G.sporco || G.incorso;
  if (G.stato === 'google')
    a.innerHTML = `<span class="dot ${ko ? 'sg-ko' : 'sg-ok'}"></span><div class="t"><b>${esc(G.email || 'Account Google')}</b><br><small class="mut">${G.incorso ? 'Salvataggio…' : ko ? 'Modifiche non salvate' : 'Salvato' + (G.ora ? ' alle ' + G.ora : '')}</small></div>`;
  else
    a.innerHTML = G.fitt
      ? `<span class="dm">DEMO</span><div class="t"><b>Dati dimostrativi</b><br><small class="mut">Non vengono salvati</small></div>`
      : `<span class="dm">LOCALE</span><div class="t"><b>${G.fileName ? esc(G.fileName) : 'Nessun file aperto'}</b><br><small class="mut">${ko ? 'Modifiche non salvate' : 'Nessun collegamento Google'}</small></div>`;
  avviso(
    'demo',
    G.fitt
      ? {
          liv: 'info',
          t: 'Dati dimostrativi',
          d: 'Non vengono salvati: «Chiudi la demo» torna ai dati veri.',
          b: 'Chiudi la demo',
          fn: chiudiDemo
        }
      : null
  );
}
function rendiAccountImp() {
  const b = $('#i-account');
  if (!b) return;
  const og =
    location.origin && location.origin !== 'null'
      ? location.origin
      : '(aprire la pagina dal suo indirizzo https)';
  const gg = G.stato === 'google',
    g = S.impost.google;
  const idp = ((g && g.clientId) || '').trim(),
    idUff = !idp || idp === CLIENT_ID_FISSO,
    idAtt = cid();
  b.innerHTML = `<h2>Account Google</h2>
    ${
      gg
        ? `<div class="note" style="margin-bottom:.8rem"><span class="dot sg-ok" style="margin-top:.2rem"></span><span>Collegato come <b style="color:var(--ink)">${esc(G.email)}</b>. Il file dati è nella cartella scelta su Drive (sezione «File e salvataggi»); gli eventi sono nel calendario predefinito dell'account.</span></div><div class="row"><button class="btn dg" id="g-esci" type="button">Esci</button></div>`
        : `<div class="note" style="margin-bottom:.8rem"><svg class="i s"><use href="#i-info"/></svg><span>Nessun collegamento Google: i dati si aprono e si salvano come file sul dispositivo. L'accesso con l'account Google recupera il file dati da Drive e il calendario predefinito dell'account.</span></div>
      <button class="btn pri" id="g-accedi" type="button">Accedi con Google</button>`
    }
    <h3>ID cliente</h3><div class="note" style="margin-bottom:.4rem"><span class="dot ${idUff ? 'sg-ok' : 'sg-ko'}" style="margin-top:.2rem"></span><span>In uso: <b style="color:var(--ink)">${idUff ? 'ID ufficiale di Tesseract' : 'ID personale'}</b> (<code>${esc(idAtt.slice(0, 12))}…</code>).${idUff ? '' : ' Attenzione: con un ID diverso da quello ufficiale i file creati dagli altri dispositivi non sono visibili, anche con lo stesso account Google.'}</span></div>
    <div class="mut" style="font-size:.78rem;line-height:1.5">Google Drive consente a Tesseract di vedere solo i file creati con lo stesso ID cliente: tutti i dispositivi della comunità devono usare lo stesso.</div>
    <div class="mut" style="font-size:.8rem;line-height:1.5;margin-top:1rem">L'applicazione è in fase di prova: alla prima connessione Google mostra «app non verificata»; scegliere «Avanzate → Continua». L'accesso funziona solo dalla pagina pubblicata (https). Il consenso va concesso di nuovo ogni 7 giorni.</div>`;
}
$('#i-account').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'g-accedi') {
    b.disabled = true;
    await accedi();
    b.disabled = false;
    rendiAccountImp();
  } else if (b.id === 'g-esci') esci();
});
/* ---- File e salvataggi ---- */
/* v0.59: riepilogo del file e dei salvataggi. Il browser non vede il percorso del file sul dispositivo: si mostrano solo il nome del file e della cartella. */
function quando(t) {
  if (!t) return '';
  const d = new Date(t),
    o = new Date(),
    h = z2(d.getHours()) + ':' + z2(d.getMinutes());
  if (ymd(d) === ymd(o)) return 'oggi alle ' + h;
  const ie = new Date(o);
  ie.setDate(o.getDate() - 1);
  if (ymd(d) === ymd(ie)) return 'ieri alle ' + h;
  return `${z2(d.getDate())}/${z2(d.getMonth() + 1)}/${d.getFullYear()} alle ${h}`;
}
function statoFile() {
  const gg = G.stato === 'google' && !G.fitt,
    d = S.impost.drive,
    u = LS.g('ultBackup', {}) || {};
  const r = (t, v, tip) =>
      `<div class="sf-r"><span class="mut">${t}</span><span${tip ? ` title="${esc(tip)}"` : ''}>${v}</span></div>`,
    nv = '<span class="mut">nessuno</span>';
  const bk = k => (u[k] ? `${quando(u[k].t)}<small class="mut sf-n">${esc(u[k].n)}</small>` : nv);
  const file = G.fitt
    ? 'Dati dimostrativi (non salvati)'
    : G.fileName
      ? esc(G.fileName)
      : '<span class="mut">nessun file</span>';
  const cart = G.fitt
    ? '—'
    : G.origine === 'drive' || gg
      ? esc(d.dati ? d.dati.nome : DEF_CART.dati) + ' (Drive)'
      : G.fileName
        ? 'sul dispositivo (il browser non indica la cartella)'
        : '—';
  const salv = G.fitt
    ? '—'
    : G.sporco
      ? '<span class="sf-ko">modifiche non salvate</span>'
      : G.ora
        ? 'oggi alle ' + G.ora
        : '<span class="mut">non ancora in questa sessione</span>';
  return `<div class="sf" id="i-stato">${r('File dati', file)}${r('Cartella', cart)}${r('Ultimo salvataggio', salv)}${gg || u.automatico || u.manuale ? r('Ultimo backup automatico', bk('automatico'), 'Uno al mese, al primo accesso del mese') + r('Ultimo backup manuale', bk('manuale'), 'Creato con «Crea backup ora»') : ''}${u.sicurezza ? r('Ultimo backup di sicurezza', bk('sicurezza'), 'Creato prima di sostituire i dati') : ''}${r('Ultima copia sul dispositivo', bk('dispositivo'), 'Creata con «Salva con nome sul dispositivo»')}</div>`;
}
function aggStatoFile() {
  const st = $('#i-stato');
  if (st) st.outerHTML = statoFile();
}
let bkLetto = 0;
function rendiFileImp() {
  if (G.stato === 'google' && !G.fitt && Date.now() - bkLetto > 6e5) {
    bkLetto = Date.now();
    backupLista().catch(() => {});
  }
  const b = $('#i-file');
  if (!b) return;
  const gg = G.stato === 'google',
    d = S.impost.drive;
  const riga = (k, t, def) =>
    `<div class="cartella"><div><b>${t}</b><small class="mut">${d[k] ? esc(d[k].nome) : def}</small></div><div class="row"><button class="btn sm" data-pc="${k}" type="button"${gg ? '' : ' disabled'}>Modifica percorso…</button>${d[k] ? `<button class="btn sm gh" data-pd="${k}" type="button">Predefinita</button>` : ''}</div></div>`;
  b.innerHTML = `<h2>File e salvataggi</h2>
    <div class="fld"><label for="i-com">Nome della comunità</label><input type="text" id="i-com" value="${esc(S.impost.comunita)}" placeholder="Es. 8a.comunita" autocomplete="off"><div class="mut" style="font-size:.78rem">Etichetta salvata nel file dati e quindi comune a tutti i dispositivi. Non influisce sul nome né sulla ricerca del file dati, che è unico: <code>${esc(nomeFile())}</code></div></div>
    ${statoFile()}
    <div class="row" style="margin-bottom:.4rem"><button class="btn pri" data-fa="sov" type="button">Salva ora <kbd class="k">Ctrl+S</kbd></button><button class="btn" data-fa="bk" type="button"${gg ? '' : ' disabled'}>Crea backup ora</button><button class="btn" data-fa="diag" type="button" title="Diario tecnico per segnalare un problema: senza nomi né dati personali">Rapporto per la segnalazione…</button></div>
    <div class="row"><button class="btn" data-fa="drive" type="button"${gg ? '' : ' disabled'}>Apri da Drive…</button><button class="btn" data-fa="recupera" type="button"${gg ? '' : ' disabled'}>Recupera da backup…</button><button class="btn" data-fa="loc" type="button">Apri dal dispositivo…</button><button class="btn" data-fa="copia" type="button">Salva con nome sul dispositivo…</button></div>
    <h3>Dati dimostrativi</h3><div class="row"><button class="btn" data-fa="demo" type="button"${gg ? ' disabled' : ''}>Carica dati dimostrativi</button><button class="btn" data-fa="demo20" type="button"${gg ? ' disabled' : ''}>Versione ridotta con 20 fratelli</button></div><div class="mut" style="font-size:.8rem;line-height:1.5;margin-top:.4rem">${gg ? "Non disponibili con l'account Google collegato, per evitare qualsiasi sovrascrittura del file reale su Drive. Uscire dall'account per usarli." : "Elenco fittizio per provare l'applicazione. Sostituisce i dati in memoria, non viene mai salvato e non viene pubblicato nel calendario."}</div>
    <h3>Cartelle su Drive</h3>${riga('dati', 'File dati', DEF_CART.dati)}${riga('backup', 'Backup (mensili, manuali, di sicurezza)', DEF_CART.backup)}${riga('export', 'Esportazioni del calendario', DEF_CART.export)}${riga('portale', 'Portale dei fratelli', DEF_CART.portale)}
    <div class="mut" style="font-size:.8rem;line-height:1.5;margin-top:.7rem">Esiste un solo file dati per account, nella cartella dei dati; ogni modifica viene salvata subito, senza creare revisioni: l'indicatore in alto è verde quando tutto è salvato, rosso mentre il salvataggio è in corso o non è riuscito. Più fratelli possono usare lo stesso account contemporaneamente: ad ogni salvataggio e ogni 30 secondi le modifiche degli altri vengono integrate con le tue (se due fratelli cambiano lo stesso campo prevale l'ultimo salvataggio). I backup sono di tre tipi, distinti dal nome del file: «automatico» (uno al mese, al primo accesso del mese), «manuale» (a richiesta con «Crea backup ora») e «automatico di sicurezza» (prima di un'importazione che sostituisce l'elenco o dell'apertura di un file dal dispositivo). I backup non sono mai sovrascritti né eliminati dal programma.${gg ? '' : ' Senza accesso Google i salvataggi sono scaricati sul dispositivo.'}</div>`;
}
$('#i-file').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.fa) {
    const a = b.dataset.fa;
    if (a === 'drive') apriDaDrive();
    else if (a === 'recupera') apriRecupero();
    else if (a === 'loc') $('#file-in').click();
    else if (a === 'copia') scaricaCopia();
    else if (a === 'demo') caricaDemo();
    else if (a === 'demo20') caricaDemo(false, 20);
    else if (a === 'bk') backupManuale();
    else if (a === 'diag') apriDiagnostica();
    else salva('sov');
    return;
  }
  const k = b.dataset.pc || b.dataset.pd;
  if (!k) return;
  try {
    if (b.dataset.pd) {
      S.impost.drive[k] = null;
      salvaImp(false);
      rendiFileImp();
      return;
    }
    {
      const p = await chiediTesto(
        'Percorso su Drive',
        'Cartelle separate da «/», a partire dal Mio Drive (ad esempio «Comunità/Tesseract»). Quelle mancanti vengono create. Tesseract vede solo ciò che ha creato: se esiste già una cartella con lo stesso nome creata a mano, ne viene creata una nuova.',
        (S.impost.drive[k] && S.impost.drive[k].nome) || '',
        'Imposta'
      );
      if (!p) return;
      const id = await risolviPercorso(p);
      S.impost.drive[k] = { id, nome: p };
    }
    salvaImp(false);
    registra('sistema', `Cartella «${k}» impostata: ${S.impost.drive[k].nome}`);
    rendiFileImp();
    toast('Cartella impostata.');
  } catch (er) {
    errore(er);
  }
});
$('#i-file').addEventListener('change', e => {
  if (e.target.id === 'i-com') {
    S.impost.comunita = e.target.value.trim();
    salvaImp();
    rendiFileImp();
  }
});
async function salvaConNome() {
  if (G.fitt) {
    toast('Dati dimostrativi: non vengono salvati.');
    return;
  }
  let n = await chiediTesto(
    'Salva con nome sul dispositivo',
    'Il file viene scaricato sul dispositivo. Il file su Drive e il salvataggio automatico non vengono modificati.',
    `TesserACT_${comSan()}_${ymd(new Date())}.json`,
    'Salva'
  );
  if (!n) return;
  n = n.replace(/[\\/:*?"<>|]+/g, '-').trim();
  if (!n) return;
  if (!/\.json$/i.test(n)) n += '.json';
  registra('file', 'Salvato sul dispositivo: ' + n);
  scarica(n, JSON.stringify(datiFile()), 'application/json;charset=utf-8');
  LS.s('copiaRif', Date.now());
  notaBackup('dispositivo', n);
  toast('File salvato sul dispositivo: ' + n);
  aggiornaIndicatore();
}
function scaricaCopia() {
  return salvaConNome();
}
