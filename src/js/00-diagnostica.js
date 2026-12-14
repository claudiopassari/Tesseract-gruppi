/* ---- Registro diagnostico (v0.72.7) ----
   Diario tecnico sul dispositivo (localStorage `tesseract.diag`, ultime DG_MAX voci, anche dopo il ricaricamento), separato dal
   «Registro modifiche» del file dati. Serve alle segnalazioni: «Copia il rapporto» mette negli appunti versione, dispositivo, stato
   del file e del salvataggio e le ultime voci. Mai dati personali: niente nomi, email, telefoni, indirizzi, testi degli eventi, token
   o chiavi; identificativi lunghi ridotti alle ultime 4 lettere (`dgPulisci`).
   Primo modulo: le funzioni dichiarate negli altri moduli sono già visibili (sollevamento) e qui vengono avvolte prima che qualsiasi
   codice le usi, così anche l'accesso all'avvio è registrato. Solo `function` e `var`: nessuna costante degli altri moduli al caricamento. */
var DG_MAX = 500,
  DG_RAPP = 150,
  DG_L = null,
  DG_T = 0,
  DG_SES = Math.random().toString(36).slice(2, 6),
  DG_IND = '';
function dgLeggi() {
  if (DG_L) return DG_L;
  try {
    const v = JSON.parse(localStorage.getItem('tesseract.diag') || '[]');
    DG_L = Array.isArray(v) ? v.filter(x => x && typeof x.t === 'number').slice(-DG_MAX) : [];
  } catch (e) {
    DG_L = [];
  }
  return DG_L;
}
function dgScrivi() {
  DG_T = 0;
  try {
    localStorage.setItem('tesseract.diag', JSON.stringify(dgLeggi()));
  } catch (e) {
    try {
      DG_L = dgLeggi().slice(-Math.floor(DG_MAX / 2));
      localStorage.setItem('tesseract.diag', JSON.stringify(DG_L));
    } catch (x) {}
  }
}
/* Toglie ciò che potrebbe identificare persone o dare accesso: email, chiavi e identificativi lunghi, numeri di telefono. */
function dgPulisci(s) {
  return String(s == null ? '' : s)
    .replace(/[^\s@]+@[^\s@]+/g, '[email]')
    .replace(/\+?\d[\d\s]{7,}\d/g, '[numero]')
    .replace(/[A-Za-z0-9_-]{16,}/g, m => '…' + m.slice(-4))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}
