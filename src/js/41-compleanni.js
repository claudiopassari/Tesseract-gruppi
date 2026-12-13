/* ================= Compleanni nel calendario (v0.67.6) =================
   Compleanni dei fratelli attivi e dei figli delle famiglie attive, calcolati sul dispositivo dall'Elenco (`compDati`),
   mostrati nella scheda Calendario e nel calendario della serie con colore e simbolo del tipo. Preferenza del dispositivo
   (`LS` `compleanniVista`): fratelli sì, figli no. Gli eventi di compleanno pubblicati (tipo 'compleanno'/'compfiglio',
   chiave `ck`) sostituiscono quelli calcolati dello stesso anno e seguono la stessa preferenza.
   Solo dichiarazioni function e var: il modulo è caricato dopo `30-finale`. */
var CV_CACHE=null;
function compPrefVista(){const p=LS.g('compleanniVista',null)||{};return {fr:p.fr!==false,fi:p.fi===true}}
/* Opzioni della comunità (file dati, v0.67.7): pubblicazione, età, figli. */
function compOpz(){const o=(S.impost&&S.impost.comp)||{};return {pub:o.pub===true,eta:o.eta!==false,figli:o.figli===true}}
function evCompleanno(e){return !!e&&(e.tipo==='compleanno'||e.tipo==='compfiglio')}
function evVisibile(e){if(!evCompleanno(e))return true;const p=compPrefVista();return e.tipo==='compleanno'?p.fr:p.fi}
function compHash(s){let h=0x811c9dc5;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h.toString(32)}
/* Data del compleanno nell'anno y (29 febbraio → 28 negli anni non bisestili). */
function compData(d,y){let dt=new Date(y,d.m-1,d.g,12);if(dt.getMonth()!==d.m-1)dt=new Date(y,d.m-1,d.g-1,12);return ymd(dt)}
/* Persone con compleanno noto: fratelli attivi e figli (un solo elemento per figlio anche con due genitori nell'elenco). */
function compPersone(){const l=[],fig=new Map();
  compDati().forEach(e=>{if(!e.d)return;
    if(e.t==='f'){l.push({t:'f',ck:'f'+e.p.id,pid:e.p.id,nome:String(e.nome||'').trim(),cog:String(e.cog||'').trim(),d:e.d});return}
    const nome=String(e.nome||'').trim(),cog=String(e.cog||'').trim(),k=norm(cog+' '+nome)+'|'+e.d.m+'-'+e.d.g,gs=String(e.genit||'').split(' e ').map(x=>x.trim()).filter(Boolean);
    if(fig.has(k)){const x=fig.get(k);gs.forEach(g=>{if(!x.gen.includes(g))x.gen.push(g)});if(!x.d.a&&e.d.a)x.d=e.d;return}
    const x={t:'c',ck:'c'+compHash(k),nome,cog,d:e.d,gen:gs};fig.set(k,x);l.push(x)});
  /* Titolo abbreviato «Paola R.»; cognome intero se l'abbreviazione coincide con quella di un altro. */
  const ab=x=>norm(x.nome)+'|'+norm(x.cog).charAt(0),n=new Map();l.forEach(x=>n.set(ab(x),(n.get(ab(x))||0)+1));
  l.forEach(x=>{x.breve=x.nome+(x.cog?' '+(n.get(ab(x))>1?x.cog:x.cog.charAt(0).toUpperCase()+'.'):'')});return l}
/* Voce di compleanno per l'anno y: titolo, descrizione (testo semplice), giorno, tipo. */
function compVoce(x,y,opz){opz=opz||compOpz();const eta=opz.eta&&x.d.a?y-x.d.a:null,et=eta!=null&&eta>=0?` (${eta} ${eta===1?'anno':'anni'})`:'';
  const gen=x.t==='c'&&x.gen.length?' di '+x.gen.join(' e '):'';
  return {tipo:x.t==='f'?'compleanno':'compfiglio',ck:x.ck,pid:x.pid,k:compData(x.d,y),titolo:'Compleanno '+x.breve,desc:`${x.nome} ${x.cog}`.trim()+gen+et}}
