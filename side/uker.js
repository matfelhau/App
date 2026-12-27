/* Sessions: én linje per dag, samlet i uker under samme klokke, og en kurve med måneder å hoppe til. Settes inn foran app.js av build.py. */
let apen=null;
function uker(L){
  const D=new Map;let c=0;for(const x of L){const k=key(x.s);if(!D.has(k)){if(c>=shown*2)break;D.set(k,[])}D.get(k).push(x);c++}
  if(!D.size)return'';if(apen!==''&&!D.has(apen))apen=[...D.keys()][0];
  const G=playing(),na=x=>G?.n===x.n&&Date.now()-x.e<GAP&&x===L[0],rek=rekorder(),man=k=>{const d=from(k);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7))},U=new Map,denne=man(key(Date.now()));
  for(const[k,S]of D){const u=man(k);U.has(u)||U.set(u,[]);U.get(u).push([k,S])}
  const sist=+from([...U.keys()].at(-1)),tot=new Map,husk=new Map;for(const x of L){if(x.s<sist)break;const k=key(x.s);if(!husk.has(k))husk.set(k,man(k));const t=tot.get(husk.get(k))||[0,0];t[0]++;t[1]+=x.m;tot.set(husk.get(k),t)}
  return[...U].map(([u,R])=>{const m=from(u),s=new Date(m.getFullYear(),m.getMonth(),m.getDate()+6),w=Math.round((from(denne)-m)/6048e5),[ant,sum]=tot.get(u);
    return`<section class="uk"><div class="t"><h2>${w===0?'This week':w===1?'Last week':`${fmt(m,m.getMonth()===s.getMonth()?{day:'numeric'}:SH)}–${fmt(s,{day:'numeric',month:'long',...(s.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})}`}</h2><span class="m">${fl(ant,'session')}, <b>${dur(sum)}</b></span><button class="bt" data-do="uke" data-id="${u}">See the week</button></div>
    <div class="ak" aria-hidden="true"><i></i><div>${[0,6,12,18,24].map(t=>`<s style="left:${t/24*100}%">${p2(t)}</s>`).join('')}</div><i></i><i></i><i></i></div>
    ${R.map(([k,S])=>{const a=+from(k),b=new Date(a);b.setDate(b.getDate()+1);const P=t=>(Math.max(a,Math.min(+b,t))-a)/(b-a)*100,q=-until(k),op=k===apen;
      return`<button class="ur" data-do="dag" data-id="${k}" aria-expanded="${op}"><b>${q<2?near(q):fmt(a,{weekday:'short',day:'numeric',month:'short'}).replace(',','')}</b><div class="dgn">${L.filter(x=>x.e>a&&x.s<+b).sort((x,y)=>(y.e-y.s)-(x.e-x.s)).map(x=>`<i data-tip="${esc(x.n)}\n${klok(x.s)}–${klok(x.e)}\t${dur(x.m)}" style="left:${P(x.s)}%;width:${P(x.e)-P(x.s)}%;--t:${(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n)}">${ico(x.n)}</i>`).join('')}${pauser(L.filter(x=>x.e>a&&x.s<+b),P)}</div><span class="sg">${(N=>(N.length>3?`<span class="m">+${N.length-2}</span>`:'')+N.slice(0,N.length>3?2:3).map(n=>ico(n)).join(''))([...new Set(S.map(x=>x.n))])}</span><b>${dur(add(S.map(x=>x.m)))}</b>${ic('chevron-down')}</button>${op?`<div class="ud">${dagRader(k,S,x=>`<div class="ok">${name(x.n,true)}<span>${klok(x.s)}${na(x)?'':'–'+klok(x.e)}</span>${merkKnapp(x)}<span>${na(x)?tag('Playing now','gr'):(rek.has(x)?tag('New record','or'):'')+dur(x.m)}</span></div>`,na)}</div>`:''}`}).join('')}</section>`}).join('')+(c<L.length?'<section><button class="bt" data-do="more">Show more</button></section>':'');
}
let mnd='',mside=0;
const mkey=t=>key(t).slice(0,7),mnavn=(k,o)=>fmt(from(k+'-01'),o);
// S er alle øktene, eldst først. L er øktene for valgt spill, nyest først.
function maneder(S,L){
  if(!L.length)return'';
  const sum=new Map;for(const x of L){const k=mkey(x.s);sum.set(k,(sum.get(k)||0)+x.m)}
  const n0=dayAt(0),f=new Date(S[0].s),tot=(n0.getFullYear()-f.getFullYear())*12+n0.getMonth()-f.getMonth()+1;if(tot<2)return uker(L);
  const bred=$('main').clientWidth>620?12:6,n=Math.max(2,Math.min(bred,tot)),mest=Math.max(0,tot-n),sk=Math.min(mside*bred,mest);mside=Math.ceil(sk/bred);
  const M=Array.from({length:n},(_,i)=>mkey(new Date(n0.getFullYear(),n0.getMonth()-(n-1-i)-sk,1))),top=Math.max(60,...sum.values()),y=k=>100-(sum.get(k)||0)/top*100,P=M.map((k,i)=>[(i+.5)/n*100,y(k)]),d=curve(P);
  const valg=mnd?L.filter(x=>mkey(x.s)===mnd):L;
  return`<section class="mk">${hdr('Game time per month','Pick a month to see its sessions',tot>bred?`<div class="pil"><button class="bt" data-do="mside" data-id="1" aria-label="Earlier months" ${sk>=tot-n?'aria-disabled="true"':''}>${ic('chevron-down')}</button><button class="bt" data-do="mside" data-id="-1" aria-label="Later months" ${sk?'':'aria-disabled="true"'}>${ic('chevron-down')}</button></div>`:'')}
  <div class="mb" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="z-index:1"><defs><linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${d}L${P.at(-1)[0]} 100L${P[0][0]} 100Z" fill="url(#mf)"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.25" stroke-linecap="round"/></svg>
  ${M.map(k=>`<button data-do="mnd" data-id="${k}" aria-pressed="${k===mnd}"><u style="top:${14+y(k)*.84}px"></u><b>${Math.round((sum.get(k)||0)/60)} h</b>${mnavn(k,{month:'short'})}${k.endsWith('-01')?' '+k.slice(0,4):''}</button>`).join('')}</div></section>
  ${mnd?`<section class="mv"><div class="t"><div><h2>${mnavn(mnd,{month:'long',year:'numeric'})}</h2><p class="m">${fl(valg.length,'session')}, ${dur(add(valg.map(x=>x.m)))}</p></div><button class="bt" data-do="mnd" data-id="${mnd}">Show all months</button></div></section>`:''}${uker(valg)||`<section>${empty('No sessions this month.')}</section>`}`;
}
