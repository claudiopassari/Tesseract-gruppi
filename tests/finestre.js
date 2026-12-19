// Finestre (modale): si chiudono con un clic sullo sfondo, ma non quando il gesto inizia dentro la finestra
// e finisce fuori (selezione di testo trascinata oltre il bordo). Uso: node tests/finestre.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => window.__tesseract.caricaDemo(true));
  const apri = () => page.evaluate(() => window.__tesseract.apriRegistro());   // finestra che si chiude cliccando fuori
  const aperta = () => page.locator('#host .modal').count().then(n => n === 1);
  const sfondo = async () => { const b = await page.locator('#scr').boundingBox(); return { x: b.x + 10, y: b.y + 10 }; };

  // 1. Selezione iniziata sul testo della finestra e rilasciata sullo sfondo: la finestra resta aperta.
  await apri();
  const r = await page.locator('#host .modal h2').boundingBox(), s = await sfondo();
  await page.mouse.move(r.x + r.width - 5, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(s.x, s.y, { steps: 5 });
  await page.mouse.up();
  ok(await aperta(), 'trascinamento da dentro a fuori: finestra ancora aperta');

  // 2. Gesto iniziato sullo sfondo e rilasciato nella finestra: resta aperta.
  if (!(await aperta())) await apri();
  const m = await page.locator('#host .modal').boundingBox();
  await page.mouse.move(s.x, s.y); await page.mouse.down();
  await page.mouse.move(m.x + 20, m.y + 20, { steps: 5 }); await page.mouse.up();
  ok(await aperta(), 'trascinamento da fuori a dentro: finestra ancora aperta');

  // 3. Clic vero sullo sfondo: si chiude (comportamento da conservare).
  await page.mouse.click(s.x, s.y);
  ok(!(await aperta()), 'clic sullo sfondo: finestra chiusa');

  // 4. Il pulsante Chiudi chiude.
  await apri();
  await page.click('#host [data-x]');
  ok(!(await aperta()), 'pulsante Chiudi: finestra chiusa');
  // v0.88.1: i gestori agganciati a #host da una finestra non si sommano alle aperture seguenti.
  const conta = await page.evaluate(() => {
    const T = window.__tesseract;
    let n = 0;
    for (let k = 0; k < 3; k++) T.modale('<button id="fx-b" type="button">x</button>', h => h.addEventListener('click', () => n++));
    document.querySelector('#fx-b').click();
    const uno = n;
    T.chiudiHost();
    document.querySelector('#host').click();
    return [uno, n];
  });
  ok(conta[0] === 1 && conta[1] === 1, 'finestra aperta tre volte: un solo gestore, staccato alla chiusura ' + JSON.stringify(conta));
  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
