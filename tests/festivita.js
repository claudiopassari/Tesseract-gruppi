// Festività (v0.67.5): civili italiane e cristiane (calendario liturgico cattolico in Italia), calcolate sul dispositivo.
// Date note della Pasqua e delle feste mobili, spostamenti liturgici, preferenze nelle Impostazioni, scheda Calendario
// (mese e agenda) e calendario della serie. Solo dati dimostrativi. Uso: node tests/festivita.js
'use strict';
const { contatore, apriApp, esegui } = require('./lib');
const c = contatore(), ok = c.ok;

esegui(c, async browser => {
  const { page, errori } = await apriApp(browser);
  const T = (fn, arg) => page.evaluate(fn, arg);
  await T(() => { localStorage.removeItem('tesseract.festivita'); window.__tesseract.caricaDemo(true); });

  // ---- Calcolo ----
  const pasque = await T(() => [2024, 2025, 2026, 2027, 2038, 2045].map(y => { const d = window.__tesseract.festPasqua(y); return `${y}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }));
  ok(JSON.stringify(pasque) === JSON.stringify(['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2038-04-25', '2045-04-09']), 'Pasqua: date note ' + pasque.join(','));
  const f = (y, k) => T(([y, k]) => { const v = window.__tesseract.festivita(y).get(k); return v ? { civ: v.civ, cri: v.cri } : null; }, [y, k]);
  const ha = async (y, k, re) => { const v = await f(y, k); return !!v && v.cri.some(n => new RegExp(re).test(n)); };
  ok((await f(2026, '2026-04-06')).civ === 'Lunedì dell\'Angelo' && (await f(2026, '2026-04-25')).civ === 'Festa della Liberazione' && (await f(2026, '2026-06-02')).civ === 'Festa della Repubblica', 'civili 2026: Lunedì dell\'Angelo, 25 aprile, 2 giugno');
  ok((await f(2026, '2026-10-04')).civ === 'San Francesco d\'Assisi' && (await f(2025, '2025-10-04')).civ === null, 'San Francesco d\'Assisi festa civile dal 2026, non prima');
  ok(await ha(2026, '2026-02-18', '^Mercoledì delle Ceneri$') && await ha(2026, '2026-03-29', 'Palme') && await ha(2026, '2026-04-03', '^Venerdì santo$'), 'Ceneri, Palme e Venerdì santo 2026');
  ok(await ha(2026, '2026-05-17', '^Ascensione') && await ha(2026, '2026-05-24', '^Pentecoste$') && await ha(2026, '2026-05-31', 'Trinità') && await ha(2026, '2026-06-07', '^Corpus Domini$'), 'Ascensione e Corpus Domini la domenica (uso italiano), Pentecoste e Trinità 2026');
  ok(await ha(2026, '2026-11-29', '^I domenica di Avvento$') && await ha(2026, '2026-12-20', '^IV domenica di Avvento$') && await ha(2026, '2026-11-22', '^Cristo Re'), 'Avvento e Cristo Re 2026');
  ok(await ha(2026, '2026-01-11', '^Battesimo del Signore$') && await ha(2026, '2026-12-27', '^Santa Famiglia') && await ha(2022, '2022-12-30', '^Santa Famiglia'), 'Battesimo del Signore; Santa Famiglia la domenica dopo Natale, il 30 dicembre se Natale è domenica');
  ok(await ha(2024, '2024-04-08', '^Annunciazione') && !(await ha(2024, '2024-03-25', 'Annunciazione')), 'Annunciazione 2024 spostata dopo l\'ottava di Pasqua');
  ok(await ha(2028, '2028-03-20', '^San Giuseppe$') && !(await ha(2028, '2028-03-19', 'San Giuseppe')), 'San Giuseppe 2028 (domenica di Quaresima) spostato al lunedì');
  const nomi = await T(() => { const out = []; window.__tesseract.festivita(2026).forEach(v => { if (v.civ) out.push(v.civ); out.push(...v.cri); }); return out; });
  ok(nomi.length > 45 && !nomi.some(n => /\b(Christmas|Easter|Day|Saint|Sunday)\b/.test(n)), 'nomi in italiano (' + nomi.length + ' voci nel 2026)');

  // ---- Preferenze e viste ----
  const giorno = k => T(k => { const g = window.__tesseract.festGiorno(k); return g ? { nome: g.nome, civ: g.civ, righe: g.righe } : null; }, k);
  let g = await giorno('2026-12-25');
  ok(g && g.nome === 'Natale del Signore' && g.civ && g.righe.includes('Festività civile: Natale'), 'giorno con festività cristiana e civile: un nome, entrambe nella descrizione');
  await T(() => window.__tesseract.mostra('impostazioni'));
  ok(await T(() => document.querySelector('#i-fciv').checked && document.querySelector('#i-fcri').checked), 'Impostazioni: entrambe attive per impostazione predefinita');
  await T(() => window.__tesseract.mostra('calendario'));
  await T(() => { const T_ = window.__tesseract; T_.S.cal.mese = new Date(2026, 11, 1); document.querySelector('#c-vista [data-v="mese"]').click(); });
  ok(await T(() => { const d = document.querySelector('#c-corpo .dd[data-d="2026-12-25"]'), x = d && d.querySelector('.fest'); return !!x && x.textContent === 'Natale del Signore' && d.classList.contains('fciv') && /Festività civile: Natale/.test(x.getAttribute('data-tip') || x.title); }), 'Calendario, mese: nome della festività, giorno civile segnato, descrizione completa');
  ok(await T(() => { const d = document.querySelector('#c-corpo .dd[data-d="2026-12-20"]'); return !!d.querySelector('.fest') && !d.classList.contains('fciv'); }), 'Calendario, mese: festività solo cristiana senza segno civile');
  await T(() => document.querySelector('#c-vista [data-v="agenda"]').click());
  ok(await T(() => [...document.querySelectorAll('#c-corpo .agenda .it.fest')].length > 0), 'Calendario, agenda: festività anche nei giorni senza eventi');
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.click('#i-fcri'); g = await giorno('2026-12-25');
  ok(g && g.nome === 'Natale' && g.righe.length === 1 && await giorno('2026-12-20') === null, 'solo civili: Natale con il nome civile, domeniche di Avvento nascoste');
  ok(await T(() => JSON.parse(localStorage.getItem('tesseract.festivita')).cri === false), 'preferenza salvata sul dispositivo');
  await page.click('#i-fciv');
  ok(await giorno('2026-12-25') === null, 'nessuna delle due: nessuna festività');
  await T(() => window.__tesseract.mostra('calendario'));
  await T(() => { window.__tesseract.S.cal.mese = new Date(2026, 11, 1); document.querySelector('#c-vista [data-v="mese"]').click(); });
  ok(await T(() => !document.querySelector('#c-corpo .fest')), 'Calendario: festività nascoste');
  await T(() => window.__tesseract.mostra('impostazioni'));
  await page.click('#i-fciv'); await page.click('#i-fcri');
  ok(await T(() => !!document.querySelector('#c-corpo .dd[data-d="2026-12-25"] .fest')), 'riattivate: il calendario si aggiorna subito');

  // ---- Calendario della serie ----
  await T(() => window.__tesseract.mostra('sorteggio'));
  await page.click('#srt-mode [data-m="ser"]');
  await T(() => { const T_ = window.__tesseract; T_.serieAggiungi('mar', '2026-12-22'); T_.serieAggiungi('sab', '2026-12-26'); });
  ok(await T(() => { const d = document.querySelector('#b-ser [data-cd="2026-12-25"]'), t = d.getAttribute('data-tip') || d.title; return d.classList.contains('fciv') && d.querySelector('.scf').textContent === 'Natale del Signore' && /Festività civile: Natale/.test(t); }), 'serie: festività nel giorno, con descrizione');
  ok(await T(() => { const d = document.querySelector('#b-ser [data-cd="2026-12-26"]'), t = d.getAttribute('data-tip') || d.title; return /^Sorteggio 2: /.test(t) && /Santo Stefano/.test(t) && !!d.querySelector('.scf'); }), 'serie: giorno con sorteggio e festività, entrambi nella descrizione');
  ok(await T(() => /festività/.test(document.querySelector('#b-ser .sxleg').textContent)), 'serie: legenda delle festività');

  ok(errori.length === 0, 'nessun errore: ' + errori.join(' | '));
});
