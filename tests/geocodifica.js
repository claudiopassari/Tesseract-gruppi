// v0.62: georeferenziazione automatica in sottofondo (src/js/14-luoghi-geocodifica.js).
// Nominatim e Photon sono simulati intercettando le richieste; nessuna connessione reale. Indirizzi inventati.
'use strict';
const { contatore, apri, esegui, versoElenco } = require('./lib');
const c = contatore();

// Servizio simulato. Nominatim: civico trovato, solo via, solo fuori Italia, nulla. Photon: civici vicini della stessa via.
const NOM = {
  'via alfa 1': { lat: 45.40, lon: 9.10, address: { house_number: '1', road: 'Via Alfa', city: 'Milano' } },
  'via beta 7': { lat: 45.69, lon: 9.67, address: { house_number: '7', road: 'Via Beta', city: 'Bergamo' } },
  'via delta 15': { lat: 45.50, lon: 9.20, address: { road: 'Via Delta', city: 'Milano' } },
  'via epsilon 9': { lat: 45.52, lon: 9.22, address: { road: 'Via Epsilon', city: 'Milano' } },
  'via lenta 1': { lat: 45.30, lon: 9.30, address: { house_number: '1', road: 'Via Lenta', city: 'Milano' } },
  'via rete 2': { lat: 45.41, lon: 9.11, address: { house_number: '2', road: 'Via Rete', city: 'Milano' } },
  'via rete 4': { lat: 45.42, lon: 9.12, address: { house_number: '4', road: 'Via Rete', city: 'Milano' } },
  // v0.92.2: a testo libero solo la via; il civico con la ricerca strutturata. «Milan» dal primo servizio, «Milano» da Photon.
  'via zeta 3': { lat: 45.44, lon: 9.20, address: { road: 'Via Zeta', city: 'Milano' } },
  'via eta 15': { lat: 45.50, lon: 9.20, address: { road: 'Via Eta', city: 'Milan' } },
};
const STRUTT = { 'via zeta 3': { lat: 45.45, lon: 9.21, address: { house_number: '3', road: 'Via Zeta', city: 'Milano' } } };
const ESTERO = { 'rue gamma 3': { lat: 48.85, lon: 2.35, address: { house_number: '3', road: 'Rue Gamma', city: 'Paris' } } };
const pt = (h, lat, lon, via) => ({ geometry: { coordinates: [lon, lat] }, properties: { housenumber: h, street: via || 'Via Delta', city: 'Milano', countrycode: 'IT' } });
const PHOTON_DELTA = [pt('11', 45.500, 9.200), pt('13', 45.501, 9.201), pt('19', 45.504, 9.204), pt('14', 45.510, 9.210), pt('17', 45.9, 9.9, 'Via Altra')];

let rete = true, lenta = 0;
const richieste = [];
const servizio = r => {
  const u = new URL(r.request().url());
  if (!/nominatim\.openstreetmap\.org|photon\.komoot\.io/.test(u.host)) return false;
  richieste.push(u.href);
  if (!rete) { r.abort(); return true; }
  const q = (u.searchParams.get('q') || '').toLowerCase(), json = b => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b) });
  if (/photon/.test(u.host)) { json({ features: /via delta/.test(q) ? PHOTON_DELTA : /via eta/.test(q) ? PHOTON_DELTA.map(f => pt(f.properties.housenumber, f.geometry.coordinates[1], f.geometry.coordinates[0], f.properties.street === 'Via Delta' ? 'Via Eta' : f.properties.street)) : [] }); return true; }
  const st = u.searchParams.get('street');
  if (st) { const kk = st.toLowerCase().replace(/^(\S+) (.*)$/, '$2 $1'); json(STRUTT[kk] && u.searchParams.get('city') === 'Milano' && u.searchParams.get('postalcode') === '20139' ? [STRUTT[kk]] : []); return true; }
  const k = Object.keys(NOM).find(x => q.startsWith(x)) , e = Object.keys(ESTERO).find(x => q.startsWith(x));
  const ris = k ? [NOM[k]] : (e && !u.searchParams.get('countrycodes')) ? [ESTERO[e]] : [];
  if (k === 'via lenta 1' && lenta) setTimeout(() => json(ris), lenta); else json(ris);
  return true;
};

