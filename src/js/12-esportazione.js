/* ---- Esportazione: righe, CSV ed Excel (.xlsx) senza librerie ---- */
function etichetteFamiglia() {
  const m = new Map(),
    usate = new Map(),
    g = new Map();
  S.persone.forEach(p => {
    if (p.coppiaId != null) {
      if (!g.has(p.coppiaId)) g.set(p.coppiaId, []);
      g.get(p.coppiaId).push(p);
    }
  });
  g.forEach((l, id) => {
    if (l.length < 2) return;
    const a = l[0].cognome.trim(),
      b = l[1].cognome.trim();
    let e = norm(a) === norm(b) || !b ? a : !a ? b : a + ' / ' + b;
    if (!e) e = 'Famiglia';
    const n = (usate.get(e) || 0) + 1;
    usate.set(e, n);
    m.set(id, n > 1 ? e + ' ' + n : e);
  });
  return m;
}
function valoriElenco() {
  const fam = etichetteFamiglia();
  return S.persone.map(p => ({
    id: p.id,
    nome: p.nome,
    nome2: p.nome2 || '',
    cognome: p.cognome,
    sesso: p.sesso,
    coppia: p.coppiaId != null ? fam.get(p.coppiaId) || '' : '',
    telefono: p.tel,
    email: p.email,
    indirizzo: p.indirizzo,
    nasc: p.nasc || '',
    livello: livNome(p.livello),
    ruoli: RUOLI.filter(r => p.ruoli[r[0]])
      .map(r => r[2])
      .join(' + '),
    casa: p.casa ? 'sì' : '',
    auto: p.auto ? 'sì' : '',
    escludi: p.escludi ? 'sì' : '',
    forza: p.forza ? 'sì' : '',
    idoneo: p.idoneo ? 'sì' : '',
    dispS: p.dispS ? 'sì' : 'no',
    dispM: p.dispM ? 'sì' : 'no',
    ciclo: p.ciclo ? 'sì' : '',
    carismaNota: p.carismaNota,
    figli: p.figli,
    prec: p.prec || ''
  }));
}
function csvEsporta() {
  const rows = [XCOLS.map(c => c.h).join(';')];
  valoriElenco().forEach(o => rows.push(XCOLS.map(c => csvCella(o[c.k])).join(';')));
  scarica('tesseract-elenco.csv', '﻿' + rows.join('\r\n'));
}
const CRCT = (() => {
  const a = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    a[n] = c >>> 0;
  }
  return a;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRCT[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zipCrea(files) {
  const enc = new TextEncoder(),
    parts = [],
    cen = [];
  let off = 0;
  files.forEach(f => {
    const nm = enc.encode(f.n),
      d = enc.encode(f.d),
      crc = crc32(d);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true);
    lh.setUint16(4, 20, true);
    lh.setUint16(6, 0x0800, true);
    lh.setUint16(12, 0x21, true);
    lh.setUint32(14, crc, true);
    lh.setUint32(18, d.length, true);
    lh.setUint32(22, d.length, true);
    lh.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(lh.buffer), nm, d);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true);
    ch.setUint16(4, 20, true);
    ch.setUint16(6, 20, true);
    ch.setUint16(8, 0x0800, true);
    ch.setUint16(14, 0x21, true);
    ch.setUint32(16, crc, true);
    ch.setUint32(20, d.length, true);
    ch.setUint32(24, d.length, true);
    ch.setUint16(28, nm.length, true);
    ch.setUint32(42, off, true);
    cen.push(new Uint8Array(ch.buffer), nm);
    off += 30 + nm.length + d.length;
  });
  const cl = cen.reduce((s, x) => s + x.length, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cl, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}
const XE = s =>
  String(s)
    .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const XL = i => {
  let s = '';
  for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
  return s;
};
const XNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
  XRN = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
