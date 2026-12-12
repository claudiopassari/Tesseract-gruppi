/* ---- v0.64: maschera di inserimento rapido ----
   «+ Nuovo» apre una maschera con i campi uno sotto l'altro, nell'ordine del modulo di raccolta anagrafica
   (Famiglia o Singolo). «Salva e nuovo» (Ctrl+Invio) salva, svuota i campi e riparte dal primo, per inserire molti contatti di seguito.
   Ogni salvataggio è una modifica annullabile; la georeferenziazione e il controllo dei doppioni partono dalla modifica dei dati. ---- */
const INS={tipo:LS.g('insTipo','fam')==='sing'?'sing':'fam',n:0,ultimo:'',dup:false,ids:[]};
const INS_IND='Indirizzo (via, numero, CAP, città)',INS_FIGLI='Figli (nome e data di nascita, separati da virgola)';
const INS_CAMPI={
  fam:[['Famiglia',[['fam_cognome','Cognome della famiglia * (quello del marito)'],['indirizzo',INS_IND],['casa','Casa per i gruppi','sn'],['auto','Auto disponibile','sn'],['figli',INS_FIGLI]]],
    ['Marito',[['m_nome','Nome'],['m_tel','Telefono'],['m_nasc','Data di nascita','data']]],
    ['Moglie',[['f_nome','Nome'],['f_cognome','Cognome (solo se diverso)'],['f_tel','Telefono'],['f_nasc','Data di nascita','data']]]],
  sing:[['Dati personali',[['s_nome','Nome *'],['s_cognome','Cognome *'],['s_sesso','Sesso','ses'],['s_tel','Telefono'],['s_nasc','Data di nascita','data']]],
    ['Dati della casa',[['indirizzo',INS_IND],['casa','Casa per i gruppi','sn'],['auto','Auto disponibile','sn'],['figli',INS_FIGLI]]]]};
const INS_COMUNI=['indirizzo','casa','auto','figli'];
function insCampo([k,et,t],v){const id='ins-'+k,val=v==null?'':esc(v);
  if(t==='sn')return `<div class="fld in-c"><label for="${id}">${et}</label><select id="${id}" data-c="${k}"><option value="sì"${v==='no'?'':' selected'}>Sì</option><option value="no"${v==='no'?' selected':''}>No</option></select></div>`;
  if(t==='ses')return `<div class="fld in-c"><label for="${id}">${et}</label><select id="${id}" data-c="${k}"><option value=""${v?'':' selected'}>Non indicato</option><option value="M"${v==='M'?' selected':''}>Maschio</option><option value="F"${v==='F'?' selected':''}>Femmina</option></select></div>`;
  return `<div class="fld in-c"><label for="${id}">${et}</label><input type="text" id="${id}" data-c="${k}"${k==='indirizzo'?' data-ins="1"':''}${t==='data'?' placeholder="gg/mm/aaaa" inputmode="numeric"':''} autocomplete="off" value="${val}"></div>`}
function insDisegna(h,v){v=v||{};$('#ins-body',h).innerHTML=INS_CAMPI[INS.tipo].map(([t,cs])=>`<div class="ins-s"><h3>${t}</h3><div class="ins-g">${cs.map(c=>insCampo(c,v[c[0]])).join('')}</div></div>`).join('');
  $$('#ins-tipo button',h).forEach(b=>{b.classList.toggle('on',b.dataset.t===INS.tipo);b.setAttribute('aria-pressed',String(b.dataset.t===INS.tipo))});
  $('#ins-nota',h).textContent=INS.tipo==='fam'?'Il cognome e almeno un nome (marito o moglie) sono obbligatori; con entrambi i nomi si forma una coppia. Gli altri dati si possono completare dopo.':'Nome e cognome sono obbligatori; gli altri dati si possono completare dopo.'}
