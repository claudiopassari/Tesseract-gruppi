/* ================= v0.60: elenco come tabella a celle =================
   Modello: tabella del pannello Item di VALICO (13-items.js, 15-items-events.js, 39-keyboard.js).
   Vale per la tabella dell'elenco nelle viste «Famiglie» e «Membri»; nella vista «Figli» e in modalità
   «Dettaglio» solo cella attiva e frecce, senza modifica. La vista a schede su telefono resta com'è.
   Una cella di una coppia con due valori (nome, sesso, telefono, nascita) ha due sottocelle (.sc),
   una per coniuge, attraversate dalle frecce come celle distinte.
   Stato in TB (04-elenco.js): cur = cella attiva {r: chiave della riga, k: colonna, s: sottocella};
   ed = modifica in corso. Le celle si disegnano in sola lettura (celleSola); la modifica apre un campo
   sopra la cella e scrive i dati solo alla conferma, con una voce di Annulla per ogni conferma. */
/* Funzioni dichiarate (non const): rendiFratelli le usa già durante il caricamento dei moduli precedenti. */
function tbTipo(k){return COLM[k]?TB_TIPO[COLM[k][3]]||'':''}
function tbChiave(f){return vistaEl==='per'?'p'+f.ps[0].id:f.key}
function tbTab(){return $('#f-tab table.gr')}
function tbModificabile(k){return modTab&&vistaEl!=='fig'&&!!tbTipo(k)}
/* Descrizione al passaggio di una cella, con la scorciatoia (v0.53). */
function tbTip(k){const b=(COLT[k]||COLD[k]||COLM[k][1]).replace(/\.$/,''),t=tbTipo(k);
  if(!modTab)return b+'. Sola lettura: per cambiare i dati passa a «Modifica»; la scheda si apre con il clic (Invio)';
  if(t==='testo')return b+'. Modifica: doppio clic, oppure scrivi direttamente (Invio, F2)';
  if(t==='si')return b+': sì o no. S imposta sì, N imposta no; anche un clic sulla cella attiva (Spazio, Invio)';
  if(t==='lista')return b+'. Apre l\'elenco dei valori; anche un clic sulla cella attiva (Invio, Spazio)';
  if(t==='ruoli')return b+'. Apre la scelta dei ruoli; anche un clic sulla cella attiva (Invio)';
  return b+'. Valore calcolato: non si modifica'}
/* ---- Righe, celle e posizioni ---- */
function tbRighe(){const t=tbTab();return t?$$('tbody tr[data-r]',t):[]}
function tbRiga(tr){const p=tr&&S.byId.get(+tr.dataset.id);if(!p)return null;const fam=famDi(p);return vistaEl==='per'?{key:fam.key,ps:[p],fam}:fam}
/* Posizioni attraversate dalle frecce in una riga: una per cella, due per una cella con sottocelle. */
function tbPos(tr){const o=[];$$('td[data-c]',tr).forEach(td=>{const n=$$('.sc',td).length;if(n>1)for(let i=0;i<n;i++)o.push({k:td.dataset.c,s:i});else o.push({k:td.dataset.c,s:0})});return o}
function tbTrova(c){const t=tbTab();if(!t||!c)return null;const tr=t.querySelector(`tbody tr[data-r="${CSS.escape(c.r)}"]`);if(!tr)return null;
  const td=tr.querySelector(`td[data-c="${CSS.escape(c.k)}"]`);if(!td)return null;const sc=$$('.sc',td),s=sc.length>1?Math.min(c.s||0,sc.length-1):0;
  return {tr,td,sub:sc.length>1?sc[s]:null,s}}
function tbEtichetta(x){const k=x.td.dataset.c,f=tbRiga(x.tr),c=COLM[k];if(!c)return (x.td.textContent||'').trim();
  const p=f&&x.sub?f.ps[x.s]:null,v=tbTipo(k)==='si'?(valCol(f,k)?'sì':'no'):((x.sub||x.td).textContent||'').trim()||'vuoto';
  return `${c[1]}${p?' di '+(p.nome||'senza nome'):''}: ${v}`}
