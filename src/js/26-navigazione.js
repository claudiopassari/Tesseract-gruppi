/* ================= Navigazione, vista, tastiera ================= */
const TAB = [
  'dashboard',
  'fratelli',
  'mappa',
  'sorteggio',
  'calendario',
  'abbinamenti',
  'impostazioni'
];
const TIT = {
  dashboard: ['Dashboard', "La comunità a colpo d'occhio"],
  fratelli: ['Elenco', 'Anagrafica della comunità'],
  mappa: ['Mappa', 'Dove abitano i fratelli'],
  sorteggio: ['Sorteggio', 'Composizione dei gruppi'],
  calendario: ['Calendario', 'Eventi della comunità'],
  abbinamenti: ['Abbinamenti', 'Quante volte i fratelli hanno preparato insieme (dalla Dashboard)'],
  impostazioni: ['Impostazioni', 'Account, file, calendario e aspetto']
};
function rinfresca() {
  rendiFratelli();
  rendiDettaglio();
  if (S.tab === 'dashboard') dsRendi();
  if (S.tab === 'sorteggio') {
    rendiBoard('sab');
    rendiBoard('mar');
  }
  aggIxD();
}
document.body.classList.toggle('avanz', false);
let ixT = 0;
function aggCas() {
  const m = S.mode,
    b = $('#ix-' + m);
  if (!b || S.tab !== 'sorteggio') return;
  let r;
  try {
    r = simula(m, 400, 250);
  } catch (e) {
    return;
  }
  const v = r.indice;
  b.querySelector('b').textContent = v == null ? '\u2014' : v + '/100';
  b.dataset.f = v == null ? '' : v >= 70 ? 'a' : v >= 40 ? 'm' : 'b';
}
const aggIxD = () => {
  clearTimeout(ixT);
  ixT = setTimeout(() => {
    aggRiep();
    aggCas();
  }, 120);
};
$('#par-sab').addEventListener('input', aggIxD);
$('#par-sab').addEventListener('change', aggIxD);
function mostra(t) {
  S.tab = t;
  usoConta('v.' + t);
  if (t === 'impostazioni') rendiUsoImp();
  chiudiPop();
  TAB.forEach(k => {
    $('#p-' + k).hidden = k !== t;
  });
  $$('.nv').forEach(b => {
    if (b.dataset.tab === t) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('#titolo').textContent = TIT[t][0];
  $('#sottotitolo').textContent = TIT[t][1];
  if (t === 'mappa')
    requestAnimationFrame(() => {
      Mappa.mostra();
    });
  if (t === 'sorteggio') {
    rendiBoard(S.mode);
    aggIxD();
    if (S.bzVista) bozzePagRendi();
  }
  if (t === 'fratelli') {
    filt.keep.clear();
    rendiFratelli();
    rendiDettaglio();
  }
  if (t === 'calendario') rendiCal();
  if (t === 'abbinamenti') window.__abb.rendi();
  if (t === 'dashboard') dsRendi();
  $('#content').classList.toggle('fill', t !== 'impostazioni' && t !== 'dashboard');
  $('#content').classList.toggle('psrt', t === 'sorteggio');
  $('#content').classList.toggle(
    'pfill',
    t === 'calendario' || t === 'fratelli' || t === 'abbinamenti'
  );
  $('#content').scrollTop = 0;
  requestAnimationFrame(updSB);
  aggInfo();
}
$('#rail').addEventListener('click', e => {
  const b = e.target.closest('.nv');
  if (b) mostra(b.dataset.tab);
});
let zoom = 1;
function setZoom(z) {
  zoom = Math.min(1.8, Math.max(0.6, z));
  document.documentElement.style.setProperty('--zoom', zoom);
  requestAnimationFrame(() => {
    updSB();
    Mappa.ridim();
  });
}
document.addEventListener('click', e => {
  if (!e.target.closest('.vm')) {
    $('#menu-file').hidden = true;
  }
});
/* v0.99.1: righe, scheda e barra laterale come selettori a due voci (C01, N06): la voce accesa segue lo stato reale. */
function aggVista() {
  const st = {
    densita: document.body.classList.contains('compatta') ? '1' : '0',
    dettaglio: $('#split-fr').classList.contains('coll') ? '1' : '0',
    barra: $('#app').classList.contains('wide') ? '1' : '0'
  };
  $$('#menu-vista [data-v]').forEach(b => {
    const on = st[b.dataset.cmd] === b.dataset.v;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
$('#menu-vista').addEventListener('click', e => {
  const b = e.target.closest('[data-cmd]');
  if (!b) return;
  if (b.dataset.v != null && b.classList.contains('on')) return;
  vistaCmd(b);
  aggVista();
});
function vistaCmd(b) {
  switch (b.dataset.cmd) {
    case 'zoom+':
      setZoom(zoom * 1.1);
      break;
    case 'zoom-':
      setZoom(zoom / 1.1);
      break;
    case 'zoom0':
      setZoom(1);
      break;
    case 'tema': {
      const i = TEMI.findIndex(t => t[0] === S.impost.tema);
      S.impost.tema = TEMI[(i + 1) % TEMI.length][0];
      salvaImp(false);
      applicaAspetto();
      break;
    }
    case 'font': {
      const l = fontDisp(),
        i = l.findIndex(f => f[0] === S.impost.font);
      S.impost.font = l[(i + 1) % l.length][0];
      salvaImp(false);
      applicaAspetto();
      break;
    }
    case 'densita': {
      document.body.classList.toggle('compatta');
      requestAnimationFrame(updSB);
      break;
    }
    case 'dettaglio': {
      if (innerWidth <= 1000) pannelloOv(!$('#detail').classList.contains('ov'));
      else comprimi();
      break;
    }
    case 'barra': {
      const w = $('#app').classList.toggle('wide');
      LS.s('barra', w);
      setTimeout(() => Mappa.ridim(), 200);
      break;
    }
  }
}
$('#viewport').addEventListener(
  'wheel',
  e => {
    if (e.ctrlKey) {
      e.preventDefault();
      setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    }
  },
  { passive: false }
);
document.addEventListener('keydown', e => {
  const m = {
    F1: 'dashboard',
    F2: 'fratelli',
    F3: 'mappa',
    F4: 'sorteggio',
    F6: 'calendario',
    F10: 'abbinamenti',
    F8: 'impostazioni'
  };
  if (m[e.key]) {
    e.preventDefault();
    chiudiHost();
    mostra(m[e.key]);
    return;
  }
  if (e.key === 'F9') {
    e.preventDefault();
    if (S.tab === 'sorteggio' && !S.bzVista) sorteggia();
    return;
  }
  if (e.key === 'F7') {
    e.preventDefault();
    if (S.tab === 'sorteggio' && !S.bzVista) apriSostituisci();
    return;
  }
  if (e.key === 'Escape') {
    if (S.cal.sel && S.tab === 'calendario' && !$('#host').firstElementChild) {
      S.cal.sel = null;
      rendiCal();
      return;
    }
    chiudiPop();
    chiudiHost();
    $('#menu-file').hidden = true;
    if (!$('#m-luomod').hidden) {
      $('#m-luomod-ok').click();
    }
    chiudiPanFiltri();
    pannelloOv(false);
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (e.shiftKey) salvaConNome();
    else salva('sov');
    return;
  }
  if (
    S.tab !== 'sorteggio' &&
    (e.ctrlKey || e.metaKey) &&
    !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')
  ) {
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) {
      e.preventDefault();
      annullaDati();
      return;
    }
    if (k === 'y' || (k === 'z' && e.shiftKey)) {
      e.preventDefault();
      ripetiDati();
      return;
    }
  }
  if (
    S.tab === 'sorteggio' &&
    (e.ctrlKey || e.metaKey) &&
    !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')
  ) {
    if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      annulla(S.mode);
    } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
      e.preventDefault();
      ripeti(S.mode);
    }
  }
});

/* ---- Menu File, indicatore, scorrimento orizzontale tra le schede ---- */
$('#btn-file').addEventListener('click', e => {
  e.stopPropagation();
  const m = $('#menu-file');
  m.hidden = !m.hidden;
});
$('#btn-salva').addEventListener('click', () => salva('sov'));
$('#menu-file').addEventListener('click', e => {
  const b = e.target.closest('[data-fc]');
  if (!b) return;
  $('#menu-file').hidden = true;
  const c = b.dataset.fc;
  if (c === 'sov') salva('sov');
  else if (c === 'bk') backupManuale();
  else if (c === 'diag') apriDiagnostica();
  else if (c === 'drive') {
    if (G.stato !== 'google') toast('Accedere con Google per aprire i file da Drive.');
    else apriDaDrive();
  } else if (c === 'recupera') {
    if (G.stato !== 'google') toast('Accedere con Google per recuperare i backup da Drive.');
    else apriRecupero();
  } else if (c === 'loc') $('#file-in').click();
  else if (c === 'copia') scaricaCopia();
  else if (c === 'log') apriRegistro();
});
$('#file-in').addEventListener('change', e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) apriLocale(f);
});
$('#ind').addEventListener('click', () => salva('sov'));
(() => {
  let x0 = 0,
    y0 = 0,
    att = false,
    sw = false;
  const giu = e => {
    if (e.pointerType === 'mouse' || e.target.closest('.vm,.ind')) return;
    x0 = e.clientX;
    y0 = e.clientY;
    att = true;
  };
  const su = e => {
    if (!att) return;
    att = false;
    const dx = e.clientX - x0,
      dy = e.clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      const i = TAB.indexOf(S.tab) + (dx < 0 ? 1 : -1);
      if (i >= 0 && i < TAB.length) {
        sw = true;
        setTimeout(() => {
          sw = false;
        }, 400);
        mostra(TAB[i]);
      }
    }
  };
  [$('#rail'), $('.bar')].forEach(n => {
    n.addEventListener('pointerdown', giu);
    n.addEventListener('pointerup', su);
    n.addEventListener('pointercancel', () => {
      att = false;
    });
  });
  document.addEventListener(
    'click',
    e => {
      if (sw) {
        e.stopPropagation();
        e.preventDefault();
        sw = false;
      }
    },
    true
  );
})();
/* ---- Informazioni: revisione del software ---- */
/* v0.59: glossario unico. Le etichette dell'interfaccia usano questi termini; i nomi interni (forza, escludi, dispS, ...) non cambiano. */
const GLOSSARIO = [
  ['Fratello', "Ogni fratello dell'elenco della comunità (fratello o sorella)."],
  [
    'Famiglia',
    "Un fratello singolo oppure una coppia: nell'elenco è una riga, nei sorteggi un'unità che non si separa."
  ],
  [
    'Referente',
    'Il fratello che guida un gruppo. Nel testo degli eventi è il primo nome del gruppo, seguito da «[ref.]».'
  ],
  ['Idoneo come referente', 'Fratello che può fare da referente di un gruppo.'],
  ['Gruppo unico', 'Sorteggio di un solo gruppo, ad esempio per una preparazione.'],
  ['Distribuzione', 'Sorteggio che divide i fratelli in più gruppi, uno per casa.'],
  ['Sempre incluso', 'Il fratello entra in ogni sorteggio, se rispetta gli altri vincoli.'],
  ['Sempre escluso', 'Il fratello non viene mai sorteggiato.'],
  [
    'Ciclo di preparazione',
    'Periodo in cui i fratelli preparano a turno: chi ha già preparato è «Preparato nel ciclo»; quando tutti hanno preparato, il ciclo ricomincia.'
  ],
  [
    'Marcatura',
    'Segnare come «Preparato nel ciclo» i fratelli di un sorteggio unico. Avviene solo alla pubblicazione nel calendario, insieme a essa e dopo conferma.'
  ],
  [
    'Storico delle pubblicazioni',
    'Elenco degli eventi pubblicati dal programma, con composizione e marcatura: alimenta gli Abbinamenti e il contatore delle preparazioni.'
  ],
  [
    'Frequenza',
    'Quanto spesso il fratello partecipa: assiduo, regolare, saltuario, occasionale; «Ha lasciato» e «Salito al Padre» lo escludono dai sorteggi.'
  ]
];
$('#btn-info').addEventListener('click', () =>
  modale(
    `<div class="row" style="margin-bottom:.8rem">${LOGO}<div><h2 style="margin:0">Tesseract</h2><div class="mut" style="font-size:.85rem">Versione ${SW_VER} · ${SW_DATA}</div></div></div>
  <p style="margin:.3rem 0 .7rem;line-height:1.5">Gestione dei fratelli della comunità: elenco, mappa, sorteggio dei gruppi e calendario.</p>
  <p style="margin:.3rem 0 .7rem;line-height:1.5"><b>Autore:</b> Claudio Passari</p>
  <p id="inf-contatti" style="margin:.3rem 0 1rem;line-height:1.5"><b>Contatti e sostegno</b><br>Per domande o suggerimenti, scrivimi a <a href="mailto:passari.lab@gmail.com" style="color:inherit;text-decoration:underline">passari.lab@gmail.com</a>. Puoi contattarmi anche se desideri sostenere il mio lavoro con un contributo volontario. Mi aiuterai a migliorare il programma e a sviluppare altri software. Non posso garantire una risposta o assistenza. Il contributo non dà diritto a servizi o vantaggi.</p>
  <details class="glos" id="inf-glos"><summary>Glossario</summary><dl>${GLOSSARIO.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></details>
  <p class="mut" style="margin:.3rem 0 1rem;font-size:.8rem;line-height:1.5"><b>Riservatezza e diritti.</b> © 2026 Claudio Passari. Tutti i diritti riservati. Il codice è visibile perché pubblicato, ma non è concesso in licenza: senza il permesso scritto dell'autore sono vietati copia, modifica, ridistribuzione, pubblicazione altrove, vendita e uso commerciale, interamente o in parte. L'uso è gratuito, come programma, per le comunità e i responsabili autorizzati dall'autore, ed è revocabile. I dati restano nel Drive di chi accede: l'autore non li raccoglie e non vi ha accesso; chi usa il programma è responsabile dei dati che vi inserisce. Il programma è fornito «così com'è».</p>
  <p class="mut" id="inf-terzi" style="margin:.3rem 0 1rem;font-size:.8rem;line-height:1.5"><b>Componenti di terzi.</b> Incorporati nel programma: jsPDF 4.2.1 (© 2010-2025 James Hall, yWorks GmbH e altri) e jspdf-autotable 5.0.9 (© 2014 Simon Bengtsson), con licenza MIT: il software è fornito «così com'è», senza garanzie; l'avviso di copyright e di licenza va conservato in ogni copia. Caricati dalla rete solo per la mappa: MapLibre GL JS (licenza BSD-3-Clause) e Leaflet (licenza BSD-2-Clause). Testi completi delle licenze nella cartella <code>vendor/</code> del repository.</p>
  <div class="row" style="justify-content:flex-end"><button class="btn pri" id="inf-ok" type="button">Chiudi</button></div>`,
    h => {
      $('#inf-ok', h).addEventListener('click', chiudiHost);
    }
  )
);
/* ---- Barra di scorrimento con maniglie (scorrimento + zoom) ---- */
const content = $('#content'),
  sb = $('#sb'),
  thumb = $('#thumb');
