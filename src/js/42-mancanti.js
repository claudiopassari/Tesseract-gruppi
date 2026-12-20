/* ================= Chi manca alla chiusura del ciclo (v0.68.2) =================
   Finestra di sola lettura per il Gruppo unico e la Serie: bigliettini (unità del sorteggio: famiglie o singoli) e fratelli ancora
   da preparare, percentuale di completamento, elenco con la data dell'ultima preparazione (dal più lontano), segno su chi è già
   previsto in un gruppo unico della serie non ancora pubblicato, sezione «Non sorteggiabili» con il motivo.
   Base di calcolo identica a «Ancora da preparare» del riepilogo (riepilogo('sab') in 16-sorteggio-verifica.js). */
function mncData(iso) {
  const s = String(iso || '');
  return s.length >= 10 ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
}
function mancanti() {
  const o = parSab(),
    st = statoCiclo(),
    us = costruisciUnita(o.unite, o.flag);
  const ok = us.filter(u => !motivoNo(u, o, 'sab')),
    no = us.filter(u => motivoNo(u, o, 'sab'));
  const da = ok.filter(u => u.every(id => !st.get(id))),
    nOk = ok.flat().length,
    nDa = da.flat().length;
  const ult = new Map();
  pubblicazioni().forEach(e => {
    if (!e.unita) return; /* v0.90: gruppi unici, qualunque sia il tipo */
    (e.membri || []).forEach(id => {
      const v = ult.get(id);
      if (!v || e.inizio > v) ult.set(id, e.inizio);
    });
  });
  const prev = new Map();
  if (serAttiva() && S.serie && Array.isArray(S.serie.b)) {
    if (S.serie.fase === 'esec')
      try {
        serSalva();
      } catch (e) {}
    S.serie.b.forEach((p, j) => {
      if (p.tipo !== 'sab' || !p.board || p.board.eventoId) return;
      p.board.cont[0].unita.flat().forEach(id => {
        if (!prev.has(id)) prev.set(id, { j, data: p.data });
      });
    });
  }
  const voci = da
    .map(u => {
      const d =
          u
            .map(id => ult.get(id) || '')
            .sort()
            .pop() || '',
        pv =
          u
            .map(id => prev.get(id))
            .filter(Boolean)
            .sort((a, b) => a.j - b.j)[0] || null;
      return { u, ult: d, prev: pv, lab: nomeUnita(u) };
    })
    .sort((a, b) => a.ult.localeCompare(b.ult) || a.lab.localeCompare(b.lab, 'it'));
  return {
    nOk,
    nDa,
    nPrep: nOk - nDa,
    pct: nOk ? Math.floor(((nOk - nDa) / nOk) * 100) : 100,
    bigl: da.length,
    fam: da.filter(u => u.length > 1).length,
    sing: da.filter(u => u.length === 1).length,
    voci,
    nPrev: voci.filter(v => v.prev).length,
    serie: prev.size > 0 || serAttiva(),
    non: no
      .map(u => ({ u, lab: nomeUnita(u), mot: motivoNo(u, o, 'sab') }))
      .sort((a, b) => a.lab.localeCompare(b.lab, 'it')),
    disc: discCiclo().length
  };
}
function mancantiTesto(r) {
  const oggi = new Date().toISOString();
  return (
    `Chi manca alla chiusura del ciclo (${mncData(oggi)})\nBigliettini: ${r.bigl} (${r.fam} famiglie, ${r.sing} singoli) · Fratelli: ${r.nDa} · Completamento: ${r.pct}%\n\n` +
    r.voci
      .map(
        v =>
          `- ${v.lab} (ultima preparazione: ${v.ult ? mncData(v.ult) : 'mai'}${v.prev ? '; previsto nella serie' + (v.prev.data ? ' il ' + mncData(v.prev.data) : '') : ''})`
      )
      .join('\n')
  );
}
function apriMancanti() {
  if (!S.persone.some(attiva)) {
    toast("Nessun fratello attivo nell'elenco.");
    return;
  }
  const r = mancanti(),
    pl = (n, a, b) => (n === 1 ? a : b);
  const testa = `<div class="riep mnc-riep"><span>Bigliettini mancanti</span><b>${r.bigl}</b><span class="mnc-sub">famiglie · singoli</span><b class="mnc-sub">${r.fam} · ${r.sing}</b><span>Fratelli da preparare</span><b>${r.nDa}</b><span>Già preparati nel ciclo</span><b>${r.nPrep} su ${r.nOk}</b><span>Completamento del ciclo</span><b>${r.pct}%</b></div>
    <div class="mnc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.pct}" aria-label="Completamento del ciclo"><i style="width:${r.pct}%"></i></div>`;
  const ser = r.serie
    ? `<div class="mnc-ser">Mancano ${r.bigl} ${pl(r.bigl, 'bigliettino', 'bigliettini')}, di cui <b>${r.nPrev}</b> già ${pl(r.nPrev, 'previsto', 'previsti')} nella serie.</div>`
    : '';
  const disc = r.disc
    ? `<button type="button" class="rwb" data-avv="ciclo">${r.disc} ${pl(r.disc, 'coppia con dati', 'coppie con dati')} del ciclo discordanti: contate come già preparate <b>Verifica</b></button>`
    : '';
  const tipPrev =
    'Previsione: il gruppo della serie non è ancora pubblicato e può essere sorteggiato di nuovo.';
  const lista = r.voci.length
    ? r.voci
        .map(
          v =>
            `<div class="cdr mnc-r"><div><b>${esc(v.lab)}</b>${v.u.length > 1 ? ' <span class="mut">(famiglia)</span>' : ''}${v.prev ? ` <span class="mnc-prev" title="${esc(tipPrev)}">previsto${v.prev.data ? ' il ' + esc(dCorta(v.prev.data)) : ''}</span>` : ''}</div><span class="mut mnc-ult">${v.ult ? 'Ultima preparazione: ' + mncData(v.ult) : 'Mai preparato'}</span></div>`
        )
        .join('')
    : '<div class="mut" style="padding:var(--sp2) 0">Nessuno: il ciclo è completo.</div>';
  const non = r.non.length
    ? `<details class="mnc-non"><summary>Non sorteggiabili (${r.non.length})</summary>${r.non.map(x => `<div class="cdr"><b>${esc(x.lab)}</b><span class="mut">${esc(x.mot)}</span></div>`).join('')}</details>`
    : '';
  modale(
    `<h2>Chi manca alla chiusura del ciclo</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:var(--sp1) 0 var(--sp3)">Fratelli disponibili per «${esc(incNome('sab'))}» che non hanno ancora preparato nel ciclo, dal più lontano dall'ultima preparazione. Le opzioni «Coppie unite», carisma e «Sempre escluso» sono quelle dei Parametri.</div>
    ${testa}${ser}${disc}<h3 class="mnc-h">Da preparare (${r.bigl})</h3><div class="cands mnc-l">${lista}</div>${non}
    <div class="row" style="justify-content:flex-end;margin-top:var(--sp4)"><button class="btn" type="button" id="mnc-copia">Copia l'elenco</button><button class="btn pri" type="button" data-x>Chiudi</button></div>`,
    h => {
      $('#mnc-copia', h).addEventListener('click', () =>
        copiaTesto(mancantiTesto(r), 'Elenco copiato negli appunti.')
      );
    }
  );
}
/* v0.68.6: riga sempre visibile accanto al selettore del tipo (Gruppo unico e Serie), anche al telefono: «Ciclo NN% · mancano N». */
function aggMancaTop() {
  const b = document.getElementById('srt-manca');
  if (!b) return;
  const on = (S.srt === 'sab' || S.srt === 'ser') && S.persone.some(attiva);
  b.hidden = !on;
  if (!on) return;
  const r = mancanti(),
    pv = r.nPrev ? ` (${r.nPrev} ${r.nPrev === 1 ? 'previsto' : 'previsti'})` : '';
  b.innerHTML =
    (r.bigl
      ? `<span>Ciclo <b>${r.pct}%</b> · mancano <b>${r.bigl}</b> ${r.bigl === 1 ? 'bigliettino' : 'bigliettini'}${pv}</span>`
      : '<span>Ciclo completo</span>') + '<span aria-hidden="true">›</span>';
  b.setAttribute(
    'aria-label',
    `Chi manca alla chiusura del ciclo: completamento ${r.pct}%, mancano ${r.bigl} bigliettini`
  );
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-avv="manca"]')) apriMancanti();
});
{
  const a = document.getElementById('s-manca'),
    b = document.getElementById('sx-manca');
  if (a) a.addEventListener('click', apriMancanti);
  {
    const c = document.getElementById('srt-manca');
    if (c) c.addEventListener('click', apriMancanti);
  }
  if (b) b.addEventListener('click', apriMancanti);
}
if (window.__tesseract)
  Object.assign(window.__tesseract, { mancanti, apriMancanti, mancantiTesto, aggMancaTop });
