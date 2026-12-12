/* ---- Lavagna: rendering ---- */
const bEl=m=>$(m==='sab'?'#b-sab':'#b-mar');
function colsMar(el,n){const fs=parseFloat(getComputedStyle(document.documentElement).fontSize)||15,w=el.clientWidth||0;
  if(!w)return Math.max(1,Math.min(3,Math.ceil(n/2)));const mw=15.5*fs,g=.7*fs,mx=Math.max(1,Math.floor((w+g)/(mw+g)));return Math.max(1,Math.min(Math.ceil(n/2),mx))}
const nomeCont=(m,b,ci)=>ci===b.cont.length-1?(m==='sab'?'Disponibili':'Esclusi dal sorteggio'):(m==='sab'?'Gruppo estratto':`Gruppo ${ci+1}`);
function avvisi(c){const o=parMar(),w=[];if(!c.unita.length)return w;const us=c.unita.map(info).filter(x=>!(o.rari&&x.raro));
  if(o.casa){if(!us.some(x=>x.casa))w.push('nessuna casa');if(!us.some(x=>x.auto))w.push('nessuna auto')}
  if(o.cant&&!us.some(x=>x.cant))w.push('nessun cantore');
  if(c.resp==null)w.push('nessun referente');else{const u=c.unita.find(x=>uk(x)===c.resp);if(u){if(o.rc&&u.length<2)w.push('referente non in coppia');if(o.idon&&!info(u).idon)w.push('referente non idoneo')}}
  return w}
function avvisiSab(c){const o=parSab(),w=[];if(!c.unita.length)return w;const us=c.unita.map(info);
  if(o.casa){if(!us.some(x=>x.casa))w.push('nessuna casa');if(!us.some(x=>x.auto))w.push('nessuna auto')}
  if(o.cant&&!us.some(x=>x.cant))w.push('nessun cantore');if(o.rc||o.idon){const u=c.unita.find(x=>uk(x)===c.resp)||c.unita[0];if(u){if(o.rc&&u.length<2)w.push('referente non in coppia');if(o.idon&&!info(u).idon)w.push('referente non idoneo')}}return w}
const MULTI=new Set();
function chipHTML(m,ci,ui,u,c,pool){
  const ps=upers(u),key=uk(u),lock=S.lock.has(key),isR=c.resp===key,n=m==='sab'&&mostraCont&&AVANZ?cont(ps[0]):null;
  return `<div class="uchip${S.sel&&S.sel.mode===m&&S.sel.key===key?' selc':''}${MULTI.has(key)?' msel':''}${isR&&!pool?' isr':''}" data-mode="${m}" data-ci="${ci}" data-ui="${ui}" data-key="${key}" title="${esc(unitLabel(u))}" data-t="${esc(unitLabel(u).toLowerCase())}"><span class="grip" title="Trascina">${ic('grip')}</span><span class="av c${colH(hk(ps[0]))}">${iniz(ps[0])}</span><span class="un"><b>${esc(unitLabel(u))}${isR&&!pool?'<span class="rtag">ref.</span>':''}${n!=null?`<span class="cn" title="Preparazioni nel periodo">· ${n}</span>`:''}</b><small>${pool&&motivoPool(u,m)?`<span class="why">${esc(motivoPool(u,m))}</span>`:''}${badgeU(u)}</small></span><span class="acts" style="display:flex">${!pool&&(m==='mar'||c.resp!=null)?`<button class="ib${isR?' on':''}" data-act="resp" title="Referente del gruppo">${ic('star')}</button>`:''}${pool?'':`<button class="ib${lock?' on':''}" data-act="lock" title="Blocca nel gruppo">${ic('lock')}</button>`}</span></div>`}