function insLeggi(h){const v={};$$('[data-c]',h).forEach(x=>{v[x.dataset.c]=x.value.replace(/\s+/g,' ').trim()});return v}
const insSporca=h=>$$('input[data-c]',h).some(x=>x.value.trim())||$$('select[data-c="s_sesso"]',h).some(x=>x.value);
function insMsg(h,t){const e=$('#ins-e',h);e.hidden=!t;e.textContent=t||''}
function insAggiorna(h){const c=$('#ins-c',h);c.textContent=INS.n?`Inseriti in questa serie: ${INS.n} · ultimo: ${INS.ultimo}`:''}
/* Dopo l'ultimo salvataggio o alla chiusura: la lista mostra l'ultima persona inserita. */
function insFine(){const h=$('#host');h.onkeydown=null;chiudiHost();
  if(!INS.ids.length)return;const id=INS.ids[INS.ids.length-1];INS.ids=[];INS.n=0;INS.ultimo='';
  azzeraFiltri();if(!S.byId.has(id))return;S.selId=id;rendiFratelli();rendiDettaglio();
  const r=$(`#f-tab tr[data-id="${id}"]`);if(r)r.scrollIntoView({block:'center'});if(innerWidth<=1000)pannelloOv(true);else if($('#split-fr').classList.contains('coll'))comprimi(false)}
/* Salva: true se salvato. nuovo: svuota i campi e riparte dal primo. */
function insSalva(h,nuovo){const v=insLeggi(h),campo=k=>$(`[data-c="${k}"]`,h);let spec;
  if(INS.tipo==='fam'){
    if(!v.fam_cognome){insMsg(h,'Il cognome della famiglia è obbligatorio.');campo('fam_cognome').focus();return false}
    if(!v.m_nome&&!v.f_nome){insMsg(h,'Indica almeno il nome del marito o della moglie.');campo('m_nome').focus();return false}
    spec=[];if(v.m_nome)spec.push({nome:v.m_nome,cognome:v.fam_cognome,sesso:'M',tel:v.m_tel,nasc:v.m_nasc,pre:'m'});
    if(v.f_nome)spec.push({nome:v.f_nome,cognome:v.f_cognome||v.fam_cognome,sesso:'F',tel:v.f_tel,nasc:v.f_nasc,pre:'f'})}
  else{if(!v.s_nome||!v.s_cognome){insMsg(h,'Nome e cognome sono entrambi obbligatori.');campo(v.s_nome?'s_cognome':'s_nome').focus();return false}
    spec=[{nome:v.s_nome,cognome:v.s_cognome,sesso:v.s_sesso,tel:v.s_tel,nasc:v.s_nasc,pre:'s'}]}
  for(const x of spec){if(x.nasc){const n=tbNorm('nasc',x.nasc);if(n.err){insMsg(h,n.err);campo(x.pre+'_nasc').focus();return false}x.nasc=n.v}}
  const ex=spec.map(x=>S.persone.find(q=>norm(q.nome)===norm(x.nome)&&norm(q.cognome)===norm(x.cognome))).find(Boolean);
  if(ex&&!INS.dup){INS.dup=true;insMsg(h,'Esiste già una persona con questo nome e cognome: '+nomeC(ex)+'. Premi di nuovo «Salva» per inserirla comunque.');return false}
  INS.dup=false;insMsg(h,'');
  const gi=campo('indirizzo'),geo=gi&&gi._geo&&gi._geo.t===v.indirizzo?gi._geo:null,ps=[];
  spec.forEach(x=>{const p=normP({id:nuovoId(),nome:x.nome,cognome:x.cognome,sesso:x.sesso,tel:x.tel,nasc:x.nasc,indirizzo:v.indirizzo||'',figli:v.figli||'',casa:v.casa!=='no',auto:v.auto!=='no',lat:geo?geo.lat:null,lng:geo?geo.lng:null});S.persone.push(p);ps.push(p)});
  if(ps.length===2){const c=nuovaCoppia();ps.forEach(p=>{p.coppiaId=c})}
  riindicizza();sincronizzaCoppie();ordina();riindicizza();
  const et=ps.map(nomeC).join(' e ');modificato(`Inserimento rapido: ${et}`);
  INS.n++;INS.ultimo=et;INS.ids.push(ps[0].id);S.selId=ps[0].id;rendiFratelli();
  if(nuovo){insDisegna(h,{});insAggiorna(h);const p=$('[data-c]',h);if(p)p.focus();toast(`Inserito: ${et}.`)}
  return true}
