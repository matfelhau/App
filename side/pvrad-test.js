// Dagene på rad i Most used, sammenlignet med den gamle utregningen på samme klokke.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),s=les('start'),p=les('pcvalg');
let tid=+new Date('2026-12-31T23:59:59');
class Klokke extends Date{constructor(...p){super(...(p.length?p:[tid]))}static now(){return tid}}
const prøve=new Function('Date',`
let store;const p2=x=>String(x).padStart(2,'0');
${s.slice(s.indexOf('const dayAt='),s.indexOf('const PER='))}
function gammel(n){let k=(store.days[key(dayAt(0))]?.a?.[n]||0)>=1?0:1,r=0;while((store.days[key(dayAt(k))]?.a?.[n]||0)>=1){r++;k++}return r}
${p.slice(p.indexOf('function pvRad(n)'),p.indexOf(',pvRadMerke='))};
return {dag:k=>key(dayAt(k)),sjekk:(s,L)=>{store=s;return [L.map(pvRad),L.map(gammel),[...pvRader(L)]]}}`)(Klokke);
let ant=0;
function lik(s,L=['A','B','C','D','Ny']){
 const [ny,før,tre]=prøve.sjekk(s,L);a.deepEqual(ny,før);
 a.deepEqual(tre,L.map((n,i)=>[n,før[i]]).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).slice(0,3));ant++;return ny
}
const dag=prøve.dag;
for(const år of [1,3,5]){
 const s={days:{}};lik(s);
 for(let i=0;i<=år*365;i++)s.days[dag(i)]={a:{A:1,B:i===4?.5:2,C:i%13,D:i%5}};
 a.equal(lik(s)[0],år*365+1);
 const før=structuredClone(s);
 s.days[dag(0)].a.A=.25;lik(s);s.days[dag(0)].a.A=1;lik(s);
 s.days[dag(8)].a.A=0;lik(s,['A','C','D']);
 delete s.days[dag(12)];lik(s);
 for(const {a} of Object.values(s.days)){a.Ny=a.A+a.B;delete a.A;delete a.B}
 lik(s);lik(før);lik({days:{}});
 for(const t of ['2027-01-01T00:00:01','2026-03-29T01:59:59+01:00','2026-03-29T03:00:01+02:00','2026-10-25T02:59:59+02:00','2026-10-25T02:00:01+01:00','2026-12-31T23:59:59']){tid=+new Date(t);lik(før)}
}
console.log(ant,'like rekker og topp tre');
