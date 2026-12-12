/* ================= Sorteggio: motore ================= */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function costruisciUnita(unite,flag){const m=new Map();S.persone.filter(attiva).forEach(p=>{const k=unite?hk(p)+(flag&&p.escludi?'|x':''):'s'+p.id;if(!m.has(k))m.set(k,[]);m.get(k).push(p.id)});return [...m.values()]}
const TOL_SAB=1;
const parSab=()=>({dim:Math.max(1,+$('#s-dim').value||7),tol:TOL_SAB,casa:$('#s-casa').checked,cant:$('#s-cant').checked,unite:$('#s-unite').checked,eq:0,liv:false,livf:0,rari:false,car:!$('#s-car').checked,flag:$('#s-flag').checked,rc:$('#s-rc').checked,idon:$('#s-idon').checked,ciclo:$('#s-ciclo .on').dataset.v==='ciclo',abb:!!($('#s-abb')&&$('#s-abb').checked),fonte:($('#s-fonte')||{}).value||'tutti',orz:+(($('#s-orz')||{}).value)||36});
const parMar=()=>({modo:$('#m-modo .on').dataset.v,n:+$('#m-n').value||1,unite:$('#m-unite').checked,rc:$('#m-rc').checked,idon:$('#m-idon').checked,cant:$('#m-cant').checked,casa:$('#m-casa').checked,liv:false,rari:false,car:!$('#m-car').checked,flag:$('#m-flag').checked,abb:!!($('#m-abb')&&$('#m-abb').checked),fonte:($('#m-fonte')||{}).value||'tutti',orz:+(($('#m-orz')||{}).value)||36});
const sincResp=b=>{b.cont.slice(0,-1).forEach(c=>{c.resp=c.unita.length?uk(c.unita[0]):null})};
const ordCogn=us=>us.slice().sort((a,b)=>{const x=upers(a)[0],y=upers(b)[0];return (x?x.cognome:'').localeCompare(y?y.cognome:'','it')});
const rnd=a=>a[Math.floor(Math.random()*a.length)];
/* Motivo per cui un'unità (singolo o coppia) non partecipa al sorteggio; null se partecipa. */
function motivoNo(u,o,m){const ps=upers(u);
  if(o.flag){const e=ps.filter(p=>p.escludi);if(e.length)return e.length===ps.length?'Escluso (flag)':'Un coniuge escluso (flag)'}
  if(o.car&&ps.some(p=>p.ruoli.carisma))return 'Carisma';
  const k=m==='sab'?'dispS':'dispM',nd=ps.filter(p=>p[k]===false);
  if(nd.length){const g='per «'+incNome(m)+'»';return ps.length===1?'Non disponibile '+g:(nd.length===ps.length?'Non disponibili ':'Un coniuge non disponibile ')+g}
  return null}
const motivoPool=(u,m)=>motivoNo(u,m==='sab'?parSab():parMar(),m)||(m==='mar'?'Non assegnato':'');
/* Ciclo di preparazione: mappa id -> 1 se ha già preparato nel ciclo. */
const statoCiclo=()=>new Map(S.persone.map(p=>[p.id,p.ciclo?1:0]));
const idCiclo=p=>attiva(p)&&!p.escludi&&p.dispS!==false&&!p.ruoli.carisma;
function applicaReg(st,b){const ids=b.cont[0].unita.flat(),rem=new Set(b.remIds||[]);
  if(b.wrap){st.forEach((v,k)=>st.set(k,0));ids.forEach(id=>{if(!rem.has(id))st.set(id,1)})}else ids.forEach(id=>st.set(id,1));
  const E=S.persone.filter(idCiclo);if(E.length&&E.every(p=>st.get(p.id)===1))st.forEach((v,k)=>st.set(k,0))}
/* Vincoli in ordine di priorità: responsabile, casa, macchina, cantore. Ogni vincolo ha una catena di criteri (il primo è il preferito). */
function criteri(o){const c=[],cg=[];
  if(o.idon&&o.rc)cg.push(i=>i.idon&&i.coppia,i=>i.idon);else if(o.idon)cg.push(i=>i.idon);else if(o.rc)cg.push(i=>i.coppia);
  if(cg.length)c.push({n:'referente',fs:cg});
  if(o.casa)c.push({n:'casa',fs:[i=>i.casa]},{n:'macchina',fs:[i=>i.auto]});
  if(o.cant)c.push({n:'cantore',fs:[i=>i.cant]});
  return c}
