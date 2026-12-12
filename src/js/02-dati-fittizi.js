/* ================= Dati fittizi ================= */
const NM=['Marco','Luca','Paolo','Giovanni','Andrea','Matteo','Stefano','Giorgio','Antonio','Franco','Roberto','Davide','Fabio','Emanuele','Pietro','Daniele','Alberto','Simone','Michele','Gabriele','Riccardo','Tommaso','Enrico','Massimo'];
const NF=['Maria','Anna','Giulia','Francesca','Laura','Chiara','Elena','Paola','Sara','Silvia','Marta','Lucia','Rita','Teresa','Carla','Monica','Cristina','Barbara','Irene','Valentina','Roberta','Federica','Alessandra','Daniela'];
const CG=['Rossi','Bianchi','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti','De Luca','Costa','Giordano','Mancini','Rizzo','Lombardi','Moretti','Barbieri','Fontana','Santoro','Mariani','Rinaldi','Caruso','Ferrara','Galli','Martini','Leone','Longo','Gentile','Martinelli','Vitale','Serra','Coppola','De Santis','Marchetti','Parisi','Villa','Conte','Ferri','Fabbri','Marini','Grasso','Valentini','Sala','Gatti','Pellegrini','Monti'];
const VIE=['Via Padova','Viale Monza','Corso Buenos Aires','Via Lorenteggio','Via Washington','Via Solari','Via Ripamonti','Via Forze Armate','Via Mac Mahon','Via Farini','Via Imbonati','Via Cenisio','Via Vigevano','Via Savona','Via Torino','Via Novara','Viale Certosa','Via Palmanova','Via Ornato','Via Gallarate','Viale Fulvio Testi','Via Salomone','Via Mecenate','Via Lorenzini'];
const CAP=['20124','20125','20126','20127','20128','20129','20131','20132','20133','20134','20135','20136','20137','20139','20141','20142','20143','20144','20145','20146','20147','20148','20149','20151','20152','20153','20154','20155','20156','20157','20158','20159','20161','20162'];
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function genera(){
  const f=rng(20261208),g2=rng(777),P=a=>a[Math.floor(f()*a.length)];
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const S_=sh(CG),mN=sh(NM),fN=sh(NF),out=[];
  let id=1,cid=1,si=0;
  const via=()=>`${P(VIE)} ${1+Math.floor(f()*180)}, ${P(CAP)} Milano`;
  const pos=()=>({lat:45.425+f()*.085,lng:9.13+f()*.115});
  const tel=()=>`+39 000 0000 ${100+Math.floor(f()*900)}`;
  const flag=()=>({escludi:f()<.03,forza:f()<.03});
  for(let i=0;i<11;i++){
    const cg=S_[si++],cm=S_[si++],ind=via(),fl=flag(),po=pos(),coppia=cid++;
    [['M',mN[i],cg],['F',fN[i],cm]].forEach(([s,n,c])=>out.push({id:id++,nome:n,cognome:c,sesso:s,coppiaId:coppia,tel:tel(),indirizzo:ind,lat:po.lat,lng:po.lng,casa:true,auto:true,...fl,ruoli:{}}));
  }
  {const sing=[];
  for(let i=0;i<22;i++){
    const s=f()<.5?'M':'F',po=pos(),p={id:id++,nome:P(s==='M'?NM:NF),cognome:S_[si++],sesso:s,coppiaId:null,tel:tel(),indirizzo:via(),lat:po.lat,lng:po.lng,casa:false,auto:false,...flag(),ruoli:{}};
    sing.push(p);out.push(p)}
  const q=sh(sing);q[0].casa=q[0].auto=true;q.slice(1,7).forEach(p=>{p.casa=true});q.slice(7,10).forEach(p=>{p.auto=true})}
  const ids=out.map(p=>p.id),r6=sh(ids);
  const resp=r6[0],vice=r6[1],cat=new Set(r6.slice(0,10)),corr=new Set(sh(ids).slice(0,4)),cant=new Set(sh(ids).slice(0,10)),did=new Set(sh(ids).slice(0,6));
  out.forEach(p=>{p.ruoli={resp:p.id===resp,vice:p.id===vice,cat:cat.has(p.id),corr:corr.has(p.id),cant:cant.has(p.id),did:did.has(p.id),pres:false,carisma:false};if(p.ruoli.resp||p.ruoli.vice){p.escludi=false}});
  sh(out.filter(p=>p.coppiaId==null&&!p.ruoli.resp&&!p.ruoli.vice)).slice(0,2).forEach((p,i)=>{p.ruoli.carisma=true;p.carismaNota=i?'Missione in Asia':'Monastero'});
  sh(out.filter(p=>p.coppiaId==null&&p.sesso==='M'&&!p.ruoli.carisma&&!p.ruoli.resp&&!p.ruoli.vice)).slice(0,2).forEach(p=>{p.ruoli.pres=true});
  sh(out.filter(p=>p.coppiaId==null&&!p.ruoli.carisma&&!p.ruoli.pres&&!p.ruoli.resp&&!p.ruoli.vice)).slice(0,2).forEach((p,i)=>{p._f=i?0:-1});
  {const lib=out.filter(p=>!p.ruoli.cant&&!p.ruoli.resp&&!p.ruoli.vice&&!p.ruoli.carisma);if(lib[0])lib[0].ruoli.capoc=true;lib.slice(1,4).forEach(p=>{p.ruoli.ost=true});lib.slice(4,8).forEach(p=>{p.ruoli.lett=true})}
  sh(out.filter(p=>p.coppiaId!=null&&p.sesso==='M'&&!p.ruoli.carisma)).slice(0,4).forEach(p=>{p.idoneo=true});
  sh(out.filter(p=>p.coppiaId==null&&p.sesso==='M'&&!p.ruoli.carisma&&!p.ruoli.pres)).slice(0,2).forEach(p=>{p.idoneo=true});
  {const sg=sh(out.filter(p=>p.coppiaId==null&&!p.ruoli.carisma&&!p.ruoli.pres&&!p.escludi));if(sg[0])sg[0].dispS=false;if(sg[1])sg[1].dispM=false}
  out.forEach(p=>{if(p.coppiaId!=null&&f()<.5)p.figli=sh(NM.concat(NF)).slice(0,1+Math.floor(f()*3)).map(n=>g2()<.6?`${n} (${z2(1+Math.floor(g2()*28))}/${z2(1+Math.floor(g2()*12))}/${2008+Math.floor(g2()*14)})`:n).join(', ')});
  out.forEach(p=>{const r=f();p.livello=r<.35?4:r<.65?3:r<.88?2:1;if(p._f!=null){p.livello=p._f;delete p._f}});
  out.sort((a,b)=>a.cognome.localeCompare(b.cognome,'it')||(a.sesso<b.sesso?1:-1));
  /* email dimostrative (solo @example.com), senza alterare la sequenza casuale */
  out.forEach((p,i)=>{if(i%3===0){const s=x=>norm(x).replace(/[^a-z]/g,'');p.email=`${s(p.nome)}.${s(p.cognome)}@example.com`}});
  /* cronologia di esempio nel calendario */
  const byId=new Map(out.map(p=>[p.id,p]));
  const um=new Map();out.forEach(p=>{const k=p.coppiaId!=null?'c'+p.coppiaId:'s'+p.id;if(!um.has(k))um.set(k,[]);um.get(k).push(p.id)});
  const tutte=[...um.values()];
  const eventi=[];let eid=1;
  const lastDow=(dow,k)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-1);while(d.getDay()!==dow)d.setDate(d.getDate()-1);d.setDate(d.getDate()-7*(k-1));return d};
  const gruppoS=sz=>{const us=sh(tutte.filter(u=>!u.some(i=>byId.get(i).escludi||byId.get(i).livello<=1||byId.get(i).ruoli.carisma)));const g=[];let n=0;for(const u of us){if(n>=sz)break;if(n+u.length<=sz+1){g.push(u);n+=u.length}}return g};
  for(let k=1;k<=26;k++){const d=lastDow(6,k),g=gruppoS(7);eventi.push({id:'e'+eid++,tipo:'sabato',titolo:'Preparazione della celebrazione',inizio:ymd(d)+'T21:00',fine:ymd(d)+'T23:00',luogo:'Luogo A (esempio), Via Esempio 1, 20100 Milano',descrizione:'',unita:g,membri:g.flat()})}
  for(let k=1;k<=5;k++){const d=lastDow(2,k),us=sh(tutte),gr=Array.from({length:6},()=>({unita:[],n:0,resp:null}));
    us.forEach(u=>{const m=Math.min(...gr.map(g=>g.n)),c=gr.filter(g=>g.n===m),g=c[Math.floor(f()*c.length)];g.unita.push(u);g.n+=u.length});
    gr.forEach(g=>{g.resp=Math.min(...g.unita[Math.floor(f()*g.unita.length)])});
    eventi.push({id:'e'+eid++,tipo:'martedi',titolo:'Gruppi nelle case',inizio:ymd(d)+'T21:00',fine:ymd(d)+'T23:00',luogo:'',descrizione:'',gruppi:gr.map(g=>({unita:g.unita,resp:g.resp})),membri:us.flat()})}
  eventi.filter(e=>e.tipo==='sabato').slice(0,3).forEach(e=>e.membri.forEach(id=>{byId.get(id).ciclo=1}));
  return {persone:out,eventi};
}