/* Evidenzia la cella attiva e aggiorna gli attributi per i lettori di schermo. */
function tbMarca(){const t=tbTab();if(!t)return;
  $$('td.ca',t).forEach(x=>{x.classList.remove('ca','cs');x.removeAttribute('aria-label')});$$('.sc.cas',t).forEach(x=>x.classList.remove('cas'));
  tbRighe().forEach(tr=>{const v=String(tr.classList.contains('sel')||TB.sel.has(tr.dataset.r));if(tr.getAttribute('aria-selected')!==v)tr.setAttribute('aria-selected',v);tr.classList.toggle('rsel',TB.sel.has(tr.dataset.r))});
  const x=tbTrova(TB.cur);if(!x){t.removeAttribute('aria-activedescendant');return}
  x.td.classList.add('ca');if(x.sub){x.td.classList.add('cs');x.sub.classList.add('cas')}
  t.setAttribute('aria-activedescendant',x.td.id);x.td.setAttribute('aria-label',tbEtichetta(x))}
function tbFuoco(){const t=tbTab();if(t&&document.activeElement!==t)t.focus({preventScroll:true})}
/* Porta la cella nel riquadro, tenendo conto dell'intestazione e della prima colonna fisse. */
function tbVedi(el){const box=$('#f-tab'),t=tbTab();if(!box||!t||!el)return;const b=box.getBoundingClientRect(),r=el.getBoundingClientRect();
  const hh=t.tHead?t.tHead.offsetHeight:0,stk=el.closest('td.stk')?0:(($('tbody td.stk',t)||{}).offsetWidth||0);
  if(r.top<b.top+hh)box.scrollTop-=b.top+hh-r.top;else if(r.bottom>b.top+box.clientHeight)box.scrollTop+=r.bottom-(b.top+box.clientHeight);
  if(r.left<b.left+stk)box.scrollLeft-=b.left+stk-r.left;else if(r.right>b.left+box.clientWidth)box.scrollLeft+=r.right-(b.left+box.clientWidth)}
/* Rende attiva una cella; la scheda laterale segue la riga attiva (o.apri: apre anche la scheda). */
function tbAttiva(c,o){o=o||{};const x=tbTrova(c);if(!x)return;TB.cur={r:c.r,k:c.k,s:c.s||0};
  const id=+x.tr.dataset.id;if(S.byId.has(id)&&(id!==S.selId||o.apri||o.clic))seleziona(id,!!o.apri);
  tbMarca();const y=tbTrova(TB.cur);if(y)tbVedi(y.sub||y.td);if(o.fuoco!==false)tbFuoco()}
/* Movimento con le frecce: ← e → restano nella riga e non cambiano la scheda mostrata. */
function tbMuovi(dir,o){o=o||{};const rr=tbRighe();if(!rr.length)return;const x=tbTrova(TB.cur);
  if(!x){const tr=dir==='su'||dir==='ultima'?rr[rr.length-1]:rr[0],p=tbPos(tr)[0];if(p)tbAttiva({r:tr.dataset.r,k:p.k,s:p.s});return}
  if(dir==='sx'||dir==='dx'||dir==='inizio'||dir==='fine'){const ps=tbPos(x.tr),i=ps.findIndex(p=>p.k===TB.cur.k&&p.s===x.s);
    const j=dir==='inizio'?0:dir==='fine'?ps.length-1:Math.max(0,Math.min(ps.length-1,i+(dir==='dx'?1:-1)));tbAttiva({r:TB.cur.r,k:ps[j].k,s:ps[j].s});return}
  const i=rr.indexOf(x.tr),n=o.n||1,j=dir==='prima'?0:dir==='ultima'?rr.length-1:Math.max(0,Math.min(rr.length-1,i+(dir==='giu'?n:-n)));
  const nc={r:rr[j].dataset.r,k:TB.cur.k,s:TB.cur.s};if(o.est)tbEstendi(rr[j].dataset.r);else if(TB.sel.size&&!o.tieni)tbSelAzzera(true);tbAttiva(nc)}
/* Cella modificabile successiva o precedente; a fine riga si passa alla riga sotto. */
function tbVicina(dir){const rr=tbRighe(),x=tbTrova(TB.cur);if(!x)return null;const seq=[];
  rr.forEach(tr=>tbPos(tr).forEach(p=>seq.push({r:tr.dataset.r,k:p.k,s:p.s})));
  let i=seq.findIndex(p=>p.r===TB.cur.r&&p.k===TB.cur.k&&p.s===x.s);if(i<0)return null;
  for(i+=dir;i>=0&&i<seq.length;i+=dir)if(tbModificabile(seq[i].k))return seq[i];return null}
