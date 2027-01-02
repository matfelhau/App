// Timene bak kortene, sammenlignet med den enkle regningen som leser alt hver gang: økter over nyttår, dager i feil rekkefølge, tomme økter og timer fra før MAYA. Kjør: node side/samling-test.js
const kilde=require('fs').readFileSync(__dirname+'/samlekort.js','utf8').replaceAll('\r\n','\n'),B=kilde.slice(kilde.indexOf('const samling='),kilde.indexOf('// Årets kort.'));
const A=String.raw`const samling=(y='')=>{if(!bibBuf)return samlingLag(y);const T=bibBuf.K||=new Map;if(!T.has(y))T.set(y,samlingLag(y));return T.get(y).map(x=>({...x}))};
function samlingLag(y){ // y er et år, en måned («2027-01»), eller tomt for alt som er målt
  const T={};for(const k of Object.keys(store.days).sort())if(k.startsWith(y))for(const n in store.days[k].a){const m=store.days[k].a[n];if(!(m>0)||catOf(n)!=='Spill')continue;const x=T[n]||={n,m:0,run:0,best:0,at:null,long:0,dg:0,ok:0,os:0},d=until(k);x.m+=m;if(m>=1){x.dg++;x.run=x.at===d-1?x.run+1:1;x.at=d;x.best=Math.max(x.best,x.run)}}
  if(!y)for(const n in store.foer||{})if(catOf(n)==='Spill'){const x=T[n]||={n,m:0,run:0,best:0,at:null,long:0,dg:0,ok:0,os:0};x.m+=store.foer[n]} // timer fra før MAYA har ingen dato, og teller bare her
  const[Å,M]=y.split('-'),fra=y?+new Date(+Å,M?M-1:0,1):0,til=y?+new Date(M?+Å:+Å+1,M?+M:0,1):1/0,del=s=>s.s>=fra&&s.e<=til?s.m:Math.max(0,Math.min(s.e,til)-Math.max(s.s,fra))/Math.max(1,s.e-s.s)*s.m; // en økt over nyttår deles ved midnatt
  for(const s of store.sess)if(has(T,s.n)){const x=T[s.n],m=del(s);x.long=Math.max(x.long,m);if(m>=1){x.ok++;x.os+=m}}
  if(!y)for(const n in T)T[n].st=mestret(n);
  return Object.values(T).sort((a,b)=>b.m-a.m);
}
// Årets kort. Hvert spill begynner på null 1. januar, og spill fra før er med uten timer til de spilles igjen. alt er timene i alle år.
`;
const has=Object.hasOwn;let R=1;const r=()=>(R=R*16807%2147483647)/2147483647;
const p2=n=>String(n).padStart(2,0),key=t=>{const d=new Date(t);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const env="const has=Object.hasOwn,mestret=n=>n.length%2,catOf=n=>{const c=has(store.apps,n)?store.apps[n].c:'Annet';return c},from=k=>new Date(+k.slice(0,4),k.slice(5,7)-1,+k.slice(8)),until=k=>Math.round((from(k)-from('2026-12-28'))/864e5);let bibBuf=null;const medB=f=>{bibBuf={};try{return f()}finally{bibBuf=null}};";
const hjelp=require('fs').readFileSync(__dirname+'/regning.js','utf8').split('// Et filter:')[0]+require('fs').readFileSync(__dirname+'/rette.js','utf8').match(/^const osmDeler=.*$|^const aktiv=.*$|^const delAv=.*$/gm).join('\n')+'\n'+'const add=L=>L.reduce((a,b)=>a+b,0);';
const mk=(c,store)=>new Function('store','key','Date',env+hjelp+c+';return{samling,samlingLag,medB}')(store,key,class extends Date{static now(){return +new Date('2026-12-28T12:00')}});
// En økt over midnatt skal telle, men ikke senere i dag eller i morgen etter at klokken ble stilt tilbake.
{
 const a=require('node:assert/strict'),t=+new Date('2026-12-28T12:00'),økt=(s,m)=>({s,e:s+m*60000,m,n:'Spill'});
 const d={apps:{Spill:{c:'Spill'}},days:{'2026-12-28':{a:{Spill:30}},'2026-12-29':{a:{Spill:120}}},sess:[økt(t-12*36e5-6e4,5),økt(t,26),økt(t+6e4,90),økt(t+864e5,120)]};
 const før=JSON.stringify(d),w=mk(B,d);
 for(const y of ['','2026','2026-12']){
   const x=w.medB(()=>w.samling(y)[0]);a.deepEqual([x.m,x.dg,x.ok,x.long],[30,1,2,26]);
 }
 a.equal(JSON.stringify(d),før);
}
let n=0,feil=0;for(let q=0;q<400;q++){const D=q<395?Math.floor(r()*900):1100,store={days:{},sess:[],apps:{},foer:{}},N=Array.from({length:12+q%30},(_,i)=>(i%5?'G':'')+i);N.forEach((x,i)=>{if(r()<.9)store.apps[x]={c:r()<.5?'Spill':'Nett'};if(r()<.2)store.foer[x]=r()*999});
 const t0=+new Date('2026-12-28T12:00');const K=[];for(let d=0;d<D;d++)if(r()<.9)K.push(key(t0-d*864e5));if(r()<.5)K.sort(()=>r()-.5);for(const k of K){const a={};for(const x of N)if(r()<.4)a[x]=r()<.1?0:r()<.1?.5:r()*200;store.days[k]={a}}
 for(let i=0;i<D*2;i++){let s=t0-r()*D*864e5;if(r()<.05)s=+new Date(2024+Math.floor(r()*3),0,1)-(r()<.3?0:r()*7e6);const m=r()<.05?0:r()*300;store.sess.push({n:N[Math.floor(r()*N.length)],s,e:s+m*6e4*(r()<.2?1.3:1),m})}
 const o=mk(A,store),w=mk(B,store);for(const y of['','2026','2025','2024','2023','2026-12','2026-01','2025-02','2099']){n++;const J=L=>JSON.stringify(L,(k,v)=>typeof v==='number'?+v.toPrecision(10):v),a=J(o.samling(y)),b=J(w.samling(y)),c=w.medB(()=>J(w.samling(y)));if(a!==b||a!==c){feil++;if(feil<4)console.log(q,y,a.slice(0,200),b.slice(0,200))}}
 if(process.argv[2]&&q===399)for(const[l,f]of[['gammel',o],['ny',w]])for(const y of['','2025','2026-12']){let t=performance.now();for(let i=0;i<200;i++)f.medB(()=>f.samling(y));console.log(l,y||'alt',((performance.now()-t)/200).toFixed(3),'ms')}}
console.log(n-feil,'ok',feil,'feil');process.exit(feil?1:0);
