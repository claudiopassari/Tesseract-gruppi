const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s =>
  String(s == null ? '' : s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
let TEX = true;
const LS = {
  g(k, d) {
    try {
      const v = localStorage.getItem('tesseract.' + k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  s(k, v) {
    try {
      localStorage.setItem('tesseract.' + k, JSON.stringify(v));
    } catch (e) {}
  }
};
const ic = (n, c) => `<svg class="i ${c || ''}"><use href="#i-${n}"/></svg>`;
const z2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`;
/* ---- v0.54: messaggi temporanei impilati. Gli errori ({err:true}) restano finché non si chiudono. ---- */
const TOAST_MS = 3200,
  TOAST_MAX = 4;
function toast(t, o) {
  const box = $('#toasts');
  if (!box) return;
  const err = !!(o && o.err);
  notifRegistra(t, err ? 'err' : 'info');
  const ult = box.lastElementChild;
  if (ult && ult.dataset.t === String(t) && !ult.classList.contains('esce')) {
    clearTimeout(ult._t);
    if (!err) ult._t = setTimeout(() => toastVia(ult), TOAST_MS);
    return;
  }
  const e = document.createElement('div');
  e.className = 'tst' + (err ? ' err' : '');
  e.dataset.t = String(t);
  e.setAttribute('role', err ? 'alert' : 'status');
  e.innerHTML =
    `<span>${esc(t)}</span>` +
    (err
      ? `<button type="button" class="tst-x" aria-label="Chiudi il messaggio" data-tip="Chiudi il messaggio">${ic('x', 's')}</button>`
      : '');
  box.appendChild(e);
  while (box.children.length > TOAST_MAX) box.firstElementChild.remove();
  if (err) e.querySelector('.tst-x').addEventListener('click', () => toastVia(e));
  else e._t = setTimeout(() => toastVia(e), TOAST_MS);
}
function toastVia(e) {
  if (!e.isConnected) return;
  clearTimeout(e._t);
  e.classList.add('esce');
  setTimeout(() => e.remove(), 180);
}
/* ---- v0.54: avvisi. Un avviso ha un livello (info, avv, err), un testo, un pulsante facoltativo e, se riguarda
   una sola pagina, la pagina. Su PC e tablet stanno nella barra di stato, su telefono nell'icona flottante. ---- */
const AVV = new Map(),
  AVV_LIV = { info: 0, avv: 1, err: 2 };
function avviso(id, o) {
  const p = AVV.get(id);
  if (o) {
    if (p && p.t === o.t && p.d === o.d && p.liv === o.liv && p.pag === o.pag) {
      p.fn = o.fn;
      return;
    }
    AVV.set(id, Object.assign({ liv: 'info' }, o, { nuovo: !p }));
    if (!p && o.liv && o.liv !== 'info') notifRegistra(o.t + (o.d ? ' ' + o.d : ''), o.liv);
  } else {
    if (!p) return;
    AVV.delete(id);
  }
  rendiAvvisi();
}
function avvisiPagina() {
  const t = S.tab;
  return [...AVV.entries()]
    .filter(([, a]) => !a.pag || a.pag === t)
    .sort((x, y) => (AVV_LIV[y[1].liv] || 0) - (AVV_LIV[x[1].liv] || 0));
}
function avvTesto(id, a) {
  return `<span class="avs l-${a.liv}" data-avv="${id}">${a.liv === 'info' ? '' : ic('info', 's')}<span class="avv-t" data-tip="${esc(a.d || a.t)}">${esc(a.t)}</span>${a.d ? `<small class="avv-d">${esc(a.d)}</small>` : ''}${a.b ? `<button type="button" class="btn sm" data-avvb="${id}">${esc(a.b)}</button>` : ''}</span>`;
}
function rendiAvvisi() {
  const l = avvisiPagina(),
    bx = $('#ib-avv'),
    fab = $('#avv-fab'),
    pan = $('#avv-pan');
  if (bx) {
    const h = l.map(([id, a]) => avvTesto(id, a)).join('');
    if (bx._h !== h) {
      bx._h = h;
      bx.innerHTML = h;
    }
  }
  if (!fab) return;
  const liv = l.reduce((m, [, a]) => Math.max(m, AVV_LIV[a.liv] || 0), 0),
    nome = ['info', 'avv', 'err'][liv];
  fab.hidden = !l.length;
  const mn = fab.parentElement;
  if (mn) mn.classList.toggle('con-fab', !!l.length);
  ['info', 'avv', 'err'].forEach(x => fab.classList.toggle('l-' + x, x === nome));
  $('#avv-n').textContent = l.length;
  const d = l.length === 1 ? '1 avviso' : l.length + ' avvisi';
  fab.setAttribute('aria-label', d);
  fab.setAttribute('data-tip', d + ': tocca per leggere');
  if (l.some(([, a]) => a.nuovo)) {
    l.forEach(([, a]) => {
      a.nuovo = false;
    });
    fab.classList.remove('pulsa');
    void fab.offsetWidth;
    fab.classList.add('pulsa');
    clearTimeout(fab._p);
    fab._p = setTimeout(() => fab.classList.remove('pulsa'), 1000);
  }
  aggNotifiche();
  if (pan) {
    if (!l.length) pan.hidden = true;
    const h =
      l.map(([id, a]) => avvTesto(id, a)).join('') +
      '<button type="button" class="lk avv-tutte" data-notif="1">Tutti gli avvisi e le notifiche…</button>';
    if (pan._h !== h) {
      pan._h = h;
      pan.innerHTML = h;
    }
  }
}
function avvApri(on) {
  const pan = $('#avv-pan'),
    fab = $('#avv-fab');
  if (!pan) return;
  pan.hidden = !on;
  fab.setAttribute('aria-expanded', String(on));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-avvb]');
  if (b) {
    const a = AVV.get(b.dataset.avvb);
    if (a && a.fn) a.fn();
    avvApri(false);
    return;
  }
  if (e.target.closest('[data-notif]')) {
    avvApri(false);
    apriNotifiche();
    return;
  }
  if (e.target.closest('#avv-fab')) {
    avvApri($('#avv-pan').hidden);
    return;
  }
  if (!e.target.closest('#avv-pan')) avvApri(false);
});
