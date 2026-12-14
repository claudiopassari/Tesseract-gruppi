/* ---- v0.57: Avvisi e notifiche ----
   Una sezione unica con due parti:
   - «Da fare»: voci ricalcolate dai dati (completezza, sessione, salvataggio; in seguito georeferenziazione
     e proposte di unione), ognuna con il suo comando; spariscono quando il problema è risolto.
   - «Messaggi»: cronologia dei messaggi temporanei e degli avvisi, solo sul dispositivo (localStorage, mai nel
     file dati: può contenere nomi), al massimo NOTIF_MAX voci.
   Il pulsante nell'intestazione riporta il numero delle voci nuove, colorato per gravità; l'apertura lo azzera.
   Nessuna finestra si apre da sola. Lo stato è in variabili «var»: toast() e avviso() (01-base) possono
   chiamare questo modulo prima che sia stato eseguito. */
var NOTIF_MAX = 200,
  NOTIF_T = 0;
function notifLeggi() {
  const l = LS.g('notifiche', []);
  return Array.isArray(l) ? l : [];
}
function notifVisto() {
  const v = LS.g('notificheViste', null);
  return v && typeof v === 'object'
    ? { ora: v.ora || '', chiavi: Array.isArray(v.chiavi) ? v.chiavi : [] }
    : { ora: '', chiavi: [] };
}
/* Registra un messaggio nella cronologia; un messaggio identico entro 3 s non si ripete. */
function notifRegistra(t, liv) {
  t = String(t || '').trim();
  if (!t) return;
  const l = notifLeggi(),
    u = l[l.length - 1],
    ora = new Date();
  if (u && u.t === t && ora - new Date(u.o) < 3000) return;
  let pag = '';
  try {
    pag = S.tab || '';
  } catch (e) {}
  l.push({ o: ora.toISOString(), t, liv: liv || 'info', pag });
  while (l.length > NOTIF_MAX) l.shift();
  LS.s('notifiche', l);
  aggNotifiche();
}
/* Voci «Da fare», ricalcolate dai dati. */
function daFare() {
  const v = [];
  let G0,
    ok = true;
  try {
    G0 = G;
    S.persone;
  } catch (e) {
    ok = false;
  }
  if (!ok) return v;
  if (AVV.has('sess'))
    v.push({
      id: 'sess',
      liv: 'err',
      t: 'Sessione Google scaduta',
      d: 'Le modifiche restano nella pagina: riconnettersi per salvarle su Drive.',
      b: 'Riconnetti',
      fn: riconnetti
    });
  if (G0.sporco && G0.errSalva)
    v.push({
      id: 'salva',
      liv: 'err',
      t: 'Salvataggio non riuscito',
      d: 'Le modifiche non sono ancora su Drive.',
      b: 'Riprova',
      fn: () => salva('sov')
    });
  else if (G0.sporco && G0.pausa)
    v.push({
      id: 'salva',
      liv: 'avv',
      t: 'Salvataggio sospeso',
      d: 'Il salvataggio automatico è fermo: riprenderlo per non perdere le modifiche.',
      b: 'Riprendi',
      fn: () => salva('sov')
    });
  if (S.persone.length) {
    const r = completezza(S.persone, complOpz());
    if (r.schede.length) {
      const n = {};
      r.schede.forEach(s => {
        const lv = s.voci.reduce(
          (m, x) =>
            COMPL_LIV.findIndex(l => l[0] === x.liv) < COMPL_LIV.findIndex(l => l[0] === m)
              ? x.liv
              : m,
          'dubbi'
        );
        n[lv] = (n[lv] || 0) + 1;
      });
      const PL = {
          grave: ['grave', 'gravi'],
          imp: ['importante', 'importanti'],
          utile: ['utile', 'utili'],
          dubbi: ['da verificare', 'da verificare']
        },
        d = COMPL_LIV.filter(l => n[l[0]])
          .map(l => n[l[0]] + ' ' + PL[l[0]][n[l[0]] === 1 ? 0 : 1])
          .join(', ');
      v.push({
        id: 'compl',
        liv: n.grave || n.imp ? 'avv' : 'info',
        t:
          r.schede.length === 1
            ? 'Dati incompleti: 1 scheda'
            : 'Dati incompleti: ' + r.schede.length + ' schede',
        d: 'Per gravità: ' + d + '.',
        b: 'Apri',
        fn: apriCompletezza
      });
    }
  }
  try {
    const n = unValide().length;
    if (n)
      v.push({
        id: 'unioni',
        liv: 'avv',
        t: n === 1 ? 'Possibile doppione tra i contatti' : n + ' possibili doppioni tra i contatti',
        d: 'Il programma propone, decidi tu: confronta i dati e scegli se unire le schede.',
        b: 'Esamina',
        fn: unApri
      });
  } catch (e) {}
  try {
    const x = compDaFare();
    if (x) v.push(x);
  } catch (e) {}
  try {
    dsDaFare().forEach(x => v.push(x));
  } catch (e) {}
  try {
    const x = portDaFare();
    if (x) v.push(x);
  } catch (e) {} /* v0.71: portale dei fratelli */ /* v0.69: prossimo incontro senza programmazione */
  try {
    if (GQ.ferma && GQ.q.length) {
      const n = GQ.q.length;
      v.push({
        id: 'geo',
        liv: 'avv',
        t: GEO_TIT[GQ.ferma] || GEO_TIT.rete,
        d: `${n} ${n === 1 ? 'indirizzo' : 'indirizzi'} in attesa di una posizione sulla mappa.`,
        b: 'Riprova',
        fn: geoRiprendi
      });
    }
  } catch (e) {}
  return v;
}
const NOTIF_LIV = { info: 0, avv: 1, err: 2 };
/* Voci nuove: «Da fare» non ancora viste e messaggi successivi all'ultima apertura. */
function notifNuove() {
  const vs = notifVisto(),
    df = daFare(),
    ch = new Set(vs.chiavi);
  return [...df.filter(x => !ch.has(x.id)), ...notifLeggi().filter(m => !vs.ora || m.o > vs.ora)];
}
/* Le chiavi viste che non sono più «da fare» si dimenticano: se il problema ritorna, la voce torna nuova. */
function notifPulisci() {
  const vs = notifVisto(),
    ids = new Set(daFare().map(x => x.id)),
    k = vs.chiavi.filter(c => ids.has(c));
  if (k.length !== vs.chiavi.length) LS.s('notificheViste', { ora: vs.ora, chiavi: k });
}
function aggNotifiche() {
  if (NOTIF_T) return;
  NOTIF_T = setTimeout(() => {
    NOTIF_T = 0;
    const b = document.getElementById('btn-notif');
    if (!b) return;
    notifPulisci();
    const nu = notifNuove(),
      n = nu.length,
      liv = ['info', 'avv', 'err'][nu.reduce((m, x) => Math.max(m, NOTIF_LIV[x.liv] || 0), 0)],
      c = document.getElementById('notif-n');
    c.hidden = !n;
    c.textContent = n > 99 ? '99+' : n;
    ['info', 'avv', 'err'].forEach(x => c.classList.toggle('l-' + x, x === liv));
    const d = n
      ? `Avvisi e notifiche: ${n === 1 ? '1 voce nuova' : n + ' voci nuove'}`
      : 'Avvisi e notifiche';
    b.setAttribute('aria-label', d);
    b.setAttribute('data-tip', d + ' (Alt+N)');
  }, 250);
}
const NOTIF_PAG = {
  dashboard: 'Dashboard',
  fratelli: 'Elenco',
  mappa: 'Mappa',
  sorteggio: 'Sorteggio',
  calendario: 'Calendario',
  abbinamenti: 'Abbinamenti',
  impostazioni: 'Impostazioni'
};
function notifOra(iso) {
  const d = new Date(iso),
    o = new Date();
  const h = z2(d.getHours()) + ':' + z2(d.getMinutes());
  return d.toDateString() === o.toDateString()
    ? h
    : z2(d.getDate()) + '/' + z2(d.getMonth() + 1) + ' ' + h;
}
function apriNotifiche() {
  avvApri(false);
  const df = daFare(),
    ms = notifLeggi().slice().reverse(),
    vs = notifVisto(),
    nuoveCh = new Set(df.filter(x => !vs.chiavi.includes(x.id)).map(x => x.id));
  const voce = x =>
    `<div class="ntf-v l-${x.liv}${nuoveCh.has(x.id) ? ' nuovo' : ''}"><div><b>${esc(x.t)}</b><small>${esc(x.d || '')}</small></div><button class="btn sm${x.liv === 'err' ? ' pri' : ''}" type="button" data-nf="${x.id}">${esc(x.b)}</button></div>`;
  const msg = m =>
    `<li class="ntf-m l-${esc(m.liv)}${!vs.ora || m.o > vs.ora ? ' nuovo' : ''}"><time datetime="${esc(m.o)}">${notifOra(m.o)}</time><span>${esc(m.t)}</span>${m.pag && NOTIF_PAG[m.pag] ? `<small>${NOTIF_PAG[m.pag]}</small>` : ''}</li>`;
  modale(
    `<h2>Avvisi e notifiche</h2>
    <h3 class="ntf-h">Da fare <span class="mut">${df.length || ''}</span></h3>
    <div class="ntf-df">${df.length ? df.map(voce).join('') : '<div class="vuoto">Niente da fare.</div>'}</div>
    <h3 class="ntf-h">Messaggi <span class="mut">${ms.length || ''}</span>${ms.length ? '<button class="btn sm gh" type="button" id="ntf-svuota" data-tip="Cancella la cronologia dei messaggi da questo dispositivo">Svuota</button>' : ''}</h3>
    <div class="mut ntf-nota">Cronologia dei messaggi del programma, conservata solo su questo dispositivo (al massimo ${NOTIF_MAX}).</div>
    <ul class="ntf-ms">${ms.length ? ms.map(msg).join('') : '<li class="vuoto">Nessun messaggio.</li>'}</ul>
    <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" type="button" data-x>Chiudi</button></div>`,
    h => {
      h.querySelector('.modal').classList.add('ntf');
      h.querySelectorAll('[data-nf]').forEach(b =>
        b.addEventListener('click', () => {
          const x = df.find(y => y.id === b.dataset.nf);
          chiudiHost();
          if (x && x.fn) x.fn();
        })
      );
      const sv = $('#ntf-svuota', h);
      if (sv)
        sv.addEventListener('click', () => {
          LS.s('notifiche', []);
          apriNotifiche();
        });
    }
  );
  LS.s('notificheViste', { ora: new Date().toISOString(), chiavi: df.map(x => x.id) });
  aggNotifiche();
}
$('#btn-notif').addEventListener('click', apriNotifiche);
document.addEventListener('keydown', e => {
  if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyN' || e.key.toLowerCase() === 'n')) {
    e.preventDefault();
    apriNotifiche();
  }
});
aggNotifiche();
Object.assign(window.__tesseract, {
  daFare,
  notifLeggi,
  notifNuove,
  apriNotifiche,
  aggNotifiche,
  NOTIF_MAX
});
