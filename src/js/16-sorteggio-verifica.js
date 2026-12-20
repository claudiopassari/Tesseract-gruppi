/* Riepilogo dei dati */
function riepilogo(m) {
  const o = m === 'sab' ? parSab() : parMar(),
    us = costruisciUnita(o.unite, o.flag),
    st = statoCiclo(),
    attivi = S.persone.filter(attiva),
    ok = us.filter(u => !motivoNo(u, o, m));
  const nOk = ok.flat().length,
    cOn = m === 'sab' && o.ciclo,
    da = cOn ? ok.filter(u => u.every(id => !st.get(id))) : ok,
    nDa = da.flat().length;
  const cn = (a, f) => a.filter(u => f(info(u))).length,
    par = f => (cOn ? `${cn(ok, f)} (${cn(da, f)})` : `${cn(ok, f)}`);
  const incoer = famiglie().filter(
    f => f.ps.length > 1 && f.ps.some(p => p.ciclo) && !f.ps.every(p => p.ciclo)
  ).length;
  const rows = [
    ['Fratelli attivi', attivi.length],
    ['Disponibili', nOk],
    ['Non disponibili o esclusi', attivi.length - nOk]
  ];
  if (cOn) rows.push(['Già preparati nel ciclo', nOk - nDa], ['Ancora da preparare', nDa]);
  rows.push(
    ['Coppie', par(i => i.coppia)],
    ['Case', par(i => i.casa)],
    ['Auto', par(i => i.auto)],
    ['Cantori', par(i => i.cant)],
    ['Idonei come referenti', par(i => i.idon)]
  );
  const RF = ruoliFam().filter(f => (o.ruoli || []).includes(f[0]));
  RF.forEach(([k, pl]) => {
    if (k !== 'cant') rows.push([pl, par(i => i.rf[k])]);
  });
  const avv = [];
  let G = 1;
  if (m === 'mar') {
    const t = ok.flat().length;
    G = Math.max(
      1,
      Math.min(o.modo === 'n' ? o.n : Math.round(t / Math.max(1, o.n)), ok.length || 1)
    );
  }
  const chk = (att, nome, f) => {
    if (att) {
      const n = cn(ok, f);
      if (n < G)
        avv.push(m === 'mar' ? `${nome} ${n} per ${G} gruppi` : `Nessun candidato per «${nome}»`);
    }
  };
  chk(o.casa, 'Case', i => i.casa);
  chk(o.casa, 'Auto', i => i.auto);
  RF.forEach(([k, pl]) => chk(true, pl, i => i.rf[k]));
  chk(o.idon, 'Idonei come referenti', i => i.idon);
  chk(o.rc, 'Coppie', i => i.coppia);
  if (cOn && nDa < o.dim)
    avv.push(`Restano ${nDa} da preparare: il ciclo si concluderà con il prossimo gruppo`);
  if (incoer)
    avv.push({
      t: `${incoer} ${incoer === 1 ? 'coppia con dati' : 'coppie con dati'} del ciclo discordanti`,
      act: 'ciclo'
    });
  return {
    rows,
    avv,
    txt: {
      casa: `Case ${par(i => i.casa)} · Auto ${par(i => i.auto)}`,
      ruo: RF.map(([k, pl]) => {
        const n = cn(ok, i => i.rf[k]);
        return `<span${n < G ? ' class="avv" title="' + (m === 'mar' ? `${n} per ${G} gruppi: il vincolo non può essere rispettato in tutti i gruppi` : 'Nessun candidato: il vincolo non può essere rispettato') + '"' : ''}>${pl} ${par(i => i.rf[k])}</span>`;
      }).join(' · '),
      idon: `Idonei ${par(i => i.idon)}`
    }
  };
}
const discCiclo = () =>
  famiglie().filter(f => f.ps.length > 1 && f.ps.some(p => p.ciclo) && !f.ps.every(p => p.ciclo));