function tbPerche(k){toast(vistaEl==='fig'?'I figli si modificano nella scheda dei genitori.':!modTab?'Tabella in sola lettura: per cambiare i dati passa a «Modifica».':`${COLM[k]?COLM[k][1]:'Questa colonna'}: valore calcolato, non si modifica.`)}
/* ---- Valori: lettura, normalizzazione e scrittura (la stessa per la scrittura a mano e per l'incolla) ---- */
function tbValore(f,k,s){const p=f.ps[s]||f.ps[0];
  if(k==='cognome')return vistaEl==='per'?p.cognome:f.ps[0].cognome;if(SUBK.includes(k))return String(p[k]==null?'':p[k]);
  if(k==='prec')return String(valCol(f,'prec'));return String(f.ps[0][k]==null?'':f.ps[0][k])}
/* Restituisce {v} oppure {err, scarta}. Con incolla, i valori non riconosciuti si scartano invece di essere tenuti. */
function tbNorm(k,v,incolla){v=String(v==null?'':v).replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();
  if((k==='nome'||k==='cognome')&&!v)return {err:'Nome e cognome sono obbligatori: il valore precedente è stato ripristinato.',scarta:true,breve:'nome e cognome obbligatori'};
  if(k==='nasc'&&v){const r=pdx(v,false);if(!r||r.err){const m=(r&&r.err)||'Data non riconosciuta.';return incolla?{err:m,scarta:true,breve:'data non riconosciuta'}:{v,err:'Data di nascita: '+m}}return {v:dtFmt(r)}}
  if(k==='tel'&&v&&incolla&&!normNum(v))return {err:'Telefono non riconosciuto.',scarta:true,breve:'telefono non riconosciuto'};
  if(k==='prec'){const n=+(v||'0').replace(',','.');if(!isFinite(n))return {err:'Le preparazioni precedenti sono un numero.',scarta:true,breve:'non è un numero'};return {v:Math.max(0,Math.round(n))}}
  return {v}}
function tbScrivi(f,k,s,v){const fam=f.fam||f,p=f.ps[s]||f.ps[0];
  switch(k){case 'cognome':if(vistaEl==='per'||fam.ps.length<2)p.cognome=v;else fam.ps[0].cognome=v;break;
    case 'nome':case 'tel':case 'nasc':p[k]=v;break;
    case 'indirizzo':fam.ps.forEach(q=>{q.indirizzo=v;q.lat=q.lng=null});break;
    default:fam.ps.forEach(q=>{q[k]=v})}}
/* ---- Modifica di una cella ---- */
function tbApriEd(o){o=o||{};const c=TB.cur,x=tbTrova(c);if(!x)return;const k=c.k;
  if(!tbModificabile(k)){tbPerche(k);return}
  const t=tbTipo(k),f=tbRiga(x.tr);if(!f)return;
  if(t==='si'){tbSiNo(f,k,o.v);return}
  if(t==='lista'){tbLista(x,f,k,o.car);return}
  if(t==='ruoli'){tbRuoli(x,f);return}
  if(TB.ed)tbChiudiEd('resta',true,true);
  const p=f.ps[x.s]||f.ps[0],orig=tbValore(f,k,x.s),el=document.createElement('input');
  el.type='text';el.className='ced';el.autocomplete='off';el.dataset.k=k;el.dataset.ed='1';if(SUBK.includes(k)||vistaEl==='per')el.dataset.pid=p.id;
  el.value=o.car!=null?o.car:orig;el.setAttribute('aria-label',`${COLM[k][1]}${x.sub?' di '+(p.nome||'senza nome'):''}: Invio conferma, Esc annulla`);
  if(k==='indirizzo')el.placeholder='Via, numero, CAP Milano';else if(k==='nasc')el.placeholder='GG/MM/AAAA';
  const host=x.sub||x.td;host.textContent='';host.appendChild(el);x.td.classList.add('ed');if(x.sub)x.sub.classList.add('ed');
  TB.ed={r:c.r,k,s:x.s,el,orig,ac:null,geo:(f.fam||f).ps.map(q=>[q.id,q.lat,q.lng])};
  el.addEventListener('keydown',e=>{if(e.defaultPrevented||e.isComposing)return;const kk=e.key;
    if(kk==='Enter'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopPropagation();tbChiudiEd(e.shiftKey?'resta':'giu',true);return}
    if(kk==='Tab'){e.preventDefault();e.stopPropagation();tbChiudiEd(e.shiftKey?'prec':'succ',true);return}
    if(kk==='Escape'){e.preventDefault();e.stopPropagation();tbChiudiEd('resta',false);return}
    if(kk==='F2'){e.preventDefault();e.stopPropagation()}});
  /* indirizzo scelto tra i suggerimenti: la posizione trovata resta solo se il valore si conferma */
  el.addEventListener('input',()=>{if(AC.sk&&TB.ed&&TB.ed.el===el)TB.ed.ac=el.value});
  el.addEventListener('blur',()=>{if(TB.ed&&TB.ed.el===el&&!TB.stacca)tbChiudiEd('resta',true,true)});
  el.focus({preventScroll:true});const n=el.value.length;try{el.setSelectionRange(n,n)}catch(e){}tbVedi(host)}
