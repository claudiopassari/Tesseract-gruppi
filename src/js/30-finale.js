/* ---- v0.98: abbinamenti a livelli, indipendenti fra Eucaristia e Parola ---- */
(function () {
  const ABB_D = [
    'Spento: i gruppi non tengono conto di chi ha già preparato insieme. Il sorteggio resta del tutto casuale.',
    'Normale: dopo il sorteggio scambia qualche fratello per mettere insieme chi ha preparato meno insieme nel tempo di riferimento. Vantaggi: in un tempo ragionevole ognuno prepara con quasi tutti. Limiti: il sorteggio è un po’ meno casuale.',
    'Forte: fa molti più scambi e copre quasi tutte le coppie di famiglie. Vantaggi: la copertura più ampia. Limiti: i gruppi diventano prevedibili, perché chi ha già preparato insieme quasi non si ritrova.'
  ];
  ['s', 'm'].forEach(p => {
    const seg = $('#' + p + '-abb'),
      agg = () => {
        const v = segLiv('#' + p + '-abb'),
          d = $('#' + p + '-abb-d');
        $('#' + p + '-abb-opz').hidden = !v;
        if (d) d.textContent = ABB_D[v];
      };
    seg.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('#' + p + '-abb button').forEach(x => x.classList.toggle('on', x === b));
      agg();
      aggIxD();
      aggMar();
    });
    ['fonte', 'fr'].forEach(k =>
      $('#' + p + '-' + k).addEventListener('change', () => {
        aggIxD();
        aggMar();
      })
    );
    agg();
  });
})();
/* ---- v0.98.1: «Predefiniti»: opzioni del gruppo unico e della distribuzione come al primo avvio ---- */
function predefinitiSorteggio() {
  const ev = (x, t) => x.dispatchEvent(new Event(t, { bubbles: true }));
  ['#par-sab', '#par-mar'].forEach(p => {
    $$(p + ' input').forEach(x => {
      if (x.type === 'checkbox' || x.type === 'radio') {
        if (x.checked === x.defaultChecked) return;
        x.checked = x.defaultChecked;
        ev(x, 'change');
      } else if (x.value !== x.defaultValue) {
        x.value = x.defaultValue;
        ev(x, 'input');
        ev(x, 'change');
      }
    });
    $$(p + ' select').forEach(x => {
      const i = Math.max(
        0,
        [...x.options].findIndex(o => o.defaultSelected)
      );
      if (x.selectedIndex === i) return;
      x.selectedIndex = i;
      ev(x, 'change');
    });
  });
  SEG0.forEach((v, id) => {
    const b = $('#' + id + ' [data-v="' + v + '"]');
    if (b && !b.classList.contains('on')) b.click();
  });
  aggIxD();
  aggMar();
  toast('Opzioni del sorteggio riportate ai valori predefiniti.');
}
$$('[data-pdef]').forEach(b => b.addEventListener('click', predefinitiSorteggio));
/* ---- v0.68.1: «Almeno un ruolo per gruppo», ruoli condivisi fra Gruppo unico e Distribuzione (come le altre opzioni dei vincoli) ---- */
(function () {
  const P = ['s', 'm'];
  P.forEach(p => {
    $('#' + p + '-ruo-opz').innerHTML = ruoliFam()
      .map(
        ([k, pl, , rs, d]) =>
          `<label class="tg"><input type="checkbox" data-ruo="${k}"><span>${pl}${rs.length > 1 ? `<small>${d}</small>` : ''}</span></label>`
      )
      .join('');
  });
  const agg = () => {
    P.forEach(p => {
      $('#' + p + '-ruo-opz').hidden = !$('#' + p + '-ruo').checked;
    });
    aggMar();
    if (S.mode === 'sab' && S.board.sab) rendiBoard('sab');
  };
  P.forEach(p => {
    const q = p === 's' ? 'm' : 's';
    $('#' + p + '-ruo').addEventListener('change', e => {
      $('#' + q + '-ruo').checked = e.target.checked;
      agg();
    });
    $('#' + p + '-ruo-opz').addEventListener('change', e => {
      const x = e.target.closest('input[data-ruo]');
      if (!x) return;
      const y = $('#' + q + '-ruo-opz input[data-ruo="' + x.dataset.ruo + '"]');
      if (y) y.checked = x.checked;
      agg();
    });
  });
})();
aggInc();
(function () {
  const bx = document.getElementById('mapbox');
  if (!bx) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'm-full';
  b.className = 'mfsb';
  const EXP =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    CHI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const set = on => {
    bx.classList.toggle('mfull', on);
    b.innerHTML = on ? CHI : EXP;
    const t = on ? 'Esci dallo schermo intero' : 'Mappa a schermo intero';
    b.title = t;
    b.setAttribute('aria-label', t);
    setTimeout(() => {
      try {
        Mappa.ridim();
      } catch (e) {}
    }, 80);
  };
  b.addEventListener('click', () => set(!bx.classList.contains('mfull')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && bx.classList.contains('mfull')) set(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1000 && bx.classList.contains('mfull')) set(false);
  });
  bx.appendChild(b);
  set(false);
})();
window.__tesseract = {
  modale,
  chiudiHost,
  dg,
  dgRapporto,
  dgPulisci,
  dgLeggi,
  dgScrivi,
  dgSvuota,
  apriDiagnostica,
  DG_MAX,
  uk,
  unitLabel,
  hk,
  attiva,
  pesoGiri,
  pesoParam,
  coprepPesi,
  stCambiato,
  criteri,
  ruoliFam,
  ruoliSel,
  haFam,
  GQ,
  geoScan,
  geoParti,
  geoCitta,
  geoMilano,
  geoMiVia,
  geoMiDentro,
  geocodifica,
  geoRiprendi,
  geocodificaMancanti,
  acConCivico,
  acScegli,
  acMostra,
  normNum,
  dialogoModulo,
  istruzioniModulo,
  scaricaModulo,
  promemoriaCopia,
  apriRaccoltaDati,
  apriPrecompilato,
  libPdf,
  modificato,
  sincronizza,
  integraRemoto,
  mergeVal,
  unisciLista,
  backupMensile,
  apriEvento,
  controlloVuote,
  normP,
  riindicizza,
  pdx,
  parseFigli,
  dlgPersona,
  apriRecupero,
  riconciliaFile,
  backupLista,
  ripristinaBackup,
  proponiBackup,
  adottaFileComparso,
  cercaSez,
  cercaMog,
  DEF_CART,
  migraDrive,
  cartella,
  importaModuli,
  leggiModulo,
  applicaVoce,
  MODULO_HTML: () => MODULO_HTML,
  avviaGoogle,
  caricaDaDrive,
  fileDati,
  backupMensile,
  backupSicurezza,
  backupManuale,
  apriLocale,
  pianificaAuto,
  testoStruttura,
  analizzaTesto,
  separaNome,
  apriSeparaNomi,
  nomiDaSeparare,
  recParse,
  recRisolvi,
  recIX,
  estraiRisposta,
  impColl,
  caricaDemo,
  init,
  caricaDati,
  costruisciUnita,
  testoStruttura,
  strutturaDaBoard,
  normStorico /* v0.90 */,
  gruppiEvento,
  daG,
  perG,
  etaP,
  aHtml,
  daHtml,
  genSab,
  genMar,
  integrita,
  simula,
  verifica,
  riepilogo,
  motivoNo,
  statoCiclo,
  parSab,
  parMar,
  info,
  S,
  G,
  sorteggia,
  mostra,
  rendiFratelli,
  tbNorm,
  apriPdfElenco,
  Mappa,
  indiceCas,
  csvLeggi,
  csvLeggiRighe,
  xlsxElenco,
  xlsxRighe,
  csvEsporta,
  valoriElenco,
  ruoliDa,
  livDa,
  applicaImport,
  salva,
  contenuto,
  famiglie,
  rendiMapLista,
  annullaDati,
  ripetiDati,
  filt,
  vista,
  applicaPreset,
  comprimi,
  ultimePrep,
  apriRegistro,
  applicaAspetto,
  fontDisp,
  fattoreFont,
  leggiICS,
  costruisciICS,
  apriCiclo,
  discCiclo,
  aggRiep,
  aggInc,
  normInc,
  sessoOk,
  coppieStessoSesso,
  LIV,
  normEmail,
  emailOk,
  testoContatto,
  completezza,
  complOpz,
  apriCompletezza,
  complTesto,
  aggiornaCompl,
  impostaSesso,
  notaBackup,
  bkDaLista,
  statoFile,
  GLOSSARIO,
  rendiFileImp,
  colDa,
  verificaAggancio,
  risolviAggancio,
  rinominaFile,
  statoInd,
  nomeFile,
  cartellaAzzera,
  datiFile,
  bozzaApri,
  bozzaTorna,
  bozzaSostituisci,
  bozzaOffri,
  bozzaScarica,
  backupRotazione,
  nomeBackup,
  bkTipo,
  tipoBk,
  backupCrea
};
