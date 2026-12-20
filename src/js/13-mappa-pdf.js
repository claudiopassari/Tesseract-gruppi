/* ================= Mappa ================= */
const RIS = {
  gl: {
    js: 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js',
    jsI: 'sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL',
    css: 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.css',
    cssI: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK'
  },
  lf: {
    js: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',
    jsI: 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH',
    css: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
    cssI: 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H'
  }
};
const caricaRis = (url, integ, css) =>
  new Promise((ok, ko) => {
    const e = document.createElement(css ? 'link' : 'script');
    if (css) {
      e.rel = 'stylesheet';
      e.href = url;
    } else {
      e.src = url;
      e.async = true;
    }
    e.integrity = integ;
    e.crossOrigin = 'anonymous';
    e.onload = ok;
    e.onerror = () => ko(new Error('Risorsa non raggiungibile'));
    document.head.appendChild(e);
  });
const libs = {};
const lib = n =>
  libs[n] ||
  (libs[n] = Promise.all([
    caricaRis(RIS[n].css, RIS[n].cssI, true),
    caricaRis(RIS[n].js, RIS[n].jsI, false)
  ]).catch(e => {
    delete libs[n];
    throw e;
  }));

/* ---- v0.33: esportazioni PDF (jsPDF + autotable; in alternativa vista di stampa) ----
   v0.80: le due librerie (licenza MIT, vendor/LEGGIMI.md) sono incorporate e si eseguono al primo PDF:
   il PDF funziona senza rete e da file aperto dal disco. */
const PDF_LIB = [
  /*@file vendor/jspdf.umd.min.js*/,
  /*@file vendor/jspdf.plugin.autotable.min.js*/
];
let pdfP = null;
function libPdf() {
  if (pdfP) return pdfP;
  pdfP = new Promise((ok, ko) => {
    if (!(window.jspdf && window.jspdf.jsPDF))
      PDF_LIB.forEach(src => {
        const e = document.createElement('script');
        e.textContent = src;
        document.head.appendChild(e);
      });
    if (window.jspdf && window.jspdf.jsPDF) ok();
    else {
      pdfP = null;
      ko(new Error('jsPDF assente'));
    }
  });
  return pdfP;
}
const pdfT = s => {
  s = String(s == null ? '' : s).normalize('NFC');
  let o = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c === 10 || (c >= 32 && c <= 126) || (c >= 160 && c <= 255) || '–—‘’“”•…€'.includes(ch))
      o += ch;
    else {
      const b = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
      o += /^[\x20-\x7e]$/.test(b) ? b : '?';
    }
  }
  return o;
};
const dataOggiIt = () =>
  new Date().toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