/* Livelli: i (informazione), a (avviso), e (errore). Area: avvio, google, drive, calendario, salvataggio, file, importazione, pagina, … */
function dg(a, l, m) {
  const L = dgLeggi();
  L.push({ t: Date.now(), s: DG_SES, l: l || 'i', a: String(a || ''), m: dgPulisci(m) });
  if (L.length > DG_MAX) L.splice(0, L.length - DG_MAX);
  if (!DG_T) DG_T = setTimeout(dgScrivi, 800);
}
function dgSvuota() {
  DG_L = [];
  dgScrivi();
}
function dgId(id) {
  id = String(id || '');
  return id ? (id.length > 4 ? '…' + id.slice(-4) : id) : 'nessuno';
}
/* Indirizzo di una richiesta a Google senza identificativi né valori dei parametri (solo i nomi, più `uploadType` e `alt`). */
function dgUrl(u) {
  try {
    const x = new URL(u),
      h = /upload/.test(x.pathname)
        ? 'drive-upload'
        : /drive/.test(x.pathname)
          ? 'drive'
          : /calendar/.test(x.pathname)
            ? 'calendario'
            : x.hostname.split('.')[0];
    const p = x.pathname
      .replace(/^\/(upload\/)?(drive\/v3|calendar\/v3)\/?/, '')
      .split('/')
      .map(s => (s.length >= 12 ? '…' + s.slice(-4) : s))
      .join('/');
    const q = [...x.searchParams.keys()]
      .filter((k, i, a) => a.indexOf(k) === i)
      .map(k => (k === 'uploadType' || k === 'alt' ? k + '=' + x.searchParams.get(k) : k))
      .join('&');
    return h + ' ' + p + (q ? '?' + q : '');
  } catch (e) {
    return 'richiesta';
  }
}
function dgSi(v) {
  return v ? 'sì' : 'no';
}
function dgStato() {
  try {
    return `stato ${G.stato}${G.fitt ? ' (dimostrativi)' : ''} · file ${G.fileName || 'nessuno'} ${dgId(G.fileId)} · origine ${G.origine || '—'} · sporco ${dgSi(G.sporco)} · pausa ${dgSi(G.pausa)} · errore ${dgSi(G.errSalva)} · tentativi ${G.tentativi || 0} · in corso ${dgSi(G.incorso)}`;
  } catch (e) {
    return 'stato non disponibile';
  }
}
function dgIndTesto() {
  try {
    return G.incorso
      ? 'Salvataggio…'
      : G.sporco
        ? G.errSalva
          ? 'Non salvato'
          : G.pausa
            ? 'Sospeso'
            : 'Da salvare'
        : 'Salvato';
  } catch (e) {
    return '';
  }
}
function dgFmt(t) {
  const d = new Date(t),
    z = n => String(n).padStart(2, '0');
  return `${z(d.getDate())}/${z(d.getMonth() + 1)} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`;
}
function dgRapporto(n) {
  const L = dgLeggi().slice(-(n || DG_RAPP)),
    z = v => String(v).padStart(2, '0'),
    d = new Date();
  let r = [];
  try {
    r.push(
      `Tesseract · rapporto diagnostico · v${SW_VER} (${SW_DATA}) · ${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`
    );
  } catch (e) {
    r.push('Tesseract · rapporto diagnostico');
  }
  r.push(
    `Dispositivo: ${dgPulisci(navigator.userAgent).slice(0, 180)} · schermo ${innerWidth}×${innerHeight} @${devicePixelRatio || 1} · in linea ${dgSi(navigator.onLine)} · lingua ${navigator.language || ''}`
  );
  r.push('Google e file: ' + dgStato() + ' · indicatore «' + dgIndTesto() + '»');
  try {
    r.push(
      `Dati: ${S.persone.length} fratelli · ${S.eventi.length} eventi in memoria · ${(S.storico || []).length} voci di storico · serie ${S.serie ? S.serie.fase || 'sì' : 'no'} · sessione ${DG_SES}`
    );
  } catch (e) {}
  r.push(
    `Ultime ${L.length} voci (dalla più vecchia; livello i = informazione, a = avviso, e = errore):`
  );
  let ses = '';
  L.forEach(x => {
    if (x.s !== ses) {
      ses = x.s;
      r.push(`— sessione ${ses}`);
    }
    r.push(`${dgFmt(x.t)} ${x.l} ${x.a}: ${x.m}`);
  });
  return r.join('\n');
}
function apriDiagnostica() {
  const t = dgRapporto();
  modale(
    `<h2>Rapporto per la segnalazione</h2><div class="mut" style="font-size:.82rem;line-height:1.5;margin-bottom:.6rem">Diario tecnico di questo dispositivo (ultime ${DG_MAX} voci): versione, stato del file e del salvataggio, richieste a Google con esito, errori. Non contiene nomi, email, telefoni, indirizzi né chiavi. Copialo e incollalo nella segnalazione.</div>
    <textarea id="dg-t" readonly rows="14" style="width:100%;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto" aria-label="Rapporto diagnostico">${esc(t)}</textarea>
    <div class="row" style="justify-content:space-between;margin-top:.8rem"><button class="btn" id="dg-sv" type="button" title="Cancella il diario di questo dispositivo">Svuota</button><span style="flex:1"></span><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="dg-sc" type="button">Scarica .txt</button><button class="btn pri" id="dg-cp" type="button">Copia il rapporto</button></div>`,
    h => {
      $('#dg-cp', h).addEventListener('click', async () => {
        const ta = $('#dg-t', h);
        try {
          await navigator.clipboard.writeText(ta.value);
          toast('Rapporto copiato: incollalo nella segnalazione.');
        } catch (e) {
          ta.focus();
          ta.select();
          try {
            document.execCommand('copy');
            toast('Rapporto copiato: incollalo nella segnalazione.');
          } catch (x) {
            toast('Copia non riuscita: seleziona il testo e copialo a mano.');
          }
        }
      });
      $('#dg-sc', h).addEventListener('click', () =>
        scarica('tesseract-rapporto.txt', $('#dg-t', h).value, 'text/plain;charset=utf-8')
      );
      $('#dg-sv', h).addEventListener('click', () => {
        dgSvuota();
        dg('pagina', 'i', 'diario svuotato');
        $('#dg-t', h).value = dgRapporto();
      });
    }
  );
}
/* ---- Agganci: le funzioni degli altri moduli vengono avvolte (stesso nome, stesso comportamento) ---- */
function dgAvvolgi(nome, f, prima, dopo) {
  return function (...a) {
    let ctx;
    try {
      ctx = prima ? prima(...a) : undefined;
    } catch (e) {}
    let r;
    try {
      r = f.apply(this, a);
    } catch (e) {
      dg(nome, 'e', 'eccezione: ' + ((e && e.message) || e));
      throw e;
    }
    if (r && typeof r.then === 'function')
      return r.then(
        v => {
          try {
            if (dopo) dopo(v, ctx, ...a);
          } catch (e) {}
          return v;
        },
        e => {
          dg(nome, 'e', 'errore: ' + (e && e.sess ? 'sessione scaduta' : (e && e.message) || e));
          throw e;
        }
      );
    try {
      if (dopo) dopo(r, ctx, ...a);
    } catch (e) {}
    return r;
  };
}
api = (f =>
  async function (url, opt) {
    const t0 = Date.now(),
      d = dgUrl(url),
      m = (opt && opt.method) || 'GET';
    try {
      const r = await f(url, opt);
      dg('google', 'i', `${m} ${d} → ok · ${Date.now() - t0} ms`);
      return r;
    } catch (e) {
      dg(
        'google',
        e && e.sess ? 'a' : 'e',
        `${m} ${d} → ${e && e.sess ? 'sessione scaduta' : (e && e.status ? e.status + ' ' : '') + ((e && e.message) || e)} · ${Date.now() - t0} ms`
      );
      throw e;
    }
  })(api);
