/* ---- Raccolta dati dai fratelli (v0.45): un solo pannello per inviare e ricevere ---- */
const rdVoce = (id, tit, desc) =>
  `<button class="rdi" id="${id}" type="button"><span class="rdt">${tit}</span><small>${desc}</small></button>`;
function apriRaccoltaDati() {
  const on = raccOk(),
    r = S.impost.racc;
  const stato = () =>
    !on
      ? 'Link online non collegato (facoltativo): le altre modalità funzionano senza alcun programma esterno.'
      : !r.codice
        ? 'Link online collegato. La raccolta non è ancora stata aperta.'
        : raccTesto(r);
  modale(
    `<h2>Raccolta dati dai fratelli</h2>
    <div class="note" style="margin:.4rem 0 .6rem"><svg class="i s"><use href="#i-info"/></svg><span id="rd-st">${esc(stato())}</span></div>
    <h3 class="rdh">Invia</h3>
    <div class="rdl">
      ${rdVoce('rd-msg', 'Messaggio a un fratello', 'Prepara il testo con i campi da compilare, da inviare per WhatsApp, SMS o email.')}
      ${rdVoce('rd-link', 'Copia il link del modulo', 'Pagina web del modulo: si apre da qualsiasi telefono, anche iPhone. Chi compila ti rimanda un file o un testo. Include le istruzioni da inviare e, se vuoi, il tuo numero per aprire la chat.')}
      ${rdVoce('rd-file', 'Scarica il modulo (file)', 'Per chi non riesce ad aprire il link: il file si compila sul telefono e restituisce un file di testo. Include il testo delle istruzioni da inviare prima.')}
      ${on ? rdVoce('rd-onl', 'Raccolta online…', 'Apri o chiudi la raccolta, imposta la scadenza, copia il link: le risposte arrivano da sole.') : rdVoce('rd-inst', 'Collega il link online (facoltativo)…', "Richiede di installare una sola volta un piccolo programma nell'account Google della comunità.")}
    </div>
    <h3 class="rdh">Ricevi</h3>
    <div class="rdl">
      ${rdVoce('rd-inc', 'Incolla una o più risposte…', 'Testo copiato da una chat, da un SMS o da una email: più messaggi insieme sono letti tutti in una volta.')}
      ${rdVoce('rd-imp', 'Importa moduli o chat esportata…', 'File di testo dei moduli compilati oppure esportazione di una chat WhatsApp.')}
      ${on ? rdVoce('rd-ctrl', 'Controlla le risposte online', 'Scarica quelle arrivate e decidi quali accettare o scartare.') : ''}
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
      v('rd-msg', () => apriRichiesta(null));
      v('rd-link', copiaLinkModulo);
      v('rd-file', scaricaModulo);
      v('rd-onl', apriRaccolta);
      v('rd-inst', raccInstalla);
      v('rd-inc', apriIncolla);
      v('rd-imp', () => $('#f-mods').click());
      v('rd-ctrl', () => controllaRisposte());
      if (on)
        raccStato()
          .then(() => {
            const e = $('#rd-st');
            if (e) e.textContent = raccTesto(S.impost.racc);
          })
          .catch(e => {
            const x = $('#rd-st');
            if (x)
              x.textContent =
                'Link online: ' +
                ((e && e.message) || 'non raggiungibile') +
                '. Le altre modalità restano disponibili.';
          });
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