function xCella(r, c, v, s) {
  const ref = XL(c) + r;
  if (v === '' || v == null) return `<c r="${ref}" s="${s}"/>`;
  if (typeof v === 'number') return `<c r="${ref}" s="${s}"><v>${v}</v></c>`;
  return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${XE(v)}</t></is></c>`;
}
const XSTILI = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="${XNS}"><fonts count="3"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="14"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD9D9D9"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normale" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
function xlsxElenco(vuoto) {
  const dati = vuoto ? [] : valoriElenco(),
    ult = Math.max(vuoto ? 200 : dati.length + 30, 2),
    n = XCOLS.length,
    ml = XL(n - 1);
  let sd = `<row r="1" ht="36" customHeight="1">${XCOLS.map((c, j) => xCella(1, j, c.h, 1)).join('')}</row>`;
  for (let r = 2; r <= ult; r++) {
    const o = dati[r - 2];
    sd += `<row r="${r}">${XCOLS.map((c, j) => xCella(r, j, o ? (c.k === 'id' || c.k === 'prec' ? (o[c.k] === '' ? '' : +o[c.k]) : o[c.k]) : '', c.id ? 4 : c.al === 'c' ? 3 : 2)).join('')}</row>`;
  }
  const dv = XCOLS.map((c, j) => {
    const rng = `${XL(j)}2:${XL(j)}${ult}`,
      pr = `promptTitle="${XE(c.h.slice(0, 32))}" prompt="${XE(hintCol(c).slice(0, 255))}" showInputMessage="1" allowBlank="1"`;
    if (c.sn || c.lista)
      return `<dataValidation type="list" errorStyle="warning" showErrorMessage="1" errorTitle="Valore non previsto" error="Scegliere un valore dall'elenco." ${pr} sqref="${rng}"><formula1>"${XE((c.sn ? ['sì', 'no'] : c.lista).join(','))}"</formula1></dataValidation>`;
    return `<dataValidation ${pr} sqref="${rng}"/>`;
  }).join('');
  const f1 =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${XNS}"><sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane xSplit="3" ySplit="1" topLeftCell="D2" activePane="bottomRight" state="frozen"/><selection pane="topRight"/><selection pane="bottomLeft"/><selection pane="bottomRight" activeCell="D2" sqref="D2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${XCOLS.map((c, j) => `<col min="${j + 1}" max="${j + 1}" width="${c.w}" customWidth="1"/>`).join('')}</cols><sheetData>${sd}</sheetData><autoFilter ref="A1:${ml}${ult}"/><dataValidations count="${XCOLS.length}">${dv}</dataValidations><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`.replace(
      '<sheetViews>',
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews>'
    );
  const riga = (a, b, c, s) => [a, b, c].map((v, j) => xCella(0, j, v, s)).join('');
  const IST = [
    ['Come compilare', null, null, 8],
    [
      "Una riga per ogni persona nel foglio «Persone». L'intestazione (riga 1) non va modificata, spostata né eliminata; le colonne non necessarie possono restare vuote.",
      null,
      null,
      6
    ],
    [
      'Coppie: i coniugi occupano due righe distinte con lo stesso testo nella colonna «Famiglia» (ad esempio «Rossi»). Se i cognomi sono diversi, usare lo stesso testo in entrambe (ad esempio «Bruno / Pellegrini»). I singoli lasciano la cella vuota.',
      null,
      null,
      6
    ],
    [
      'Le colonne con elenco a discesa (Sesso, Frequenza e i campi sì/no) mostrano i valori ammessi. Quando si seleziona una cella compare un breve suggerimento. Nei campi sì/no una cella vuota significa «no», salvo per le due disponibilità, dove vuoto significa «sì».',
      null,
      null,
      6
    ],
    ['Frequenza: ' + LIV.map(l => l[1] + ' (' + l[2] + ')').join('; ') + '.', null, null, 6],
    [
      'Ruoli: uno o più, separati da «+» (esempio: «Cantore + Lettore»). Valori: ' +
        RUOLI.map(r => r[2]).join(', ') +
        '.',
      null,
      null,
      6
    ],
    [
      'Disponibile Gruppo unico riguarda il sorteggio del gruppo unico (' +
        incNome('sab') +
        '); Disponibile Distribuzione quello dei gruppi delle case (' +
        incNome('mar') +
        ').',
      null,
      null,
      6
    ],
    [
      'ID: numero progressivo assegnato da Tesseract, utile per ordinare; per le nuove persone resta vuoto. File generato da Tesseract v' +
        SW_VER +
        ' il ' +
        new Date().toLocaleDateString('it-IT') +
        '.',
      null,
      null,
      6
    ],
    ['', null, null, 0],
    ['Colonna', 'Che cosa inserire', 'Valori ammessi', 1],
    ...XCOLS.map(c => [
      c.h,
      hintCol(c),
      c.sn ? 'sì / no' : c.lista ? c.lista.join(', ') : 'testo libero',
      7
    ])
  ];
  let rs = '';
  IST.forEach((r, i) => {
    const nr = i + 1,
      unica = r[1] === null;
    rs += `<row r="${nr}"${unica && r[3] === 6 ? ' ht="' + 15 * Math.ceil(r[0].length / 105) + '" customHeight="1"' : ''}>${unica ? xCella(nr, 0, r[0], r[3]) : [0, 1, 2].map(j => xCella(nr, j, r[j], r[3])).join('')}</row>`;
  });
  const merge = IST.map((r, i) =>
    r[1] === null && r[3] === 6 ? `<mergeCell ref="A${i + 1}:C${i + 1}"/>` : ''
  ).join('');
  const f2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${XNS}"><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="28" customWidth="1"/><col min="2" max="2" width="78" customWidth="1"/><col min="3" max="3" width="56" customWidth="1"/></cols><sheetData>${rs}</sheetData><mergeCells count="${IST.filter(r => r[1] === null && r[3] === 6).length}">${merge}</mergeCells><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/></worksheet>`;
  const wb = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${XNS}" xmlns:r="${XRN}"><bookViews><workbookView activeTab="0"/></bookViews><sheets><sheet name="Persone" sheetId="1" r:id="rId1"/><sheet name="Istruzioni" sheetId="2" r:id="rId2"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Persone!$A$1:$${ml}$${ult}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="0">Persone!$1:$1</definedName></definedNames></workbook>`;
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipCrea([
    {
      n: '[Content_Types].xml',
      d: `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`
    },
    {
      n: '_rels/.rels',
      d: `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${XRN}/officeDocument" Target="xl/workbook.xml"/></Relationships>`
    },
    { n: 'xl/workbook.xml', d: wb },
    {
      n: 'xl/_rels/workbook.xml.rels',
      d: `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${XRN}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${XRN}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${XRN}/styles" Target="styles.xml"/></Relationships>`
    },
    { n: 'xl/styles.xml', d: XSTILI },
    { n: 'xl/worksheets/sheet1.xml', d: f1 },
    { n: 'xl/worksheets/sheet2.xml', d: f2 }
  ]);
}
function xlsxEsporta(vuoto) {
  scarica(
    vuoto ? 'tesseract-modello.xlsx' : 'tesseract-elenco.xlsx',
    xlsxElenco(vuoto),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
}
async function zipLeggi(buf) {
  const u = new Uint8Array(buf),
    dv = new DataView(buf),
    dec = new TextDecoder();
  let e = u.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('il file non è un archivio .xlsx valido');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const out = {};
  for (let i = 0; i < n; i++) {
    const met = dv.getUint16(p + 10, true),
      cs = dv.getUint32(p + 20, true),
      nl = dv.getUint16(p + 28, true),
      xl = dv.getUint16(p + 30, true),
      cm = dv.getUint16(p + 32, true),
      lo = dv.getUint32(p + 42, true),
      nm = dec.decode(u.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cm;
    if (!/\.(xml|rels)$/.test(nm)) continue;
    const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
    let d = u.subarray(ds, ds + cs);
    if (met === 8) {
      if (typeof DecompressionStream === 'undefined')
        throw new Error('browser non compatibile: salvare il file come CSV');
      d = new Uint8Array(
        await new Response(
          new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
        ).arrayBuffer()
      );
    } else if (met !== 0) continue;
    out[nm] = dec.decode(d);
  }
  return out;
}
async function xlsxRighe(buf) {
  const F = await zipLeggi(buf),
    P = s => new DOMParser().parseFromString(s, 'application/xml'),
    NS = (d, n) => Array.from(d.getElementsByTagNameNS('*', n)),
    TT = el =>
      NS(el, 't')
        .map(x => x.textContent)
        .join('');
  if (!F['xl/workbook.xml']) throw new Error('non è un file Excel (.xlsx)');
  const ss = F['xl/sharedStrings.xml']
    ? NS(P(F['xl/sharedStrings.xml']), 'si').map(si =>
        Array.from(si.children)
          .filter(c => c.localName === 't' || c.localName === 'r')
          .map(c => (c.localName === 't' ? c.textContent : TT(c)))
          .join('')
      )
    : [];
  const fm = {},
    xfs = [];
  if (F['xl/styles.xml']) {
    const sd = P(F['xl/styles.xml']);
    NS(sd, 'numFmt').forEach(x => {
      fm[x.getAttribute('numFmtId')] = x.getAttribute('formatCode');
    });
    const cx = NS(sd, 'cellXfs')[0];
    if (cx) Array.from(cx.children).forEach(x => xfs.push(+x.getAttribute('numFmtId') || 0));
  }
  const eData = id => {
    if ((id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 58)) return true;
    const c = fm[id];
    return !!c && /[dmy]/i.test(c.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''));
  };
  const rel = {};
  if (F['xl/_rels/workbook.xml.rels'])
    NS(P(F['xl/_rels/workbook.xml.rels']), 'Relationship').forEach(x => {
      rel[x.getAttribute('Id')] = x.getAttribute('Target');
    });
  const fogli = NS(P(F['xl/workbook.xml']), 'sheet').map(s => {
    let tg = rel[s.getAttributeNS(XRN, 'id') || s.getAttribute('r:id')] || '';
    tg = tg.replace(/^\//, '');
    return tg.startsWith('xl/') ? tg : 'xl/' + tg;
  });
  const leggi = f => {
    const rows = [];
    if (!F[f]) return rows;
    NS(P(F[f]), 'row').forEach(rw => {
      const rr = [];
      let seq = 0;
      Array.from(rw.children).forEach(c => {
        if (c.localName !== 'c') return;
        let ci = seq;
        const ref = c.getAttribute('r'),
          m = ref && /^([A-Z]+)/.exec(ref);
        if (m) {
          ci = 0;
          for (const ch of m[1]) ci = ci * 26 + ch.charCodeAt(0) - 64;
          ci--;
        }
        seq = ci + 1;
        const tp = c.getAttribute('t'),
          ve = Array.from(c.children).find(x => x.localName === 'v'),
          ie = Array.from(c.children).find(x => x.localName === 'is');
        let v = '';
        if (tp === 'inlineStr' && ie) v = TT(ie);
        else if (ve) {
          v = ve.textContent;
          if (tp === 's') v = ss[+v] == null ? '' : ss[+v];
          else if (tp === 'b') v = v === '1' ? 'sì' : 'no';
          else if (tp !== 'str' && tp !== 'e' && v !== '' && !isNaN(+v)) {
            if (eData(xfs[+c.getAttribute('s') || 0])) {
              const d = new Date(Date.UTC(1899, 11, 30) + Math.round(+v) * 864e5);
              v =
                String(d.getUTCDate()).padStart(2, '0') +
                '/' +
                String(d.getUTCMonth() + 1).padStart(2, '0') +
                '/' +
                d.getUTCFullYear();
            } else v = String(+v);
          }
        }
        while (rr.length < ci) rr.push('');
        rr[ci] = String(v).trim();
      });
      rows.push(rr);
    });
    return rows;
  };
  let primo = null;
  for (const f of fogli) {
    const r = leggi(f);
    if (primo === null) primo = r;
    const k = r.slice(0, 6).findIndex(x => x.some(h => colDa(h) === 'nome'));
    if (k >= 0) return r.slice(k);
  }
  return primo || [];
}
$('#f-csv').addEventListener('click', () =>
  modale(
    `<h2>Importa ed esporta</h2><p class="mut" style="font-size:.88rem;line-height:1.5;margin:.3rem 0 1rem">Il formato consigliato è un file Excel (.xlsx): ha l'intestazione in grassetto, le colonne dimensionate, gli elenchi a discesa e un foglio di istruzioni, e può essere inviato così com'è a chi deve compilarlo e poi importato di nuovo. Sono accettati anche file CSV. I coniugi occupano due righe con lo stesso testo nella colonna «Famiglia»; una riga con due nomi uniti da «e» (ad esempio «Claudio e Daniela») è importata come coppia.</p><div class="csvb"><button class="btn" id="csv-i" type="button">Importa da file (Excel o CSV)…</button><button class="btn" id="csv-x" type="button">Esporta l'elenco in Excel</button><button class="btn" id="csv-m" type="button">Scarica il modello Excel vuoto</button><button class="btn" id="csv-e" type="button">Esporta l'elenco in CSV</button><button class="btn" id="csv-p" type="button">Elenco della comunità in PDF (stampa)…</button></div><div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      $('#csv-i', h).addEventListener('click', () => {
        $('#f-file').click();
        chiudiHost();
      });
      $('#csv-e', h).addEventListener('click', csvEsporta);
      $('#csv-x', h).addEventListener('click', () => xlsxEsporta(false));
      $('#csv-m', h).addEventListener('click', () => xlsxEsporta(true));
      $('#csv-p', h).addEventListener('click', apriPdfElenco);
    }
  )
);
$('#f-file').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const buf = await f.arrayBuffer();
  let r;
  try {
    if (new Uint8Array(buf.slice(0, 2)).join() === '80,75') r = csvLeggiRighe(await xlsxRighe(buf));
    else {
      let t;
      try {
        t = new TextDecoder('utf-8', { fatal: true }).decode(buf);
      } catch (x) {
        t = new TextDecoder('windows-1252').decode(buf);
      }
      r = csvLeggi(t);
    }
  } catch (x) {
    toast('File non leggibile: ' + ((x && x.message) || x));
    return;
  }
  if (r.errore) {
    toast(r.errore);
    return;
  }
  if (G.fitt) {
    init(false);
    azzeraSessione();
    renderTutto();
  }
  modale(
    `<h2>Importa da file</h2><p style="margin:.3rem 0 .8rem">Letti <b>${r.persone.length}</b> fratelli, di cui <b>${r.coppie}</b> coppie.</p>${r.avvisi.length ? `<div class="note" style="margin-bottom:.8rem"><svg class="i s"><use href="#i-info"/></svg><span>${r.avvisi.slice(0, 6).map(esc).join('<br>')}${r.avvisi.length > 6 ? `<br>… e altri ${r.avvisi.length - 6} avvisi` : ''}</span></div>` : ''}
    <div class="seg" id="im-modo" style="margin-bottom:.6rem"><button data-v="sostituisci" class="on" type="button">Sostituisci l'elenco</button><button data-v="aggiungi" type="button">Aggiungi ai presenti</button></div>
    <div class="mut" style="font-size:.8rem;margin-bottom:1rem">Sostituendo, i fratelli con lo stesso nome e cognome mantengono identità, contatori e posizione sulla mappa; gli altri vengono eliminati. I sorteggi in corso vengono azzerati. L'operazione si può annullare dall'elenco.</div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="im-ok" type="button">Importa</button></div>`,
    h => {
      let modo = 'sostituisci';
      $('#im-modo', h).addEventListener('click', ev => {
        const b = ev.target.closest('button');
        if (!b) return;
        modo = b.dataset.v;
        $$('#im-modo button', h).forEach(x => x.classList.toggle('on', x === b));
      });
      $('#im-ok', h).addEventListener('click', async () => {
        chiudiHost();
        /* v0.74.1: con Google l'importazione apre una bozza; il file della comunità cambia solo con «Sostituisci». */
        if (bozzaUsata()) {
          await bozzaApri('csv', '', () => applicaImport(r.persone, modo, r.cols));
          toast('Importazione aperta come bozza: il file della comunità non è cambiato.');
          return;
        }
        applicaImport(r.persone, modo, r.cols);
        toast('Importazione completata.');
      });
    }
  );
});

$('#f-mod').addEventListener('click', e => {
  const b = e.target.closest('button[data-v]');
  if (!b) return;
  modTab = b.dataset.v === 'mod';
  LS.s('modTab', modTab);
  rendiFratelli();
});

(() => {
  const fr = $('#f-tab').closest('.frm');
  const sv = innerWidth > 1000 ? false : LS.g('filtriAperti2', innerWidth > 760);
  fr.classList.toggle('fcoll', !sv);
  $('#f-filtri').setAttribute('aria-expanded', String(sv));
  $('#f-filtri').addEventListener('click', () => {
    const c = fr.classList.toggle('fcoll');
    $('#f-filtri').setAttribute('aria-expanded', String(!c));
    if (innerWidth <= 1000) LS.s('filtriAperti2', !c);
  });
  document.addEventListener('click', e => {
    if (innerWidth <= 1000 || fr.classList.contains('fcoll')) return;
    if (e.target.closest('#f-panel,#f-filtri,.pop')) return;
    chiudiPanFiltri();
  });
})();
function chiudiPanFiltri() {
  if (innerWidth <= 1000) return;
  const fr = $('#f-tab').closest('.frm');
  fr.classList.add('fcoll');
  $('#f-filtri').setAttribute('aria-expanded', 'false');
}
$('#f-chips').addEventListener('click', e => {
  const b = e.target.closest('[data-fc]');
  if (!b) return;
  const k = b.dataset.fc;
  if (k === '*') {
    azzeraFiltri();
    return;
  }
  if (k === 'tipo') filt.tipo = 'tutti';
  else if (k === 'liv') {
    filt.fmin = 1;
    filt.fmax = 4;
  } else if (k[0] === 'r') filt.ruoli.delete(k.slice(2));
  else if (k[0] === 'f') filt.fl.delete(k.slice(2));
  else if (k[0] === 'c') delete filt.col[k.slice(2)];
  rendiFratelli();
});