/* v0.65.1: le pagine che non scorrono (tutte tranne Impostazioni) tornano in cima se qualcosa le sposta (focus, scorrimento programmatico): senza, barre e intestazioni restano fuori vista. */
/* Solo dove la pagina a riempimento è attiva (CSS, oltre 1000 px): sul telefono il contenuto scorre (v0.67, la colonna dei disponibili tornava irraggiungibile). */
content.addEventListener('scroll', () => {
  if (
    content.classList.contains('fill') &&
    content.scrollTop &&
    getComputedStyle(content).overflowY === 'hidden'
  )
    content.scrollTop = 0;
});
function updSB() {
  const sh = content.scrollHeight,
    ch = content.clientHeight,
    tr = sb.clientHeight;
  if (sh <= ch + 1) {
    thumb.style.display = 'none';
    return;
  }
  thumb.style.display = 'block';
  const len = Math.max(36, (tr * ch) / sh),
    top = (tr - len) * (content.scrollTop / (sh - ch));
  thumb.style.height = len + 'px';
  thumb.style.top = top + 'px';
}
/* v0.71.2: la finestra non deve mai scorrere (tornando da un'altra app, con la barra del browser dinamica, l'intestazione restava fuori vista): si riporta in cima. */
{
  const rimetti = () => {
    if (window.scrollX || window.scrollY) scrollTo(0, 0);
    const de = document.scrollingElement;
    if (de && (de.scrollTop || de.scrollLeft)) {
      de.scrollTop = 0;
      de.scrollLeft = 0;
    }
    if (document.body.scrollTop) document.body.scrollTop = 0;
  };
  ['scroll', 'pageshow', 'resize', 'focusin', 'orientationchange'].forEach(v =>
    window.addEventListener(v, rimetti, { passive: true })
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) rimetti();
  });
}
content.addEventListener('scroll', updSB);
window.addEventListener('resize', updSB);
if (window.ResizeObserver) new ResizeObserver(updSB).observe($('#inner'));
thumb.addEventListener('pointerdown', e => {
  if (e.target.classList.contains('h')) return;
  e.preventDefault();
  thumb.setPointerCapture(e.pointerId);
  const y0 = e.clientY,
    s0 = content.scrollTop,
    k = (content.scrollHeight - content.clientHeight) / (sb.clientHeight - thumb.offsetHeight);
  const mv = ev => {
      content.scrollTop = s0 + (ev.clientY - y0) * k;
    },
    up = () => {
      thumb.removeEventListener('pointermove', mv);
      thumb.removeEventListener('pointerup', up);
    };
  thumb.addEventListener('pointermove', mv);
  thumb.addEventListener('pointerup', up);
});
$$('.h', thumb).forEach(h =>
  h.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    h.setPointerCapture(e.pointerId);
    const y0 = e.clientY,
      z0 = zoom,
      l0 = thumb.offsetHeight,
      basso = h.classList.contains('b'),
      tr = sb.clientHeight;
    const mv = ev => {
        const d = ev.clientY - y0,
          ln = Math.min(tr, Math.max(36, l0 + (basso ? d : -d)));
        setZoom((z0 * l0) / ln);
      },
      up = () => {
        h.removeEventListener('pointermove', mv);
        h.removeEventListener('pointerup', up);
      };
    h.addEventListener('pointermove', mv);
    h.addEventListener('pointerup', up);
  })
);
sb.addEventListener('pointerdown', e => {
  if (e.target !== sb) return;
  const r = sb.getBoundingClientRect();
  content.scrollTop =
    ((e.clientY - r.top) / r.height) * (content.scrollHeight - content.clientHeight);
});
