/* ---- Raccolta dati dalle persone (v0.45): un solo pannello per inviare e ricevere ---- */
const rdVoce=(id,tit,desc)=>`<button class="rdi" id="${id}" type="button"><span class="rdt">${tit}</span><small>${desc}</small></button>`;
function apriRaccoltaDati(){
  const on=raccOk(),r=S.impost.racc;
  const stato=()=>!on?'Link online non collegato (facoltativo): le altre modalità funzionano senza alcun programma esterno.':!r.codice?'Link online collegato. La raccolta non è ancora stata aperta.':raccTesto(r);
  modale(`<h2>Raccolta dati dalle persone</h2>
    <div class="note" style="margin:.4rem 0 .6rem"><svg class="i s"><use href="#i-info"/></svg><span id="rd-st">${esc(stato())}</span></div>
    <h3 class="rdh">Invia</h3>
    <div class="rdl">
      ${rdVoce('rd-msg','Messaggio a una persona','Prepara il testo con i campi da compilare, da inviare per WhatsApp, SMS o email.')}
      ${rdVoce('rd-link','Copia il link del modulo','Pagina web del modulo: si apre da qualsiasi telefono, anche iPhone. Chi compila ti rimanda un file o un testo. Include le istruzioni da inviare e, se vuoi, il tuo numero per aprire la chat.')}
      ${rdVoce('rd-file','Scarica il modulo (file)','Per chi non riesce ad aprire il link: il file si compila sul telefono e restituisce un file di testo. Include il testo delle istruzioni da inviare prima.')}
      ${on?rdVoce('rd-onl','Raccolta online…','Apri o chiudi la raccolta, imposta la scadenza, copia il link: le risposte arrivano da sole.'):rdVoce('rd-inst','Collega il link online (facoltativo)…','Richiede di installare una sola volta un piccolo programma nell\'account Google della comunità.')}
    </div>
    <h3 class="rdh">Ricevi</h3>
    <div class="rdl">
      ${rdVoce('rd-inc','Incolla una o più risposte…','Testo copiato da una chat, da un SMS o da una email: più messaggi insieme sono letti tutti in una volta.')}
      ${rdVoce('rd-imp','Importa moduli o chat esportata…','File di testo dei moduli compilati oppure esportazione di una chat WhatsApp.')}
      ${rdVoce('rd-gm','Importa le risposte di Google Moduli…','File Excel o CSV scaricato dal foglio delle risposte.')}
      ${on?rdVoce('rd-ctrl','Controlla le risposte online','Scarica quelle arrivate e decidi quali accettare o scartare.'):''}
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn" data-x="1" type="button">Chiudi</button></div>`,h=>{
    const v=(id,fn)=>{const b=$('#'+id,h);if(b)b.addEventListener('click',()=>{chiudiHost();fn()})};
    v('rd-msg',()=>apriRichiesta(null));v('rd-link',copiaLinkModulo);v('rd-file',scaricaModulo);v('rd-onl',apriRaccolta);v('rd-inst',raccInstalla);
    v('rd-inc',apriIncolla);v('rd-imp',()=>$('#f-mods').click());v('rd-gm',()=>$('#f-gm').click());v('rd-ctrl',()=>controllaRisposte());
    if(on)raccStato().then(()=>{const e=$('#rd-st');if(e)e.textContent=raccTesto(S.impost.racc)}).catch(e=>{const x=$('#rd-st');if(x)x.textContent='Link online: '+(e&&e.message||'non raggiungibile')+'. Le altre modalità restano disponibili.'})})}
$('#f-raccolta').addEventListener('click',apriRaccoltaDati);
$('#f-mods').addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';importaModuli(fs)});
$('#f-gm').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';importaGoogleModuli(f)});

/* ---- Importazione delle risposte di Google Moduli (v0.45): ogni riga diventa un modulo compilato ---- */
const GM_CAMPI=[['ts',/^(informazioni cronologiche|timestamp|data e ora|data ora)/],
  ['conCog',/(coniuge|moglie|marito).*cognome|cognome.*(coniuge|moglie|marito)/],
  ['conTel',/(coniuge|moglie|marito).*(telefon|cellulare|cell\b)|(telefon|cellulare|cell\b).*(coniuge|moglie|marito)/],
  ['conNas',/(coniuge|moglie|marito).*(nascita|nato|nata)|(nascita|nato|nata).*(coniuge|moglie|marito)/],
  ['conNome',/coniuge|moglie|marito/],
  ['cog',/^cognome/],['nome',/^nome/],['sesso',/^sesso/],['tel',/^(telefono|cellulare|cell\b)/],['nas',/^(data di nascita|nascita|nato|nata)/],
  ['ind',/^(indirizzo|via|residenza)/],['figli',/^figli/],['casa',/^casa/],['auto',/^(auto|macchina)/]];