esegui(c, async browser => {
  // ---- Scomposizione dell'indirizzo e civico conservato nel completamento ----
  {
    const { page } = await apri(browser, 'index.html?demo');
    await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
    const r = await page.evaluate(() => { const T = window.__tesseract; return {
      a: T.geoParti('Via Roma 12, 20100 Milano'), b: T.geoParti('Via Roma, 12/A - Milano'), c: T.geoParti('Via 4 Novembre, 20100 Milano'),
      d: T.geoParti('Corso Italia 3 20122 Milano'), e: T.geoParti('Piazza 4 Novembre 2, Bergamo'), f: T.geoParti('Via Roma n. 5, Lodi'),
      ac1: T.acConCivico('Via Roma 12, Mil', 'Via Roma, 20100 Milano'), ac2: T.acConCivico('Via Roma 12', 'Via Roma 12, 20100 Milano'), ac3: T.acConCivico('Via Roma', 'Via Roma, 20100 Milano') }; });
    c.ok(r.a.via === 'Via Roma' && r.a.civ === '12' && r.a.resto === '20100 Milano', 'civico dopo la via: ' + JSON.stringify(r.a));
    c.ok(r.b.civ === '12A' && r.b.resto === 'Milano', 'civico dopo la virgola, con lettera: ' + JSON.stringify(r.b));
    c.ok(r.c.civ === '' && r.c.via === 'Via 4 Novembre', 'numero nel nome della via non è un civico: ' + JSON.stringify(r.c));
    c.ok(r.d.civ === '3' && r.d.resto === '20122 Milano', 'CAP senza virgola: ' + JSON.stringify(r.d));
    c.ok(r.e.civ === '2' && r.e.via === 'Piazza 4 Novembre', 'via con numero e civico: ' + JSON.stringify(r.e));
    c.ok(r.f.civ === '5' && r.f.via === 'Via Roma', '«n.» prima del civico: ' + JSON.stringify(r.f));
    c.ok(r.ac1 === 'Via Roma 12, 20100 Milano', 'completamento: civico digitato reinserito nel suggerimento senza civico: ' + r.ac1);
    c.ok(r.ac2 === null && r.ac3 === null, 'completamento: suggerimento con civico o testo senza civico invariati');
    await page.close();
  }

  // ---- Coda in sottofondo con dati non dimostrativi ----
  const { page, errori } = await apri(browser, 'index.html?demo', servizio);
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  await versoElenco(page);
  const ev = (f, a) => page.evaluate(f, a);
  // I dati dimostrativi diventano «veri» per la prova; le famiglie con un solo nucleo per indirizzo.
  const fam = await ev(() => { const T = window.__tesseract; T.G.fitt = false; T.GQ.att = 120; return T.famiglie().map(f => f.ps.map(p => p.id)); });
  const imposta = (ids, ind) => ev(([ids, ind]) => { const T = window.__tesseract; ids.forEach(id => { const p = T.S.byId.get(id); p.indirizzo = ind; p.lat = null; p.lng = null; }); }, [ids, ind]);
  const fine = () => page.waitForFunction(() => { const G = window.__tesseract.GQ; return !G.on && !G.q.length; }, null, { timeout: 15000 });
  const pos = id => ev(id => { const p = window.__tesseract.S.byId.get(id); return [p.lat, p.lng, p.indirizzo]; }, id);

  // Importazione di 5 indirizzi (stesso percorso dell'importazione: modifica dei dati e una sola modificato()).
  const IND = ['Via Alfa 1, 20100 Milano', 'Via Beta 7, 24100 Bergamo', 'Rue Gamma 3, Paris', 'Via Delta 15, 20100 Milano', 'Via Epsilon 9, 20100 Milano'];
  const reg0 = await ev(() => window.__tesseract.S.registro.length);
  for (let i = 0; i < 5; i++) await imposta(fam[i], IND[i]);
  await ev(() => window.__tesseract.modificato('Importazione da file (aggiungi): 5 persone'));
  await page.waitForFunction(() => /Georeferenziazione dei contatti \d+\/5/.test(document.getElementById('ib-avv').textContent), null, { timeout: 5000 });
  c.ok(true, 'avanzamento nella barra di stato');
  // Il programma resta utilizzabile: si attiva una cella dell'elenco durante la coda.
  await page.click('#f-tab td[data-c]');
  c.ok(await ev(() => !!window.__tesseract.TB.cur && window.__tesseract.GQ.on), 'elenco utilizzabile mentre la coda lavora');
  await fine();
  const P = [];
  for (let i = 0; i < 5; i++) P.push(await pos(fam[i][0]));
  c.ok(P[0][0] === 45.40 && P[0][1] === 9.10, 'civico trovato: posizione applicata ' + P[0]);
  c.ok(P[1][0] === 45.69, 'indirizzo fuori Milano accettato ' + P[1]);
  c.ok(P[2][0] === 48.85, 'indirizzo estero trovato con la seconda ricerca, senza limite di Paese ' + P[2]);
  c.ok(Math.abs(P[3][0] - 45.502) < 1e-9 && Math.abs(P[3][1] - 9.202) < 1e-9, 'civico 15 stimato tra 13 e 19 sullo stesso lato: ' + P[3]);
  c.ok(P[4][0] === 45.52, 'via senza civici vicini: posizione della via ' + P[4]);
  c.ok(P.every((p, i) => p[2] === IND[i]), 'testo degli indirizzi mai modificato');
  c.ok(await ev(ids => ids.every(id => window.__tesseract.S.byId.get(id).lat != null), fam[3]), 'coordinate scritte su tutta la famiglia');
  const reg = await ev(n => window.__tesseract.S.registro.slice(n).map(x => x.m).filter(m => /Georeferenziazione/.test(m)), reg0);
  c.ok(reg.length === 1 && /5 posizioni trovate \(1 stimata dai civici vicini, 1 solo sulla via\)/.test(reg[0]), 'una sola voce nel registro: ' + reg.join(' | '));
  c.ok(await ev(() => !document.querySelector('#ib-avv [data-avv="geo"]')), 'avviso tolto a coda vuota');
  c.ok(!richieste.some(u => /Nome|Cognome/.test(decodeURIComponent(u))) && await ev(urls => { const S = window.__tesseract.S; return !urls.some(u => S.persone.some(p => p.nome.length > 2 && decodeURIComponent(u).includes(p.nome))); }, richieste), 'nelle richieste solo l\'indirizzo, mai i nomi');
  // v0.92.2: ricerca strutturata quando il testo libero trova solo la via; città diversa tra i servizi; italiano chiesto.
  const g2 = await ev(async () => { const T = window.__tesseract; return { z: await T.geocodifica('Via Zeta 3, 20139 Milano'), e: await T.geocodifica('Via Eta 15, 20139 Milano'),
    c1: T.geoCitta('20139 Milano'), c2: T.geoCitta('Milano (MI)'), c3: T.geoCitta('20100 Milano MI, Italia') }; });
  c.ok(g2.z && g2.z.prec === 'civico' && g2.z.lat === 45.45, 'v0.92.2: civico trovato con la ricerca strutturata (via e civico, CAP, città) ' + JSON.stringify(g2.z));
  c.ok(g2.e && g2.e.prec === 'stima' && Math.abs(g2.e.lat - 45.502) < 1e-9, 'v0.92.2: civici vicini accettati anche se la città è scritta in un\'altra lingua («Milan») ' + JSON.stringify(g2.e));
  c.ok(g2.c1.cap === '20139' && g2.c1.cit === 'Milano' && g2.c2.cit === 'Milano' && g2.c2.cap === '' && g2.c3.cit === 'Milano MI', 'v0.92.2: CAP e città dal resto dell\'indirizzo ' + JSON.stringify([g2.c1, g2.c2, g2.c3]));
  c.ok(richieste.filter(u => /nominatim/.test(u)).every(u => /accept-language=it/.test(u)), 'v0.92.2: risultati chiesti in italiano');
  // Annullabile con Ctrl+Z come una modifica qualsiasi.
  await ev(() => window.__tesseract.annullaDati());
  c.ok((await pos(fam[0][0]))[0] == null, 'annullamento: coordinate tolte');
  await ev(() => window.__tesseract.ripetiDati());
  c.ok((await pos(fam[0][0]))[0] === 45.40, 'ripetizione: coordinate ripristinate');

  // Non trovato: non si riprova in automatico finché l'indirizzo non cambia.
  await imposta(fam[5], 'Via Inesistente 99, 20100 Milano');
  await ev(() => window.__tesseract.modificato('Indirizzo'));
  await page.waitForTimeout(800); await fine();
  const nIn = () => richieste.filter(u => /Inesistente/.test(decodeURIComponent(u))).length;
  const n1 = nIn();
  c.ok(n1 === 5 && (await pos(fam[5][0]))[0] == null, 'non trovato: cinque tentativi della cascata (con la ricerca strutturata), nessuna posizione (' + n1 + ')');
  await ev(id => { const T = window.__tesseract; T.S.byId.get(id).tel = '3330000000'; T.modificato('Telefono'); }, fam[5][0]);
  await page.waitForTimeout(900); await fine();
  c.ok(nIn() === n1, 'non trovato: non riprovato dopo un\'altra modifica della scheda');
  c.ok(await ev(id => { const T = window.__tesseract, r = T.completezza(T.S.persone, { inattivi: true }); return r.schede.some(s => s.ps.some(p => p.id === id) && s.voci.some(v => v.id === 'geo' && v.liv === 'dubbi' && v.et === 'Indirizzo non ancora sulla mappa')); }, fam[5][0]), 'completezza: indirizzo senza posizione «Da verificare»');
  // Il pulsante della mappa riprova anche quelli non trovati.
  await ev(() => window.__tesseract.geocodificaMancanti());
  await page.waitForTimeout(300); await fine();
  c.ok(nIn() > n1, 'pulsante della mappa: riprova anche gli indirizzi non trovati');

  // Indirizzo cambiato durante la richiesta: il risultato si scarta, il nuovo indirizzo torna in coda.
  lenta = 900;
  await imposta(fam[6], 'Via Lenta 1, 20100 Milano');
  await ev(() => window.__tesseract.modificato('Indirizzo'));
  await page.waitForFunction(() => window.__tesseract.GQ.on, null, { timeout: 3000 });
  await imposta(fam[6], 'Via Alfa 1, 20100 Milano');
  await ev(() => window.__tesseract.modificato('Indirizzo cambiato'));
  await page.waitForTimeout(800); await fine();
  lenta = 0;
  const pl = await pos(fam[6][0]);
  c.ok(pl[0] === 45.40 && pl[2] === 'Via Alfa 1, 20100 Milano', 'indirizzo cambiato durante la richiesta: vale il nuovo ' + pl);

  // Rete assente: la coda si ferma, avviso con «Riprova», voce «Da fare»; si riprende solo a mano.
  rete = false;
  await imposta(fam[7], 'Via Rete 2, 20100 Milano');
  await ev(() => window.__tesseract.modificato('Indirizzo'));
  await page.waitForFunction(() => window.__tesseract.GQ.ferma === 'rete', null, { timeout: 5000 });
  c.ok(await ev(() => /mancanza di rete/.test(document.querySelector('#ib-avv [data-avv="geo"]').textContent) && !!document.querySelector('[data-avvb="geo"]')), 'rete assente: avviso nella barra con «Riprova»');
  c.ok(await ev(() => window.__tesseract.daFare().some(x => x.id === 'geo' && x.b === 'Riprova' && /1 indirizzo in attesa/.test(x.d))), 'rete assente: voce in «Da fare»');
  await imposta(fam[8], 'Via Rete 4, 20100 Milano');
  await ev(() => window.__tesseract.modificato('Indirizzo'));
  await page.waitForTimeout(900);
  c.ok(await ev(() => !window.__tesseract.GQ.on && window.__tesseract.GQ.q.length === 2 && /2 indirizzi in attesa/.test(document.getElementById('ib-avv').textContent)), 'coda ferma: un nuovo indirizzo si aggiunge senza ripartire');
  rete = true;
  await page.click('[data-avvb="geo"]');
  await page.waitForTimeout(200); await fine();
  c.ok((await pos(fam[7][0]))[0] === 45.41 && (await pos(fam[8][0]))[0] === 45.42, '«Riprova»: la coda riparte e completa');
  c.ok(await ev(() => !window.__tesseract.daFare().some(x => x.id === 'geo') && !document.querySelector('#ib-avv [data-avv="geo"]')), 'coda vuota: avviso e voce «Da fare» tolti');

  // Interruttore spento: nessuna richiesta automatica.
  await ev(() => { const x = document.getElementById('i-geo'); x.checked = false; x.dispatchEvent(new Event('change')); });
  const nr = richieste.length;
  await imposta(fam[9], 'Via Alfa 1, 20100 Milano');
  await ev(() => window.__tesseract.modificato('Indirizzo'));
  await page.waitForTimeout(1000);
  c.ok(richieste.length === nr, 'interruttore spento: nessuna richiesta');
  await ev(() => { const x = document.getElementById('i-geo'); x.checked = true; x.dispatchEvent(new Event('change')); });
  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
  await page.close();

  // Dati dimostrativi: nessuna richiesta automatica.
  {
    const nr0 = richieste.length;
    const { page: p2, errori: e2 } = await apri(browser, 'index.html?demo', servizio);
    await p2.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
    await p2.evaluate(() => { const T = window.__tesseract, p = T.S.persone[0]; p.indirizzo = 'Via Alfa 1, 20100 Milano'; p.lat = p.lng = null; T.modificato('Indirizzo'); });
    await p2.waitForTimeout(1000);
    c.ok(richieste.length === nr0, 'dati dimostrativi: nessuna richiesta');
    c.ok(e2.length === 0, 'dati dimostrativi: nessun errore');
  }
});
