// v0.63: unione dei contatti simili (src/js/34-unione.js). Solo dati dimostrativi; nessuna rete.
'use strict';
const { contatore, apri, esegui, versoElenco } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  await versoElenco(page);
  const ev = (f, a) => page.evaluate(f, a);
  const attesa = () => page.waitForTimeout(900);

  // Aggiunge un doppione voluto, segnato «DIFETTO» nella nota (non nel nome): copia di una persona con il nome ridotto a iniziale.
  const doppione = (id, mod) => ev(([id, mod]) => {
    const T = window.__tesseract, o = T.S.byId.get(id);
    const d = T.normP(Object.assign({ id: T.S.persone.reduce((m, p) => Math.max(m, p.id), 0) + 1, nome: o.nome[0] + '.', cognome: o.cognome, sesso: o.sesso, tel: o.tel, carismaNota: 'DIFETTO', coppiaId: null }, mod || {}));
    T.S.persone.push(d); T.riindicizza(); T.modificato('Aggiunta di prova: ' + d.nome + ' ' + d.cognome);
    return d.id;
  }, [id, mod]);

  // ---- Dati dimostrativi puliti: nessun candidato, nessuna proposta tra coniugi ----
  c.ok(await ev(() => window.__tesseract.unCerca(window.__tesseract.S.persone).length === 0), 'dati dimostrativi: nessun doppione');
  c.ok(await ev(() => { const T = window.__tesseract, [a, b] = T.S.persone.filter(p => p.coppiaId === 2); return T.unConfronta(a, b) === null; }), 'coniugi della stessa coppia: mai candidati');
  c.ok(await ev(() => { const T = window.__tesseract, [a, b] = T.S.persone.filter(p => p.coppiaId === 2); const b2 = Object.assign({}, b, { tel: a.tel, email: a.email, nome: a.nome }); return T.unConfronta(a, b2) === null; }), 'coniugi con telefono, email e nome uguali: comunque mai candidati');

  // ---- Criteri di confronto ----
  const cr = await ev(() => { const T = window.__tesseract, mk = o => T.normP(Object.assign({ id: 900, nome: 'Mario', cognome: 'Rossi', sesso: 'M' }, o)), a = mk({ tel: '333 1234567', indirizzo: 'Via A 1' });
    const r = (o) => { const x = T.unConfronta(a, mk(Object.assign({ id: 901 }, o))); return x ? x.liv + (x.deb ? '+' : '') : null; };
    return { tel: r({ nome: 'Altro', cognome: 'Nome', tel: '+39 333 1234567' }), telNome: r({ nome: 'M.', tel: '+39 333 1234567' }), telCog: r({ nome: 'Altro', tel: '+39 333 1234567' }), mail: (() => { const b = mk({ id: 902, email: 'a@example.com' }), x = mk({ id: 903, nome: 'Mario', email: 'A@Example.com' }); const y = T.unConfronta(b, x); return y && y.liv; })(), mailSola: (() => { const b = mk({ id: 902, email: 'a@example.com' }), x = mk({ id: 903, nome: 'Zeta', cognome: 'Beta', email: 'A@Example.com' }); return T.unConfronta(b, x); })(),
      accenti: r({ nome: 'Mário' }), iniz: r({ nome: 'M.' }), inv: r({ nome: 'Rossi', cognome: 'Mario' }), refuso: r({ nome: 'Marioo' }),
      solo: r({ nome: 'Luigi', indirizzo: 'Via A 1' }), sessoDiv: r({ sesso: 'F', nome: 'Maria' }), media: r({ nome: 'Mario', indirizzo: 'via a  1' }), vuoto: r({ nome: '', cognome: '' }) }; });
  c.ok(cr.tel === null && cr.telCog === null, 'stesso telefono con nome diverso: non basta da solo (genitori e figli adulti con un numero condiviso) ' + cr.tel + '/' + cr.telCog);
  c.ok(cr.telNome === 'forte', 'stesso telefono (formato diverso) e nome simile: forte ' + cr.telNome);
  c.ok(cr.mail === 'forte' && cr.mailSola === null, 'stessa email (maiuscole diverse) con nome simile: forte; da sola non basta ' + cr.mail);
  c.ok(cr.accenti === 'media', 'accenti: medio ' + cr.accenti);
  c.ok(cr.iniz === 'media', 'iniziale: medio ' + cr.iniz);
  c.ok(cr.inv === 'media', 'nome e cognome invertiti: medio ' + cr.inv);
  c.ok(cr.refuso === 'media', 'refuso di una lettera: medio ' + cr.refuso);
  c.ok(cr.solo === null, 'solo lo stesso indirizzo (debole): nessuna proposta ' + cr.solo);
  c.ok(cr.sessoDiv === null, 'sesso diverso: nessuna proposta ' + cr.sessoDiv);
  c.ok(cr.media === 'media+', 'indizio medio più indirizzo uguale: la proposta lo segnala ' + cr.media);
  c.ok(cr.vuoto === null, 'persona senza nome: nessuna proposta');

  // ---- Rilevamento automatico dopo un'aggiunta; nessun avviso se non ci sono doppioni ----
  await attesa();
  c.ok(await ev(() => window.__tesseract.daFare().every(x => x.id !== 'unioni')), 'prima dell\'aggiunta: nessuna voce «Da fare» di unione');
  const id1 = 1, dup = await doppione(id1);
  await attesa();
  c.ok(await ev(() => window.__tesseract.UN.prop.length === 1), 'doppione aggiunto: una proposta');
  c.ok(await ev(() => /Possibile doppione/.test(document.getElementById('ib-avv').textContent)), 'proposta nella barra di stato');
  c.ok(await ev(() => window.__tesseract.daFare().some(x => x.id === 'unioni' && x.b === 'Esamina')), 'proposta tra le cose da fare, con «Esamina»');
  c.ok(await ev(() => !document.querySelector('#host .modal')), 'nessuna finestra si apre da sola');

  // ---- Un solo scan: un'aggiunta già esaminata non genera proposte duplicate ----
  await ev(() => window.__tesseract.modificato('Altra modifica'));
  await attesa();
  c.ok(await ev(() => window.__tesseract.UN.prop.length === 1), 'altre modifiche: la proposta resta una');

  // ---- Il comando nella barra dell'elenco trova gli stessi doppioni ----
  c.ok(await ev(() => !!document.getElementById('f-unione')), 'comando «Cerca doppioni» presente nella barra dell\'elenco');

  // ---- Rimappatura degli identificativi: evento del sabato e gruppi del martedì ----
  const pre = await ev(dup => { const T = window.__tesseract, S = T.S, e = S.eventi.find(x => x.tipo === 'sabato' && x.unita && !x.membri.includes(1)), m = S.eventi.find(x => x.tipo === 'martedi' && x.gruppi);
    e.unita.push([dup]); e.membri = e.unita.flat();
    const g = m.gruppi.find(g => !g.unita.flat().includes(1)); g.unita.push([dup]); g.resp = dup; m.membri = m.gruppi.flatMap(g => g.unita).flat();
    return { e: e.id, m: m.id, ng: m.gruppi.indexOf(g) }; }, dup);
  c.ok(pre.e && pre.m, 'preparazione: eventi di prova trovati');
  const prima = await ev(([e, m, ng]) => { const S = window.__tesseract.S; return JSON.stringify([S.eventi.find(x => x.id === e).unita, S.eventi.find(x => x.id === m).gruppi]); }, [pre.e, pre.m, pre.ng]);

  // Finestra di confronto: la scheda tenuta è quella con più dati (la originale), «Unisci» esegue.
  await ev(() => window.__tesseract.unApri());
  c.ok(await ev(() => /Unisci contatti simili/.test(document.querySelector('#host .modal').textContent) && /stesso telefono/.test(document.querySelector('#host .modal').textContent)), 'finestra di confronto con il motivo');
  c.ok(await ev(() => /Scheda tenuta: .*perché ha più dati compilati/.test(document.querySelector('#host .modal').textContent)), 'scheda tenuta spiegata: più dati compilati');
  c.ok(await ev(() => window.__tesseract.UN.dlg.K.id === 1), 'scheda tenuta: quella con più dati');
  c.ok(await ev(() => document.querySelectorAll('#host .modal tr.und').length > 0), 'differenze evidenziate');
  await page.click('#un-ok');
  await page.waitForTimeout(300);
  const dopo = await ev(([e, m, dup, ng]) => { const T = window.__tesseract, S = T.S, E = S.eventi.find(x => x.id === e), M = S.eventi.find(x => x.id === m); return {
    gone: !S.byId.has(dup), unita: JSON.stringify(E.unita), membri: E.membri.includes(1) && !E.membri.includes(dup),
    gr: M.gruppi.some(g => g.unita.flat().includes(1)) && !M.gruppi.some(g => g.unita.flat().includes(dup)), resp: [M.gruppi[ng].resp === 1],   // v0.69.2: il referente del gruppo di prova era il doppione, ora è l'identificativo conservato
    unite: JSON.stringify(S.unite), reg: S.registro.slice(-4).some(r => /Unione di contatti/.test(r.m)), prop: T.UN.prop.length, id: T.nuovoId(), modale: !!document.querySelector('#host .modal') }; }, [pre.e, pre.m, dup, pre.ng]);
  c.ok(dopo.gone, 'unione: la persona eliminata non c\'è più');
  c.ok(dopo.membri && /\[1\]/.test(dopo.unita), 'evento del sabato: identificativo rimappato su quello conservato ' + dopo.unita);
  c.ok(dopo.gr && dopo.resp.every(Boolean), 'gruppi del martedì: identificativo e referente rimappati');
  c.ok(dopo.unite === JSON.stringify([{ da: dup, a: 1 }]), 'registrata l\'unione (da → a) nel file dati: ' + dopo.unite);
  c.ok(dopo.reg, 'voce nel registro delle modifiche');
  c.ok(dopo.prop === 0 && !dopo.modale, 'proposta risolta, nessun\'altra finestra');
  c.ok(dopo.id > dup, 'l\'identificativo eliminato non si riusa (' + dopo.id + ')');
  c.ok(await ev(() => !window.__tesseract.daFare().some(x => x.id === 'unioni')), 'voce «Da fare» sparita');

  // ---- Annullamento (Ctrl+Z) e ripetizione ----
  await ev(() => window.__tesseract.annullaDati());
  const und = await ev(([e, dup]) => { const S = window.__tesseract.S, E = S.eventi.find(x => x.id === e); return { p: S.byId.has(dup), u: JSON.stringify(S.unite), ev: E.membri.includes(dup) && !E.membri.includes(1) }; }, [pre.e, dup]);
  c.ok(und.p && und.u === '[]' && und.ev, 'annullamento: persona, registro dell\'unione ed eventi ripristinati');
  const ora = await ev(([e, m, ng]) => { const S = window.__tesseract.S; return JSON.stringify([S.eventi.find(x => x.id === e).unita, S.eventi.find(x => x.id === m).gruppi]); }, [pre.e, pre.m, pre.ng]);
  c.ok(ora === prima, 'annullamento: eventi identici a prima dell\'unione');
  await ev(() => window.__tesseract.ripetiDati());
  c.ok(await ev(([e, dup]) => { const S = window.__tesseract.S; return !S.byId.has(dup) && S.eventi.find(x => x.id === e).membri.includes(1); }, [pre.e, dup]), 'ripetizione: unione rifatta');
  await ev(() => window.__tesseract.annullaDati());

  // ---- Proposta respinta: non ritorna, nemmeno con la ricerca a richiesta; il rifiuto sta nel file dati ----
  await ev(() => window.__tesseract.unBase());
  await ev(() => { const T = window.__tesseract; T.UN.prop = T.unCerca(T.S.persone); T.unApri(); });
  await page.click('#un-no');
  await page.waitForTimeout(200);
  const rf = await ev(dup => { const T = window.__tesseract; return { k: JSON.stringify(T.S.respinti), n: T.UN.prop.length, vivo: T.S.byId.has(dup) && T.S.byId.has(1), ric: T.unCerca(T.S.persone).length, df: T.daFare().some(x => x.id === 'unioni') }; }, dup);
  c.ok(rf.k === JSON.stringify([`1-${dup}`]) && rf.vivo, 'respinta: le due schede restano, rifiuto registrato ' + rf.k);
  c.ok(rf.n === 0 && rf.ric === 0 && !rf.df, 'respinta: non ritorna (ricerca a richiesta e «Da fare»)');
  await ev(() => document.getElementById('f-unione').click());
  c.ok(await ev(() => !document.querySelector('#host .modal')), 'comando «Cerca doppioni» dopo il rifiuto: nessuna finestra');
  // Il rifiuto si salva e si ricarica; un file senza i nuovi campi si apre con elenchi vuoti.
  const rt = await ev(() => { const T = window.__tesseract, S = T.S, j = JSON.parse(JSON.stringify({ versione: 3, persone: S.persone, luoghi: S.luoghi, respinti: S.respinti, unite: [{ da: 99, a: 1 }] }));
    T.caricaDati(j); const a = [JSON.stringify(S.respinti), JSON.stringify(S.unite)];
    T.caricaDati({ versione: 3, persone: j.persone, luoghi: j.luoghi }); return [a, JSON.stringify(S.respinti), JSON.stringify(S.unite)]; });
  c.ok(rt[0][0] === JSON.stringify([`1-${dup}`]) && rt[0][1] === JSON.stringify([{ da: 99, a: 1 }]), 'file dati: rifiuti e unioni si ricaricano');
  c.ok(rt[1] === '[]' && rt[2] === '[]', 'file di una versione precedente: elenchi vuoti');

  // ---- Campi scelti, figli e ruoli uniti; famiglia: la scheda tenuta prende il posto nella coppia ----
  await ev(() => window.__tesseract.annullaDati && 0);
  const fx = await ev(() => { const T = window.__tesseract, S = T.S, M = S.persone.find(p => p.coppiaId === 2 && p.sesso === 'M'), F = S.persone.find(p => p.coppiaId === 2 && p.sesso === 'F');
    const K = T.normP({ id: 800, nome: M.nome, cognome: M.cognome, sesso: 'M', tel: '', figli: 'Zeno (01/01/2016), Anna', carismaNota: 'tenuta', coppiaId: null }); K.ruoli.cant = true; S.persone.push(K); T.riindicizza();
    return { M: M.id, F: F.id, figliM: M.figli }; });
  const ok1 = await ev(async () => { const T = window.__tesseract; return T.unUnisci(800, 3, { figli: 'u', tel: 'r', nome: 'k' }); });
  const fy = await ev(() => { const T = window.__tesseract, S = T.S, K = S.byId.get(800), F = S.persone.find(p => p.id === 4); return { K: K && { tel: K.tel, figli: K.figli, coppia: K.coppiaId, ind: K.indirizzo }, F: F.coppiaId, gone: !S.byId.has(3), al: [...T.unAlias()] }; });
  c.ok(ok1 && fy.gone, 'unione di una scheda in coppia con una singola: eseguita');
  c.ok(fy.K.coppia === 2 && fy.F === 2, 'la scheda tenuta prende il posto nella coppia: nessun coniuge perso');
  c.ok(fy.K.tel === '+39 000 0000 103', 'campo scelto dall\'altra scheda (telefono) applicato: ' + fy.K.tel);
  c.ok(/Zeno/.test(fy.K.figli) && /Pietro/.test(fy.K.figli) && /Anna/.test(fy.K.figli) && (fy.K.figli.match(/Anna/g) || []).length === 1, 'figli uniti senza ripetizioni: ' + fy.K.figli);
  c.ok(fy.K.ind === '' || fy.K.ind === 'Viale Monza 45, 20125 Milano', 'indirizzo coerente nella famiglia: ' + fy.K.ind);
  c.ok(JSON.stringify(fy.al) === JSON.stringify([[3, 800]]), 'alias dell\'identificativo eliminato: ' + JSON.stringify(fy.al));
  c.ok(await ev(() => { const T = window.__tesseract, S = T.S; return S.persone.every(p => p.coppiaId == null || S.persone.filter(q => q.coppiaId === p.coppiaId).length === 2); }), 'nessuna coppia spezzata');
  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
