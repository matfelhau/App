/* Første dagene time for time, og økter dag for dag. Settes inn foran app.js av build.py. */
// Skjules et program med «Ikke mål», tas minuttene ut av riktig time (d.t). Målinger fra før 0.6.1 mangler d.t, og krympes så grafen stemmer med summene.
function hver(k){const d=store.days[key(dayAt(k))];if(!d)return Array(24).fill(0);const t=add(Object.values(d.a)),syn=mins(k);if(!(t>0))return Array(24).fill(0);if(syn/t>.999)return d.h;
  const E=Object.entries(d.t||{}),vis=n=>catOf(n)!==HIDE,sum=(i,f)=>add(E.filter(([n])=>f(n)).map(([,o])=>o[i]||0)),V=d.h.map((_,i)=>sum(i,vis)),R=d.h.map((x,i)=>Math.max(0,x-sum(i,()=>true))),r=add(R),q=r>0?Math.max(0,Math.min(1,(syn-add(V))/r)):0;return V.map((x,i)=>x+R[i]*q)}
// De første dagene vises time for time. Spill regnes fra øktene, resten fra minuttene per time.
function timeplott(f){
  const a=Math.max(0,age()),now=new Date().getHours(),T=k=>+dayAt(k),S=f?gameSess():[],m=(k,i)=>{if(!f)return hver(k)[i];const s=T(k)+i*36e5;return add(S.map(x=>Math.max(0,Math.min(x.e,s+36e5)-Math.max(x.s,s))/Math.max(1,x.e-x.s)*x.m))};
  const f0=Math.max(0,Math.min((store.days[key(dayAt(a))]?.h||[]).findIndex(x=>x>0),a?23:now-5)),n=a*24+now-f0+1,w=$('main').clientWidth||900,st=[3,6,12,24].find(s=>n/s<=(w>940?w-460:w-110)/64)||24,B=[],N=[];
  for(let k=a;k>=0;k--)for(let i=k===a?f0:0;i<=(k?23:Math.max(now,a?0:f0+5));i++){if(!i||!B.length)N.push([B.length,near(k)]);B.push({l:i%st?'':p2(i),full:`${near(k)} ${p2(i)}:00–${p2((i+1)%24)}:00`,m:m(k,i)})}
  return plot(B,'',N.map(([i,t],j)=>{const x=i/(B.length-1)*100;return x>90?'':`<div class="natt ${j?'':'en'}" style="left:${x}%">${N[j+1]&&(N[j+1][0]-i)/B.length<.12?'':`<b>${t}</b>`}</div>`}).join(''));
}
// Øktene samlet per dag. Linjen viser når på døgnet du spilte, også økter som går over midnatt.
function dager(L){
  const D=new Map;let c=0;for(const x of L){const k=key(x.s);if(!D.has(k)){if(c>=shown)break;D.set(k,[])}D.get(k).push(x);c++}
  const G=playing(),nå=x=>G?.n===x.n&&Date.now()-x.e<GAP&&x===L[0];
  return[...D].map(([k,S])=>{const a=+from(k),b=new Date(a);b.setDate(b.getDate()+1);const n=b-a,P=t=>(Math.max(a,Math.min(+b,t))-a)/n*100,q=-until(k);
    return`<section class="dag"><div class="t"><h2>${q<2?near(q):fmt(a,{weekday:'long',day:'numeric',month:'long',...(from(k).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}).replace(/^./,c=>c.toUpperCase())}</h2><span class="m">${fl(S.length,'session')}, <b>${dur(add(S.map(x=>x.m)))}</b></span></div>
    <div class="dgn" aria-hidden="true">${L.filter(x=>x.e>a&&x.s<+b).sort((x,y)=>(y.e-y.s)-(x.e-x.s)).map(x=>{const w=P(x.e)-P(x.s);return`<i data-tip="${esc(x.n)}\n${klok(x.s)}–${klok(x.e)}\t${dur(x.m)}" style="left:${P(x.s)}%;width:${w}%;--t:${(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n)}">${ico(x.n)}</i>`}).join('')}${[0,6,12,18,24].map(t=>`<s style="left:${t/24*100}%">${p2(t)}</s>`).join('')}</div>
    ${S.map(x=>`<div class="ok">${name(x.n)}<span>${klok(x.s)}${nå(x)?'':'–'+klok(x.e)}</span><span>${nå(x)?tag('Playing now','gr'):dur(x.m)}</span></div>`).join('')}</section>`}).join('')+(c<L.length?'<section><button class="bt" data-do="more">Show more</button></section>':'');
}