function colHTML(m,b,ci){
  const c=b.cont[ci],pool=ci===b.cont.length-1,ps=c.unita.flat().map(P);
  let meta='';
  if(!pool){const cs=c.unita.filter(u=>u.some(i=>P(i).casa)).length,au=c.unita.filter(u=>u.some(i=>P(i).auto)).length,cn=ps.filter(eCant).length;
    meta=`<span class="mt">Case ${cs}</span><span class="mt">Auto ${au}</span><span class="mt">Cantori ${cn}</span>`+(m==='mar'&&parMar().liv&&ps.length?`<span class="mt">Frequenza ${(ps.reduce((s,p)=>s+(p.livello||3),0)/ps.length).toFixed(1)}</span>`:'')+(m==='mar'?avvisi(c):avvisiSab(c)).map(w=>`<span class="mt w">${w}</span>`).join('')}
  return `<section class="col ${pool?'p':'c'+(ci%6)}${pool&&m==='mar'?' esc':''}" data-cont="${ci}" data-mode="${m}"><header><b>${nomeCont(m,b,ci)}</b><span>${ps.length} fratelli</span></header>${pool&&c.unita.length>6?'<input class="pq" type="text" placeholder="Cerca nell\'elenco">':''}<div class="meta">${meta}</div><div class="cl">${c.unita.map((u,ui)=>chipHTML(m,ci,ui,u,c,pool)).join('')||'<div class="mut" style="font-size:.8rem;padding:.5rem .2rem">Nessuno</div>'}</div></section>`}
function rendiBoard(m){
  const b=S.board[m],el=bEl(m);if(b&&(m==='mar'||(b.par&&b.par.rsp)))sincResp(b);
  if(!b){el.innerHTML=`<div class="card vuoto">${ic('shuffle')}Nessun sorteggio effettuato.<br><span style="font-size:.85rem">Imposta i parametri e premi «Sorteggia» (F9).</span></div>`;stato();return}
  if(m==='sab'){const tot=b.cont[0].unita.flat().length,o=b.par,fuori=o&&(tot<o.dim-o.tol||tot>o.dim+o.tol),ix=indiceCas(b);
    const se=S.serie;if(se.b[se.i]){se.b[se.i].board=b;se.b[se.i].hist=S.hist.sab}
    const str=se.b.length>1?`<div class="serie" role="tablist" aria-label="Sorteggi della serie">${se.b.map((e,i)=>`<button class="chip${i===se.i?' on':''}" data-si="${i}" type="button" role="tab" aria-selected="${i===se.i}">${i+1} · ${dCorta(e.data)}${e.board&&e.board.eventoId&&S.eventi.some(x=>x.id===e.board.eventoId)?' ✓':''}</button>`).join('')}</div>`:'';
    el.innerHTML=str+`<div class="sabgrid">${colHTML(m,b,0)}${colHTML(m,b,1)}</div><div class="mut bsum" style="font-size:.8rem;margin-top:.6rem">Fratelli nel gruppo: <b style="color:${fuori?'var(--acc)':'var(--ink)'}">${tot}</b>${o?` (obiettivo ${o.dim} ± ${o.tol})`:''}${fuori?' · fuori tolleranza':''}${msgHtml(b)}${AVANZ?` · Indice di casualità: <b style="color:var(--ink)" title="0 = gruppo scelto interamente per priorità; 100 = equivalente a un'estrazione senza priorità">${ix==null?'—':ix}</b>`:''}</div>`}
  else{const se=S.serieM;if(se.b[se.i]){se.b[se.i].board=b;se.b[se.i].hist=S.hist.mar}
    const str=se.b.length>1?`<div class="serie" role="tablist" aria-label="Distribuzioni della serie">${se.b.map((e,i)=>`<button class="chip${i===se.i?' on':''}" data-si="${i}" type="button" role="tab" aria-selected="${i===se.i}">${i+1} · ${dCorta(e.data)}${e.board&&e.board.eventoId&&S.eventi.some(x=>x.id===e.board.eventoId)?' ✓':''}</button>`).join('')}</div>`:'';
    const n=b.cont.length-1,sz=b.cont.slice(0,-1).map(c=>c.unita.flat().length),reg=b.cont.slice(0,-1).filter(c=>!avvisi(c).length).length,esn=b.cont[n].unita.flat().length,nc=colsMar(el,n);
    el.innerHTML=str+`<div class="mut bsum" style="font-size:.82rem;margin-bottom:.6rem">Gruppi: <b style="color:var(--ink)">${n}</b> · Fratelli assegnati: <b style="color:var(--ink)">${sz.reduce((a,x)=>a+x,0)}</b> · Dimensioni: <b style="color:var(--ink)">${sz.length?Math.min(...sz)+'–'+Math.max(...sz):'—'}</b> · Gruppi in regola: <b style="color:${reg===n?'var(--ink)':'var(--acc)'}">${reg}/${n}</b> · Esclusi dal sorteggio: <b style="color:var(--ink)">${esn}</b>${msgHtml(b)}</div><div class="margrid" style="--nc:${nc}">${b.cont.slice(0,-1).map((_,i)=>colHTML(m,b,i)).join('')}</div>${colHTML(m,b,n)}`}
  stato();requestAnimationFrame(updSB);
}
function stato(){const m=S.mode,b=S.board[m],h=S.hist[m];$('#b-undo').disabled=!h.u.length;$('#b-redo').disabled=!h.r.length;$('#b-sost').disabled=!b;$('#b-cal').disabled=!b;$('#b-copia').disabled=!b;$('#b-cal .t').textContent=SERX(m).b.length>1?`Inserisci i ${SERX(m).b.length} sorteggi nel calendario`:b&&b.eventoId?'Aggiorna evento nel calendario':'Inserisci nel calendario'}
/* ---- Lavagna: modifiche ---- */
function snap(m){const h=S.hist[m];h.u.push(JSON.stringify(S.board[m]));if(h.u.length>80)h.u.shift();h.r=[]}
function annulla(m){const h=S.hist[m];if(!h.u.length)return;const old=S.board[m];h.r.push(JSON.stringify(old));S.board[m]=JSON.parse(h.u.pop());S.board[m].reg=old.reg;S.board[m].eventoId=old.eventoId;rendiBoard(m)}
function ripeti(m){const h=S.hist[m];if(!h.r.length)return;const old=S.board[m];h.u.push(JSON.stringify(old));S.board[m]=JSON.parse(h.r.pop());S.board[m].reg=old.reg;S.board[m].eventoId=old.eventoId;rendiBoard(m)}
function trova(m,key){const b=S.board[m];if(!b)return null;for(let ci=0;ci<b.cont.length;ci++){const ui=b.cont[ci].unita.findIndex(u=>uk(u)===key);if(ui>=0)return [ci,ui]}return null}
function muoviMolti(m,keys,cj){const b=S.board[m];snap(m);let n=0;
  keys.forEach(k=>{const p=trova(m,k);if(!p||p[0]===cj)return;const u=b.cont[p[0]].unita.splice(p[1],1)[0];if(b.cont[p[0]].resp===uk(u))b.cont[p[0]].resp=null;b.cont[cj].unita.push(u);if(cj===b.cont.length-1)S.lock.delete(uk(u));n++});
  MULTI.clear();rendiBoard(m);if(n)toast(n+' elementi spostati.')}
