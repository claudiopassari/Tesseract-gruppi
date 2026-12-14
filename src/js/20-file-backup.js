/* ---- File dati unico per account, riconciliazione e recupero dai backup (v0.42) ---- */
const fmtBk = i => {
  const d = new Date(i);
  return isNaN(d)
    ? ''
    : `${z2(d.getDate())}/${z2(d.getMonth() + 1)}/${d.getFullYear()} ${z2(d.getHours())}:${z2(d.getMinutes())}`;
};
const kbTxt = n =>
  n == null || n === ''
    ? ''
    : +n < 1024
      ? `${+n} B`
      : `${(+n / 1024).toFixed(1).replace('.', ',')} kB`;
const nPers = n =>
  n == null ? 'fratelli non leggibili' : `${n} ${n === 1 ? 'fratello' : 'fratelli'}`;
/* v0.74.2: tipo di un backup dal nome, nuovo («<Comunità> · giornaliero · 2026-12-14.json») o precedente
   («TesserACT_Backup_2026-12-14_101500_manuale.json»; «automatico» e «mensile» valgono mensile). */
const RE_BKN =
  /^(.+) · (giornaliero|settimanale|mensile|sicurezza|manuale|duplicato) · (\d{4})-(\d\d)-(\d\d)(?: (\d\d)\.(\d\d)\.(\d\d))?\.json$/;
function bkTipo(n) {
  n = n || '';
  const m = RE_BKN.exec(n);
  if (m) return m[2];
  if (/_sicurezza\.json$/.test(n)) return 'sicurezza';
  if (/_manuale\.json$/.test(n)) return 'manuale';
  if (/_duplicato\.json$/.test(n)) return 'duplicato';
  if (RE_BKM.test(n)) return 'mensile';
  return null;
}
const BK_NOMI = {
  giornaliero: 'giornaliero',
  settimanale: 'settimanale',
  mensile: 'mensile',
  sicurezza: 'di sicurezza',
  manuale: 'manuale',
  duplicato: 'file dati duplicato'
};
const tipoBk = n => BK_NOMI[bkTipo(n)] || 'backup';
/* Nome leggibile e ordinabile; ora solo per i tipi che possono ripetersi nello stesso giorno. */
const comBk = c =>
  String(c || S.impost.comunita || '')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-') || 'Comunità';
