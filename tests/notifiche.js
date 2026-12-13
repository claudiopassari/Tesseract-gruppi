// v0.57: Avvisi e notifiche (voci «Da fare» ricalcolate dai dati, cronologia dei messaggi sul dispositivo, contatore).
'use strict';
const { contatore, apri, esegui } = require('./lib');
const c = contatore();

esegui(c, async browser => {
  const { page, errori } = await apri(browser, 'index.html?demo');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  const ev = f => page.evaluate(f);
  const conta = async () => { await page.waitForTimeout(350); return ev(() => { const n = document.getElementById('notif-n'); return n.hidden ? 0 : +n.textContent; }); };
  // Le voci della Dashboard sugli incontri senza programmazione (inc-*) dipendono dalla data: si verificano in dashboard.js.
  const ids = () => ev(() => window.__tesseract.daFare().map(x => x.id).filter(x => !/^inc-/.test(x)).join(','));
  await ev(() => window.__tesseract.mostra('fratelli'));

  // Da fare: dati incompleti con i dati dimostrativi.
  c.ok(await ids() === 'compl', 'da fare: dati incompleti ' + await ids());
  c.ok(await ev(() => /12 schede/.test(window.__tesseract.daFare()[0].t)), 'da fare: 12 schede incomplete nei dati dimostrativi');
  const n0 = await conta();
  c.ok(n0 >= 2, 'contatore con voci nuove (da fare e messaggio di apertura): ' + n0);

  // Apertura (pulsante): contatore azzerato; Alt+N apre la stessa finestra.
  await page.click('#btn-notif');
  c.ok(await ev(() => !!document.querySelector('.modal.ntf') && /Dati incompleti/.test(document.querySelector('.ntf-df').textContent)), 'finestra aperta dal pulsante');
  c.ok(await conta() === 0, 'contatore azzerato all\'apertura');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Alt+KeyN');
  c.ok(await ev(() => !!document.querySelector('.modal.ntf')), 'Alt+N apre la finestra');

  // Il comando della voce apre la finestra giusta.
  await page.click('[data-nf="compl"]');
  c.ok(await ev(() => !document.querySelector('.modal.ntf') && /Completezza/i.test(document.getElementById('host').textContent)), '«Apri» porta alla finestra Completezza');
  await page.keyboard.press('Escape');

  // Voce che compare e sparisce con il dato: sessione scaduta, poi dati completati.
  await ev(() => window.__tesseract.mostraBanner('La sessione Google è scaduta.'));
  c.ok((await ids()).split(',').includes('sess'), 'sessione scaduta: compare tra le cose da fare');
  c.ok(await conta() >= 1 && await ev(() => document.getElementById('notif-n').classList.contains('l-err')), 'contatore rosso per l\'errore');
  await ev(() => window.__tesseract.avviso('sess', null));
  c.ok(!(await ids()).split(',').includes('sess'), 'sessione ripristinata: la voce sparisce');
  await ev(() => { const T = window.__tesseract, r = T.completezza(T.S.persone, T.complOpz()), via = new Set(r.schede.flatMap(s => s.ps.map(p => p.id))); T.S.persone = T.S.persone.filter(p => !via.has(p.id)); T.riindicizza(); });
  c.ok(await ids() === '', 'dati completati: nessuna voce da fare');
  await ev(() => window.__tesseract.aggNotifiche()); await page.waitForTimeout(350);
  // Se il problema ritorna, la voce torna nuova.
  await ev(() => { window.__tesseract.S.persone[0].tel = ''; window.__tesseract.aggNotifiche(); }); await page.waitForTimeout(350);
  c.ok(await ev(() => window.__tesseract.notifNuove().some(x => x.id === 'compl')), 'problema ricomparso: voce di nuovo nuova');

  // Cronologia: messaggi registrati con ora e pagina, non nel file dati, conservati dopo il riavvio.
  await ev(() => { window.__tesseract.toast('Messaggio di prova 1'); window.__tesseract.toast('Messaggio di prova 1'); window.__tesseract.toast('Errore di prova', { err: true }); });
  const l = await ev(() => window.__tesseract.notifLeggi().slice(-2));
  c.ok(l.length === 2 && l[0].t === 'Messaggio di prova 1' && l[1].liv === 'err' && l[0].pag === 'fratelli' && !isNaN(Date.parse(l[0].o)), 'messaggi registrati una volta, con ora, livello e pagina');
  c.ok(await ev(() => !window.__tesseract.contenuto().includes('Messaggio di prova')), 'la cronologia non entra nel file dati');
  await ev(() => window.__tesseract.avviso('prova', { liv: 'info', t: 'Avviso informativo di prova' }));
  c.ok(await ev(() => !window.__tesseract.notifLeggi().some(m => /informativo di prova/.test(m.t))), 'avvisi di solo stato (info) non entrano nella cronologia');
  await page.reload(); await page.waitForFunction(() => window.__tesseract && window.__tesseract.S.persone.length > 0);
  c.ok(await ev(() => window.__tesseract.notifLeggi().some(m => m.t === 'Errore di prova')), 'cronologia conservata dopo il riavvio');
  await page.click('#btn-notif');
  c.ok(await ev(() => document.querySelector('.ntf-ms li').textContent.includes('Dati dimostrativi')), 'messaggi dal più recente');
  await page.click('#ntf-svuota');
  c.ok(await ev(() => window.__tesseract.notifLeggi().length === 0 && /Nessun messaggio/.test(document.querySelector('.ntf-ms').textContent)), '«Svuota» cancella la cronologia');
  await page.keyboard.press('Escape');

  // Limite di voci.
  await ev(() => { for (let i = 0; i < 230; i++) window.__tesseract.toast('Messaggio ' + i); });
  c.ok(await ev(() => { const l = window.__tesseract.notifLeggi(); return l.length === window.__tesseract.NOTIF_MAX && l[l.length - 1].t === 'Messaggio 229'; }), 'al massimo 200 messaggi, i più vecchi eliminati');

  // Telefono: il riquadro dell'icona porta alla sezione.
  await page.setViewportSize({ width: 390, height: 800 });
  await ev(() => window.__tesseract.mostraBanner('La sessione Google è scaduta.'));
  await page.waitForTimeout(100); await page.click('#avv-fab'); await page.click('#avv-pan [data-notif]');
  c.ok(await ev(() => !!document.querySelector('.modal.ntf') && document.getElementById('avv-pan').hidden), 'telefono: dal riquadro dell\'icona alla sezione');
  c.ok(await ev(() => { const t = document.getElementById('toasts').getBoundingClientRect(), m = document.querySelector('.modal.ntf').getBoundingClientRect(); return t.top < m.top || !document.querySelector('#toasts .tst'); }), 'con la finestra aperta i messaggi non ne coprono i pulsanti');

  c.ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
