// Compleanni nel calendario della comunità (v0.67.7): eventi annuali per l'anno in corso e il successivo, verifica in sola
// lettura, anteprima, scrittura con identificativo fisso (ripristino di un evento cancellato), modifiche, uscite, figli,
// età, «Togli tutti», apertura automatica a gennaio, «Da fare», recupero dal CSV di Google Contatti.
// Google Calendar simulato; solo dati dimostrativi. Uso: node tests/compleanni.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

function simulaCal(cal, rich) {
  return r => {
    const u = r.request().url();
    if (!/googleapis\.com\/calendar\/v3\/calendars\/primary\/events/.test(u)) return false;
    const m = r.request().method(), body = r.request().postData() ? JSON.parse(r.request().postData()) : null;
    const id = decodeURIComponent((u.split('/events/')[1] || '').split('?')[0]);
    rich.push({ m, id, body });
    const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) });
    if (m === 'POST') { if (cal.has(body.id)) { json(409, { error: { message: 'The requested identifier already exists.' } }); return true; }
      const ev = Object.assign({ status: 'confirmed' }, body); cal.set(ev.id, ev); json(200, ev); return true; }
    if (m === 'PATCH') { const ev = cal.get(id); if (!ev) { json(404, {}); return true; }
      const pr = Object.assign({}, ev.extendedProperties && ev.extendedProperties.private, body.extendedProperties && body.extendedProperties.private);
      Object.assign(ev, body, { extendedProperties: { private: pr } }); json(200, ev); return true; }
    if (m === 'DELETE') { const ev = cal.get(id); if (!ev || ev.status === 'cancelled') { json(410, {}); return true; } ev.status = 'cancelled'; r.fulfill({ status: 204, body: '' }); return true; }
    if (m === 'GET') { const q = new URL(u).searchParams, a = q.get('timeMin'), b = q.get('timeMax'), solo = q.get('privateExtendedProperty');
      const items = [...cal.values()].filter(e => e.status !== 'cancelled').filter(e => { const s = (e.start.date || e.start.dateTime.slice(0, 10)); return (!a || s >= a.slice(0, 10)) && (!b || s < b.slice(0, 10)); })
        .filter(e => !solo || ((e.extendedProperties || {}).private || {}).tess === '1');
      json(200, { items }); return true; }
    return false;
  };
}