/* Mappa giorno → voci dell'anno y (con cache sui dati dell'elenco). */
function compAnno(y){const opz=compOpz(),chiave=(typeof DH!=='undefined'?DH.cur:'')+'|'+S.persone.length+'|'+opz.eta;
  if(!CV_CACHE||CV_CACHE.ref!==chiave){CV_CACHE={ref:chiave,anni:new Map(),pers:compPersone()}}
  if(CV_CACHE.anni.has(y))return CV_CACHE.anni.get(y);const M=new Map();
  CV_CACHE.pers.forEach(x=>{const v=compVoce(x,y,opz);if(!M.has(v.k))M.set(v.k,[]);M.get(v.k).push(v)});
  M.forEach(l=>l.sort((a,b)=>(a.tipo==='compfiglio')-(b.tipo==='compfiglio')||a.titolo.localeCompare(b.titolo,'it')));CV_CACHE.anni.set(y,M);return M}
/* Compleanni calcolati da mostrare nel giorno k, secondo la preferenza, esclusi quelli già pubblicati come eventi. */
function compGiornoVis(k){const p=compPrefVista();if(!p.fr&&!p.fi)return [];k=String(k).slice(0,10);const y=+k.slice(0,4);
  const l=(compAnno(y).get(k)||[]).filter(v=>v.tipo==='compleanno'?p.fr:p.fi);if(!l.length)return [];
  const pub=new Set(S.eventi.filter(evCompleanno).map(e=>e.ck+'|'+String(e.inizio).slice(0,4)));
  return l.filter(v=>!pub.has(v.ck+'|'+y)).map(v=>{const st=tipoStile(v.tipo);return Object.assign({},v,{colorId:st.c,sim:st.s})})}
/* Un evento di compleanno pubblicato si apre in sola lettura: è gestito da Tesseract. */
function apriCompleannoEv(e){const p=String(e.ck||'').charAt(0)==='f'?S.byId.get(+String(e.ck).slice(1)):null;
  modale(`<h2>${esc(evTit(e))}</h2><p style="margin:.4rem 0;line-height:1.5"><b>${esc(dataIt(e.inizio))}</b></p><p style="margin:.4rem 0 1rem;line-height:1.5;white-space:pre-line">${esc(e.descrizione||'')}</p>
    <div class="note">${ic('info','s')}<span>Evento gestito da Tesseract: si aggiorna dai dati dell'Elenco con «Verifica e aggiorna…» nelle Impostazioni, riquadro «Calendario della comunità».</span></div>
    <div class="row" style="justify-content:flex-end;margin-top:1rem">${p?'<button class="btn" id="ce-sch" type="button">Apri la scheda</button>':''}<button class="btn pri" data-x="1" type="button">Chiudi</button></div>`,h=>{
    const b=$('#ce-sch',h);if(b)b.addEventListener('click',()=>{chiudiHost();mostra('fratelli');S.selId=p.id;rendiFratelli();rendiDettaglio()})})}
/* Impostazioni: «Calendario: cosa mostrare» */
function compAggImp(){const p=compPrefVista(),a=$('#i-cfr'),b=$('#i-cfi');if(a)a.checked=p.fr;if(b)b.checked=p.fi}
function compCambiaVista(){const a=$('#i-cfr'),b=$('#i-cfi');LS.s('compleanniVista',{fr:!!(a&&a.checked),fi:!!(b&&b.checked)});try{rendiCal()}catch(e){}try{if(serAttiva()&&S.serie&&S.serie.fase==='prog')serieRendi()}catch(e){}}
{const a=$('#i-cfr'),b=$('#i-cfi');compAggImp();if(a)a.addEventListener('change',compCambiaVista);if(b)b.addEventListener('change',compCambiaVista)}
Object.assign(window.__tesseract,{compPersone,compVoce,compAnno,compGiornoVis,compPrefVista,compOpz,evVisibile,evCompleanno,compData});
