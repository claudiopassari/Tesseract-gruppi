// Portale dei fratelli, lato Tesseract (v0.71): contenuto senza dati personali, cifratura, file su Drive simulato
// (creazione, permessi, aggiornamento dopo le modifiche, file sparito, errori, nuovo link, eliminazione), «Da fare», Impostazioni.
// Solo dati dimostrativi; Drive è simulato intercettando le richieste. Uso: node tests/portale.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const req = [];
  let modo = 'ok', nFile = 0;
  const rete = r => {
    const u = r.request().url(), m = r.request().method();
    if (!/googleapis\.com/.test(u)) return false;
    req.push({ u, m, b: r.request().postData() || '' });
    const js = (o, st) => { r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o) }); return true; };
    if (/\/upload\/drive\/v3\/files\/PFILE[^?]*\?uploadType=media/.test(u)) {
      if (modo === '404') { modo = 'ok'; return js({ error: { message: 'File not found' } }, 404); }
      if (modo === '500') return js({ error: { message: 'Backend Error' } }, 500);
      return js({ modifiedTime: new Date().toISOString() });
    }
    if (/\/upload\/drive\/v3\/files\?uploadType=multipart/.test(u)) { if (!/TesserACT_Portale/.test(req[req.length - 1].b)) return js({ id: 'DATI', name: 'altro', modifiedTime: new Date().toISOString() }); nFile++; return js({ id: 'PFILE' + nFile, name: 'TesserACT_Portale.json' }); }
    if (/\/permissions/.test(u)) return js({ id: 'anyoneWithLink' });
    if (m === 'DELETE') { r.fulfill({ status: 204, body: '' }); return true; }
    if (m === 'GET' && /drive\/v3\/files\?q=/.test(u)) return js({ files: [] });
    if (m === 'POST' && /drive\/v3\/files\?fields=id/.test(u)) return js({ id: 'CART' + req.length });
    return js({});
  };
  const { page, errori } = await apriApp(browser, rete);
  await page.setViewportSize({ width: 1536, height: 864 });
  const T = (fn, arg) => page.evaluate(fn, arg);
  const conferma = async () => { await page.waitForSelector('#cf-y'); await page.click('#cf-y'); };

  // Eventi futuri di prova: Eucaristia, Parola con referente, evento manuale in un luogo della comunità, uno in un luogo scritto a mano,
  // un compleanno, uno passato e uno oltre i 6 mesi.
  await T(() => { const t = window.__tesseract, S = t.S; t.caricaDemo(true);
    const piu = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return t.ymd(d); };
    const sab = S.eventi.find(e => e.tipo === 'sabato'), mar = S.eventi.find(e => e.tipo === 'martedi'), l = S.luoghi[1];
    const nuovo = (id, n, o) => S.eventi.push(Object.assign({ id, inizio: piu(n) + 'T21:00', fine: piu(n) + 'T23:00', luogo: '', descrizione: 'testo con telefono 3330000000', membri: [], app: true }, o));
    nuovo('pf-sab', 5, { tipo: 'sabato', titolo: 'Preparazione', unita: sab.unita, membri: sab.membri, luogo: S.luoghi[0].nome + ', ' + S.luoghi[0].ind });
    nuovo('pf-mar', 2, { tipo: 'martedi', titolo: 'Gruppi nelle case', gruppi: mar.gruppi, membri: mar.membri });
    nuovo('pf-alt', 20, { tipo: 'altro', titolo: 'Convivenza', luogo: l.nome });
    nuovo('pf-casa', 21, { tipo: 'altro', titolo: 'Cena', luogo: 'Via Privata 9, casa di un fratello' });
    nuovo('pf-comp', 9, { tipo: 'compleanno', titolo: 'Compleanno', ck: 'x' });
    nuovo('pf-pass', -3, { tipo: 'altro', titolo: 'Passato' });
    nuovo('pf-oltre', 200, { tipo: 'altro', titolo: 'Oltre' }); });

  // 1. Contenuto
  const d = await T(() => window.__tesseract.portaleDati());
  const tit = d.eventi.map(e => e.ti);
  ok(d.formato === 1 && d.dal && d.fino > d.dal, 'contenuto: formato 1, intervallo da oggi a 6 mesi');
  ok(tit.join('|') === 'Gruppi nelle case|Preparazione|Convivenza|Cena', 'contenuto: solo incontri futuri entro 6 mesi, niente compleanni, in ordine ' + tit.join('|'));
  ok(d.eventi.map(e => e.t).join(',') === 'mar,sab,altro,altro', 'contenuto: tipi');
  const luoghi = await T(() => window.__tesseract.S.luoghi.map(l => l.nome));
  ok(d.eventi[1].l === luoghi[0] && d.eventi[2].l === luoghi[1] && !('l' in d.eventi[3]), 'contenuto: luogo solo se è tra i luoghi della comunità, senza indirizzo');
  const pri = await T(() => { const S = window.__tesseract.S; return S.persone.flatMap(p => [p.tel, p.email, p.indirizzo, p.nasc, p.figli]).concat(S.luoghi.map(l => l.ind)).filter(x => x && String(x).length > 4); });
  const testo = JSON.stringify(d);
  ok(!pri.some(x => testo.includes(x)) && !/3330000000|telefono|Via Privata/.test(testo), 'contenuto: nessun telefono, email, indirizzo, data di nascita o figlio');
  const nomi = d.persone.map(p => p.n);
  const att = await T(() => { const t = window.__tesseract; return t.S.persone.filter(t.attiva).length; });
  ok(d.persone.length >= att && d.persone.every((p, i) => p.i === i + 1), 'contenuto: fratelli attivi con identificativi rimappati 1…n (' + d.persone.length + ')');
  const ref = await T(() => { const t = window.__tesseract, S = t.S, e = S.eventi.find(x => x.id === 'pf-mar'), g = e.gruppi[0], r = g.unita.find(u => t.uk(u) === g.resp);
    return r ? r.map(i => t.nomeC(S.byId.get(i))).sort().join(',') : ''; });
  const g0 = d.eventi[0].g[0], nm = i => d.persone.find(p => p.i === i).n;
  ok(ref && g0.r != null && g0.u[g0.r].map(nm).sort().join(',') === ref, 'contenuto: referente della Parola indicato per indice dell\'unità');
  ok(d.eventi[1].g.length === 1 && d.eventi[1].g[0].r === undefined && d.eventi[0].g.length > 1, 'contenuto: Eucaristia con un gruppo, Parola con più gruppi');
  ok(await T(x => window.__tesseract.portImpronta(window.__tesseract.portaleDati()) === window.__tesseract.portImpronta(x), d), 'impronta stabile');

  // 2. Cifratura
  const cif = await T(async dd => { const t = window.__tesseract, k = 'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8';
    const e1 = await t.portCifra(dd, k, ''), e2 = await t.portCifra(dd, k, '4821');
    const r = { e1, pin2: e2.pin, it: e2.it, chiaro: JSON.stringify(e1).includes(dd.persone[0].n) };
    r.ok1 = JSON.stringify(await t.portDecifra(e1, k, '')) === JSON.stringify(dd);
    r.ok2 = JSON.stringify(await t.portDecifra(e2, k, '4821')) === JSON.stringify(dd);
    try { await t.portDecifra(e2, k, '0000'); r.pinErr = false; } catch (e) { r.pinErr = true; }
    try { await t.portDecifra(e1, 'BAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8', ''); r.kErr = false; } catch (e) { r.kErr = true; }
    return r; }, d);
  ok(cif.e1.tesseract === 'portale' && cif.e1.v === 1 && cif.e1.pin === false && cif.e1.iv && cif.e1.ct && !cif.chiaro, 'cifratura: involucro senza testo in chiaro');
  ok(cif.ok1 && cif.ok2 && cif.pin2 === true && cif.it > 0, 'cifratura: lettura con la chiave, anche con il codice di accesso');
  ok(cif.pinErr && cif.kErr, 'cifratura: codice o chiave sbagliati non leggono');

  // 3. Impostazioni senza Google
  await T(() => window.__tesseract.mostra('impostazioni'));
  ok(await T(() => { const b = document.getElementById('i-portale'); return !!b.querySelector('h2') && document.getElementById('po-crea').disabled; }), 'Impostazioni: card «Portale dei fratelli», «Crea il portale» disattivato senza Google');
  ok(await T(() => document.getElementById('i-file').textContent.includes('Portale dei fratelli') && document.getElementById('i-file').textContent.includes('Tesseract/Portale')), 'File e salvataggi: cartella del portale, predefinita Tesseract/Portale');
  ok(await T(() => window.__tesseract.portDaFare() === null), '«Da fare»: nessuna voce senza portale');

  // 4. Drive simulato: creazione
  await T(() => { const t = window.__tesseract; Object.assign(t.G, { stato: 'google', fitt: false, tok: 't', exp: Date.now() + 3600e3 }); t.S.impost.google.apiKey = 'CHIAVE-PROVA'; t.rendiPortaleImp(); });
  ok(await T(() => !document.getElementById('po-crea').disabled), 'Impostazioni: «Crea il portale» attivo con Google');
  await page.click('#po-crea');
  await page.waitForFunction(() => window.__tesseract.portImp().fid);
  const P = await T(() => { const t = window.__tesseract; return Object.assign({}, t.portImp(), { link: t.portaleLink() }); });
  const up = req.find(x => /uploadType=multipart/.test(x.u)), perm = req.find(x => /permissions/.test(x.u));
  ok(P.fid === 'PFILE1' && /^[A-Za-z0-9_-]{43}$/.test(P.k), 'creazione: file e chiave di 32 byte');
  ok(up && up.b.includes('"name":"TesserACT_Portale.json"') && /"parents":\["CART/.test(up.b), 'creazione: TesserACT_Portale.json nella cartella del portale');
  ok(req.filter(x => x.m === 'POST' && /files\?fields=id$/.test(x.u)).map(x => JSON.parse(x.b).name).join('/') === 'Tesseract/Portale', 'creazione: cartelle Tesseract/Portale');
  ok(perm && JSON.parse(perm.b).type === 'anyone' && JSON.parse(perm.b).role === 'reader', 'creazione: permesso «chiunque abbia il link», sola lettura');
  ok(P.link.startsWith('https://claudiopassari.github.io/Tesseract-gruppi/portale.html#f=PFILE1&k=' + P.k + '&a=CHIAVE-PROVA'), 'link: pagina, file, chiave e chiave API dopo il # ' + P.link.slice(0, 70));
  const env = JSON.parse(up.b.split('\r\n\r\n')[2].split('\r\n--')[0]);
  const letto = await T(([e, k]) => window.__tesseract.portDecifra(e, k, ''), [env, P.k]);
  ok(letto.formato === 1 && letto.agg && letto.eventi.length === 4 && !up.b.includes(nomi[0]), 'creazione: il file su Drive è cifrato e si legge con la chiave del link');
  ok(await T(() => !!document.getElementById('po-copia') && document.getElementById('po-link').value.includes('#f=PFILE1')), 'Impostazioni: «Copia il link» e link visibile');

  // 5. Aggiornamento: niente se nulla cambia; dopo l'eliminazione di un evento sì.
  await page.waitForTimeout(600);   // lascia finire le scritture in sottofondo (file privato della configurazione, v0.72.4)
  const scr = () => req.filter(r => r.m !== 'GET' && /PFILE/.test(r.u)).length, n0 = scr();
  ok(await T(() => window.__tesseract.portaleAggiorna(false)) === 'uguale' && scr() === n0, 'aggiornamento: nessuna scrittura se il contenuto non cambia');
  await T(() => { const t = window.__tesseract; t.portSt().pronto = true; return t.eliminaEvento('pf-casa'); });
  await page.waitForTimeout(3500);
  const patch = req.slice(n0).filter(x => x.m === 'PATCH' && /PFILE1\?uploadType=media/.test(x.u));
  ok(patch.length === 1, 'aggiornamento automatico dopo l\'eliminazione di un evento (' + patch.length + ')');
  const l2 = patch.length ? await T(([e, k]) => window.__tesseract.portDecifra(e, k, ''), [JSON.parse(patch[0].b), P.k]) : { eventi: [] };
  ok(l2.eventi.length === 3 && !l2.eventi.some(e => e.ti === 'Cena'), 'aggiornamento: l\'evento eliminato non c\'è più');
  // v0.78.1: una modifica a un fratello (nome) riscrive il portale, senza pubblicare nulla.
  const nb = req.length;
  const cog = await T(() => { const t = window.__tesseract, p = t.S.persone.filter(t.attiva)[0]; t.G.pausa = true; p.nome = 'Rinominato'; t.modificato('Prova: nome cambiato'); return p.cognome; });
  await page.waitForTimeout(3500);
  const pn = req.slice(nb).filter(x => x.m === 'PATCH' && /PFILE1\?uploadType=media/.test(x.u));
  const l3 = pn.length ? await T(([e, k]) => window.__tesseract.portDecifra(e, k, ''), [JSON.parse(pn[pn.length - 1].b), P.k]) : { persone: [] };
  await T(() => { window.__tesseract.G.pausa = false; }); // il salvataggio automatico simulato riscriverebbe l'elenco con il file di prova
  ok(pn.length === 1 && l3.persone.some(x => x.n === 'Rinominato ' + cog), 'aggiornamento automatico dopo la modifica di un fratello (' + pn.length + ')');

  // 6. Codice di accesso
  await page.fill('#po-pin', '12');
  await page.dispatchEvent('#po-pin', 'change');
  ok(await T(() => window.__tesseract.portImp().pin === ''), 'codice: meno di 4 cifre rifiutato');
  const n1 = req.length;
  await page.fill('#po-pin', '4821');
  await page.dispatchEvent('#po-pin', 'change');
  await page.waitForFunction(n => window.__tesseract.portImp().pin === '4821' && window.__tesseract.portSt().inCorso === false, n1);
  await page.waitForTimeout(300);
  const pp = req.slice(n1).find(x => x.m === 'PATCH');
  const ep = pp && JSON.parse(pp.b);
  ok(ep && ep.pin === true && (await T(([e, k]) => window.__tesseract.portDecifra(e, k, '4821').then(x => x.eventi.length), [ep, P.k])) === 3, 'codice: il file si riscrive e si legge solo con il codice');
  await page.fill('#po-pin', '');
  await page.dispatchEvent('#po-pin', 'change');
  await page.waitForFunction(() => window.__tesseract.portImp().pin === '' && !window.__tesseract.portSt().inCorso);

  // 7. Errore di scrittura e file sparito
  modo = '500';
  await T(() => window.__tesseract.S.eventi.push({ id: 'pf-n1', tipo: 'altro', titolo: 'Nuovo', inizio: window.__tesseract.ymd(new Date(Date.now() + 864e5 * 30)) + 'T10:00', fine: window.__tesseract.ymd(new Date(Date.now() + 864e5 * 30)) + 'T11:00', luogo: '', descrizione: '', membri: [], app: true }));
  ok(await T(() => window.__tesseract.portaleAggiorna(false)) === 'errore', 'errore di Drive: aggiornamento non riuscito');
  const df1 = await T(() => { const x = window.__tesseract.portDaFare(); return x && { id: x.id, b: x.b }; });
  ok(df1 && df1.id === 'portale' && df1.b === 'Aggiorna ora', '«Da fare»: portale non aggiornato, con «Aggiorna ora»');
  modo = '404';
  ok(await T(() => window.__tesseract.portaleAggiorna(true)) === 'scritto', 'file sparito: ricreato');
  const P2 = await T(() => ({ fid: window.__tesseract.portImp().fid, df: (window.__tesseract.portDaFare() || {}).id, st: window.__tesseract.portSt().err }));
  ok(P2.fid === 'PFILE2' && P2.df === 'portale-link' && !P2.st, 'file sparito: nuovo file, «Da fare» chiede di inviare il nuovo link');
  await T(() => window.__tesseract.portSt().nuovo = false);
  ok(await T(() => window.__tesseract.portDaFare()) === null, '«Da fare»: nessuna voce con il portale aggiornato');

  // 8. Nuovo link ed eliminazione
  const k0 = await T(() => window.__tesseract.portImp().k), n2 = req.length;
  await T(() => window.__tesseract.rendiPortaleImp());
  await page.click('#po-nuovo');
  await conferma();
  await page.waitForFunction(() => window.__tesseract.portImp().fid === 'PFILE3' && !window.__tesseract.portSt().inCorso);
  await page.waitForTimeout(300);
  ok(await T(k => window.__tesseract.portImp().k !== k, k0) && req.slice(n2).some(x => x.m === 'DELETE' && /files\/PFILE2$/.test(x.u)), 'nuovo link: nuova chiave, nuovo file, il vecchio è eliminato');
  await page.click('#po-elim');
  await conferma();
  await page.waitForFunction(() => !window.__tesseract.portImp().fid);
  ok(req.some(x => x.m === 'DELETE' && /files\/PFILE3$/.test(x.u)) && await T(() => !!document.getElementById('po-crea')), 'eliminazione: file eliminato, si può creare di nuovo');

  // 9. Impostazioni sul dispositivo, non nel file dati
  ok(await T(() => { const j = JSON.stringify(window.__tesseract.datiFile()), l = JSON.parse(localStorage.getItem('tesseract.impost') || '{}');
    return !j.includes('"portale"') && !!l.portale && 'pin' in l.portale; }), 'impostazioni del portale sul dispositivo, non nel file dati');
  ok(!errori.length, 'nessun errore nella pagina ' + errori.join(' | '));

  // ---- 10. Pagina portale.html (v0.71.1): file prodotto da Tesseract, letto con il link ----
  const K = 'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8';
  const dp = await T(() => { const t = window.__tesseract, x = t.portaleDati(), d = new Date(); d.setDate(d.getDate() + 100);
    x.eventi.push({ d: t.ymd(d), h: '18:00', t: 'altro', ti: 'Lontano' }); return x; });
  const envs = await T(async ([dd, k]) => ({ a: await window.__tesseract.portCifra(Object.assign({ agg: new Date().toISOString() }, dd), k, ''), b: await window.__tesseract.portCifra(dd, k, '2468') }), [dp, K]);
  const g0p = dp.eventi.find(e => e.t === 'mar'), io = dp.persone.find(p => p.i === g0p.g[0].u[0][0]).n;
  const inGr = e => e.g && e.g.some(g => g.u.some(u => u.includes(dp.persone.find(p => p.n === io).i)));
  const preq = [], perr = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/^https?:/, r => { const u = r.request().url(); preq.push(u);
    const m = /drive\/v3\/files\/([^?]+)\?alt=media/.exec(u);
    if (m && m[1] === 'PA') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(envs.a) });
    if (m && m[1] === 'PB') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(envs.b) });
    if (m) return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":{"code":404}}' });
    return r.abort(); });
  const path = require('path'), url = 'file://' + path.join(__dirname, '..', 'portale.html');
  const pag = async h => { const pg = await ctx.newPage(); pg.on('pageerror', e => perr.push(String(e))); await pg.goto(url + h); return pg; };
  let pg = await pag('#f=PA&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('#cerca');
  await pg.fill('#cerca', io.split(' ')[0].slice(0, 3).toLowerCase());
  ok(await pg.$$eval('#nomi button', b => b.map(x => x.dataset.n)).then(l => l.includes(io)), 'pagina: ricerca del nome con le prime lettere');
  await pg.click(`#nomi button[data-n="${io}"]`);
  await pg.waitForSelector('.ev');
  const lim = (() => { const d = new Date(); d.setMonth(d.getMonth() + 2); return d.toISOString().slice(0, 10); })();
  const attesi = dp.eventi.filter(e => e.d <= lim && (!e.g || inGr(e))).length;
  ok(await pg.$$eval('.ev', l => l.length) === attesi, 'pagina, «Solo i miei»: i propri incontri dei prossimi 2 mesi e quelli senza gruppo (' + attesi + ')');
  ok(await pg.$eval('.ev.mio .gr.mio .io', x => x.textContent) === io && await pg.$$eval('.ev.mio', l => l.every(c => c.querySelectorAll('.gr').length === 1)), 'pagina: solo il proprio gruppo, con il proprio nome evidenziato');
  ok(await pg.$$eval('.ev .ti', l => l.map(x => x.textContent).join('|')).then(t => t.includes('Convivenza') && !t.includes('Lontano')), 'pagina: evento senza gruppo visibile, oltre i 2 mesi nascosto');
  await pg.click('#oltre');
  ok(await pg.$$eval('.ev .ti', l => l.some(x => x.textContent === 'Lontano')), 'pagina: «Mostra anche i mesi successivi»');
  await pg.click('[data-v=tutti]');
  const nTutti = dp.eventi.length, nGr = g0p.g.length;
  ok(await pg.$$eval('.ev', l => l.length) === nTutti && await pg.$$eval('.ev', l => l.map(c => c.querySelectorAll('.gr').length)).then(x => x.includes(nGr)), 'pagina, «Tutti i gruppi»: tutti gli incontri e tutti i gruppi');
  ok(await pg.$$eval('.ref', l => l.some(x => x.textContent.includes('referente'))) && await pg.textContent('.piede').then(t => /Aggiornato il/.test(t)), 'pagina: referente e data di aggiornamento');
  await pg.close();
  pg = await pag('#f=PA&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('.ev');
  ok(await pg.textContent('.testa b') === io && await pg.$eval('[data-v=tutti]', b => b.getAttribute('aria-pressed')) === 'true', 'pagina: nome e vista ricordati sul dispositivo');
  await pg.click('#cambia'); await pg.waitForSelector('#cerca');
  ok(true, 'pagina: «Cambia nome»');
  await pg.close();
  ok(preq.every(u => /googleapis\.com\/drive\/v3\/files\/P[A-Z]\?alt=media&key=CHIAVE-API$/.test(u)) && !preq.some(u => u.includes(K)), 'pagina: una sola richiesta a Drive, la chiave di cifratura non esce dal telefono');
  // Codice di accesso
  pg = await pag('#f=PB&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('#pin');
  await pg.fill('#pin', '1111'); await pg.click('#f-pin button');
  await pg.waitForSelector('text=Codice errato');
  await pg.fill('#pin', '2468'); await pg.click('#f-pin button');
  await pg.waitForSelector('#cerca');
  ok(true, 'pagina: codice di accesso chiesto, errato rifiutato, giusto accettato');
  await pg.close();
  pg = await pag('#f=PB&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('#cerca');
  ok(!(await pg.$('#pin')), 'pagina: codice ricordato per lo stesso file');
  await pg.close();
  // Errori
  const msg = async h => { const p2 = await pag(h); await p2.waitForSelector('.msg.err'); const t = await p2.textContent('.msg.err'); await p2.close(); return t; };
  ok(/Elenco non trovato/.test(await msg('#f=PZ&k=' + K + '&a=X')), 'pagina: file inesistente, messaggio chiaro');
  ok(/non leggibile/.test(await msg('#f=PA&k=BAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8&a=X')), 'pagina: chiave sbagliata, messaggio chiaro');
  ok(/Link incompleto/.test(await msg('#f=PA')) && /calendario/.test(await msg('#f=PA')), 'pagina: link incompleto, rimando al calendario');
  // Modalità di prova
  pg = await pag('#prova');
  await pg.waitForSelector('#cerca'); await pg.fill('#cerca', 'ugo'); await pg.click('#nomi button');
  ok(await pg.$$eval('.ev', l => l.length) > 0, 'pagina #prova: dati inventati, senza rete');
  await pg.close(); await ctx.close();
  ok(!perr.length, 'pagina: nessun errore ' + perr.join(' | '));
});
