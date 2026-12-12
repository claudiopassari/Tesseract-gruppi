const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let TEX=true;const LS={g(k,d){try{const v=localStorage.getItem('tesseract.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},s(k,v){try{localStorage.setItem('tesseract.'+k,JSON.stringify(v))}catch(e){}}};
const ic=(n,c)=>`<svg class="i ${c||''}"><use href="#i-${n}"/></svg>`;
const z2=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${z2(d.getMonth()+1)}-${z2(d.getDate())}`;
let toastT=0;
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true},3200)}