function apriCiclo() {
  const l = discCiclo();
  if (!l.length) {
    chiudiHost();
    aggRiep();
    toast('Nessuna coppia con dati discordanti.');
    return;
  }
  const st = p => (p.ciclo ? 'preparato' : 'non preparato');
  modale(
    `<h2>Coppie con dati del ciclo discordanti</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">In ciascuna coppia un coniuge risulta «preparato nel ciclo» e l'altro no. Il sorteggio tratta la coppia come un'unica unità: indicare lo stato corretto.</div><div class="cands" style="max-height:52vh;overflow:auto">${l.map((f, i) => `<div class="cdr"><div><b>${esc(unitLabelF(f))}</b><div class="mut" style="font-size:.8rem">${f.ps.map(p => esc(nomeC(p)) + ': ' + st(p)).join(' · ')}</div></div><div class="row"><button class="btn sm" data-c="1" data-i="${i}" type="button">Entrambi preparati</button><button class="btn sm" data-c="0" data-i="${i}" type="button">Entrambi non preparati</button><button class="btn sm" data-o="${i}" type="button">Apri la scheda</button></div></div>`).join('')}</div><div class="row" style="justify-content:space-between;margin-top:.8rem"><span class="row"><button class="btn sm" data-all="1" type="button">Segna tutte come preparate</button><button class="btn sm" data-all="0" type="button">Segna tutte come non preparate</button></span><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      const app = (fs, v) => {
        fs.forEach(f =>
          f.ps.forEach(p => {
            p.ciclo = v ? 1 : 0;
          })
        );
        modificato(
          `Ciclo di preparazione allineato: ${fs.length === 1 ? unitLabelF(fs[0]) : fs.length + ' coppie'} (${v ? 'preparati' : 'non preparati'})`
        );
        rendiFratelli();
        rendiDettaglio();
        aggRiep();
        apriCiclo();
      };
      h.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.x) {
          chiudiHost();
          return;
        }
        if (b.dataset.all != null) {
          app(l, b.dataset.all === '1');
          return;
        }
        if (b.dataset.c != null) {
          app([l[+b.dataset.i]], b.dataset.c === '1');
          return;
        }
        if (b.dataset.o != null) {
          const f = l[+b.dataset.o];
          chiudiHost();
          mostra('fratelli');
          azzeraFiltri();
          S.selId = f.ps[0].id;
          rendiFratelli();
          rendiDettaglio();
          const r = $(`#f-tab tr[data-id="${f.ps[0].id}"]`);
          if (r) r.scrollIntoView({ block: 'center' });
          if (innerWidth <= 1000) pannelloOv(true);
          else if ($('#split-fr').classList.contains('coll')) comprimi(false);
        }
      });
    }
  );
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-avv="ciclo"]')) apriCiclo();
});
function aggRiep() {
  try {
    aggMancaTop();
  } catch (e) {}
  [
    ['sab', 's'],
    ['mar', 'm']
  ].forEach(([m, p]) => {
    const el = $('#' + p + '-riep');
    if (!el) return;
    let r;
    try {
      r = riepilogo(m);
    } catch (e) {
      return;
    }
    el.innerHTML = `<h3>Riepilogo dati</h3><div class="riep">${r.rows.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>${r.avv.map(w => (typeof w === 'string' ? `<div class="rw">${esc(w)}</div>` : `<button type="button" class="rwb" data-avv="${w.act}">${esc(w.t)} <b>Verifica</b></button>`)).join('')}`;
    const h = (id, t) => {
      const x = $('#' + id);
      if (x) x.textContent = t;
    };
    h(p + '-casa-n', r.txt.casa);
    {
      const x = $('#' + p + '-ruo-n');
      if (x) x.innerHTML = r.txt.ruo;
    }
    h(p + '-idon-n', r.txt.idon + " · segnati «Idoneo come referente» nell'Elenco");
  });
}
function riepCompatto(m) {
  let r;
  try {
    r = riepilogo(m);
  } catch (e) {
    return '';
  }
  const k = [
    'Disponibili',
    'Ancora da preparare',
    'Coppie',
    'Case',
    'Auto',
    'Cantori',
    'Idonei come referenti'
  ];
  return r.rows
    .filter(x => k.includes(x[0]))
    .map(([a, v]) =>
      a === 'Ancora da preparare'
        ? `<button type="button" class="ib-l" data-avv="manca" title="Chi manca alla chiusura del ciclo">${a} <b>${v}</b></button>`
        : `${a} <b>${v}</b>`
    )
    .join(' · ');
}
/* Simulazione della casualità e verifica */
/* v0.98: ms = tempo massimo (facoltativo, per l'indicatore della lavagna): ci si ferma dopo almeno 100 sorteggi. */
function simula(m, N, ms) {
  const t0 = performance.now(),
    o = m === 'sab' ? parSab() : parMar(),
    st0 = statoCiclo(),
    tutte = costruisciUnita(o.unite, o.flag),
    okU = tutte.filter(u => !motivoNo(u, o, m)),
    lab = new Map(tutte.map(u => [uk(u), unitLabel(u)]));
  const cnt = new Map(),
    pair = new Map();
  let somma = 0;
  for (let i = 0; i < N; i++) {
    if (ms && i >= 100 && performance.now() - t0 > ms) {
      N = i;
      break;
    }
    const b = m === 'sab' ? genSab(o, new Map(st0), { wrap: 'si' }) : genMar(o, {});
    if (m === 'sab') {
      b.cont[0].unita.forEach(u => {
        cnt.set(uk(u), (cnt.get(uk(u)) || 0) + 1);
      });
      somma += b.cont[0].unita.length;
    } else
      b.cont.slice(0, -1).forEach(c => {
        const ks = c.unita.map(uk);
        for (let a = 0; a < ks.length; a++)
          for (let d = a + 1; d < ks.length; d++) {
            const key = ks[a] < ks[d] ? ks[a] + '-' + ks[d] : ks[d] + '-' + ks[a];
            pair.set(key, (pair.get(key) || 0) + 1);
          }
      });
  }
  let indice = null,
    righe = [],
    mai = [];
  if (m === 'sab') {
    const da = o.ciclo ? okU.filter(u => u.every(id => !st0.get(id))) : okU,
      E = Math.max(o.ciclo ? da.length : okU.length, cnt.size),
      tot = somma || 1,
      kavg = somma / N;
    if (E > 1) {
      let tvd = 0;
      const ids = new Set([...(o.ciclo ? da : okU).map(uk), ...cnt.keys()]);
      ids.forEach(k => {
        tvd += Math.abs((cnt.get(k) || 0) / tot - 1 / E);
      });
      tvd = tvd / 2;
      const mx = 1 - kavg / E;
      indice = mx < 1e-9 ? 100 : Math.round(Math.max(0, Math.min(100, 100 * (1 - tvd / mx))));
    }
    righe = okU
      .map(u => ({ l: lab.get(uk(u)), n: cnt.get(uk(u)) || 0 }))
      .sort((a, b) => b.n - a.n || a.l.localeCompare(b.l, 'it'));
    righe
      .filter(r => !r.n)
      .forEach(r =>
        mai.push([r.l, o.ciclo ? 'già preparato nel ciclo' : 'non estratto nelle simulazioni'])
      );
    tutte
      .filter(u => motivoNo(u, o, m))
      .forEach(u => mai.push([lab.get(uk(u)), motivoNo(u, o, m)]));
  } else {
    const K = okU.length,
      P = (K * (K - 1)) / 2;
    if (P > 0) {
      let s = 0;
      pair.forEach(v => {
        s += v;
      });
      const mp = s / N / P;
      let dev = 0;
      pair.forEach(v => {
        dev += Math.abs(v / N - mp);
      });
      dev += (P - pair.size) * mp;
      dev /= P;
      indice = mp > 0 ? Math.round(Math.max(0, Math.min(100, 100 * (1 - dev / mp)))) : null;
      const mancano = P - pair.size;
      if (mancano > 0)
        mai.push([
          `${mancano} coppie di unità non si incontrano mai nello stesso gruppo`,
          'vincoli o numero di gruppi troppo stretti'
        ]);
    }
    tutte
      .filter(u => motivoNo(u, o, m))
      .forEach(u => mai.push([lab.get(uk(u)), motivoNo(u, o, m)]));
  }
  return { indice, righe, mai, N };
}
function verifica(m, N) {
  const o = m === 'sab' ? parSab() : parMar(),
    st0 = statoCiclo(),
    t0 = performance.now();
  let omessi = 0,
    dup = 0,
    gruppi = 0,
    mn = 1e9,
    mx = 0,
    somma = 0;
  const v = { casa: 0, auto: 0, cant: 0, cg: 0 };
  for (let i = 0; i < N; i++) {
    const b = m === 'sab' ? genSab(o, new Map(st0), { wrap: 'si' }) : genMar(o, {});
    integrita(b).forEach(e => {
      if (e.startsWith('omesso')) omessi++;
      else dup++;
    });
    (m === 'sab' ? [b.cont[0]] : b.cont.slice(0, -1)).forEach(c => {
      const us = c.unita.map(info),
        n = c.unita.flat().length;
      gruppi++;
      mn = Math.min(mn, n);
      mx = Math.max(mx, n);
      somma += n;
      if (us.some(x => x.casa)) v.casa++;
      if (us.some(x => x.auto)) v.auto++;
      if (us.some(x => x.cant)) v.cant++;
      const r = c.unita.find(u => uk(u) === c.resp);
      if (r) {
        const x = info(r);
        if ((!o.idon || x.idon) && (!o.rc || x.coppia)) v.cg++;
      }
    });
  }
  return {
    N,
    omessi,
    dup,
    gruppi,
    mn,
    mx,
    media: somma / Math.max(1, gruppi),
    v,
    ms: Math.round(performance.now() - t0),
    o
  };
}
function apriCasualita() {
  const m = S.mode,
    N = m === 'sab' ? 600 : 300,
    r = simula(m, N);
  const spieg =
    m === 'sab'
      ? '100 = ogni fratello che può essere estratta ha la stessa probabilità; 0 = il gruppo è sempre lo stesso. Il ciclo e i vincoli riducono la casualità per costruzione.'
      : '100 = ogni coppia di fratelli ha la stessa probabilità di trovarsi nello stesso gruppo; i vincoli riducono la casualità per costruzione.';
  modale(
    `<h2>Casualità del sorteggio</h2><div class="mut" style="font-size:.84rem;line-height:1.5">Stima su ${N} sorteggi di prova con i parametri correnti. Nessun gruppo viene modificato. Il valore varia di uno o due punti a ogni calcolo.</div>
    <div style="font-size:2.2rem;font-weight:700;margin:.6rem 0 0">${r.indice == null ? '—' : r.indice}<small style="font-size:1rem;font-weight:500"> / 100</small></div>
    <div class="mut" style="font-size:.8rem;line-height:1.45;margin-bottom:.7rem">${spieg}${m === 'sab' && parSab().ciclo ? ' Con il ciclo attivo il valore è basso per costruzione: chi ha già preparato è escluso, e ciò non indica un difetto.' : ''}</div>
    ${m === 'sab' ? `<h3>Probabilità di essere estratti</h3><div class="cands" style="max-height:14rem">${r.righe.map(x => `<div class="prow"><span>${esc(x.l)}</span><b>${x.n} su ${N}</b><small>${Math.round((100 * x.n) / N)}%</small></div>`).join('')}</div>` : ''}
    ${r.mai.length ? `<h3>${m === 'sab' ? 'Non possono uscire' : 'Note'}</h3><div class="cands" style="max-height:10rem">${r.mai.map(x => `<div class="prow"><span>${esc(x[0])}</span><small>${esc(x[1])}</small></div>`).join('')}</div>` : ''}
    <div id="cs-out"></div>
    <div class="row" style="justify-content:space-between;margin-top:1rem"><button class="btn" id="cs-ver" type="button">Verifica (2000 sorteggi)</button><button class="btn pri" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      $('#cs-ver', h).addEventListener('click', () => {
        const b = $('#cs-ver', h);
        b.disabled = true;
        b.textContent = 'Verifica in corso…';
        setTimeout(() => {
          const v = verifica(m, 2000),
            pc = n => Math.round((100 * n) / Math.max(1, v.gruppi)) + '%',
            o = v.o;
          $('#cs-out', h).innerHTML =
            `<h3>Esito della verifica</h3><div class="riep"><span>Sorteggi eseguiti</span><b>${v.N}</b><span>Fratelli omessi</span><b style="color:${v.omessi ? 'var(--acc)' : 'inherit'}">${v.omessi}</b><span>Duplicati</span><b style="color:${v.dup ? 'var(--acc)' : 'inherit'}">${v.dup}</b><span>Dimensione dei gruppi</span><b>${v.mn}–${v.mx} (media ${v.media.toFixed(1)})</b>${o.casa ? `<span>Gruppi con una casa</span><b>${pc(v.v.casa)}</b><span>Gruppi con un'auto</span><b>${pc(v.v.auto)}</b>` : ''}${o.cant ? `<span>Gruppi con un cantore</span><b>${pc(v.v.cant)}</b>` : ''}${o.rc || o.idon ? `<span>Referente conforme</span><b>${pc(v.v.cg)}</b>` : ''}<span>Tempo</span><b>${v.ms} ms</b></div>${v.omessi || v.dup ? '<div class="rw">Controllo di integrità non superato: segnalare il problema.</div>' : '<div class="mut" style="font-size:.8rem;margin-top:.4rem">Controllo di integrità superato: nessun fratello omessa o duplicata.</div>'}`;
          b.disabled = false;
          b.textContent = 'Verifica (2000 sorteggi)';
        }, 30);
      });
    }
  );
}
function infoSorteggio() {
  const m = S.mode,
    o = m === 'sab' ? parSab() : parMar(),
    L = [];
  const cgTxt =
    o.idon && o.rc
      ? "una coppia idonea (se non c'è, un idoneo)"
      : o.idon
        ? 'una fratello idoneo'
        : o.rc
          ? 'una coppia'
          : null;
  const vinc = [];
  if (cgTxt) vinc.push(`referente: ${cgTxt}`);
  if (o.casa) vinc.push('una casa', 'una macchina');
  ruoliFam().forEach(([k, , s]) => {
    if ((o.ruoli || []).includes(k)) vinc.push('un ' + s);
  });
  const nomi = [];
  if (o.flag) nomi.push('chi ha il flag «Escluso»');
  if (o.car) nomi.push('i fratelli con carisma');
  nomi.push('chi non è disponibile per «' + incNome(m) + '»');
  if (m === 'sab') {
    L.push([
      'Come si forma il gruppo',
      `Ogni fratello o coppia ha un solo biglietto; la coppia vale due fratelli ma estrae un solo biglietto. I biglietti sono estratti a sorte finché si raggiungono ${o.dim} fratelli: se l'ultima estrazione è una coppia, il gruppo può superare di un fratello.${o.unite ? ' Le coppie restano unite.' : ' Le coppie possono essere divise.'}`
    ]);
    L.push([
      'Vincoli',
      vinc.length
        ? `Sono rispettati in quest'ordine: ${vinc.join(', ')}. Chi soddisfa più requisiti li copre tutti insieme (lo stesso fratello può avere casa e macchina). Per un requisito ancora scoperto si estrae fra chi lo soddisfa. Se nessuno lo soddisfa, il vincolo è ignorato e compare un avviso. I vincoli prevalgono sul ciclo: se serve, può essere estratto chi ha già preparato (con avviso).`
        : 'Nessun vincolo attivo: il gruppo è estratto a caso fra le fratelli candidati.'
    ]);
    L.push([
      'Turni di preparazione',
      o.turno === 'auto'
        ? "Modalità «Automatico»: dopo l'estrazione il gruppo è corretto con scambi, così entra prima chi ha preparato meno volte nel tempo di riferimento e, a parità, chi aspetta da più tempo (conta anche la prossima preparazione già programmata). I turni sono equi senza marcare nessuno; il sorteggio però è prevedibile. Alla pubblicazione le marcature del ciclo sono aggiornate in silenzio, per poter tornare in ogni momento alla modalità «Ciclo»."
        : o.ciclo
          ? `Modalità «Ciclo»: sono estratti solo i fratelli che non hanno ancora preparato nel ciclo. Quando ne restano meno di quanti ne servono, ti viene chiesto se includere i rimanenti, concludere il ciclo e iniziarne uno nuovo; sulla lavagna è indicato chi chiude e chi apre il ciclo. Nella serie i fratelli già estratti nei gruppi unici precedenti contano come già preparati. Chi è idoneo o ospita prepara più spesso degli altri, perché serve ai vincoli.`
          : 'Modalità «Libero»: nessun turno, tutti i fratelli disponibili hanno la stessa probabilità. Nella serie sono comunque evitati, finché possibile, i fratelli già estratti nei gruppi unici precedenti. Qualcuno può aspettare a lungo.'
    ]);
    L.push([
      'Quando si marcano i fratelli',
      o.turno === 'auto'
        ? 'Il sorteggio non marca nessuno. Alla pubblicazione nel calendario le marcature del ciclo sono aggiornate da sole, senza domande: in modalità «Automatico» non contano per il sorteggio, ma restano pronte se si torna al «Ciclo».'
        : "Il sorteggio non marca nessuno: legge soltanto chi è già «Preparato nel ciclo». I fratelli sono marcati solo quando il gruppo è pubblicato nel calendario, con l'interruttore «Marca i fratelli alla pubblicazione» (attivo di default) e dopo la conferma della marcatura e della pubblicazione, che avvengono sempre insieme. Eliminando un evento marcato si può togliere anche la marcatura, se è l'ultima registrata."
    ]);
  } else {
    L.push([
      'Come si formano i gruppi',
      `Prima i vincoli sono assegnati a tutti i gruppi, nell'ordine ${vinc.length ? vinc.join(', ') : '(nessun vincolo attivo)'}, in ordine casuale. Poi le fratelli rimasti, sempre una alla volta e a sorte, sono inserite nel gruppo che ha meno fratelli. Una coppia vale due fratelli, quindi i gruppi differiscono al più di una coppia.`
    ]);
    L.push([
      'Vincoli',
      vinc.length
        ? 'Chi soddisfa più requisiti li copre tutti insieme. Se non ci sono abbastanza fratelli per tutti i gruppi, i gruppi scoperti sono segnalati.'
        : 'Nessun vincolo attivo.'
    ]);
    L.push([
      'Referente',
      cgTxt
        ? `Il referente è scelto fra i fratelli del gruppo che sono ${cgTxt}.`
        : 'Il primo nome del gruppo (in grassetto) è un fratello scelto a caso.'
    ]);
  }
  const tr = tempoRif();
  L.push([
    'Abbinamenti',
    o.abbL
      ? `Livello «${o.abbL > 1 ? 'Forte' : 'Normale'}»: dopo l'estrazione si provano scambi di fratelli ${m === 'sab' ? 'fra il gruppo e chi può entrare' : 'fra i gruppi'}, e uno scambio si tiene se mette insieme famiglie che hanno preparato meno insieme nel tempo di riferimento (ora le ultime ${tr.K} Parole, circa ${Math.max(1, Math.round(tr.giorni / 30))} mesi: il tempo perché ognuno possa preparare con tutti, con ${tr.N} fratelli e gruppi da ${String(Math.round(tr.g * 10) / 10).replace('.', ',')}). Eventi considerati: ${{ tutti: incNome('sab') + ' e ' + incNome('mar'), sabato: 'solo ' + incNome('sab'), martedi: 'solo ' + incNome('mar') }[o.fonte] || incNome('sab') + ' e ' + incNome('mar')}. ${o.abbL > 1 ? 'Gli scambi sono molti: la copertura è la più ampia, ma i gruppi diventano prevedibili.' : 'Gli scambi sono pochi: la copertura migliora e il sorteggio resta in buona parte casuale.'} Vincoli, lucchetti${m === 'sab' ? ', turni' : ''} e presenti attesi hanno la precedenza.`
      : 'Livello «Spento»: chi ha già preparato insieme non conta.'
  ]);
  L.push([
    'Presenti attesi',
    o.fr
      ? `Opzione attiva: dalla frequenza di ciascuno (Assiduo 95%, Regolare 75%, Saltuario 45%, Occasionale 15%; senza frequenza vale Regolare) si calcolano i presenti attesi di ogni gruppo. Dopo l'estrazione si scambiano i fratelli finché nessun gruppo è rosso (sotto il 50% o sotto 3 presenti attesi), se possibile. I gruppi reggono meglio le assenze e il responsabile interviene meno; non si creano però presenze che non ci sono, e se restano gruppi rossi compare un avviso.`
      : 'Opzione spenta: i presenti attesi sono solo indicati accanto a ciascun gruppo.'
  ]);
  L.push([
    'Chi non partecipa',
    `Sono esclusi dal sorteggio, con il motivo indicato accanto al nome: ${nomi.join('; ')}. Una coppia partecipa solo se entrambi sono disponibili. I fratelli con frequenza «Salito al Padre» o «Ha lasciato» non sono mai estratte.`
  ]);
  L.push([
    'Casualità',
    'Più opzioni sono attive, meno il risultato è casuale. Il pulsante «Casualità» misura quanto, con una simulazione sui parametri correnti.'
  ]);
  L.push(['Spostare i nomi', NOTA_LAV]);
  L.push([
    'Controlli',
    'Dopo ogni sorteggio e dopo ogni modifica manuale si verifica che ogni fratello compaia una sola volta, in un gruppo o fra gli esclusi. Se il controllo fallisce, compare un avviso nella barra in basso.'
  ]);
  modale(
    `<h2>Come funziona il sorteggio</h2><div class="mut" style="font-size:.78rem;margin-bottom:.4rem">${m === 'sab' ? 'Gruppo unico' : 'Distribuzione'} · descrizione aggiornata alle opzioni attive</div><div class="infoex">${L.map(([t, x]) => `<h3>${t}</h3><p>${x}</p>`).join('')}</div><div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn pri" data-x="1" type="button">Chiudi</button></div>`
  );
}
