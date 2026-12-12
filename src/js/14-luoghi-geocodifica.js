/* ---- Luoghi di celebrazione ---- */
function rendiLuoghi(){const b=$('#m-luoghi');if(!b)return;
  b.innerHTML=S.luoghi.map(l=>`<div class="lu${S.mapSel==='L'+l.id?' sel':''}" data-id="${l.id}"><div class="inl" style="align-items:center"><input type="text" data-c="nome" value="${esc(l.nome)}" placeholder="Nome del luogo"><button class="btn gh sm" data-vai="1" title="Mostra sulla mappa" style="flex:none"${l.lat==null?' disabled':''}>${ic('map','s')}</button><button class="btn gh sm" data-del="1" aria-label="Rimuovi il luogo" style="flex:none">${ic('x','s')}</button></div><input type="text" data-c="ind" value="${esc(l.ind)}" placeholder="Indirizzo"><small class="mut">${l.lat==null?(l.ind?'senza posizione: usare «Geocodifica indirizzi»':'indirizzo mancante'):'posizionato sulla mappa'}</small></div>`).join('')||'<div class="mut" style="font-size:.84rem;margin-bottom:.4rem">Nessun luogo inserito.</div>'}
$('#m-luoghi').addEventListener('input',e=>{const t=e.target,r=t.closest('.lu');if(!r||!t.dataset.c)return;const l=S.luoghi.find(x=>x.id===+r.dataset.id);if(!l)return;l[t.dataset.c]=t.value;if(t.dataset.c==='ind'){l.lat=l.lng=null}modificato('Luogo di celebrazione modificato: '+(l.nome||'senza nome'),'L'+l.id+t.dataset.c)});
$('#m-luoghi').addEventListener('change',e=>{if(e.target.dataset.c==='ind'){Mappa.sporca=true;rendiLuoghi();rendiMapLista();Mappa.mostra()}});
$('#m-luoghi').addEventListener('click',e=>{const r=e.target.closest('.lu');if(!r)return;const l=S.luoghi.find(x=>x.id===+r.dataset.id);if(!l)return;
  if(e.target.closest('[data-vai]'))selFam('L'+l.id,true);
  else if(e.target.closest('[data-del]')){S.luoghi=S.luoghi.filter(x=>x!==l);if(S.mapSel==='L'+l.id)S.mapSel=null;modificato('Luogo di celebrazione eliminato: '+(l.nome||'senza nome'));Mappa.sporca=true;rendiLuoghi();Mappa.mostra()}});