/* Conferma (salva) o annulla la modifica; modo: resta, giu (riga sotto), succ e prec (cella modificabile vicina). */
function tbChiudiEd(modo,salva,noF){const ed=TB.ed;if(!ed)return;TB.ed=null;const val=ed.el.value,t=tbTab();
  const tr=t&&t.querySelector(`tbody tr[data-r="${CSS.escape(ed.r)}"]`),f=tr?tbRiga(tr):null,fam=f&&(f.fam||f);
  const rGeo=()=>ed.geo.forEach(([id,la,ln])=>{const q=S.byId.get(id);if(q){q.lat=la;q.lng=ln}});
  let fatto=false;
  if(salva&&f&&val!==ed.orig){const n=tbNorm(ed.k,val);
    if(n.scarta){toast(n.err);if(ed.ac!=null)rGeo()}
    else{if(n.err)toast(n.err);const g=fam.ps.map(q=>[q.lat,q.lng]);tbScrivi(f,ed.k,ed.s,n.v);
      if(ed.k==='indirizzo'&&ed.ac!=null&&ed.ac.trim()===String(n.v))fam.ps.forEach((q,i)=>{q.lat=g[i][0];q.lng=g[i][1]});
      if(ed.k==='nome'||ed.k==='cognome')ordina();
      modificato(`Modifica ${COLM[ed.k][1].toLowerCase()}: ${unitLabelF(fam)}`);fatto=true}}
  else if(ed.ac!=null)rGeo();
  if(fatto)Mappa.sporca=true;
  rendiFratelli();if(fatto)rendiDettaglio();
  if(modo==='giu'){tbMuovi('giu',{tieni:true});return}
  if(modo==='succ'||modo==='prec'){const nx=tbVicina(modo==='succ'?1:-1);if(nx){tbAttiva(nx);if(tbTipo(nx.k)==='testo')tbApriEd();return}}
  if(!noF)tbFuoco()}
/* Dopo un ridisegno (anche per le modifiche di un altro utente): la cella attiva e la modifica in corso restano. */
function tbPrima(){const t=tbTab(),a=document.activeElement,fu=!!(t&&a&&(a===t||t.contains(a)));let sel=null;const ed=TB.ed;
  if(ed&&ed.el.isConnected){try{sel=[ed.el.selectionStart,ed.el.selectionEnd]}catch(e){}TB.stacca=true;try{ed.el.remove()}finally{TB.stacca=false}}
  return {fu,sel}}
function tbDopo(o){const t=tbTab();if(!t){TB.ed=null;return}
  if(TB.cur&&!tbTrova(TB.cur))TB.cur=null;tbSelPota();tbMarca();
  const ed=TB.ed;
  if(ed){const x=tbTrova(ed);if(x&&tbModificabile(ed.k)){const host=x.sub||x.td;host.textContent='';host.appendChild(ed.el);x.td.classList.add('ed');if(x.sub)x.sub.classList.add('ed');ed.el.focus({preventScroll:true});if(o&&o.sel)try{ed.el.setSelectionRange(o.sel[0],o.sel[1])}catch(e){}return}
    TB.ed=null;toast('La riga che si stava modificando non è più nell\'elenco: modifica annullata.')}
  if(o&&o.fu)tbFuoco()}
