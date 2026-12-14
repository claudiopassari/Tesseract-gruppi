/* ---- Compleanni ---- */
function nascParse(s) {
  const r = pdx(s, false);
  return r && !r.err ? r : null;
}
const MESI_IT = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre'
];
/* ---- Date (v0.43): lettura tollerante, campo con calendario, righe senza nome ---- */
const MESI_K = {
  gen: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  mag: 5,
  giu: 6,
  lug: 7,
  ago: 8,
  set: 9,
  ott: 10,
  nov: 11,
  dic: 12
};
function pdx(v, fut) {
  var s = String(v == null ? '' : v)
    .toLowerCase()
    .replace(/[‘’`´]/g, "'")
    .replace(/[‐-―]/g, '-');
  s = s
    .replace(/\b(nato|nata|nati|nel|il|del|di|dal|data|anno|giorno|compleanno|in)\b/g, ' ')
    .replace(/\bprimo\b/g, '1')
    .replace(/'(\d{2})\b/g, ' $1')
    .replace(/[\\|:,;_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\s+|\s+$/g, '');
  if (!s) return null;
  var AA = new Date().getFullYear(),
    YY = AA % 100,
    g,
    m,
    a = null,
    x;
  function anno(t) {
    var n = +t;
    if (t.length === 2) n = fut ? 2000 + n : n > YY ? 1900 + n : 2000 + n;
    return n;
  }
  if ((x = /^(\d{4})\s*[\/\-. ]\s*(\d{1,2})\s*[\/\-. ]\s*(\d{1,2})$/.exec(s))) {
    a = +x[1];
    m = +x[2];
    g = +x[3];
  } else if (
    (x =
      /^(\d{1,2})\s*(?:°|º)?\s*[\/\-. ]?\s*([a-zà-ù]{3,10})\.?(?:\s*[\/\-. ]?\s*(\d{4}|\d{2}))?\s*[.\/\-]*$/.exec(
        s
      ))
  ) {
    var k = MESI_K[x[2].slice(0, 3)];
    if (!k) return { err: 'Mese non riconosciuto: «' + x[2] + '».' };
    g = +x[1];
    m = k;
    if (x[3]) a = anno(x[3]);
  } else if (
    (x = /^(\d{1,2})\s*[\/\-. ]+\s*(\d{1,2})(?:\s*[\/\-. ]+\s*(\d{4}|\d{2}))?\s*[\/\-. ]*$/.exec(s))
  ) {
    g = +x[1];
    m = +x[2];
    if (x[3]) a = anno(x[3]);
  } else if ((x = /^(\d{2})(\d{2})(\d{4}|\d{2})?$/.exec(s))) {
    g = +x[1];
    m = +x[2];
    if (x[3]) a = anno(x[3]);
  } else
    return {
      err: 'Formato non riconosciuto: scrivi ad esempio 05/03/1975, 5 marzo 1975 oppure 5/3.'
    };
  if (m < 1 || m > 12) return { err: 'Mese non valido: ' + m + '.' };
  if (g < 1 || g > 31) return { err: 'Giorno non valido: ' + g + '.' };
  if (g > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1])
    return { err: 'Il ' + g + ' ' + MESI_IT[m - 1].toLowerCase() + ' non esiste.' };
  if (a !== null) {
    if (a < 1900) return { err: 'Anno anteriore al 1900.' };
    var d = new Date(a, m - 1, g);
    if (d.getMonth() !== m - 1)
      return { err: 'Il ' + g + ' ' + MESI_IT[m - 1].toLowerCase() + ' ' + a + ' non esiste.' };
    if (!fut && d > new Date()) return { err: 'La data è nel futuro.' };
  }
  return { g: g, m: m, a: a };
}

const dtFmt = r => `${z2(r.g)}/${z2(r.m)}${r.a ? '/' + r.a : ''}`;
const isoIt = k => (k ? `${k.slice(8, 10)}/${k.slice(5, 7)}/${k.slice(0, 4)}` : '');
const RE_DF =
  /\(?\s*(\d{1,2}\s*(?:[\/.\-]\s*\d{1,2}|\s+[a-zà-ù]{3,10}\.?|[a-zà-ù]{3,10}\.?)(?:\s*[\/.\-\s]\s*\d{2,4})?)\s*\)?/i;
function dtHtml(attr, val, ph, o) {
  o = o || {};
  const bad = val && !o.fut && !nascParse(val);
  return `<span class="dtf"><input type="text" class="dtin${bad ? ' dterr' : ''}" autocomplete="off" ${o.fut ? 'data-fut="1" ' : ''}${attr} value="${esc(val || '')}" placeholder="${ph || 'GG/MM/AAAA'}"${bad ? ' title="Data non riconosciuta"' : ''}><button type="button" class="dtb" data-dtb="${o.fut ? 'fut' : o.fig ? 'figli' : 'nasc'}" aria-label="${esc(o.lab || 'Apri il calendario')}" title="Calendario">${ic('cal')}</button></span>`;
}
function figliInserisci(val, pos, str) {
  const segs = [];
  const re = /[^,;]+/g;
  let m;
  while ((m = re.exec(val))) segs.push({ a: m.index, b: m.index + m[0].length, t: m[0] });
  const s = segs.find(x => pos >= x.a && pos <= x.b) || segs[segs.length - 1];
  if (!s) return null;
  const m2 = RE_DF.exec(s.t),
    nome = (m2 ? s.t.replace(m2[0], ' ') : s.t)
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[()\s-]+$/, '')
      .replace(/^[()\s-]+/, '');
  if (!nome) return null;
  return (
    val.slice(0, s.a) + (/^\s/.test(s.t) ? ' ' : '') + nome + ' (' + str + ')' + val.slice(s.b)
  );
}
function figliSegmento(val, pos) {
  const re = /[^,;]+/g;
  let m,
    last = null;
  while ((m = re.exec(val))) {
    last = m[0];
    if (pos >= m.index && pos <= m.index + m[0].length) return m[0];
  }
  return last || '';
}
function dtApri(inp, bt, o) {
  o = o || {};
  if (DPP && DPP.bt === bt) {
    dpChiudi(true);
    return;
  }
  dpChiudi();
  const oggi = new Date(),
    AA = oggi.getFullYear();
  let ini = null;
  if (o.fig) {
    const m = RE_DF.exec(
      figliSegmento(inp.value, inp.selectionStart == null ? inp.value.length : inp.selectionStart)
    );
    if (m) {
      const r = pdx(m[1], false);
      if (r && !r.err) ini = r;
    }
  } else {
    const r = pdx(inp.value, !!o.fut);
    if (r && !r.err) ini = r;
  }
  let y = ini ? (ini.a === null ? 0 : ini.a) : o.fut ? AA : o.fig ? AA - 8 : 1980,
    mo = ini ? ini.m : o.fut ? oggi.getMonth() + 1 : 1,
    gs = ini ? ini.g : 0;
  const yMax = o.fut ? AA + 5 : AA,
    yMin = o.fut ? AA : 1900,
    annoNoto = !o.fut;
  const el = document.createElement('div');
  el.className = 'dpp dtp';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Selezione della data');
  document.body.appendChild(el);
  const pos = () => {
    const r = bt.getBoundingClientRect(),
      W = window.innerWidth,
      H = window.innerHeight,
      pw = el.offsetWidth,
      ph = el.offsetHeight;
    const x = Math.min(Math.max(8, r.right - pw), Math.max(8, W - pw - 8));
    let yy = r.bottom + 6;
    if (yy + ph > H - 8) {
      const su = r.top - ph - 6;
      yy = su >= 8 ? su : Math.max(8, H - ph - 8);
    }
    el.style.left = Math.max(8, x) + 'px';
    el.style.top = yy + 'px';
  };
  const rendi = () => {
    const yy = y || 2024,
      nG = new Date(yy, mo, 0).getDate(),
      off = (new Date(yy, mo - 1, 1).getDay() + 6) % 7;
    let g =
      ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
        .map(x => `<div class="dpw">${x}</div>`)
        .join('') + '<div></div>'.repeat(off);
    for (let d = 1; d <= nG; d++) {
      const k = new Date(yy, mo - 1, d),
        blocca = (!o.fut && y && k > oggi) || (o.fut && ymd(k) < ymd(oggi));
      g += `<button type="button" class="dpd${d === gs ? ' a b' : ''}" data-g="${d}"${blocca ? ' disabled style="opacity:.3;cursor:default"' : ''} aria-label="${d} ${MESI_IT[mo - 1]}">${d}</button>`;
    }
    let ys = '';
    for (let a = yMax; a >= yMin; a--)
      ys += `<option value="${a}"${a === y ? ' selected' : ''}>${a}</option>`;
    if (annoNoto) ys += `<option value="0"${y === 0 ? ' selected' : ''}>anno non noto</option>`;
    el.innerHTML = `<div class="dph"><button type="button" data-nav="-1" aria-label="Mese precedente">${ic('cl')}</button><div class="dtp-s"><select data-sm aria-label="Mese">${MESI_IT.map((n, i) => `<option value="${i + 1}"${i + 1 === mo ? ' selected' : ''}>${n}</option>`).join('')}</select><select data-sy aria-label="Anno">${ys}</select></div><button type="button" data-nav="1" aria-label="Mese successivo">${ic('cr')}</button></div><div class="dpg" role="grid">${g}</div><div class="dpf"><small></small>${o.fig || o.fut ? '' : '<button type="button" class="btn sm" data-clr="1">Cancella</button>'}<button type="button" class="btn sm" data-chiudi="1">Chiudi</button></div>`;
    pos();
  };
  const applica = d => {
    const r = { g: d, m: mo, a: y || null };
    const s = dtFmt(r);
    if (o.fig) {
      const nv = figliInserisci(
        inp.value,
        inp.selectionStart == null ? inp.value.length : inp.selectionStart,
        s
      );
      if (nv === null) {
        toast('Scrivere prima il nome del figlio, poi scegliere la data.');
        return;
      }
      inp.value = nv;
    } else if (o.fut) {
      inp.value = dtFmt({ g: d, m: mo, a: y });
    } else inp.value = s;
    inp.classList.remove('dterr');
    inp.removeAttribute('title');
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    dpChiudi(true);
  };
  el.addEventListener('click', ev => {
    const n = ev.target.closest('[data-nav]');
    if (n) {
      mo += +n.dataset.nav;
      if (mo < 1) {
        mo = 12;
        if (y > yMin) y--;
      } else if (mo > 12) {
        mo = 1;
        if (y && y < yMax) y++;
      }
      gs = 0;
      rendi();
      return;
    }
    if (ev.target.closest('[data-chiudi]')) {
      dpChiudi(true);
      return;
    }
    if (ev.target.closest('[data-clr]')) {
      inp.value = '';
      inp.classList.remove('dterr');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      dpChiudi(true);
      return;
    }
    const d = ev.target.closest('[data-g]');
    if (d && !d.disabled) applica(+d.dataset.g);
  });
  el.addEventListener('change', ev => {
    if (ev.target.matches('[data-sm]')) {
      mo = +ev.target.value;
      gs = 0;
      rendi();
    } else if (ev.target.matches('[data-sy]')) {
      y = +ev.target.value;
      gs = 0;
      rendi();
    }
  });
  const key = ev => {
    if (DPP && ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      dpChiudi(true);
    }
  };
  const out = ev => {
    if (!el.contains(ev.target) && !bt.contains(ev.target)) dpChiudi(false);
  };
  DPP = { el, bt, out, key, pos };
  document.addEventListener('pointerdown', out, true);
  document.addEventListener('keydown', key, true);
  window.addEventListener('resize', pos);
  rendi();
}
/* normalizzazione al termine della digitazione: cambia la scrittura, non il dato */
document.addEventListener(
  'change',
  e => {
    const t = e.target;
    if (!t || !t.classList || !t.classList.contains('dtin')) return;
    const v = t.value.trim();
    if (!v) {
      t.classList.remove('dterr');
      t.removeAttribute('title');
      return;
    }
    const fut = t.dataset.fut === '1',
      r = pdx(v, fut);
    if (!r || r.err) {
      t.classList.add('dterr');
      t.title = (r && r.err) || 'Data non riconosciuta';
      toast((r && r.err) || 'Data non riconosciuta.');
      return;
    }
    let f;
    if (fut) {
      let a = r.a;
      if (!a) {
        const n = new Date();
        a = n.getFullYear();
        if (ymd(new Date(a, r.m - 1, r.g)) < ymd(n)) a++;
      }
      f = dtFmt({ g: r.g, m: r.m, a });
    } else f = dtFmt(r);
    t.classList.remove('dterr');
    t.removeAttribute('title');
    if (f !== t.value) {
      t.value = f;
      t.dispatchEvent(new Event('input', { bubbles: true }));
    }
  },
  true
);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-dtb]');
  if (!b || b.disabled) return;
  const i = b.parentElement.querySelector('input');
  if (!i) return;
  e.preventDefault();
  const m = b.dataset.dtb;
  dtApri(i, b, { fut: m === 'fut', fig: m === 'figli' });
});
/* nome e cognome sono obbligatori: se si svuota il campo, si ripristina il valore precedente */
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t && t.dataset && (t.dataset.k === 'nome' || t.dataset.k === 'cognome'))
    t.dataset.prev = t.value;
});
document.addEventListener(
  'change',
  e => {
    const t = e.target;
    if (!t || !t.dataset || (t.dataset.k !== 'nome' && t.dataset.k !== 'cognome')) return;
    if (t.value.trim() === '' && t.dataset.prev && t.dataset.prev.trim() !== '') {
      t.value = t.dataset.prev;
      t.dispatchEvent(new Event('input', { bubbles: true }));
      toast('Nome e cognome sono obbligatori: il valore precedente è stato ripristinato.');
    }
  },
  true
);
function dlgPersona(o) {
  return new Promise(res => {
    let dup = false;
    modale(
      `<h2>${esc(o.tit)}</h2><div class="inl"><div class="fld in-c"><label for="np-n">Nome *</label><input type="text" id="np-n" value="${esc(o.nome || '')}" autocomplete="off" autofocus></div><div class="fld in-c"><label for="np-c">Cognome *</label><input type="text" id="np-c" value="${esc(o.cognome || '')}" autocomplete="off"></div></div>${o.sesso ? '' : `<div class="fld" style="max-width:10rem"><label for="np-s">Sesso</label><select id="np-s"><option value="" selected>— scegli —</option><option value="M">Uomo</option><option value="F">Donna</option></select></div>`}<div class="note" id="np-e" hidden></div><div class="row" style="justify-content:flex-end;margin-top:.7rem"><button class="btn" id="np-x" type="button">Annulla</button><button class="btn pri" id="np-ok" type="button">${o.ok || 'Aggiungi'}</button></div>`,
      h => {
        const n = $('#np-n', h),
          c = $('#np-c', h),
          e = $('#np-e', h),
          ok = $('#np-ok', h);
        const msg = t => {
          e.hidden = !t;
          e.textContent = t || '';
        };
        [n, c].forEach(i =>
          i.addEventListener('input', () => {
            if (dup) {
              dup = false;
              ok.textContent = o.ok || 'Aggiungi';
            }
            msg('');
          })
        );
        [n, c].forEach(i =>
          i.addEventListener('keydown', ev => {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              ok.click();
            }
          })
        );
        $('#np-x', h).addEventListener('click', () => {
          chiudiHost();
          res(null);
        });
        ok.addEventListener('click', () => {
          const nv = n.value.trim(),
            cv = c.value.trim();
          if (!nv || !cv) {
            msg('Nome e cognome sono entrambi obbligatori.');
            (!nv ? n : c).focus();
            return;
          }
          const ex = S.persone.find(q => norm(q.nome) === norm(nv) && norm(q.cognome) === norm(cv));
          if (ex && !dup) {
            dup = true;
            ok.textContent = 'Aggiungi comunque';
            msg(
              'Esiste già un fratello con questo nome e cognome: ' +
                nomeC(ex) +
                '. Premere «Aggiungi comunque» per inserirlo ugualmente.'
            );
            return;
          }
          const s = o.sesso || $('#np-s', h).value;
          if (!s) {
            msg('Indicare il sesso.');
            $('#np-s', h).focus();
            return;
          }
          chiudiHost();
          res({ nome: nv, cognome: cv, sesso: s });
        });
      },
      true
    );
  });
}
/* v0.65.4: scelta del fratello con cui formare una famiglia: elenco visibile con ricerca, al posto della tendina. Restituisce il fratello scelto o null. */
function dlgFamiglia(p0) {
  return new Promise(res => {
    const ok0 = q =>
      q.coppiaId == null &&
      q.id !== p0.id &&
      !(q.sesso && q.sesso === p0.sesso) &&
      (String(q.nome).trim() || String(q.cognome).trim());
    const cand = S.persone
      .filter(ok0)
      .sort(
        (a, b) =>
          (norm(b.cognome) === norm(p0.cognome)) - (norm(a.cognome) === norm(p0.cognome)) ||
          String(a.cognome).localeCompare(String(b.cognome), 'it') ||
          String(a.nome).localeCompare(String(b.nome), 'it')
      );
    let sel = null;
    modale(
      `<div class="fam-w"><h2>Unisci come famiglia</h2><p class="mut" style="font-size:.86rem;margin:.2rem 0 .6rem">Scegli con chi forma una famiglia <b>${esc(nomeC(p0))}</b>. Sono elencati i fratelli non ancora in una famiglia, di sesso opposto o non indicato.</p>
  <input type="text" id="fm-q" placeholder="Cerca per nome, cognome o indirizzo" autocomplete="off" aria-label="Cerca" style="width:100%;margin-bottom:.5rem">
  <div id="fm-l" class="fm-l" role="listbox" aria-label="Fratelli">${cand.map(q => `<button type="button" class="fm-r" role="option" aria-selected="false" data-id="${q.id}" data-s="${esc(norm([q.nome, q.cognome, q.indirizzo].join(' ')))}"><b>${esc(q.cognome)}</b> ${esc(q.nome)}${q.sesso ? ` <span class="mut">${q.sesso === 'F' ? '♀' : '♂'}</span>` : ''}<small class="mut">${esc(q.indirizzo || '')}</small></button>`).join('') || '<div class="vuoto">Nessun fratello disponibile.</div>'}</div>
  <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" id="fm-x" type="button">Annulla</button><button class="btn pri" id="fm-ok" type="button" disabled>Unisci come famiglia</button></div></div>`,
      h => {
        const l = $('#fm-l', h),
          ok = $('#fm-ok', h),
          q = $('#fm-q', h);
        q.focus();
        const scegli = r => {
          sel = r ? +r.dataset.id : null;
          $$('.fm-r', h).forEach(x => {
            const on = x === r;
            x.classList.toggle('on', on);
            x.setAttribute('aria-selected', String(on));
          });
          ok.disabled = !r;
        };
        const fine = () => {
          if (sel == null) return;
          const c = S.byId.get(sel);
          chiudiHost();
          res(c || null);
        };
        l.addEventListener('click', e => {
          const r = e.target.closest('.fm-r');
          if (r) scegli(r);
        });
        l.addEventListener('dblclick', e => {
          if (e.target.closest('.fm-r')) fine();
        });
        q.addEventListener('input', () => {
          const t = norm(q.value);
          $$('.fm-r', h).forEach(x => {
            x.hidden = !(!t || x.dataset.s.includes(t));
          });
          if (sel != null && $(`.fm-r[data-id="${sel}"]`, h).hidden) scegli(null);
        });
        h.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (sel == null) {
              const p = $$('.fm-r', h).find(x => !x.hidden);
              if (p) scegli(p);
              return;
            }
            fine();
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            const v = $$('.fm-r', h).filter(x => !x.hidden),
              i = v.findIndex(x => x.dataset.id == sel);
            if (!v.length) return;
            e.preventDefault();
            const n = v[Math.max(0, Math.min(v.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
            scegli(n);
            n.scrollIntoView({ block: 'nearest' });
          }
        });
        $('#fm-x', h).addEventListener('click', () => {
          chiudiHost();
          res(null);
        });
        ok.addEventListener('click', fine);
      },
      true
    );
  });
}
/* Forma la famiglia tra due singoli; una voce annullabile. */
function unisciFamiglia(p, c) {
  const nc = nuovaCoppia();
  p.coppiaId = nc;
  c.coppiaId = nc;
  sincronizzaCoppie();
  modificato(`Famiglia formata: ${nomeC(p)} e ${nomeC(c)}`);
}
function rimuoviPersone(ids) {
  const set = new Set(ids);
  S.persone.forEach(p => {
    if (set.has(p.id)) {
      const c = partner(p);
      if (c && !set.has(c.id)) c.coppiaId = null;
    }
  });
  S.persone = S.persone.filter(x => !set.has(x.id));
  riindicizza();
  S.board = { sab: null, mar: null };
  serieAzzera();
  S.lock.clear();
  if (set.has(S.selId)) S.selId = null;
}
async function controlloVuote() {
  const v = S.persone.filter(p => !String(p.nome).trim() && !String(p.cognome).trim());
  if (!v.length) return;
  const ok = await conferma(
    'Righe senza nome',
    `Nell'elenco ${v.length === 1 ? 'è presente una riga priva' : 'sono presenti ' + v.length + ' righe prive'} di nome e cognome. ${v.length === 1 ? 'Eliminarla' : 'Eliminarle'}?`,
    v.length === 1 ? 'Elimina la riga' : 'Elimina le righe'
  );
  if (!ok) return;
  rimuoviPersone(v.map(p => p.id));
  modificato(
    v.length === 1 ? 'Eliminata una riga senza nome' : `Eliminate ${v.length} righe senza nome`
  );
  rendiFratelli();
  rendiDettaglio();
  toast(v.length === 1 ? 'Riga eliminata.' : v.length + ' righe eliminate.');
}
let compMese = null,
  compH = null;