salva = dgAvvolgi(
  'salvataggio',
  salva,
  modo => {
    const c = { m: modo, id: G.fileId, mod: G.fileMod, err: G.errSalva, p: G.pausa, sp: G.sporco };
    if (modo !== 'auto') dg('salvataggio', 'i', `richiesto «${modo}» · ${dgStato()}`);
    return c;
  },
  (v, c) => {
    if (!c) return;
    const cambio =
      c.id !== G.fileId || c.mod !== G.fileMod || c.err !== G.errSalva || c.p !== G.pausa;
    if (c.m === 'auto' && !cambio) return;
    dg(
      'salvataggio',
      G.errSalva ? 'e' : G.pausa ? 'a' : 'i',
      `«${c.m}» → ${G.errSalva ? 'non riuscito' : G.pausa ? 'sospeso' : c.mod !== G.fileMod || c.id !== G.fileId ? 'scritto' : 'nessuna scrittura'} · ${dgStato()}`
    );
  }
);
avviaGoogle = dgAvvolgi(
  'avvio',
  avviaGoogle,
  () => dg('avvio', 'i', 'accesso a Google: ricerca del file dati'),
  () => dg('avvio', 'i', `accesso completato · ${dgStato()} · ${S.persone.length} fratelli`)
);
caricaDaDrive = dgAvvolgi(
  'file',
  caricaDaDrive,
  f => dg('file', 'i', `apertura da Drive di «${f && f.name}» ${dgId(f && f.id)}`),
  () => dg('file', 'i', `aperto · ${S.persone.length} fratelli · ${dgStato()}`)
);
apriLocale = dgAvvolgi(
  'file',
  apriLocale,
  f =>
    dg(
      'file',
      'i',
      `apertura dal dispositivo di «${f && f.name}» (${(f && f.size) || 0} byte) · ${dgStato()}`
    ),
  () =>
    dg('file', 'i', `dopo l'apertura dal dispositivo · ${S.persone.length} fratelli · ${dgStato()}`)
);
applicaImport = dgAvvolgi(
  'importazione',
  applicaImport,
  (n, modo, cols) =>
    dg(
      'importazione',
      'i',
      `CSV/Excel «${modo}»: ${(n || []).length} righe, ${cols ? cols.size : 0} colonne riconosciute · prima ${S.persone.length} fratelli · ${dgStato()}`
    ),
  () => dg('importazione', 'i', `applicata · ${S.persone.length} fratelli · ${dgStato()}`)
);
riconciliaFile = dgAvvolgi(
  'file',
  riconciliaFile,
  l => dg('file', 'a', `più file dati nella cartella (${(l || []).length}): scelta richiesta`),
  f => dg('file', 'i', `scelto ${(f && f.name) || 'nessuno'} ${dgId(f && f.id)}`)
);
adottaFileComparso = dgAvvolgi(
  'file',
  adottaFileComparso,
  l =>
    dg(
      'file',
      'a',
      `file dati comparso su Drive (${(l || []).length}) mentre non era agganciato: salvataggio sospeso`
    ),
  () => dg('file', 'i', 'dopo il file comparso · ' + dgStato())
);
backupCrea = dgAvvolgi(
  'backup',
  backupCrea,
  s => ({ s }),
  (n, c) => dg('backup', 'i', `creato (${c && c.s})`)
);
ripristinaBackup = dgAvvolgi(
  'backup',
  ripristinaBackup,
  () => dg('backup', 'i', 'ripristino da backup richiesto'),
  () => dg('backup', 'i', 'dopo il ripristino · ' + dgStato())
);
caricaDemo = dgAvvolgi(
  'file',
  caricaDemo,
  () => {},
  r => {
    if (r) dg('file', 'i', `dati dimostrativi caricati (${S.persone.length} fratelli)`);
  }
);
salvaLocale = dgAvvolgi('file', salvaLocale, () =>
  dg('file', 'i', 'scaricamento del file sul dispositivo')
);
scaricaCopia = dgAvvolgi('file', scaricaCopia, () =>
  dg('file', 'i', '«Salva con nome sul dispositivo»')
);
integraRemoto = dgAvvolgi(
  'salvataggio',
  integraRemoto,
  () => dg('salvataggio', 'a', 'il file su Drive è cambiato da un altro dispositivo: fusione'),
  r => dg('salvataggio', 'i', 'fusione: ' + (r ? 'dati integrati' : 'nessun cambiamento'))
);
accedi = dgAvvolgi(
  'google',
  accedi,
  () => dg('google', 'i', 'accesso richiesto'),
  () => dg('google', 'i', "dopo l'accesso · " + dgStato())
);
esci = dgAvvolgi('google', esci, () => dg('google', 'i', 'uscita richiesta · ' + dgStato()));
apriDaDrive = dgAvvolgi('file', apriDaDrive, () =>
  dg('file', 'i', '«Apri da Drive» · ' + dgStato())
);
migraDrive = dgAvvolgi(
  'file',
  migraDrive,
  () => {},
  r => {
    if (r) dg('file', 'a', 'cartelle di Drive migrate alla struttura nuova');
  }
);
richiediToken = dgAvvolgi(
  'google',
  richiediToken,
  s => ({ s: !!s }),
  (v, c) => dg('google', 'i', `token ${c && c.s ? 'rinnovato in silenzio' : 'ottenuto'}`)
);
caricaStorico = dgAvvolgi(
  'calendario',
  caricaStorico,
  () => {},
  () => dg('calendario', 'i', `eventi letti dal calendario · ${S.eventi.length} in memoria`)
);
errore = (f =>
  function (e) {
    dg(
      'pagina',
      e && e.sess ? 'a' : 'e',
      'messaggio di errore: ' + (e && e.sess ? 'sessione Google scaduta' : (e && e.message) || e)
    );
    return f(e);
  })(errore);