function nomeBackup(tipo, d, com) {
  d = d || new Date();
  const ora = ['sicurezza', 'manuale', 'duplicato'].includes(tipo)
    ? ` ${z2(d.getHours())}.${z2(d.getMinutes())}.${z2(d.getSeconds())}`
    : '';
  return `${comBk(com)} · ${tipo} · ${ymd(d)}${ora}.json`;
}
async function spostaInBackup(f) {
  const bk = await cartella('backup'),
    base = await cartella('dati'),
    d = new Date(f.modifiedTime || Date.now());
  const nome = nomeBackup('duplicato', d);
  await api(`${DRV}/${f.id}?addParents=${enc(bk)}&removeParents=${enc(base)}&fields=id`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nome })
  });
  registra('file', `File dati duplicato spostato nei backup: ${nome}`);
}
/* Deve esistere un solo file dati: se ce ne sono di più, si sceglie quello da tenere e gli altri diventano backup. */
async function riconciliaFile(lista) {
  const info = await Promise.all(
    lista.map(async (f, i) => {
      let n = null;
      if (i < 12) {
        try {
          const j = await driveLeggi(f.id);
          if (j && Array.isArray(j.persone)) n = j.persone.length;
        } catch (e) {}
      }
      return Object.assign({}, f, { n });
    })
  );
  let sel = 0;
  info.forEach((f, i) => {
    if ((f.n || 0) > (info[sel].n || 0)) sel = i;
  });
  return new Promise(res => {
    modale(
      `<h2>Più file dati trovati</h2><p class="mut" style="font-size:.88rem;line-height:1.5;margin:.3rem 0 .6rem">Nella cartella dei dati deve esserci un solo file. Scegli quello da tenere: gli altri non vengono eliminati ma spostati nella cartella Backup.</p><div id="rf-l">${info.map((f, i) => `<label class="imv"><input type="radio" name="rf" value="${i}"${i === sel ? ' checked' : ''}><span><b>${esc(f.name)}</b><small>${esc(fmtBk(f.modifiedTime))}${f.size ? ' · ' + kbTxt(f.size) : ''} · ${nPers(f.n)}${f.n === 0 ? ' (vuoto)' : ''}</small></span></label>`).join('')}</div><div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn pri" id="rf-ok" type="button">Tieni questo file</button></div>`,
      h => {
        $('#rf-ok', h).addEventListener('click', async () => {
          const k = +(($('input[name=rf]:checked', h) || {}).value || 0),
            tieni = info[k];
          chiudiHost();
          for (const f of info) {
            if (f === tieni) continue;
            try {
              await spostaInBackup(f);
            } catch (e) {
              errore(e);
            }
          }
          registra('file', 'File dati unico: tenuto ' + tieni.name);
          res(tieni);
        });
      },
      true
    );
  });
}
/* v0.59: ultimi backup per tipo, mostrati in «File e salvataggi». Restano sul dispositivo (LS 'ultBackup') e sono aggiornati dall'elenco dei backup su Drive quando lo si legge. */
const BK_TIPI = ['giornaliero', 'settimanale', 'mensile', 'manuale', 'sicurezza', 'dispositivo'];
/* Backup tenuti per tipo (v0.74.2); i più vecchi vanno nel cestino di Drive. Manuali e duplicati restano. */
const BK_TENUTI = { giornaliero: 7, settimanale: 8, mensile: 12, sicurezza: 10 };
const bkChiave = n => {
  const k = bkTipo(n);
  return k && k !== 'duplicato' ? k : null;
};
const bkOra = n => {
  const b = RE_BKN.exec(n || '');
  if (b)
    return new Date(+b[3], +b[4] - 1, +b[5], +(b[6] || 0), +(b[7] || 0), +(b[8] || 0)).getTime();
  const m = /_Backup_(\d{4})-(\d\d)-(\d\d)(?:_(\d\d)(\d\d)(\d\d))?/.exec(n || '');
  return m
    ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)).getTime()
    : 0;
};
function notaBackup(k, n, t) {
  if (k === 'automatico') k = 'mensile';
  if (!BK_TIPI.includes(k) || !n) return;
  const u = LS.g('ultBackup', {}) || {};
  t = t || Date.now();
  if (u[k] && u[k].t >= t && u[k].n !== n) return;
  u[k] = { n, t };
  LS.s('ultBackup', u);
  aggStatoFile();
}
function bkDaLista(l) {
  const m = {};
  (l || []).forEach(f => {
    const k = bkChiave(f.name);
    if (!k) return;
    const t = bkOra(f.name) || Date.parse(f.modifiedTime) || 0;
    if (!m[k] || t > m[k].t) m[k] = { n: f.name, t };
  });
  const u = LS.g('ultBackup', {}) || {};
  let cam = false;
  BK_TIPI.filter(k => k !== 'dispositivo').forEach(k => {
    if (m[k] && (!u[k] || (u[k].n !== m[k].n && m[k].t >= u[k].t))) {
      u[k] = m[k];
      cam = true;
    }
  });
  if (cam) {
    LS.s('ultBackup', u);
    aggStatoFile();
  }
  return u;
}
async function backupLista() {
  const bk = await cartella('backup'),
    l = await driveLista(
      `'${bk}' in parents and trashed=false and mimeType='application/json'`,
      'id,name,modifiedTime,size'
    );
  bkDaLista(l);
  return l.sort((a, b) => String(b.modifiedTime).localeCompare(String(a.modifiedTime)));
}
async function ripristinaBackup(f, j) {
  try {
    if (!j) j = await driveLeggi(f.id);
  } catch (e) {
    errore(e);
    return;
  }
  if (!j || !Array.isArray(j.persone)) {
    toast('Il backup non contiene un elenco di fratelli di Tesseract.');
    return;
  }
  const n = j.persone.length,
    cur = S.persone.length;
  /* v0.74.1: il backup si apre come bozza da consultare; il ripristino è «Sostituisci» della bozza. */
  if (bozzaUsata()) {
    if (
      G.bozza &&
      !(await conferma(
        'Apri un backup',
        'La bozza aperta sarà sostituita dal backup. Continuare?',
        'Apri il backup'
      ))
    )
      return;
    chiudiHost();
    await bozzaApri('backup', fmtBk(f.modifiedTime) + ' · ' + tipoBk(f.name), () => {
      caricaDati(j);
      azzeraSessione();
      resetDH();
    });
    toast(`Backup del ${fmtBk(f.modifiedTime)} aperto come bozza (${nPers(n)}).`);
    return;
  }
  if (
    !(await conferma(
      'Recupera da backup',
      `Il backup del ${fmtBk(f.modifiedTime)} (${nPers(n)}) sostituirà i dati correnti (${nPers(cur)}) e sarà salvato nel file dati.${cur ? ' Prima viene creato un backup di sicurezza dei dati correnti.' : ''}${n === 0 ? ' <b>Attenzione: il backup è vuoto.</b>' : ''}`,
      'Recupera'
    ))
  )
    return;
  chiudiHost();
  if (cur) {
    try {
      await backupSicurezza('prima del recupero di ' + f.name);
    } catch (e) {
      errore(e);
      toast('Backup di sicurezza non riuscito: recupero annullato.');
      return;
    }
  }
  caricaDati(j);
  G.forza = true;
  azzeraSessione();
  resetDH();
  registra('file', 'Dati recuperati dal backup ' + f.name);
  renderTutto();
  await salva('sov');
  toast('Dati recuperati dal backup del ' + fmtBk(f.modifiedTime) + '.');
}
async function apriRecupero() {
  if (G.stato !== 'google' || G.fitt) {
    toast("Il recupero dai backup richiede l'accesso con Google.");
    return;
  }
  let l;
  try {
    l = await backupLista();
  } catch (e) {
    errore(e);
    return;
  }
  if (!l.length) {
    modale(
      `<h2>Apri un backup</h2><div class="vuoto">Nessun backup nella cartella Backup.</div><div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`
    );
    return;
  }
  const en = await Promise.all(
    l.map(async (f, i) => {
      let j = null,
        n = null;
      if (i < 12) {
        try {
          j = await driveLeggi(f.id);
          n = j && Array.isArray(j.persone) ? j.persone.length : null;
        } catch (e) {}
      }
      return { f, j, n };
    })
  );
  const riga = (x, i, tit) =>
    `<button class="cand" data-i="${i}" type="button"><span style="white-space:nowrap">${esc(tit || fmtBk(x.f.modifiedTime))}</span><small>${esc((tit ? fmtBk(x.f.modifiedTime) + ' · ' : '') + tipoBk(x.f.name) + ' · ' + nPers(x.n) + (x.n === 0 ? ' (vuoto)' : '') + (x.f.size ? ' · ' + kbTxt(x.f.size) : ''))}</small></button>`;
  modale(
    `<h2>Apri un backup</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .6rem">I backup sono ordinati per data, qualunque sia il nome del file. Il backup si apre come bozza da consultare: il file della comunità non cambia finché non scegli «Sostituisci il file della comunità…» nella fascia blu.</div><div class="cands" id="rb">${riga(en[0], 0, 'Più recente')}${en[1] ? riga(en[1], 1, 'Penultimo') : ''}${
      en.length > 2
        ? `<div class="mut" style="font-size:.78rem;margin:.6rem 0 .2rem">Altri backup</div>${en
            .slice(2)
            .map((x, i) => riga(x, i + 2))
            .join('')}`
        : ''
    }</div><div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      $('#rb', h).addEventListener('click', e => {
        const b = e.target.closest('.cand');
        if (!b) return;
        const x = en[+b.dataset.i];
        ripristinaBackup(x.f, x.j);
      });
    }
  );
}
async function proponiBackup() {
  const l = await backupLista();
  if (!l.length) return;
  const f = l[0];
  let n = null,
    j = null;
  try {
    j = await driveLeggi(f.id);
    n = j && Array.isArray(j.persone) ? j.persone.length : null;
  } catch (e) {}
  modale(
    `<h2>Nessun file dati su Drive</h2><p style="margin:.4rem 0 .8rem;line-height:1.5">Non esiste ancora il file dati: l'elenco è vuoto e il file sarà creato alla prima modifica. L'ultimo backup è del ${esc(fmtBk(f.modifiedTime))} (${esc(nPers(n))}).</p><div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Elenco vuoto</button><button class="btn" id="pb-a" type="button">Altri backup…</button>${n > 0 ? '<button class="btn pri" id="pb-r" type="button">Apri l\'ultimo</button>' : ''}</div>`,
    h => {
      $('#pb-a', h).addEventListener('click', () => {
        chiudiHost();
        apriRecupero();
      });
      const r = $('#pb-r', h);
      if (r)
        r.addEventListener('click', () => {
          chiudiHost();
          ripristinaBackup(f, j);
        });
    }
  );
}
/* File comparso su Drive tra l'apertura e il primo salvataggio (es. creato da un altro dispositivo): si adotta, i dati locali vanno in un backup di sicurezza. */
async function adottaFileComparso(ex) {
  try {
    if (S.persone.length) await backupSicurezza('prima di adottare il file dati comparso su Drive');
    const f = ex.length > 1 ? await riconciliaFile(ex) : ex[0];
    await caricaDaDrive(f);
    registra('file', 'Adottato il file dati comparso su Drive: ' + f.name);
    toast(
      'Sul Drive esisteva già un file dati: aperto. Le modifiche locali sono nel backup di sicurezza.'
    );
  } catch (e) {
    errore(e);
  }
}
async function apriDaDrive() {
  if (G.bozza) return bozzaTorna();
  let l;
  try {
    l = await fileDati();
    if (!l.length && (await migraDrive())) l = await fileDati();
  } catch (e) {
    errore(e);
    return;
  }
  if (!l.length) {
    modale(
      `<h2>Ricarica da Drive</h2><div class="vuoto">Nessun file dati nella cartella dei dati: sarà creato al primo salvataggio.</div><div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn pri" id="ad-r" type="button">Apri un backup…</button></div>`,
      h => {
        $('#ad-r', h).addEventListener('click', () => {
          chiudiHost();
          apriRecupero();
        });
      }
    );
    return;
  }
  try {
    if (!(await confermaScarto())) return;
    const f = l.length > 1 ? await riconciliaFile(l) : l[0];
    await caricaDaDrive(f);
    registra('file', 'Aperto ' + G.fileName);
    aggiornaIndicatore();
    toast('Aperto: ' + G.fileName);
  } catch (er) {
    errore(er);
  }
}
async function apriLocale(file) {
  let j;
  try {
    j = JSON.parse(await file.text());
  } catch (e) {
    toast('Il file non è un JSON valido.');
    return;
  }
  if (!j || !Array.isArray(j.persone)) {
    toast('Il file non contiene un elenco di fratelli di Tesseract.');
    return;
  }
  /* v0.74.1: con Google il file del dispositivo si apre come bozza. */
  if (bozzaUsata()) {
    if (
      G.bozza &&
      !(await conferma(
        'Apri dal dispositivo',
        'La bozza aperta sarà sostituita dal contenuto del file. Continuare?',
        'Apri'
      ))
    )
      return;
    chiudiHost();
    await bozzaApri('dispositivo', file.name, () => {
      caricaDati(j);
      azzeraSessione();
      resetDH();
    });
    toast(file.name + ' aperto come bozza: il file della comunità non è cambiato.');
    return;
  }
  if (!(await confermaScarto())) return;
  chiudiHost();
  caricaDati(j);
  G.fileId = null;
  G.fileMod = null;
  G.fileName = file.name;
  G.origine = 'locale';
  azzeraSessione();
  resetDH();
  registra('file', 'Aperto dal dispositivo ' + file.name);
  segnaSalvato();
  renderTutto();
  toast('Aperto dal dispositivo: ' + file.name + '.');
}
/* ---- Backup: uno al mese (primo accesso del mese), a richiesta e di sicurezza prima delle sostituzioni ---- */
const RE_BKM = /_Backup_(\d{4}-\d{2})-\d{2}(?:_\d{6})?(?:_(?:mensile|automatico))?\.json$/;
async function backupCrea(sfx, dati) {
  const bk = await cartella('backup'),
    n = nomeBackup(sfx, new Date(), dati && dati.comunita);
  await driveCrea(n, JSON.stringify(dati || datiFile()), bk);
  registra('file', 'Backup creato: ' + n);
  notaBackup(sfx, n);
  return n;
}
async function backupSicurezza(mot) {
  const n = await backupCrea('sicurezza');
  registra('sistema', 'Backup di sicurezza ' + mot);
  return n;
}
async function backupManuale() {
  if (G.bozza) {
    toast('Bozza aperta: il backup si crea dal file della comunità. Usa «Scarica la bozza».');
    return;
  }
  if (G.stato !== 'google' || G.fitt) {
    toast("Il backup su Drive richiede l'accesso con Google: usare «Scarica una copia».");
    return;
  }
  try {
    toast('Creazione del backup…');
    const n = await backupCrea('manuale');
    aggiornaIndicatore();
    toast('Backup creato: ' + n);
  } catch (e) {
    errore(e);
  }
}
/* v0.74.2: backup a rotazione al primo accesso del giorno (e ogni 6 ore): uno giornaliero, uno per settimana
   (da lunedì) e uno per mese; si tengono gli ultimi 7, 8 e 12, e gli ultimi 10 di sicurezza. */
