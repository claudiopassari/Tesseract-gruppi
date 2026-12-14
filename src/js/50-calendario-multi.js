/* ---- v0.82.1: Calendario, più eventi in una volta.
   «Ripeti…» (pannello dell'evento): copie dell'evento in altre date, ciascuna un evento a sé (non una ricorrenza di Google),
   solo per eventi senza gruppi (gli incontri con i gruppi passano dal Sorteggio). Ogni N settimane, ogni N mesi nello stesso
   giorno del mese, oppure ogni N mesi nello stesso giorno della settimana (es. il secondo giovedì). Le date con un evento
   dello stesso titolo sono proposte non spuntate. Pubblicazione con pubblicaLista (stessa conferma degli altri eventi).
   «Modifica…» (barra della selezione): titolo, orario, luogo, colore e simbolo degli eventi selezionati, solo i campi spuntati;
   esclusi i compleanni e gli eventi di un'intera giornata. Date, descrizioni e gruppi non cambiano.
   Solo function e var. ---- */
var RIP_MAX = 52;
function ripAdd(k, n) {
  const x = new Date(k + 'T12:00:00');
  x.setDate(x.getDate() + n);
  return ymd(x);
}
/* Date delle ripetizioni dopo k0: u = 'sett' | 'mg' (mese, stesso giorno) | 'ms' (mese, stesso giorno della settimana). */
function ripDate(k0, u, ogni, volte) {
  const b = new Date(k0 + 'T12:00:00'),
    nSett = Math.floor((b.getDate() - 1) / 7),
    out = [];
  ogni = Math.max(1, Math.min(12, +ogni || 1));
  volte = Math.max(1, Math.min(RIP_MAX, +volte || 1));
  for (let i = 1; out.length < volte && i <= volte * 3; i++) {
    if (u === 'sett') {
      out.push(ripAdd(k0, 7 * ogni * i));
      continue;
    }
    const y = b.getFullYear(),
      m = b.getMonth() + ogni * i;
    if (u === 'mg') {
      const x = new Date(y, m, b.getDate(), 12);
      if (x.getDate() === b.getDate()) out.push(ymd(x));
      continue;
    }
    const p = new Date(y, m, 1, 12),
      sh = (b.getDay() - p.getDay() + 7) % 7,
      x = new Date(y, m, 1 + sh + 7 * nSett, 12);
    if (x.getMonth() === p.getMonth()) out.push(ymd(x));
  }
  return out;
}
function ripGiaPresente(e, k) {
  return S.eventi.some(x => x.id !== e.id && x.titolo === e.titolo && x.inizio.slice(0, 10) === k);
}
function ripOrdinale(k) {
  const d = new Date(k + 'T12:00:00'),
    n = Math.floor((d.getDate() - 1) / 7);
  return (
    ['primo', 'secondo', 'terzo', 'quarto', 'quinto'][n] +
    ' ' +
    d.toLocaleDateString('it-IT', { weekday: 'long' })
  );
}
function ripetiDlg(id) {
  const e = S.eventi.find(x => x.id === id);
  if (!e || e.unita || e.gruppi) return;
  const k0 = e.inizio.slice(0, 10),
    gw = new Date(k0 + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long' }),
    gm = +k0.slice(8, 10);
  modale(
    `<h2>Ripeti l'evento</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">«${esc(e.titolo)}» del ${esc(dataIt(k0))}. Ogni data diventa un evento a sé, con lo stesso titolo, orario, luogo, descrizione, colore e simbolo: si modifica o si elimina da solo.</p>
    <div class="inl"><div class="fld"><label for="rp-ogni">Ogni</label><input type="number" id="rp-ogni" min="1" max="12" value="1"></div>
    <div class="fld"><label for="rp-u">Periodo</label><select id="rp-u"><option value="sett">settimane (${esc(gw)})</option><option value="mg">mesi (giorno ${gm})</option><option value="ms">mesi (${esc(ripOrdinale(k0))})</option></select></div>
    <div class="fld"><label for="rp-n">Quante volte</label><input type="number" id="rp-n" min="1" max="${RIP_MAX}" value="4"></div></div>
    <div class="cands rp-l" id="rp-l"></div>
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn" type="button" data-x>Annulla</button><button class="btn pri" type="button" id="rp-ok">Crea</button></div>`,
    h => {
      const agg = () => {
        const l = ripDate(k0, $('#rp-u', h).value, $('#rp-ogni', h).value, $('#rp-n', h).value);
        $('#rp-l', h).innerHTML = l
          .map(k => {
            const g = ripGiaPresente(e, k);
            return `<label class="rp-r"><input type="checkbox" value="${k}"${g ? '' : ' checked'}> ${esc(dataIt(k))}${g ? ' <small class="mut">(già presente)</small>' : ''}</label>`;
          })
          .join('');
        ripConta(h);
      };
      ['#rp-ogni', '#rp-u', '#rp-n'].forEach(s => $(s, h).addEventListener('input', agg));
      $('#rp-l', h).addEventListener('change', () => ripConta(h));
      agg();
      $('#rp-ok', h).addEventListener('click', () => {
        const ks = $$('#rp-l input:checked', h).map(x => x.value);
        if (ks.length) ripetiCrea(e, ks);
      });
    }
  );
}
function ripConta(h) {
  const n = $$('#rp-l input:checked', h).length,
    b = $('#rp-ok', h);
  b.disabled = !n;
  b.textContent = n === 1 ? 'Crea 1 evento' : n ? `Crea ${n} eventi` : 'Crea';
}
async function ripetiCrea(e, ks) {
  const k0 = e.inizio.slice(0, 10),
    dur = Math.round(
      (new Date(e.fine.slice(0, 10) + 'T12:00:00') - new Date(k0 + 'T12:00:00')) / 864e5
    ),
    cs = e.app ? e.cs || '' : e.colorId && evColore(e.colorId) ? e.colorId : '',
    ss = e.app ? e.ss || '' : '';
  const items = ks.map(k => ({
    o: {
      tipo: e.tipo,
      titolo: e.titolo,
      inizio: k + 'T' + e.inizio.slice(11, 16),
      fine: ripAdd(k, dur) + 'T' + e.fine.slice(11, 16),
      luogo: e.luogo || '',
      descrizione: e.descrizione || '',
      cs,
      ss,
      mod: e.mod || '',
      membri: []
    },
    e: null
  }));
  chiudiHost();
  const x = await pubblicaLista(items, false, {
    cosa: `<b>${items.length}</b> ${items.length === 1 ? 'evento' : 'eventi'} «${esc(e.titolo)}»`,
    prog: i => {
      $('#c-stato').textContent = `Creazione ${i + 1} di ${items.length}…`;
    }
  });
  $('#c-stato').textContent = '';
  if (!x) return;
  rendiCal();
  rinfresca();
  if (x.fatti.length)
    registra(
      'calendario',
      `Ripetuto «${e.titolo}» del ${dataIt(k0)}: ${x.fatti.length} eventi (${x.fatti
        .slice(0, 6)
        .map(f => dataIt(f.o.inizio))
        .join(', ')}${x.fatti.length > 6 ? '…' : ''})`
    );
  if (x.err) {
    toast(`Creati ${x.fatti.length} eventi su ${items.length}.`);
    errore(x.err);
  } else toast(x.fatti.length === 1 ? 'Creato 1 evento.' : `Creati ${x.fatti.length} eventi.`);
}

/* ---- Modifica multipla ---- */
function calModAmmesso(e) {
  return !evCompleanno(e) && !e.tuttoGiorno;
}
function calModSel() {
  const s = S.cal.sel;
  if (!s || !s.size) return;
  const sel = S.eventi.filter(e => s.has(e.id)),
    l = sel.filter(calModAmmesso),
    escl = sel.length - l.length;
  if (!l.length) {
    toast(
      "Nessun evento modificabile: compleanni ed eventi di un'intera giornata si modificano uno per volta."
    );
    return;
  }
  const e0 = l[0],
    l0 = e0.luogo || '',
    inList = luogoInElenco(l0);
  let cs = '',
    ss = '';
  const riga = (k, lab, corpo) =>
    `<div class="mm-r" data-mm="${k}"><label class="mm-c"><input type="checkbox" id="mm-${k}-on"> ${lab}</label><div class="mm-v">${corpo}</div></div>`;
  modale(
    `<h2>Modifica ${l.length === 1 ? '1 evento' : l.length + ' eventi'}</h2>
    <p class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Si cambiano solo i campi spuntati, uguali per tutti gli eventi selezionati. Date, descrizioni e gruppi restano come sono.${escl ? ` Esclusi ${escl} tra compleanni ed eventi di un'intera giornata.` : ''}</p>
    ${riga('tit', 'Titolo', `<input type="text" id="mm-tit" value="${esc(e0.titolo)}">`)}
    ${riga('ora', 'Orario', `<div class="inl"><input type="time" id="mm-ini" aria-label="Inizio" value="${e0.inizio.slice(11, 16)}"><input type="time" id="mm-fin" aria-label="Fine" value="${e0.fine.slice(11, 16)}"></div>`)}
    ${riga('luogo', 'Luogo', `<select id="mm-luogo">${luoghiOpz(l0)}<option value="__alt"${!inList ? ' selected' : ''}>Altro luogo…</option></select><div class="fld" id="mm-alt-w" ${inList ? 'hidden' : ''}><input type="text" id="mm-alt" placeholder="Nome e indirizzo" value="${inList ? '' : esc(l0)}"></div>${luogoCasaHtml('mm', l0)}`)}
    ${riga('stile', 'Colore e simbolo', `<button type="button" class="btn sm stb" id="mm-stile" aria-haspopup="dialog"></button>`)}
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn" type="button" data-x>Annulla</button><button class="btn pri" type="button" id="mm-ok" disabled>Applica</button></div>`,
    h => {
      const on = k => $('#mm-' + k + '-on', h).checked,
        aggOk = () => {
          $('#mm-ok', h).disabled = !['tit', 'ora', 'luogo', 'stile'].some(on);
        };
      $$('.mm-r', h).forEach(r => {
        r.addEventListener('input', ev => {
          if (!ev.target.matches('.mm-c input')) $('.mm-c input', r).checked = true;
          aggOk();
        });
        r.addEventListener('change', aggOk);
      });
      $('#mm-luogo', h).addEventListener('change', () => luogoSceltaAgg('mm', h));
      const bs = $('#mm-stile', h),
        aggS = () => {
          bs.innerHTML = stileBott(evStileCalc({ tipo: e0.tipo, cs, ss }), !cs && !ss);
        };
      aggS();
      bs.addEventListener('click', () =>
        apriStilePick(bs, { c: cs, s: ss }, { evento: true, pred: tipoStile(e0.tipo) }, (c, x) => {
          cs = c;
          ss = x;
          aggS();
          $('#mm-stile-on', h).checked = true;
          aggOk();
        })
      );
      $('#mm-ok', h).addEventListener('click', () => {
        const v = {};
        if (on('tit')) {
          v.titolo = $('#mm-tit', h).value.trim();
          if (!v.titolo) {
            toast('Indicare il titolo.');
            return;
          }
        }
        if (on('ora')) {
          v.ini = $('#mm-ini', h).value || '21:00';
          v.fin = $('#mm-fin', h).value || '23:00';
        }
        if (on('luogo')) v.luogo = luogoLeggi('mm', h);
        if (on('stile')) {
          v.cs = cs;
          v.ss = ss;
        }
        chiudiHost();
        calModApplica(l, v);
      });
    }
  );
}
/* Oggetto da salvare per l'evento e con le modifiche v (titolo, ini, fin, luogo, cs, ss). */
function calModOggetto(e, v) {
  const o = {
    tipo: e.tipo,
    titolo: v.titolo !== undefined ? v.titolo : e.titolo,
    inizio: e.inizio.slice(0, 10) + 'T' + (v.ini || e.inizio.slice(11, 16)),
    fine: e.fine.slice(0, 10) + 'T' + (v.fin || e.fine.slice(11, 16)),
    luogo: v.luogo !== undefined ? v.luogo : e.luogo || '',
    descrizione: e.descrizione || '',
    cs:
      v.cs !== undefined
        ? v.cs
        : e.app
          ? e.cs || ''
          : e.colorId && evColore(e.colorId)
            ? e.colorId
            : '',
    ss: v.ss !== undefined ? v.ss : e.app ? e.ss || '' : '',
    membri: e.membri || []
  };
  if (e.unita) o.unita = e.unita;
  else if (e.gruppi) o.gruppi = e.gruppi;
  return o;
}
function calModDescr(v) {
  const p = [];
  if (v.titolo !== undefined) p.push(`titolo «${v.titolo}»`);
  if (v.ini) p.push(`orario ${v.ini}–${v.fin}`);
  if (v.luogo !== undefined) p.push(`luogo «${v.luogo || 'nessuno'}»`);
  if (v.cs !== undefined)
    p.push(v.cs || v.ss ? 'colore e simbolo' : 'colore e simbolo predefiniti');
  return p.join(', ');
}
async function calModApplica(l, v) {
  const gg = G.stato === 'google',
    ds = calModDescr(v),
    dt = e => dataIt(e.inizio),
    el =
      l
        .slice(0, 12)
        .map(e => `<span style="display:block">${esc(dt(e))} · ${esc(e.titolo)}</span>`)
        .join('') +
      (l.length > 12
        ? `<span style="display:block" class="mut">… e altri ${l.length - 12}</span>`
        : '');
  const ok = await conferma(
    l.length === 1 ? "Modificare l'evento?" : `Modificare ${l.length} eventi?`,
    `Nuovi valori: ${esc(ds)}.${gg ? ' Gli eventi saranno aggiornati su Google Calendar.' : ''}<span style="display:block;margin-top:.6rem;max-height:14rem;overflow:auto;font-size:.88rem">${el}</span>`,
    'Modifica'
  );
  if (!ok) return;
  const fatti = [],
    falliti = [];
  let sess = null;
  for (let i = 0; i < l.length; i++) {
    const e = l[i];
    $('#c-stato').textContent = `Modifica ${i + 1} di ${l.length}…`;
    try {
      await salvaEvento(calModOggetto(e, v), e);
      fatti.push(e);
    } catch (er) {
      if (er && er.sess) {
        sess = er;
        break;
      }
      falliti.push({
        e,
        m:
          er && er.status === 403
            ? 'non modificabile da questo account'
            : (er && er.message) || 'errore'
      });
    }
  }
  $('#c-stato').textContent = '';
  if (fatti.length) registra('calendario', `Modificati ${fatti.length} eventi insieme: ${ds}`);
  rendiCal();
  rinfresca();
  if (sess) errore(sess);
  else if (falliti.length) {
    toast(`Modificati ${fatti.length} eventi; ${falliti.length} non modificati (${falliti[0].m}).`);
    falliti.forEach(f =>
      registra('calendario', `Modifica non riuscita per «${f.e.titolo}» (${dt(f.e)}): ${f.m}`)
    );
  } else toast(fatti.length === 1 ? 'Evento modificato.' : `${fatti.length} eventi modificati.`);
}
/* Titolo della vista «Due mesi», breve per restare su una riga: «gen – feb 2027», «dic 2026 – gen 2027». */
function calDueTit() {
  const [a, b] = calMesi(),
    f = (x, y) =>
      x.toLocaleDateString('it-IT', y ? { month: 'short', year: 'numeric' } : { month: 'short' });
  return a.getFullYear() === b.getFullYear() ? f(a) + ' – ' + f(b, 1) : f(a, 1) + ' – ' + f(b, 1);
}
if (window.__tesseract)
  Object.assign(window.__tesseract, {
    ripDate,
    ripetiDlg,
    calModSel,
    calModOggetto,
    calMesi,
    calDueTit
  });