esegui(c, async browser => {
  const cal = new Map(), rich = [];
  const { page, errori } = await apriApp(browser, simulaCal(cal, rich));
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { window.__tesseract.caricaDemo(true); });
  const Y = new Date().getFullYear(), oggi = new Date().toISOString().slice(0, 10);

  // ---- Formato e predefiniti ----
  ok(await T(() => JSON.stringify(window.__tesseract.datiFile().impost.comp) === '{"pub":false,"eta":true,"figli":false}'), 'file dati: opzioni dei compleanni predefinite (spente, età sì, figli no)');
  ok(await T(() => JSON.stringify(window.__tesseract.normComp({ pub: 'sì', eta: false, figli: true, x: 1 })) === '{"pub":false,"eta":false,"figli":true}'), 'normComp: solo valori booleani noti');
  ok(await T(() => ['f12', 'c1a2v9', 'cZ!'].map(k => window.__tesseract.compIdEv(2027, k)).every(id => /^[0-9a-v]{5,1024}$/.test(id))), 'identificativo degli eventi con i soli caratteri ammessi da Google');
  await T(() => window.__tesseract.mostra('impostazioni'));
  ok(await T(() => !!document.querySelector('#i-cpub') && !document.querySelector('#i-cpub').checked && document.querySelector('#i-cver').disabled), 'Impostazioni: pubblicazione spenta, verifica non disponibile senza Google');

  // ---- Accesso Google simulato e attivazione ----
  await T(() => { const { G } = window.__tesseract; Object.assign(G, { stato: 'google', tok: 't', exp: Date.now() + 3600e3, email: 'prova@example.org' }); window.__tesseract.compAggImpCom && 0; });
  const attesi = await T(() => window.__tesseract.compDesiderati(new Date().getFullYear()).size);
  const nfr = await T(() => window.__tesseract.compPersone().filter(x => x.t === 'f').length);
  ok(attesi === 2 * nfr && nfr > 5, `desiderati: due anni per ogni fratello attivo con la data (${nfr} fratelli, ${attesi} eventi)`);
  await page.click('#i-cpub'); await page.waitForSelector('#host .modal');
  ok(await T(() => /Compleanni.*I miei calendari/s.test(document.querySelector('#host .modal').textContent)), 'attivazione: promemoria per spegnere i compleanni di Contatti');
  await page.click('#cf-y');
  await page.waitForSelector('#cmp-ok');
  ok(rich.every(x => x.m === 'GET'), 'verifica in sola lettura: nessuna scrittura prima della conferma');
  const ant = await T(() => document.querySelector('#host .modal').textContent);
  ok(new RegExp(`Da creare\\s*${attesi}`).test(ant) && /Da modificare\s*0/.test(ant) && /Da togliere\s*0/.test(ant) && new RegExp(`${Y}: ${nfr} · ${Y + 1}: ${nfr}`).test(ant), 'anteprima: da creare per anno');
  ok(await T(() => window.__tesseract.datiFile().impost.comp.pub === true), 'opzione salvata nel file dati');
  await page.click('#cmp-ok'); await page.waitForFunction(() => !document.querySelector('#cmp-ok'), null, { timeout: 30000 });
  const posts = rich.filter(x => x.m === 'POST');
  ok(posts.length === attesi && cal.size === attesi, 'creati tutti gli eventi: ' + posts.length);
  const e0 = posts[0].body;
  ok(e0.start.date && e0.end.date > e0.start.date && !e0.start.dateTime && e0.reminders.useDefault === false && e0.reminders.overrides.length === 0 && e0.transparency === 'transparent', 'evento per l\'intera giornata, senza promemoria, non occupato');
  ok(/^\u{1F382} Compleanno \S+( \S+)* \S+\.?$/u.test(e0.summary) && e0.colorId === '7' && /^[^\n]+ \(\d+ anni\)\n\nEvento gestito da Tesseract: le modifiche fatte qui vengono sovrascritte al prossimo aggiornamento\.$/.test(e0.description), 'titolo, colore e descrizione in testo semplice: ' + e0.summary + ' / ' + e0.description.split('\n')[0]);
  ok(!/<[a-z]/i.test(e0.description), 'descrizione senza HTML');
  ok(posts.every(x => /^tesscomp\d{4}[0-9a-v]+$/.test(x.body.id) && x.body.extendedProperties.private.tess === '1'), 'identificativi fissi e proprietà nascoste');
  ok(await T(() => /allineati/.test(document.querySelector('#i-cstato').textContent)), 'stato: anni allineati dopo l\'aggiornamento');
  ok(await T(() => window.__tesseract.compDaFare() === null), '«Da fare»: nessuna voce con il calendario allineato');

  // Evento di compleanno letto: tipo, chiave, sola lettura nell'app.
  const letto = await T(() => { const e = window.__tesseract.S.eventi.find(x => x.tipo === 'compleanno'); return e && { ck: e.ck, t: e.titolo, sim: e.sim }; });
  ok(letto && /^f\d+$/.test(letto.ck) && /^Compleanno /.test(letto.t) && letto.sim === '\u{1F382}', 'lettura: tipo compleanno, chiave e simbolo tolto dal titolo');
  await T(() => { const t = window.__tesseract, e = t.S.eventi.find(x => x.tipo === 'compleanno'); t.mostra('calendario'); t.apriEvento(e.id); });
  ok(await T(() => /Evento gestito da Tesseract/.test(document.querySelector('#host').textContent) && !document.querySelector('#ev-tit')), 'evento di compleanno aperto in sola lettura');
  await T(() => window.__tesseract.chiudiHost());

  // ---- Seconda verifica: nessuna modifica ----
  rich.length = 0;
  let v = await T(async () => { const c = await window.__tesseract.compVerifica(); return { crea: c.crea.length, mod: c.mod.length, togli: c.togli.length, inv: c.inv }; });
  ok(v.crea === 0 && v.mod === 0 && v.togli === 0 && v.inv === attesi && rich.every(x => x.m === 'GET'), 'seconda verifica: tutto invariato, sola lettura');

  // ---- Nome corretto, fratello uscito ----
  const fr = await T(() => { const t = window.__tesseract, l = t.compPersone().filter(x => x.t === 'f'); return { a: l[0].pid, b: l[1].pid, kb: [0, 1].map(i => t.compVoce(l[1], new Date().getFullYear() + i).k) }; });
  await T(([a, b]) => { const t = window.__tesseract, pa = t.S.byId.get(a), pb = t.S.byId.get(b); pa.nome = pa.nome + 'a'; pb.livello = -1; t.modificato('prova'); }, [fr.a, fr.b]);
  v = await T(async () => { const c = await window.__tesseract.compVerifica(); return { crea: c.crea.length, mod: c.mod.map(x => x.motivo), togli: c.togli.map(x => ({ m: x.motivo, k: x.e.inizio.slice(0, 10) })) }; });
  const futuri = fr.kb.filter(k => k >= oggi).length;
  ok(v.mod.length === 2 && v.mod.every(m => m === 'nome o età'), 'nome corretto: due eventi da modificare (nome o età)');
  ok(v.togli.length === futuri && v.togli.every(x => x.m === 'ha lasciato' && x.k >= oggi), `fratello uscito: tolti solo i compleanni futuri (${futuri})`);
  ok(await T(() => { const x = window.__tesseract.compDaFare(); return !!x && /da aggiornare/.test(x.t); }), '«Da fare»: voce con gli eventi da aggiornare');
  rich.length = 0;
  await T(async () => { const t = window.__tesseract; await t.compApplica(await t.compVerifica()); });
  ok(rich.filter(x => x.m === 'PATCH').length === 2 && rich.filter(x => x.m === 'DELETE').length === futuri && rich.filter(x => x.m === 'POST').length === 0, 'applicati: modifiche e rimozioni');

  // ---- Figli ed età ----
  await T(() => window.__tesseract.compImposta('figli', true));
  v = await T(async () => { const c = await window.__tesseract.compVerifica(); return { crea: c.crea.map(x => ({ t: x.d.body.extendedProperties.private.tipo, d: x.d.body.description, s: x.d.body.summary, c: x.d.body.colorId })) }; });
  ok(v.crea.length > 0 && v.crea.every(x => x.t === 'compfiglio' && x.c === '1' && /^\u{1F388} Compleanno /u.test(x.s)), 'figli inclusi: compleanni dei figli da creare con il loro colore e simbolo');
  ok(v.crea.some(x => / di \S+ e \S+ \(\d+ anni\)/.test(x.d)), 'descrizione del figlio con i genitori: ' + (v.crea[0] && v.crea[0].d.split('\n')[0]));
  await T(() => window.__tesseract.compImposta('figli', false));
  await T(() => window.__tesseract.compImposta('eta', false));
  v = await T(async () => { const c = await window.__tesseract.compVerifica(); return { mod: c.mod.length, desc: c.mod[0] && c.mod[0].d.body.description }; });
  ok(v.mod > 0 && !/anni\)/.test(v.desc.split('\n')[0]), 'età spenta: descrizioni da modificare senza età');
  await T(() => window.__tesseract.compImposta('eta', true));

  // ---- Evento cancellato con lo stesso identificativo: si ripristina ----
  const idc = posts[0].body.id; cal.get(idc).status = 'cancelled';
  await T(id => { const t = window.__tesseract; t.S.eventi = t.S.eventi.filter(e => e.id !== id); }, idc);
  rich.length = 0;
  await T(async () => { const t = window.__tesseract; await t.compApplica(await t.compVerifica()); });
  ok(rich.some(x => x.m === 'POST' && x.body.id === idc) && rich.some(x => x.m === 'PATCH' && x.id === idc && x.body.status === 'confirmed') && cal.get(idc).status === 'confirmed', 'identificativo già usato: evento ripristinato invece di un doppione');
  v = await T(async () => window.__tesseract.compVerifica().then(c => c.crea.length + c.mod.length + c.togli.length));
  ok(v === 0, 'dopo il ripristino: calendario allineato');

  // ---- Gennaio: anteprima aperta da sola, una volta al giorno ----
  await T(() => { localStorage.removeItem('tesseract.compAutoGiorno'); const p = window.__tesseract.S.persone.find(x => x.livello >= 1); p.cognome = p.cognome + 'x'; window.__tesseract.modificato('prova'); });
  await T(() => { window.__tesseract.G.exp = Date.now() + 5 * 365 * 864e5; });
  await page.clock.setFixedTime(new Date(Y + 1, 0, 5, 10, 0, 0));
  await T(() => window.__tesseract.compVerificaAccesso());
  ok(await T(() => !!document.querySelector('#cmp-ok') && /Compleanni nel calendario della comunità · \d{4} e \d{4}/.test(document.querySelector('#host h2').textContent)), 'gennaio: anteprima aperta da sola');
  ok(await T(() => /Da creare\s*\d+/.test(document.querySelector('#host .modal').textContent)), 'gennaio: anno nuovo da creare');
  await T(() => window.__tesseract.chiudiHost());
  await T(() => window.__tesseract.compVerificaAccesso());
  ok(await T(() => !document.querySelector('#cmp-ok')), 'gennaio: non si riapre lo stesso giorno');
  await page.clock.setFixedTime(new Date(Y + 1, 4, 5, 10, 0, 0));
  await T(() => { localStorage.removeItem('tesseract.compAutoGiorno'); return window.__tesseract.compVerificaAccesso(); });
  ok(await T(() => !document.querySelector('#cmp-ok')), 'altri mesi: nessuna apertura automatica');
  await page.clock.resume();
  await page.clock.setFixedTime(new Date());

  // ---- Togli tutti ----
  await T(() => window.__tesseract.mostra('impostazioni'));
  // Un compleanno di un anno precedente pubblicato per errore: va tolto anch'esso (dal 2026, v0.67.8).
  cal.set('tesscomp2026f999', { id: 'tesscomp2026f999', status: 'confirmed', summary: 'Compleanno Vecchio V.', start: { date: '2026-01-02' }, end: { date: '2026-01-03' }, extendedProperties: { private: { tess: '1', tipo: 'compleanno', ck: 'f999', anno: '2026' } } });
  rich.length = 0;
  await page.click('#i-ctogli'); await page.waitForSelector('#cf-y');
  ok(await T(() => /dal 2026 in poi/.test(document.querySelector('#host .modal').textContent) && /rimettere la spunta su «Compleanni» tra «I miei calendari»/.test(document.querySelector('#host .modal').textContent)), 'Togli tutti: dal 2026 e promemoria per riattivare i compleanni di Contatti');
  await page.click('#cf-y');
  await page.waitForFunction(() => window.__tesseract.datiFile().impost.comp.pub === false, null, { timeout: 30000 });
  // La pubblicazione si spegne prima delle cancellazioni: si attende il messaggio finale (macchine lente, CI).
  await page.waitForFunction(() => [...document.querySelectorAll('#toasts > *')].some(e => /Tolti/.test(e.textContent)), null, { timeout: 30000 }).catch(() => null);
  ok([...cal.values()].filter(e => e.status !== 'cancelled' && /^tesscomp/.test(e.id)).length === 0, 'tolti tutti i compleanni dal calendario');
  ok(await T(() => !document.querySelector('#i-cpub').checked && /spenta/.test(document.querySelector('#i-cstato').textContent)), 'pubblicazione spenta');
  ok(cal.get('tesscomp2026f999').status === 'cancelled', 'Togli tutti: tolto anche il compleanno di un anno precedente');
  ok(await T(() => [...document.querySelectorAll('#toasts .tst')].some(t => /I miei calendari/.test(t.textContent))), 'Togli tutti: messaggio finale con il promemoria');
  // Finestra Compleanni: con la pubblicazione attiva c'è anche «Togli tutti i compleanni…».
  await T(() => { const t = window.__tesseract; t.S.impost.comp.pub = true; t.mostra('fratelli'); document.querySelector('#f-comp').click(); });
  ok(await T(() => !!document.querySelector('#cg-togli') && !!document.querySelector('#cg-ver')), 'finestra Compleanni: «Verifica e aggiorna…» e «Togli tutti i compleanni…»');
  await T(() => { const t = window.__tesseract; t.chiudiHost(); t.S.impost.comp.pub = false; t.mostra('impostazioni'); });

  // ---- Recupero dal CSV di Google Contatti ----
  const dati = await T(() => { const S = window.__tesseract.S, l = S.persone.filter(p => p.livello >= 1 && p.nasc); const a = l[0], b = l[1], cc = l[2]; a.nasc = ''; return { a: [a.nome, a.cognome, a.id], b: [b.nome, b.cognome, b.id, b.nasc], c: [cc.nome, cc.cognome, cc.id, cc.nasc] }; });
  const iso = s => { const [g, m, y] = s.split('/'); return `${y}-${m}-${g}`; };
  const csv = 'First Name,Middle Name,Last Name,Phonetic First Name,Birthday,Notes\n' +
    `${dati.a[0]},,${dati.a[1]},,1981-07-04,\n` +
    `${dati.b[0]},,${dati.b[1]},,${iso(dati.b[3])},\n` +
    `${dati.c[0]},,${dati.c[1]},,1970-01-02,\n` +
    'Sconosciuto,,Esterno,,--05-06,\nSenza,,Compleanno,,,\n';
  const righe = await T(t => window.__tesseract.compCsvRighe(t).map(r => r.nome + '|' + JSON.stringify(r.d)), csv);
  ok(righe.length === 4 && righe[3] === 'Sconosciuto|{"g":6,"m":5,"a":null}', 'CSV: righe con compleanno, data senza anno riconosciuta');
  const ab = await T(t => window.__tesseract.compCsvAbbina(window.__tesseract.compCsvRighe(t)).map(x => x.stato), csv);
  ok(JSON.stringify(ab) === '["manca","uguale","diversa","nessuno"]', 'CSV: data mancante, uguale, diversa, non abbinato ' + JSON.stringify(ab));
  await T(() => window.__tesseract.compCsvApri());
  await page.setInputFiles('#cc-f', { name: 'contacts.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.waitForSelector('#cc-ris .cc-r');
  ok(await T(() => document.querySelectorAll('#cc-ris .cc-r').length === 2 && document.querySelectorAll('#cc-ris input:checked').length === 1), 'CSV: proposte due date, solo la mancante già scelta');
  await page.click('#cc-ok');
  const dopo = await T(([a, c]) => { const S = window.__tesseract.S; return [S.byId.get(a).nasc, S.byId.get(c).nasc]; }, [dati.a[2], dati.c[2]]);
  ok(dopo[0] === '04/07/1981' && dopo[1] === dati.c[3], 'CSV: riempita la data mancante, la data diversa non sostituita senza scelta');

  // ---- Finestra Compleanni: stato e recupero ----
  await T(() => { window.__tesseract.mostra('fratelli'); document.querySelector('#f-comp').click(); });
  ok(await T(() => /non pubblicati/.test(document.querySelector('.cg-gc').textContent)), 'finestra Compleanni: stato del calendario della comunità');

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
