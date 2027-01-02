/* Performance: hele uka under hverandre, og kurven til ett spill over alle dagene det er spilt (Mathias valgte A på begge 2.1.2027). Settes inn foran start.js av build.py.
   Ingenting nytt måles. Uka kommer fra days[dato].yt (ytlogg.js) og kurven fra days[dato].l (logg.js). */
const YTDAGER=7,YTKMAKS=120;let ytUke=false,ytApent='';
const ytDagN=k=>k?k===1?'Yesterday':fmt(dayAt(k),{weekday:'short',day:'numeric',month:'short'}):'Today';
const ytUkeHar=()=>{for(let k=0;k<YTDAGER;k++)if(ytTall(k).length>1)return true;return false};
/* ---------- Uka ---------- */
// Én dag: snittet per time, det høyeste, og for hvert spill stykket der PC-en jobbet hardest.
function ytUkedag(k,f){
  const P=ytTall(k).filter(p=>p[f]!==null);if(P.length<2)return{k,T:[],S:[]};
  const T=[];for(const h of new Set(P.map(p=>Math.floor(p.i/12))))T.push({h,v:ytSnitt(P.filter(p=>Math.floor(p.i/12)===h),f)});
  const M=new Map;for(const[n,a,b]of ytSpill(k)){const L=P.filter(p=>p.i+1>a&&p.i<b);if(!L.length)continue;const v=ytSnitt(L,f),s=M.get(n);if(!s||v>s.v)M.set(n,{n,a,v})}
  return{k,T,S:[...M.values()].sort((a,b)=>a.a-b.a),topp:Math.max(...P.map(p=>p[f]))};
}
function ytUka(){
  const f=Array.from({length:YTDAGER},(_,k)=>ytTall(k)).some(P=>P.some(p=>p.g!==null))?'g':'c',ord=f==='g'?'Graphics':'Processor',farge=f==='g'?'var(--li)':'var(--bl)',D=Array.from({length:YTDAGER},(_,k)=>ytUkedag(k,f)),H=D.flatMap(d=>d.T.map(t=>t.h));if(!H.length)return ytGraf();
  // De samme timene på alle dagene, og minst fire.
  let a=Math.min(...H),b=Math.max(...H)+1;if(b-a<4){b=Math.min(24,a+4);a=Math.max(0,b-4)}const n=b-a,w=Math.max(120,($('main').clientWidth||900)-240),x=h=>(h-a)/n*100,steg=[1,2,3,4,6].find(s=>n/s<=(w<460?4:7))||6,T=[];for(let h=a;h<=b;h+=steg)T.push(h);
  return`<section class="ytu" style="--q:${farge}">${hdr('Last 7 days','',`<div class="ytul">${ord}<span aria-hidden="true">${[1,2,3,4].map(i=>`<i class="ytn${i}"></i>`).join('')}</span></div>`)}<div class="ytuk">${D.map(d=>{
    const N=ytDagN(d.k);if(!d.T.length)return`<div class="ytur tom"><b>${N}</b><span class="ytus"></span><em>–</em></div>`;
    // Ikonene legges aldri oppå hverandre. Det spillet som krevde mest, får plassen.
    const V=[];for(const s of[...d.S].sort((p,q)=>q.v-p.v)){const px=x(s.a/12)/100*w;if(!V.some(v=>Math.abs(v.px-px)<28))V.push({...s,px})}
    return`<button class="ytur" data-do="ytdagen" data-id="${d.k}" aria-label="${esc(`${N}, ${ord.toLowerCase()} up to ${d.topp}%${d.S.length?'. '+d.S.map(s=>`${vis(s.n)} ${s.v}%`).join(', '):''}. See the day`)}"${d.S.length?` data-tip="${esc(`${N}, ${ord.toLowerCase()}`+d.S.map(s=>`\n\u0001${s.n}\t${s.v}%`).join(''))}" data-eget`:''}><b>${N}</b><span class="ytus">${d.T.map(t=>`<i class="ytn${Math.min(4,Math.floor(t.v/25)+1)}" style="left:${x(t.h).toFixed(2)}%;width:${(100/n).toFixed(2)}%"></i>`).join('')}${V.map(s=>`<u style="left:clamp(0px,${x(s.a/12).toFixed(2)}%,100% - 26px)">${ico(s.n)}</u>`).join('')}</span><em>${d.topp}%</em></button>`}).join('')}<div class="ytua" aria-hidden="true">${T.map(h=>`<s style="left:${x(h).toFixed(2)}%"${h===a?' class="f"':h===b?' class="s"':''}>${p2(h)}:00</s>`).join('')}</div></div></section>`;
}
/* ---------- Ett spill, dag for dag ---------- */
// Dagene spillet var foran i minst fem minutter, eldst først.
const ytSpilldager=n=>Object.keys(store.days).filter(k=>store.days[k]?.l?.[n]?.[0]>=20).sort().slice(-YTKMAKS).map(k=>{const l=store.days[k].l[n];return{k,n:l[0],c:l[1]/l[0],g:l[2]?l[3]/l[2]:null,m:l[2]||0}});
// Den nyeste versjonen med dager på begge sider. Dagen den kom, regnes til den nye.
function ytVersjon(n,D){
  const k=evlKilde(n),nå=Date.now();if(!k)return null;const V=evlL().filter(x=>x.k===k&&x.y==='v'&&x.n!==EVLNESTE).map(x=>key(evlMs(x.a,n))).filter(d=>+from(d)<=nå).sort().reverse();
  for(const d of V){const i=D.findIndex(x=>x.k>=d);if(i>0)return{d,i}}return null;
}
function ytKurve(n){
  const D=ytSpilldager(n),knapp=`<a class="bt" href="${sideAdr(sideFor(medNavn(n)))}">See the game</a>`;if(D.length<2)return`<div class="ytkv">${empty('It fills in when you have played on two days.')}<div class="ytfe">${knapp}</div></div>`;
  const medG=D.some(d=>d.g!==null),v=ytVersjon(n,D),f=medG?'g':'c',sn=L=>{const Q=L.filter(d=>d[f]!==null),vk=d=>f==='g'?d.m:d.n,s=add(Q.map(vk));return s?ytPst(add(Q.map(d=>d[f]*vk(d)))/s):null},før=v&&sn(D.slice(0,v.i)),etter=v&&sn(D.slice(v.i)),r=v=>v===null?null:Math.round(v);
  const S=[...(medG?[{n:'Graphics',t:'Graphics',f:YTF[1][1],D:D.map(d=>r(d.g))}]:[]),{n:'Processor',t:'Processor',f:YTF[0][1],D:D.map(d=>r(d.c))}],dag=k=>fmt(from(k),{day:'numeric',month:'short'});
  const strek=v?`<i class="ytvs" style="left:${((v.i-.5)/(D.length-1)*100).toFixed(2)}%"><span${v.i/D.length>.5?' class="v"':''}>New version, ${dag(v.d)}</span></i>`:'';
  return`<div class="ytkv">${linjer(S,D.map(d=>({l:dag(d.k),full:jDag(d.k)})),{tid:false,vis:v=>v+'%',aks:v=>v+'%',bro:true,kl:'ytkl'}).replace('</svg>','</svg>'+strek)}<div class="ytfe">${før&&etter?`<span>${YTF[+medG][0]} before<b>${før}</b></span><span>${YTF[+medG][0]} after<b>${etter}</b></span>`:''}${knapp}</div></div>`;
}
const ytApne=n=>{ytApent=ytApent===n?'':n;glFold(draw,{sek:'#view>section',rad:'.ytsp li',panel:'.ytkv',hold:()=>document.querySelector(`[data-do=ytapne][data-id="${CSS.escape(n)}"]`)})};
// Tallene på raden har hver sin boks, så de ligger over knappen. Et trykk der er et trykk på raden.
document.addEventListener('click',e=>{const m=e.target.closest?.('.ytsp .ytm');if(m&&!e.button)m.closest('li').querySelector('[data-do=ytapne]')?.click()});
const YTMDO={ytuke:()=>{ytUke=true;ytDag=0;ytPek=null;ytBildeSlutt();draw()},ytdagen:k=>{ytUke=false;ytDag=+k;ytPek=null;draw();document.querySelector(ytDag>1?'[data-do=ytuke]':`[data-do=ytdag][data-id="${ytDag}"]`)?.focus({preventScroll:true})},ytapne:ytApne};
addEventListener('hashchange',()=>{ytUke=false;ytApent=''});
