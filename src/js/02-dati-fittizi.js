/* ================= Dati fittizi ================= */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function genera(n){
  const f=rng(20261208);   /* casualità ripetibile, solo per la cronologia del calendario */
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  /* Dati dimostrativi (v0.52): 5 famiglie e 10 singoli, elenco fisso e leggibile. Dati completi, salvo alcuni difetti voluti
     (commentati «DIFETTO»), per provare «Completezza dei dati». Solo dati inventati: telefoni +39 000…, email @example.com. */
  const out=[];let id=1;
  const R=s=>Object.fromEntries((s?s.split(' '):[]).map(k=>[k,true]));
  const per=(x,c)=>{const p=Object.assign({id:id++,coppiaId:c||null,casa:false,auto:false,escludi:false,forza:false,idoneo:false,dispS:true,dispM:true,livello:3,email:'',figli:'',carismaNota:''},x);p.ruoli=R(x.ruoli);out.push(p);return p};
  const fam=(c,ind,ll,comuni,M,F)=>{[M,F].forEach(x=>per(Object.assign({indirizzo:ind,lat:ll&&ll[0],lng:ll&&ll[1]},comuni,x),c))};
  fam(1,'Via Padova 112, 20127 Milano',[45.4985,9.2290],{casa:true,auto:true,figli:'Luca (12/03/2015), Sara (05/09/2018)',livello:4},
    {nome:'Marco',cognome:'Rossi',sesso:'M',tel:'+39 000 0000 101',nasc:'14/02/1979',email:'marco.rossi@example.com',ruoli:'resp cat',idoneo:true},
    {nome:'Giulia',cognome:'Bianchi',sesso:'F',tel:'+39 000 0000 102',nasc:'03/06/1981',email:'giulia.bianchi@example.com',ruoli:'cat cant'});
  fam(2,'Viale Monza 45, 20125 Milano',[45.4945,9.2180],{casa:true,auto:true,figli:'Pietro (21/01/2012), Anna'},   /* DIFETTO: figlia senza data */
    {nome:'Paolo',cognome:'Colombo',sesso:'M',tel:'+39 000 0000 103',nasc:'22/11/1975',email:'paolo.colombo@example.com',ruoli:'corr',idoneo:true},
    {nome:'Chiara',cognome:'Colombo',sesso:'F',tel:'+39 000 0000 104',nasc:'09/09/1977',email:'chiara.colombo@example',ruoli:'lett'});   /* DIFETTO: email non valida */
  fam(3,'',null,{auto:true,figli:'Tommaso (30/07/2020)'},   /* DIFETTO: indirizzo mancante */
    {nome:'Stefano',cognome:'Ferrari',sesso:'M',tel:'+39 000 0000 105',nasc:'17/04/1984',email:'stefano.ferrari@example.com',ruoli:'vice'},
    {nome:'Laura',cognome:'Greco',sesso:'F',tel:'+39 000 0000 106',nasc:'28/12/1986',email:'laura.greco@example.com',ruoli:'cant'});
  fam(4,'Via Lorenteggio 210, 20147 Milano',[45.4508,9.1290],{casa:true,auto:true,figli:'Matilde (02/05/2010), Giovanni (19/10/2013), Irene (07/01/2017)',livello:4},
    {nome:'Andrea',cognome:'Ricci',sesso:'M',tel:'+39 000 0000 107',nasc:'05/08/1972',email:'andrea.ricci@example.com',ruoli:'did',idoneo:true},
    {nome:'Elena',cognome:'Ricci',sesso:'F',tel:'+39 000 0000 108',nasc:'14/03',email:'elena.ricci@example.com',ruoli:'did'});   /* DIFETTO: anno di nascita mancante */
  fam(5,'Corso Buenos Aires 33, 20124 Milano',[45.4790,9.2080],{casa:true,livello:2},
    {nome:'Davide',cognome:'Marino',sesso:'M',tel:'+39 000 0000 109',nasc:'11/11/1988',email:'davide.marino@example.com',ruoli:'ost',forza:true},
    {nome:'Paola',cognome:'Conti',sesso:'F',tel:'+39 000 0000 110',nasc:'25/02/1990'});   /* email assente: facoltativa, non è un difetto */
  per({nome:'Francesca',cognome:'Bruno',sesso:'F',tel:'+39 000 0000 111',nasc:'19/05/1983',email:'francesca.bruno@example.com',indirizzo:'Via Solari 15, 20144 Milano',lat:45.4560,lng:9.1680,casa:true,ruoli:'carisma',carismaNota:'Monastero'});
  per({nome:'Matteo',cognome:'Gallo',sesso:'M',tel:'',nasc:'02/10/1992',email:'matteo.gallo@example.com',indirizzo:'Via Ripamonti 88, 20141 Milano',lat:45.4420,lng:9.2010,auto:true,ruoli:'cant',idoneo:true});   /* DIFETTO: telefono mancante */
  per({nome:'Silvia',cognome:'Costa',sesso:'F',tel:'12 34',nasc:'30/01/1995',email:'silvia.costa@example.com',indirizzo:'Via Washington 70, 20146 Milano',lat:45.4640,lng:9.1530,ruoli:'cant',dispS:false});   /* DIFETTO: telefono non valido */
  per({nome:'Giorgio',cognome:'Fontana',sesso:'M',tel:'+39 000 0000 114',nasc:'08/07/1969',email:'giorgio.fontana@example.com',indirizzo:'Via Farini 40, 20159 Milano',lat:null,lng:null,casa:true,auto:true,ruoli:'capoc',dispM:false});   /* DIFETTO: indirizzo non sulla mappa */
  per({nome:'Teresa',cognome:'Moretti',sesso:'F',tel:'+39 000 0000 115',nasc:'',indirizzo:'Via Cenisio 22, 20154 Milano',lat:45.4870,lng:9.1640,ruoli:'lett',livello:1});   /* DIFETTO: data di nascita mancante */
  per({nome:'Alex',cognome:'Santoro',sesso:'',tel:'+39 000 0000 116',nasc:'16/09/1998',email:'alex.santoro@example.com',indirizzo:'Via Vigevano 9, 20144 Milano',lat:45.4550,lng:9.1720,ruoli:'lett'});   /* DIFETTO: sesso non indicato */
  per({nome:'Emanuele',cognome:'Barbieri',sesso:'M',tel:'+39 000 0000 117',nasc:'12/12/1965',email:'emanuele.barbieri@example.com',indirizzo:'Via Torino 51, 20123 Milano',lat:45.4600,lng:9.1850,ruoli:'pres'});
  per({nome:'Marta',cognome:'Leone',sesso:'F',tel:'+39 000 0000 118',nasc:'04/04/1987',email:'marta.leone@example.com',indirizzo:'Via Novara 160, 20153 Milano',lat:45.4800,lng:9.1350,ruoli:'carisma',carismaNota:'Missione in Asia'});
  per({nome:'Roberto',cognome:'Serra',sesso:'M',tel:'',nasc:'21/03/1970',indirizzo:'Viale Certosa 12, 20155 Milano',lat:45.4920,lng:9.1500,livello:-1});   /* non attivo (Ha lasciato): escluso dai controlli */
  per({nome:'Rita',cognome:'Villa',sesso:'F',tel:'+39 000 0000 120',nasc:'10/10/1940',indirizzo:'Via Palmanova 7, 20132 Milano',lat:45.5050,lng:9.2370,livello:0});   /* Salita al Padre */
  if(n>out.length)aggiuntive(n,out,per,fam);
  out.sort((a,b)=>a.cognome.localeCompare(b.cognome,'it')||(a.sesso<b.sesso?1:-1));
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


/* v0.56: variante con più fratelli (?demo=60), per provare il programma alla scala reale (60-70 fratelli).
   Famiglie e singoli generati con una casualità ripetibile e separata da quella del calendario, così i primi
   20 restano identici. Solo dati inventati: telefoni +39 000…, email @example.com, numeri civici casuali.
   Pochi difetti voluti (commentati «DIFETTO»), in proporzione a quelli dei primi 20. */
function aggiuntive(n,out,per,fam){
  const g=rng(60060),pick=a=>a[Math.floor(g()*a.length)],tra=(a,b)=>a+Math.floor(g()*(b-a+1)),sì=p=>g()<p;
  const NM=['Luca','Giovanni','Alessandro','Federico','Simone','Riccardo','Lorenzo','Filippo','Nicola','Enrico','Michele','Fabio','Claudio','Massimo','Antonio','Daniele','Tommaso','Pietro','Giacomo','Alberto'];
  const NF=['Sara','Valentina','Federica','Alessia','Martina','Ilaria','Roberta','Cristina','Monica','Barbara','Silvia','Lucia','Francesca','Elisa','Beatrice','Camilla','Giorgia','Anna','Caterina','Veronica'];
  const CG=['Rinaldi','Caruso','Ferri','Galli','Martini','Lombardi','Testa','Mariani','Pellegrini','Palumbo','Sala','Fabbri','Bellini','Benedetti','Guerra','Monti','Parisi','Cattaneo','Sartori','Longo','Vitale','Gentile','Morelli','Ferraro','D\'Amico','Bernardi','Rizzo','Grassi','Marchetti','Orlando','Villani','Neri'];
  const VIE=['Via Mecenate','Viale Lombardia','Via Inganni','Via Washington','Via Novara','Viale Fulvio Testi','Via Ornato','Via Tortona','Via Bergognone','Via Plana','Via Ripamonti','Viale Corsica','Via Stradivari','Via Gallarate','Via Comasina','Via dei Missaglia','Via Rubattino','Via Mac Mahon','Via Lorenteggio','Via Padova'];
  const RUOLI=['cant','lett','ost','cat','did','cant lett','',''];
  const usati=new Set(out.map(p=>p.cognome));const cogn=()=>{let c,t=0;do c=pick(CG);while(usati.has(c)&&++t<40);usati.add(c);return c};   /* esaurita la lista, i cognomi si ripetono */
  const data=(a,b)=>`${String(tra(1,28)).padStart(2,'0')}/${String(tra(1,12)).padStart(2,'0')}/${tra(a,b)}`;
  const posto=()=>({indirizzo:`${pick(VIE)} ${tra(1,180)}, 201${String(tra(21,62)).padStart(2,'0')} Milano`,lat:+(45.44+g()*0.08).toFixed(4),lng:+(9.12+g()*0.13).toFixed(4)});
  const liv=()=>pick([4,4,3,3,3,3,2,2,1]);
  let tel=200,c=100,k=0;const T=()=>'+39 000 0000 '+(tel++);
  const em=(no,co)=>(no+'.'+co).toLowerCase().replace(/[^a-z.]/g,'')+'@example.com';
  while(out.length<n){k++;
    if(n-out.length>=2&&k%5!==0&&k%5!==3){   /* famiglie e singoli alternati, circa 3 famiglie ogni 2 singoli */
      const co=cogn(),m=pick(NM),f=pick(NF),an=tra(1958,1992),nf=tra(0,4),fig=Array.from({length:nf},()=>pick(NM.concat(NF))+' ('+data(Math.max(an+24,2000),2022)+')').join(', ');
      const pp=posto(),dif=k===7?'ind':k===16?'email':'';
      if(dif==='ind'){pp.indirizzo='';pp.lat=null;pp.lng=null}   /* DIFETTO (famiglia n. 7): indirizzo mancante */
      fam(++c,pp.indirizzo,pp.lat==null?null:[pp.lat,pp.lng],{casa:sì(.5),auto:sì(.8),figli:fig,livello:liv(),dispS:sì(.9),dispM:sì(.9)},
        {nome:m,cognome:co,sesso:'M',tel:T(),nasc:data(an,an),email:dif==='email'?m.toLowerCase()+'@example':em(m,co),ruoli:pick(RUOLI),idoneo:sì(.3)},   /* DIFETTO (famiglia n. 16): email non valida */
        {nome:f,cognome:sì(.4)?co:cogn(),sesso:'F',tel:T(),nasc:data(an+tra(-3,3),an+tra(-3,3)),email:sì(.7)?em(f,co):'',ruoli:pick(RUOLI)});
    }else{
      const s=sì(.5)?'M':'F',no=pick(s==='M'?NM:NF),co=cogn(),pp=posto();
      per(Object.assign(pp,{nome:no,cognome:co,sesso:s,tel:k===10?'':T(),nasc:data(1950,2002),email:sì(.8)?em(no,co):'',auto:sì(.5),casa:sì(.2),ruoli:pick(RUOLI),livello:liv(),idoneo:sì(.15),dispS:sì(.9),dispM:sì(.9)}));   /* DIFETTO (singolo n. 10): telefono mancante */
    }}
}