const bollo = () => new Date().toISOString().slice(0, 10);
async function pdfEsporta(M, nome) {
  usoConta('pdf');
  await libPdf();
  const { jsPDF } = window.jspdf,
    land = M.orient === 'l',
    doc = new jsPDF({ orientation: land ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(),
    H = doc.internal.pageSize.getHeight(),
    uw = W - 28,
    tot = M.w.reduce((a, b) => a + b, 0);
  doc.setProperties({ title: pdfT(M.titolo), creator: 'Tesseract v' + SW_VER });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(20);
  doc.text(pdfT(M.titolo), 14, 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90);
  doc.text(pdfT(M.sotto), 14, 22);
  const cs = {};
  M.w.forEach((w, i) => {
    cs[i] = { cellWidth: +((w / tot) * uw).toFixed(2) };
  });
  const body = M.body.map(r =>
    Array.isArray(r)
      ? r.map(pdfT)
      : [
          {
            content: pdfT(r.g),
            colSpan: M.head.length,
            styles: { fontStyle: 'bold', fillColor: [232, 232, 232], textColor: 20 }
          }
        ]
  );
  const opt = {
    head: [M.head.map(pdfT)],
    body,
    startY: 27,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 1.8,
      lineColor: [170, 170, 170],
      lineWidth: 0.15,
      textColor: 20,
      overflow: 'linebreak',
      valign: 'top'
    },
    headStyles: { fillColor: [60, 60, 60], textColor: 255, fontStyle: 'bold' },
    columnStyles: cs,
    margin: { left: 14, right: 14, top: 16, bottom: 16 },
    showHead: 'everyPage',
    rowPageBreak: 'avoid'
  };
  if (typeof doc.autoTable === 'function') doc.autoTable(opt);
  else if (window.jspdfAutoTable && window.jspdfAutoTable.default)
    window.jspdfAutoTable.default(doc, opt);
  else throw new Error('autotable assente');
  let y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 27) + 6;
  const righe = [...(M.note || []), ...(M.coda ? [M.coda] : [])];
  doc.setFontSize(8.5);
  doc.setTextColor(60);
  righe.forEach(tx => {
    const ls = doc.splitTextToSize(pdfT(tx), uw);
    if (y + ls.length * 4 > H - 14) {
      doc.addPage();
      y = 16;
    }
    doc.text(ls, 14, y);
    y += ls.length * 4 + 2;
  });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(110);
    doc.text(pdfT(M.piede + ' · Tesseract v' + SW_VER), 14, H - 8);
    doc.text(`Pagina ${i} di ${n}`, W - 14, H - 8, { align: 'right' });
  }
  scarica(nome, doc.output('blob'), 'application/pdf');
}
function stampaHtml(M) {
  const v = document.getElementById('stampa');
  if (v) v.remove();
  const sv = document.getElementById('stampa-st');
  if (sv) sv.remove();
  const tot = M.w.reduce((a, b) => a + b, 0),
    cel = c => esc(c).replace(/\n/g, '<br>'),
    d = document.createElement('div');
  d.id = 'stampa';
  d.innerHTML = `<h1>${esc(M.titolo)}</h1><p>${esc(M.sotto)}</p><table><colgroup>${M.w.map(w => `<col style="width:${((w / tot) * 100).toFixed(1)}%">`).join('')}</colgroup><thead><tr>${M.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${M.body.map(r => (Array.isArray(r) ? `<tr>${r.map(c => `<td>${cel(c)}</td>`).join('')}</tr>` : `<tr class="g"><td colspan="${M.head.length}">${esc(r.g)}</td></tr>`)).join('')}</tbody></table>${[...(M.note || []), ...(M.coda ? [M.coda] : [])].map(x => `<p>${esc(x)}</p>`).join('')}<p class="pie">${esc(M.piede)} · Tesseract v${SW_VER}</p>`;
  const st = document.createElement('style');
  st.id = 'stampa-st';
  st.textContent = `@page{size:A4 ${M.orient === 'l' ? 'landscape' : 'portrait'};margin:12mm}`;
  document.head.appendChild(st);
  document.body.appendChild(d);
  document.body.classList.add('stp');
  const fine = () => {
    d.remove();
    st.remove();
    document.body.classList.remove('stp');
    removeEventListener('afterprint', fine);
  };
  addEventListener('afterprint', fine);
  chiudiHost();
  toast('Nella finestra di stampa scegliere «Salva come PDF» oppure la stampante.');
  setTimeout(() => print(), 200);
}
async function creaDoc(M, nome) {
  toast('Creazione del PDF…');
  try {
    await pdfEsporta(M, nome);
    registra('file', 'Esportato PDF: ' + nome);
    toast('PDF creato: ' + nome);
  } catch (e) {
    console.error(e);
    registra('sistema', 'PDF non generato (' + (e && e.message) + '): usata la vista di stampa');
    stampaHtml(M);
  }
}
const fmtNasc = d => (d ? `${z2(d.g)}/${z2(d.m)}${d.a ? '/' + d.a : ''}` : '');
function modComp(o) {
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);
  const y = oggi.getFullYear();
  let L = compDati().filter(e => (e.t === 'f' && o.fr) || (e.t === 'c' && o.fi));
  const senza = L.filter(e => !e.d);
  L = L.filter(e => e.d && e.d.m - 1 >= o.da && e.d.m - 1 <= o.a);
  L.forEach(e => Object.assign(e, compOcc(e, oggi, 'anno')));
  const cn = (a, b) => a.cog.localeCompare(b.cog, 'it') || a.nome.localeCompare(b.nome, 'it');
  L.sort(
    o.ord === 'cog'
      ? (a, b) => cn(a, b) || a.d.m - b.d.m || a.d.g - b.d.g
      : (a, b) => a.d.m - b.d.m || a.d.g - b.d.g || cn(a, b)
  );
  const rel = e => (e.t === 'f' ? 'Fratello' : 'Figlio di ' + e.genit);
  const body = [];
  let mc = -1;
  L.forEach(e => {
    if (o.ord !== 'cog' && e.d.m !== mc) {
      mc = e.d.m;
      body.push({ g: MESI_IT[mc - 1] });
    }
    body.push([
      `${e.d.g} ${MESI_IT[e.d.m - 1].toLowerCase()}`,
      `${e.cog} ${e.nome}`,
      rel(e),
      ...(o.eta ? [e.eta != null ? String(e.eta) : '-'] : [])
    ]);
  });
  const per =
    o.da === o.a
      ? `${MESI_IT[o.da]} ${y}`
      : o.da === 0 && o.a === 11
        ? `Anno ${y}`
        : `${MESI_IT[o.da]} - ${MESI_IT[o.a]} ${y}`;
  const com = String(S.impost.comunita || '').trim();
  return {
    titolo: 'Compleanni' + (com ? ' - comunità ' + com : ''),
    sotto: `${per} · ${L.length} compleanni · emesso il ${dataOggiIt()}`,
    orient: 'p',
    head: ['Data', 'Nominativo', 'Rapporto', ...(o.eta ? ['Età'] : [])],
    w: o.eta ? [26, 66, 66, 24] : [30, 76, 76],
    body,
    note: o.eta
      ? [
          `L'età indicata è quella che si compie nell'anno ${y}; «-» indica che l'anno di nascita non è noto.`
        ]
      : [],
    coda: senza.length
      ? `Senza data di nascita (${senza.length}): ` +
        senza
          .map(e =>
            e.t === 'f' ? `${e.cog} ${e.nome}` : `${e.nome} ${e.cog} (figlio di ${e.genit})`
          )
          .join('; ') +
        '.'
      : '',
    piede: 'Documento riservato: contiene dati personali',
    vuoto: !L.length
  };
}
/* v0.65: colonne dell'esportazione dell'elenco, tutte selezionabili. [chiave nell'opzione, intestazione, larghezza, predefinita, descrizione] */
const PDF_COL = [
  ['alt', 'Altri nomi', 16, false, 'Altri nomi di battesimo (v0.84.3).'],
  ['tel', 'Telefono', 19, true],
  ['mail', 'Email', 26, false],
  ['ind', 'Indirizzo', 24, true],
  ['fig', 'Figli', 20, true],
  ['ruo', 'Ruoli', 16, true],
  ['nas', 'Date di nascita', 14, false, 'Anche dei figli, se indicate.'],
  ['ses', 'Sesso', 9, false],
  ['eta', 'Età', 9, false],
  ['liv', 'Frequenza', 17, false],
  ['casa', 'Casa', 9, false, 'Disponibilità della casa per i gruppi.'],
  ['auto', 'Auto', 9, false],
  ['prec', 'Preparazioni precedenti', 14, false],
  ['cont', 'Contatore', 12, false, 'Preparazioni nel periodo considerato dal programma.']
];
function modElenco(o) {
  const inc = p => o.ina || p.livello >= 1;
  const F = famiglie()
    .map(f => ({ f, ps: f.ps.filter(inc) }))
    .filter(x => x.ps.length);
  F.sort(
    (a, b) =>
      a.ps[0].cognome.localeCompare(b.ps[0].cognome, 'it') ||
      a.ps[0].nome.localeCompare(b.ps[0].nome, 'it')
  );
  const att = PDF_COL.filter(c => o[c[0]]);
  const cols = [['N.', 4], ['Famiglia', 20], ...att.map(c => [c[1], c[2]])];
  const st = p => (p.livello === 0 ? ' (salito al Padre)' : p.livello < 0 ? ' (ha lasciato)' : '');
  /* Un valore per fratello: se i coniugi hanno valori uguali una sola riga, altrimenti «Nome: valore». */
  const per = (ps, fn) => {
    const v = ps.map(p => [p, String(fn(p) == null ? '' : fn(p))]).filter(x => x[1]);
    if (!v.length) return '';
    if (v.length === ps.length && new Set(v.map(x => x[1])).size === 1) return v[0][1];
    return v.map(([p, s]) => (ps.length > 1 ? p.nome + ': ' : '') + s).join('\n');
  };
  const CELLA = {
    tel: (f, ps) => {
      const tp = ps.filter(p => p.tel);
      return tp.length > 1 && new Set(tp.map(p => p.tel)).size > 1
        ? tp.map(p => `${p.nome}: ${p.tel}`).join('\n')
        : tp[0]
          ? tp[0].tel
          : '';
    },
    alt: (f, ps) => per(ps, p => p.nome2 || ''),
    mail: (f, ps) => per(ps, p => p.email || ''),
    ind: (f, ps) => f.ind || (ps.find(p => p.indirizzo) || {}).indirizzo || '',
    fig: f =>
      parseFigli(f.ps.map(p => p.figli).find(Boolean))
        .map(c => c.nome + (o.nas && c.d ? ` (${fmtNasc(c.d)})` : ''))
        .join(', '),
    ruo: (f, ps) =>
      ps
        .map(p => {
          const r = RUOLI.filter(([k]) => p.ruoli[k]).map(([k, s, tt]) =>
            k === 'carisma' && p.carismaNota ? `${tt} (${p.carismaNota})` : tt
          );
          return r.length ? (ps.length > 1 ? p.nome + ': ' : '') + r.join(', ') : '';
        })
        .filter(Boolean)
        .join('\n'),
    nas: (f, ps) =>
      ps
        .map(p => {
          const d = p.nasc ? nascParse(p.nasc) : null;
          const s = d ? fmtNasc(d) : p.nasc || '';
          return s ? (ps.length > 1 ? p.nome + ' ' : '') + s : '';
        })
        .filter(Boolean)
        .join('\n'),
    ses: (f, ps) => per(ps, p => (p.sesso === 'M' ? 'M' : p.sesso === 'F' ? 'F' : '')),
    eta: (f, ps) =>
      per(ps, p => {
        const e = etaP(p);
        return e == null ? '' : e;
      }),
    liv: (f, ps) =>
      per(ps, p => {
        const l = LIV.find(x => x[0] === p.livello);
        return l ? l[1] : p.livello < 0 ? 'Ha lasciato' : 'Salito al Padre';
      }),
    casa: (f, ps) => per(ps, p => (p.casa ? 'sì' : 'no')),
    auto: (f, ps) => per(ps, p => (p.auto ? 'sì' : 'no')),
    prec: (f, ps) => per(ps, p => p.prec),
    cont: (f, ps) => per(ps, p => cont(p))
  };
  let np = 0;
  const body = F.map(({ f, ps }, i) => {
    np += ps.length;
    /* v0.92.1: prima il nome; coppia con lo stesso cognome «Mario e Anna Rossi» */
    const lab =
      ps.length > 1 && ps.every(p => p.cognome === ps[0].cognome)
        ? ps.map(p => p.nome + st(p)).join(' e ') + ' ' + ps[0].cognome
        : ps.map(p => `${p.nome} ${p.cognome}` + st(p)).join(' e ');
    return [String(i + 1), lab, ...att.map(c => CELLA[c[0]](f, ps))];
  });
  const com = String(S.impost.comunita || '').trim();
  return {
    titolo: 'Elenco della comunità' + (com ? ' ' + com : ''),
    sotto: `${F.length} famiglie · ${np} fratelli · emesso il ${dataOggiIt()}${o.ina ? ' · comprende anche chi è salito al Padre o ha lasciato' : ''}`,
    orient: 'l',
    head: cols.map(c => c[0]),
    w: cols.map(c => c[1]),
    body,
    note: [],
    coda: '',
    piede: 'Documento riservato: contiene dati personali, non diffondere',
    vuoto: !F.length
  };
}
const tgl = (id, on, tx, sm) =>
  `<label class="tg"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span>${tx}${sm ? `<small>${sm}</small>` : ''}</span></label>`;
