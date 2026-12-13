// Chiave API del portale condivisa tramite Drive (v0.72.3): letta dal file privato se il dispositivo non ne ha una, creata se manca,
// aggiornata quando si incolla una nuova chiave, nessuna lettura di chiavi non valide, errori ignorati; mai nel codice né condivisa.
// Drive è simulato; la chiave è inventata. Uso: node tests/chiaveportale.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;
const K1 = 'AIza' + 'x'.repeat(35), K2 = 'AIza' + 'y'.repeat(35);

esegui(c, async browser => {
  let file = null, rotto = false; const req = [];   // file: contenuto (testo JSON) del file della chiave su Drive, o null
  const rete = r => {
    const u = r.request().url(), m = r.request().method(), b = r.request().postData() || '';
    if (!/googleapis\.com/.test(u)) return false;
    req.push({ u, m, b });
    const js = (o, st) => { r.fulfill({ status: st || 200, contentType: 'application/json', body: JSON.stringify(o) }); return true; };
    if (rotto) return js({ error: { message: 'Backend Error' } }, 500);
    if (m === 'GET' && /drive\/v3\/files\?q=/.test(decodeURIComponent(u))) return js({ files: /ChiavePortale/.test(decodeURIComponent(u)) ? (file != null ? [{ id: 'KFILE', name: 'TesserACT_ChiavePortale.json' }] : []) : [] });
    if (m === 'GET' && /files\/KFILE\?alt=media/.test(u)) { r.fulfill({ status: 200, contentType: 'application/json', body: file }); return true; }
    if (m === 'POST' && /uploadType=multipart/.test(u)) { if (/ChiavePortale/.test(b)) file = b.split('\r\n\r\n').slice(-1)[0].split('\r\n--')[0]; return js({ id: 'KFILE', name: 'x', modifiedTime: new Date().toISOString() }); }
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
  file = null; await imposta(''); req.length = 0;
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

  // 8. La chiave non è nel codice
  const src = await T(() => document.documentElement.outerHTML);
  ok(!/AIza[0-9A-Za-z_-]{30,}/.test(src.replace(new RegExp(K1 + '|' + K2, 'g'), '')), 'nessuna chiave API nella pagina');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