/* Controllo di integrità: ogni unità dell'universo compare una sola volta, nessun fratello è doppia. */
function integrita(b){const err=[],seen=new Map(),pid=new Map();
  b.cont.forEach(c=>c.unita.forEach(u=>{const k=uk(u);seen.set(k,(seen.get(k)||0)+1);u.forEach(id=>pid.set(id,(pid.get(id)||0)+1))}));
  const univ=new Set(b.univ||[]);
  univ.forEach(k=>{const n=seen.get(k)||0;if(!n)err.push('omesso '+k);else if(n>1)err.push('duplicato '+k)});
  seen.forEach((n,k)=>{if(!univ.has(k))err.push('estraneo '+k)});
  pid.forEach((n,id)=>{if(n>1)err.push('fratello duplicato '+id)});
  return err}
function conIntegrita(gen){let b,er=[];for(let i=0;i<5;i++){b=gen();if(b.chiedi)return b;er=integrita(b);if(!er.length)return b}throw new Error('Controllo di integrità non superato: '+er.slice(0,3).join(', '))}
/* Co-preparazione per famiglia, pesata con l'età: ogni evento pesa 1 se è di oggi e cala linearmente fino a 0 al limite dell'orizzonte. */
let _cpSig='',_cpMap=null;
const hkId=id=>{const p=S.byId.get(id);return p?hk(p):null};
function cpAggiungi(par,ids,w){w=w==null?1:w;if(!(w>0))return;const ks=[...new Set(ids.map(hkId).filter(Boolean))];for(let a=0;a<ks.length;a++)for(let b=a+1;b<ks.length;b++){const k=ks[a]<ks[b]?ks[a]+'|'+ks[b]:ks[b]+'|'+ks[a];par.set(k,(par.get(k)||0)+w)}}
const gruppiEvento=e=>e.tipo==='sabato'?[e.membri&&e.membri.length?e.membri:(e.unita?e.unita.flat():[])]:(e.gruppi&&e.gruppi.length?e.gruppi.map(x=>x.unita.flat()):[]);
function coprepPesi(fonte,mesi){const now=Date.now(),W=(mesi||36)*30.44*864e5,fine=new Date();fine.setHours(23,59,59,999);
  const ev=S.eventi.filter(e=>(fonte==='tutti'?(e.tipo==='sabato'||e.tipo==='martedi'):e.tipo===fonte)&&new Date(e.inizio)<=fine&&now-new Date(e.inizio).getTime()<W);
  const sig=fonte+'|'+mesi+'|'+new Date().toDateString()+'|'+ev.map(e=>e.id+e.inizio+gruppiEvento(e).length+(e.membri||[]).length).join(',')+'#'+S.persone.length+'#'+S.persone.reduce((a,p)=>a+(p.coppiaId==null?0:(p.coppiaId+1)*p.id),0);
  if(sig===_cpSig&&_cpMap)return _cpMap;
  const par=new Map();ev.forEach(e=>{const w=Math.min(1,Math.max(0,1-(now-new Date(e.inizio).getTime())/W));gruppiEvento(e).forEach(g=>cpAggiungi(par,g,w))});
  _cpSig=sig;_cpMap=par;return par}
