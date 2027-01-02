/* Day by day i Your week for AI og musikk, med bryteren Games, AI og Music. Settes inn foran start.js av build.py. */
// Valget huskes til neste gang. Bryteren står der bare når det finnes noe annet enn spill å vise.
let ukvVis='spill';try{const v=localStorage.getItem('altmulig-ukevalg');if(['ai','musikk'].includes(v))ukvVis=v}catch{}
const ukvHar=()=>[['spill','Games',true],['ai','AI',Object.values(store.days).some(d=>d.ak)||!!store.aifor],['musikk','Music',!!store.lytt?.length]].filter(x=>x[2]),ukvNaa=()=>ukvHar().some(x=>x[0]===ukvVis)?ukvVis:'spill';
const ukvKnapper=()=>{const V=ukvHar(),n=ukvNaa();return V.length<2?'':`<div class="ss" role="group" aria-label="Show">${V.map(([k,t])=>`<button data-do="ukvvis" data-id="${k}" aria-pressed="${n===k}">${t}</button>`).join('')}</div>`};
// Dagen er {t: minutter i alt, L: [{k, n, m, f}]}. Jobber to prosjekter samtidig, telles tiden i alt én gang, som på AI-siden. Musikken regnes som i History, der en kveld over midnatt hører til dagen den begynte.
const ukvAi=k=>({t:iDagAi(k),L:aiProsjekter(k,k,aiOkter(k,k)).filter(p=>p.m>=1).map(p=>({k:p.w,n:aprNavn(p.w),m:p.m,f:APRPAL[aprNr(p.w)]}))});
function ukvMus(k,M){const d=M.get(dagNk(k));return{t:(d?.m||0)/60,L:d?rank(d.A).filter(x=>x[0]).map(([a,s])=>({k:a,n:artNavnet(a),m:s/60,f:artFarge(a)})):[]}}
function ukvDager(k0,k1,før){
  const ai=ukvNaa()==='ai',H=før?200:178,M=ai?null:hiAarDager(dagNk(k0),dagNk(k0-6)),D=Array.from({length:7},(_,i)=>{const k=k0-i,d=k<k1?{t:0,L:[]}:ai?ukvAi(k):ukvMus(k,M);return{k,t:d.t>=1&&d.L.length?d.t:0,L:d.t>=1?d.L:[]}}),topp=Math.max(...D.map(d=>d.t)),B=D.find(d=>d.t===topp);
  return hdr('Day by day',topp?`${B.k?fmt(dayAt(B.k),{weekday:'long'})+' was':'Today is'} the big one`:ai?'No AI yet':'No music yet',ukvKnapper())+`<div class="ukd ${D.some(d=>dagNk(d.k)===ukdag&&d.t)?'vlg':''}">${D.map((d,i)=>{
    const k=dagNk(d.k),op=ukdag===k&&d.t>0,sum=add(d.L.map(x=>x.m)),h=m=>Math.max(6,m/sum*d.t/topp*H),maks=ai?5:4,R=d.L.slice(maks-1),V=d.L.length>maks?d.L.slice(0,maks-1):d.L;
    const blokk=x=>{const y=h(x.m);return ai?`<i class="ukvb" style="height:${y}px;--f:${x.f}">${y>=27?`<span class="el">${esc(x.n)}</span>`:''}</i>`:y>=18?`<i class="ukva" style="height:${y}px">${artBolge(x.k)}</i>`:`<i class="ukvb" style="height:${y}px;--f:${x.f}"></i>`},rest=V.length<d.L.length?h(add(R.map(x=>x.m))):0;
    return`<div class="ukc ${op?'op':''} ${i>3?'vn':''}"><${d.t?'button':'div'} class="ukk ${d.k<k1?'kom':''}" ${d.t?`data-do="ukdag" data-id="${k}" aria-expanded="${op}" ${op?'data-lukk':'data-tip'}="${esc(fmt(dayAt(d.k),{weekday:'long',day:'numeric',month:'long'}))}${d.L.slice(0,6).map(x=>`\n${esc(x.n)}\t${dur(x.m)}`).join('')}"`:''}>${d.t?`<b>${dur(d.t)}</b>`:''}${V.map(blokk).join('')||'<i class="tom"></i>'}${rest?`<i class="ukvr" style="height:${rest}px">${rest>=18?`+${nf(R.length)}`:''}</i>`:''}<span>${d.k?WD[i]:'Today'}</span></${d.t?'button':'div'}>${op?ai?ukvChatter(k,d):ukvSanger(k,d):''}</div>`}).join('')}</div>`;
}
const ukvBoks=(k,t,navn,inni,ned='')=>`<div class="kal ukp" role="dialog" aria-label="${navn}"><div class="t"><b>${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}</b><b>${dur(t)}</b></div><div class="ukq">${inni}</div>${ned}</div>`;
// Chattene den dagen, den du brukte mest tid på først. Et trykk åpner chatten.
function ukvChatter(k,d){
  const n=dagerSiden(k),O=aiOkter(n,n).filter(o=>!auHar(o.id)&&o.w!==null&&o.m>=1).sort((a,b)=>b.m-a.m);
  return ukvBoks(k,d.t,'Chats that day',O.map(o=>{const t=pjsTit(o,AINAA?.L.find(r=>r.id===o.id));return`<button data-do="acapne" data-id="${esc(o.id)}">${ayLogo(o.id)}<span><b class="el" title="${t}">${t}</b><span class="m el">${aiNavn(o.w)}</span></span><b>${dur(o.m)}</b></button>`}).join('')||'<p class="m">Only short chats that day.</p>');
}
// Sangene den dagen i den rekkefølgen du hørte dem, hver sang én gang.
function ukvSanger(k,d){
  const M=new Map;for(const x of hiFull(hiDagen(k).U.flatMap(s=>s.L))){const r=M.get(x.i);if(r)r.n++;else M.set(x.i,{x,n:1})}
  return ukvBoks(k,d.t,'Songs that day',[...M.values()].map(({x,n})=>`<div class="ukvs">${lstBi(x)}<div>${sangL(x,true)}<span class="m el">${artNavn(x.a)}</span></div><span class="m">${n>1?`×${n}`:klok(x.s*1e3)}</span></div>`).join('')||'<p class="m">Only parts of songs that day.</p>',`<button class="bt" data-do="ukvhist" data-id="${k}">Open in History</button>`);
}
const UVLDO={ukvvis:k=>{ukvVis=k;osHusk('ukevalg',k);ukdag='';draw();document.querySelector('[data-do=ukvvis][aria-pressed=true]')?.focus({preventScroll:true})},ukvhist:k=>{muFane='muhist';hiQ='';HIDO.higaa(k);location.hash='musikk'}};
