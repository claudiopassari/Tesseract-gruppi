/* ---- Calendar (calendario predefinito dell'account) ---- */
const CAL='https://www.googleapis.com/calendar/v3/calendars/primary/events';
const dtLocale=s=>{const d=new Date(s);return `${ymd(d)}T${z2(d.getHours())}:${z2(d.getMinutes())}`};
const aHtml=t=>String(t||'').replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'').trim();/* v0.43: testo semplice, senza tag: l'app Calendario di Apple non interpreta l'HTML */
const daHtml=t=>String(t||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|ul|ol)>/gi,'\n').replace(/<li>/gi,'- ').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\n{3,}/g,'\n\n').trim();
async function copiaTesto(t,msg){msg=msg||'Testo copiato negli appunti.';try{await navigator.clipboard.writeText(t);toast(msg);return}catch(e){}
  const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();toast(ok?msg:'Copia non riuscita: seleziona il testo e copialo a mano.')}
function daG(ev){
  if(ev.status==='cancelled'||!ev.start)return null;
  const pr=(ev.extendedProperties&&ev.extendedProperties.private)||{},tg=!!ev.start.date;
  const inizio=tg?ev.start.date+'T00:00':dtLocale(ev.start.dateTime),fine=ev.end?(tg?ev.end.date+'T00:00':dtLocale(ev.end.dateTime)):inizio;
  const e={id:ev.id,tipo:pr.tess&&(pr.tipo==='sabato'||pr.tipo==='martedi')?pr.tipo:'altro',titolo:ev.summary||'(senza titolo)',inizio,fine,luogo:ev.location||'',descrizione:daHtml(ev.description||''),tuttoGiorno:tg,membri:[]};
  if(pr.tess&&e.tipo!=='altro'){let s='';const n=+pr.n||0;for(let i=0;i<n;i++)s+=pr['s'+i]||'';
    try{const j=JSON.parse(s);if(j.u){e.unita=j.u;e.membri=j.u.flat()}else if(j.g){e.gruppi=j.g.map(g=>({unita:g.u,resp:g.r}));e.membri=e.gruppi.flatMap(g=>g.unita).flat()}}catch(x){}}
  try{unRimappaEv(e)}catch(x){}
  return e}
function perG(o,agg){
  const pr={tess:'1',tipo:o.tipo},st=o.unita?{u:o.unita}:o.gruppi?{g:o.gruppi.map(g=>({u:g.unita,r:g.resp}))}:null;let n=0;
  if(st){const s=JSON.stringify(st);n=Math.ceil(s.length/800);pr.n=String(n);for(let i=0;i<n;i++)pr['s'+i]=s.slice(i*800,(i+1)*800)}
  if(agg)for(let i=n;i<24;i++)pr['s'+i]=null;
  const d=o.inizio.slice(0,10),h1=o.inizio.slice(11,16),h2=o.fine.slice(11,16);let d2=o.fine.slice(0,10);
  if(d2+h2<=d+h1){const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+1);d2=ymd(x)}
  return {summary:o.titolo,location:o.luogo||'',description:aHtml(o.descrizione||''),start:{dateTime:`${d}T${h1}:00`,timeZone:'Europe/Rome'},end:{dateTime:`${d2}T${h2}:00`,timeZone:'Europe/Rome'},extendedProperties:{private:pr}}}
async function calLista(a,b,soloApp){let pt='',out=[];
  do{const j=await api(`${CAL}?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${enc(a.toISOString())}&timeMax=${enc(b.toISOString())}`+(soloApp?`&privateExtendedProperty=${enc('tess=1')}`:'')+(pt?`&pageToken=${enc(pt)}`:''));
    out.push(...(j.items||[]).map(daG).filter(Boolean));pt=j.nextPageToken||''}while(pt);return out}
const unisciEv=l=>{l.forEach(e=>{const i=S.eventi.findIndex(x=>x.id===e.id);if(i>=0)S.eventi[i]=e;else S.eventi.push(e)})};
async function caricaStorico(){const a=new Date();a.setDate(a.getDate()-Math.max(1830,Math.ceil(S.impost.mesi*30.5)));const b=new Date();b.setDate(b.getDate()+200);const l=await calLista(a,b,true);unisciEv(l);stRecupera(l);rinfresca()}
async function calCrea(o){for(let t=0;t<3;t++){const id='tess'+Date.now().toString(32)+Math.random().toString(32).slice(2,6);
  try{const body=perG(o,false);body.id=id;return daG(await api(CAL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}))}catch(e){if(e.status!==409)throw e}}
  throw new Error('Impossibile creare l\'evento.')}
const calAggiorna=async(id,o)=>daG(await api(`${CAL}/${enc(id)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(perG(o,true))}));
async function salvaEvento(o,e){
  let r;
  if(G.stato==='google'){r=e?await calAggiorna(e.id,o):await calCrea(o);unisciEv([r])}
  else if(e){Object.assign(e,o);r=e}else{r=Object.assign({id:'e'+Date.now()+Math.random().toString(36).slice(2,6)},o);S.eventi.push(r)}
  registra('calendario',`${e?'Aggiornato':'Pubblicato'} l'evento «${o.titolo}» del ${o.inizio.slice(0,10).split('-').reverse().join('/')}`);aggiornaIndicatore();return r}
async function eliminaEvento(id){const x=S.eventi.find(v=>v.id===id);if(G.stato==='google'){try{await api(`${CAL}/${enc(id)}`,{method:'DELETE'})}catch(e){if(e.status!==410&&e.status!==404)throw e}}S.eventi=S.eventi.filter(v=>v.id!==id);registra('calendario',`Eliminato l'evento «${x?x.titolo:id}»`);aggiornaIndicatore()}