/* Sabato: un solo gruppo, estrazione costruttiva a quote. */
function genSab(o,st,opz){opz=opz||{};
  const tutte=costruisciUnita(o.unite,o.flag),I=new Map(tutte.map(u=>[uk(u),info(u)])),ii=u=>I.get(uk(u));
  const ok=tutte.filter(u=>!motivoNo(u,o,'sab'));
  const prevKeys=new Set(opz.prev?opz.prev.cont[0].unita.map(uk):[]);
  const bloc=opz.locks?tutte.filter(u=>opz.locks.has(uk(u))&&prevKeys.has(uk(u))):[];
  const fissi=new Set(bloc.map(uk));
  const forz=o.flag?ok.filter(u=>!fissi.has(uk(u))&&ii(u).forza):[];
  forz.forEach(u=>fissi.add(uk(u)));
  const lib=ok.filter(u=>!fissi.has(uk(u))),msg=[],dim=o.dim;
  const AFF=o.abb?(opz.abb||coprepPesi(o.fonte||'tutti',o.orz||36)):null;
  const gr=[...bloc,...forz];let tot=gr.reduce((s,u)=>s+u.length,0),pool=lib,wrap=false,rem=[];
  const cOn=o.ciclo||!!opz.serie;
  if(cOn){const da=lib.filter(u=>u.every(id=>!st.get(id))),nDa=da.reduce((s,u)=>s+u.length,0);
    if(nDa<dim-tot){
      if(opz.wrap==='no'){pool=da;msg.push(`Gruppo ridotto: restano solo ${nDa} fratelli da preparare nel ciclo.`)}
      else if(opz.wrap==='si'||nDa===0){wrap=true;rem=da;gr.push(...da);tot+=nDa;pool=lib.filter(u=>!da.includes(u));msg.push(o.ciclo?(nDa?`Il ciclo si conclude con questo gruppo (${nDa} fratelli rimanenti incluse); ne inizia uno nuovo.`:'Il ciclo era concluso: ne inizia uno nuovo.'):(nDa?`Nella serie restano solo ${nDa} fratelli non ancora estratti: sono incluse e il gruppo è completato con fratelli già estratti.`:'Nella serie sono state estratte tutte i fratelli disponibili: si riparte da capo.'))}
      else return {chiedi:nDa}}
    else pool=da}
  const dentro=u=>gr.includes(u),lim=u=>tot+u.length<=dim+o.tol;
  /* Estrazione pesata: la probabilità cala con la media delle volte in cui il candidato ha già preparato con chi è nel gruppo. */
  const pk=c=>{if(!AFF||!gr.length||c.length<2)return rnd(c);
    const fg=[...new Set(gr.flatMap(u=>u.map(hkId)).filter(Boolean))];
    const w=c.map(u=>{const fu=[...new Set(u.map(hkId).filter(Boolean))];let t=0,n=0;fu.forEach(a=>fg.forEach(b=>{if(a!==b){t+=AFF.get(a<b?a+'|'+b:b+'|'+a)||0;n++}}));return n?1/Math.pow(1+t/n,2):1});
    let r=Math.random()*w.reduce((x,y)=>x+y,0);for(let i=0;i<c.length;i++){r-=w[i];if(r<=0)return c[i]}return c[c.length-1]};
  for(const c of criteri(o)){let fatto=false,uso=-1;
    for(let k=0;k<c.fs.length&&!fatto;k++){const f=c.fs[k];
      if(gr.some(u=>f(ii(u)))){fatto=true;uso=k;break}
      let cand=pool.filter(u=>!dentro(u)&&f(ii(u))&&lim(u)),fb=false;
      if(!cand.length&&cOn){cand=lib.filter(u=>!dentro(u)&&f(ii(u))&&lim(u));fb=cand.length>0}
      if(cand.length){const u=pk(cand);gr.push(u);tot+=u.length;fatto=true;uso=k;if(fb)msg.push(`Vincolo «${c.n}» soddisfatto da un fratello ${o.ciclo?'che ha già preparato nel ciclo':'già estratto nella serie'}.`)}}
    if(!fatto)msg.push(`Vincolo «${c.n}» non soddisfatto: nessun candidato.`);
    else if(uso>0&&c.n==='referente')msg.push('Nessuna coppia idonea disponibile: la precedenza va all\'idoneità.')}
  if(AFF){while(tot<dim){const r=pool.filter(u=>!dentro(u));if(!r.length)break;const u=pk(r);gr.push(u);tot+=u.length}}
  else for(const u of shuffle(pool.filter(u=>!dentro(u)))){if(tot>=dim)break;gr.push(u);tot+=u.length}
  if(tot<dim)msg.push(`Gruppo di ${tot} fratelli: candidati insufficienti per arrivare a ${dim}.`);
  const cgc=criteri(o).find(c=>c.n==='referente');let resp=null;
  if(cgc){for(const f of cgc.fs){const c=gr.filter(u=>f(ii(u)));if(c.length){resp=rnd(c);break}}}
  const inG=new Set(gr.map(uk));let us=ordCogn(gr);
  if(resp){const i=us.findIndex(u=>uk(u)===uk(resp));if(i>0)us.unshift(us.splice(i,1)[0])}
  return {cont:[{unita:us,resp:cgc&&us.length?uk(us[0]):null},{unita:ordCogn(tutte.filter(u=>!inG.has(uk(u)))),resp:null}],eventoId:null,par:{dim,tol:o.tol,rsp:!!cgc},univ:tutte.map(uk),msg,wrap,remIds:rem.flat(),ciclo:o.ciclo,reg:null}}
