/* ---- v0.53: descrizioni al passaggio (modello: VALICO, 37-appearance.js) ----
   Un solo gestore per tutto il programma. Gli attributi title, statici o assegnati
   dal codice, diventano data-tip appena compaiono (MutationObserver), così il browser
   non mostra la propria descrizione sopra quella del programma. La descrizione compare
   dopo TIP_MS di sosta del mouse, al fuoco da tastiera e, su telefono, con la pressione
   prolungata (senza attivare il comando). Una scorciatoia finale fra parentesi,
   «(Ctrl+Z)», o l'attributo data-tipk, compare in <kbd>. */
const TIP_MS = 600;
function tipAttivo() {
  return LS.g('descrizioni', true) !== false;
}
/* title → data-tip; se l'elemento non ha testo né etichetta, la descrizione diventa anche il suo nome accessibile. */
function tipConverti(el) {
  const t = el.getAttribute('title');
  if (t == null) return;
  el.removeAttribute('title');
  if (!t.trim()) return;
  el.setAttribute('data-tip', t);
  if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
  if (
    !el.hasAttribute('aria-label') &&
    !el.hasAttribute('aria-labelledby') &&
    !(el.textContent || '').trim() &&
    !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)
  )
    el.setAttribute('aria-label', t);
  else if (el.getAttribute('aria-label') !== t) el.setAttribute('aria-description', t);
}
function tipConvertiTutti(r) {
  if (r.nodeType !== 1) return;
  if (r.hasAttribute('title')) tipConverti(r);
  r.querySelectorAll('[title]').forEach(tipConverti);
}
/* Testo e scorciatoia di un elemento. */
function tipTesto(el) {
  const t = el.getAttribute('data-tip') || '';
  let k = el.getAttribute('data-tipk') || '';
  let x = t;
  const m =
    !k && t.match(/\s*\(((?:Ctrl|Alt|Maiusc|Shift|Esc|Canc|Invio|Tab|F\d{1,2})\b[^()]*)\)$/);
  if (m) {
    k = m[1];
    x = t.slice(0, m.index);
  }
  return { x, k };
}
/* Posizione: sotto l'elemento; sopra se sotto manca lo spazio; sempre dentro lo schermo. */
function tipPosiziona(tip, r) {
  const m = 6,
    w = tip.offsetWidth,
    h = tip.offsetHeight,
    W = innerWidth,
    H = innerHeight;
  let top = r.bottom + m,
    sopra = false;
  if (top + h > H - m && r.top - m - h >= m) {
    top = r.top - m - h;
    sopra = true;
  } else if (top + h > H - m) top = Math.max(m, H - m - h);
  const left = Math.max(m, Math.min(W - w - m, r.left + r.width / 2 - w / 2));
  tip.style.left = left + 'px';
  tip.style.top = top + 'px';
  tip.classList.toggle('sopra', sopra);
  return sopra;
}
/* Descrizioni aggiunte agli elementi che non ne avevano (completate una per una; elenco verificato da tests/descrizioni.js). */
const TIP_MAPPA = [
  ['.nv[data-tab="fratelli"]', 'Elenco dei fratelli e delle famiglie', 'F2'],
  ['.nv[data-tab="mappa"]', 'Mappa delle case e dei luoghi degli incontri', 'F3'],
  ['.nv[data-tab="sorteggio"]', 'Sorteggio dei gruppi', 'F4'],
  ['.nv[data-tab="calendario"]', 'Calendario degli incontri', 'F6'],
  ['.nv[data-tab="abbinamenti"]', 'Quante volte i fratelli hanno preparato insieme', 'F10'],
  ['.nv[data-tab="impostazioni"]', 'Account, salvataggi, aspetto e incontri', 'F8'],
  ['[data-showin]', 'Mostra anche chi ha frequenza «Ha lasciato» o «Salito al Padre»'],
  ['#demo-x', 'Esce dai dati dimostrativi e torna ai dati salvati'],
  ['#f-q', "Filtra l'elenco mentre si scrive: nome, cognome, via o figli"],
  ['#m-q', 'Filtra le famiglie della mappa per nome o via'],
  ['#m-luobtn', 'Elenco e posizione dei luoghi in cui si celebra'],
  [
    '#m-geo',
    "Posiziona sulla mappa gli indirizzi che non hanno ancora una posizione, anche quelli non trovati prima, e riprende la georeferenziazione interrotta; al servizio si invia solo l'indirizzo"
  ],
  ['#m-vis [data-vis="fr"]', 'Mostra o nasconde le case dei fratelli'],
  ['#m-vis [data-vis="lu"]', 'Mostra o nasconde i luoghi degli incontri'],
  ['#m-flags .chip', 'Mostra solo chi ha questa caratteristica'],
  ['#m-ruoli .chip', 'Mostra solo chi ha questo ruolo'],
  ['#m-stile [data-v="standard"]', 'Mappa con tutti i dettagli'],
  ['#m-stile [data-v="scuro"]', 'Mappa con colori scuri'],
  ['[data-mall]', "Mostra sulla mappa tutte le famiglie dell'elenco"],
  ['[data-mnone]', "Toglie dalla mappa tutte le famiglie dell'elenco"],
  ['#srt-mode [data-m="sab"]', "Sorteggio di un solo gruppo per l'incontro singolo"],
  ['#srt-mode [data-m="mar"]', 'Distribuzione di tutti in più gruppi, uno per casa'],
  ['#s-ciclo [data-v="auto"]', 'Entra prima chi ha preparato meno e chi aspetta da più tempo'],
  [
    '#s-ciclo [data-v="ciclo"]',
    'Chi ha già preparato nel ciclo è escluso finché il ciclo non è completo'
  ],
  ['#s-ciclo [data-v="libero"]', 'Sorteggio casuale fra tutti, senza turni'],
  ['#s-abb [data-v="0"], #m-abb [data-v="0"]', 'Chi ha già preparato insieme non conta'],
  [
    '#s-abb [data-v="1"], #m-abb [data-v="1"]',
    'Pochi scambi: più famiglie nuove insieme, sorteggio ancora casuale'
  ],
  [
    '#s-abb [data-v="2"], #m-abb [data-v="2"]',
    'Molti scambi: copertura più ampia, gruppi prevedibili'
  ],
  ['#s-dim', 'Numero di fratelli per gruppo'],
  ['#sx-avvia', "Passa al sorteggio: uno alla volta, nell'ordine delle date"],
  ['#sx-reset', 'Torna a 2 sorteggi con le date stimate'],
  ['#b-go', 'Esegue il sorteggio con le opzioni scelte', 'F9'],
  ['#b-cal', 'Crea gli eventi del calendario con i gruppi sorteggiati'],
  ['#c-prev', 'Mese precedente'],
  ['#c-oggi', 'Torna al mese corrente'],
  ['#c-next', 'Mese successivo'],
  ['#c-vista [data-v="mese"]', 'Vista a griglia del mese'],
  ['#c-vista [data-v="agenda"]', 'Elenco degli eventi in ordine di data'],
  ['#c-sel', 'Seleziona più eventi per spostarli, copiarli o eliminarli insieme'],
  ['#c-nuovo', 'Crea un nuovo evento nel calendario'],
  ['#ab-tipo [data-v="sabato"]', 'Conta solo gli incontri singoli'],
  ['#ab-tipo [data-v="martedi"]', 'Conta solo le distribuzioni'],
  ['#ab-tipo [data-v="tutti"]', 'Conta tutti gli incontri'],
  ['#ab-modo [data-v="fam"]', 'Righe e colonne per famiglia'],
  ['#ab-modo [data-v="per"]', 'Righe e colonne per fratello'],
  ['#ab-vista [data-v="matrice"]', 'Tabella di tutti con tutti'],
  ['#ab-vista [data-v="fratello"]', 'Abbinamenti di un solo fratello'],
  [
    '#ab-vista [data-v="fasce"]',
    'Coppie per numero di volte insieme e coppie da abbinare per prime'
  ],
  ['#ab-per', 'Periodo considerato per contare gli abbinamenti'],
  ['#ab-ord', 'Ordine delle righe'],
  ['#g-accedi', 'Accede con Google per salvare su Drive e usare il calendario condiviso'],
  ['#i-com', 'Nome mostrato nei titoli, nei file e nei messaggi'],
  ['[data-fa="sov"],[data-fc="sov"]', 'Salva subito i dati su Drive'],
  ['[data-fa="bk"],[data-fc="bk"]', 'Crea una copia datata nella cartella Backup'],
  ['[data-fa="drive"],[data-fc="drive"]', 'Apre un file dati dalla cartella dei dati su Drive'],
  [
    '[data-fa="recupera"],[data-fc="recupera"]',
    "Sostituisce i dati con un backup scelto dall'elenco"
  ],
  ['[data-fa="loc"],[data-fc="loc"]', 'Apre un file dati salvato sul dispositivo'],
  ['[data-fa="copia"],[data-fc="copia"]', 'Scarica una copia del file dati sul dispositivo'],
  [
    '[data-fa="demo"]',
    'Carica una comunità fittizia di 70 fratelli per provare il programma; non vengono salvate'
  ],
  ['[data-fa="demo20"]', 'Carica solo 20 fratelli fittizi, per prove rapide; non vengono salvate'],
  ['[data-pc]', "Sceglie un'altra cartella su Drive"],
  ['#i-fmt [data-v="esteso"]', 'Descrizione degli eventi con un nome per riga'],
  [
    '#i-fmt [data-v="compatto"]',
    'Descrizione degli eventi con i nomi di ogni gruppo sulla stessa riga'
  ],
  ['#x-ics', 'Esporta gli eventi in un file .ics, leggibile da qualsiasi calendario'],
  ['#x-json', 'Esporta gli eventi in un file .json'],
  ['#x-imp', 'Importa eventi da un file .ics o .json'],
  ['#i-tema', 'Colori del programma'],
  ['#i-font', 'Carattere del testo'],
  ['[data-cmd="zoom0"]', 'Riporta lo zoom al 100%'],
  ['[data-cmd="densita"][data-v="0"]', "Righe dell'elenco comode, più facili da leggere"],
  ['[data-cmd="densita"][data-v="1"]', "Righe dell'elenco compatte: più righe sullo schermo"],
  ['[data-cmd="dettaglio"][data-v="0"]', "Scheda del fratello espansa accanto all'elenco"],
  ['[data-cmd="dettaglio"][data-v="1"]', "Scheda del fratello compressa, più spazio all'elenco"],
  ['[data-cmd="barra"][data-v="1"]', 'Barra di navigazione estesa, con i nomi delle pagine'],
  ['[data-cmd="barra"][data-v="0"]', 'Barra di navigazione compatta, con le sole icone'],
  ['#i-ns', "Nome dell'incontro con sorteggio unico"],
  ['#i-nmar', "Nome dell'incontro con distribuzione"],
  ['#i-ds', "Giorno della settimana dell'incontro singolo"],
  ['#i-dm', 'Giorno della settimana della distribuzione'],
  ['#i-os', "Ora predefinita degli eventi dell'incontro singolo"],
  ['#i-om', 'Ora predefinita degli eventi della distribuzione']
];
function tipMappa() {
  for (const [sel, t, k] of TIP_MAPPA)
    document.querySelectorAll(sel).forEach(e => {
      if (e.hasAttribute('data-tip') || e.hasAttribute('title')) return;
      e.setAttribute('data-tip', t);
      if (k) e.setAttribute('data-tipk', k);
    });
}
const Tip = (() => {
  let tip = null,
    cur = null,
    spento = null,
    tm = 0,
    caldo = 0,
    blocca = false,
    lp = 0,
    lpXY = null;
  const box = () => {
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'tip';
      tip.setAttribute('role', 'tooltip');
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  };
  const nascondi = fredda => {
    clearTimeout(tm);
    if (tip && !tip.hidden) {
      tip.hidden = true;
      if (!fredda) caldo = Date.now();
    }
    if (cur) {
      cur.removeAttribute('aria-describedby');
      cur = null;
    }
  };
  const mostra = el => {
    if (!tipAttivo() || !el.isConnected) return;
    const { x, k } = tipTesto(el);
    if (!x && !k) return;
    const b = box();
    b.innerHTML = esc(x) + (k ? ' <kbd>' + esc(k) + '</kbd>' : '');
    b.hidden = false;
    tipPosiziona(b, el.getBoundingClientRect());
    cur = el;
    el.setAttribute('aria-describedby', 'tip');
  };
  const pianifica = el => {
    clearTimeout(tm);
    if (!tipAttivo()) return;
    const subito = (tip && !tip.hidden) || Date.now() - caldo < 400;
    if (tip && !tip.hidden) nascondi(true);
    cur = el;
    if (subito) {
      mostra(el);
      return;
    }
    tm = setTimeout(() => {
      if (cur === el) mostra(el);
    }, TIP_MS);
  };
  const bersaglio = n => (n && n.closest ? n.closest('[data-tip]') : null);
  return {
    mostra,
    nascondi,
    pianifica,
    bersaglio,
    init() {
      tipConvertiTutti(document.body);
      tipMappa();
      let pm = false;
      new MutationObserver(ms => {
        for (const m of ms) {
          if (m.type === 'attributes') {
            if (m.target.hasAttribute('title')) tipConverti(m.target);
          } else m.addedNodes.forEach(tipConvertiTutti);
        }
        if (!pm) {
          pm = true;
          queueMicrotask(() => {
            pm = false;
            tipMappa();
          });
        }
      }).observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['title']
      });
      document.addEventListener(
        'pointerover',
        e => {
          if (e.pointerType === 'touch') return;
          const el = bersaglio(e.target);
          if (el === cur) return;
          if (el !== spento) spento = null;
          if (el && el === spento) return;
          if (!el) {
            nascondi();
            return;
          }
          pianifica(el);
        },
        true
      );
      document.addEventListener(
        'pointerout',
        e => {
          if (e.pointerType === 'touch' || !cur) return;
          const v = e.relatedTarget;
          if (v && cur.contains(v)) return;
          if (!bersaglio(v)) nascondi();
        },
        true
      );
      document.addEventListener(
        'pointerdown',
        e => {
          if (e.pointerType !== 'touch') {
            spento = bersaglio(e.target);
            nascondi(true);
            return;
          }
          const el = bersaglio(e.target);
          nascondi(true);
          if (!el || !tipAttivo()) return;
          lpXY = [e.clientX, e.clientY];
          clearTimeout(lp);
          lp = setTimeout(() => {
            mostra(el);
            blocca = true;
          }, TIP_MS);
        },
        true
      );
      document.addEventListener(
        'pointermove',
        e => {
          if (lpXY && Math.hypot(e.clientX - lpXY[0], e.clientY - lpXY[1]) > 10) {
            clearTimeout(lp);
            lpXY = null;
          }
        },
        true
      );
      const fineTocco = () => {
        clearTimeout(lp);
        lpXY = null;
        if (blocca) setTimeout(() => nascondi(true), 1500);
      };
      document.addEventListener('pointerup', fineTocco, true);
      document.addEventListener(
        'pointercancel',
        () => {
          clearTimeout(lp);
          lpXY = null;
          blocca = false;
          nascondi(true);
        },
        true
      );
      document.addEventListener(
        'click',
        e => {
          if (blocca) {
            e.preventDefault();
            e.stopPropagation();
            blocca = false;
          }
        },
        true
      );
      document.addEventListener(
        'contextmenu',
        e => {
          if ((blocca || lpXY) && bersaglio(e.target)) e.preventDefault();
        },
        true
      );
      document.addEventListener(
        'focusin',
        e => {
          const el = bersaglio(e.target);
          if (!el) {
            nascondi(true);
            return;
          }
          let fv = false;
          try {
            fv = e.target.matches(':focus-visible');
          } catch (_) {}
          if (fv) pianifica(el);
        },
        true
      );
      document.addEventListener(
        'focusout',
        e => {
          if (cur && cur === bersaglio(e.target)) nascondi(true);
        },
        true
      );
      document.addEventListener(
        'keydown',
        e => {
          if (e.key !== 'Tab') nascondi(true);
        },
        true
      );
      addEventListener('scroll', () => nascondi(true), true);
      addEventListener('wheel', () => nascondi(true), { capture: true, passive: true });
      addEventListener('resize', () => nascondi(true));
      addEventListener('blur', () => nascondi(true));
      const c = $('#i-tip');
      if (c) {
        c.checked = tipAttivo();
        c.addEventListener('change', () => {
          LS.s('descrizioni', c.checked);
          if (!c.checked) nascondi(true);
        });
      }
    }
  };
})();
Tip.init();
/* Agganci per i test (questo modulo è caricato dopo 30-finale). */
Object.assign(window.__tesseract, {
  tipTesto,
  tipPosiziona,
  tipAttivo,
  TIP_MAPPA,
  TIP_MS,
  avviso,
  toast,
  mostraBanner,
  AVV
});
