/* ---- v0.21: abbinamenti (co-preparazione) ---- */
(function(){
const AB={tipo:'sabato',modo:'fam',vista:'matrice',mesi:36,ord:'alf',ordF:'ult',sel:null};
const MS=30.44*864e5;
const fmtD=d=>d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
const ini=p=>((p.nome||'?')[0]||'?').toUpperCase()+'.';
const NM={get sabato(){return incNome('sab')},get martedi(){return incNome('mar')},get tutti(){return incNome('sab')+' e '+incNome('mar')}};
function voci(){
  const base=S.persone.filter(attiva).slice().sort((a,b)=>((a.cognome||'')+' '+(a.nome||'')).localeCompare((b.cognome||'')+' '+(b.nome||''),'it'));
  if(AB.modo==='per')return base.map(p=>({k:'p'+p.id,l:nomeC(p),c:`${p.cognome} ${ini(p)}`}));
  const m=new Map();base.forEach(p=>{const k=hk(p);if(!m.has(k))m.set(k,[]);m.get(k).push(p)});
  return [...m.entries()].map(([k,ps])=>({k,l:unitLabel(ps.map(p=>p.id)),c:ps.length===2&&ps[0].cognome===ps[1].cognome?`${ps[0].cognome} ${ps.map(ini).join('')}`:ps.map(p=>`${p.cognome} ${ini(p)}`).join(' / ')}))}
function calcola(){
  const fine=new Date();fine.setHours(23,59,59,999);const da=AB.mesi?new Date(Date.now()-AB.mesi*MS):null;
  const tutti=S.eventi.filter(e=>(e.tipo==='sabato'||e.tipo==='martedi')&&(AB.tipo==='tutti'||e.tipo===AB.tipo));
  const key=id=>{const p=S.byId.get(id);return p?(AB.modo==='fam'?hk(p):'p'+id):null};
  const cnt=new Map(),par=new Map(),ult=new Map(),add=(m,k)=>m.set(k,(m.get(k)||0)+1),lista=[];let n=0,esc=0,gr=0,d0=null,d1=null;
  tutti.forEach(e=>{const t=new Date(e.inizio),g=gruppiEvento(e),d=e.inizio.slice(0,10);let st='incluso',mot='';
    if(t>fine){st='escluso';mot='evento futuro'}else if(da&&t<da){st='escluso';mot='fuori dal periodo scelto'}else if(!g.some(x=>x.length)){st='escluso';mot='nessuna composizione dei gruppi riconosciuta';esc++}
    lista.push({e,d,st,mot,np:new Set(g.flat().filter(id=>S.byId.has(id))).size,ng:g.filter(x=>x.length).length});
    if(st!=='incluso')return;
    n++;if(!d0||d<d0)d0=d;if(!d1||d>d1)d1=d;
    g.forEach(x=>{const ks=[...new Set(x.map(key).filter(Boolean))];if(!ks.length)return;gr++;ks.forEach(k=>add(cnt,k));
      for(let a=0;a<ks.length;a++)for(let b=a+1;b<ks.length;b++){const k=ks[a]<ks[b]?ks[a]+'|'+ks[b]:ks[b]+'|'+ks[a];add(par,k);if(!ult.get(k)||ult.get(k)<d)ult.set(k,d)}})});
  return {n,esc,gr,cnt,par,ult,d0,d1,lista}}
const pk2=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const pv=(D,a,b)=>D.par.get(pk2(a,b))||0;
const mesiFa=d=>{const m=Math.floor((Date.now()-new Date(d+'T12:00:00').getTime())/MS);return m<1?'meno di 1 mese fa':m===1?'1 mese fa':m<24?m+' mesi fa':(m/12).toFixed(1).replace('.',',')+' anni fa'};
function matrice(c,D,V){
  const mai=new Map(V.map(v=>[v.k,V.filter(w=>w.k!==v.k&&!pv(D,v.k,w.k)).length])),ord=V.slice();
  if(AB.ord==='mai')ord.sort((a,b)=>mai.get(b.k)-mai.get(a.k)||a.l.localeCompare(b.l,'it'));
  let mx=1;D.par.forEach(v=>{if(v>mx)mx=v});
  let h=`<table class="abt"><thead><tr><th class="ab-c0 ab-r"></th><th class="ab-n" title="Gruppi in cui è presente">Gr.</th><th class="ab-n" title="Fratelli con cui non ha mai preparato">Mai</th>${ord.map(v=>`<th class="ab-h" title="${esc(v.l)}"><span>${esc(v.c)}</span></th>`).join('')}</tr></thead><tbody>`;
  ord.forEach(r=>{const z=mai.get(r.k);h+=`<tr><th class="ab-r" data-k="${esc(r.k)}" title="Dettaglio di ${esc(r.l)}">${esc(r.l)}</th><td class="ab-n">${D.cnt.get(r.k)||0}</td><td class="ab-n${z?' z':''}">${z}</td>`;
    ord.forEach(cl=>{if(cl.k===r.k){h+='<td class="ab-d"></td>';return}
      const n=pv(D,r.k,cl.k);
      h+=n?`<td class="ab-v${n/mx>.55?' hi':''}" style="--p:${Math.round(18+72*n/mx)}%" title="${esc(r.l)} e ${esc(cl.l)}: ${n} ${n===1?'volta':'volte'}, ultima ${mesiFa(D.ult.get(pk2(r.k,cl.k)))}">${n}</td>`:`<td class="ab-0" title="${esc(r.l)} e ${esc(cl.l)}: mai insieme"></td>`});
    h+='</tr>'});
  c.innerHTML=h+'</tbody></table>'}
function fratello(c,D,V){
  const sel=V.find(v=>v.k===AB.sel)||V[0];if(!sel){c.innerHTML='<div class="abv">Nessun fratello attiva.</div>';return}AB.sel=sel.k;
  const li=V.filter(v=>v.k!==sel.k).map(v=>({v,n:pv(D,sel.k,v.k),u:D.ult.get(pk2(sel.k,v.k))||''}));
  const L=(a,b)=>a.v.l.localeCompare(b.v.l,'it');
  li.sort(AB.ordF==='cnt'?(a,b)=>a.n-b.n||a.u.localeCompare(b.u)||L(a,b):AB.ordF==='alf'?L:(a,b)=>a.u.localeCompare(b.u)||a.n-b.n||L(a,b));
  const z=li.filter(x=>!x.n).length;let mx=1;li.forEach(x=>{if(x.n>mx)mx=x.n});
  c.innerHTML=`<div class="abf"><div class="abf-t"><label for="ab-sel">${AB.modo==='fam'?'Famiglia':'Fratello'}</label><select id="ab-sel">${V.map(v=>`<option value="${esc(v.k)}"${v.k===sel.k?' selected':''}>${esc(v.l)}</option>`).join('')}</select><span class="mut">Gruppi: <b>${D.cnt.get(sel.k)||0}</b> · mai insieme a <b>${z}</b> su ${li.length}</span></div>${li.map(x=>`<div class="abr${x.n?'':' z'}"><span class="abn" title="${esc(x.v.l)}">${esc(x.v.l)}</span><span class="abb"><i style="width:${Math.round(100*x.n/mx)}%"></i></span><b>${x.n||'mai'}</b><small class="abu">${x.u?mesiFa(x.u):'—'}</small></div>`).join('')}</div>`}
function controllo(){
  const D=calcola(),rows=D.lista.slice().sort((a,b)=>b.d.localeCompare(a.d)),inc=rows.filter(r=>r.st==='incluso').length;
  modale(`<h2>Controllo dei dati</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin-bottom:.6rem">Eventi di tipo «${NM[AB.tipo]}» presenti nel calendario caricato: <b>${inc}</b> considerati, <b>${rows.length-inc}</b> esclusi. Gli eventi di altro tipo non sono considerati. Un evento senza composizione dei gruppi riconosciuta non produce abbinamenti.</div>
    <div class="cands" style="max-height:52vh;overflow:auto"><table class="abk"><thead><tr><th>Data</th><th>Tipo</th><th>Titolo</th><th>Fratelli</th><th>Gruppi</th><th>Esito</th></tr></thead><tbody>${rows.slice(0,400).map(r=>`<tr><td>${fmtD(r.d)}</td><td>${esc(incTipoNome(r.e.tipo))}</td><td>${esc(r.e.titolo||'')}</td><td>${r.np}</td><td>${r.ng}</td><td${r.st==='incluso'?'':' class="x"'}>${r.st==='incluso'?'Considerato':'Escluso: '+esc(r.mot)}</td></tr>`).join('')}</tbody></table></div>${rows.length>400?'<div class="mut" style="font-size:.78rem;margin-top:.4rem">Sono mostrati i 400 eventi più recenti.</div>':''}
    <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn pri" data-x="1" type="button">Chiudi</button></div>`)}
function rendi(){
  const c=$('#ab-corpo');if(!c)return;const D=calcola(),V=voci();
  [['ab-tipo','tipo'],['ab-modo','modo'],['ab-vista','vista']].forEach(([id,k])=>$$('#'+id+' button').forEach(b=>b.classList.toggle('on',b.dataset.v===AB[k])));
  $('#ab-per').value=String(AB.mesi);
  const oo=AB.vista==='matrice'?[['alf','Ordine alfabetico'],['mai','Più abbinamenti mancanti']]:[['ult','Ultima volta più lontana'],['cnt','Meno volte insieme'],['alf','Ordine alfabetico']],cur=AB.vista==='matrice'?AB.ord:AB.ordF;
  $('#ab-ord').innerHTML=oo.map(([v,t])=>`<option value="${v}"${v===cur?' selected':''}>${t}</option>`).join('');
  const tot=V.length*(V.length-1)/2,set=new Set(V.map(v=>v.k));let pres=0;D.par.forEach((n,k)=>{const [a,b]=k.split('|');if(set.has(a)&&set.has(b))pres++});
  $('#ab-info').innerHTML=D.n?`${D.n} eventi (${NM[AB.tipo]}) dal ${fmtD(D.d0)} al ${fmtD(D.d1)} · ${D.gr} gruppi · coppie ${AB.modo==='fam'?'di famiglie':'di fratelli'} mai abbinate: <b>${tot-pres}</b> su ${tot}${tot?' ('+Math.round(100*(tot-pres)/tot)+'%)':''}${D.esc?` · ${D.esc} eventi senza composizione dei gruppi, esclusi (vedi «Controllo dati»)`:''}`:'';
  if(!S.persone.length){c.innerHTML='<div class="abv">Nessun fratello nell\'elenco: aprire un file o importare un elenco.</div>';return}
  if(!D.n){c.innerHTML=`<div class="abv">Nessun evento con la composizione dei gruppi nel periodo scelto${D.esc?` (${D.esc} eventi senza composizione, esclusi)`:''}. Gli abbinamenti sono ricavati dagli eventi del calendario: occorre aver pubblicato i sorteggi o aver caricato il calendario. «Controllo dati» elenca gli eventi presenti.</div>`;return}
  if(AB.vista==='matrice')matrice(c,D,V);else fratello(c,D,V);abPost()}
const P=$('#p-abbinamenti');
P.addEventListener('click',e=>{
  if(e.target.closest('#ab-ctl')){controllo();return}
  const b=e.target.closest('.seg button');
  if(b){const id=b.parentElement.id;AB[{'ab-tipo':'tipo','ab-modo':'modo','ab-vista':'vista'}[id]]=b.dataset.v;rendi();return}
  const r=e.target.closest('.ab-r[data-k]');if(r){AB.sel=r.dataset.k;AB.vista='fratello';rendi()}});
P.addEventListener('change',e=>{const t=e.target;
  if(t.id==='ab-per'){AB.mesi=+t.value;rendi()}else if(t.id==='ab-ord'){if(AB.vista==='matrice')AB.ord=t.value;else AB.ordF=t.value;rendi()}else if(t.id==='ab-sel'){AB.sel=t.value;rendi()}});
/* ---- v0.30: zoom e barre di scorrimento con maniglie per la matrice ---- */
const ZC=$('#ab-corpo'),ZV=$('#ab-sv'),ZH=$('#ab-sh');
const abKc=()=>AB.k||AB.ka||1;
const abTab=()=>ZC.querySelector('.abt');
function abBars(){const t=abTab(),on=!!t&&AB.vista==='matrice';$('#ab-zoom').hidden=AB.vista!=='matrice';ZV.hidden=ZH.hidden=!on;if(!on)return;
  $('#ab-zp').textContent=Math.round(abKc()*100)+'%';
  [[ZV,true],[ZH,false]].forEach(([bar,v])=>{const th=$('.zth',bar),sz=v?ZC.scrollHeight:ZC.scrollWidth,cl=v?ZC.clientHeight:ZC.clientWidth,tr=v?bar.clientHeight:bar.clientWidth;
    if(sz<=cl+1||!tr){th.style.display='none';return}th.style.display='block';
    const len=Math.max(36,tr*cl/sz),pos=(tr-len)*((v?ZC.scrollTop:ZC.scrollLeft)/(sz-cl));
    if(v){th.style.height=len+'px';th.style.top=pos+'px'}else{th.style.width=len+'px';th.style.left=pos+'px'}})}
function abSetK(k,cx,cy){k=Math.min(3,Math.max(.4,k));const t=abTab(),w=ZC.clientWidth,h=ZC.clientHeight;if(cx==null)cx=w/2;if(cy==null)cy=h/2;
  const fx=t?(ZC.scrollLeft+cx)/ZC.scrollWidth:0,fy=t?(ZC.scrollTop+cy)/ZC.scrollHeight:0;
  AB.k=k;ZC.style.setProperty('--abk',k);
  if(t){ZC.scrollLeft=fx*ZC.scrollWidth-cx;ZC.scrollTop=fy*ZC.scrollHeight-cy}abBars()}
function abMis(){const t=abTab();ZC.style.setProperty('--abk',1);return [t.offsetWidth+18,t.offsetHeight+18]}
function abAuto(){const t=abTab();if(!t||!ZC.clientWidth)return;AB.k=null;const [w1]=abMis();AB.ka=Math.min(2.2,Math.max(1,(ZC.clientWidth-2)/w1));ZC.style.setProperty('--abk',AB.ka);ZC.scrollLeft=0;abBars()}
function abFit(){const t=abTab();if(!t||!ZC.clientWidth)return;const [w1,h1]=abMis();AB.k=Math.min(3,Math.max(.4,Math.min((ZC.clientWidth-2)/w1,(ZC.clientHeight-2)/h1)));ZC.style.setProperty('--abk',AB.k);ZC.scrollLeft=0;ZC.scrollTop=0;abBars()}
function abPost(){if(AB.vista==='matrice'&&abTab()){if(AB.k==null)abAuto();else{ZC.style.setProperty('--abk',AB.k);abBars()}}else abBars()}
function abBarInit(bar,v){const th=$('.zth',bar),pos=e=>v?e.clientY:e.clientX,len=()=>v?th.offsetHeight:th.offsetWidth,trk=()=>v?bar.clientHeight:bar.clientWidth;
  th.addEventListener('pointerdown',e=>{if(e.target.classList.contains('zh'))return;e.preventDefault();th.setPointerCapture(e.pointerId);
    const p0=pos(e),s0=v?ZC.scrollTop:ZC.scrollLeft,tot=v?ZC.scrollHeight-ZC.clientHeight:ZC.scrollWidth-ZC.clientWidth,k=tot/Math.max(1,trk()-len());
    const mv=ev=>{const s=s0+(pos(ev)-p0)*k;if(v)ZC.scrollTop=s;else ZC.scrollLeft=s},up=()=>{th.removeEventListener('pointermove',mv);th.removeEventListener('pointerup',up)};
    th.addEventListener('pointermove',mv);th.addEventListener('pointerup',up)});
  $$('.zh',th).forEach(h=>h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();h.setPointerCapture(e.pointerId);
    const p0=pos(e),k0=abKc(),l0=len(),tr=trk(),fine=h.classList.contains('b');
    const mv=ev=>{const d=pos(ev)-p0,ln=Math.min(tr,Math.max(36,l0+(fine?d:-d)));abSetK(k0*l0/ln)},up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up)};
    h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up)}));
  bar.addEventListener('pointerdown',e=>{if(e.target!==bar)return;const r=bar.getBoundingClientRect(),f=v?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;
    if(v)ZC.scrollTop=f*(ZC.scrollHeight-ZC.clientHeight);else ZC.scrollLeft=f*(ZC.scrollWidth-ZC.clientWidth)})}
