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
/* v0.88.1: #host è sempre lo stesso elemento. I gestori che una finestra gli aggancia (h.addEventListener nella
   funzione passata a modale) si registrano e si staccano alla chiusura o all'apertura della finestra seguente:
   prima restavano e si sommavano a ogni apertura (es. «Nuovi fratelli»: un fratello inserito due, tre, quattro volte). */
let hostAsc = [];
function hostStacca() {
  const h = $('#host');
  hostAsc.forEach(([t, f, o]) => h.removeEventListener(t, f, o));
  hostAsc = [];
}
function chiudiHost() {
  const h = $('#host');
  h.removeEventListener('click', hostClick);
  hostStacca();
  h.innerHTML = '';
}
function modale(html, fn, forzato) {
  const h = $('#host');
  h.removeEventListener('click', hostClick);
  hostStacca();
  h.innerHTML = `<div class="scrim mod" id="scr"><div class="modal" role="dialog">${html}</div></div>`;
  if (!forzato) h.addEventListener('click', hostClick);
  if (fn) {
    const prima = Object.prototype.hasOwnProperty.call(h, 'addEventListener')
      ? h.addEventListener
      : null;
    h.addEventListener = function (t, f, o) {
      hostAsc.push([t, f, o]);
      return EventTarget.prototype.addEventListener.call(this, t, f, o);
    };
    try {
      fn(h);
    } finally {
      if (prima) h.addEventListener = prima;
      else delete h.addEventListener;
    }
  }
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
    u = LS.g('ultBackup', {}) || {};
  if (u.automatico && !u.mensile) u.mensile = u.automatico; /* nome precedente alla v0.74.2 */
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
      ? esc(DEF_CART.dati) + ' (Drive)'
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
  const si = statoInd(),
    agg = !gg
      ? ''
      : r(
          'Aggancio',
          si.c === 'r' && G.agg && G.agg !== 'ok'
            ? `<span class="sf-ko">non agganciato</span><small class="mut sf-n">${esc(aggMotivoTesto(G.agg))}</small>`
            : G.fileId
              ? 'agganciato e verificato'
              : '<span class="mut">nessun file: sarà creato alla prima modifica</span>'
        );
  const cop = LS.g('copiaRif', 0),
    prom = cop
      ? `${quando(cop + 30 * 864e5).replace('alle', 'circa alle')}`
      : 'al prossimo accesso';
  const bkr = (k, t, tip) => r(t, bk(k), tip);
  const tenuti = k =>
    `si tengono gli ultimi ${BK_TENUTI[k]}; i più vecchi vanno nel cestino di Drive`;
  const conBk = gg || BK_TIPI.some(k => k !== 'dispositivo' && u[k]);
  return (
    `<div class="sf" id="i-stato">${r('File dati', file)}${r('Cartella', cart)}${agg}${r('Ultimo salvataggio', salv)}` +
    (conBk
      ? bkr(
          'giornaliero',
          'Ultimo backup giornaliero',
          'Al primo accesso del giorno: ' + tenuti('giornaliero')
        ) +
        bkr(
          'settimanale',
          'Ultimo backup settimanale',
          'Uno per settimana: ' + tenuti('settimanale')
        ) +
        bkr('mensile', 'Ultimo backup mensile', 'Uno per mese: ' + tenuti('mensile')) +
        bkr(
          'manuale',
          'Ultimo backup manuale',
          'Creato con «Crea backup ora»; non viene mai eliminato'
        )
      : '') +
    (u.sicurezza
      ? bkr(
          'sicurezza',
          'Ultimo backup di sicurezza',
          'Creato prima di sostituire i dati: ' + tenuti('sicurezza')
        )
      : '') +
    r(
      'Ultima copia sul dispositivo',
      bk('dispositivo'),
      `Creata con «Scarica una copia»; promemoria ogni 30 giorni (prossimo ${prom})`
    ) +
    '</div>'
  );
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
  const gg = G.stato === 'google';
  b.innerHTML = `<h2>File e salvataggi</h2>
    <div class="fld"><label for="i-com">Nome della comunità</label><input type="text" id="i-com" value="${esc(S.impost.comunita)}" placeholder="Es. 8a.comunita" autocomplete="off"><div class="mut" style="font-size:.78rem">Salvato nel file dati e quindi comune a tutti i dispositivi. Il file della comunità ne prende il nome e si rinomina quando cambia: <code>${esc(nomeFile())}</code></div></div>
    ${statoFile()}
    <div class="row" style="margin-bottom:.4rem"><button class="btn pri" data-fa="sov" type="button">Salva ora <kbd class="k">Ctrl+S</kbd></button><button class="btn" data-fa="bk" type="button"${gg ? '' : ' disabled'}>Crea backup ora</button><button class="btn" data-fa="diag" type="button" title="Diario tecnico per segnalare un problema: senza nomi né dati personali">Rapporto per la segnalazione…</button></div>
    <div class="row"><button class="btn" data-fa="drive" type="button"${gg ? '' : ' disabled'} title="Rilegge il file della comunità da Drive; con una bozza aperta la scarta">Ricarica da Drive</button><button class="btn" data-fa="recupera" type="button"${gg ? '' : ' disabled'} title="Il backup si apre come bozza da consultare">Apri un backup…</button><button class="btn" data-fa="loc" type="button" title="${gg ? 'Il file si apre come bozza: il file della comunità non cambia' : 'Apre un file dati salvato sul dispositivo'}">Apri dal dispositivo…</button><button class="btn" data-fa="copia" type="button" title="Scarica una copia del file sul dispositivo; il file della comunità non cambia">Scarica una copia…</button></div>
    <h3>Dati dimostrativi</h3><div class="row"><button class="btn" data-fa="demo" type="button"${gg ? ' disabled' : ''}>Carica dati dimostrativi</button><button class="btn" data-fa="demo20" type="button"${gg ? ' disabled' : ''}>Versione ridotta con 20 fratelli</button></div><div class="mut" style="font-size:.8rem;line-height:1.5;margin-top:.4rem">${gg ? "Non disponibili con l'account Google collegato, per evitare qualsiasi sovrascrittura del file reale su Drive. Uscire dall'account per usarli." : "Elenco fittizio per provare l'applicazione. Sostituisce i dati in memoria, non viene mai salvato e non viene pubblicato nel calendario."}</div>
    <h3>Cartelle su Drive</h3><div class="mut" style="font-size:.84rem;line-height:1.6" id="i-cart">Cartelle fisse, create dal programma: file della comunità in <b>${esc(DEF_CART.dati)}</b>, backup in <b>${esc(DEF_CART.backup)}</b>, esportazioni del calendario in <b>${esc(DEF_CART.export)}</b>, Portale dei fratelli in <b>${esc(DEF_CART.portale)}</b>.</div>
    <div class="mut" style="font-size:.8rem;line-height:1.5;margin-top:.7rem"><p style="margin:0 0 .4rem">Esiste un solo file dati per account, il <b>file della comunità</b>, nella cartella fissa ${esc(DEF_CART.dati)}, con il nome della comunità. Ogni modifica viene salvata subito; prima di ogni salvataggio si verifica che il file sia ancora al suo posto (non nel cestino, non spostato). L'indicatore in alto è <b>verde</b> quando tutto è salvato, <b>giallo</b> durante il salvataggio, <b>blu</b> per una bozza e <b>rosso</b> se c'è un problema (file non agganciato, errore, sessione scaduta).</p><p style="margin:0 0 .4rem">Più fratelli possono usare lo stesso account contemporaneamente: a ogni salvataggio e ogni 30 secondi le modifiche degli altri vengono integrate con le tue (se due fratelli cambiano lo stesso campo prevale l'ultimo salvataggio).</p><p style="margin:0 0 .4rem"><b>Bozza</b>: un'importazione CSV o Excel, un file aperto dal dispositivo o un backup aperto non cambiano il file della comunità; si lavora su una bozza (fascia blu) che si scarta, si scarica o sostituisce il file della comunità dopo due conferme e un backup di sicurezza.</p><p style="margin:0">I <b>backup</b> sono nella cartella ${esc(DEF_CART.backup)}, con nomi leggibili («${esc(comBk())} · giornaliero · ${ymd(new Date())}.json»): giornalieri (ultimi 7), settimanali (ultimi 8), mensili (ultimi 12), di sicurezza (ultimi 10, prima di ogni sostituzione) e manuali (mai eliminati). I più vecchi vanno nel cestino di Drive, che li conserva altri 30 giorni; Drive conserva anche le versioni precedenti del file. Una copia sul dispositivo («Scarica una copia») protegge se Google non fosse raggiungibile.${gg ? '' : ' Senza accesso Google i salvataggi sono scaricati sul dispositivo.'}</p></div>`;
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
});
$('#i-file').addEventListener('change', e => {
  if (e.target.id === 'i-com') {
    const prima = S.impost.comunita;
    S.impost.comunita = e.target.value.trim();
    salvaImp();
    rendiFileImp();
    if (prima !== S.impost.comunita) {
      registra('sistema', `Nome della comunità: ${prima || '—'} → ${S.impost.comunita || '—'}`);
      if (G.stato === 'google' && !G.fitt && G.fileId && !G.bozza && (!G.agg || G.agg === 'ok'))
        rinominaFile().catch(errore);
    }
  }
});
async function salvaConNome() {
  if (G.fitt) {
    toast('Dati dimostrativi: non vengono salvati.');
    return;
  }
  let n = await chiediTesto(
    'Scarica una copia',
    'Il file viene scaricato sul dispositivo. Il file della comunità su Drive e il salvataggio automatico non cambiano.',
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