const lunediDi = d => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return ymd(x);
};
async function backupRotazione() {
  if (!S.persone.length || G.bozza || !G.fileId) return 0;
  const oggi = new Date(),
    bk = await cartella('backup');
  const l = await driveLista(
    `'${bk}' in parents and trashed=false and mimeType='application/json'`,
    'id,name,modifiedTime'
  );
  bkDaLista(l);
  const per = {};
  l.forEach(f => {
    const k = bkTipo(f.name);
    if (!BK_TENUTI[k]) return;
    (per[k] = per[k] || []).push({ f, t: bkOra(f.name) || Date.parse(f.modifiedTime) || 0 });
  });
  const stesso = {
    giornaliero: t => ymd(new Date(t)) === ymd(oggi),
    settimanale: t => lunediDi(new Date(t)) === lunediDi(oggi),
    mensile: t => ymd(new Date(t)).slice(0, 7) === ymd(oggi).slice(0, 7)
  };
  let creati = 0,
    testo = null;
  for (const k of ['giornaliero', 'settimanale', 'mensile']) {
    if ((per[k] || []).some(x => stesso[k](x.t))) continue;
    if (testo == null) testo = JSON.stringify(datiFile());
    const n = nomeBackup(k, oggi),
      r = await driveCrea(n, testo, bk);
    (per[k] = per[k] || []).push({ f: { id: r.id, name: n }, t: oggi.getTime() });
    registra('file', `Backup ${k} creato: ${n}`);
    notaBackup(k, n);
    creati++;
  }
  let tolti = 0;
  for (const k of Object.keys(BK_TENUTI)) {
    const v = (per[k] || []).sort((a, b) => b.t - a.t).slice(BK_TENUTI[k]);
    for (const x of v) {
      await api(`${DRV}/${x.f.id}?fields=id`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trashed: true })
      });
      tolti++;
    }
  }
  if (tolti)
    registra(
      'file',
      `Backup a rotazione: ${tolti} backup più vecchi spostati nel cestino di Drive`
    );
  if (creati || tolti) aggStatoFile();
  return creati;
}
/* Nome storico, usato dall'avvio e dai test. */
function backupMensile() {
  return backupRotazione();
}
setInterval(() => {
  if (G.stato === 'google' && !G.fitt && !G.bozza && !G.incorso && G.fileId)
    backupMensile().catch(() => {});
}, 6 * 36e5);
/* ---- Dati dimostrativi: solo da Impostazioni e solo senza collegamento Google ---- */
async function caricaDemo(silent, n) {
  if (G.stato === 'google') {
    toast("Con l'account Google collegato i dati dimostrativi non sono disponibili.");
    return false;
  }
  if (!silent && (S.persone.length || G.sporco)) {
    if (
      !(await conferma(
        'Carica dati dimostrativi',
        'I dati attualmente in memoria saranno sostituiti da dati fittizi, che non vengono mai salvati. Il file originale non viene modificato. Continuare?',
        'Carica'
      ))
    )
      return false;
  }
  init(n >= 20 ? n : true);
  azzeraSessione();
  chiudiHost();
  renderTutto();
  if (!silent)
    toast(`Dati dimostrativi caricati (${S.persone.length} fratelli): non vengono salvati.`);
  return true;
}
/* ---- Avvio e uscita ---- */
async function avviaGoogle() {
  let lista = await fileDati();
  let nuovo = false,
    vuoto = false;
  if (!lista.length && (await migraDrive())) lista = await fileDati();
  if (lista.length) {
    const f = lista.length > 1 ? await riconciliaFile(lista) : lista[0];
    await caricaDaDrive(f);
  } else {
    const leg = await driveLista(`name='${FILE_LEGACY}' and trashed=false`);
    if (leg.length) {
      caricaDati(await driveLeggi(leg[0].id));
      G.fileId = null;
      G.fileName = '';
      G.origine = null;
      G.rev = 0;
      nuovo = true;
      registra('sistema', 'Importato il file dati precedente: verrà salvato nel file dati.');
      azzeraSessione();
      resetDH();
    } else {
      S.persone = [];
      S.luoghi = [];
      ordina();
      riindicizza();
      S.registro = [];
      G.fileId = null;
      G.fileName = '';
      G.origine = null;
      G.rev = 0;
      azzeraSessione();
      resetDH();
      vuoto = true;
    }
  }
  G.stato = 'google';
  G.fitt = false;
  S.eventi = [];
  LS.s('googleUsato', true);
  try {
    await caricaStorico();
  } catch (e) {
    errore(e);
  }
  portChiaveCarica(); /* v0.72.3: chiave API del portale dal file su Drive, senza attendere */
  chiudiHost();
  renderTutto();
  setTimeout(() => {
    compVerificaAccesso();
  }, 1500);
  /* v0.67.7: verifica dei compleanni, in sola lettura */ mostra('dashboard');
  toast('Collegato come ' + (G.email || 'account Google') + '.');
  registra('sistema', 'Accesso Google: ' + (G.email || ''));
  if (nuovo) {
    G.snap = '';
    aggiornaIndicatore();
    await salva('sov');
  } else if (vuoto) {
    segnaSalvato();
    proponiBackup().catch(e => {
      if (!(e instanceof ErrSess)) errore(e);
    });
  } else backupMensile().catch(() => {});
  await controlloVuote();
  await promemoriaCopia();
  await bozzaOffri();
}
async function accedi() {
  try {
    await richiediToken();
    const u = await api('https://www.googleapis.com/oauth2/v3/userinfo');
    G.email = u.email || '';
    scriviTokSess();
    await avviaGoogle();
  } catch (e) {
    errore(e);
  }
}
async function esci() {
  if (!(await confermaScarto())) return;
  try {
    if (window.google && G.tok) google.accounts.oauth2.revoke(G.tok, () => {});
  } catch (e) {}
  Object.keys(CC).forEach(k => delete CC[k]);
  G.bozza = null;
  G.bozzaPrima = null;
  rendiFascia();
  Object.assign(G, {
    tok: null,
    exp: 0,
    email: '',
    stato: 'demo',
    fileId: null,
    fileName: '',
    fileMod: null,
    origine: null,
    incorso: false,
    ora: ''
  });
  try {
    sessionStorage.removeItem('tesseract.tok');
  } catch (e) {}
  LS.s('googleUsato', false);
  avviso('sess', null);
  init(false);
  azzeraSessione();
  renderTutto();
  mostra('dashboard');
  toast(
    'Disconnesso. I dati sono stati rimossi dalla pagina; il file su Drive non è stato modificato.'
  );
  modaleAccesso();
}
window.addEventListener('beforeunload', e => {
  if (!G.fitt && !G.bozza && (contenuto() !== G.snap || G.incorso || G.migraPend)) {
    e.preventDefault();
    e.returnValue = '';
  }
});