/* Celle sì/no: per la coppia valgono per entrambi, salvo i contrassegni personali nella vista «Membri». */
function tbSiNo(f,k,forza){const fam=f.fam||f,rp=(vistaEl==='per'&&PF.includes(k))?[f.ps[0]]:fam.ps;
  const cur=(k==='dispS'||k==='dispM')?rp.every(q=>q[k]):rp.some(q=>q[k]),v=forza==null?!cur:!!forza;
  if(rp.every(q=>!!q[k]===v))return;rp.forEach(q=>{q[k]=v});
  modificato(`${COLM[k][1]} ${v?'attivato':'disattivato'}: ${rp.length===1?nomeC(rp[0]):unitLabelF(fam)}`);rendiFratelli();rendiDettaglio()}
/* Celle con elenco (Sesso, Frequenza): elenco dei valori, frecce e Invio per scegliere, Esc per chiudere. */
function tbLista(x,f,k,car){const fam=f.fam||f,p=f.ps[x.s]||f.ps[0];let op,cv;
  if(k==='sesso'){op=(partner(p)?[]:[['','Non indicato']]).concat([['M','Uomo'],['F','Donna']]);cv=p.sesso||''}
  else{op=LIV.map(l=>[String(l[0]),l[1]]);cv=String(valCol(f,'livello'))}
  let i=Math.max(0,op.findIndex(o=>o[0]===cv));if(car){const j=op.findIndex(o=>norm(o[1]).startsWith(norm(car)));if(j>=0)i=j}
  const tit=COLM[k][1]+(k==='sesso'&&fam.ps.length>1?' di '+(p.nome||'senza nome'):'');
  const pop=nuovoPop(`<div class="t">${esc(tit)}</div><div class="tbl" role="listbox" aria-label="${esc(tit)}">${op.map(o=>`<button type="button" role="option" class="tbo${o[0]===cv?' cur':''}" data-v="${o[0]}" aria-selected="${o[0]===cv}">${esc(o[1])}</button>`).join('')}</div>`,x.sub||x.td,'tbpop');
  const bt=$$('.tbo',pop);bt[i].focus();
  const scegli=v=>{chiudiPop();if(v!==cv){
      if(k==='sesso'){if(!impostaSesso(p,v)){tbFuoco();return}}else{const rp=vistaEl==='per'?[p]:fam.ps;setLiv(rp,+v);rp.forEach(q=>filt.keep.add(q.id))}
      modificato(`Modifica ${COLM[k][1].toLowerCase()}: ${unitLabelF(fam)}`);rendiFratelli();rendiDettaglio()}
    tbFuoco()};
  pop.addEventListener('click',e=>{const b=e.target.closest('.tbo');if(b)scegli(b.dataset.v)});
  pop.addEventListener('keydown',e=>{const j=bt.indexOf(document.activeElement),kk=e.key;
    if(kk==='ArrowDown'||kk==='ArrowUp'){e.preventDefault();bt[((j<0?0:j)+(kk==='ArrowDown'?1:-1)+bt.length)%bt.length].focus()}
    else if(kk==='Home'||kk==='End'){e.preventDefault();bt[kk==='Home'?0:bt.length-1].focus()}
    else if(kk==='Enter'||kk===' '){e.preventDefault();e.stopPropagation();if(j>=0)scegli(bt[j].dataset.v)}
    else if(kk==='Escape'||kk==='Tab'||kk==='F2'){e.preventDefault();e.stopPropagation();chiudiPop();tbFuoco()}
    else if(kk.length===1&&!e.ctrlKey&&!e.metaKey){const m=bt.findIndex(b=>norm(b.textContent).startsWith(norm(kk)));if(m>=0)bt[m].focus()}})}
