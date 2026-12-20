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
    return JSON.parse(JSON.stringify({ versione: 4, comunita: S.impost.comunita, persone: S.persone, luoghi: S.luoghi, unite: S.unite, respinti: S.respinti, storico: S.storico,
      impost: { orari: S.impost.orari, mesi: S.impost.mesi, regCiclo: S.impost.regCiclo, inc: S.impost.inc, descFmt: S.impost.descFmt, nomiBrevi: S.impost.nomiBrevi !== false, calStile: S.impost.calStile || {}, comp: window.__tesseract.normComp(S.impost.comp), dash: window.__tesseract.normDash(S.impost.dash) }, registro: S.registro, serie: window.__tesseract.serieFile(), bozze: window.__tesseract.bozzeFile(), pause: window.__tesseract.pauseFile(), modelli: window.__tesseract.modelliFile() })); });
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
  rp(a).nome2 = 'Secondo';
  rp(a).nb = 'Breve remoto'; // v0.93
  remoto.impost.nomiBrevi = false;
  rp(b).nome = 'NomeRemoto';
  remoto.persone = remoto.persone.filter(p => p.id !== x);
  remoto.persone.push(Object.assign(JSON.parse(JSON.stringify(rp(a))), { id: maxId + 1, nome: 'Remota', cognome: 'Nuova', tel: '', coppiaId: null }));

  // Utente locale, nello stesso intervallo: modifica il nome di B (conflitto) e l'indirizzo di Y, aggiunge anche lui una persona maxId+1.
  await page.evaluate(({ b, y, n }) => { const { S, normP, riindicizza } = window.__tesseract;
    const lp = id => S.persone.find(p => p.id === id);
    lp(b).nome = 'NomeLocale';
    lp(y).indirizzo = 'Via di prova 1';
    lp(y).nb = 'Breve locale';
    S.persone.push(normP({ id: n, nome: 'Locale', cognome: 'Nuova', sesso: 'F' }));
    riindicizza(); }, { b, y, n: maxId + 1 });

  ok(await page.evaluate(() => window.__tesseract.integraRemoto('m1')) === true, 'seconda integrazione: dati cambiati');
  const r = await page.evaluate(() => window.__tesseract.S.persone.map(p => ({ id: p.id, nome: p.nome, nome2: p.nome2, nb: p.nb, cognome: p.cognome, tel: p.tel, indirizzo: p.indirizzo })));
  const per = id => r.find(p => p.id === id) || {};
  ok(per(a).tel === '3330000001', 'modifica remota accolta (telefono)');
  ok(per(a).nome2 === 'Secondo', 'modifica remota accolta (altri nomi, v0.72.2)');
  ok(per(a).nb === 'Breve remoto' && per(y).nb === 'Breve locale', 'v0.93: nome breve scritto a mano fuso (remoto e locale)');
  ok(await page.evaluate(() => window.__tesseract.S.impost.nomiBrevi === false), 'v0.93: opzione «Nome breve e nome di coppia» remota accolta');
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

  // Unione dei contatti (v0.63). A) un altro dispositivo unisce due persone mentre qui si modifica quella eliminata:
  // la modifica passa alla persona conservata e la persona eliminata non risorge.
  await page.evaluate(() => { window.__tesseract.G.fitt = true; });
  remoto = await file();
  await page.evaluate(() => window.__tesseract.integraRemoto('u0'));
  const sing = remoto.persone.filter(p => p.coppiaId == null).map(p => p.id), [s1, s2, s3, s4] = sing;
  remoto = JSON.parse(JSON.stringify(remoto));
  remoto.persone = remoto.persone.filter(p => p.id !== s2);
  remoto.unite = [{ da: s2, a: s1 }];
  await page.evaluate(id => { window.__tesseract.S.byId.get(id).tel = '3339998877'; }, s2);
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('u1')) === true, 'unione remota: integrata');
  const ua = await page.evaluate(([k, d]) => { const { S } = window.__tesseract; return { gone: !S.byId.has(d), tel: S.byId.get(k).tel, unite: JSON.stringify(S.unite) }; }, [s1, s2]);
  ok(ua.gone, 'unione remota e modifica locale: la persona eliminata non risorge');
  ok(ua.tel === '3339998877', 'unione remota e modifica locale: la modifica non va persa (passa alla persona conservata): ' + ua.tel);
  ok(ua.unite === JSON.stringify([{ da: s2, a: s1 }]), 'unione remota: registrata anche qui');
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('u2')) === false, 'unione remota: stato stabile');

  // B) qui si unisce, l'altro dispositivo modifica la persona eliminata nello stesso intervallo.
  remoto = await file();
  await page.evaluate(() => window.__tesseract.integraRemoto('u3'));
  remoto = JSON.parse(JSON.stringify(remoto));
  remoto.persone.find(p => p.id === s4).email = 'modifica.remota@example.com';
  ok(await page.evaluate(([k, d]) => window.__tesseract.unUnisci(k, d, {}), [s3, s4]), 'unione locale eseguita');
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('u4')) === true, 'unione locale e modifica remota: integrazione con cambiamenti');
  const ub = await page.evaluate(([k, d]) => { const { S } = window.__tesseract; return { gone: !S.byId.has(d), email: S.byId.get(k).email, unite: JSON.stringify(S.unite.filter(r => r.da === d)) }; }, [s3, s4]);
  ok(ub.gone, 'unione locale e modifica remota: la persona eliminata non risorge');
  ok(ub.email === 'modifica.remota@example.com', 'unione locale e modifica remota: la modifica non va persa: ' + ub.email);
  ok(ub.unite === JSON.stringify([{ da: s4, a: s3 }]), 'unione locale: registrazione conservata');
  // Dopo il salvataggio dell'altro dispositivo la situazione è stabile.
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('u5')) === false, 'unione locale: stato stabile');

  // C) rifiuti: due dispositivi respingono coppie diverse, entrambe si conservano; un annullamento locale toglie solo il proprio.
  remoto = await file();
  await page.evaluate(() => window.__tesseract.integraRemoto('u6'));
  remoto = JSON.parse(JSON.stringify(remoto));
  remoto.respinti = ['5-6'];
  await page.evaluate(() => { window.__tesseract.S.respinti.push('7-8'); });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('u7')) === true, 'rifiuti: integrazione');
  ok(await page.evaluate(() => JSON.stringify([...window.__tesseract.S.respinti].sort())) === JSON.stringify(['5-6', '7-8']), 'rifiuti di due dispositivi uniti');
  // D) storico delle pubblicazioni (v0.66): pubblicazioni fatte su due dispositivi si sommano; un'eliminazione e una marcatura remote
  // arrivano qui; lo stesso evento recuperato dal calendario su entrambi i dispositivi resta una sola voce.
  remoto = await file();
  await page.evaluate(() => window.__tesseract.integraRemoto('h0'));
  const h = await page.evaluate(() => { const S = window.__tesseract.S; return { v0: S.storico[0].ev, ids: S.persone.filter(p => p.coppiaId == null && !p.ciclo && p.livello >= 1).slice(0, 2).map(p => p.id) }; });
  remoto = JSON.parse(JSON.stringify(remoto));
  const voce = (ev, ids, extra) => Object.assign({ id: 'ev:' + ev, ev, tipo: 'sabato', inizio: '2026-12-19T21:00', titolo: 'Prova', unita: ids.map(i => [i]), t: '2026-12-12T10:00:00.000Z', stato: 'pubblicato', marc: 'no', cic: null }, extra || {});
  remoto.storico.push(voce('R1', [h.ids[0]], { marc: 'si', cic: { n: 1, prima: [], dopo: [h.ids[0]] } }), voce('G1', [h.ids[1]], { t: null, marc: 'ignota', rec: 1 }));
  remoto.storico.find(v => v.ev === h.v0).stato = 'eliminato';
  remoto.persone.find(p => p.id === h.ids[0]).ciclo = 1;
  await page.evaluate(([v1, v2]) => { const S = window.__tesseract.S; S.storico.push(v1, v2); }, [voce('L1', [h.ids[1]]), voce('G1', [h.ids[1]], { t: null, marc: 'ignota', rec: 1 })]);
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('h1')) === true, 'storico: integrazione con cambiamenti');
  const hs = await page.evaluate(([v0, a]) => { const S = window.__tesseract.S, f = ev => S.storico.filter(v => v.ev === ev);
    return { r1: f('R1').length, l1: f('L1').length, g1: f('G1').length, el: f(v0)[0].stato, marc: f('R1')[0] && f('R1')[0].marc, ciclo: S.byId.get(a).ciclo }; }, [h.v0, h.ids[0]]);
  ok(hs.r1 === 1 && hs.l1 === 1, 'storico: pubblicazioni dei due dispositivi entrambe presenti');
  ok(hs.g1 === 1, 'storico: stesso evento recuperato su due dispositivi, una sola voce');
  ok(hs.el === 'eliminato', 'storico: eliminazione remota accolta');
  ok(hs.marc === 'si' && hs.ciclo === 1, 'storico: marcatura remota accolta insieme al ciclo');
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('h2')) === false, 'storico: stato stabile');
  // E) serie in corso (v0.67.3): blocco unico. Creata qui → resta; modificata solo altrove → arriva qui; modificata da entrambi → la più
  // recente; pubblicata altrove → sparisce anche qui; fratello aggiunto qui con numero già usato altrove → la serie segue il nuovo numero.
  remoto = await file();
  await page.evaluate(() => window.__tesseract.integraRemoto('s0'));
  const sid = await page.evaluate(() => window.__tesseract.S.persone.filter(p => p.livello >= 1).slice(0, 2).map(p => p.id));
  const bd = u => ({ cont: [{ unita: u, resp: null }, { unita: [], resp: null }], eventoId: null, par: { dim: 2 } });
  await page.evaluate(([b0]) => { const T = window.__tesseract, se = T.serieNuova(2); se.b[0].board = b0; se.t = '2026-12-13T08:00:00.000Z'; T.S.serie = se; }, [bd([[sid[0]]])]);
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('s1')) === false && await page.evaluate(() => !!window.__tesseract.S.serie && window.__tesseract.S.serie.b.length === 2), 'serie creata qui, file senza serie: resta');
  remoto = await file();
  ok(remoto.serie && remoto.serie.b.length === 2 && JSON.stringify(remoto.serie.b[0].board.cont[0].unita) === JSON.stringify([[sid[0]]]), 'serie scritta nel file con i sorteggi');
  await page.evaluate(() => window.__tesseract.integraRemoto('s2'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.serie.b[1].data = '2027-03-02'; remoto.serie.b[1].board = bd([[sid[1]]]); remoto.serie.t = '2026-12-13T09:00:00.000Z';
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('s3')) === true, 'serie modificata solo altrove: integrazione con cambiamenti');
  ok(await page.evaluate(([d, id]) => { const b = window.__tesseract.S.serie.b; return b[1].data === d && b[1].board.cont[0].unita[0][0] === id; }, ['2027-03-02', sid[1]]), 'serie modificata solo altrove: arriva qui (data e sorteggio)');
  // Entrambi: qui più recente → resta la locale; poi altrove più recente → arriva la remota.
  await page.evaluate(() => window.__tesseract.integraRemoto('s4'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.serie.b[0].conf = true; remoto.serie.t = '2026-12-13T10:00:00.000Z';
  await page.evaluate(() => { const se = window.__tesseract.S.serie; se.fase = 'esec'; se.t = '2026-12-13T11:00:00.000Z'; });
  await page.evaluate(() => window.__tesseract.integraRemoto('s5'));
  ok(await page.evaluate(() => { const se = window.__tesseract.S.serie; return se.fase === 'esec' && se.b[0].conf === false; }), 'serie modificata da entrambi: prevale la modifica più recente (qui)');
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('s6'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.serie.fase = 'prog'; remoto.serie.t = '2026-12-13T13:00:00.000Z';
  await page.evaluate(() => { const se = window.__tesseract.S.serie; se.i = 1; se.t = '2026-12-13T12:00:00.000Z'; });
  await page.evaluate(() => window.__tesseract.integraRemoto('s7'));
  ok(await page.evaluate(() => { const se = window.__tesseract.S.serie; return se.fase === 'prog' && se.i === 0; }), 'serie modificata da entrambi: prevale la modifica più recente (altrove)');
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('s8')) === false, 'serie: stato stabile');
  // Fratello aggiunto qui con un numero usato anche altrove: il numero cambia e la serie lo segue.
  const nn = await page.evaluate(() => Math.max(...window.__tesseract.S.persone.map(p => p.id)) + 1);
  remoto = JSON.parse(JSON.stringify(remoto));
  remoto.persone.push(Object.assign(JSON.parse(JSON.stringify(remoto.persone.find(p => p.id === sid[0]))), { id: nn, nome: 'RemotaS', coppiaId: null }));
  await page.evaluate(([n, b0]) => { const { S, normP, riindicizza } = window.__tesseract; S.persone.push(normP({ id: n, nome: 'LocaleS', cognome: 'Serie', sesso: 'M', livello: 3 })); riindicizza();
    S.serie.b[0].board = b0; S.serie.t = '2026-12-13T14:00:00.000Z'; }, [nn, bd([[nn]])]);
  await page.evaluate(() => window.__tesseract.integraRemoto('s9'));
  ok(await page.evaluate(() => { const { S } = window.__tesseract, id = S.serie.b[0].board.cont[0].unita[0][0], p = S.byId.get(id); return !!p && p.nome === 'LocaleS'; }), 'serie: fratello rinumerato per collisione, la serie segue il nuovo numero');
  // Pubblicata altrove (serie tolta dal file), qui nessuna modifica: sparisce anche qui.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('s10'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.serie = null;
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('s11')) === true && await page.evaluate(() => window.__tesseract.S.serie === null), 'serie pubblicata altrove: tolta anche qui');
  // F) bozze dei sorteggi (v0.78): fusione per identificativo e per campo. Creata qui → resta; creata altrove → arriva; campi diversi
  // cambiati da entrambi → sommati; pubblicata (tolta) altrove e non modificata qui → sparisce; numero cambiato per collisione → la bozza lo segue.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('z0'));
  const bz = (id, tit, u) => ({ id, tipo: 'sab', titolo: tit, data: '2027-03-06', cont: [{ unita: u, resp: null }, { unita: [], resp: null }], par: { dim: 2 }, cre: '2026-12-14T08:00:00.000Z', t: '2026-12-14T08:00:00.000Z' });
  await page.evaluate(b => { window.__tesseract.S.bozze.push(b); }, bz('bzqui01', 'Qui', [[sid[0]]]));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.bozze = [bz('bzaltrove1', 'Altrove', [[sid[1]]])];
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('z1')) === true, 'bozze: creata qui e altrove, integrazione con cambiamenti');
  ok(await page.evaluate(() => window.__tesseract.S.bozze.map(z => z.titolo).sort().join(',')) === 'Altrove,Qui', 'bozze: quella creata qui resta, quella creata altrove arriva');
  remoto = await file();
  ok((remoto.bozze || []).length === 2 && await page.evaluate(() => window.__tesseract.integraRemoto('z2')) === false, 'bozze: scritte nel file, stato stabile');
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.bozze.find(z => z.id === 'bzaltrove1').titolo = 'Altrove 2';
  await page.evaluate(() => { window.__tesseract.S.bozze.find(z => z.id === 'bzaltrove1').data = '2027-03-13'; });
  await page.evaluate(() => window.__tesseract.integraRemoto('z3'));
  ok(await page.evaluate(() => { const z = window.__tesseract.S.bozze.find(x => x.id === 'bzaltrove1'); return z.titolo === 'Altrove 2' && z.data === '2027-03-13'; }), 'bozze: nome cambiato altrove e data cambiata qui, sommati');
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('z4'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.bozze = remoto.bozze.filter(z => z.id !== 'bzqui01');
  await page.evaluate(() => window.__tesseract.integraRemoto('z5'));
  ok(await page.evaluate(() => window.__tesseract.S.bozze.map(z => z.id).join(',')) === 'bzaltrove1', 'bozze: pubblicata altrove e non modificata qui, tolta anche qui');
  const nb = await page.evaluate(r => Math.max(...window.__tesseract.S.persone.map(p => p.id), ...r.persone.map(p => p.id)) + 1, remoto);
  remoto = JSON.parse(JSON.stringify(remoto));
  remoto.persone.push(Object.assign(JSON.parse(JSON.stringify(remoto.persone.find(p => p.id === sid[0]))), { id: nb, nome: 'RemotaB', coppiaId: null }));
  await page.evaluate(([n, b]) => { const { S, normP, riindicizza } = window.__tesseract; S.persone.push(normP({ id: n, nome: 'LocaleB', cognome: 'Bozza', sesso: 'M', livello: 3 })); riindicizza(); S.bozze.push(b); }, [nb, bz('bzcoll01', 'Collisione', [[nb]])]);
  await page.evaluate(() => window.__tesseract.integraRemoto('z6'));
  ok(await page.evaluate(() => { const { S } = window.__tesseract, z = S.bozze.find(x => x.id === 'bzcoll01'), p = z && S.byId.get(z.cont[0].unita[0][0]); return !!p && p.nome === 'LocaleB'; }), 'bozze: fratello rinumerato per collisione, la bozza segue il nuovo numero');
  // v0.82: giorni senza incontro (pause), fusione per identificativo e per campo.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('q0'));
  const pa = (id, da, m) => ({ id, t: 'ent', da, a: da, m, cre: '2027-01-01T00:00:00Z' });
  await page.evaluate(p => { window.__tesseract.S.pause.push(p); }, pa('paqui01', '2027-08-07', 'Qui'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.pause = [pa('paaltro01', '2027-08-14', 'Altrove')];
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('q1')) === true, 'pause: segnate qui e altrove, integrazione con cambiamenti');
  ok(await page.evaluate(() => window.__tesseract.S.pause.map(z => z.m).sort().join(',')) === 'Altrove,Qui', 'pause: quella segnata qui resta, quella segnata altrove arriva');
  remoto = await file();
  ok((remoto.pause || []).length === 2 && await page.evaluate(() => window.__tesseract.integraRemoto('q2')) === false, 'pause: scritte nel file, stato stabile');
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.pause = remoto.pause.filter(z => z.id !== 'paqui01'); remoto.pause[0].a = '2027-08-21';
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('q3')) === true && await page.evaluate(() => { const S = window.__tesseract.S; return S.pause.length === 1 && S.pause[0].a === '2027-08-21'; }), 'pause: tolta e allungata altrove, accolte qui');
  // v0.84: modelli di evento, fusione per identificativo e per campo; i predefiniti non si duplicano.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('j0'));
  await page.evaluate(() => { const t = window.__tesseract; t.modelloSalva({ id: 'muqui01', titolo: 'Modello qui', tipo: 'altro', orig: 'man', g: '3', hex: '#8e24aa' }); });
  remoto = JSON.parse(JSON.stringify(remoto));
  remoto.modelli.find(m => m.id === 'm-cant').titolo = 'Coro';
  remoto.modelli.push({ id: 'mualtro01', titolo: 'Modello altrove', tipo: 'altro', orig: 'man', g: '4', hex: '#e67c73' });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('j1')) === true, 'modelli: modificati qui e altrove, integrazione con cambiamenti');
  const mj = await page.evaluate(() => { const l = window.__tesseract.modelliL(); return { n: l.length, c: l.find(m => m.id === 'm-cant').titolo, q: l.some(m => m.id === 'muqui01'), a: l.some(m => m.id === 'mualtro01') }; });
  ok(mj.n === 16 && mj.c === 'Coro' && mj.q && mj.a, 'modelli: quello creato qui resta, quello creato altrove arriva, il predefinito rinominato altrove è accolto ' + JSON.stringify(mj));
  remoto = await file();
  ok(remoto.modelli.length === 16 && await page.evaluate(() => window.__tesseract.integraRemoto('j2')) === false, 'modelli: scritti nel file, stato stabile');
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.modelli = remoto.modelli.filter(m => m.id !== 'mualtro01' && m.id !== 'm-did');
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('j3')) === true && await page.evaluate(() => { const l = window.__tesseract.modelliL(); return !l.some(m => m.id === 'mualtro01') && l.some(m => m.id === 'm-did') && l.length === 15; }), 'modelli: eliminato altrove, accolto; un predefinito non si perde');
  // v0.67.6: colori e simboli per tipo (impost.calStile), fusione per voce.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('k0'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.impost.calStile = Object.assign({}, remoto.impost.calStile, { sabato: { c: '3', s: null } });
  await page.evaluate(() => { const { S } = window.__tesseract; S.impost.calStile = Object.assign({}, S.impost.calStile, { martedi: { c: null, s: 'nessuno' } }); });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('k1')) === true, 'colori: modifiche su tipi diversi, integrazione con cambiamenti');
  ok(await page.evaluate(() => { const t = window.__tesseract; return t.tipoStile('sabato').c === '3' && t.tipoStile('martedi').s === '' && t.datiFile().impost.calStile.martedi.s === 'nessuno'; }), 'colori: colore remoto del Gruppo unico e simbolo locale della Distribuzione sommati');
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('k2'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.impost.calStile.sabato = { c: '4', s: null };
  await page.evaluate(() => { window.__tesseract.S.impost.calStile.sabato = { c: '6', s: null }; });
  await page.evaluate(() => window.__tesseract.integraRemoto('k3'));
  ok(await page.evaluate(() => window.__tesseract.tipoStile('sabato').c === '6'), 'colori: stessa voce cambiata da entrambi, prevale la modifica locale');
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('k4'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.impost.calStile.sabato = { c: null, s: null };
  await page.evaluate(() => window.__tesseract.integraRemoto('k5'));
  ok(await page.evaluate(() => window.__tesseract.tipoStile('sabato').c === '10'), 'colori: ripristino del predefinito fatto altrove accolto');
  // v0.67.7: opzioni dei compleanni (impost.comp), fusione per voce.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('b0'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.impost.comp.pub = true;
  await page.evaluate(() => { const { S } = window.__tesseract; S.impost.comp = Object.assign({}, S.impost.comp, { figli: true }); });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('b1')) === true && await page.evaluate(() => JSON.stringify(window.__tesseract.compOpz()) === '{"pub":true,"eta":true,"figli":true}'), 'compleanni: pubblicazione attivata altrove e figli inclusi qui, sommati');
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('b2')) === false, 'compleanni: stato stabile');
  // v0.69: impostazioni della Dashboard (impost.dash), fusione per voce.
  remoto = await file(); await page.evaluate(() => window.__tesseract.integraRemoto('d0'));
  remoto = JSON.parse(JSON.stringify(remoto)); remoto.impost.dash = Object.assign({}, remoto.impost.dash, { soglia: 24, th: 14 });
  await page.evaluate(() => { const { S } = window.__tesseract; S.impost.dash = Object.assign({}, S.impost.dash, { parola: '2', r: 70 }); });
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('d1')) === true && await page.evaluate(() => JSON.stringify(window.__tesseract.S.impost.dash)) === '{"dim":7,"soglia":24,"anticipo":14,"parola":"2","th":14,"r":70}', 'Dashboard: soglia ed emivita cambiate altrove, ritmo e peso delle volte precedenti cambiati qui, sommati');
  remoto = await file();
  ok(await page.evaluate(() => window.__tesseract.integraRemoto('d2')) === false, 'Dashboard: stato stabile');
  ok(errori.length === 0, 'nessun errore nei nuovi scenari: ' + errori.join(' | '));
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