function apriPdfComp() {
  const sel = (id, v) =>
    `<select id="${id}">${MESI_IT.map((x, i) => `<option value="${i}"${i === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  modale(
    `<div class="pdfo"><h2>Compleanni in PDF</h2><h3>Periodo</h3><div class="row"><span>dal</span>${sel('pc-da', compMese)}<span>al</span>${sel('pc-a', compMese)}<button class="btn sm" id="pc-y" type="button">Anno intero</button></div>
  <h3>Fratelli inclusi</h3>${tgl('pc-fr', compFil !== 'fi', 'Fratelli')}${tgl('pc-fi', compFil !== 'fr', 'Figli', 'I figli sono quelli indicati nella scheda dei genitori, con la data di nascita tra parentesi.')}
  <h3>Ordinamento</h3><div class="row"><select id="pc-o"><option value="data">Per data (raggruppati per mese)</option><option value="cog">Per cognome</option></select></div>
  <h3>Contenuto</h3>${tgl('pc-e', true, "Mostra l'età che si compie", "Indicata solo se l'anno di nascita è noto.")}
  <p class="mut" style="font-size:.8rem;margin-top:.8rem">Formato A4 verticale, con titolo, data di emissione e numero di pagina. In fondo sono elencate i fratelli prive di data di nascita.</p>
  <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="pc-go" type="button">Crea PDF</button></div></div>`,
    h => {
      $('#pc-y', h).addEventListener('click', () => {
        $('#pc-da', h).value = '0';
        $('#pc-a', h).value = '11';
      });
      $('#pc-go', h).addEventListener('click', () => {
        let da = +$('#pc-da', h).value,
          a = +$('#pc-a', h).value;
        if (da > a) [da, a] = [a, da];
        const o = {
          da,
          a,
          fr: $('#pc-fr', h).checked,
          fi: $('#pc-fi', h).checked,
          ord: $('#pc-o', h).value,
          eta: $('#pc-e', h).checked
        };
        if (!o.fr && !o.fi) {
          toast('Selezionare almeno una categoria di fratelli.');
          return;
        }
        const M = modComp(o);
        if (M.vuoto && !M.coda) {
          toast('Nessun compleanno nel periodo scelto.');
          return;
        }
        chiudiHost();
        creaDoc(M, `tesseract-compleanni-${bollo()}.pdf`);
      });
    }
  );
}
function apriPdfElenco() {
  const sv = LS.g('pdfElenco', {}),
    on = c => (sv[c[0]] != null ? !!sv[c[0]] : c[3]);
  modale(
    `<div class="pdfo"><h2>Elenco dei fratelli in PDF</h2><p class="mut" style="font-size:.84rem;margin:.2rem 0 .4rem">Una riga per famiglia, in ordine alfabetico; i coniugi sono riuniti. Formato A4 orizzontale, adatto alla stampa.</p>
  <h3>Colonne</h3><div class="row" style="gap:.4rem;margin-bottom:.3rem"><button class="btn sm" id="pe-tutte" type="button">Tutte</button><button class="btn sm" id="pe-nessuna" type="button">Nessuna</button></div>${PDF_COL.map(c => tgl('pe-' + c[0], on(c), c[1], c[4])).join('')}
  <h3>Fratelli inclusi</h3>${tgl('pe-ina', false, 'Includi chi è salito al Padre o ha lasciato', 'Per impostazione predefinita sono esclusi.')}
  <p class="mut" style="font-size:.8rem;margin-top:.8rem">Il documento contiene dati personali: disattivare le colonne non necessarie prima di distribuirlo. La scelta delle colonne è ricordata su questo dispositivo.</p>
  <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="pe-go" type="button">Crea PDF</button></div></div>`,
    h => {
      const tutte = v =>
        PDF_COL.forEach(c => {
          $('#pe-' + c[0], h).checked = v;
        });
      $('#pe-tutte', h).addEventListener('click', () => tutte(true));
      $('#pe-nessuna', h).addEventListener('click', () => tutte(false));
      $('#pe-go', h).addEventListener('click', () => {
        const o = { ina: $('#pe-ina', h).checked };
        PDF_COL.forEach(c => {
          o[c[0]] = $('#pe-' + c[0], h).checked;
        });
        const M = modElenco(o);
        if (M.vuoto) {
          toast('Nessun fratello da elencare.');
          return;
        }
        const s = {};
        PDF_COL.forEach(c => {
          s[c[0]] = o[c[0]];
        });
        LS.s('pdfElenco', s);
        chiudiHost();
        creaDoc(M, `tesseract-elenco-fratelli-${bollo()}.pdf`);
      });
    }
  );
}
const etichetta = (t, a) => {
  const d = document.createElement('div');
  d.className = 'pinlbl';
  d.innerHTML = `<b>${esc(t)}</b>${a ? `<small>${esc(a)}</small>` : ''}`;
  return d;
};
const Mappa = {
  eng: null,
  map: null,
  els: new Map(),
  mk: new Map(),
  pronto: false,
  sporca: false,
  /* v0.95: chiave della famiglia o del luogo da posizionare a mano col prossimo tocco sulla mappa */
  sposta: null,
  fam: [],
  lug: [],
  webgl() {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (e) {
      return false;
    }
  },
  attr: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  tile() {
    const m = S.impost.mappa,
      k = encodeURIComponent(m.chiave || '');
    if (m.fornitore === 'geoapify' && m.chiave)
      return {
        u: `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${k}`,
        a:
          'Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> · ' +
          this.attr
      };
    if (m.fornitore === 'maptiler' && m.chiave)
      return {
        u: `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${k}`,
        a:
          '© <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">MapTiler</a> · ' +
          this.attr
      };
    return { u: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', a: this.attr };
  },
  stileId() {
    const s = (S.impost.mappa || {}).stile || 'standard';
    if (s === 'auto') {
      const th = document.documentElement.dataset.tema;
      return th === 'scuro' || th === 'scriptorium' ? 'scuro' : 'standard';
    }
    return ['sobrio', 'scuro'].includes(s) ? s : 'standard';
  },
  stile() {
    const m = S.impost.mappa,
      sid = this.stileId();
    if (sid === 'sobrio') return 'https://tiles.openfreemap.org/styles/positron';
    if (sid === 'scuro') return 'https://tiles.openfreemap.org/styles/dark';
    if (m.fornitore === 'geoapify' && m.chiave)
      return `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${encodeURIComponent(m.chiave)}`;
    if (m.fornitore === 'maptiler' && m.chiave)
      return `https://api.maptiler.com/maps/streets-v2/style.json?key=${encodeURIComponent(m.chiave)}`;
    return {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          maxzoom: 19,
          attribution: this.attr + ' contributors'
        }
      },
      layers: [
        { id: 'sfondo', type: 'background', paint: { 'background-color': '#e9e5d8' } },
        { id: 'osm', type: 'raster', source: 'osm' }
      ]
    };
  },
  reset() {
    try {
      if (this.map) this.map.remove();
    } catch (e) {}
    this.map = null;
    this.eng = null;
    this.els.clear();
    this.mk.clear();
    this.pronto = false;
    const b = $('#mapa');
    b.innerHTML = '';
    b.className = '';
  },
  colore(f) {
    const k = RUOLI.map(r => r[0]).find(k => f.ps.some(p => p.ruoli[k]));
    return k ? [`var(--rk-${k})`, `var(--rt-${k})`] : ['#8b8b86', '#fff'];
  },
  filtrata(f) {
    const q = S.mapQ.trim().toLowerCase();
    if (q && !(f.ps.map(nomeC).join(' ') + ' ' + f.ind).toLowerCase().includes(q)) return false;
    for (const k of S.mapF) {
      if (k === 'casa' && !f.ps.some(p => p.casa)) return false;
      if (k === 'auto' && !f.ps.some(p => p.auto)) return false;
    }
    if (S.mapR.size) {
      const t = k =>
        k === 'cant' || k === 'lett' ? f.ps.some(p => haFam(p, k)) : f.ps.some(p => p.ruoli[k]);
      const ks = [...S.mapR];
      if (S.mapRM === 'E' ? !ks.every(t) : !ks.some(t)) return false;
    }
    return true;
  },
  visibile(f) {
    return this.filtrata(f) && !MAPH.has(f.key);
  },
  async avvia() {
    if (this.pronto) return;
    this.pronto = true;
    this.sporca = false;
    this.sidUsato = this.stileId();
    this.fam = famiglieAttive();
    this.lug = S.luoghi.slice();
    const box = $('#mapa'),
      msg = $('#mapmsg');
    msg.textContent = 'Caricamento della mappa…';
    let eng = null;
    if (this.webgl()) {
      try {
        await lib('gl');
        this.map = new maplibregl.Map({
          container: box,
          style: this.stile(),
          center: [9.19, 45.465],
          zoom: 11.2,
          attributionControl: { compact: true }
        });
        this.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        let segn = false;
        this.map.on('error', e => {
          if (
            !segn &&
            e &&
            e.error &&
            /40[13]|Failed|fetch/i.test(String(e.error.message || e.error.status || ''))
          ) {
            segn = true;
            $('#mapmsg').textContent =
              'Errore di caricamento della mappa: controllare la chiave API in Impostazioni.';
          }
        });
        eng = 'gl';
      } catch (e) {
        try {
          if (this.map) this.map.remove();
        } catch (x) {}
        this.map = null;
      }
    }
    if (!eng) {
      try {
        await lib('lf');
        const t = this.tile();
        this.map = L.map(box, { zoomControl: true }).setView([45.465, 9.19], 12);
        L.tileLayer(t.u, { maxZoom: 19, attribution: t.a }).addTo(this.map);
        box.classList.add('mp-' + this.stileId());
        eng = 'lf';
      } catch (e) {
        try {
          if (this.map) this.map.remove();
        } catch (x) {}
        this.map = null;
      }
    }
    if (!eng) {
      eng = 'sch';
      box.innerHTML = '<div class="schema" id="schema"></div>';
    }
    this.eng = eng;
    if (eng === 'gl') this.map.on('click', e => this.clic(e.lngLat.lat, e.lngLat.lng));
    else if (eng === 'lf') this.map.on('click', e => this.clic(e.latlng.lat, e.latlng.lng));
    msg.textContent =
      {
        gl: 'Mappa vettoriale',
        lf: 'Mappa a tessere (WebGL non disponibile)',
        sch: 'Mappa schematica (librerie non raggiungibili)'
      }[eng] + (G.fitt ? ' · posizioni dimostrative' : '');
    const pf = this.fam.filter(f => f.lat != null),
      pl = this.lug.filter(l => l.lat != null),
      tutti = [...pf, ...pl];
    const b = tutti.length
      ? {
          a: Math.min(...tutti.map(f => f.lat)) - 0.006,
          A: Math.max(...tutti.map(f => f.lat)) + 0.006,
          o: Math.min(...tutti.map(f => f.lng)) - 0.008,
          O: Math.max(...tutti.map(f => f.lng)) + 0.008
        }
      : null;
    const piazza = (key, lat, lng, wrap) => {
      this.els.set(key, wrap);
      if (eng === 'gl')
        new maplibregl.Marker({ element: wrap, anchor: 'bottom' })
          .setLngLat([lng, lat])
          .addTo(this.map);
      else if (eng === 'lf') {
        wrap.className = 'pw';
        this.mk.set(
          key,
          L.marker([lat, lng], {
            icon: L.divIcon({ className: 'lfi', html: wrap, iconSize: [0, 0] }),
            keyboard: false
          }).addTo(this.map)
        );
      } else if (b) {
        wrap.className = 'pw';
        wrap.style.left = ((lng - b.o) / (b.O - b.o)) * 100 + '%';
        wrap.style.top = (1 - (lat - b.a) / (b.A - b.a)) * 100 + '%';
        $('#schema').appendChild(wrap);
      }
    };
    pf.forEach(f => {
      const wrap = document.createElement('div'),
        el = document.createElement('button');
      el.className = 'pin';
      el.type = 'button';
      el.innerHTML = `<span>${f.ps.length}</span>`;
      el.title = f.ps.map(nomeC).join(' e ');
      wrap.appendChild(el);
      wrap.appendChild(etichetta(f.ps.map(nomeC).join(' e '), f.ind));
      el.addEventListener('click', ev => {
        ev.stopPropagation();
        selFam(f.key, false);
      });
      piazza(f.key, f.lat, f.lng, wrap);
    });
    pl.forEach(l => {
      const wrap = document.createElement('div'),
        el = document.createElement('button');
      el.className = 'pin lug';
      el.type = 'button';
      el.innerHTML = `<span>${ic('star', 's')}</span>`;
      el.title = l.nome;
      wrap.appendChild(el);
      wrap.appendChild(etichetta(l.nome || "Luogo d'incontro", l.ind));
      el.addEventListener('click', ev => {
        ev.stopPropagation();
        selFam('L' + l.id, false);
      });
      piazza('L' + l.id, l.lat, l.lng, wrap);
    });
    if (b) {
      if (eng === 'gl')
        this.map.fitBounds(
          [
            [b.o, b.a],
            [b.O, b.A]
          ],
          { padding: 60, duration: 0 }
        );
      else if (eng === 'lf')
        this.map.fitBounds(
          [
            [b.a, b.o],
            [b.A, b.O]
          ],
          { padding: [40, 40] }
        );
    }
    this.aggiorna();
  },
  /* v0.95: «Sposta il punto»: il tocco sulla mappa fissa la posizione (l'indirizzo scritto non cambia). Si annulla con Ctrl+Z. */
  inizioSposta(k) {
    if (!this.map || this.eng === 'sch') return;
    this.sposta = k;
    $('#mapbox').classList.add('spo');
    rendiMapLista();
    toast('Tocca la mappa nel punto esatto. Esc per annullare.');
  },
  fineSposta() {
    this.sposta = null;
    $('#mapbox').classList.remove('spo');
    rendiMapLista();
  },
  clic(lat, lng) {
    const k = this.sposta;
    if (!k || !isFinite(lat) || !isFinite(lng)) return;
    const r = x => Math.round(x * 1e6) / 1e6;
    let nome = '';
    if (k[0] === 'L') {
      const l = S.luoghi.find(x => 'L' + x.id === k);
      if (!l) return this.fineSposta();
      l.lat = r(lat);
      l.lng = r(lng);
      nome = l.nome || "luogo d'incontro";
    } else {
      const f = famiglie().find(x => x.key === k);
      if (!f) return this.fineSposta();
      f.ps.forEach(p => {
        p.lat = r(lat);
        p.lng = r(lng);
      });
      nome = unitLabelF(f);
    }
    this.fineSposta();
    modificato(`Posizione sulla mappa scelta a mano: ${nome}`);
    this.sporca = true;
    renderSicuro();
    if (S.tab === 'mappa') this.mostra();
  },
  async mostra() {
    if (this.pronto && (this.sporca || this.sidUsato !== this.stileId())) this.reset();
    if (!this.pronto) await this.avvia();
    else this.ridim();
    this.aggiorna();
    if (S.mapSel) this.vai(S.mapSel, false);
  },
  ridim() {
    if (!this.map) return;
    try {
      this.eng === 'gl' ? this.map.resize() : this.map.invalidateSize();
    } catch (e) {}
  },
  vai(key, anim) {
    const f = this.fam.find(x => x.key === key) || this.lug.find(l => 'L' + l.id === key);
    if (!f || f.lat == null || !this.map) return;
    if (this.eng === 'gl')
      this.map.flyTo({ center: [f.lng, f.lat], zoom: 14, duration: anim === false ? 0 : 600 });
    else if (this.eng === 'lf') this.map.setView([f.lat, f.lng], 15, { animate: anim !== false });
  },
  aggiorna() {
    this.fam.forEach(f => {
      const w = this.els.get(f.key);
      if (!w) return;
      const el = w.firstChild,
        sel = S.mapSel === f.key;
      {
        const [c, t] = this.colore(f);
        el.style.setProperty('--c', c);
        el.style.setProperty('--pt', t);
      }
      w.style.display = S.mapVis.fr && this.visibile(f) ? '' : 'none';
      el.classList.toggle('sel', sel);
      w.classList.toggle('lbl', sel);
      if (this.eng === 'lf') {
        const m = this.mk.get(f.key);
        if (m) m.setZIndexOffset(sel ? 1000 : 0);
      } else w.style.zIndex = sel ? '5' : '';
    });
    this.lug.forEach(l => {
      const k = 'L' + l.id,
        w = this.els.get(k);
      if (!w) return;
      const sel = S.mapSel === k;
      w.style.display = S.mapVis.lu ? '' : 'none';
      w.firstChild.classList.toggle('sel', sel);
      w.classList.toggle('lbl', sel);
      if (this.eng === 'lf') {
        const m = this.mk.get(k);
        if (m) m.setZIndexOffset(sel ? 1000 : 500);
      } else w.style.zIndex = sel ? '6' : '4';
    });
    rendiMapLista();
  }
};
function rendiMapLista() {
  const fam = Mappa.pronto && Mappa.fam.length ? Mappa.fam : famiglieAttive();
  const l = S.mapVis.fr ? fam.filter(f => Mappa.filtrata(f)) : [];
  const nvis = l.filter(f => !MAPH.has(f.key)).length;
  $('#m-lista').innerHTML =
    (l.length
      ? `<div class="mselbar"><button class="btn sm" data-mall="1" type="button">Seleziona tutto</button><button class="btn sm" data-mnone="1" type="button">Deseleziona tutto</button><small class="mut" title="Spunta per mostrare un nome sulla mappa. Maiusc + clic: intervallo. Ctrl + clic: selezione multipla (se tutti sono visibili, mostra solo quello scelto).">${nvis} di ${l.length} sulla mappa</small></div>`
      : '') +
      l
        .map(f => {
          const [c, t] = Mappa.colore(f);
          return `<div class="mapitem${S.mapSel === f.key ? ' sel' : ''}" data-k="${f.key}"><label class="mck" title="Mostra sulla mappa (Maiusc: intervallo; Ctrl: selezione multipla)"><input type="checkbox" data-vk="${f.key}"${MAPH.has(f.key) ? '' : ' checked'}><span></span></label><span class="av" style="background:${c};color:${t}">${f.ps.length}</span><div><b>${esc(unitLabelF(f))}</b><small>${f.ind ? esc(f.ind) : 'senza indirizzo'}${f.lat == null && f.ind ? ' · senza posizione' : ''}</small></div></div>`;
        })
        .join('') ||
    `<div class="vuoto">${S.mapVis.fr ? (S.persone.length ? 'Nessun risultato.' : "Nessun fratello nell'elenco.") : 'Fratelli nascosti dalla mappa. <button class="btn sm" data-mostra="fr" type="button">Mostra</button>'}</div>`;
  const senza =
      fam.filter(f => f.lat == null && f.ind.trim()).length +
      S.luoghi.filter(x => x.lat == null && x.ind.trim()).length,
    g = $('#m-geo');
  g.hidden = !senza;
  if (!g.disabled) g.textContent = `Georeferenzia indirizzi (${senza})`;
  const d = $('#m-det');
  if (S.mapSel && S.mapSel[0] === 'L') {
    const lu = S.luoghi.find(x => 'L' + x.id === S.mapSel);
    if (lu) {
      d.hidden = false;
      d.innerHTML = `<h2>${esc(lu.nome || "Luogo d'incontro")}</h2><div class="ad">${lu.ind ? esc(lu.ind) : 'Indirizzo non indicato'}</div><div class="mut" style="font-size:.8rem;margin-bottom:.5rem">Luogo di celebrazione</div><div class="row">${lu.ind ? `<a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lu.ind)}">${ic('ext', 's')}Apri su Google Maps</a>` : ''}${spostaBtn(S.mapSel, lu.lat)}</div>${spostaNota(S.mapSel)}`;
      return;
    }
  }
  const f = fam.find(x => x.key === S.mapSel);
  if (!f) {
    d.hidden = true;
    return;
  }
  d.hidden = false;
  d.innerHTML = `<h2>${esc(unitLabelF(f))}</h2><div class="ad">${f.ind ? esc(f.ind) : 'Indirizzo non indicato'}</div><div style="margin-bottom:.6rem">${f.ps.map(p => `<div style="margin:.15rem 0"><b style="font-size:.88rem">${esc(nomeC(p))}</b> ${badgeR(p)}</div>`).join('')}</div><div class="row">${f.ind ? `<a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.ind)}">${ic('ext', 's')}Apri su Google Maps</a>` : ''}<button class="btn sm" data-sch="${f.ps[0].id}" type="button">Scheda</button>${spostaBtn(f.key, f.lat)}</div>${spostaNota(f.key)}`;
}
/* v0.95: pulsante «Sposta il punto» («Posiziona sulla mappa» se manca la posizione); non con la mappa schematica */
function spostaBtn(k, lat) {
  if (Mappa.sposta === k)
    return '<button class="btn sm" data-spoa="1" type="button">Annulla</button>';
  const no = !Mappa.map || Mappa.eng === 'sch';
  return `<button class="btn sm" data-spo="${esc(k)}" type="button"${no ? ' disabled title="Serve la mappa vera e propria, non quella schematica"' : ''}>${ic('map', 's')}${lat == null ? 'Posiziona sulla mappa' : 'Sposta il punto'}</button>`;
}
function spostaNota(k) {
  return Mappa.sposta === k
    ? '<div class="mut" style="font-size:.8rem;margin-top:.4rem">Tocca la mappa nel punto esatto. L\'indirizzo scritto non cambia; si annulla con Ctrl+Z.</div>'
    : '';
}
function selFam(k, vola) {
  S.mapSel = k;
  Mappa.aggiorna();
  rendiLuoghi();
  if (vola !== false) Mappa.vai(k, true);
}
$('#m-lista').addEventListener('click', e => {
  if (e.target.closest('.mck,.mselbar')) return;
  const mo = e.target.closest('[data-mostra]');
  if (mo) {
    S.mapVis.fr = true;
    $$('#m-vis [data-vis=fr]').forEach(b => b.classList.add('on'));
    Mappa.aggiorna();
    return;
  }
  const it = e.target.closest('.mapitem');
  if (it) selFam(it.dataset.k, true);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && Mappa.sposta) Mappa.fineSposta();
});
$('#m-det').addEventListener('click', e => {
  const sp = e.target.closest('[data-spo]');
  if (sp) return Mappa.inizioSposta(sp.dataset.spo);
  if (e.target.closest('[data-spoa]')) return Mappa.fineSposta();
  const b = e.target.closest('[data-sch]');
  if (b) {
    S.selId = +b.dataset.sch;
    rendiFratelli();
    rendiDettaglio();
    mostra('fratelli');
  }
});
$('#m-q').addEventListener('input', e => {
  S.mapQ = e.target.value;
  Mappa.aggiorna();
});
$('#m-flags').addEventListener('click', e => {
  const b = e.target.closest('[data-mf]');
  if (!b) return;
  const k = b.dataset.mf;
  S.mapF.has(k) ? S.mapF.delete(k) : S.mapF.add(k);
  b.classList.toggle('on');
  Mappa.aggiorna();
});
$('#m-vis').addEventListener('click', e => {
  const b = e.target.closest('[data-vis]');
  if (!b) return;
  const k = b.dataset.vis;
  S.mapVis[k] = !S.mapVis[k];
  b.classList.toggle('on', S.mapVis[k]);
  Mappa.aggiorna();
});
