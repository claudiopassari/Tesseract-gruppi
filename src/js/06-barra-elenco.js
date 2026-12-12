/* ---- Barra degli strumenti dell'elenco ---- */
$('#f-ruoli-chips').innerHTML=RUOLI.map(([k,s,t])=>`<button class="chip" data-rk="${k}" type="button" aria-pressed="false">${t}</button>`).join('');
$('#f-ruoli').addEventListener('click',e=>{const b=e.target.closest('[data-rk]');if(b){const k=b.dataset.rk;filt.ruoli.has(k)?filt.ruoli.delete(k):filt.ruoli.add(k);rendiFratelli();return}const m=e.target.closest('#f-rmode button');if(m){filt.rmode=m.dataset.v;rendiFratelli()}});
(()=>{const b=$('#f-altro'),m=$('#f-amenu'),ch=()=>{m.hidden=true;b.setAttribute('aria-expanded','false')},
  pos=()=>{const r=b.getBoundingClientRect(),W=innerWidth,H=innerHeight,mg=8;m.style.maxHeight=(H-2*mg)+'px';const mw=m.offsetWidth,mh=m.offsetHeight;
    let l=Math.max(mg,Math.min(r.right-mw,W-mw-mg)),t=r.bottom+4;if(t+mh>H-mg){const su=r.top-4-mh;t=su>=mg?su:Math.max(mg,H-mh-mg)}
    m.style.left=l+'px';m.style.top=t+'px'};
  b.addEventListener('click',e=>{e.stopPropagation();const o=m.hidden;m.hidden=!o;b.setAttribute('aria-expanded',String(o));if(o)pos()});
  m.addEventListener('click',e=>{if(e.target.closest('.btn'))setTimeout(ch,0)});
  document.addEventListener('click',e=>{if(!m.hidden&&!e.target.closest('#f-amenu'))ch()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')ch()});
  addEventListener('resize',()=>{if(!m.hidden)pos()});
  document.addEventListener('scroll',e=>{if(!m.hidden&&!m.contains(e.target))ch()},true)})();
/* Pressione prolungata (dito): mostra l'etichetta dei pulsanti che sono solo icone. */
(()=>{const SEL='.btn[title],.ib[title],.ib2[title],.tg2[title]';let t=null,tip=null,bloc=false,bt=null;
  const nascondi=()=>{if(tip){tip.remove();tip=null}};
  const mostra=el=>{const x=el.getAttribute('title')||el.getAttribute('aria-label');if(!x)return;nascondi();tip=document.createElement('div');tip.className='lptip';tip.textContent=x;document.body.appendChild(tip);
    const r=el.getBoundingClientRect(),w=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';tip.style.top=Math.max(6,r.top-tip.offsetHeight-8)+'px'};
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const el=e.target.closest(SEL);if(!el)return;clearTimeout(t);t=setTimeout(()=>{mostra(el);bloc=true},420)},true);
  const fine=()=>{clearTimeout(t);if(tip){clearTimeout(bt);bt=setTimeout(()=>{nascondi();bloc=false},1500)}else bloc=false};
  document.addEventListener('pointerup',fine,true);document.addEventListener('pointercancel',()=>{clearTimeout(t);nascondi();bloc=false},true);
  document.addEventListener('click',e=>{if(bloc){e.preventDefault();e.stopPropagation();bloc=false}},true);
  document.addEventListener('contextmenu',e=>{if(e.target.closest(SEL)&&matchMedia('(pointer:coarse)').matches)e.preventDefault()})})();
$$('.par>h2').forEach(h=>h.addEventListener('click',()=>{if(innerWidth<=760)h.parentElement.classList.toggle('coll')}));
if(innerWidth<=760)$$('.par').forEach(p=>p.classList.add('coll'));
$('#f-tipo').addEventListener('click',e=>{const b=e.target.closest('button');if(b){filt.tipo=b.dataset.v;rendiFratelli()}});
$('#f-vis').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vistaEl=b.dataset.v==='per'?'per':'fam';LS.s('vistaElenco',vistaEl);rendiFratelli()});
$('#f-prs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v==='pers')return;applicaPreset(b.dataset.v)});
let _cardPrev=modoCard();addEventListener('resize',()=>{const c=modoCard();if(c!==_cardPrev){_cardPrev=c;rendiFratelli()}});
$('#f-pan').addEventListener('click',()=>{if(innerWidth<=1000)pannelloOv(!$('#detail').classList.contains('ov'));else comprimi()});
$('#d-back').addEventListener('click',()=>pannelloOv(false));
$('#f-conta').addEventListener('click',e=>{if(e.target.closest('[data-showin]')){filt.fmin=-1;rendiFratelli()}});
$('#f-flags').addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(!b)return;const k=b.dataset.fl;filt.fl.has(k)?filt.fl.delete(k):filt.fl.add(k);rendiFratelli()});
$('#f-q').addEventListener('input',e=>{filt.q=e.target.value;rendiFratelli()});
$('#f-reset').addEventListener('click',azzeraFiltri);
rngF=creaRange($('#f-rng'),(a,b)=>{filt.fmin=a;filt.fmax=b;rendiFratelli()});
$('#f-col').addEventListener('click',e=>{e.stopPropagation();apriColonne(e.currentTarget)});
$('#f-undo').addEventListener('click',annullaDati);$('#f-redo').addEventListener('click',ripetiDati);
$('#f-nuovo').addEventListener('click',async()=>{
  const nv=await dlgPersona({tit:'Nuova persona',ok:'Aggiungi'});if(!nv)return;
  azzeraFiltri();const p=normP({id:nuovoId(),nome:nv.nome,cognome:nv.cognome,sesso:nv.sesso,casa:true,auto:true});S.persone.push(p);riindicizza();ordina();modificato('Nuova persona inserito');S.selId=p.id;rendiFratelli();rendiDettaglio();
  const r=$(`#f-tab tr[data-id="${p.id}"]`);if(r)r.scrollIntoView({block:'center'});if(innerWidth<=1000)pannelloOv(true);else if($('#split-fr').classList.contains('coll'))comprimi(false);const i=$('#detail-body [data-k=tel]');if(i)i.focus()});

