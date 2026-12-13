/* ---- Calendario: esportazione e importazione ---- */
const icsEsc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1');
const icsUnesc=s=>String(s||'').replace(/\\n/gi,'\n').replace(/\\([,;\\])/g,'$1');
const icsDt=s=>s.replace(/[-:]/g,'')+'00';
const icsFold=l=>{const o=[];while(l.length>74){o.push(l.slice(0,74));l=' '+l.slice(74)}o.push(l);return o.join('\r\n')};
const VTZ=['BEGIN:VTIMEZONE','TZID:Europe/Rome','BEGIN:DAYLIGHT','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','DTSTART:19700329T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','DTSTART:19701025T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','END:STANDARD','END:VTIMEZONE'];
function costruisciICS(evs){const st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),r=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tesseract//IT','CALSCALE:GREGORIAN','METHOD:PUBLISH',...VTZ];
  evs.forEach(e=>{r.push('BEGIN:VEVENT','UID:'+e.id+'@tesseract','DTSTAMP:'+st,'DTSTART;TZID=Europe/Rome:'+icsDt(e.inizio),'DTEND;TZID=Europe/Rome:'+icsDt(e.fine||e.inizio),'SUMMARY:'+icsEsc(e.titolo));
    if(e.luogo)r.push('LOCATION:'+icsEsc(e.luogo));if(e.descrizione)r.push('DESCRIPTION:'+icsEsc(e.descrizione));r.push('X-TESSERACT-TIPO:'+e.tipo,'END:VEVENT')});
  r.push('END:VCALENDAR');return r.map(icsFold).join('\r\n')+'\r\n'}
function icsData(v,par){v=String(v).trim();const m=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(v);if(!m)return null;
  if(!m[4])return {s:`${m[1]}-${m[2]}-${m[3]}T00:00`,g:true};
  if(m[7]){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]));return {s:dtLocale(d.toISOString())}}
  return {s:`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`}}
function leggiICS(t){const ev=[];let cur=null,ric=0;
  t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/).forEach(r=>{
    if(r==='BEGIN:VEVENT'){cur={tipo:'altro',titolo:'',luogo:'',descrizione:''};return}
    if(r==='END:VEVENT'){if(cur&&cur.inizio){if(!cur.fine||cur.fine<=cur.inizio){const d=new Date(cur.inizio);d.setHours(d.getHours()+1);cur.fine=dtLocale(d.toISOString())}ev.push(cur)}cur=null;return}
    if(!cur)return;const i=r.indexOf(':');if(i<0)return;const nome=r.slice(0,i).split(';')[0].toUpperCase(),val=r.slice(i+1);
    if(nome==='SUMMARY')cur.titolo=icsUnesc(val);else if(nome==='LOCATION')cur.luogo=icsUnesc(val);else if(nome==='DESCRIPTION')cur.descrizione=icsUnesc(val);
    else if(nome==='UID')cur.id=val.replace(/@tesseract$/,'');else if(nome==='RRULE')ric++;
    else if(nome==='DTSTART'){const d=icsData(val);if(d){cur.inizio=d.s;if(d.g)cur.tuttoGiorno=true}}
    else if(nome==='DTEND'){const d=icsData(val);if(d)cur.fine=d.s}});
  ev.ricorrenze=ric;return ev}
async function eventiExport(tutti){if(G.stato!=='google')return S.eventi.filter(e=>tutti||e.tipo!=='altro');
  const a=new Date();a.setDate(a.getDate()-Math.max(1830,Math.ceil(S.impost.mesi*30.5)));const b=new Date();b.setDate(b.getDate()+400);return calLista(a,b,!tutti)}
async function esportaCal(fmt){
  const btn=$(`#x-${fmt}`);btn.disabled=true;
  try{const evs=(await eventiExport($('#x-tutti').checked)).filter(e=>!evCompleanno(e)).sort((a,b)=>a.inizio.localeCompare(b.inizio));
    if(!evs.length){toast('Nessun evento da esportare.');return}
    const base=`TesserACT_${comSan()}_Calendario_${ymd(new Date())}`,nome=base+'.'+(fmt==='ics'?'ics':'json'),mime=fmt==='ics'?'text/calendar':'application/json';
    const testo=fmt==='ics'?costruisciICS(evs):JSON.stringify({tesseract:'eventi',versione:1,eventi:evs.map(e=>({id:e.id,tipo:e.tipo,titolo:e.titolo,inizio:e.inizio,fine:e.fine,luogo:e.luogo,descrizione:e.descrizione,tuttoGiorno:!!e.tuttoGiorno,unita:e.unita,gruppi:e.gruppi}))},null,1);
    scarica(nome,testo,mime+';charset=utf-8');
    if(G.stato==='google'&&$('#x-drive').checked){try{await driveCrea(nome,testo,await cartella('export'),mime);toast(`Esportati ${evs.length} eventi: file scaricato e copiato su Drive.`)}catch(er){errore(er)}}else toast(`Esportati ${evs.length} eventi.`);
    registra('calendario',`Esportati ${evs.length} eventi (${nome})`);aggiornaIndicatore()
  }catch(e){errore(e)}finally{btn.disabled=false}}