function gmTesti(righe){righe=(righe||[]).map(r=>(r||[]).map(x=>x==null?'':String(x)));let hi=-1,mp=null;
  for(let i=0;i<Math.min(righe.length,6);i++){const m={};righe[i].forEach((h,j)=>{const n=nrm(h);if(!n)return;for(const [k,re] of GM_CAMPI){if(re.test(n)){if(!(k in m))m[k]=j;return}}});
    if(m.nome!=null&&m.cog!=null&&Object.keys(m).length>=3){hi=i;mp=m;break}}
  if(hi<0)return {errore:'Il file non sembra l\'esportazione delle risposte di Google Moduli: nell\'intestazione servono almeno le colonne «Nome» e «Cognome».'};
  const T=(r,k)=>mp[k]==null?'':String(r[mp[k]]==null?'':r[mp[k]]).replace(/\s*[\r\n]+\s*/g,', ').replace(/\s+/g,' ').trim();
  const dt=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);return m?`${m[3]}/${m[2]}/${m[1]}`:s};
  const sn=s=>/^\s*(s|sì|si|yes|y|x|1|true|vero)(\s|$)/i.test(s)?'sì':/^\s*(n|no|false|falso|0)(\s|$)/i.test(s)?'no':'';
  const sx=s=>/^\s*(m|u|uomo|maschio|marito)(\s|$)/i.test(s)?'M':/^\s*(f|d|donna|femmina|moglie)(\s|$)/i.test(s)?'F':'';
  const stamp=(s,n)=>{let a=null,m=/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:\D+(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?)?/.exec(s);
    if(m)a=[m[3],z2(+m[2]),z2(+m[1]),z2(+(m[4]||0)),z2(+(m[5]||0)),z2(+(m[6]||0))];
    else{m=/(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s);if(m)a=[m[1],m[2],m[3],z2(+(m[4]||0)),z2(+(m[5]||0)),z2(+(m[6]||0))]}
    const sq=String(n).padStart(5,'0');return a?`${a[0]}-${a[1]}-${a[2]}T${a[3]}:${a[4]}:${a[5]}.${sq}`:`0000-00-00T00:00:00.${sq}`};
  const out=[];let n=0;
  for(let i=hi+1;i<righe.length;i++){const r=righe[i];if(!r.some(x=>x.trim()))continue;n++;
    const com=`Indirizzo (via, numero, CAP, città): ${T(r,'ind')}\nCasa per i gruppi (sì/no): ${sn(T(r,'casa'))}\nAuto disponibile (sì/no): ${sn(T(r,'auto'))}\nFigli (es. Anna (12/03/2015), Luca (01/07/2018)): ${T(r,'figli')}`;
    const p1={nome:T(r,'nome'),tel:T(r,'tel'),nas:dt(T(r,'nas'))},cog=T(r,'cog');let corpo;
    if(T(r,'conNome')){const s1=sx(T(r,'sesso'))||'M',c={nome:T(r,'conNome'),cog:T(r,'conCog'),tel:T(r,'conTel'),nas:dt(T(r,'conNas'))};
      const mar=s1==='M'?p1:c,mog=s1==='M'?c:p1,cf=s1==='M'?cog:(T(r,'conCog')||cog);
      corpo=`DATI DELLA FAMIGLIA\nCognome della famiglia: ${cf}\n${com}\n\nMARITO\nNome: ${mar.nome}\nTelefono: ${mar.tel}\nData di nascita (gg/mm/aaaa): ${mar.nas}\n\nMOGLIE\nNome: ${mog.nome}\nCognome: ${s1==='M'?c.cog:(T(r,'conCog')?cog:'')}\nTelefono: ${mog.tel}\nData di nascita (gg/mm/aaaa): ${mog.nas}`}
    else corpo=`DATI DELLA CASA\n${com}\n\nDATI PERSONALI\nNome: ${p1.nome}\nCognome: ${cog}\nSesso (M/F): ${sx(T(r,'sesso'))}\nTelefono: ${p1.tel}\nData di nascita (gg/mm/aaaa): ${p1.nas}`;
    out.push(`TESSERACT - RACCOLTA ANAGRAFICA\nModulo: v${MODULO_VER}\nCompilato il: ${stamp(T(r,'ts'),n)}\n\n${corpo}`)}
  if(!out.length)return {errore:'Il file non contiene risposte.'};
  return {testo:out.join('\n\n'),n}}
async function importaGoogleModuli(f){if(!f)return;let righe;
  try{const buf=await f.arrayBuffer();
    if(new Uint8Array(buf.slice(0,2)).join()==='80,75')righe=await xlsxRighe(buf);
    else{let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(x){t=new TextDecoder('windows-1252').decode(buf)}righe=csvParse(t)}}
  catch(x){toast('File non leggibile: '+(x&&x.message||x));return}
  const r=gmTesti(righe);if(r.errore){toast(r.errore);return}
  registra('file',`Letto il file delle risposte di Google Moduli: ${r.n} ${r.n===1?'riga':'righe'}`);
  importaModuli([new File([r.testo],'Google Moduli',{type:'text/plain'})])}

/* ---- Promemoria della copia locale (v0.45): una copia sul dispositivo, per non dipendere da Drive ---- */
async function promemoriaCopia(){
  try{if(G.stato!=='google'||G.fitt||!S.persone.length)return;
    const ora=Date.now(),rif=LS.g('copiaRif',0),rim=LS.g('copiaRim',0);
    if(!rif){LS.s('copiaRif',ora);return}
    if(ora-rif<30*864e5||ora<rim)return;
    const gg=Math.floor((ora-rif)/864e5);
    const r=await chiediScelta('Copia locale dell\'elenco',`Sono passati ${gg} giorni dall'ultima copia dell'elenco salvata su questo dispositivo. Una copia locale permette di continuare a lavorare anche se Google o Drive non fossero raggiungibili. Scaricarla ora?`,[['dopo','Più tardi'],['ora','Scarica la copia','pri']]);
    if(r==='ora'){await salvaConNome();if(LS.g('copiaRif',0)===rif)LS.s('copiaRim',ora+864e5)}
    else LS.s('copiaRim',ora+7*864e5)}catch(e){}}