function muovi(m,ci,ui,cj){const b=S.board[m];snap(m);const u=b.cont[ci].unita.splice(ui,1)[0];if(b.cont[ci].resp===uk(u))b.cont[ci].resp=null;b.cont[cj].unita.push(u);if(cj===b.cont.length-1)S.lock.delete(uk(u));rendiBoard(m)}
function scambia(m,ci,ui,cj,uj){if(ci===cj&&ui===uj)return;const b=S.board[m];snap(m);const A=b.cont[ci].unita[ui],B=b.cont[cj].unita[uj];b.cont[ci].unita[ui]=B;b.cont[cj].unita[uj]=A;
  if(b.cont[ci].resp===uk(A))b.cont[ci].resp=uk(B);if(b.cont[cj].resp===uk(B)&&ci!==cj)b.cont[cj].resp=uk(A);
  [A,B].forEach(u=>{const p=trova(m,uk(u));if(p&&p[0]===b.cont.length-1)S.lock.delete(uk(u))});rendiBoard(m)}
function impostaResp(m,ci,key){const b=S.board[m],c=b.cont[ci],i=c.unita.findIndex(u=>uk(u)===key);if(i<=0)return;snap(m);c.unita.unshift(c.unita.splice(i,1)[0]);rendiBoard(m)}
function blocca(key){S.lock.has(key)?S.lock.delete(key):S.lock.add(key);rendiBoard(S.mode)}
/* ---- Trascinamento e menu ---- */
function iniziaDrag(e,chip){
  if(e.button!==0)return;if(e.pointerType==='touch'&&!e.target.closest('.grip'))return;
  const m=chip.dataset.mode,ci=+chip.dataset.ci,ui=+chip.dataset.ui,key=+chip.dataset.key,x0=e.clientX,y0=e.clientY;
  let drag=false,ghost=null;
  const hit=(x,y)=>document.elementFromPoint(x,y);
  const evid=t=>{$$('.over').forEach(n=>n.classList.remove('over'));const tc=t&&t.closest('.uchip'),col=t&&t.closest('.col');if(tc&&tc!==chip)tc.classList.add('over');else if(col)col.classList.add('over')};
  const mv=ev=>{if(!drag&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>6){drag=true;document.body.classList.add('dragging-on');ghost=chip.cloneNode(true);ghost.classList.add('ghost');ghost.style.width=chip.offsetWidth+'px';document.body.appendChild(ghost);chip.classList.add('dragging')}
    if(drag){ghost.style.transform=`translate(${ev.clientX+10}px,${ev.clientY+10}px)`;evid(hit(ev.clientX,ev.clientY))}};
  const fine=ev=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',fine);window.removeEventListener('pointercancel',fine);
    $$('.over').forEach(n=>n.classList.remove('over'));chip.classList.remove('dragging');document.body.classList.remove('dragging-on');
    if(ghost)ghost.remove();
    if(ev.type==='pointercancel')return;
    if(!drag){if(e.ctrlKey||e.shiftKey||e.metaKey){MULTI.has(key)?MULTI.delete(key):MULTI.add(key);rendiBoard(m);return}apriMenu(chip,m,key);return}
    const t=hit(ev.clientX,ev.clientY),tc=t&&t.closest('.uchip'),col=t&&t.closest('.col');
    if(tc&&tc!==chip&&tc.dataset.mode===m)scambia(m,ci,ui,+tc.dataset.ci,+tc.dataset.ui);
    else if(col&&col.dataset.mode===m&&(MULTI.has(key)&&MULTI.size>1?true:+col.dataset.cont!==ci)){if(MULTI.has(key)&&MULTI.size>1)muoviMolti(m,[...MULTI],+col.dataset.cont);else muovi(m,ci,ui,+col.dataset.cont)}};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',fine);window.addEventListener('pointercancel',fine);
  if(e.pointerType!=='touch')e.preventDefault();
}
function chiudiPop(){const p=$('#pop');if(p)p.remove()}
function apriMenu(chip,m,key){
  chiudiPop();S.sel={mode:m,key};$$('.uchip').forEach(c=>c.classList.toggle('selc',+c.dataset.key===key&&c.dataset.mode===m));
  const b=S.board[m],pos=trova(m,key);if(!pos)return;const [ci,ui]=pos,pool=ci===b.cont.length-1,last=b.cont.length-1;
  const it=(t,a,ic_)=>`<button data-a="${a}">${ic_?ic(ic_,'s'):''}${t}</button>`;
  let h=`<div class="t">${esc(unitLabel(b.cont[ci].unita[ui]))}</div>`;
  if(m==='mar'&&!pool&&b.cont[ci].resp!==key)h+=it('Imposta come referente','resp','star');
  h+=it('Sostituisci con… <kbd class="k">F7</kbd>','sost','swap');
  if(!pool)h+=it(S.lock.has(key)?'Sblocca':'Blocca nel gruppo','lock','lock');
  h+=it(MULTI.has(key)?'Togli dalla selezione':'Aggiungi alla selezione','msel','users');if(MULTI.size)h+=it('Azzera la selezione ('+MULTI.size+')','mclr');
  h+='<hr><div class="t">Sposta in'+(MULTI.size>1&&MULTI.has(key)?' ('+MULTI.size+' selezionati)':'')+'</div>';
  b.cont.forEach((c,j)=>{if(j!==ci||(MULTI.size>1&&MULTI.has(key)))h+=`<button data-a="mv" data-j="${j}">${j===last?(m==='sab'?'Disponibili (rimuovi dal gruppo)':'Non assegnati'):(m==='sab'?'Gruppo estratto':'Gruppo '+(j+1))}</button>`});
  const p=document.createElement('div');p.className='pop';p.id='pop';p.innerHTML=h;document.body.appendChild(p);
  const r=chip.getBoundingClientRect();let top=r.bottom+4,left=r.left;
  if(top+p.offsetHeight>innerHeight-8)top=Math.max(8,r.top-p.offsetHeight-4);if(left+p.offsetWidth>innerWidth-8)left=innerWidth-p.offsetWidth-8;
  p.style.top=top+'px';p.style.left=Math.max(8,left)+'px';
  p.addEventListener('click',ev=>{const bt=ev.target.closest('button');if(!bt)return;const a=bt.dataset.a;chiudiPop();
    if(a==='resp')impostaResp(m,ci,key);else if(a==='sost')apriSostituisci();else if(a==='lock')blocca(key);else if(a==='msel'){MULTI.has(key)?MULTI.delete(key):MULTI.add(key);rendiBoard(m)}else if(a==='mclr'){MULTI.clear();rendiBoard(m)}else if(a==='mv'){if(MULTI.size>1&&MULTI.has(key))muoviMolti(m,[...MULTI],+bt.dataset.j);else{const q=trova(m,key);if(q)muovi(m,q[0],q[1],+bt.dataset.j)}}});
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.pop')&&!e.target.closest('.uchip'))chiudiPop()});
function apriSostituisci(){
  const m=S.mode,b=S.board[m];if(!b||!S.sel||S.sel.mode!==m){toast('Seleziona prima un fratello toccandola.');return}
  const pos=trova(m,S.sel.key);if(!pos){toast('Seleziona prima un fratello toccandola.');return}
  const [ci,ui]=pos,cur=b.cont[ci].unita[ui];
  const cands=[];b.cont.forEach((c,cj)=>c.unita.forEach((u,uj)=>{if(!(cj===ci&&uj===ui))cands.push({cj,uj,u,n:nomeCont(m,b,cj)})}));
  const lista=q=>cands.filter(c=>unitLabel(c.u).toLowerCase().includes(q)).slice(0,60).map((c,i)=>`<button class="cand" data-i="${cands.indexOf(c)}"><span class="av c${colH(hk(P(c.u[0])))}" style="width:1.8rem;height:1.8rem;font-size:.62rem">${iniz(P(c.u[0]))}</span><span>${esc(unitLabel(c.u))}</span><small>${esc(c.n)}</small></button>`).join('')||'<div class="vuoto">Nessun risultato.</div>';
  modale(`<h2>Sostituisci</h2><div class="mut" style="font-size:.88rem">Sostituire <b style="color:var(--ink)">${esc(unitLabel(cur))}</b> con:</div><div class="srch" style="margin-top:.7rem"><input type="text" id="sq" placeholder="Cerca per nome" autofocus></div><div class="cands" id="sl">${lista('')}</div><div class="row" style="margin-top:.8rem;justify-content:flex-end"><button class="btn" data-x="1" type="button">Annulla</button></div>`,host=>{
    $('#sq',host).addEventListener('input',e=>{$('#sl',host).innerHTML=lista(e.target.value.toLowerCase())});
    $('#sl',host).addEventListener('click',e=>{const bt=e.target.closest('.cand');if(!bt)return;const c=cands[+bt.dataset.i];chiudiHost();scambia(m,ci,ui,c.cj,c.uj)})});
}
/* ---- Eventi sulla lavagna ---- */
['sab','mar'].forEach(m=>{const el=bEl(m);
  el.addEventListener('pointerdown',e=>{const chip=e.target.closest('.uchip');if(!chip||e.target.closest('.ib'))return;iniziaDrag(e,chip)});
  el.addEventListener('click',e=>{const b=e.target.closest('.ib');if(!b)return;const chip=b.closest('.uchip'),key=+chip.dataset.key,ci=+chip.dataset.ci;if(b.dataset.act==='resp')impostaResp(m,ci,key);else if(b.dataset.act==='lock')blocca(key)});
  el.addEventListener('input',e=>{const q=e.target.closest('.pq');if(!q)return;const v=q.value.toLowerCase();$$('.col.p .uchip',el).forEach(c=>{c.hidden=!c.dataset.t.includes(v)})})});
$('#s-eq').addEventListener('input',e=>{$('#s-eqv').textContent=e.target.value+'%'});
const txtMesi=m=>m<24?m+' mesi':(m/12===1?'1 anno':(m/12)+' anni');
let mostraCont=LS.g('mostraCont',true)!==false;
function aggFin(){$$('#s-per button').forEach(b=>b.classList.toggle('on',+b.dataset.m===S.impost.mesi));$('#s-mc').checked=mostraCont}
$('#s-per').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.impost.mesi=+b.dataset.m;salvaImp();aggFin();rendiFratelli();rendiDettaglio();rendiBoard('sab');if(G.stato==='google')caricaStorico().catch(()=>{})});
$('#s-mc').addEventListener('change',e=>{mostraCont=e.target.checked;LS.s('mostraCont',mostraCont);rendiBoard('sab')});
function aggMar(){const modo=$('#m-modo .on').dataset.v;$('#m-nl').textContent=modo==='n'?'Numero di gruppi':'Fratelli per gruppo';aggRiep();if(S.board.mar)rendiBoard('mar')}
$('#m-modo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#m-modo button').forEach(x=>x.classList.toggle('on',x===b));aggMar()});
['#m-casa','#m-rc','#m-cant'].forEach(s=>$(s).addEventListener('change',aggMar));
[['s-unite','m-unite'],['s-rari','m-rari'],['s-car','m-car'],['s-flag','m-flag'],['s-casa','m-casa'],['s-cant','m-cant'],['s-rc','m-rc'],['s-idon','m-idon']].forEach(([a,b])=>{
  $('#'+a).addEventListener('change',e=>{$('#'+b).checked=e.target.checked;aggMar()});
  $('#'+b).addEventListener('change',e=>{$('#'+a).checked=e.target.checked})});