/* Martedì: i vincoli sono assegnati a tutti i gruppi per primi, poi si riempie sempre il gruppo più piccolo. */
function genMar(o,opz){opz=opz||{};
  const tutte=costruisciUnita(o.unite,o.flag),prev=opz.prev;
  const ok=tutte.filter(u=>!motivoNo(u,o,'mar')),escl=tutte.filter(u=>motivoNo(u,o,'mar'));
  const tot=ok.reduce((s,u)=>s+u.length,0),G=Math.max(1,Math.min(o.modo==='n'?o.n:Math.round(tot/Math.max(1,o.n)),ok.length||1));
  const U=ok.map(u=>({u,i:info(u),g:-1})),M=Array.from({length:G},()=>[]),msg=[];
  if(prev&&opz.locks)prev.cont.slice(0,-1).forEach((c,gi)=>{if(gi>=G)return;c.unita.forEach(pu=>{if(!opz.locks.has(uk(pu)))return;const x=U.find(z=>z.i.key===uk(pu)&&z.i.n===pu.length);if(x&&x.g<0){x.g=gi;M[gi].push(x)}})});
  const libere=()=>U.filter(x=>x.g<0),size=g=>M[g].reduce((s,x)=>s+x.i.n,0),ordine=shuffle([...Array(G).keys()]);
  const AFF=(o.abb||opz.serie)?(opz.abb||coprepPesi(o.fonte||'tutti',o.orz||36)):null;
  const aff=(x,g)=>{if(!AFF||!M[g].length)return 0;const fg=[...new Set(M[g].flatMap(z=>z.u.map(hkId)).filter(Boolean))],fx=[...new Set(x.u.map(hkId).filter(Boolean))];let t=0,n=0;fx.forEach(a=>fg.forEach(b=>{if(a!==b){t+=AFF.get(a<b?a+'|'+b:b+'|'+a)||0;n++}}));return n?t/n:0};
  const roul=(c,wf)=>{const w=c.map(wf);let r=Math.random()*w.reduce((p,q)=>p+q,0);for(let i=0;i<c.length;i++){r-=w[i];if(r<=0)return c[i]}return c[c.length-1]};
  for(const c of criteri(o)){let manca=0,fb=0;
    for(const g of ordine){let fatto=false;
      for(let k=0;k<c.fs.length&&!fatto;k++){const f=c.fs[k];
        if(M[g].some(x=>f(x.i))){fatto=true;if(k>0)fb++;break}
        let cand=libere().filter(x=>f(x.i));if(c.n==='referente'&&opz.refUsati){const cn=cand.filter(x=>!opz.refUsati.has(x.i.key));if(cn.length)cand=cn}
        if(cand.length){const x=(AFF&&cand.length>1&&M[g].length)?roul(cand,y=>1/Math.pow(1+aff(y,g),2)):rnd(cand);x.g=g;M[g].push(x);fatto=true;if(k>0)fb++}}
      if(!fatto)manca++}
    if(fb&&c.n==='referente')msg.push(`Referente: in ${fb} gruppi non c'era una coppia idonea, scelto un idoneo.`);
    if(manca)msg.push(`Vincolo «${c.n}» non soddisfatto in ${manca} gruppi: candidati insufficienti.`)}
  shuffle(libere()).forEach(x=>{const sz=M.map((_,g)=>size(g)),mn=Math.min(...sz),cg=sz.map((s,i)=>s===mn?i:-1).filter(i=>i>=0),g=(AFF&&cg.length>1)?roul(cg,h=>1/Math.pow(1+aff(x,h),2)):rnd(cg);x.g=g;M[g].push(x)});
  const cgc=criteri(o).find(c=>c.n==='referente');
  const cont_=M.map((m,gi)=>{let pick=null;
    const pr=prev&&opz.locks&&prev.cont[gi]&&prev.cont[gi].resp;if(pr!=null&&opz.locks.has(pr))pick=m.find(z=>z.i.key===pr)||null;
    if(!pick){let c=[];if(cgc){for(const f of cgc.fs){c=m.filter(x=>f(x.i));if(c.length)break}}if(!c.length)c=m;if(opz.refUsati){const cu=c.filter(x=>!opz.refUsati.has(x.i.key));if(cu.length)c=cu}if(c.length)pick=rnd(c)}
    const us=ordCogn(m.map(x=>x.u));if(pick){const i=us.findIndex(u=>uk(u)===pick.i.key);if(i>0)us.unshift(us.splice(i,1)[0])}
    return {unita:us,resp:us.length?uk(us[0]):null}});
  return {cont:[...cont_,{unita:ordCogn(escl),resp:null}],eventoId:null,par:{G},univ:tutte.map(uk),msg}}
