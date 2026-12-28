/* Første dagene time for time. Settes inn foran app.js av build.py. */
// Skjules et program med «Ikke mål», tas minuttene ut av riktig time (d.t). Målinger fra før 0.6.1 mangler d.t, og krympes så grafen stemmer med summene.
function hver(k){const d=store.days[key(dayAt(k))];if(!d)return Array(24).fill(0);const t=add(Object.values(d.a)),syn=mins(k);if(!(t>0))return Array(24).fill(0);if(syn/t>.999)return d.h;
  const E=Object.entries(d.t||{}),vis=n=>catOf(n)!==HIDE,sum=(i,f)=>add(E.filter(([n])=>f(n)).map(([,o])=>o[i]||0)),V=d.h.map((_,i)=>sum(i,vis)),R=d.h.map((x,i)=>Math.max(0,x-sum(i,()=>true))),r=add(R),q=r>0?Math.max(0,Math.min(1,(syn-add(V))/r)):0;return V.map((x,i)=>x+R[i]*q)}
// De første dagene vises time for time. Spill regnes fra øktene, resten fra minuttene per time.
function timeplott(f){
  const a=Math.max(0,age()),now=new Date().getHours(),S=f?gameSess():[],m=(k,i)=>{if(!f)return hver(k)[i];const s=dagPunkt(k,i),e=dagPunkt(k,i+1);if(e<=s)return 0;return add(S.map(x=>aktiv(x,Math.max(x.s,s),Math.min(x.e,e))/Math.max(1,aktiv(x,x.s,x.e))*x.m))};
  const f0=Math.max(0,Math.min((store.days[key(dayAt(a))]?.h||[]).findIndex(x=>x>0),a?23:now-5)),n=a*24+now-f0+1,w=$('main').clientWidth||900,st=[3,6,12,24].find(s=>n/s<=(w>940?w-460:w-110)/64)||24,B=[],N=[];
  for(let k=a;k>=0;k--)for(let i=k===a?f0:0;i<=(k?23:Math.max(now,a?0:f0+5));i++){if(!i||!B.length)N.push([B.length,near(k)]);B.push({l:i%st?'':p2(i),full:`${near(k)} ${p2(i)}:00 to ${p2((i+1)%24)}:00`,m:m(k,i),no:!k&&i>now,nt:'Not yet'})}
  dagNaa(B,0,B.findLastIndex(b=>!b.no));
  return plot(B,'',N.map(([i,t],j)=>{const x=i/(B.length-1)*100;return x>90?'':`<div class="natt ${j?'':'en'}" style="left:${x}%">${N[j+1]&&(N[j+1][0]-i)/B.length<.12?'':`<b>${t}</b>`}</div>`}).join(''));
}