$('#srt-mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;impostaModo(b.dataset.m)});
function impostaModo(m){S.mode=m;MULTI.clear();chiudiPop();$$('#srt-mode button').forEach(x=>x.classList.toggle('on',x.dataset.m===m));$('#par-sab').hidden=m!=='sab';$('#par-mar').hidden=m!=='mar';$('#b-sab').hidden=m!=='sab';$('#b-mar').hidden=m!=='mar';rendiBoard(m);aggIxD();requestAnimationFrame(updSB)}
const dCorta=d=>d.slice(8,10)+'/'+d.slice(5,7);
const SERX=m=>m==='mar'?S.serieM:S.serie;
function martediSerie(n){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+((incDow('mar')-d.getDay()+7)%7||7));const o=[];for(let k=0;k<n;k++){o.push(ymd(d));d.setDate(d.getDate()+7)}return o}
function sabatiSerie(n){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+((incDow('sab')-d.getDay()+7)%7||7));const o=[];for(let k=0;k<n;k++){o.push(ymd(d));d.setDate(d.getDate()+7)}return o}
function serieVai(i,m){m=m||'sab';const s=SERX(m);if(!s.b[i])return;if(s.b[s.i]){s.b[s.i].board=S.board[m];s.b[s.i].hist=S.hist[m]}s.i=i;S.board[m]=s.b[i].board;S.hist[m]=s.b[i].hist;S.sel=null;MULTI.clear();rendiBoard(m)}
$('#b-go').addEventListener('click',sorteggia);
$('#b-undo').addEventListener('click',()=>annulla(S.mode));$('#b-redo').addEventListener('click',()=>ripeti(S.mode));
$('#b-sost').addEventListener('click',apriSostituisci);
$('#b-sab').addEventListener('click',e=>{const x=e.target.closest('[data-si]');if(x)serieVai(+x.dataset.si,'sab')});
$('#b-mar').addEventListener('click',e=>{const x=e.target.closest('[data-si]');if(x)serieVai(+x.dataset.si,'mar')});
$('#b-cal').addEventListener('click',()=>{if(SERX(S.mode).b.length>1)pubblicaSerie(S.mode);else pubblicaDaBoard(S.mode)});
function pubblicaSerie(m){m=m||'sab';const se=SERX(m),tp=m==='sab'?'sabato':'martedi',tit0=m==='sab'?'Preparazione della celebrazione':'Gruppi nelle case';if(se.b[se.i]){se.b[se.i].board=S.board[m];se.b[se.i].hist=S.hist[m]}
  const ora=S.impost.orari[m]||'21:00',[h,mi]=ora.split(':').map(Number),fin=`${z2((h+2)%24)}:${z2(mi)}`,l0=S.luoghi[0]?S.luoghi[0].nome+', '+S.luoghi[0].ind:'';
  modale(`<h2>Inserisci la serie nel calendario</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">${se.b.length} sorteggi «${esc(incNome(m))}». Titolo, orario e luogo valgono per tutti; la data è modificabile per ciascuno. Gli eventi già inseriti sono aggiornati, non duplicati.</div>
    <div class="fld"><label for="sr-tit">Titolo</label><input type="text" id="sr-tit" value="${tit0}"></div>
    <div class="inl"><div class="fld"><label for="sr-ini">Inizio</label><input type="time" id="sr-ini" value="${ora}"></div><div class="fld"><label for="sr-fin">Fine</label><input type="time" id="sr-fin" value="${fin}"></div></div>
    <div class="fld"><label for="sr-luogo">Luogo</label><select id="sr-luogo">${luoghiOpz(l0)}<option value="__alt">Altro luogo…</option></select></div>
    <div class="fld" id="sr-alt-w" hidden><input type="text" id="sr-alt" placeholder="Nome e indirizzo"></div>
    <div id="sr-righe">${se.b.map((e,i)=>`<div class="srow"><b>${i+1}</b>${dpHtml(null,e.data,null,{single:true,attr:'data-sd="'+i+'"',label:'Data del sorteggio '+(i+1)})}<small class="mut" data-sw="${i}"></small></div>`).join('')}</div>
    ${m==='sab'?'<label class="tg" style="margin-top:.8rem"><input type="checkbox" id="sr-marca" checked><span>Marca i fratelli alla pubblicazione<small>I fratelli dei gruppi saranno marcati come «Preparato nel ciclo», in ordine di data. Prima di pubblicare è chiesta conferma.</small></span></label>':''}
    <div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="sr-ok" type="button">Pubblica ${se.b.length} eventi</button></div>`,h=>{
    iniDP(h);
    const aggW=()=>{const ds=$$('[data-sd]',h).map(x=>x.value);$$('[data-sd]',h).forEach((x,i)=>{const e=se.b[i],ex=e.board&&e.board.eventoId?S.eventi.find(v=>v.id===e.board.eventoId):null;
      const dup=ds.filter(d=>d===x.value).length>1,gia=S.eventi.some(v=>v.tipo===tp&&v.inizio.slice(0,10)===x.value&&(!ex||v.id!==ex.id));
      $('[data-sw="'+i+'"]',h).textContent=!x.value?'indicare la data':dup?'data ripetuta nella serie':gia?'esiste già un evento «'+incNome(m)+'» in questa data':ex?'sarà aggiornato':''})};
    aggW();h.addEventListener('input',aggW);
    $('#sr-luogo',h).addEventListener('change',ev=>{$('#sr-alt-w',h).hidden=ev.target.value!=='__alt'});
    $('#sr-ok',h).addEventListener('click',async()=>{const b=$('#sr-ok',h),ds=$$('[data-sd]',h).map(x=>x.value);
      if(ds.some(d=>!d)){toast('Indicare tutte le date.');return}
      if(new Set(ds).size<ds.length){toast('Due sorteggi hanno la stessa data.');return}
      const luogo=$('#sr-luogo',h).value==='__alt'?$('#sr-alt',h).value.trim():$('#sr-luogo',h).value;b.disabled=true;
      const items=se.b.map((e,i)=>{if(m==='mar')sincResp(e.board);const st=m==='sab'?{unita:e.board.cont[0].unita.map(u=>u.slice())}:{gruppi:e.board.cont.slice(0,-1).map(c=>({unita:c.unita.map(u=>u.slice()),resp:c.resp}))};
        const o={tipo:tp,titolo:$('#sr-tit',h).value.trim()||tit0,inizio:ds[i]+'T'+($('#sr-ini',h).value||'21:00'),fine:ds[i]+'T'+($('#sr-fin',h).value||'23:00'),luogo,descrizione:testoStruttura(Object.assign({tipo:tp},st))};if(st.unita){o.unita=st.unita;o.membri=st.unita.flat()}else{o.gruppi=st.gruppi;o.membri=st.gruppi.flatMap(g=>g.unita).flat()}
        return {o,e:e.board.eventoId?S.eventi.find(v=>v.id===e.board.eventoId)||null:null,n:i+1}});
      const mk=$('#sr-marca',h),x=await pubblicaLista(items,!!(mk&&mk.checked),{prog:i=>{b.textContent=`Pubblicazione ${i+1}/${se.b.length}…`}});
      if(!x){b.disabled=false;return}
      x.fatti.forEach(f=>{const i=f.x.n-1;se.b[i].data=ds[i];se.b[i].board.eventoId=f.r.id});
      if(x.err){b.disabled=false;b.textContent=`Pubblica ${se.b.length} eventi`;rendiBoard(m);if(x.fatti.length)toast(`Inseriti ${x.fatti.length} eventi su ${se.b.length}; la pubblicazione si è interrotta.`);errore(x.err);return}
      chiudiHost();rendiCal();rinfresca();stato();toast(testoEsito(x,x.fatti.length))})})}


