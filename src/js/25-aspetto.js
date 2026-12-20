/* ---- Aspetto: temi e font ---- */
const TEMI = [
  ['chiaro', 'Chiaro'],
  ['scuro', 'Scuro'],
  ['pergamena', 'Pergamena verde'],
  ['pergamena_r', 'Pergamena rossa'],
  ['pergamena_b', 'Pergamena blu'],
  ['scriptorium', 'Scriptorium']
];
const FONTS = [
  ['sistema', 'Sistema', 'Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'],
  ['segoe', 'Segoe UI', '"Segoe UI",system-ui,sans-serif'],
  ['roboto', 'Roboto', 'Roboto,system-ui,sans-serif'],
  ['verdana', 'Verdana', 'Verdana,Geneva,sans-serif'],
  ['tahoma', 'Tahoma', 'Tahoma,Geneva,sans-serif'],
  ['trebuchet', 'Trebuchet MS', '"Trebuchet MS",sans-serif'],
  ['georgia', 'Georgia', 'Georgia,"Times New Roman",serif'],
  ['palatino', 'Palatino', '"Palatino Linotype",Palatino,"Book Antiqua",serif'],
  ['cambria', 'Cambria', 'Cambria,Georgia,serif'],
  ['garamond', 'Garamond', 'Garamond,"EB Garamond",serif'],
  ['mono', 'Monospazio', 'ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace']
];
const cvx = document.createElement('canvas').getContext('2d');
const TXTF = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
const largF = st => {
  cvx.font = `100px ${st}`;
  return cvx.measureText(TXTF).width;
};
const fontPresente = f => {
  if (f[0] === 'sistema' || f[0] === 'mono') return true;
  const n = f[2].split(',')[0];
  return largF(`${n},monospace`) !== largF('monospace') || largF(`${n},serif`) !== largF('serif');
};
/* Ogni font è scalato in modo che la larghezza media dei caratteri coincida con quella del font di sistema: a parità di impostazione il testo ha la stessa grandezza apparente. */
const fattoreFont = f => {
  if (f[0] === 'sistema') return 1;
  const w = largF(f[2]);
  return w ? Math.max(0.8, Math.min(1.25, largF(FONTS[0][2]) / w)) : 1;
};
let FONTD = null;
const fontDisp = () => FONTD || (FONTD = FONTS.filter(fontPresente));
function applicaAspetto() {
  const r = document.documentElement,
    f = fontDisp().find(x => x[0] === S.impost.font) || FONTS[0];
  if (!TEMI.some(t => t[0] === S.impost.tema)) S.impost.tema = 'chiaro';
  {
    const T = S.impost.tema;
    r.dataset.tema = T.startsWith('pergamena') ? 'pergamena' : T;
    r.dataset.pv = T === 'pergamena_r' ? 'rossa' : T === 'pergamena_b' ? 'blu' : 'verde';
  }
  r.dataset.tex = TEX ? '1' : '0';
  {
    const ct = $('#i-tex');
    if (ct) ct.checked = TEX;
  }
  r.style.setProperty('--ff', f[2]);
  r.style.setProperty('--fscale', fattoreFont(f).toFixed(4));
  const vt = $('#v-tema'),
    vf = $('#v-font');
  if (vt) vt.textContent = (TEMI.find(t => t[0] === S.impost.tema) || [0, S.impost.tema])[1];
  if (vf) vf.textContent = f[1];
  const st = $('#i-tema'),
    sf = $('#i-font');
  if (st) st.value = S.impost.tema;
  if (sf) sf.value = f[0];
  requestAnimationFrame(() => {
    updSB();
    Mappa.ridim();
  });
}
function costruisciAspetto() {
  $('#i-tema').innerHTML = TEMI.map(t => `<option value="${t[0]}">${t[1]}</option>`).join('');
  $('#i-font').innerHTML = fontDisp()
    .map(
      f => `<option value="${f[0]}" style="font-family:${f[2].replace(/"/g, "'")}">${f[1]}</option>`
    )
    .join('');
}
$('#i-tex').addEventListener('change', e => {
  TEX = e.target.checked;
  LS.s('tex', TEX);
  applicaAspetto();
});
$('#i-tema').addEventListener('change', e => {
  S.impost.tema = e.target.value;
  salvaImp(false);
  applicaAspetto();
});
$('#i-font').addEventListener('change', e => {
  S.impost.font = e.target.value;
  salvaImp(false);
  applicaAspetto();
});
const GIORNI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
function incT(k) {
  const a = incNome('sab'),
    b = incNome('mar');
  return {
    dispS: 'Disp. ' + a,
    dispM: 'Disp. ' + b,
    'sub-sab': 'un solo gruppo · ' + a,
    'sub-mar': 'gruppi delle case · ' + b,
    'fonte-tutti': a + ' e ' + b,
    'fonte-sab': 'Solo ' + a,
    'fonte-mar': 'Solo ' + b,
    'ab-sab': a,
    'ab-mar': b,
    dsp: b,
    dsp2: b,
    dss2: a
  }[k];
}
function aggInc(rendi) {
  const a = incNome('sab'),
    b = incNome('mar');
  FLAGS.find(f => f[0] === 'dispS')[1] = 'Disponibile per «' + a + '»';
  FLAGS.find(f => f[0] === 'dispM')[1] = 'Disponibile per «' + b + '»';
  COLT.dispS = 'Disponibile per «' + a + '»';
  COLT.dispM = 'Disponibile per «' + b + '»';
  COLM.dispS[1] = incCol('sab');
  COLM.dispM[1] = incCol('mar');
  const s1 = $('#i-dS text'),
    s2 = $('#i-dM text');
  if (s1) s1.textContent = incSig('sab');
  if (s2) s2.textContent = incSig('mar');
  $$('[data-inc]').forEach(el => {
    const x = incT(el.dataset.inc);
    if (x != null) el.textContent = x;
  });
  srtDesc();
  if (rendi) {
    rendiFratelli();
    rendiDettaglio();
    aggRiep();
    if (S.board.sab) rendiBoard('sab');
    if (S.board.mar) rendiBoard('mar');
  }
}
function leggiInc() {
  S.impost.inc = normInc({
    sab: { nome: $('#i-ns').value, dow: $('#i-ds').value },
    mar: { nome: $('#i-nmar').value, dow: $('#i-dm').value }
  });
}
['#i-ds', '#i-dm'].forEach(s => {
  $(s).innerHTML = GIORNI.map((g, i) => `<option value="${i}">${g}</option>`).join('');
});
['#i-ns', '#i-ds', '#i-nmar', '#i-dm'].forEach(s =>
  $(s).addEventListener('change', () => {
    leggiInc();
    salvaImp();
    rendiImp();
    aggInc(true);
  })
);
const FMTD = {
  esteso:
    'Un nome per riga: «Gruppo 1», poi «- Paola [ref.]», «- Marco e Anna», «- Luca C.»… Solo i nomi, con le lettere del cognome puntate quando servono a distinguere. Il referente è il primo nome, seguito da «[ref.]». Il formato si può cambiare anche per il singolo evento.',
  compatto:
    'Tutti i nomi del gruppo sulla stessa riga, utile con molti gruppi: «Gruppo 1: Paola [ref.], Marco e Anna, Luca C., …», con una riga vuota tra un gruppo e il successivo. Il referente è il primo nome, seguito da «[ref.]». Il formato si può cambiare anche per il singolo evento.'
};
function impColl() {
  const P = $('#p-impostazioni'),
    cs = $$('.impgrid>.card', P);
  let st = LS.g('impColl', null);
  if (!Array.isArray(st)) st = innerWidth <= 760 ? cs.map((_, i) => i).slice(1) : [];
  cs.forEach((c, i) => {
    c.classList.toggle('coll', st.includes(i));
    const h = c.querySelector(':scope>h2');
    if (h) {
      h.tabIndex = 0;
      h.setAttribute('role', 'button');
      h.setAttribute('aria-expanded', String(!c.classList.contains('coll')));
    }
  });
}
function impTogli(h) {
  const c = h.parentElement,
    cs = $$('.impgrid>.card'),
    i = cs.indexOf(c);
  c.classList.toggle('coll');
  h.setAttribute('aria-expanded', String(!c.classList.contains('coll')));
  LS.s(
    'impColl',
    cs.map((x, j) => (x.classList.contains('coll') ? j : -1)).filter(j => j >= 0)
  );
}
$('#p-impostazioni').addEventListener('click', e => {
  const h = e.target.closest('.impgrid>.card>h2');
  if (h) impTogli(h);
});
$('#p-impostazioni').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.impgrid>.card>h2')) {
    e.preventDefault();
    impTogli(e.target);
  }
});
function aggFmt() {
  const v = S.impost.descFmt === 'compatto' ? 'compatto' : 'esteso';
  $$('#i-fmt button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  $('#i-fmt-d').textContent = FMTD[v];
}
/* v0.93: nome breve e nome di coppia nei testi pubblicati */
$('#i-nbr').addEventListener('change', e => {
  S.impost.nomiBrevi = e.target.checked;
  salvaImp();
});
$('#i-fmt').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  S.impost.descFmt = b.dataset.v;
  salvaImp();
  aggFmt();
});
function rendiImp() {
  aggFmt();
  $('#i-nbr').checked = S.impost.nomiBrevi !== false;
  impColl();
  $('#i-ns').value = incNome('sab');
  $('#i-nmar').value = incNome('mar');
  $('#i-ds').value = incDow('sab');
  $('#i-dm').value = incDow('mar');
  $('#i-os').value = S.impost.orari.sab;
  $('#i-om').value = S.impost.orari.mar;
  rendiFileImp();
  rendiAccountImp();
  try {
    dsAggImp();
  } catch (e) {}
  try {
    portImpInit();
    rendiPortaleImp();
  } catch (e) {}
  rendiUsoImp();
}
$('#i-os').addEventListener('change', e => {
  S.impost.orari.sab = e.target.value;
  salvaImp();
});
$('#i-om').addEventListener('change', e => {
  S.impost.orari.mar = e.target.value;
  salvaImp();
});
