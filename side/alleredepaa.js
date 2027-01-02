/* Noen holder alt på med det samme (Mathias valgte A 2.1.2027, natt-300: ai-samme). Kortet står over feltet i New chat mens du skriver. Settes inn etter nyokt.js av build.py.
   Ordene du skriver sammenlignes med navnet og den siste beskjeden i chattene fra de siste dagene i samme prosjekt. Alt skjer på PC-en, uten AI. Start virker som før. */
const APADAGER=3;let apaVent=false;
const apaKan=r=>!r.fast&&!r.tom&&!r.pro&&!LT.ro(r)&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id)&&Date.now()-Math.max(r.e||0,r.svart||0)<APADAGER*864e5&&!nevnerSkjult(aiTitRen(r.id));
// Et tydelig treff: minst to av ordene dine, minst ett av dem i navnet, og minst en tredel av det du skrev. Ord som står i mer enn halvparten av chattene, teller ikke.
function apaFinn(){
  const t=$('nyf')?.value||'';if(!own||!NY||NY.sender||!NY.w||NY.k==='b'||flrN()>1||cblIds('ny').length||cblVent('ny')||playing()||t.length>4000)return null;
  const O=aflOrd(t).filter(o=>!AFLSMAA.has(o));if(O.length<2)return null;
  const R=(AINAA?.L||[]).filter(r=>aiW2(r.id)===NY.w&&apaKan(r)).map(r=>{const n=aflOrd(aiTitRen(r.id)).filter(o=>!AFLSMAA.has(o));return{r,n,a:[...new Set([...n,...aflOrd([r.hel,r.tit,r.kort].filter(Boolean).join(' ')).filter(o=>!AFLSMAA.has(o))])]}}),
    U=O.filter(o=>R.length<4||R.filter(x=>x.a.some(b=>aflLik(o,b))).length<=R.length/2);let B=null;
  for(const x of R){const T=U.filter(o=>x.a.some(b=>aflLik(o,b))),i=T.filter(o=>x.n.some(b=>aflLik(o,b)));if(T.length<2||!i.length||T.length*3<O.length)continue;const p=T.length*4+i.length*2+(aiKol(x.r)==='jobb'?1:0);if(!B||p>B.p||p===B.p&&x.r.e>B.r.e)B={r:x.r,p,ord:x.n.filter(b=>i.some(o=>aflLik(o,b)))}}
  return B;
}
// «the shops» passer bare når ordet er navnet på en ting. Ellers står det bare «this».
const apaOm=b=>{const f=String(b.r.naa?.[1]||'').toLowerCase().replace(/\.\w+$/,''),o=b.ord.find(o=>o===f&&!/s$/.test(o)||/[^s]s$/.test(o)&&o.length>4);return o?'the '+o:'this'};
function apaTegn(){
  const e=$('apa');if(!e)return;const b=apaFinn(),k=b&&aiKol(b.r),id=b?.r.id||'',h=b?`<p>${aiProg(id)} ${k==='jobb'||k==='vent'?'is already':'was just'} on ${esc(apaOm(b))}</p><div>${ayLogo(id)}<span><b class="el">${aiTit(b.r)}</b><small class="el">${k==='jobb'?aySpinn+aiGjorNaa(b.r.naa):k==='vent'?'Waiting for you':`Answered ${lav0(aiNaarT(b.r.svart||b.r.e))}`}</small></span><button class="bt" data-do="apalegg" data-id="${id}"${apaVent?' disabled':''}>Add it there</button></div>`:'';
  e.hidden=!h;if(e.apaH!==h){const f=document.activeElement?.dataset?.do==='apalegg';e.apaH=h;e.innerHTML=h;if(f)(e.querySelector('button')||$('nyf'))?.focus({preventScroll:true})}
}
async function apaLegg(id){
  const N=NY,t=$('nyf')?.value.trim();if(!N||!t||N.sender||apaVent||acKlikk>1)return;if(playing())return void nyTegn();apaVent=true;N.feil='';nyTegn();const s=await flgTil(id,t);apaVent=false;
  if(s==='sender'||s==='koe'){if(NY===N&&$('nyf').value.trim()===t){$('nyf').value='';nyUtkast='';if(N.sak)skfKnytt(N.sak,[id]);nyLevert(N);nyTegn();if(page==='ai')acApne(id)}say(s==='koe'?`In the queue until ${aiProg(id)} is done.`:`Sent to “${aiTitRen(id)}”.`);return}
  N.feil=flgNei(s);if(NY===N)nyTegn();
}
const APADO={apalegg:id=>apaLegg(id)};