/* Ruoli: la scelta di sempre (apriPopRuoli), raggiungibile da tastiera; Esc torna alla tabella. */
function tbRuoli(x,f){apriPopRuoli(f.fam||f,x.td);const pop=$('#pop');if(!pop)return;const b=$('[data-rk]',pop);if(b)b.focus();
  pop.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='F2'){e.preventDefault();e.stopPropagation();chiudiPop();tbFuoco()}});
  pop.addEventListener('click',e=>{const b=e.target.closest('[data-rk]');if(!b)return;const rk=b.dataset.rk,pid=b.closest('.pers').dataset.pid;
    setTimeout(()=>{const q=$('#pop');const nb=q&&q.querySelector(`.pers[data-pid="${pid}"] [data-rk="${rk}"]`);if(nb)nb.focus()},60)})}
/* ---- Selezione di righe (v0.61): segnaposto, completati nella v0.61 ---- */
function tbSelPota(){}
function tbSelAzzera(){}
function tbEstendi(){}
function tbMouseSel(){return false}
function tbTastiSel(){return false}
/* ---- Eventi ---- */
(()=>{const box=$('#f-tab');
  /* Clic: alla pressione la cella diventa attiva; un secondo clic sulla cella già attiva (anche il doppio clic) apre la modifica,
     al rilascio come in VALICO, così l'evento click raggiunge gli altri gestori. Un click senza pressione (lettori di schermo,
     codice) rende attiva la cella o la riga. */
  const cellaDi=e=>{const t=tbTab();if(!t)return null;const tr=e.target.closest('tbody tr[data-r]');if(!tr||!t.contains(tr))return null;
    const td=e.target.closest('td[data-c]')||tr.querySelector('td[data-c]');if(!td)return null;const sc=e.target.closest('.sc');
    const c={r:tr.dataset.r,k:td.dataset.c,s:sc?+sc.dataset.s:0};if(!sc&&$$('.sc',td).length>1&&TB.cur&&TB.cur.r===c.r&&TB.cur.k===c.k)c.s=TB.cur.s;return c};
  const premi=(e,c)=>{const x0=tbTrova(TB.cur),gia=!!x0&&TB.cur.r===c.r&&TB.cur.k===c.k&&x0.s===c.s&&!TB.ed;
    if(TB.ed)tbChiudiEd('resta',true,true);
    if(tbMouseSel(e,c))return false;
    tbAttiva(c,{apri:vistaEl==='fig'||!modTab,clic:true});
    if(!modTab&&innerWidth>1000&&$('#split-fr').classList.contains('coll'))comprimi();
    return gia};
  box.addEventListener('mousedown',e=>{TB.lento=null;if(e.button!==0)return;const c=cellaDi(e);if(!c||(TB.ed&&TB.ed.el.contains(e.target)))return;
    e.preventDefault();TB.md=Date.now();if(premi(e,c)&&tbModificabile(c.k))TB.lento=c});
  box.addEventListener('click',e=>{const c=cellaDi(e),l=TB.lento;TB.lento=null;if(!c||(TB.ed&&TB.ed.el.contains(e.target)))return;
    if(Date.now()-(TB.md||0)>800){premi(e,c);return}
    if(l&&l.r===c.r&&l.k===c.k&&l.s===c.s)tbApriEd()});
  box.addEventListener('keydown',e=>{const t=tbTab();if(!t||e.target!==t||e.isComposing)return;const k=e.key,mod=e.ctrlKey||e.metaKey;
    if(tbTastiSel(e))return;
    const fr={ArrowUp:'su',ArrowDown:'giu',ArrowLeft:'sx',ArrowRight:'dx'}[k];
    if(fr&&!mod&&!e.altKey){e.preventDefault();tbMuovi(fr,{est:e.shiftKey});return}
    if((k==='Home'||k==='End')&&!e.altKey){e.preventDefault();tbMuovi(mod?(k==='Home'?'prima':'ultima'):(k==='Home'?'inizio':'fine'));return}
    if((k==='PageUp'||k==='PageDown')&&!mod&&!e.altKey){e.preventDefault();tbMuovi(k==='PageUp'?'su':'giu',{n:10});return}
    if(!TB.cur||!tbTrova(TB.cur))return;
    const tipo=tbTipo(TB.cur.k),mf=tbModificabile(TB.cur.k);
    if(k==='F2'){e.preventDefault();e.stopPropagation();if(mf)tbApriEd();else tbPerche(TB.cur.k);return}
    if(k==='Enter'&&!mod&&!e.altKey){e.preventDefault();
      if(!modTab||vistaEl==='fig'){const x=tbTrova(TB.cur);seleziona(+x.tr.dataset.id,true);if(innerWidth>1000&&$('#split-fr').classList.contains('coll'))comprimi(false);return}
      if(mf)tbApriEd();else tbPerche(TB.cur.k);return}
    if(k==='Tab'&&!mod&&!e.altKey){const nx=modTab&&vistaEl!=='fig'?tbVicina(e.shiftKey?-1:1):null;if(nx){e.preventDefault();tbAttiva(nx)}return}
    if(mod||e.altKey)return;
    if(k===' '){e.preventDefault();if(mf&&tipo!=='testo')tbApriEd();return}
    if(k.length===1&&mf){
      if(tipo==='si'){const c=k.toLowerCase();if(c==='s'||c==='n'){e.preventDefault();tbApriEd({v:c==='s'})}return}
      if(tipo==='testo'||tipo==='lista'){e.preventDefault();tbApriEd({car:k})}}});
  /* una cella attiva perde il bordo pieno quando la tabella non ha il fuoco (CSS); il fuoco da tastiera ne attiva una */
  box.addEventListener('focusin',e=>{const t=tbTab();if(t&&e.target===t&&!TB.cur&&!TB.ed){const x=S.byId.has(S.selId)&&t.querySelector(`tbody tr[data-id="${S.selId}"]`);if(x){const p=tbPos(x)[0];if(p){TB.cur={r:x.dataset.r,k:p.k,s:p.s};tbMarca()}}}})})();