function insAnnulla(h){if(insSporca(h)&&!INS.chiedi){INS.chiedi=true;insMsg(h,'Ci sono dati non salvati. Premi di nuovo «Annulla» (o Esc) per chiudere senza salvarli.');return}INS.chiedi=false;insFine()}
function apriInserimento(){INS.dup=false;INS.chiedi=false;INS.n=0;INS.ultimo='';INS.ids=[];
  modale(`<div class="ins-w" id="ins-w"><h2>Nuova persona</h2>
    <div class="seg" id="ins-tipo" role="group" aria-label="Tipo di scheda"><button type="button" data-t="fam" title="Marito e moglie in una scheda, con indirizzo e figli in comune">Famiglia</button><button type="button" data-t="sing" title="Una sola persona">Singolo</button></div>
    <div class="mut" id="ins-nota" style="font-size:.8rem;margin:.4rem 0 .6rem"></div>
    <div id="ins-body"></div>
    <div class="note" id="ins-e" hidden></div>
    <div class="mut" id="ins-c" style="font-size:.82rem;margin:.4rem 0"></div>
    <div class="row" style="justify-content:flex-end;flex-wrap:wrap;gap:.4rem"><button class="btn" id="ins-x" type="button" title="Chiude la maschera (Esc)">Annulla</button><button class="btn" id="ins-sn" type="button" title="Salva, svuota i campi e riparte dal primo (Ctrl+Invio)">Salva e nuovo</button><button class="btn pri" id="ins-ok" type="button" title="Salva e chiude la maschera">Salva</button></div></div>`,h=>{
    insDisegna(h,{});insAggiorna(h);const p=$('[data-c]',h);if(p)p.focus();
    $('#ins-tipo',h).addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b||b.dataset.t===INS.tipo)return;const v=insLeggi(h),c={};INS_COMUNI.forEach(k=>{if(v[k]!=null)c[k]=v[k]});if(v.fam_cognome&&!v.s_cognome)c.s_cognome=v.fam_cognome;if(v.s_cognome&&!v.fam_cognome)c.fam_cognome=v.s_cognome;
      INS.tipo=b.dataset.t;LS.s('insTipo',INS.tipo);INS.dup=false;insMsg(h,'');insDisegna(h,c)});
    $('#ins-ok',h).addEventListener('click',()=>{if(insSalva(h,false))insFine()});
    $('#ins-sn',h).addEventListener('click',()=>insSalva(h,true));
    $('#ins-x',h).addEventListener('click',()=>insAnnulla(h));
    h.addEventListener('input',e=>{if(e.target.closest('#ins-w')&&INS.dup){INS.dup=false;insMsg(h,'')}});
    h.onkeydown=e=>{if(!$('#ins-w',h)){h.onkeydown=null;return}
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();insAnnulla(h);return}
      if(e.key!=='Enter'||e.target.closest('button'))return;e.preventDefault();
      if(e.ctrlKey||e.metaKey){insSalva(h,true);return}
      const cs=$$('[data-c]',h),i=cs.indexOf(e.target);if(i<0)return;
      if(i<cs.length-1)cs[i+1].focus();else insSalva(h,true)}},true)}
$('#f-nuovo').addEventListener('click',apriInserimento);
Object.assign(window.__tesseract,{INS,apriInserimento,insSalva,insLeggi});