abBarInit(ZV,true);abBarInit(ZH,false);
ZC.addEventListener('scroll',abBars);
if(window.ResizeObserver)new ResizeObserver(()=>{if(abTab()&&AB.vista==='matrice'){if(AB.k==null)abAuto();else abBars()}}).observe(ZC);
ZC.addEventListener('wheel',e=>{if(!e.ctrlKey||AB.vista!=='matrice'||!abTab())return;e.preventDefault();const r=ZC.getBoundingClientRect();abSetK(abKc()*Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
const abPt=new Map();let abPz=null;
ZC.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;abPt.set(e.pointerId,[e.clientX,e.clientY]);if(abPt.size===2){const [a,b]=[...abPt.values()];abPz={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,k:abKc()}}});
ZC.addEventListener('pointermove',e=>{if(!abPt.has(e.pointerId))return;abPt.set(e.pointerId,[e.clientX,e.clientY]);if(abPt.size===2&&abPz){const [a,b]=[...abPt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=ZC.getBoundingClientRect();abSetK(abPz.k*d/abPz.d,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top)}});
['pointerup','pointercancel','pointerleave'].forEach(n=>ZC.addEventListener(n,e=>{abPt.delete(e.pointerId);if(abPt.size<2)abPz=null}));
$('#ab-zm').addEventListener('click',()=>abSetK(abKc()/1.2));
$('#ab-zpl').addEventListener('click',()=>abSetK(abKc()*1.2));
$('#ab-zfit').addEventListener('click',abFit);
$('#ab-zp').addEventListener('click',abAuto);
window.__abb={AB,calcola,voci,rendi,pv,controllo,abSetK,abFit,abAuto,abBars};
})();
