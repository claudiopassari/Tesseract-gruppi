/* v0.87: contatori d'uso del programma, solo su questo dispositivo.
   Conta accessi, minuti di uso attivo, ore del giorno, tipo di dispositivo, schede aperte e comandi
   usati; mai nomi, dati dei fratelli, date degli incontri o contenuti. Niente viene inviato: i
   conteggi stanno in LS 'uso' (ultimi 90 giorni), si vedono in Impostazioni, si esportano a mano
   e si azzerano. Può essere chiamato prima di essere eseguito: solo function e var. */
/* Costanti come funzioni: il modulo può essere chiamato prima di essere eseguito. */
function usoGG() {
  return 90;
}
var USO_ULT = 0;
var USO_TIMER = null;
function usoF() {
  return {
    sorteggio: 'Sorteggi',
    sostituzione: 'Sostituzioni',
    ribilancia: 'Ribilanciamenti',
    serie: 'Passi della serie',
    pubblicazione: 'Pubblicazioni nel calendario',
    portale: 'Portale aggiornato a mano',
    pdf: 'PDF esportati',
    salva: 'Salvataggi a mano',
    menu: 'Menu contestuale',
    errore: 'Errori registrati'
  };
}
function usoTab() {
  return {
    dashboard: 'Dashboard',
    fratelli: 'Elenco',
    mappa: 'Mappa',
    sorteggio: 'Sorteggio',
    calendario: 'Calendario',
    abbinamenti: 'Abbinamenti',
    impostazioni: 'Impostazioni'
  };
}
function usoLeggi() {
  const u = LS.g('uso', null);
  return u && typeof u === 'object' && u.g ? u : { on: true, g: {} };
}
function usoDisp() {
  const tocco = matchMedia('(pointer:coarse)').matches;
  return tocco && Math.min(screen.width, screen.height) < 820 ? 'tel' : 'pc';
}
/* Aggiorna il giorno di oggi con fn(giorno); toglie i giorni oltre usoGG(). */
function usoTocca(fn) {
  try {
    const u = usoLeggi();
    if (u.on === false) return;
    const k = ymd(new Date());
    const g = u.g[k] || (u.g[k] = { s: 0, m: 0, h: [], f: {}, t: {} });
    fn(g);
    const lim = ymd(new Date(Date.now() - usoGG() * 864e5));
    Object.keys(u.g).forEach(d => {
      if (d < lim) delete u.g[d];
    });
    if (!u.da || u.da < lim) u.da = Object.keys(u.g).sort()[0];
    LS.s('uso', u);
  } catch (e) {}
}
function usoConta(c) {
  usoTocca(g => {
    g.f[c] = (g.f[c] || 0) + 1;
  });
}
function usoMinuto() {
  if (document.visibilityState !== 'visible') return;
  if (Date.now() - USO_ULT > 120000) return;
  const h = new Date().getHours();
  usoTocca(g => {
    g.m++;
    g.h[h] = (g.h[h] || 0) + 1;
  });
}
function usoAvvio() {
  usoTocca(g => {
    g.s++;
    const d = usoDisp();
    g.t[d] = (g.t[d] || 0) + 1;
  });
  USO_ULT = Date.now();
  const att = () => {
    USO_ULT = Date.now();
  };
  ['pointerdown', 'keydown', 'wheel'].forEach(t =>
    document.addEventListener(t, att, { capture: true, passive: true })
  );
  if (!USO_TIMER) USO_TIMER = setInterval(usoMinuto, 60000);
}
/* Somme sugli ultimi n giorni (n=0: tutti). */
function usoSomma(n) {
  const u = usoLeggi(),
    lim = n ? ymd(new Date(Date.now() - (n - 1) * 864e5)) : '';
  const r = { gg: 0, s: 0, m: 0, h: Array(24).fill(0), f: {}, t: {} };
  Object.keys(u.g).forEach(d => {
    if (d < lim) return;
    const g = u.g[d];
    r.gg++;
    r.s += g.s || 0;
    r.m += g.m || 0;
    (g.h || []).forEach((x, i) => {
      r.h[i] += x || 0;
    });
    Object.entries(g.f || {}).forEach(([k, x]) => {
      r.f[k] = (r.f[k] || 0) + x;
    });
    Object.entries(g.t || {}).forEach(([k, x]) => {
      r.t[k] = (r.t[k] || 0) + x;
    });
  });
  return r;
}
function usoOre(m) {
  return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + z2(m % 60) + ' min';
}
function usoHtml() {
  const u = usoLeggi(),
    on = u.on !== false;
  const p = [7, 30, usoGG()].map(usoSomma),
    a = p[2];
  const riga = (t, f) =>
    `<tr><th scope="row">${t}</th>${p.map(x => `<td>${f(x)}</td>`).join('')}</tr>`;
  const tab = `<table class="uso-t"><thead><tr><th></th><th>7 giorni</th><th>30 giorni</th><th>${usoGG()} giorni</th></tr></thead><tbody>${riga('Giorni di uso', x => x.gg)}${riga('Accessi', x => x.s)}${riga('Tempo attivo', x => usoOre(x.m))}</tbody></table>`;
  const voci = (o, nomi) =>
    Object.keys(nomi)
      .filter(k => o[k])
      .sort((x, y) => o[y] - o[x])
      .map(k => `<li><span>${nomi[k]}</span><b>${o[k]}</b></li>`)
      .join('');
  const sch = {};
  Object.keys(usoTab()).forEach(k => {
    if (a.f['v.' + k]) sch[k] = a.f['v.' + k];
  });
  const mx = Math.max(1, ...a.h);
  const ore = a.h
    .map(
      (x, i) =>
        `<span class="uso-b" role="img" style="height:${Math.round((x / mx) * 100)}%" title="${z2(i)}:00 · ${usoOre(x)}"></span>`
    )
    .join('');
  const disp = [
    ['pc', 'computer'],
    ['tel', 'telefono o tablet']
  ]
    .filter(([k]) => a.t[k])
    .map(([k, n]) => `${a.t[k]} da ${n}`)
    .join(', ');
  const fz = voci(a.f, usoF()),
    sc = voci(sch, usoTab());
  return `<h2>Uso del programma</h2>
    <label class="tg"><input type="checkbox" id="uso-on"${on ? ' checked' : ''}><span>Conta l'uso su questo dispositivo<small>Accessi, minuti di uso, ore del giorno, schede aperte e comandi usati negli ultimi ${usoGG()} giorni. I conteggi restano su questo dispositivo, non vengono inviati a nessuno e non contengono nomi, dati dei fratelli, date degli incontri o contenuti.</small></span></label>
    ${
      a.gg
        ? `<div class="uso">${tab}
    <div class="mut uso-n">Dal ${dataIt(u.da)}${disp ? ' · accessi: ' + disp : ''}. Ogni dispositivo conta solo sé stesso.</div>
    <h3>Ore del giorno</h3><div class="uso-h" role="img" aria-label="Tempo attivo per ora del giorno">${ore}</div><div class="uso-hx mut"><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div>
    ${fz ? `<h3>Comandi usati</h3><ul class="uso-l">${fz}</ul>` : ''}
    ${sc ? `<h3>Schede aperte</h3><ul class="uso-l">${sc}</ul>` : ''}</div>`
        : `<p class="mut">${on ? 'Nessun conteggio ancora.' : 'Conteggio spento.'}</p>`
    }
    <div class="row" style="margin-top:.6rem"><button class="btn" id="uso-esp" type="button"${a.gg ? '' : ' disabled'} title="Scarica i conteggi in un file .json, per esempio per mandarli all'autore">Esporta i conteggi</button><button class="btn" id="uso-az" type="button"${a.gg ? '' : ' disabled'}>Azzera</button></div>`;
}
function rendiUsoImp() {
  const b = document.getElementById('i-uso');
  if (!b) return;
  b.innerHTML = usoHtml();
  if (b.dataset.ok) return;
  b.dataset.ok = '1';
  b.addEventListener('change', e => {
    if (e.target.id !== 'uso-on') return;
    const u = usoLeggi();
    u.on = e.target.checked;
    LS.s('uso', u);
    toast(
      u.on
        ? 'Conteggio dell’uso attivo.'
        : 'Conteggio dell’uso spento: i conteggi già fatti restano.'
    );
    rendiUsoImp();
  });
  b.addEventListener('click', async e => {
    if (e.target.closest('#uso-esp')) {
      const u = usoLeggi();
      const o = {
        programma: 'Tesseract',
        versione: SW_VER,
        esportato: ymd(new Date()),
        giorni: u.g
      };
      scarica('tesseract-uso.json', JSON.stringify(o, null, 1), 'application/json');
      return;
    }
    if (e.target.closest('#uso-az')) {
      const ok = await conferma(
        'Azzerare i conteggi?',
        'Si cancellano i conteggi d’uso di questo dispositivo.',
        'Azzera'
      );
      if (!ok) return;
      const u = usoLeggi();
      LS.s('uso', { on: u.on !== false, g: {} });
      rendiUsoImp();
    }
  });
}
usoAvvio();
if (window.__tesseract)
  Object.assign(window.__tesseract, { usoConta, usoSomma, usoLeggi, usoMinuto, rendiUsoImp });