async function importaCal(file){
  const t=await file.text();let evs=[],ric=0;
  if(/\.json$/i.test(file.name)||t.trim().startsWith('{')){try{evs=(JSON.parse(t).eventi||[]).filter(e=>e&&e.inizio)}catch(e){toast('File JSON non valido.');return}}
  else{evs=leggiICS(t);ric=evs.ricorrenze||0}
  evs=evs.map(e=>Object.assign({tipo:'altro',titolo:'(senza titolo)',luogo:'',descrizione:''},e,{fine:e.fine||e.inizio}));
  if(!evs.length){toast('Nessun evento riconosciuto nel file.');return}
  const nuovi=evs.filter(e=>!S.eventi.some(x=>x.id===e.id||(x.titolo===e.titolo&&x.inizio===e.inizio))).slice(0,300);
  modale(`<h2>Importa nel calendario</h2><p style="margin:.3rem 0 .8rem;line-height:1.5">Eventi nel file: <b>${evs.length}</b>. Da inserire: <b>${nuovi.length}</b>. Già presenti, saltati: <b>${evs.length-nuovi.length}</b>.${evs.length-nuovi.length<0?'':''}</p>${ric?`<div class="note" style="margin-bottom:.8rem"><svg class="i s"><use href="#i-info"/></svg><span>${ric} eventi sono ricorrenti: le ripetizioni non sono importate, solo la prima occorrenza.</span></div>`:''}<div class="mut" style="font-size:.8rem;margin-bottom:1rem">${G.stato==='google'?'Gli eventi saranno creati nel calendario predefinito dell\'account.':'Modalità demo: gli eventi restano in memoria.'} Nel file JSON di Tesseract i gruppi si riferiscono ai fratelli dello stesso elenco.</div><div class="row" style="justify-content:flex-end"><button class="btn" data-x="1" type="button">Annulla</button><button class="btn pri" id="ic-ok" type="button"${nuovi.length?'':' disabled'}>Importa ${nuovi.length} eventi</button></div>`,h=>{
    $('#ic-ok',h).addEventListener('click',async()=>{const b=$('#ic-ok',h);b.disabled=true;let n=0,ko=0;
      for(const e of nuovi){b.textContent=`Importazione ${n+ko+1}/${nuovi.length}…`;const o={tipo:e.tipo,titolo:e.titolo,inizio:e.inizio,fine:e.fine,luogo:e.luogo,descrizione:e.descrizione,tuttoGiorno:false,membri:[]};
        if(e.unita){o.unita=e.unita;o.membri=e.unita.flat()}else if(e.gruppi){o.gruppi=e.gruppi;o.membri=e.gruppi.flatMap(g=>g.unita).flat()}
        try{await salvaEvento(o,null);n++}catch(er){ko++;if(er.sess){errore(er);break}}}
      chiudiHost();registra('calendario',`Importati ${n} eventi da ${file.name}${ko?` (${ko} non riusciti)`:''}`);stRecupera();aggiornaIndicatore();rendiCal();toast(`Importati ${n} eventi${ko?`, ${ko} non riusciti`:''}.`)})})}
$('#x-ics').addEventListener('click',()=>esportaCal('ics'));$('#x-json').addEventListener('click',()=>esportaCal('json'));
$('#x-imp').addEventListener('click',()=>$('#x-file').click());
const nrm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
function riconosciRiga(riga,IX){const t=new Set(nrm(riga).split(' ').filter(Boolean)),m=new Map();
  for(const x of IX){if(!x.c.length||!x.n.length||!x.c.every(w=>t.has(w))||!t.has(x.n[0]))continue;const sc=x.n.every(w=>t.has(w))?2:1,k=x.c.join(' ')+'|'+x.n[0];if(!m.has(k)||m.get(k).sc<sc)m.set(k,{id:x.id,sc})}
  return [...m.values()].map(a=>a.id)}
