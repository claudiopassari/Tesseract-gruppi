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
    const sab = S.eventi.find(e => e.tipo === 'sabato'), mar = S.eventi.find(e => e.tipo === 'martedi'), LU = S.luoghi.filter(x => !x.casa), l = LU[1];
    const nuovo = (id, n, o) => S.eventi.push(Object.assign({ id, inizio: piu(n) + 'T21:00', fine: piu(n) + 'T23:00', luogo: '', descrizione: 'testo con telefono 3330000000', membri: [], app: true }, o));
    nuovo('pf-sab', 5, { tipo: 'sabato', titolo: 'Preparazione', unita: sab.unita, membri: sab.membri, luogo: LU[0].nome + ', ' + LU[0].ind });
    nuovo('pf-mar', 2, { tipo: 'martedi', titolo: 'Gruppi nelle case', gruppi: mar.gruppi, membri: mar.membri });
    nuovo('pf-alt', 20, { tipo: 'altro', titolo: 'Convivenza', luogo: l.nome });
    nuovo('pf-casa', 21, { tipo: 'altro', titolo: 'Cena', luogo: 'Via Privata 9, casa di un fratello' });
    nuovo('pf-comp', 9, { tipo: 'compleanno', titolo: 'Compleanno', ck: 'x' });
    nuovo('pf-pass', -3, { tipo: 'altro', titolo: 'Passato' });
    nuovo('pf-oltre', 200, { tipo: 'altro', titolo: 'Oltre' }); });

  // 1. Contenuto
  const d = await T(() => window.__tesseract.portaleDati());
  const tit = d.eventi.map(e => e.ti);
  ok(d.formato === 2 && d.dal && d.fino > d.dal, 'contenuto: formato 2, intervallo da oggi a 6 mesi');
  ok(d.eventi.every(e => /^#[0-9a-f]{6}$/i.test(e.c) && e.s), 'contenuto: colore e simbolo di ogni evento ' + JSON.stringify(d.eventi.map(e => [e.c, e.s])));
  ok(Array.isArray(d.vuoti) && d.vuoti.length > 0 && d.vuoti.every(v => ['sab', 'mar'].includes(v.t)) && !('comp' in d), 'contenuto: giorni senza preparazione (predefinito), compleanni no');
  const ds = await T(() => { const t = window.__tesseract; return t.S.eventi.filter(e => ['sabato', 'martedi'].includes(e.tipo)).map(e => e.inizio.slice(0, 10)); });
  ok(!d.vuoti.some(v => ds.includes(v.d)), 'contenuto: nessun giorno senza preparazione dove c\'è un incontro');
  const dc = await T(() => { const t = window.__tesseract, P = t.portImp(); P.mo = t.portMo({ v: false, c: true, f: true }); const x = t.portaleDati(); P.mo = t.portMo({}); return x; });
  // v0.84.2: festività, solo se scelte dalla comunità (spente per impostazione).
  const df = await T(() => { const t = window.__tesseract, P = t.portImp(); const a = 'fe' in t.portaleDati(); P.mo = t.portMo({ e: true }); const x = t.portaleDati(); P.mo = t.portMo({}); return { a, fe: x.fe, mo: t.portMo({}).e }; });
  ok(!df.a && df.mo === false && Array.isArray(df.fe) && df.fe.length > 3 && df.fe.every(f => /^\d{4}-\d{2}-\d{2}$/.test(f.d) && f.n && 'r' in f && 'v' in f && (f.r || f.v) && (f.r ? f.r.startsWith(f.n) : f.n === f.v)), 'contenuto: festività solo se scelte, giorno e nome ' + JSON.stringify(df.fe.slice(0, 3)));
  // v0.97: cristiane e civili separate; «s» quando il nome civile è già nel cristiano
  const fx = k => df.fe.find(f => f.d.slice(5) === k);
  { const na = fx('12-25'), ca = fx('01-01'), re = fx('06-02') || fx('05-01') || fx('04-25');
    ok((!na || (na.r === 'Natale del Signore' && na.v === 'Natale' && na.s === 1)) && (!ca || (ca.r === 'Maria Santissima Madre di Dio' && ca.v === 'Capodanno' && !ca.s)) && (!re || (re.r === '' && re.v && !re.s)) && (na || ca || re), 'v0.97: festività cristiane e civili distinte ' + JSON.stringify([na, ca, re])); }
  ok(!('vuoti' in dc) && dc.comp.length > 0 && dc.comp.some(c => c.f) && dc.comp.every(c => /^Compleanno /.test(c.n) && !/\d/.test(c.n) && c.d >= dc.dal && c.d <= dc.fino), 'contenuto: compleanni scelti, solo titolo breve e giorno, senza anno né età');
  ok(tit.join('|') === 'Gruppi nelle case|Preparazione|Convivenza|Cena', 'contenuto: solo incontri futuri entro 6 mesi, niente compleanni, in ordine ' + tit.join('|'));
  ok(d.eventi.map(e => e.t).join(',') === 'mar,sab,altro,altro', 'contenuto: tipi');
  const luoghi = await T(() => { const t = window.__tesseract; return t.S.luoghi.filter(l => !l.casa).map(l => { const C = t.geoCitta(t.geoParti(l.ind).resto); return { t: l.nome + ', ' + l.ind, n: l.nome, q: C.cit || C.cap || l.lat == null ? l.nome + ', ' + l.ind : (+l.lat).toFixed(6) + ',' + (+l.lng).toFixed(6), completo: !!(C.cit || C.cap) }; }); });
  ok(d.eventi[1].l === luoghi[0].n && d.eventi[2].l === luoghi[1].n && d.eventi[3].l === 'Via Privata 9, casa di un fratello' && !('l' in d.eventi[0]), 'v0.95: luogo della comunità con il solo nome (anche se l\'evento riporta nome e indirizzo), gli altri com\'è scritto, senza filtro');
  ok(d.eventi[1].q === luoghi[0].q && d.eventi[2].q === luoghi[1].q && d.eventi[3].q === d.eventi[3].l, 'v0.95.1: ricerca per Maps con nome e indirizzo del luogo della comunità, altrimenti il testo ' + JSON.stringify(d.eventi.map(e => e.q)));
  ok(luoghi.slice(0, 2).every(l => l.completo && l.q === l.t), 'v0.95.1: luoghi della comunità con città o CAP: a Google il testo, non le coordinate');
  const qs = await T(() => { const t = window.__tesseract, l = t.S.luoghi.find(x => !x.casa && x.nome), i0 = l.ind, a0 = l.lat, b0 = l.lng;
    l.ind = 'Via Senza Citta 3'; l.lat = 45.1; l.lng = 9.1; const e = t.S.eventi.find(x => x.id === 'pf-alt'), e0 = e.luogo; e.luogo = l.nome;
    const x = t.portaleDati().eventi.find(y => y.ti === 'Convivenza'); l.ind = i0; l.lat = a0; l.lng = b0; e.luogo = e0; return x.q; });
  ok(qs === '45.100000,9.100000', 'v0.95.1: indirizzo senza città né CAP: coordinate come ripiego ' + qs);
  // v0.96.1: testo del luogo riscritto dal calendario (senza virgola, maiuscole, apostrofo, «, Italia»): resta il solo nome.
  const rw = await T(() => { const t = window.__tesseract, l = t.S.luoghi[0], e = t.S.eventi.find(x => x.id === 'pf-alt'), e0 = e.luogo, n0 = l.nome, i0 = l.ind;
    l.nome = "Casa Dell'Accoglienza Prova"; l.ind = 'Via Esempio 12, 20139 Milano';
    const r = [];
    e.luogo = "CASA DELL'ACCOGLIENZA PROVA Via Esempio 12, 20139 Milano, Italia"; r.push(t.portaleDati().eventi.find(y => y.ti === 'Convivenza').l);
    e.luogo = 'Centro di prova, Via Esempio 12, 20139 Milano MI, Italia'; r.push(t.portaleDati().eventi.find(y => y.ti === 'Convivenza').l);
    e.luogo = 'Teatro Inventato, Piazza Finta 3, Milano, Italia'; r.push(t.portaleDati().eventi.find(y => y.ti === 'Convivenza').l);
    l.nome = n0; l.ind = i0; e.luogo = e0; return r; });
  ok(rw[0] === "Casa Dell'Accoglienza Prova" && rw[1] === "Casa Dell'Accoglienza Prova" && rw[2] === 'Teatro Inventato, Piazza Finta 3, Milano', 'v0.96.1: luogo riscritto dal calendario riconosciuto per nome o per via e civico; altrimenti senza «, Italia» ' + JSON.stringify(rw));
  const qc = await T(() => { const t = window.__tesseract; t.S.eventi.find(e => e.id === 'pf-mar').luogo = 'Nelle case'; const x = t.portaleDati().eventi.find(e => e.t === 'mar'); t.S.eventi.find(e => e.id === 'pf-mar').luogo = ''; return x; });
  ok(qc.l === 'Nelle case' && !('q' in qc), 'v0.92: «Nelle case» senza link alla mappa');
  const pri = await T(() => { const S = window.__tesseract.S; return S.persone.flatMap(p => [p.tel, p.email, p.indirizzo, p.nasc, p.figli]).filter(x => x && String(x).length > 4); });
  const testo = JSON.stringify(d);
  ok(d.persone.some(p => p.s) && d.persone.every(p => !p.s || (p.s !== p.n && p.n.startsWith(p.s.split(' ')[0]))), 'contenuto: nome completo per la ricerca, solo il nome (cognome puntato se serve) per i gruppi');
  ok(!pri.some(x => testo.includes(x)) && !/3330000000|telefono/.test(testo), 'contenuto: nessun telefono, email, indirizzo dei fratelli, data di nascita o figlio');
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
  ok(letto.formato === 2 && letto.agg && letto.eventi.length === 4 && !up.b.includes(nomi[0]), 'creazione: il file su Drive è cifrato e si legge con la chiave del link');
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

  // ---- 10. Pagina portale.html (v0.71.1, v0.83): file prodotto da Tesseract, letto con il link ----
  const K = 'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8';
  const dp = await T(() => { const t = window.__tesseract, x = t.portaleDati(), d = new Date(); d.setDate(d.getDate() + 100);
    x.eventi.push({ d: t.ymd(d), h: '18:00', t: 'altro', ti: 'Lontano', c: '#8e24aa' }); return x; });
  { // v0.93: nomi di coppia nel file (k per coniuge, K scritto a mano) su due coppie che non contengono il nome scelto più avanti
    const g0 = dp.eventi.find(e => e.t === 'mar'), io0 = g0.g[0].u[0][0], cps = [];
    dp.eventi.forEach(e => (e.g || []).forEach(g => g.u.forEach(u => { if (u.length === 2 && !u.includes(io0) && !cps.some(x => x[0] === u[0])) cps.push(u); })));
    const P = i => dp.persone.find(p => p.i === i);
    P(cps[0][0]).k = 'Zk1'; P(cps[0][1]).k = 'Zk2'; P(cps[1][0]).K = P(cps[1][1]).K = 'Casa Zeta'; }
  const d1 = JSON.parse(JSON.stringify(dp)); d1.formato = 1; delete d1.vuoti; d1.eventi.forEach(e => { delete e.c; delete e.s; });
  const envs = await T(async ([dd, k, v1]) => ({ a: await window.__tesseract.portCifra(Object.assign({ agg: new Date().toISOString() }, dd), k, ''), b: await window.__tesseract.portCifra(dd, k, '2468'), c: await window.__tesseract.portCifra(v1, k, '') }), [dp, K, d1]);
  const g0p = dp.eventi.find(e => e.t === 'mar'), io = dp.persone.find(p => p.i === g0p.g[0].u[0][0]).n;
  const inGr = e => e.g && e.g.some(g => g.u.some(u => u.includes(dp.persone.find(p => p.n === io).i)));
  const preq = [], perr = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/^https?:/, r => { const u = r.request().url(); preq.push(u);
    const m = /drive\/v3\/files\/([^?]+)\?alt=media/.exec(u), env = m && { PA: envs.a, PB: envs.b, PC: envs.c }[m[1]];
    if (env) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(env) });
    if (m) return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":{"code":404}}' });
    return r.abort(); });
  const path = require('path'), url = 'file://' + path.join(__dirname, '..', 'portale.html');
  const pag = async h => { const pg = await ctx.newPage(); pg.on('pageerror', e => perr.push(String(e))); await pg.goto(url + h); return pg; };
  const lim = (() => { const d = new Date(); d.setMonth(d.getMonth() + 2); return d.toISOString().slice(0, 10); })();
  const prem = (pg, s) => pg.$eval(s, b => b.getAttribute('aria-pressed'));
  // v0.94: pulsanti a scambio «Solo io / Tutti» e «Attività / Mese»; nome scelto nella casella (pulsante che apre l'elenco)
  const vis = pg => pg.$eval('#t-vis', b => b.dataset.v), vmodo = pg => pg.$eval('#t-modo', b => b.dataset.m);
  const nomeV = pg => pg.$eval('#nome', b => b.classList.contains('ph') ? '' : b.textContent);
  const visibili = pg => pg.$$eval('#lista .lc button[data-n]', l => l.filter(b => !b.hidden).map(b => b.dataset.n));
  let pg = await pag('#f=PA&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('.ev');
  ok(await vis(pg) === 'tutti' && await vmodo(pg) === 'att' && await nomeV(pg) === '', 'pagina: si apre sul calendario attività, su «Tutti», senza scelta del nome');
  ok(await pg.$$eval('.ev', l => l.length) === dp.eventi.filter(e => e.d <= lim).length, 'pagina, «Tutti»: tutti gli incontri dei prossimi 2 mesi');
  ok(await pg.$eval('.ev .dq', x => getComputedStyle(x).borderTopColor).then(c => c !== 'rgb(217, 212, 196)') && await pg.$$eval('.ev .ti', l => l.every(x => /^\S+ /.test(x.textContent))), 'pagina: colore dell\'evento e simbolo nel titolo');
  ok(await pg.$$eval('.mese', l => l.length) >= 1 && dp.vuoti.some(v => v.m == null) && await pg.$$eval('.vuoto:not(.lib)', l => l.length) === 0, 'pagina: separatore del mese; giorni da programmare nascosti all\'inizio (v0.95.1)');
  await pg.click('#nome');
  await pg.waitForSelector('#lista');
  await pg.fill('#cerca', io.split(' ')[0].slice(0, 3).toLowerCase());
  ok(await visibili(pg).then(l => l.includes(io) && l.length < dp.persone.length), 'pagina: ricerca del nome con le prime lettere nell\'elenco');
  await pg.click(`#lista button[data-n="${io}"]`);
  await pg.waitForFunction(n => document.querySelector('#nome').textContent === n, io);
  ok(await vis(pg) === 'miei' && !(await pg.$('#lista')), 'pagina: scelto il nome, l\'elenco si chiude e la vista passa a «Solo io»');
  ok(await pg.isVisible('#cx') && !(await pg.$('.io-c')) && !(await pg.$('#cambia')) && await pg.$eval('#t-vis', b => /Solo io/.test(b.textContent)), 'v0.92: il nome scelto resta nella casella con la X, nessuna riga «Ciao… Non sei tu?»');
  const attesi = dp.eventi.filter(e => e.d <= lim).length, nMiei = dp.eventi.filter(e => e.d <= lim && e.g && inGr(e)).length;
  ok(await pg.$$eval('.ev', l => l.length) === attesi, 'pagina, «Personali»: tutti gli incontri dei prossimi 2 mesi restano visibili (' + attesi + ')');
  ok(await pg.$$eval('.ev.mio', l => l.length) === nMiei && nMiei > 0 && await pg.$$eval('.ev:not(.mio)', l => l.every(c => !c.querySelector('.gr'))), 'pagina, «Personali»: si nascondono i gruppi senza il proprio nome, non gli eventi (' + nMiei + ' propri)');
  ok(await pg.$$eval('.ev.mio', l => l.every(c => { const s = getComputedStyle(c), bc = getComputedStyle(c.querySelector('.dq')).borderTopColor; return !!c.querySelector('.gr.mio') && s.borderTopColor === bc && s.borderTopWidth === '2px'; })), 'pagina: evidenziazione del proprio evento e gruppo nel colore dell\'evento');
  ok(await pg.$eval('.ev.mio .gr.mio .io', x => x.textContent).then(t => { const p = dp.persone.find(q => q.n === io); return [p.K, p.k, p.s || io].includes(t); }) && await pg.$$eval('.ev.mio', l => l.every(c => c.querySelectorAll('.gr').length === 1)), 'pagina: solo il proprio gruppo, con il proprio nome evidenziato');
  ok(await pg.$$eval('.ev .ti', l => l.map(x => x.textContent).join('|')).then(t => t.includes('Convivenza') && !t.includes('Lontano')), 'pagina: evento senza gruppo visibile, oltre i 2 mesi nascosto');
  ok(await pg.$$eval('.ev .gr .un', l => l.map(x => x.textContent)).then(t => t.some(x => x.startsWith('Zk1 e Zk2')) && t.some(x => x.startsWith('Casa Zeta'))), 'v0.93: coppie con il nome di coppia (parti di ciascun coniuge o nome scritto a mano)');
  const lu = await pg.$$eval('.ev', l => l.filter(c => c.querySelector('a.lu')).map(c => [c.querySelector('a.lu'), c.querySelector('.eh > a.nav')].map(a => a ? a.getAttribute('href') + '|' + a.target + '|' + a.rel : '')));
  ok(lu.length > 0 && lu.every(x => x[0].startsWith('https://www.google.com/maps/search/?api=1&query=') && x[1].startsWith('https://www.google.com/maps/dir/?api=1&destination=') && x.every(h => h.endsWith('|_blank|noopener'))), 'v0.94: luogo con link a Google Maps, indicazioni nel pulsante del navigatore ' + JSON.stringify(lu.slice(0, 2)));
  ok(await pg.$$eval('.ev a.nav', l => l.length > 0 && l.every(a => /^Indicazioni stradali per /.test(a.getAttribute('aria-label')) && a.querySelector('svg') && !a.textContent.trim())) && await pg.$$eval('.ev .rg', l => l.every(p => !p.textContent.includes('·'))), 'v0.94: pulsante del navigatore a icona; ora e luogo sulla stessa riga, senza puntino che resti appeso');
  await pg.click('#oltre');
  ok(await pg.$$eval('.ev .ti', l => l.some(x => x.textContent.includes('Lontano'))), 'pagina: «Mostra anche i mesi successivi»');
  await pg.click('#t-vis');
  const nTutti = dp.eventi.length, nGr = g0p.g.length;
  ok(await pg.$$eval('.ev', l => l.length) === nTutti && await pg.$$eval('.ev', l => l.map(c => c.querySelectorAll('.gr').length)).then(x => x.includes(nGr)), 'pagina, «Tutti»: tutti gli incontri e tutti i gruppi');
  ok(await pg.$$eval('.ref abbr', l => l.some(x => x.title === 'referente')) && await pg.textContent('.piede').then(t => /Aggiornato il/.test(t)), 'pagina: referente e data di aggiornamento');
  // Vista Mese
  await pg.click('#t-modo');
  await pg.waitForSelector('#mg');
  ok(await pg.$$eval('#mg .gg', l => l.length) === 42 && await pg.$$eval('#mg .x', l => l.length) > 0, 'pagina, «Mese»: griglia con gli eventi colorati');
  const gEv = dp.eventi[0].d;
  await pg.click(`#mg [data-g="${gEv}"]`);
  ok(await pg.$$eval('#giorno .ev', l => l.length) >= 1, 'pagina, «Mese»: il giorno scelto mostra i suoi eventi');
  await pg.close();
  pg = await pag('#f=PA&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('#mg');
  ok(await nomeV(pg) === io && await vis(pg) === 'tutti' && await vmodo(pg) === 'mese', 'pagina: nome, vista e «Mese» ricordati sul dispositivo');
  await pg.click('#t-vis');
  ok(await vis(pg) === 'miei', 'v0.94: «Tutti» passa a «Solo io» con un tocco');
  await pg.click('#cx');
  ok(await nomeV(pg) === '' && await pg.isHidden('#cx') && await vis(pg) === 'tutti' && await pg.evaluate(() => !JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /port/i.test(k)) || '{}') || '{}').nome), 'v0.92: la X toglie il nome e la selezione, torna a «Tutti»');
  await pg.click('#t-vis');
  ok(!!(await pg.$('#lista')) && await vis(pg) === 'tutti', 'v0.94: senza nome, «Tutti» apre l\'elenco dei nomi');
  await pg.keyboard.press('Escape');
  ok(!(await pg.$('#lista')), 'v0.94: Esc chiude l\'elenco');
  await pg.close();
  ok(preq.every(u => /googleapis\.com\/drive\/v3\/files\/P[A-Z]\?alt=media&key=CHIAVE-API$/.test(u)) && !preq.some(u => u.includes(K)), 'pagina: una sola richiesta a Drive, la chiave di cifratura non esce dal telefono');
  // Formato 1 (file scritto dalle versioni precedenti)
  pg = await pag('#f=PC&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('.ev');
  ok(await pg.$$eval('.ev', l => l.length) > 0 && !(await pg.$('#fis')), 'pagina: legge il formato 1, senza filtri');
  await pg.close();
  // Codice di accesso
  pg = await pag('#f=PB&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('#pin');
  await pg.fill('#pin', '1111'); await pg.click('#f-pin button');
  await pg.waitForSelector('text=Codice errato');
  await pg.fill('#pin', '2468'); await pg.click('#f-pin button');
  await pg.waitForSelector('#nome');
  ok(await pg.$$eval('.ev', l => l.length) > 0, 'pagina: codice di accesso chiesto, errato rifiutato, giusto accettato, poi subito il calendario');
  await pg.close();
  pg = await pag('#f=PB&k=' + K + '&a=CHIAVE-API');
  await pg.waitForSelector('#nome');
  ok(!(await pg.$('#pin')), 'pagina: codice ricordato per lo stesso file');
  await pg.close();
  // Errori
  const msg = async h => { const p2 = await pag(h); await p2.waitForSelector('.msg.err'); const t = await p2.textContent('.msg.err'); await p2.close(); return t; };
  ok(/Elenco non trovato/.test(await msg('#f=PZ&k=' + K + '&a=X')), 'pagina: file inesistente, messaggio chiaro');
  ok(/non leggibile/.test(await msg('#f=PA&k=BAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8&a=X')), 'pagina: chiave sbagliata, messaggio chiaro');
  ok(/Link incompleto/.test(await msg('#f=PA')) && /calendario/.test(await msg('#f=PA')), 'pagina: link incompleto, rimando al calendario');
  // Modalità di prova: separatori di settimana, compleanni e opzioni del fratello
  pg = await pag('#prova');
  await pg.waitForSelector('.ev');
  ok(await pg.$$eval('.sett', l => l.length) >= 1 && await pg.$$eval('.cmp', l => l.length) === 1 && await pg.$$eval('.vuoto', l => l.length === 1 && l[0].classList.contains('lib')), 'v0.95.1: pagina #prova: separatori di settimana; all\'inizio solo i compleanni dei fratelli e i giorni liberi, non quelli da programmare, giorni senza preparazione');
  await pg.click('[data-o=v]');
  ok(await pg.$$eval('.vuoto.lib', l => l.length === 1 && /^Parola: no celebrazione$/.test(l[0].querySelector('.rt').textContent) && !/vacanze/.test(l[0].textContent) && l[0].querySelector('.lbl').textContent === 'LIBERO') && await pg.$$eval('.vuoto:not(.lib)', l => l.length === 1 && /Parola: da programmare/.test(l[0].textContent)), 'v0.94: giorno dichiarato libero evidenziato («Parola: no celebrazione», LIBERO, senza motivo), giorno non programmato attenuato');
  ok(await pg.$eval('.barra', b => getComputedStyle(b).position === 'sticky' && !!b.querySelector('.cw #nome') && !!b.querySelector('.cw #t-vis') && !!b.querySelector('.cw #t-modo') && !b.querySelector('.cw #fis') && getComputedStyle(b.querySelector('#fis')).justifyContent === 'center' && !b.querySelector('#b-elenco, #s-vis, #s-modo, #b-opz')), 'v0.94: barra fissa; nome e due pulsanti a scambio sulla prima riga, filtri centrati sotto');
  ok(await pg.$$eval('.cmp, .fes, .vuoto', l => l.every(x => x.classList.contains('rw') && /^\S+ \d+$/.test(x.querySelector('.rd span').textContent + ' ' + x.querySelector('.rd b').textContent))), 'v0.94: compleanni, festività e giorni senza incontro su una riga, con giorno della settimana e numero');
  const ic = await pg.$$eval('#fis .fi', l => l.map(b => b.dataset.o + b.textContent + b.getAttribute('aria-pressed')).join(','));
  ok(ic === 'v⏸️true,c🎂true,f🎈false,e⛪true,k🇮🇹false', 'v0.95.1: filtri esposti con le icone; compleanni dei figli spenti all\'inizio ' + ic);
  ok(await pg.$eval('.sett', x => getComputedStyle(x).color) === await pg.$eval('.mese', x => getComputedStyle(x).color), 'v0.94: settimane scritte nel colore dei mesi');
  await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  ok(await pg.$eval('.barra', b => Math.abs(b.getBoundingClientRect().top) < 1), 'pagina: la barra resta in alto scorrendo');
  await pg.click('[data-o=f]');
  ok(await pg.$eval('#fis', o => Math.abs(o.closest('.barra').getBoundingClientRect().top) < 1) && await prem(pg, '[data-o=f]') === 'true', 'pagina: filtri raggiungibili anche scorrendo, dentro la barra');
  ok(await pg.$$eval('.cmp', l => l.length) === 2, 'pagina: compleanni dei figli mostrati dal fratello');
  await pg.click('[data-o=f]');
  ok(await pg.$$eval('.cmp', l => l.length) === 1, 'pagina: compleanni dei figli di nuovo nascosti');
  await pg.click('[data-o=v]');
  ok(await pg.$$eval('.vuoto', l => l.length === 1 && l[0].classList.contains('lib')), 'v0.94: il filtro nasconde i giorni da programmare, non quelli liberi');
  ok(await pg.$$eval('.fes', l => l.length === 3 && !l.some(x => x.classList.contains('civ') || x.querySelector('.lc'))) && await pg.$$eval('.fes', l => l.some(x => /Natale del Signore/.test(x.textContent))), 'v0.97: all\'inizio solo le festività cristiane (anche dal file precedente)');
  await pg.click('[data-o=k]');
  const fc = await pg.$$eval('.fes', l => l.map(x => (x.classList.contains('civ') ? 'C:' : 'R:') + x.querySelector('.rt').textContent + (x.querySelector('.lc') ? '|' + x.querySelector('.lc').textContent : '')).join(','));
  ok(fc === 'R:Natale del Signore|civile,R:Epifania del Signore,R:Tutti i Santi|Ognissanti,C:Festa della Repubblica (festività civile)', 'v0.97: civili accese: segno accanto alla cristiana, riga propria se sola ' + fc);
  ok(await pg.$eval('.fes.civ .rt', x => getComputedStyle(x).color) !== await pg.$eval('.fes:not(.civ) .rt', x => getComputedStyle(x).color), 'v0.97: civili in un colore diverso');
  await pg.click('[data-o=e]');
  ok(await pg.$$eval('.fes', l => l.length === 3 && l.every(x => x.classList.contains('civ') && !x.querySelector('.lc'))), 'v0.97: solo civili');
  await pg.click('[data-o=k]');
  ok(await pg.$$eval('.fes', l => l.length) === 0, 'pagina: festività nascoste dal fratello');
  await pg.click('[data-o=e]');
  const swipe = (dx, sel) => pg.evaluate(([dx, sel]) => { const c = sel ? document.querySelector(sel) : document.getElementById('corpo'), t = (x, y) => new Touch({ identifier: 1, target: c, clientX: x, clientY: y });
    c.dispatchEvent(new TouchEvent('touchstart', { touches: [t(200, 300)], changedTouches: [t(200, 300)], bubbles: true }));
    c.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(200 + dx, 310)], bubbles: true })); }, [dx, sel]);
  const m0 = await vmodo(pg);
  await swipe(-150); const m1 = await vmodo(pg);
  await swipe(150); const m2 = await vmodo(pg);
  ok(m0 === 'att' && m1 === 'mese' && m2 === 'att', 'v0.92: scorrimento orizzontale da Attività a Mese e ritorno');
  await swipe(-150); const mt = () => pg.$eval('.mnav b', x => x.textContent);
  const ms0 = await mt(); await swipe(-150, '#mg .gg'); const ms1 = await mt(); await swipe(150, '#mg .gg'); const ms2 = await mt();
  ok(await (await vmodo(pg) === 'mese') && ms1 !== ms0 && ms2 === ms0, 'v0.92: sul calendario lo scorrimento cambia mese ' + [ms0, ms1, ms2].join(' / '));
  await swipe(150, '.mnav'); ok(await (await vmodo(pg) === 'att'), 'v0.92: fuori dal calendario torna ad Attività');
  await pg.click('#nome');
  await pg.waitForSelector('#lista');
  const ln = await pg.$$eval('#lista .lc button', l => l.map(x => x.textContent));
  ok(ln.length === 9 && ln.join('|') === ln.slice().sort((a, b) => a.localeCompare(b, 'it')).join('|') && await pg.$$eval('#lista .li', l => l.length) > 1, 'pagina: elenco con tutti i fratelli in ordine alfabetico, per iniziale');
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id !== 'cerca') && await pg.$eval('#l-chiudi', b => b.getBoundingClientRect().top < 100), 'v0.94: l\'elenco si apre senza tastiera, con la freccia per tornare in alto');
  const az = await pg.$$eval('#az button', l => l.filter(b => !b.disabled).map(b => b.dataset.a).join(''));
  ok(await pg.$$eval('#az button', l => l.length) === 26 && az === 'ABCDEFGLU', 'v0.94: indice A-Z, attive solo le lettere con nomi ' + az);
  await pg.setViewportSize({ width: 390, height: 420 });
  await pg.click('#az [data-a=D]');
  ok(await pg.$eval('#lc', c => { const u = c.querySelector('button[data-n="Dario Prova"]').getBoundingClientRect(), r = c.getBoundingClientRect(); return c.scrollTop > 0 && u.top >= r.top && u.top < r.top + 90; }), 'v0.94: il tocco sulla lettera porta l\'elenco a quella lettera');
  await pg.setViewportSize({ width: 390, height: 844 });
  await pg.fill('#cerca', 'ca');
  ok(await visibili(pg).then(l => l.join('|') === 'Carla Prova|Gina Campione') && await pg.$$eval('#lista .li', l => l.filter(x => !x.hidden).map(x => x.dataset.l).join('')) === 'CG' && await pg.$$eval('#az button', l => l.filter(b => !b.disabled).map(b => b.dataset.a).join('')) === 'CG', 'v0.94: scrivendo, l\'elenco e l\'indice si filtrano');
  await pg.fill('#cerca', 'zzz');
  ok(await pg.isVisible('#lista .nn'), 'v0.94: «Nessun nome trovato»');
  await pg.click('#l-chiudi');
  ok(!(await pg.$('#lista')) && await vis(pg) === 'tutti' && await nomeV(pg) === '', 'pagina: la freccia torna alla schermata di prima');
  await pg.click('#nome');
  await pg.click('#lista .lc button[data-n="Gina Campione"]');
  ok(!(await pg.$('#lista')) && await nomeV(pg) === 'Gina Campione' && await vis(pg) === 'miei', 'pagina: nome scelto dall\'elenco, vista «Solo io»');
  await pg.click('#nome');
  ok(await pg.$eval('#lista .lc button.io', b => b.dataset.n) === 'Gina Campione', 'v0.94: nell\'elenco il nome scelto è evidenziato');
  await pg.fill('#cerca', 'ugo'); await pg.press('#cerca', 'Enter');
  ok(!(await pg.$('#lista')) && await nomeV(pg) === 'Ugo Modello', 'v0.94: con un solo nome trovato, Invio lo sceglie');
  ok(await pg.$$eval('.ev', l => l.length) > 0 && await vis(pg) === 'miei', 'pagina #prova: dati inventati, senza rete');
  await pg.close(); await ctx.close();
  ok(!perr.length, 'pagina: nessun errore ' + perr.join(' | '));
});