const indiceCas=()=>null;
const msgHtml=b=>{const w=[...(b.msg||[])],er=b.univ?integrita(b):[];if(er.length)w.push('Controllo di integrità non superato: '+er.slice(0,3).join(', '));return w.map(x=>` · <span class="w">${esc(x)}</span>`).join('')};
function chiediScelta(titolo,testo,bott){return new Promise(ris=>{modale(`<h2>${titolo}</h2><p style="line-height:1.55;margin:.5rem 0 1rem">${testo}</p><div class="row" style="justify-content:flex-end">${bott.map(([v,t,c])=>`<button class="btn ${c||''}" data-r="${v}" type="button">${t}</button>`).join('')}</div>`,h=>{h.onclick=e=>{const b=e.target.closest('[data-r]');if(b){h.onclick=null;chiudiHost();ris(b.dataset.r)}}},true)})}
/* Registrazione nel ciclo */
function registraCiclo(list){list=list.filter(b=>b&&!b.reg);if(!list.length)return;
  const st=statoCiclo(),prev=[...st],stamp=String(Date.now());
  list.forEach(b=>{applicaReg(st,b);b.reg={prev,stamp}});
  S.persone.forEach(p=>{p.ciclo=st.get(p.id)?1:0});
  modificato(`Ciclo di preparazione aggiornato (${list.length>1?list.length+' gruppi':'1 gruppo'})`,'ciclo');
  registra('sorteggio','Preparazione registrata nel ciclo');rinfresca();stato();aggIxD();toast('Preparazione registrata nel ciclo.')}
function annullaCiclo(b){if(!b||!b.reg)return;const stamp=b.reg.stamp,prev=new Map(b.reg.prev);
  const tutti=[S.board.sab,...S.serie.b.map(e=>e.board)].filter(x=>x&&x.reg&&x.reg.stamp===stamp);
  S.persone.forEach(p=>{p.ciclo=prev.get(p.id)?1:0});tutti.forEach(x=>{x.reg=null});
  modificato('Registrazione nel ciclo annullata','ciclo');rinfresca();stato();aggIxD();toast('Registrazione annullata.')}
async function dopoPubblica(lista){lista=lista.filter(b=>b&&!b.reg);if(!lista.length)return;const mod=S.impost.regCiclo||'chiedi';
  if(mod==='no')return;
  if(mod==='chiedi'){const r=await chiediScelta('Registrare nel ciclo?',lista.length>1?`Registro i ${lista.length} gruppi come «già preparati» nel ciclo di preparazione?`:'Registro i fratelli di questo gruppo come «già preparate» nel ciclo di preparazione?',[['si','Registra','pri'],['no','Non registrare']]);if(r!=='si')return}
  registraCiclo(lista)}