$('#m-luogo-add').addEventListener('click',()=>{const l={id:S.luoghi.reduce((m,x)=>Math.max(m,x.id),0)+1,nome:'',ind:'',lat:null,lng:null};S.luoghi.push(l);modificato('Luogo di celebrazione aggiunto');rendiLuoghi();const i=$(`#m-luoghi .lu[data-id="${l.id}"] input`);if(i)i.focus()});
/* ---- Geocodifica: si invia solo la stringa dell'indirizzo, mai i nomi ---- */
async function geocodifica(ind){
  const m=S.impost.mappa,q=encodeURIComponent(ind),k=encodeURIComponent(m.chiave||'');
  const get=async u=>{let r;try{r=await fetch(u)}catch(e){const x=new Error('Servizio di geocodifica non raggiungibile.');x.fatale=true;throw x}
    if(r.status===401||r.status===403){const x=new Error('Chiave API non valida o non autorizzata.');x.fatale=true;throw x}
    if(r.status===429){const x=new Error('Troppe richieste: riprovare più tardi.');x.fatale=true;throw x}
    if(!r.ok)throw new Error('Errore '+r.status);return r.json()};
  if(m.fornitore==='geoapify'&&m.chiave){const j=await get(`https://api.geoapify.com/v1/geocode/search?text=${q}&filter=countrycode:it&limit=1&format=json&apiKey=${k}`);const x=j.results&&j.results[0];return x?{lat:x.lat,lng:x.lon}:null}
  if(m.fornitore==='maptiler'&&m.chiave){const j=await get(`https://api.maptiler.com/geocoding/${q}.json?country=it&limit=1&key=${k}`);const x=j.features&&j.features[0];return x?{lat:x.center[1],lng:x.center[0]}:null}
  const j=await get(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=it&q=${q}`);return j[0]?{lat:+j[0].lat,lng:+j[0].lon}:null}
const dentroMilano=r=>r&&r.lat>45.36&&r.lat<45.58&&r.lng>9.02&&r.lng<9.32;
let geoInCorso=false;
async function geocodificaMancanti(){
  if(geoInCorso)return;
  const lav=[...famiglieAttive().filter(f=>f.lat==null&&f.ind.trim()).map(f=>({ind:f.ind,ap:r=>f.ps.forEach(p=>{p.lat=r.lat;p.lng=r.lng})})),...S.luoghi.filter(l=>l.lat==null&&l.ind.trim()).map(l=>({ind:l.ind,ap:r=>{l.lat=r.lat;l.lng=r.lng}}))];
  if(!lav.length){toast('Tutti gli indirizzi hanno già una posizione.');return}
  const m=S.impost.mappa,lento=!(m.chiave&&m.fornitore!=='osm');geoInCorso=true;const btn=$('#m-geo');btn.disabled=true;let ok=0,ko=0,fine=null;
  for(let i=0;i<lav.length;i++){btn.textContent=`Geocodifica ${i+1}/${lav.length}…`;
    try{const r=await geocodifica(lav[i].ind);if(dentroMilano(r)){lav[i].ap(r);ok++}else ko++}catch(e){ko++;if(e.fatale){fine=e.message;break}}
    if(lento)await new Promise(r=>setTimeout(r,1100))}
  geoInCorso=false;btn.disabled=false;if(ok)modificato(`Geocodifica degli indirizzi: ${ok} posizioni trovate`);rendiLuoghi();Mappa.mostra();toast(fine||`Posizioni trovate: ${ok}. Non trovate o fuori Milano: ${ko}.`)}
$('#m-geo').addEventListener('click',geocodificaMancanti);
/* ---- Suggerimenti per gli indirizzi: il testo digitato è inviato al servizio di geocodifica scelto in Impostazioni ---- */
const AC_SEL='#m-luoghi input[data-c="ind"], #detail-body input[data-k="indirizzo"], #f-tab input[data-k="indirizzo"]';
const AC={t:0,n:0,box:null,idx:-1,items:[],inp:null,sk:false};
function acChiudi(){clearTimeout(AC.t);AC.n++;if(AC.box){AC.box.remove();AC.box=null}AC.items=[];AC.idx=-1}
async function acCerca(q){const m=S.impost.mappa,k=encodeURIComponent(m.chiave||''),e=encodeURIComponent(q);
  const comp=(n,via,civ,cap,cit)=>[(n&&n!==via?n:''),[via,civ].filter(Boolean).join(' '),[cap,cit].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('ac '+r.status);return r.json()};
  let l=[];
  if(m.fornitore==='geoapify'&&m.chiave){const j=await get(`https://api.geoapify.com/v1/geocode/autocomplete?text=${e}&filter=countrycode:it&bias=proximity:9.19,45.4642&limit=6&format=json&apiKey=${k}`);l=(j.results||[]).map(x=>({t:comp(x.name&&x.street?x.name:'',x.street||x.name,x.housenumber,x.postcode,x.city||x.town||x.village),lat:x.lat,lng:x.lon}))}
  else if(m.fornitore==='maptiler'&&m.chiave){const j=await get(`https://api.maptiler.com/geocoding/${e}.json?country=it&autocomplete=true&limit=6&proximity=9.19,45.4642&key=${k}`);l=(j.features||[]).map(x=>({t:x.place_name||x.text,lat:x.center[1],lng:x.center[0]}))}
  else{const j=await get(`https://photon.komoot.io/api/?q=${e}&limit=8&lat=45.4642&lon=9.19&location_bias_scale=0.5`);
    l=(j.features||[]).filter(f=>f.properties&&f.properties.countrycode==='IT').map(f=>{const p=f.properties,via=p.street||(p.osm_key==='highway'?p.name:''),nome=p.street?p.name:(p.osm_key==='highway'?'':p.name);return {t:comp(nome,via,p.housenumber,p.postcode,p.city||p.district),lat:f.geometry.coordinates[1],lng:f.geometry.coordinates[0]}})}
  const v=new Set();return l.filter(x=>x.t&&!v.has(x.t)&&v.add(x.t)).slice(0,6)}
function acMostra(inp,l){acChiudi();if(!l.length)return;AC.inp=inp;AC.items=l;const b=document.createElement('div');b.className='acbox';b.setAttribute('role','listbox');
  b.innerHTML=l.map((x,i)=>`<button type="button" role="option" data-i="${i}">${esc(x.t)}</button>`).join('')+'<div class="acfn">Suggerimenti da un servizio esterno di geocodifica</div>';
  document.body.appendChild(b);const r=inp.getBoundingClientRect(),w=Math.max(r.width,260);b.style.width=w+'px';b.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
  let top=r.bottom+4;if(top+b.offsetHeight>innerHeight-8)top=Math.max(8,r.top-b.offsetHeight-4);b.style.top=top+'px';
  b.addEventListener('pointerdown',ev=>{ev.preventDefault();const bt=ev.target.closest('button[data-i]');if(bt)acScegli(+bt.dataset.i)});AC.box=b}
function acScegli(i){const x=AC.items[i],inp=AC.inp;if(!x||!inp)return;acChiudi();AC.sk=true;inp.value=x.t;inp.dispatchEvent(new Event('input',{bubbles:true}));
  const lu=inp.closest('.lu');
  if(lu){const l=S.luoghi.find(v=>v.id===+lu.dataset.id);if(l){l.lat=x.lat;l.lng=x.lng}}
  else{const tr=inp.closest('tr[data-id]'),p0=tr?S.byId.get(+tr.dataset.id):S.byId.get(S.selId);if(p0)famDi(p0).ps.forEach(p=>{p.lat=x.lat;p.lng=x.lng})}
  Mappa.sporca=true;inp.dispatchEvent(new Event('change',{bubbles:true}));AC.sk=false}
document.addEventListener('input',e=>{const t=e.target;if(AC.sk||!(t instanceof HTMLInputElement)||!t.matches(AC_SEL))return;
  clearTimeout(AC.t);const q=t.value.trim();if(q.length<3){acChiudi();return}
  const my=++AC.n;AC.t=setTimeout(async()=>{try{const r=await acCerca(q);if(my!==AC.n||document.activeElement!==t)return;acMostra(t,r)}catch(x){acChiudi()}},350)});
document.addEventListener('keydown',e=>{if(!AC.box||e.target!==AC.inp)return;const bt=$$('button',AC.box);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();AC.idx=(AC.idx+(e.key==='ArrowDown'?1:-1)+bt.length)%bt.length;bt.forEach((b,i)=>b.classList.toggle('on',i===AC.idx))}
  else if(e.key==='Enter'&&AC.idx>=0){e.preventDefault();acScegli(AC.idx)}
  else if(e.key==='Escape'){e.stopPropagation();acChiudi()}},true);
document.addEventListener('focusout',e=>{if(e.target===AC.inp)acChiudi()});
addEventListener('resize',acChiudi);


