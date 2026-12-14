/* ================= Avvio ================= */
(() => {
  const t0 = LS.g('tema', null);
  if (t0 && S.impost.tema === 'chiaro' && TEMI.some(x => x[0] === t0)) S.impost.tema = t0;
})();
init(false);
costruisciAspetto();
applicaAspetto();
const largo = LS.g('barra', innerWidth >= 1100);
if (largo) $('#app').classList.add('wide');
$('#v-barra').textContent = largo ? 'estesa' : 'compatta';
if (LS.g('pannelloCompresso', innerWidth < 1600) && innerWidth > 1000) {
  $('#split-fr').classList.add('coll');
  $('#v-det').textContent = 'compressa';
}
$('#b-copia').addEventListener('click', () => {
  const m = S.mode;
  if (!S.board[m]) return;
  copiaTesto(
    testoStruttura(
      Object.assign({ tipo: m === 'sab' ? 'sabato' : 'martedi' }, strutturaDaBoard(m)),
      null,
      true
    )
  );
});
$('#s-livf').addEventListener('input', e => {
  $('#s-livfv').textContent = e.target.value + '%';
});
$('#m-liv').addEventListener('change', aggMar);
aggFin();
const LOGO =
  '<svg viewBox="0 0 100 100" style="width:3rem;height:3rem"><path d="M50 2C50 36 64 50 98 50C64 50 50 64 50 98C50 64 36 50 2 50C36 50 50 36 50 2Z" fill="#7a1f2b"/><g fill="none" stroke="#f6efd8" stroke-width="3.5"><rect x="33" y="33" width="22" height="22"/><rect x="45" y="45" width="22" height="22"/><path d="M33 33L45 45M55 33L67 45M33 55L45 67M55 55L67 67"/></g></svg>';
function modaleAccesso() {
  modale(
    `<div class="row" style="margin-bottom:.8rem">${LOGO}<div><h2 style="margin:0">Tesseract</h2><div class="mut" style="font-size:.85rem">Gruppi e calendario della comunità</div></div></div>
    <p style="margin:.4rem 0 .9rem;line-height:1.5">Scegliere da dove caricare l'elenco dei fratelli. La pagina non contiene alcun dato: tutto proviene dal file indicato.</p>
    <div class="avv">
      <button class="avv-b pri" id="ma-g" type="button"><b>Accedi con Google</b><span>Apre il file dati su Drive e collega il calendario dell'account.</span></button>
      <button class="avv-b" id="ma-f" type="button"><b>Apri un file dal dispositivo</b><span>File dati di Tesseract (.json) salvato in precedenza.</span></button>
      <button class="avv-b" id="ma-c" type="button"><b>Importa un elenco CSV</b><span>Crea l'elenco a partire da un foglio di calcolo.</span></button>
    </div>
    <div class="row" style="justify-content:center;margin-top:.7rem"><button class="btn" id="ma-d" type="button" title="Una comunità fittizia di 70 fratelli, con alcuni dati mancanti voluti, per provare il programma. Non vengono salvate.">Prova con dati dimostrativi</button><button class="btn" id="ma-n" type="button">Continua senza file</button></div>`,
    h => {
      $('#ma-n', h).addEventListener('click', chiudiHost);
      $('#ma-d', h).addEventListener('click', async () => {
        if (await caricaDemo(true)) {
          mostra('dashboard');
          toast('Dati dimostrativi caricati: non vengono salvati.');
        }
      });
      $('#ma-f', h).addEventListener('click', () => $('#file-in').click());
      $('#ma-c', h).addEventListener('click', () => {
        chiudiHost();
        $('#f-csv').click();
      });
      $('#ma-g', h).addEventListener('click', async () => {
        const b = $('#ma-g', h);
        b.disabled = true;
        await accedi();
        if (G.stato !== 'google' && $('#ma-g')) {
          $('#ma-g').disabled = false;
        }
      });
    },
    true
  );
}
S.impost.mappa = { fornitore: 'osm', chiave: '' };
renderTutto();
mostra('dashboard');
/* v0.55: prova rapida. Con «?demo» (o «#demo») nell'indirizzo il programma si apre direttamente con i dati
   dimostrativi, senza schermata iniziale e senza collegarsi a Google: il file su Drive non viene toccato. */
const AVVIO_DEMO = (() => {
  const q = new URLSearchParams(location.search),
    h = /^#demo(?:=(\d+))?$/.exec(location.hash);
  if (!q.has('demo') && !h) return 0;
  const v = parseInt(q.has('demo') ? q.get('demo') : h[1], 10);
  return Number.isFinite(v) ? Math.max(20, Math.min(v, 200)) : 70;
})();
(async () => {
  if (AVVIO_DEMO) {
    await caricaDemo(true, AVVIO_DEMO);
    mostra('dashboard');
    toast(
      `Dati dimostrativi aperti dall'indirizzo (${S.persone.length} fratelli): non vengono salvati.`
    );
    return;
  }
  if (cid() && leggiTokSess()) {
    try {
      await avviaGoogle();
    } catch (e) {
      G.stato = 'demo';
      init(false);
      azzeraSessione();
      renderTutto();
      errore(e);
      modaleAccesso();
    }
    return;
  }
  modaleAccesso();
})();
