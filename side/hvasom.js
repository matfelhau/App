/* Spill, programmer, typer og lag ved siden av hverandre, i Compare og i dine egne grafer. Settes inn foran start.js av build.py. */
// Et valg er navnet på et spill eller et program, ALLE for alle spillene, 'c:AI' for en type, eller 'l:Valheim|Hades' for et lag.
const LAGMAKS=4,HVFARGE={gr:'#2fae66',or:'#f0982c',bl:'#3f7df6',li:'#8a63e8',tu:'#1fa8a0',ro:'#e0609a',ga:'#8b8b95',rd:'#cf4a3d',sn:'#a8842c',ol:'#5f9230',nv:'#38589c',br:'#7c4a2d'};
const hvType=n=>n.startsWith('c:'),hvLag=n=>n.startsWith('l:'),hvDeler=n=>hvLag(n)?n.slice(2).split('|'):[n],lagMed=(n,f)=>f.slice(2).split('|').includes(n);
const toFilter=n=>n===ALLE?'c:Spill':hvType(n)||hvLag(n)?n:'a:'+n;
// Bare spill har økter. Er noe annet med, vises ikke tallene om økter.
const hvOkt=n=>n===ALLE||!hvType(n)&&hvDeler(n).every(x=>catOf(x)==='Spill'),hvMed=(n,app)=>n===ALLE?catOf(app)==='Spill':med(app,catOf(app),toFilter(n));
function hvNavn(n){
  if(n===ALLE)return'All games';if(hvLag(n))return hvDeler(n).map(vis).join(' + ');if(!hvType(n))return vis(n);
  const c=n.slice(2),t=visT(c);return'All '+(CATS.includes(c)&&c!=='AI'?t.toLowerCase():t);
}
const hvE=n=>esc(hvNavn(n)),hvHex=c=>HVFARGE[hueC(c)]||HVFARGE.ga;
const hvTypeIko=(c,f)=>`<i class="app" style="--t:${esc(f)}" aria-hidden="true">${ic(TIKON[c]||'layout-grid')}</i>`;
const hvIko=(n,f='')=>n===ALLE?`<span class="sy">${ic('gamepad-2')}</span>`:hvType(n)?hvTypeIko(n.slice(2),f||hvHex(n.slice(2))):hvLag(n)?`<span class="ekst">${hvDeler(n).slice(0,3).map(x=>ico(x)).join('')}</span>`:ico(n);
const hvFarge=n=>hvType(n)?hvHex(n.slice(2)):hvLag(n)?spillfarge(hvDeler(n)[0]):n===ALLE?HVFARGE.gr:spillfarge(n);
// Navnet i en data-tip, med ikonet foran, eller en prikk når det ikke er ett program.
const hvPrikk=n=>n===ALLE?'gr':hvType(n)?ringF(n.slice(2)):'',hvTip=n=>hvPrikk(n)?`\u0002${hvPrikk(n)}|${hvNavn(n)}`:hvLag(n)||vis(n)!==n?hvNavn(n):`\u0001${n}`;
/* ---------- Det som kan velges ---------- */
// Alle programmene som ikke er spill, med minuttene i alt, mest brukt først. Skjulte er aldri med.
function hvProg(){
  if(bibBuf?.H)return bibBuf.H;const M=new Map,S=nSkjult();for(const k in store.days){const a=store.days[k].a;for(const n in a)if(a[n]>0)M.set(n,(M.get(n)||0)+a[n])}
  const R=rank(M).filter(([n,m])=>m>=1&&catOf(n)!=='Spill'&&!S(n));if(bibBuf)bibBuf.H=R;return R;
}
// Typene, med de samme timene som ellers i appen. En type med bare skjulte programmer er ikke med.
const hvTyper=()=>{if(bibBuf?.HT)return bibBuf.HT;const M=new Map,T=new Set(hvProg().map(x=>catOf(x[0])));for(const k in store.days){const a=store.days[k].a;for(const n in a){const c=catOf(n);if(a[n]>0&&T.has(c))M.set(c,(M.get(c)||0)+a[n])}}const R=rank(M).map(([c,m])=>['c:'+c,m]);if(bibBuf)bibBuf.HT=R;return R};
// Alt som finnes nå. Et lag finnes når alle på det finnes.
function hvFinnes(){const A=new Set([...toNavn(),...hvProg().map(x=>x[0])]),T=new Set(hvTyper().map(x=>x[0]));return n=>n===ALLE?toNavn().length>0:hvType(n)?T.has(n):hvLag(n)?hvDeler(n).length>1&&hvDeler(n).every(x=>A.has(x)):A.has(n)}
const hvValg=(n,m,v)=>`<option value="${esc(n)}" ${n===v?'selected':''}>${hvE(n)}<small>${m>=1?dur(m):''}</small></option>`,hvGruppe=(t,L,v)=>L.length?`<optgroup label="${t}">${L.map(([n,m])=>hvValg(n,m,v)).join('')}</optgroup>`:'';
// Gruppene med programmer og typer, uten dem i U. Alle spillene står øverst blant typene.
const hvAndre=(U,v='')=>hvGruppe('Programs',hvProg().filter(x=>!U.includes(x[0])),v)+hvGruppe('Types',[...(toNavn().length>1?[[ALLE,add(samling().map(x=>x.m))]]:[]),...hvTyper()].filter(x=>!U.includes(x[0])),v);
const hvSpillene=(U,v='')=>hvGruppe('Games',samling().filter(x=>x.m>=1&&!U.includes(x.n)).map(x=>[x.n,x.m]),v);
/* ---------- Tallene ---------- */
// {n, m minuttene i alt, best flest dager på rad}. Spill har også med timene fra før MAYA.
function hvTall(n){
  const S=samling(),x=S.find(x=>x.n===n);if(x)return x;const f=toFilter(n);let m=0,best=0,run=0;for(let k=Math.max(0,age());k>=0;k--){const v=mins(k,f);m+=v;run=v>=1?run+1:0;best=Math.max(best,run)}
  if(hvOkt(n))m=add(S.filter(x=>hvMed(n,x.n)).map(x=>x.m));return{n,m,best};
}
// Timene på døgnet de siste tolv ukene. Programmer har ikke økter, så de leses fra timene som er lagret for hver dag.
function hvTimer(n){
  if(hvOkt(n)){const L=n===ALLE?[doegnTimer()]:hvDeler(n).map(x=>doegnTimer(x));return L[0].map((_,i)=>add(L.map(t=>t[i])))}
  const T=Array(24).fill(0);for(let k=84;k>=0;k--)for(const[a,t]of progTimer(k))if(hvMed(n,a))for(const h in t)if(+h>=0&&+h<24)T[h]+=t[h];return T;
}
const hvLagAv=(...L)=>{const D=[...new Set(L.flatMap(hvDeler))].slice(0,LAGMAKS);return D.length>1?'l:'+D.join('|'):D[0]};
/* ---------- Dagens par ---------- */
// To som ligger nær hverandre i alt, det samme paret hele dagen, og et nytt i morgen. Minst ett av dem er et spill.
function hvDagens(){
  const L=[...samling().filter(x=>x.m>=30).map(x=>[x.n,x.m,1]),...hvProg().filter(x=>x[1]>=30).map(x=>[...x,0])].sort((a,b)=>b[1]-a[1]).slice(0,40),P=[];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<Math.min(L.length,i+5);j++)if(L[i][2]||L[j][2]){const d=(L[i][1]-L[j][1])/L[i][1];if(d<=.35)P.push([d,L[i],L[j]])}
  if(P.length<2)return null;P.sort((a,b)=>a[0]-b[0]||(a[1][0]+a[2][0]<b[1][0]+b[2][0]?-1:1));const V=P.slice(0,14),nr=Math.round(+from(key(Date.now()))/864e5);return V[nr*5%V.length].slice(1).map(x=>({n:x[0],m:x[1]}));
}
function hvDagensRad(){
  const P=hvDagens();if(!P)return'';const[a,b]=P,F=ulikeFarger([a.n,b.n]),d=visDiff(a.m,b.m);
  return`<div class="hvd"><b>Today’s match-up</b><span class="hvp" data-tip="${esc(`After ${fl(Math.max(0,age())+1,'day')}\n${hvTip(a.n)}\t${dur(a.m)}\n${hvTip(b.n)}\t${dur(b.m)}`)}">${ico(a.n)}<span class="el">${hvE(a.n)}</span><u><i style="flex:${a.m};background:${F[0]}"></i><i style="flex:${b.m};background:${F[1]}"></i></u><span class="el">${hvE(b.n)}</span>${ico(b.n)}</span><span class="m">${d<1?'Level':`${hvE(a.n)} is ${dur(cmSkiller(a.m,b.m))} ahead`}</span><button class="bt" data-do="hvapne">Open</button></div>`;
}
/* ---------- To på samme lag ---------- */
// Plusset inne i valget. Den som er på laget, kan tas av i den samme listen.
function hvPluss(i,n){
  if(n===ALLE||hvType(n))return'';const D=hvDeler(n);return`<span class="hvl"><select id="tlag${i}" aria-label="${esc('Team up with '+hvNavn(n))}"><option value="" hidden selected></option>${D.length>1?`<optgroup label="Take off the team">${D.map(x=>`<option value="-${esc(x)}">${hvE(x)}</option>`).join('')}</optgroup>`:''}${D.length<LAGMAKS?hvSpillene(D)+hvGruppe('Programs',hvProg().filter(x=>!D.includes(x[0]))):''}</select>${ic('plus')}</span>`;
}
let hvDrar=-1;
const hvRydd=()=>document.querySelectorAll('[data-hvi].mot').forEach(x=>x.classList.remove('mot')),hvMaal=e=>{const m=hvDrar>=0&&e.target.closest?.('[data-hvi]');return m&&+m.dataset.hvi!==hvDrar&&hvPluss(0,toS[+m.dataset.hvi]||ALLE)?m:null};
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-hvi]');if(!k)return;const n=toS[+k.dataset.hvi];if(!n||n===ALLE||hvType(n))return e.preventDefault();hvDrar=+k.dataset.hvi;drar='lag';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')});
document.addEventListener('dragover',e=>{if(hvDrar<0)return;const m=hvMaal(e);if(!m?.classList.contains('mot'))hvRydd();if(!m)return;e.preventDefault();m.classList.add('mot')});
document.addEventListener('drop',e=>{const m=hvMaal(e);if(!m)return;e.preventDefault();const i=+m.dataset.hvi,fra=hvDrar;hvDrar=-1;drar='';hvRydd();toS[i]=hvLagAv(toS[i],toS[fra]);toS=toS.filter((_,q)=>q!==fra);draw()});
document.addEventListener('dragend',()=>{if(hvDrar>=0){hvDrar=-1;drar='';hvRydd()}});
document.addEventListener('change',e=>{const m=/^tlag([0-3])$/.exec(e.target.id),v=e.target.value;if(!m||!v)return;const i=+m[1];toS[i]=v[0]==='-'?hvLagAv(...hvDeler(toS[i]).filter(x=>x!==v.slice(1))):hvLagAv(toS[i],v);draw()});
const HVDO={hvapne:()=>{const P=hvDagens();if(P)toÅpne(P.map(x=>x.n))()}};
// Ikonet i valget kan dras over på et annet. Et vanlig trykk på det åpner listen.
document.addEventListener('click',e=>{const s=e.target.closest?.('.hvg')?.parentElement.querySelector('select');if(s)vsKan(s)?vsApne(s):s.showPicker?.()});
