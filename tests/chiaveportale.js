// Chiave API del portale condivisa tramite Drive (v0.72.3): letta dal file privato se il dispositivo non ne ha una, creata se manca,
// aggiornata quando si incolla una nuova chiave, nessuna lettura di chiavi non valide, errori ignorati; mai nel codice né condivisa.
// Drive è simulato; la chiave è inventata. Uso: node tests/chiaveportale.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
const K1 = 'AIza' + 'x'.repeat(35), K2 = 'AIza' + 'y'.repeat(35);

esegui(c, async browser => {
  let file = null, rotto = false; const req = [], invisibili = new Set();   // v0.91.1: file che l'account attuale non raggiunge   // file: contenuto (testo JSON) del file della chiave su Drive, o null
  const rete = r => {
    const u = r.request().url(), m = r.request().method(), b = r.request().postData() || '';
    if (!/googleapis\.com/.test(u)) return false;
    req.push({ u, m, b });
    const js = (o, st) => { r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o) }); return true; };
    if (rotto) return js({ error: { message: 'Backend Error' } }, 500);
    { const mm = /files\/([^/?]+)\?fields=id$/.exec(u); if (m === 'GET' && mm) return invisibili.has(decodeURIComponent(mm[1])) ? js({ error: { code: 404, message: 'File not found' } }, 404) : js({ id: mm[1] }); }
    if (m === 'GET' && /drive\/v3\/files\?q=/.test(decodeURIComponent(u))) return js({ files: /ChiavePortale/.test(decodeURIComponent(u)) ? (file != null ? [{ id: 'KFILE', name: 'TesserACT_ChiavePortale.json' }] : []) : [] });
    if (m === 'GET' && /files\/KFILE\?alt=media/.test(u)) { r.fulfill({ status: 200, contentType: 'application/json', body: file }); return true; }
    if (m === 'POST' && /uploadType=multipart/.test(u)) { if (/ChiavePortale/.test(b)) { file = b.split('\r\n\r\n').slice(-1)[0].split('\r\n--')[0]; return js({ id: 'KFILE', name: 'x', modifiedTime: new Date().toISOString() }); } return js({ id: 'PNUOVO', name: 'TesserACT_Portale.json', modifiedTime: new Date().toISOString() }); }
    if (/\/permissions/.test(u)) return js({ id: 'any' });
    if (m === 'DELETE') { r.fulfill({ status: 204, body: '' }); return true; }
    if (m === 'PATCH' && /files\/PFILE[^?]*\?uploadType=media/.test(u)) return js({ modifiedTime: new Date().toISOString() });
    if (m === 'PATCH' && /files\/KFILE\?uploadType=media/.test(u)) { file = b; return js({ modifiedTime: new Date().toISOString() }); }
    if (m === 'POST' && /drive\/v3\/files\?fields=id/.test(u)) return js({ id: 'CART' + req.length });
    return js({});
  };
  const { page, errori } = await apriApp(browser, rete);
  const T = (fn, arg) => page.evaluate(fn, arg);
  const imposta = (loc) => T(l => { const t = window.__tesseract; Object.assign(t.G, { stato: 'google', fitt: false, tok: 't', exp: Date.now() + 3600e3 }); t.S.impost.google.apiKey = l; return true; }, loc);
  const carica = () => T(() => window.__tesseract.portChiaveCarica());
  const chiave = () => T(() => window.__tesseract.S.impost.google.apiKey);

  // 1. Il file c'è, il dispositivo non ha la chiave: la legge e la usa nel link
  file = JSON.stringify({ tesseract: 'chiave-portale', apiKey: K1 }); await imposta('');
  ok(await carica() === 'letta' && await chiave() === K1, 'chiave letta dal file e salvata sul dispositivo');
  await T(() => { const P = window.__tesseract.portImp(); P.fid = 'F1'; P.k = 'KK'; });
  ok(await T(() => window.__tesseract.portaleLink().includes('&a=')) && decodeURIComponent(await T(() => window.__tesseract.portaleLink())).includes('a=' + K1), 'il link del portale contiene la chiave letta');

  // 2. Il dispositivo ha già una chiave: resta la sua
  await imposta(K2);
  ok(await carica() === 'locale' && await chiave() === K2, 'chiave locale diversa: non viene sovrascritta');

  // 3. Il file non c'è, il dispositivo ha la chiave: la crea (privato, senza permessi pubblici)
  file = null; req.length = 0; await imposta(K1);
  ok(await carica() === 'creato' && file && JSON.parse(file).apiKey === K1, 'file creato con la chiave del dispositivo');
  ok(!req.some(r => /\/permissions/.test(r.u)), 'il file della chiave non viene condiviso');

  // 4. File con contenuto non valido: ignorato
  file = JSON.stringify({ apiKey: 'non-una-chiave' }); await imposta('');
  ok(await carica() === 'non valida' && await chiave() === '', 'contenuto non valido: nessuna chiave letta');
  file = 'testo non json'; ok(await carica() === 'errore' && await chiave() === '', 'file illeggibile: errore ignorato, nessuna eccezione');

  // 5. Nessun file e nessuna chiave locale: nulla da fare
  file = null; await imposta(''); await T(() => { const P = window.__tesseract.portImp(); P.fid = ''; P.k = ''; }); req.length = 0;
  ok(await carica() === 'nessuna' && !req.some(r => r.m !== 'GET'), 'né file né chiave: nessuna scrittura su Drive');

  // 6. Senza accesso Google non fa nulla; con Drive in errore non solleva eccezioni
  await T(() => { window.__tesseract.G.stato = 'locale'; }); req.length = 0;
  ok(await carica() === 'no' && req.length === 0, 'senza accesso Google: nessuna richiesta');
  await imposta(''); rotto = true; ok(await carica() === 'errore', 'Drive in errore: ignorato'); rotto = false;

  // 7. Si incolla la chiave nelle Impostazioni: salvata sul dispositivo e su Drive; formato non valido rifiutato
  file = null; await imposta('');
  await T(() => { window.__tesseract.mostra('impostazioni'); window.__tesseract.portImpInit(); window.__tesseract.rendiPortaleImp(); });
  const inp = '#po-api'; await page.waitForSelector(inp, { state: 'attached' });
  await page.fill(inp, 'abc'); await page.press(inp, 'Tab');
  ok(await chiave() === '' && file === null, 'chiave dal formato non valido: rifiutata, niente su Drive');
  await page.fill(inp, K2); await page.press(inp, 'Tab'); await page.waitForTimeout(300);
  ok(await chiave() === K2 && file && JSON.parse(file).apiKey === K2, 'chiave incollata: salvata sul dispositivo e su Drive');
  await page.fill(inp, K1); await page.press(inp, 'Tab'); await page.waitForTimeout(300);
  ok(await chiave() === K1 && JSON.parse(file).apiKey === K1 && req.some(r => r.m === 'PATCH'), 'nuova chiave: il file su Drive viene aggiornato');


  // 9. v0.72.4: configurazione del portale condivisa fra dispositivi
  const KC = 'k'.repeat(43), KD = 'd'.repeat(43), cfg = o => JSON.stringify({ tesseract: 'chiave-portale', apiKey: K1, portale: o });
  const reset = async (loc) => { await imposta(loc); await T(() => { const P = window.__tesseract.portImp(); P.fid = ''; P.k = ''; P.pin = ''; P.url = ''; P.imp = ''; return true; }); };
  const P = () => T(() => { const p = window.__tesseract.portImp(); return { fid: p.fid, k: p.k, pin: p.pin, url: p.url, link: window.__tesseract.portaleLink() }; });
  file = cfg({ fid: 'PFILE', k: KC, pin: '1234', url: 'https://esempio.test/p.html' }); await reset('');
  ok(await carica() === 'portale', 'secondo dispositivo: configurazione del portale letta dal file');
  const p9 = await P();
  ok(p9.fid === 'PFILE' && p9.k === KC && p9.pin === '1234' && p9.url === 'https://esempio.test/p.html' && decodeURIComponent(p9.link).includes('f=PFILE&k=' + KC) && decodeURIComponent(p9.link).includes('a=' + K1), 'stesso link: file, chiave di cifratura, codice, indirizzo e chiave API');
  await reset(K2); await T(() => { const p = window.__tesseract.portImp(); p.fid = 'ALTRO'; p.k = 'z'.repeat(43); });
  ok(await carica() === 'portale' && (await P()).fid === 'PFILE' && await chiave() === K2, 'la configurazione su Drive prevale su quella del dispositivo; la chiave API locale resta');
  await reset(K1); await T(k => { const p = window.__tesseract.portImp(); p.fid = 'PFILE'; p.k = k; }, KD);
  file = JSON.stringify({ tesseract: 'chiave-portale', apiKey: K1 });   // file della v0.72.3, senza portale
  ok(await carica() === 'locale' && JSON.parse(file).portale && JSON.parse(file).portale.k === KD, 'file senza portale: ci scrive quello del dispositivo');
  file = JSON.stringify({ tesseract: 'chiave-portale', apiKey: K1, portale: { fid: '', k: 'x' } }); await reset('');
  ok(await carica() !== 'portale' && (await P()).fid === '', 'configurazione non valida nel file: ignorata');

  // «Crea il portale» non crea un secondo portale se sul Drive c'è già
  file = cfg({ fid: 'PFILE', k: KC, pin: '', url: '' }); await reset(K1); req.length = 0;
  ok(await T(() => window.__tesseract.portaleCrea()) === true && (await P()).fid === 'PFILE' && !req.some(r => r.m === 'POST' && /uploadType=multipart/.test(r.u)), '«Crea il portale»: adotta quello esistente, nessun nuovo file');
  // Senza portale su Drive lo crea e lo scrive nel file
  file = JSON.stringify({ tesseract: 'chiave-portale', apiKey: K1 }); await reset(K1); req.length = 0;
  ok(await T(() => window.__tesseract.portaleCrea()) === true, '«Crea il portale»: creato');
  await page.waitForTimeout(300);
  const f9 = JSON.parse(file).portale, p10 = await P();
  ok(f9 && f9.fid === p10.fid && f9.k === p10.k && f9.fid === 'PNUOVO', 'il nuovo portale è scritto nel file privato');
  // Codice di accesso e indirizzo seguono
  await T(() => { window.__tesseract.mostra('impostazioni'); window.__tesseract.portImpInit(); window.__tesseract.rendiPortaleImp(); });
  await page.fill('#po-pin', '4321'); await page.press('#po-pin', 'Tab'); await page.waitForTimeout(400);
  ok(JSON.parse(file).portale.pin === '4321', 'codice di accesso aggiornato anche nel file');
  // Eliminazione: il file non porta più il portale
  await T(() => { window.__tesseract.portaleElimina(); });
  await page.waitForSelector('#cf-y'); await page.click('#cf-y'); await page.waitForTimeout(400);
  ok((await P()).fid === '' && JSON.parse(file).portale === null, 'eliminazione: portale tolto anche dal file');

  // 10. v0.91.1: due account sullo stesso browser: la configurazione del portale non passa dall'uno all'altro
  const acc = em => T(e => { const t = window.__tesseract; Object.assign(t.G, { stato: 'google', fitt: false, tok: 't', exp: Date.now() + 3600e3, email: e }); return true; }, em);
  await reset(K1); await acc('a@esempio.test');
  file = cfg({ fid: 'PFILEA', k: KC, pin: '', url: '' });
  ok(await carica() === 'portale' && (await P()).fid === 'PFILEA', 'account A: portale letto dal suo Drive');
  // account B: Drive vuoto, il file di A non è raggiungibile
  file = null; invisibili.add('PFILEA'); req.length = 0; await acc('b@esempio.test');
  const rb = await carica();
  ok((await P()).fid === '' && (!file || !JSON.parse(file).portale), 'account B: nessun portale, la configurazione di A non è copiata nel suo Drive ' + rb + ' ' + file);
  ok(!req.some(r => r.m === 'POST' && /uploadType=multipart/.test(r.u) && !/ChiavePortale/.test(r.b)) && await T(() => window.__tesseract.portaleAggiorna(true)) === 'no', 'account B: nessun file del portale creato o aggiornato');
  ok(await chiave() === K1 && (!file || JSON.parse(file).apiKey === K1), 'account B: la chiave API del dispositivo resta (è dell\'app)');
  // di nuovo A: la sua configurazione torna dal dispositivo
  invisibili.clear(); file = cfg({ fid: 'PFILEA', k: KC, pin: '', url: '' }); await acc('a@esempio.test');
  await carica();
  ok((await P()).fid === 'PFILEA' && await T(() => window.__tesseract.portImp().acc) === 'a@esempio.test', 'di nuovo A: il suo portale');
  // B con nel Drive una configurazione copiata da A (versioni precedenti): ignorata e tolta
  invisibili.add('PFILEA'); file = cfg({ fid: 'PFILEA', k: KC, pin: '', url: '' }); await acc('b@esempio.test');
  await carica();
  ok((await P()).fid === '' && JSON.parse(file).portale === null, 'B con la configurazione di A nel Drive: ignorata e tolta dal file');
  invisibili.clear(); await acc('');

  // 8. La chiave non è nel codice
  const src = await T(() => document.documentElement.outerHTML);
  ok(!/AIza[0-9A-Za-z_-]{30,}/.test(src.replace(new RegExp(K1 + '|' + K2, 'g'), '')), 'nessuna chiave API nella pagina');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