avviso = (f =>
  function (id, o) {
    try {
      const p = AVV.get(id);
      if (o && (!p || p.liv !== o.liv))
        dg(
          'avviso',
          o.liv === 'err' ? 'e' : o.liv === 'avv' ? 'a' : 'i',
          `«${id}» (${o.liv || 'info'})`
        );
      else if (!o && p) dg('avviso', 'i', `«${id}» tolto`);
    } catch (e) {}
    return f(id, o);
  })(avviso);
aggiornaIndicatore = (f =>
  function () {
    const r = f();
    const t = dgIndTesto();
    if (t !== DG_IND) {
      if (DG_IND || t !== 'Salvato')
        dg(
          'indicatore',
          t === 'Non salvato' ? 'e' : t === 'Sospeso' ? 'a' : 'i',
          `${DG_IND || '—'} → ${t}`
        );
      DG_IND = t;
    }
    return r;
  })(aggiornaIndicatore);
window.addEventListener('error', e =>
  dg(
    'pagina',
    'e',
    `errore: ${e.message || e} (${String(e.filename || '')
      .split('/')
      .pop()}:${e.lineno || 0}:${e.colno || 0})`
  )
);
window.addEventListener('unhandledrejection', e => {
  const r = e.reason;
  dg(
    'pagina',
    'e',
    'promessa rifiutata: ' + (r && r.sess ? 'sessione scaduta' : (r && r.message) || r)
  );
});
window.addEventListener('online', () => dg('rete', 'i', 'in linea'));
window.addEventListener('offline', () => dg('rete', 'a', 'fuori linea'));
document.addEventListener('visibilitychange', () => {
  dg('pagina', 'i', document.hidden ? 'pagina nascosta' : 'pagina di nuovo visibile');
  if (document.hidden) dgScrivi();
});
window.addEventListener('pagehide', dgScrivi);
dg(
  'avvio',
  'i',
  'pagina aperta · ' +
    (typeof location !== 'undefined'
      ? location.protocol + '//' + location.host + location.pathname
      : '') +
    (location.search ? ' (con parametri)' : '')
);