function unitaDa(ids){const s=new Set(ids),vis=new Set(),out=[];ids.forEach(id=>{if(vis.has(id))return;vis.add(id);const p=S.byId.get(id),c=p&&partner(p);if(c&&s.has(c.id)&&!vis.has(c.id)){vis.add(c.id);out.push([id,c.id].sort((a,b)=>a-b))}else out.push([id])});return out}
function analizzaTesto(testo){const IX=S.persone.map(p=>({id:p.id,c:nrm(p.cognome).split(' ').filter(Boolean),n:nrm(p.nome).split(' ').filter(Boolean)})),gruppi=[];let cur=null,nonric=[],resp=null;
  const chiudi=()=>{if(cur&&cur.ids.length)gruppi.push(cur);cur=null};
  String(testo||'').split(/\n/).forEach(r0=>{const r=r0.replace(/^[\s\-•*·–]+|^\d+[.)]\s+/g,'').trim();if(!r)return;
    if(/^gruppo\b/i.test(r)){chiudi();cur={ids:[],resp:null};const rest=r.replace(/^gruppo(?:\s+di\s+\w+)?\s*\d*\s*[:\-–]?\s*/i,'').trim();
      if(rest)rest.split(/\s*[,;]\s*/).filter(Boolean).forEach((pz,k)=>{const ids=riconosciRiga(pz,IX);if(ids.length){ids.forEach(i=>{if(!cur.ids.includes(i))cur.ids.push(i)});if(/[\[(](?:resp|ref)/i.test(pz)||(k===0&&/[A-ZÀ-Ý]{2}/.test(pz)&&pz===pz.toUpperCase()))cur.resp=Math.min(...ids)}else if(pz.length>2&&pz.length<70)nonric.push(pz)});
      return}
    const ids=riconosciRiga(r,IX);if(!cur)cur={ids:[],resp:null};
    if(ids.length){ids.forEach(i=>{if(!cur.ids.includes(i))cur.ids.push(i)});if(/[\[(](?:resp|ref)/i.test(r)||/\b(?:resp|ref)\./i.test(r))cur.resp=Math.min(...ids)}
    else if(r.length>2&&!/^(\d{1,2}[\/.]\d{1,2}|ore\b|luogo|via\b|presso)/i.test(r)&&r.length<70)nonric.push(r)});
  chiudi();const tipo=gruppi.length>1?'martedi':'sabato';
  const gs=gruppi.map(g=>{const us=unitaDa(g.ids);const rk=g.resp!=null?us.findIndex(u=>u.includes(g.resp)):-1;if(rk>0)us.unshift(us.splice(rk,1)[0]);return {unita:us,resp:us.length?uk(us[0]):null}});
  return {tipo,gruppi:gs,unita:gs.length===1||tipo==='sabato'?gs.flatMap(g=>g.unita):null,nonric,n:gs.reduce((s,g)=>s+g.unita.flat().length,0)}}
async function importaPassati(){
  if(G.stato!=='google'&&!S.eventi.some(e=>e.tipo==='altro')){toast('Occorre l\'accesso Google per leggere il calendario.');return}
  modale(`<h2>Preparazioni passate</h2><div class="mut" style="font-size:.84rem;line-height:1.5;margin:.3rem 0 .8rem">Legge gli eventi già presenti nel calendario, riconosce i nomi dei fratelli nella descrizione e, per gli eventi scelti, registra l'elenco nell'evento stesso (testo e orario restano invariati). In questo modo le preparazioni contano nei contatori. Solo gli eventi creati dall'account collegato sono modificabili.</div>
    <div class="fld"><label for="ip-per">Periodo</label><select id="ip-per"><option value="1">ultimo anno</option><option value="2">ultimi 2 anni</option><option value="3" selected>ultimi 3 anni</option><option value="5">ultimi 5 anni</option></select></div>
    <div id="ip-ris"></div><div class="row" style="justify-content:flex-end;margin-top:1rem"><button class="btn" data-x="1" type="button">Chiudi</button><button class="btn" id="ip-cerca" type="button">Cerca eventi</button><button class="btn pri" id="ip-ok" type="button" hidden>Importa</button></div>`,h=>{
    let cand=[];
    const conta=()=>{const n=$$('.imp-r',h).filter(r=>$('input[type=checkbox]',r).checked&&$('select',r).value!=='-').length;const b=$('#ip-ok',h);b.textContent=`Importa ${n} eventi`;b.disabled=!n};
    $('#ip-cerca',h).addEventListener('click',async()=>{const b=$('#ip-cerca',h);b.disabled=true;b.textContent='Ricerca…';
      try{const a=new Date();a.setFullYear(a.getFullYear()-(+$('#ip-per',h).value));const now=new Date();
        const l=G.stato==='google'?await calLista(a,now,false):S.eventi.filter(e=>new Date(e.inizio)>=a&&new Date(e.inizio)<=now);
        cand=l.filter(e=>e.tipo==='altro'&&e.descrizione).map(e=>({e,r:analizzaTesto(e.descrizione)})).filter(x=>x.r.n>=2).sort((x,y)=>y.e.inizio.localeCompare(x.e.inizio));
        const pre=/prepar|celebr|eucar|sabato|marted|gruppi|case|parola/i;
        $('#ip-ris',h).innerHTML=cand.length?`<div class="imp-l">${cand.map((x,i)=>`<div class="imp-r"><input type="checkbox" data-i="${i}"${pre.test(x.e.titolo)?' checked':''} aria-label="Importa"><div><b>${x.e.inizio.slice(8,10)}/${x.e.inizio.slice(5,7)}/${x.e.inizio.slice(0,4)}</b> · ${esc(x.e.titolo)}<div style="margin-top:.25rem"><select data-t="${i}" aria-label="Tipo"><option value="sabato"${x.r.tipo==='sabato'?' selected':''}>${esc(incNome('sab'))}</option><option value="martedi"${x.r.tipo==='martedi'?' selected':''}>${esc(incNome('mar'))}</option><option value="-">Ignora</option></select></div></div><div class="mut">${x.r.n} fratelli riconosciuti${x.r.nonric.length?` · non riconosciute: ${esc(x.r.nonric.slice(0,4).join(', '))}${x.r.nonric.length>4?'…':''}`:''}</div></div>`).join('')}</div>`:'<div class="note"><svg class="i s"><use href="#i-info"/></svg><span>Nessun evento con almeno due nomi riconosciuti in questo periodo.</span></div>';
        $('#ip-ok',h).hidden=!cand.length;b.hidden=false;conta()}
      catch(er){errore(er)}finally{b.disabled=false;b.textContent='Cerca di nuovo'}});
    h.addEventListener('change',conta);
    $('#ip-ok',h).addEventListener('click',async()=>{const b=$('#ip-ok',h);b.disabled=true;let n=0,ko=0,nr=0;
      const sel=$$('.imp-r',h).map((r,i)=>({i,on:$('input[type=checkbox]',r).checked,t:$('select',r).value})).filter(x=>x.on&&x.t!=='-');
      for(const x of sel){b.textContent=`Importazione ${n+ko+1}/${sel.length}…`;const {e,r}=cand[x.i];let o=Object.assign({},e,{tipo:x.t});
        if(x.t==='sabato'){const us=r.gruppi.flatMap(g=>g.unita);o.unita=us;o.gruppi=null;o.membri=us.flat()}else{o.gruppi=r.gruppi.map(g=>({unita:g.unita,resp:g.resp}));o.unita=null;o.membri=o.gruppi.flatMap(g=>g.unita).flat()}
        nr+=r.nonric.length;
        try{if(G.stato==='google'){const pr=perG(o,true).extendedProperties.private;pr.sim='';const j=await api(`${CAL}/${enc(e.id)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({extendedProperties:{private:pr}})});unisciEv([daG(j)])}
          else{const ex=S.eventi.find(v=>v.id===e.id);if(ex)Object.assign(ex,o)}n++}catch(er){ko++;if(er.sess){errore(er);break}}}
      chiudiHost();registra('calendario',`Preparazioni passate: ${n} eventi riconosciuti e registrati${ko?`, ${ko} non modificabili`:''}${nr?`; ${nr} righe di testo non riconosciute`:''}`);aggiornaIndicatore();rendiCal();rinfresca();
      toast(`Registrati ${n} eventi${ko?`; ${ko} non modificabili da questo account`:''}.`)})})}
$('#x-pass').addEventListener('click',importaPassati);
$('#x-file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)importaCal(f)});
