/* Screenshots: Moments, øktene uten bilder, og søket. Settes inn foran start.js av build.py. */
/* ---------- Bildene fra øyeblikkene ---------- */
// Et bilde hører til en prestasjon når det er tatt innen to minutter fra den. Det nærmeste paret går først, og et bilde får aldri mer enn ett navn. Listen over prestasjoner bruker det samme.
// L er bildene fra spillet og F det du har klart. Gir id-en til prestasjonen → bildet.
function moPare(L,F){
  const P=[];for(const o of F)if(o.t)for(const b of L){const d=Math.abs(b.t-o.t);if(d<=12e4)P.push([d,o,b])}
  const R=new Map,tatt=new Set;for(const[,o,b]of P.sort((a,b)=>a[0]-b[0]))if(!R.has(o.id)&&!tatt.has(b.id)){R.set(o.id,b);tatt.add(b.id)}return R;
}
// Det du har klart i et spill: fra Steam, eller advancements i Minecraft.
function moKlart(x){
  if(mcSpill(x)){if(!MC)mcLast();return MC?mcAdv(mcVerdenene().filter(w=>w.tall)).map(o=>({id:o.id,n:mcNavn(o.id),d:o.w,i:'',t:o.t})):[]}
  const g=PR?.[prId(x)];return prHar(g)?prFaatt(g):[];
}
// MO er bilde → prestasjon. Den regnes alltid ut fra alle bildene, så et søk aldri flytter et navn til et annet bilde.
let MO=new Map;
function moLag(L){
  MO=new Map;if(!own||demo)return MO;if(!PR)prLes();const S=new Map;for(const x of L){const g=S.get(x.n);g?g.push(x):S.set(x.n,[x])}
  for(const[n,B]of S){const F=moKlart(medNavn(n)),O=new Map(F.map(o=>[o.id,o]));for(const[id,b]of moPare(B,F))MO.set(b.id,O.get(id))}return MO;
}
// Endrer dette seg, må siden tegnes på nytt.
const moMerke=()=>(PR?Object.values(PR).reduce((s,g)=>s+g.p.length+g.s.length,1):0)+'|'+(MC?.t??'');
const moRute=(x,stor)=>{const o=MO.get(x.id),R={id:'m'+x.id,L:[x]};SBM.set(R.id,R.L);
  return`<div class="sbo mob${stor?' stor':''}" data-bunke="${R.id}"><button class="sbk" data-do="sbapne" data-id="${x.id}" data-sb="${x.id}" aria-label="${esc(o.n)}, ${esc(sbNavn(x))}"><i>${ic(x.sky?'globe':'image')}</i><span class="mot">${prIkon(o)}<span><b class="mot-n">${esc(o.n)}</b><span>${esc(visX(x))}, ${sbDag(x.t)}</span></span></span></button><button class="sbhj" data-do="sbhjerte" data-id="${x.id}" aria-pressed="${x.f}" aria-label="Favourite">${ic('heart')}</button></div>`};
// Det nyeste øyeblikket er stort når det er nok andre til å stå rundt det.
const moSide=k=>`<section><div class="mog">${SBV.map((x,i)=>moRute(x,!i&&k>2&&SBV.length>2)).join('')}</div></section>`;
// Raden under det store bildet.
function moRad(x){const e=$('mon'),o=MO.get(x.id);if(!e)return;e.hidden=!o;e.innerHTML=o?`${prIkon(o)}<div><b class="el">${esc(o.n)}</b>${o.d?`<span class="m el">${esc(o.d)}</span>`:''}</div>`:'';if(o)prIkoner()}

/* ---------- Øktene uten bilder ---------- */
// store.sbuten er false når de er skrudd av. Bare økter på minst et kvarter, og bare etter det eldste bildet: før det er det ingenting å ha hull i.
function sbUten(alle){
  if(store.sbuten===false||sbSok||!SBV.length)return[];const har=new Set(sbBunker(alle).map(b=>b.s)),fra=SBV.at(-1).t,SK=skjulteNavn(),m=sbSpill&&medNavn(sbSpill),n=m&&likt(navnEkte(m.m||m.n));
  return gameSess().filter(s=>s.m>=15&&s.s>fra&&!har.has(s)&&!SK.has(likt(s.n))&&!SK.has(likt(navnEkte(s.n)))&&(!n||likt(navnEkte(s.n))===n)&&!pagar(s)).map(s=>({id:'u'+s.s,L:[],U:[s],t:s.s}));
}
const sbSpenn=U=>{const a=sbDag(U.at(-1).s),b=sbDag(U[0].s);return a===b?a:`${a} to ${b}`};
function sbUtenRute(b){
  const U=b.U,I=[...new Set(U.map(s=>s.n))],en=U.length<2,naar=en?sbNaar(U[0].s):`${U.length} sessions, ${sbSpenn(U)}`;
  return`<div class="sbt"><button class="sbu" data-do="sbutenapne" data-id="${b.id}"${en?'':' aria-haspopup="menu"'} aria-label="${esc(I.map(n=>vis(n)).join(', '))}, ${dur(add(U.map(s=>s.m)))}. No pictures. ${naar}"><span class="sbui"><span>${I.slice(0,4).map(n=>spillIko(medNavn(n))).join('')}</span><b>${dur(add(U.map(s=>s.m)))}</b></span><span class="sbut2"><b>No pictures</b><span class="m el">${stor1(naar)}</span></span></button></div>`;
}

/* ---------- Søket ---------- */
let sbSok='';const sbPasser=x=>{const o=sbSok.toLowerCase().split(/\s+/).filter(Boolean),t=`${x.n} ${x.navn} ${MO.get(x.id)?.n||''} ${fmt(x.t,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`.toLowerCase();return o.every(w=>t.includes(w))};
document.addEventListener('input',e=>{const t=e.target;if(t.id!=='oqsok'||e.isComposing||!clBilder())return;oqSok=t.value;const m=document.createElement('template');m.innerHTML=skjermside();const ny=m.content.querySelector('.sbw'),g=document.querySelector('.sbw');if(ny&&g){g.replaceWith(ny);settInn();sbMerk()}});
document.addEventListener('change',e=>{if(e.target.id!=='sbuten')return;if(venterPåFil())return draw();if(e.target.checked)delete store.sbuten;else store.sbuten=false;save();draw()});
const MOMDO={sbsokalt:()=>{sbSok=oqSok=oqSpill='';draw()},
  sbutenapne:(id,e)=>{const b=SBG.flatMap(g=>g.B).find(b=>b.id===id);if(!b)return;if(b.U.length<2)return eoGaa(b.U[0]);const r=document.querySelector(`[data-do=sbutenapne][data-id="${id}"]`).getBoundingClientRect();meny(b.U.map(s=>[spillIko(medNavn(s.n)),vis(s.n),()=>eoGaa(s),{h:`${stor1(sbDag(s.s))}, ${dur(s.m)}`}]),r.left,r.top+40)}};