/* Guida dei tasti dell'elenco (menu «Altri comandi»). */
const TB_TASTI=[['Spostarsi',[['Clic','rende attiva la cella e seleziona la riga; la scheda segue la riga'],['Frecce','spostano la cella attiva; ← e → non cambiano la scheda'],['Home, Fine','prima e ultima cella della riga'],['Ctrl+Home, Ctrl+Fine','prima e ultima riga'],['Pag↑, Pag↓','dieci righe sopra o sotto'],['Tab, Maiusc+Tab','cella modificabile successiva o precedente; a fine riga passa alla riga sotto']]],
  ['Modificare (modalità «Modifica», viste «Famiglie» e «Membri»)',[['Invio, F2, doppio clic','aprono la modifica della cella attiva'],['Un carattere','apre la modifica e sostituisce il contenuto'],['Invio','conferma e passa alla riga sotto'],['Maiusc+Invio','conferma e resta sulla cella'],['Tab, Maiusc+Tab','confermano e passano alla cella successiva o precedente'],['Esc','annulla la modifica e ripristina il valore'],['Spazio, Invio','cambiano le celle sì/no (Casa, Auto, …)'],['S, N','impostano sì o no'],['Invio, Spazio','aprono l\'elenco di Sesso e Frequenza e i Ruoli; frecce e Invio per scegliere'],['Ctrl+Z, Ctrl+Y','annullano e ripetono; ogni conferma è una voce']]],
  ['Altro',[['F2 fuori dalla tabella','apre la pagina Elenco'],['Vista «Figli» e modalità «Dettaglio»','solo cella attiva e frecce; Invio apre la scheda']]]];
function tbAggiungiTasti(g,l){const x=TB_TASTI.find(v=>v[0]===g);if(x)x[1].push(...l);else TB_TASTI.splice(TB_TASTI.length-1,0,[g,l])}
function apriTastiElenco(){modale(`<h2>Tasti dell'elenco</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.2rem 0 .6rem">La tabella risponde ai tasti quando ha il fuoco: un clic su una cella. Su telefono l'elenco a schede resta com'è.</div>
  <div class="tbk">${TB_TASTI.map(([g,l])=>`<h3>${esc(g)}</h3><dl>${l.map(([k,d])=>`<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join('')}</div>
  <div class="row" style="justify-content:flex-end;margin-top:.8rem"><button class="btn pri" id="tbk-ok" type="button">Chiudi</button></div>`,h=>{$('#tbk-ok',h).addEventListener('click',chiudiHost)})}
$('#f-tasti').addEventListener('click',apriTastiElenco);
Object.assign(window.__tesseract,{TB,tbAttiva,tbMuovi,tbApriEd,tbChiudiEd,tbNorm,tbVicina,tbTrova,apriTastiElenco,TB_TASTI,renderSicuro});
