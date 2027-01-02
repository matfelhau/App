/* Skriv oppgaven rett på AI, Now: ett felt, med prosjektet og AI-en foreslått (Mathias valgte A 2.1.2027, natt-100: ai-felt). Settes inn foran start.js av build.py.
   Ingenting sendes før du trykker Start. Starten er den samme som i New chat (nyokt.js). Forslaget regnes ut her på siden. */
// AFL={t: det du har skrevet, w og id: prosjektet og en økt i det, k: 'c' eller 'x', pw og pk: du har valgt det selv, feil, sender, r: når du sist skrev, s: markøren}
const AFLTOM=()=>({t:'',w:'',id:'',k:'',pw:false,pk:false,feil:'',sender:false,r:0,s:null});let AFL=AFLTOM(),aflP=null;
// Små ord sier ikke noe om hvilket prosjekt det er.
const AFLSMAA=new Set('the and for with that this from into have make made can you your our are was not all any but now new more less some when what how why where which should would could please add fix use get set put like just then than them they there here also only its project app page game file code det den som med for til fra har kan vil skal ikke jeg meg deg min din vår og men når hva hvor hvordan lag lage fiks legg gjør bare også mer ett ein eit prosjekt side spill'.split(' ')),aflOrd=t=>[...new Set(String(t||'').replace(/(\p{Ll})(\p{Lu})/gu,'$1 $2').toLowerCase().match(/[\p{L}\d]{3,}/gu)||[])],aflLik=(a,b)=>a===b||Math.min(a.length,b.length)>=4&&Math.abs(a.length-b.length)<=3&&(a.startsWith(b)||b.startsWith(a));
// Prosjektene med ordene i navnet og i titlene på chattene. Leses på nytt høyst hvert tiende sekund mens du skriver.
function aflPro(){
  if(aflP?.L.length&&Date.now()-aflP.t<1e4)return aflP.L;const T=new Map,inn=(w,t)=>{if(w&&t){const S=T.get(w)||T.set(w,new Set).get(w);for(const o of aflOrd(t))if(!AFLSMAA.has(o))S.add(o)}};for(const r of AINAA?.L||[])inn(aiW2(r.id),[r.tit,r.kort].join(' '));
  const L=nyProsjekter(),med=new Set(L.map(p=>p.w));for(const o of aiAlleOkter())if(med.has(o.w)&&AUN.get(o.id))inn(o.w,AUN.get(o.id));aflP={t:Date.now(),L:L.map(p=>({...p,n:aflOrd(p.w+' '+aprNavn(p.w)),T:T.get(p.w)||new Set}))};return aflP.L;
}
// Et ord i navnet teller mest. Et ord i titlene teller mindre jo flere prosjekter som har det. Er det ingen klar vinner, er det prosjektet du brukte sist.
function aflGjett(t){
  const L=aflPro(),O=aflOrd(t),G=O.filter(o=>!AFLSMAA.has(o)),P=L.map(p=>p.n.filter(n=>!AFLSMAA.has(n)||p.n.length<2).filter(n=>O.some(o=>aflLik(o,n))).length*6/Math.max(1,p.n.filter(n=>!AFLSMAA.has(n)).length));
  for(const o of G){const H=L.map(p=>[...p.T].some(x=>aflLik(o,x))),n=H.filter(Boolean).length;if(n)H.forEach((h,i)=>{if(h)P[i]+=2/n})}const M=Math.max(0,...P);return(M>=1.5&&L[P.indexOf(M)])||L[0]||null;
}
// Den med mest igjen. Er det like mye, eller vet vi det ikke, er det den du brukte sist i prosjektet.
function aflAi(id){
  const K=['c','x'].filter(k=>nyFinnes(k)),sist=(id||'c')[0];if(K.length<2)return K[0]||sist;const[a,b]=K.map(k=>{const v=agHoved(k);return v?nyTom(k)?0:agIgjen(v):null});if(a===null||b===null||a===b)return a===0&&b===null?'x':b===0&&a===null?'c':sist;return a>b?'c':'x';
}
const aflHtml=()=>own&&!demo&&aflPro().length?`<div class="aifl" id="afl">${sfHtml('aflf','aflsend','Write a new task').replace('<div class="sfv"','<div class="aiflv" role="group" aria-label="Project and AI"></div><div class="sfv"')}</div>`:'';
function aflTegn(){
  const e=$('afl'),T=$('aflf');if(!e||!T)return;const A=AFL,tom=!T.value.trim()&&!A.sender&&!A.feil;e.classList.toggle('aifltom',tom);T.placeholder='What do you want done?';T.readOnly=A.sender;
  if(!tom){if(!A.pw){const p=aflGjett(T.value);A.w=p?.w||'';A.id=p?.id||''}if(!A.pk)A.k=aflAi(A.id)}
  const V=e.querySelector('.aiflv'),p=agHoved(A.k),h=tom?'':`<button class="bt" data-do="aflpro" aria-haspopup="menu" aria-label="Project: ${esc(aprNavn(A.w))}"${A.sender?' disabled':''}>${aiMerke(A.w)}<span class="el">${esc(aprNavn(A.w))}</span>${ic('chevron-down')}</button><button class="bt" data-do="aflai" aria-haspopup="menu" aria-label="AI: ${AGN[A.k]}${p?`, ${agIgjen(p)}% left`:''}"${A.sender?' disabled':''}>${ic(A.k==='x'?'logo-codex':'logo-claude')}${AGN[A.k]}${p?`<small>${agIgjen(p)}% left</small>`:''}${ic('chevron-down')}</button>`;
  if(V.aflH!==h){const d=V.contains(document.activeElement)&&document.activeElement.dataset.do;V.aflH=h;V.innerHTML=h;if(d)V.querySelector(`[data-do=${d}]`)?.focus({preventScroll:true})}
  const spill=!!playing(),uten=!tom&&!nyFinnes(A.k);sfTegn('aflf',{t:'Start',spill,av:spill||A.sender||uten||!A.id||!T.value.trim(),v:tom?null:A.sender?sfV(aySpinn,`Starting ${AGN[A.k]}`):A.feil?sfV(ic('triangle-alert'),A.feil,{h:A.feil,adv:true}):spill?sfV('','Close the game to start'):uten?sfV('',`${aiProg(A.k)} wasn’t found on this PC`):sfForst(A.k)});
}
// Etter en ny tegning er feltet tomt. Da settes teksten og markøren tilbake.
function aflEtter(){const T=$('aflf');if(!T)return;if(T.value!==AFL.t){T.value=AFL.t;if(AFL.s)try{T.setSelectionRange(...AFL.s)}catch{}}aflTegn();sfHoyde('aflf',220)}
// Siden tegnes ikke på nytt mens du skriver, så angring og markøren er i fred.
const aflSkriver=()=>document.activeElement?.id==='aflf'&&!!AFL.t&&Date.now()-AFL.r<3e4;
async function aflKan(){if(nyKan)return;try{nyKan=JSON.parse(await desk.fs.readFile('prosjektmulig:'));aflTegn()}catch{}}
async function aflSend(){
  const A=AFL,t=$('aflf')?.value.trim();if(!t||A.sender||!A.id||!A.k||playing()||!nyFinnes(A.k))return;A.sender=true;A.feil='';aflTegn();const r=await nyStart(A.k,A.id,t,A.w);A.sender=false;
  if(r.st==='sender'){localStorage.setItem('maya-acsendt',1);AFL=AFLTOM();if(page==='ai'&&aiFane==='ainaa'&&$('aflf')){draw();acApne(r.id)}else say(`${aiProg(r.id)} started in ${aiW(A.w)}.`);return}
  A.feil=nyFeil(r.st,A.k).replace('Choose it with Another folder.','Choose another one.');aflTegn();
}
const aflMeny=(b,V)=>{const r=b.getBoundingClientRect();meny(V,r.left,r.bottom+6)},aflKnapp=n=>document.querySelector(`#afl [data-do=${n}]`);
const AFLDO={aflsend:aflSend,
  aflpro:()=>{const V=n=>{AFL.pw=true;AFL.w=n.w;AFL.id=n.id;AFL.feil='';aflTegn();$('aflf')?.focus()};aflMeny(aflKnapp('aflpro'),[...nyProsjekter().slice(0,12).map(p=>[aprIkon(p.w),aprNavn(p.w),()=>V(p),p.w===AFL.w?{valgt:true}:{}]),null,['folder-open','Another folder…',async()=>{try{const r=await desk.fs.readFile('prosjektmappe:');if(!r)return;const o=JSON.parse(r);V({id:o.id,w:String(o.sti).split(/[\\/]+/).filter(Boolean).pop()||'Folder'})}catch{AFL.feil='Couldn’t open the folder window. Try again.';aflTegn()}}]])},
  aflai:()=>aflMeny(aflKnapp('aflai'),['c','x'].map(k=>{const v=agHoved(k);return[k==='x'?'logo-codex':'logo-claude',AGN[k],()=>{AFL.pk=true;AFL.k=k;AFL.feil='';aflTegn();$('aflf')?.focus()},{...(k===AFL.k?{valgt:true}:{}),...(v?{h:`${agIgjen(v)}% left`}:{})}]}))};
document.addEventListener('input',e=>{if(e.target.id!=='aflf')return;AFL.t=e.target.value;AFL.r=Date.now();AFL.feil='';if(!AFL.t.trim()){AFL.pw=AFL.pk=false}aflKan();aflTegn();sfHoyde('aflf',220)});
document.addEventListener('selectionchange',()=>{const a=document.activeElement;if(a?.id==='aflf'&&a.value===AFL.t)AFL.s=[a.selectionStart,a.selectionEnd]});
document.addEventListener('keydown',e=>{if(e.target.id!=='aflf'||e.key!=='Enter'||e.shiftKey||e.isComposing||TA?.st==='hor'&&taHer())return;e.preventDefault();if(!e.repeat)aflSend()});
