// Salvataggio condiviso tra più utenti (fusione a tre vie, src/js/19-sincronizzazione.js).
// Il file su Drive è simulato intercettando la richiesta di lettura; nessuna connessione reale.
// Uso: node tests/sincronizzazione.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  // ---- mergeVal e unisciLista: regole elementari ----
  {
    const { page } = await apriApp(browser);
    const r = await page.evaluate(() => {
      const { mergeVal: mv, unisciLista: ul } = window.__tesseract;
      return {
        soloRemoto: mv(1, 1, 2), soloLocale: mv(1, 2, 1), entrambi: mv(1, 2, 3), uguali: mv(1, 2, 2),
        oggetto: mv({a: 1, b: 1}, {a: 2, b: 1}, {a: 1, b: 3}),
        nuovoCampoRemoto: mv({a: 1}, {a: 1}, {a: 1, z: 9}),
        lista: ul([{id: 1, v: 0}, {id: 2, v: 0}, {id: 3, v: 0}],
                  [{id: 1, v: 1}, {id: 2, v: 0}, {id: 4, v: 0}],   // locale: modifica 1, elimina 3, aggiunge 4
                  [{id: 1, v: 0}, {id: 3, v: 5}, {id: 5, v: 0}]),  // remoto: elimina 2, modifica 3, aggiunge 5
      };
    });
    ok(r.soloRemoto === 2, 'mergeVal: modifica solo remota accolta');
    ok(r.soloLocale === 2, 'mergeVal: modifica solo locale conservata');
    ok(r.entrambi === 2, 'mergeVal: conflitto, prevale il locale');
    ok(r.uguali === 2, 'mergeVal: stessa modifica');
    ok(JSON.stringify(r.oggetto) === '{"a":2,"b":3}', 'mergeVal: campi diversi dello stesso oggetto ' + JSON.stringify(r.oggetto));
    ok(r.nuovoCampoRemoto.z === 9, 'mergeVal: campo nuovo remoto');
    const ids = r.lista.map(x => x.id + ':' + x.v).sort().join(',');
    ok(ids === '1:1,3:5,4:0,5:0', 'unisciLista: modifiche, eliminazioni e aggiunte ' + ids);
  }

  // ---- integraRemoto: scenario completo con due utenti ----
  let remoto = null;
  const rete = r => {
    if (/googleapis\.com\/drive\/v3\/files\/FILE\?alt=media/.test(r.request().url())) {
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(remoto) });
      return true;
    }
  };
  const { page, errori } = await apriApp(browser, rete);
  await page.evaluate(() => window.__tesseract.caricaDemo(true));

  // Stato comune di partenza: il file su Drive e i dati locali coincidono.
  const file = () => page.evaluate(() => { const { S } = window.__tesseract;
    return JSON.parse(JSON.stringify({ versione: 3, comunita: S.impost.comunita, persone: S.persone, luoghi: S.luoghi,
      impost: { orari: S.impost.orari, mesi: S.impost.mesi, regCiclo: S.impost.regCiclo, inc: S.impost.inc, descFmt: S.impost.descFmt }, registro: S.registro })); });
  remoto = await file();
  await page.evaluate(() => { const { G } = window.__tesseract; Object.assign(G, { tok: 't', exp: Date.now() + 3600e3, fileId: 'FILE' }); G.base = null; });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m0')) === false, 'prima integrazione: nessun cambiamento');

  const singoli = remoto.persone.filter(p => p.coppiaId == null);
  const [a, b, x, y] = singoli.map(p => p.id);
  const maxId = Math.max(...remoto.persone.map(p => p.id));

  // Utente remoto: modifica il telefono di A e il nome di B, elimina X, aggiunge una persona con il numero maxId+1.
  remoto = JSON.parse(JSON.stringify(remoto));
  const rp = id => remoto.persone.find(p => p.id === id);
  rp(a).tel = '3330000001';
  rp(b).nome = 'NomeRemoto';
  remoto.persone = remoto.persone.filter(p => p.id !== x);
  remoto.persone.push(Object.assign(JSON.parse(JSON.stringify(rp(a))), { id: maxId + 1, nome: 'Remota', cognome: 'Nuova', tel: '', coppiaId: null }));

  // Utente locale, nello stesso intervallo: modifica il nome di B (conflitto) e l'indirizzo di Y, aggiunge anche lui una persona maxId+1.
  await page.evaluate(({ b, y, n }) => { const { S, normP, riindicizza } = window.__tesseract;
    const lp = id => S.persone.find(p => p.id === id);
    lp(b).nome = 'NomeLocale';
    lp(y).indirizzo = 'Via di prova 1';
    S.persone.push(normP({ id: n, nome: 'Locale', cognome: 'Nuova', sesso: 'F' }));
    riindicizza(); }, { b, y, n: maxId + 1 });

  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m1')) === true, 'seconda integrazione: dati cambiati');
  const r = await page.evaluate(() => window.__tesseract.S.persone.map(p => ({ id: p.id, nome: p.nome, cognome: p.cognome, tel: p.tel, indirizzo: p.indirizzo })));
  const per = id => r.find(p => p.id === id) || {};
  ok(per(a).tel === '3330000001', 'modifica remota accolta (telefono)');
  ok(per(b).nome === 'NomeLocale', 'conflitto sullo stesso campo: prevale la modifica locale');
  ok(per(y).indirizzo === 'Via di prova 1', 'modifica locale conservata (indirizzo)');
  ok(!r.some(p => p.id === x), 'eliminazione remota applicata');
  const nuove = r.filter(p => p.cognome === 'Nuova');
  ok(nuove.length === 2, 'entrambe le persone aggiunte sono presenti: ' + nuove.map(p => p.nome).join(','));
  ok(new Set(r.map(p => p.id)).size === r.length, 'nessun numero duplicato dopo la collisione');
  ok((nuove.find(p => p.nome === 'Remota') || {}).id === maxId + 1, 'la persona remota conserva il numero');
  ok((nuove.find(p => p.nome === 'Locale') || {}).id > maxId + 1, 'la persona locale riceve un nuovo numero');

  // Terza integrazione senza modifiche remote: lo stato resta stabile.
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m2')) === false, 'integrazione ripetuta: nessun cambiamento');

  // Email per persona (v0.49): nello stesso intervallo l'utente remoto modifica l'email del marito,
  // quello locale l'email della moglie. Entrambe accolte, e i due coniugi conservano ciascuno la propria.
  remoto = JSON.parse(JSON.stringify(await file()));
  const cid = remoto.persone.find(p => p.coppiaId != null).coppiaId;
  const mar = remoto.persone.find(p => p.coppiaId === cid && p.sesso === 'M').id, mog = remoto.persone.find(p => p.coppiaId === cid && p.sesso === 'F').id;
  remoto.persone.find(p => p.id === mar).email = 'marito.remoto@example.com';
  await page.evaluate(id => { window.__tesseract.S.persone.find(p => p.id === id).email = 'moglie.locale@example.com'; }, mog);
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m3')) === true, 'email dei coniugi: integrazione con cambiamenti');
  const em = await page.evaluate(([m, f]) => { const { S } = window.__tesseract; return [S.byId.get(m).email, S.byId.get(f).email]; }, [mar, mog]);
  ok(em[0] === 'marito.remoto@example.com', 'email del marito (modifica remota) accolta: ' + em[0]);
  ok(em[1] === 'moglie.locale@example.com', 'email della moglie (modifica locale) conservata: ' + em[1]);
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m4')) === false, 'email dei coniugi: stato stabile');

  // Coordinate (v0.62): l'altro dispositivo georeferenzia una famiglia mentre qui si modifica il telefono della stessa famiglia.
  // Le due modifiche si fondono senza conflitto. Un indirizzo arrivato con la sincronizzazione non entra nella coda di questo dispositivo.
  remoto = JSON.parse(JSON.stringify(await file()));
  const cop = remoto.persone.filter(p => p.coppiaId === cid);
  cop.forEach(p => { p.indirizzo = 'Via Remota 5, 20100 Milano'; p.lat = null; p.lng = null; });
  await page.evaluate(([ids, ind]) => { const { S } = window.__tesseract; ids.forEach(id => { const p = S.byId.get(id); p.indirizzo = ind; p.lat = null; p.lng = null; }); }, [cop.map(p => p.id), 'Via Remota 5, 20100 Milano']);
  await page.evaluate(() => window.__tesseract.integraRemoto('m5'));  // stato di partenza comune
  remoto = JSON.parse(JSON.stringify(await file()));
  remoto.persone.filter(p => p.coppiaId === cid).forEach(p => { p.lat = 45.47; p.lng = 9.18; });
  await page.evaluate(id => { window.__tesseract.S.byId.get(id).tel = '3331112222'; }, mar);
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m6')) === true, 'coordinate: integrazione con cambiamenti');
  const co = await page.evaluate(([m, f]) => { const { S } = window.__tesseract; return [S.byId.get(m), S.byId.get(f)].map(p => [p.lat, p.lng, p.tel]); }, [mar, mog]);
  ok(co[0][0] === 45.47 && co[1][1] === 9.18, 'coordinate remote accolte per entrambi i coniugi: ' + JSON.stringify(co));
  ok(co[0][2] === '3331112222', 'telefono modificato qui conservato: ' + co[0][2]);
  // Indirizzo cambiato da un altro dispositivo, senza coordinate: nessuna richiesta da qui, anche con dati non dimostrativi.
  remoto = JSON.parse(JSON.stringify(await file()));
  const sg = remoto.persone.find(p => p.coppiaId == null);
  sg.indirizzo = 'Via Arrivata 9, 20100 Milano'; sg.lat = null; sg.lng = null;
  await page.evaluate(() => { window.__tesseract.G.fitt = false; });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m7')) === true, 'indirizzo remoto: integrato');
  await page.waitForTimeout(900);
  const gq = await page.evaluate(() => { const T = window.__tesseract; T.modificato('Modifica qualsiasi'); return new Promise(r => setTimeout(() => r(T.GQ.q.length + (T.GQ.on ? 1 : 0)), 900)); });
  ok(gq === 0, 'indirizzo arrivato con la sincronizzazione: non accodato qui (' + gq + ')');
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