function boardSab(){const se=S.serie;if(se.b[se.i])se.b[se.i].board=S.board.sab;return se.b.length>1?se.b.map(e=>e.board):[S.board.sab]}
/* Esecuzione del sorteggio */
async function sorteggia(){
  if(!S.persone.some(attiva)){toast('Nessun fratello attiva nell\'elenco: aprire un file o importare un elenco.');return}
  if(S.mode==='sab'){const o=parSab(),n=Math.max(1,Math.min(10,Math.round(+$('#s-nser').value||1)));$('#s-nser').value=n;
    try{
      if(n>1){const st=o.ciclo?statoCiclo():new Map(S.persone.map(p=>[p.id,0])),date=sabatiSerie(n),b=[],vist=new Set(),abb=o.abb?new Map(coprepPesi(o.fonte||'tutti',o.orz||36)):null;
        for(let k=0;k<n;k++){const bd=conIntegrita(()=>genSab(o,new Map(st),{wrap:'si',serie:true,abb}));applicaReg(st,bd);if(abb)cpAggiungi(abb,bd.cont[0].unita.flat());
          if(o.flag){const rip=bd.cont[0].unita.filter(u=>u.some(id=>{const p=S.persone.find(x=>x.id===id);return p&&p.forza})&&u.some(id=>vist.has(id)));if(rip.length)bd.msg.push(`«Sempre incluso»: ${rip.map(unitLabel).join(', ')} già incluso in un sorteggio precedente della serie.`)}
          bd.cont[0].unita.flat().forEach(id=>vist.add(id));
          b.push({board:bd,hist:{u:[],r:[]},data:date[k]})}
        S.serie={b,i:0};S.board.sab=b[0].board;S.hist.sab=b[0].hist}
      else{S.serie={b:[],i:0};
        const gen=w=>conIntegrita(()=>genSab(o,statoCiclo(),{prev:S.board.sab,locks:S.lock,wrap:w}));
        let bd=gen();
        if(bd.chiedi){const r=await chiediScelta('Ciclo di preparazione quasi concluso',`Restano <b>${bd.chiedi}</b> fratelli che non hanno ancora preparato nel ciclo, meno dei <b>${o.dim}</b> richiesti.<br><br><b>Sì</b>: li includo tutti, il ciclo si conclude e ne inizia uno nuovo; il gruppo è completato con altri fratelli.<br><b>No</b>: estraggo solo fra i rimanenti, con un gruppo più piccolo.`,[['si','Sì','pri'],['no','No'],['annulla','Annulla']]);if(r==='annulla')return;bd=gen(r)}
        S.board.sab=bd;S.hist.sab={u:[],r:[]}}
    }catch(e){errore(e);return}}
  else{const o=parMar(),n=Math.max(1,Math.min(10,Math.round(+$('#m-nser').value||1)));$('#m-nser').value=n;
    try{
      if(n>1){const date=martediSerie(n),b=[],abbS=new Map(o.abb?coprepPesi(o.fonte||'tutti',o.orz||36):[]),serS=new Map(),usati=new Set();
        const nRip=(m,ids)=>{const ks=[...new Set(ids.map(hkId).filter(Boolean))];let c=0;for(let x=0;x<ks.length;x++)for(let y=x+1;y<ks.length;y++){if(m.get(ks[x]<ks[y]?ks[x]+'|'+ks[y]:ks[y]+'|'+ks[x]))c++}return c};
        const valuta=bd=>{let rp=0,rr=0;bd.cont.slice(0,-1).forEach(c=>{rp+=nRip(serS,c.unita.flat());if(c.resp&&usati.has(c.resp))rr++});return {rp,rr,pt:rp+rr*6}};
        for(let k=0;k<n;k++){let bd=null,v=null;for(let tn=0;tn<(k?15:1);tn++){const x=conIntegrita(()=>genMar(o,{abb:abbS,serie:true,refUsati:usati})),y=valuta(x);if(!v||y.pt<v.pt){bd=x;v=y}if(v.pt===0)break}
          const rp=v.rp,rr=v.rr;
          bd.cont.slice(0,-1).forEach(c=>{cpAggiungi(abbS,c.unita.flat());cpAggiungi(serS,c.unita.flat());if(c.resp)usati.add(c.resp)});
          if(k>0&&rp)bd.msg.push(`${rp} abbinamenti di famiglie già presenti in un sorteggio precedente della serie.`);
          if(k>0&&rr)bd.msg.push(`${rr} referenti già scelti in un sorteggio precedente della serie: idonei non sufficienti.`);
          b.push({board:bd,hist:{u:[],r:[]},data:date[k]})}
        S.serieM={b,i:0};S.board.mar=b[0].board;S.hist.mar=b[0].hist}
      else{S.serieM={b:[],i:0};S.board.mar=conIntegrita(()=>genMar(o,{prev:S.board.mar,locks:S.lock}));S.hist.mar={u:[],r:[]}}
    }catch(e){errore(e);return}}
  S.sel=null;MULTI.clear();{const b=S.board[S.mode];registra('sorteggio',S.mode==='sab'?(S.serie.b.length>1?`Serie di ${S.serie.b.length} sorteggi per la preparazione e la celebrazione`:`Sorteggio per la preparazione e la celebrazione: ${b.cont[0].unita.flat().length} fratelli`):(S.serieM.b.length>1?`Serie di ${S.serieM.b.length} distribuzioni in gruppi`:`Distribuzione in ${b.cont.length-1} gruppi`));aggiornaIndicatore()}
  if(innerWidth<=760)$$('.par').forEach(x=>x.classList.add('coll'));rendiBoard(S.mode);
  toast(S.mode==='sab'?(S.serie.b.length>1?`Serie di ${S.serie.b.length} gruppi estratta.`:'Gruppo estratto.'):(S.serieM.b.length>1?`Serie di ${S.serieM.b.length} distribuzioni creata.`:'Gruppi creati.'))}
