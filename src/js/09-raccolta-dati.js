/* ---- Raccolta dati dai fratelli (v0.45): un solo pannello per inviare e ricevere ---- */
const rdVoce = (id, tit, desc) =>
  `<button class="rdi" id="${id}" type="button"><span class="rdt">${tit}</span><small>${desc}</small></button>`;
function apriRaccoltaDati() {
  modale(
    `<h2>Raccolta dati dai fratelli</h2>
    <div class="note" style="margin:.4rem 0 .6rem"><svg class="i s"><use href="#i-info"/></svg><span>Una sola via: il modulo. Il fratello lo compila sul telefono e ti rimanda il file di testo o il testo copiato; tu lo carichi qui, controlli e salvi nell'elenco.</span></div>
    <h3 class="rdh">Invia</h3>
    <div class="rdl">
      ${rdVoce('rd-file', 'Scarica il modulo', 'File HTML da inviare al fratello: si compila sul telefono, senza programmi e senza rete. Include il testo delle istruzioni da inviare prima.')}
      ${rdVoce('rd-link', 'Copia il link del modulo', 'Lo stesso modulo come pagina web: utile su iPhone e iPad, dove aprire un file allegato è scomodo.')}
    </div>
    <h3 class="rdh">Ricevi</h3>
    <div class="rdl">
      ${rdVoce('rd-imp', 'Carica il file di testo…', 'Uno o più file di testo dei moduli compilati (anche una chat WhatsApp esportata).')}
      ${rdVoce('rd-inc', 'Incolla il testo…', 'Testo del modulo copiato da una chat, da un SMS o da una email: più risposte insieme sono lette tutte in una volta.')}
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,
    h => {
      const v = (id, fn) => {
        const b = $('#' + id, h);
        if (b)
          b.addEventListener('click', () => {
            chiudiHost();
            fn();
          });
      };
      v('rd-link', copiaLinkModulo);
      v('rd-file', scaricaModulo);
      v('rd-inc', apriIncolla);
      v('rd-imp', () => $('#f-mods').click());
    }
  );
}
$('#f-raccolta').addEventListener('click', apriRaccoltaDati);
$('#f-mods').addEventListener('change', e => {
  const fs = [...e.target.files];
  e.target.value = '';
  importaModuli(fs);
});

/* ---- Promemoria della copia locale (v0.45): una copia sul dispositivo, per non dipendere da Drive ---- */
async function promemoriaCopia() {
  try {
    if (G.stato !== 'google' || G.fitt || !S.persone.length) return;
    const ora = Date.now(),
      rif = LS.g('copiaRif', 0),
      rim = LS.g('copiaRim', 0);
    if (!rif) {
      LS.s('copiaRif', ora);
      return;
    }
    if (ora - rif < 30 * 864e5 || ora < rim) return;
    const gg = Math.floor((ora - rif) / 864e5);
    const r = await chiediScelta(
      "Copia locale dell'elenco",
      `Sono passati ${gg} giorni dall'ultima copia dell'elenco salvata su questo dispositivo. Una copia locale permette di continuare a lavorare anche se Google o Drive non fossero raggiungibili. Scaricarla ora?`,
      [
        ['dopo', 'Più tardi'],
        ['ora', 'Scarica la copia', 'pri']
      ]
    );
    if (r === 'ora') {
      await salvaConNome();
      if (LS.g('copiaRif', 0) === rif) LS.s('copiaRim', ora + 864e5);
    } else LS.s('copiaRim', ora + 7 * 864e5);
  } catch (e) {}
}
