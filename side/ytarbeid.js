/* Performance: når AI-ene jobbet og når MAYA leste opptak, under grafen, og hva opptaket koster i hvert spill (Mathias valgte bi-arbeid og bi-medopptak A 2.1.2027). Settes inn foran start.js av build.py.
   Ingenting nytt måles. AI-ene kommer fra days[dato].akt, lesingen fra en liste programmet skriver (lestid: i leseopptak.js), og opptaket fra de samme tallene logg.js får hvert femtende sekund.
   days[dato].lo = {spill: [målinger av skjermkortet med opptak, summen av dem, målinger uten, summen av dem]}. */
const YMOMIN=480; // to timer med en måling hvert femtende sekund
let ymoL=[],ymoRec=false,ymoSist=0;
function ymoLogg(f,nå=Date.now()){
  const n=cur?.n;if(!n||catOf(n)!=='Spill'||!Number.isFinite(f?.g)||f.g===null||!OQ)return;const l=(day(nå).lo||={})[n]||=[0,0,0,0],i=OQ.tar?0:2;l[i]++;l[i+1]+=f.g;dirty=true;
}
const ymoOk=L=>Array.isArray(L)&&L.length===4&&L.every(v=>Number.isFinite(v)&&v>=0)&&L[1]<=L[0]*100.01&&L[3]<=L[2]*100.01;
function ymoRens(s){for(const d of Object.values(s.days||{}))if(loggObj(d)&&d.lo!==undefined){if(!loggObj(d.lo)){delete d.lo;continue}for(const n in d.lo)if(!ymoOk(d.lo[n]))delete d.lo[n];if(!Object.keys(d.lo).length)delete d.lo}}
/* ---------- Under grafen ---------- */
async function ymoLes(){if(!own||demo||Math.abs(Date.now()-ymoSist)<6e4)return;ymoSist=Date.now();try{const L=JSON.parse(await desk.fs.readFile('lestid:','utf8'));const ny=(Array.isArray(L)?L:[]).filter(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&x[1]>x[0]);if(JSON.stringify(ny)!==JSON.stringify(ymoL)){ymoL=ny;if(page==='ytelse')soft()}}catch(e){console.warn(e)}}
// Stykkene der minst én AI jobbet, i bolker: [fra, til, flest samtidig]. Er det under et kvarter mellom to, er de ett stykke. Under fem minutter til sammen sier ingenting.
function ymoAi(k){
  const E=[],R=[];for(const L of Object.values(aiDag(k)?.akt||{}))if(Array.isArray(L)){const S=loggSlaaI([...L],0);for(let i=0;i+1<S.length;i+=2)if(S[i+1]>S[i])E.push([S[i],1],[S[i+1],-1])}
  E.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let n=0,f=null;for(const[t,d]of E){if(!n&&d>0){const r=R.at(-1);if(r&&t-r[1]<900)f=r;else R.push(f=[t,t,0,0]);f[4]=t}n+=d;if(f){f[2]=Math.max(f[2],n);f[1]=Math.max(f[1],t);if(!n)f[3]+=t-f[4]}}
  return R.filter(r=>r[3]>=300).map(r=>[r[0]*1e3/YTBOLK,r[1]*1e3/YTBOLK,r[2]]);
}
// Hvor mange som jobbet i de fem minuttene.
const ymoAiI=(k,i)=>{const a=i*YTBOLK/1e3,b=a+YTBOLK/1e3;return Object.values(aiDag(k)?.akt||{}).filter(L=>Array.isArray(L)&&L.some((s,j)=>j%2===0&&s<b&&L[j+1]>a)).length};
function ymoLest(k){const m=ytMidnatt(k),slutt=ytMidnatt(k-1),R=[];for(const[s,e]of[...ymoL].sort((a,b)=>a[0]-b[0])){if(e<=m||s>=slutt)continue;const a=(Math.max(s,m)-m)/YTBOLK,b=(Math.min(e,slutt)-m)/YTBOLK,r=R.at(-1);if(r&&a-r[1]<2)r[1]=Math.max(r[1],b);else R.push([a,b])}return R.filter(r=>r[1]-r[0]>=.2)}
const ymoAiN=n=>n>1?`${n} AIs at once`:'1 AI';
function ymoRader(k,a,b,x){
  const inn=L=>L.map(([s,e,n])=>[Math.max(a,s),Math.min(b,e),n]).filter(r=>r[1]>r[0]),A=inn(ymoAi(k)),V=inn(ymoLest(k)),rad=(L,kl,ik,t)=>L.length?`<div class="ytsl ${kl}">${L.map(([s,e,n])=>`<span style="left:min(${x(s).toFixed(2)}%,100% - 24px);width:${(x(e)-x(s)).toFixed(2)}%" title="${t(n)}"><i>${ic(ik)}<b class="el">${t(n).replace(' at once','<em> at once</em>')}</b></i></span>`).join('')}</div>`:'';
  return rad(A,'ymai','sparkles',ymoAiN)+rad(V,'ymvi','video',()=>'MAYA read videos');
}
const ymoBoks=(k,i)=>{const n=ymoAiI(k,i),v=ymoLest(k).some(r=>r[0]<i+1&&r[1]>i);return(n?`<span><i style="--q:var(--li)"></i>${n>1?'AIs':'AI'} working<em>${n}</em></span>`:'')+(v?`<span><i style="--q:var(--or)"></i>MAYA read videos</span>`:'')};
/* ---------- Med og uten opptak ---------- */
// Bare spill med minst to timer av hver, det som koster mest først.
function ymoTall(){
  const M=new Map,SK=skjulteNavn();for(const d of Object.values(store.days))for(const n in d?.lo||{}){const l=d.lo[n],s=M.get(n);M.set(n,s?s.map((v,i)=>v+l[i]):[...l])}
  return[...M].filter(([n,l])=>l[0]>=YMOMIN&&l[2]>=YMOMIN&&catOf(n)==='Spill'&&!SK.has(likt(n))&&!SK.has(likt(navnEkte(n)))).map(([n,l])=>{const m=Math.round(l[1]/l[0]),u=Math.round(l[3]/l[2]);return{n,m,u,d:m-u}}).sort((a,b)=>b.d-a.d||(a.n<b.n?-1:1));
}
const ymoValg=T=>T.length?`<div class="ss" role="group" aria-label="Show">${['All','Recording'].map((n,i)=>`<button data-do="ymorec" data-id="${i}" aria-pressed="${ymoRec===!!i}">${n}</button>`).join('')}</div>`:'';
function ymoSpillene(T){
  const V=ytAlle?T:T.slice(0,YTSPILL),strek=(v,t,kl='')=>`<span class="ymob${kl}" aria-label="Graphics ${t} recording ${v}%"><u><i style="width:${v}%"></i></u>${v}%</span>`;
  return`<section class="ytsp ymsp">${hdr('In your games, all time','',`<div class="ytlg"><span><i style="--q:var(--li)"></i>With recording</span><span><i style="--q:color-mix(in srgb,var(--li) 38%,var(--card))"></i>Without</span></div>${ymoValg(T)}`)}<ul>${V.map(r=>`<li>${ico(r.n)}<b>${esc(vis(r.n))}</b><span class="ymto">${strek(r.m,'with')}${strek(r.u,'without',' ymut')}</span><em>${r.d>0?'+':r.d<0?'−':''}${Math.abs(r.d)}%</em></li>`).join('')}</ul>${T.length>YTSPILL?`<button class="bt" data-do="ytalle">${ytAlle?'Show less':`Show all ${T.length}`}</button>`:''}</section>`;
}
const YMODO={ymorec:i=>{ymoRec=i==='1';ytAlle=false;draw();document.querySelector(`[data-do=ymorec][data-id="${i}"]`)?.focus({preventScroll:true})}};
