/* Time and stats, Kinds of games: hver måned delt på type (valgt av Mathias 2.1.2027, ti-spilltype). Settes inn foran start.js av build.py. */
// Typen du har valgt på siden for spillet (store.sider[spill].slag), vinner alltid. Så listen over gacha-spill, så sjangeren fra butikken til Steam. Resten er Other.
// store.sptype={Steam-id: sjangeren}, tom når Steam ikke har noen. Den hentes én gang per spill, og bare nummeret sendes.
const SPTANNET='Other',SPTSLAG=['Gacha','Action','Adventure','Role-playing','Shooter','Simulation','Strategy','Racing','Sports','Puzzle',SPTANNET];
const SPTFARGE={Gacha:'light-dark(#3f7df6,#5f95ff)',Shooter:'light-dark(#f09a2a,#eda143)',Simulation:'light-dark(#2fae62,#45b877)','Role-playing':'light-dark(#20a8a0,#3bb8b0)',Action:'light-dark(#e0533d,#e8705c)',Adventure:'light-dark(#9a5bd8,#ab7be2)',Strategy:'light-dark(#c4497f,#d96a9a)',Racing:'light-dark(#8a6a1c,#bd9a45)',Sports:'light-dark(#7c8f22,#a3b54c)',Puzzle:'light-dark(#44618f,#7e9bcc)',Other:'light-dark(#c4c4cc,#5c5c66)'},sptFarge=t=>has(SPTFARGE,t)?SPTFARGE[t]:'light-dark(#7b7f8c,#9094a3)';
// Steam sier ikke hvilken sjanger som er viktigst. Disse sier lite om spillet, og brukes bare når det ikke er noe annet.
const SPTSVAK=['Free To Play','Indie','Casual','Early Access','Massively Multiplayer'],sptSteam=J=>{const L=(Array.isArray(J)?J:[]).filter(j=>typeof j==='string'&&j),j=L.find(x=>!SPTSVAK.includes(x))||L[0]||'';return j==='RPG'?'Role-playing':j};
let sptAar='',sptPer='',sptApen='',sptGaar=false,sptVent=0;
const sptEgen=x=>{const s=sgInfo(sideFor(x)).slag;return typeof s==='string'&&SPTSLAG.includes(s)?s:''};
function sptAuto(x,n=sideFor(x)){if(erGacha(n))return'Gacha';const i=omSteam(x);return i&&has(store.sptype||{},i)&&store.sptype[i]||SPTANNET}
const sptFor=n=>{const x=medNavn(n);return sptEgen(x)||sptAuto(x)};
function renskSptype(s){if(s.sptype===undefined)return;const o=s.sptype;if(!o||typeof o!=='object'||Array.isArray(o)){delete s.sptype;return}for(const k in o)if(!/^\d{1,10}$/.test(k)||typeof o[k]!=='string'||o[k].length>40)delete o[k]}
/* ---------- Fra Steam ---------- */
// Ett spill om gangen, det mest spilte først, og aldri mens et spill er foran. Det som ligger på PC-en fra About, leses uten nett.
async function sptHent(){
  if(sptGaar||!own||demo||!loaded||playing()||iVente(sptVent,OMIGJEN)||!desk?.fs)return;sptGaar=true;const mine=store;let ny=0;
  const ferdig=()=>{if(ny&&store===mine&&page==='spill'&&!sideNavn&&spillFane()==='tid')soft()};
  try{for(const id of medBuf(()=>{const M=new Map;for(const[n,m]of sptSum(Object.keys(store.days))){const x=medNavn(n),i=omSteam(x);if(i&&!has(store.sptype||{},i)&&!erGacha(n))M.set(i,(M.get(i)||0)+m)}return rank(M).map(x=>x[0])})){
    let r=null;try{r=JSON.parse(await desk.fs.readFile(`omspill:${id}|lager`,'utf8'))}catch{}
    if(!r){if(playing()||store!==mine||!loaded)break;r=JSON.parse(await desk.fs.readFile('omspill:'+id,'utf8'));if(r&&!r.tom)await klarRo(3e3)}
    if(store!==mine)break;if(r&&typeof r==='object'){store.sptype={...store.sptype,[id]:tekstKort(sptSteam(r.j))};dirty=true;if(++ny%5===0)ferdig()}
  }}catch{sptVent=Date.now()}finally{sptGaar=false;ferdig()}
}
const tekstKort=s=>s.slice(0,40);
// Minuttene for hvert spill i de dagene: Map(navn, minutter).
function sptSum(D){const M=new Map;for(const k of D){const a=store.days[k]?.a||{};for(const n in a)if(a[n]>0&&catOf(n)==='Spill')M.set(n,(M.get(n)||0)+a[n])}return M}
/* ---------- Ruten ---------- */
const sptKort=m=>{const v=visMin(m);return akseTid(v)||(v<60?`${v} min`:`${v<600?nf(v/60,1):nf(Math.floor(v/60))} h`)};
function sptDel(){
  const Å=amAar().filter(å=>sptSum(Object.keys(store.days).filter(k=>k.startsWith(å))).size);if(!Å.length)return'';// Ser du på en egen periode, begynner den på året perioden slutter i. Året du velger selv, gjelder til perioden byttes.
  const pa=peri?key(dayAt(pB())).slice(0,4):'';if(pa!==sptPer){sptPer=pa;sptAar=pa}if(!Å.includes(sptAar))sptAar=Å[0];void sptHent();
  const T=new Map,type=n=>{let t=T.get(n);if(!t)T.set(n,t=sptFor(n));return t},D=Object.keys(store.days).filter(k=>k.startsWith(sptAar)),M=Array.from({length:12},(_,i)=>{const S=new Map;for(const[n,m]of sptSum(D.filter(k=>+k.slice(5,7)===i+1)))S.set(type(n),(S.get(type(n))||0)+m);return S}),alt=sptSum(D),sum=new Map;for(const[n,m]of alt)sum.set(type(n),(sum.get(type(n))||0)+m);
  const R=[...sum].filter(x=>x[1]>=1).sort((a,b)=>(a[0]===SPTANNET)-(b[0]===SPTANNET)||b[1]-a[1]),N=R.map(r=>r[0]),tot=M.map(S=>add([...S.values()])),top=Math.max(1,...tot),skj=nSkjult(),nå=key(Date.now()).slice(0,7),først=key(dayAt(Math.max(0,age()))).slice(0,7);if(!R.length)return'';if(!N.includes(sptApen))sptApen='';
  const spill=t=>[...alt].filter(([n,m])=>m>=1&&type(n)===t).sort((a,b)=>b[1]-a[1]);
  const mnd=M.map((S,i)=>{const ym=`${sptAar}-${p2(i+1)}`,d=from(ym+'-01'),L=N.filter(t=>S.get(t)>=1),tip=`${fmt(d,{month:'long',year:'numeric'})}${L.length?'':ym<først?'\nBefore MAYA started tracking':ym>nå?'':'\nNothing played'}${L.map(t=>`\n${t}\t${dur(S.get(t))}`).join('')}`;
    return`<div tabindex="0" role="img" data-tip="${esc(tip)}">${L.length?`<b>${sptKort(tot[i])}</b><span style="--h:${(tot[i]/top).toFixed(4)}">${[...L].reverse().map(t=>`<i data-do="sptvis" data-id="${esc(t)}" class="${sptApen&&sptApen!==t?'av':''}" style="flex:${S.get(t)} 1 0;background:${sptFarge(t)}"></i>`).join('')}</span>`:''}<small>${fmt(d,{month:'short'})}</small></div>`}).join('');
  return`<section class="spt">${hdr('Kinds of games','',Å.length>1?sel('sptaar',sptAar,Å.map(å=>[å,å]),'Year'):'')}<div class="sptr"><div class="spts">${mnd}</div><ul class="sptl">${R.map(([t,m])=>{const L=spill(t),å=sptApen===t;return`<li><button data-do="sptvis" data-id="${esc(t)}" aria-expanded="${å}"><i style="background:${sptFarge(t)}"></i><span class="el">${esc(t)}</span><span class="spti" aria-hidden="true">${L.slice(0,3).map(([n])=>ico(n)).join('')}</span><b>${dur(m)}</b></button>${å?`<div>${L.map(([n,m])=>`<p>${ico(n)}<span class="el">${skj(n)?esc(vis(n)):tilSpill(n)}</span><b>${dur(m)}</b></p>`).join('')}</div>`:''}</li>`}).join('')}</ul></div></section>`;
}
/* ---------- Valget på siden for spillet ---------- */
function sptMeny(n){
  const x=medNavn(n),nå=sptEgen(x),sett=t=>()=>{if(venterPåFil())return;const før=store.sider;sgSett(n,{slag:t||undefined});undone=tilFør({sider:før});say(t?`${vis(n)} counts as ${t}.`:`${vis(n)} is back to ${sptAuto(x)}.`,true)};
  sgMeny('sgvalg',['Kind of game',['',`Automatic: ${sptAuto(x)}`,sett(''),{valgt:!nå}],...SPTSLAG.map(t=>['',t,sett(t),{valgt:nå===t}])]);
}
const SPTDO={sptvis:t=>{const k=document.activeElement?.matches?.('.sptl button');sptApen=sptApen===t?'':t;draw();if(k)document.querySelector(`.sptl [data-id="${CSS.escape(t)}"]`)?.focus({preventScroll:true})}};
document.addEventListener('change',e=>{if(e.target.id!=='sptaar')return;sptAar=e.target.value;sptApen='';draw();$('sptaar')?.focus({preventScroll:true})});