function parseFigli(t) {
  return String(t || '')
    .split(/[,;]/)
    .map(x => x.trim())
    .filter(Boolean)
    .map(x => {
      const m = RE_DF.exec(x),
        d = m ? nascParse(m[1]) : null,
        nome = (d ? x.replace(m[0], ' ') : x)
          .replace(/\s+/g, ' ')
          .replace(/[()\s-]+$/, '')
          .replace(/^[()\s-]+/, '')
          .trim();
      return { nome: nome || x, d };
    });
}
let compVista = 'mese',
  compFil = 'tutti';
const GG_IT = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
  MES3 = MESI_IT.map(x => x.slice(0, 3).toLowerCase());
function compDati() {
  const l = [];
  S.persone.filter(attiva).forEach(p => {
    const d = p.nasc ? nascParse(p.nasc) : null;
    l.push({ t: 'f', p, nome: p.nome, cog: p.cognome, d, sd: !p.nasc, inv: !!p.nasc && !d });
  });
  famiglieAttive().forEach(f => {
    const genit = f.ps.map(p => p.nome).join(' e ');
    parseFigli(f.ps.map(p => p.figli).find(Boolean)).forEach(c =>
      l.push({ t: 'c', c, nome: c.nome, cog: f.ps[0].cognome, d: c.d, genit, sd: !c.d })
    );
  });
  return l;
}
function compOcc(e, oggi, rif) {
  const y = oggi.getFullYear();
  let dt = new Date(y, e.d.m - 1, e.d.g);
  if (dt.getMonth() !== e.d.m - 1) dt = new Date(y, e.d.m - 1, e.d.g - 1);
  if (rif === 'prox' && dt < oggi) {
    dt = new Date(y + 1, e.d.m - 1, e.d.g);
    if (dt.getMonth() !== e.d.m - 1) dt = new Date(y + 1, e.d.m - 1, e.d.g - 1);
  }
  return {
    dt,
    diff: Math.round((dt - oggi) / 864e5),
    eta: e.d.a ? dt.getFullYear() - e.d.a : null
  };
}
function compLista(v, fil, m) {
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);
  let L = compDati().filter(e => e.d);
  if (fil === 'fr') L = L.filter(e => e.t === 'f');
  if (fil === 'fi') L = L.filter(e => e.t === 'c');
  L.forEach(e => Object.assign(e, compOcc(e, oggi, v === 'prox' ? 'prox' : 'anno')));
  if (v === 'mese' || v === 'cal') L = L.filter(e => e.d.m - 1 === m);
  if (v === 'prox') L = L.filter(e => e.diff <= 30);
  const cn = (a, b) => a.cog.localeCompare(b.cog, 'it') || a.nome.localeCompare(b.nome, 'it');
  L.sort(
    v === 'prox'
      ? (a, b) => a.diff - b.diff || cn(a, b)
      : v === 'anno'
        ? (a, b) => a.d.m - b.d.m || a.d.g - b.d.g || cn(a, b)
        : (a, b) => a.d.g - b.d.g || cn(a, b)
  );
  return L;
}
function cgRiga(e, v) {
  const dl = `<div class="cg-d"><b>${z2(e.d.g)}</b><small>${GG_IT[e.dt.getDay()]}${v === 'prox' ? ' ' + MES3[e.d.m - 1] : ''}</small></div>`;
  const quando =
    e.diff === 0
      ? 'oggi'
      : e.diff === 1
        ? 'domani'
        : e.diff < 0
          ? 'già trascorso'
          : `tra ${e.diff} giorni`;
  const eta = e.eta != null ? `${e.eta} anni` : 'età n.d.';
  let nome, sub;
  if (e.t === 'f') {
    const p = e.p,
      tel = String(p.tel || '').trim();
    nome = `<b>${esc(p.cognome)}</b> ${esc(p.nome)}<span class="cg-t">Fratello</span>`;
    sub = `${symS(p)}${tel ? `<a href="tel:${esc(tel.replace(/[^\d+]/g, ''))}">${esc(tel)}</a>` : ''}${fqHtml(p.livello, livNome(p.livello))}<span>${esc(livNome(p.livello))}</span>${badgeR(p)}`;
  } else {
    nome = `<b>${esc(e.cog)}</b> ${esc(e.nome)}<span class="cg-t">Figlio</span>`;
    sub = `<span>figlio di ${esc(e.genit)}</span>`;
  }
  return `<div class="cg-r${e.diff === 0 ? ' oggi' : ''}">${dl}<div class="cg-n">${nome}<div class="cg-s">${sub}</div></div><div class="cg-a"><b>${eta}</b><small>${quando}</small></div></div>`;
}
function cgCal(L, m) {
  const y = new Date().getFullYear(),
    off = (new Date(y, m, 1).getDay() + 6) % 7,
    nd = new Date(y, m + 1, 0).getDate(),
    oggi = new Date(),
    isM = oggi.getMonth() === m;
  const per = {};
  L.forEach(e => {
    (per[e.d.g] = per[e.d.g] || []).push(e);
  });
  let h =
    ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom']
      .map(x => `<div class="cg-w">${x}</div>`)
      .join('') + '<div></div>'.repeat(off);
  for (let g = 1; g <= nd; g++)
    h += `<div${isM && g === oggi.getDate() ? ' class="oggi"' : ''}><b>${g}</b>${(per[g] || []).map(e => `<span${e.t === 'c' ? ' class="fi"' : ''}>${esc(e.cog)} ${esc(e.nome)}</span>`).join('')}</div>`;
  h += '<div></div>'.repeat((7 - ((off + nd) % 7)) % 7);
  return `<div class="cg-cal">${h}</div>`;
}
function apriCompleanni() {
  const n = new Date(),
    y = n.getFullYear();
  if (compMese == null) compMese = n.getMonth();
  if (compVista === 'cal' && innerWidth <= 760) compVista = 'mese';
  const m = compMese,
    v = compVista,
    L = compLista(v, compFil, m),
    all = compDati();
  const senza = all.filter(e => e.t === 'f' && e.sd).length,
    inv = all.filter(e => e.inv).length,
    fsd = all.filter(e => e.t === 'c' && e.sd).length;
  const nF = L.filter(e => e.t === 'f').length,
    nC = L.length - nF;
  const tit =
      v === 'prox' ? 'Prossimi 30 giorni' : v === 'anno' ? `Anno ${y}` : `${MESI_IT[m]} ${y}`,
    nav = v === 'mese' || v === 'cal';
  let corpo;
  if (!L.length)
    corpo = `<div class="vuoto">Nessun compleanno${v === 'prox' ? ' nei prossimi 30 giorni' : v === 'anno' ? '' : ' in questo mese'}${compFil !== 'tutti' ? ' per il filtro scelto' : ''}.</div>`;
  else if (v === 'cal') corpo = cgCal(L, m);
  else if (v === 'anno') {
    let mc = -1;
    corpo = L.map(e => {
      let s = '';
      if (e.d.m !== mc) {
        mc = e.d.m;
        s = `<h3 class="cg-h">${MESI_IT[mc - 1]} <small>(${L.filter(x => x.d.m === mc).length})</small></h3>`;
      }
      return s + cgRiga(e, v);
    }).join('');
  } else corpo = L.map(e => cgRiga(e, v)).join('');
  const ch = (a, k, cur, t) =>
    `<button class="chip${k === cur ? ' on' : ''}" data-${a}="${k}" type="button">${t}</button>`;
  modale(
    `<div class="cg-top">${nav ? `<button class="btn sm" data-cm="-1" type="button" aria-label="Mese precedente">${ic('cl', 's')}</button>` : ''}<h2>${tit}</h2>${nav ? `<button class="btn sm" data-cm="1" type="button" aria-label="Mese successivo">${ic('cr', 's')}</button>` : ''}<button class="btn" data-x="1" type="button">Chiudi</button></div>
  <div class="cg-bar" style="margin-top:.6rem">${ch('cv', 'mese', v, 'Mese')}<span class="cg-vcal">${ch('cv', 'cal', v, 'Calendario')}</span>${ch('cv', 'prox', v, 'Prossimi 30 giorni')}${ch('cv', 'anno', v, 'Anno intero')}<span class="sep"></span>${ch('cf', 'tutti', compFil, 'Tutti')}${ch('cf', 'fr', compFil, 'Fratelli')}${ch('cf', 'fi', compFil, 'Figli')}<span class="sep"></span><button class="btn sm" id="cg-pdf" type="button">PDF…</button></div>
  <div class="cg${(v === 'mese' || v === 'prox') && L.length > 6 ? ' dc' : ''}">${corpo}</div>
  <div class="mut" style="font-size:.78rem">${nF} fratelli${nC ? ` e ${nC} figli` : ''}${v === 'mese' || v === 'cal' ? ' nel mese' : v === 'prox' ? ' nei prossimi 30 giorni' : " nell'anno"}${senza ? ` · ${senza} fratelli senza data di nascita` : ''}${fsd ? ` · ${fsd} figli senza data` : ''}${inv ? ` · ${inv} date non riconosciute` : ''}. L'età è quella che si compie nell'anno. La data si inserisce nella scheda del fratello (GG/MM, anno facoltativo) o nel file Excel; per i figli si scrive accanto al nome, ad esempio «Anna (12/03/2015)».</div>
  <div class="cg-gc">${compOpz().pub ? `<span>Calendario della comunità: ${esc(compStatoTesto())}</span><button class="btn sm" id="cg-ver" type="button">Verifica e aggiorna…</button>${G.stato === 'google' ? '<button class="btn sm" id="cg-togli" type="button" title="Cancella dal calendario tutti i compleanni creati da Tesseract e spegne la pubblicazione">Togli tutti i compleanni…</button>' : ''}` : `<span>Compleanni non pubblicati nel calendario della comunità (Impostazioni).</span>`}${senza ? `<span>${senza === 1 ? '1 fratello' : senza + ' fratelli'} senza data</span><button class="btn sm" id="cg-csv" type="button">Recupera da Google Contatti (CSV)…</button>` : ''}</div>
  <div class="row" style="justify-content:flex-end;margin-top:.6rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      $('.modal', h).classList.add('modg');
      $('#scr', h).classList.add('scg');
      if (compH) h.removeEventListener('click', compH);
      compH = ev => {
        if (!$('.cg', h)) return;
        const b = ev.target.closest('[data-cm]'),
          c = ev.target.closest('[data-cv]'),
          f = ev.target.closest('[data-cf]');
        if (b) {
          compMese = (compMese + +b.dataset.cm + 12) % 12;
          apriCompleanni();
        } else if (c) {
          compVista = c.dataset.cv;
          apriCompleanni();
        } else if (f) {
          compFil = f.dataset.cf;
          apriCompleanni();
        } else if (ev.target.closest('#cg-pdf')) apriPdfComp();
        else if (ev.target.closest('#cg-ver')) {
          chiudiHost();
          compApriVerifica();
        } else if (ev.target.closest('#cg-csv')) {
          chiudiHost();
          compCsvApri();
        } else if (ev.target.closest('#cg-togli')) {
          chiudiHost();
          compTogliTutti();
        }
      };
      h.addEventListener('click', compH);
    }
  );
}
$('#f-comp').addEventListener('click', () => {
  compMese = null;
  compVista = 'mese';
  apriCompleanni();
});
