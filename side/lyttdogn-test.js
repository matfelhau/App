// En sang over midnatt: Music skal telle den like langt som dagen den hører til (#114). Kjør: node side/lyttdogn-test.js
process.env.TZ='Europe/Oslo';
const fs=require('fs'),les=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),del=(f,a,b)=>{const t=les(f),i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error('fant ikke '+a);return t.slice(i,j)};
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
let nå=0;class D2 extends Date{constructor(...a){a.length?super(...a):super(nå)}static now(){return nå}}
const p2=x=>String(x).padStart(2,'0'),key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},from=k=>new Date(k+'T00:00:00'),store={days:{},lytt:[]};
const {lySett,msAlle}=new Function('store','key','from','day','catOf','HIDE','pauset','dirty','laHopp','laTilfeldig','sjNokkel','lyDag','Date',les('lagrelite.js')+del('lytt.js','const LYMAKS','function lyTom')+del('musikkside.js','let msHusk','// Første og siste dag')+';return{lySett,msAlle}')
  (store,key,from,t=>store.days[key(t)]||={},()=>'Music','x',false,false,()=>{},()=>{},s=>s.toLowerCase(),k=>{const L=store.days[k].ly||[],R=[];for(let i=0;i<L.length;i+=3)R.push({i:L[i],s:L[i+1],m:L[i+2]});return R},D2);
for(const dag of['2026-12-25','2026-12-31','2026-03-28','2026-10-24']){
  store.days={};store.lytt=[];const t0=+new Date(dag+'T23:59:30');lySett({},t0-36e5);const V=[];
  for(let p=0;p<=90;p+=15){nå=t0+p*1e3;lySett({t:'Northern Drive',a:'Velvet Harbour',p,l:120},nå);V.push([store.days[dag].ly[2],msAlle().reduce((s,x)=>s+x.m,0)])}
  ok(dag+': samme tall hele veien',V.every(([a,b])=>a===b)&&V.at(-1)[1]>=90,V);
  nå=t0+120e3;lySett({t:'Glass Orchard',a:'Velvet Harbour',p:0,l:200},nå);nå+=15e3;lySett({t:'Glass Orchard',a:'Velvet Harbour',p:15,l:200},nå);const P=msAlle();ok(dag+': neste sang hører til den nye dagen, og den første er hel',P.length===2&&P[0].k===dag&&P[0].m===120&&P[1].k!==dag&&P[1].m===15,P);
}
console.log(feil,'feil');process.exit(feil?1:0);
