// Hele resultatet mot de tre tidligere gjennomgangene av dagene.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),rad=(n,t)=>require('./testhjelp.js').setning(les(n),t);
const s=les('overtall'),start=les('start');
let tid=+new Date('2026-12-31T23:59:59');
class Klokke extends Date{constructor(...p){super(...(p.length?p:[tid]))}static now(){return tid}}
const prøve=new Function('Date',`
let store,bibBuf=null,pcPaa=false;const p2=x=>String(x).padStart(2,'0'),HIDE='Skjult',pcMed=()=>true,catOf=n=>store.apps[n]?.c||'Annet';
${start.slice(start.indexOf('const dayAt='),start.indexOf('const PER='))}
${rad('regning','const med=')}
${rad('regning','const mins=')}
${rad('regning','const age=')}
function rekordDag(f){let b=0,m=0,n=0;for(let k=age();k>=1;k--){const x=mins(k,f);if(x<1)continue;n++;if(x>=m){m=x;b=k}}return n>=6?{k:b,m}:null}
${s.slice(s.indexOf('function rekordDager()'),s.indexOf('function rekordLinje('))}
return {dag:k=>key(dayAt(k)),sjekk:s=>{store=s;return [rekordDager(),['','c:Spill','c:AI'].map(rekordDag)]}}`)(Klokke);
let ant=0;
function lik(s){const [ny,gammel]=prøve.sjekk(s);a.deepEqual(ny,gammel);ant++;return ny}
const tom=()=>({apps:{A:{c:'Spill'},B:{c:'AI'},C:{c:'Skjult'},D:{c:'Spill'}},days:{}});
for(const år of [1,3,5]){
 const s=tom(),dag=prøve.dag;lik(s);
 for(let k=0;k<=år*365;k++){
   s.days[dag(k)]={a:{A:k%17,B:k%13+.25,C:900,D:k%2+.1}};
   if(k<=8)lik(s)
 }
 const før=structuredClone(s);lik(s);
 s.days[dag(0)].a.A=700;lik(s);
 s.days[dag(40)].a.A=500;s.days[dag(39)].a.A=500;s.days[dag(39)].a.D=.1;
 a.equal(lik(s)[1].k,39);
 delete s.days[dag(39)];lik(s);
 s.apps.A.c='Skjult';lik(s);s.apps.A.c='Spill';
 for(const {a} of Object.values(s.days)){a.Ny=a.A+a.D;delete a.A;delete a.D}
 s.apps.Ny={c:'Spill'};lik(s);lik(før);lik(tom());
 for(const t of ['2027-01-01T00:00:01','2026-03-29T01:59:59+01:00','2026-03-29T03:00:01+02:00','2026-10-25T02:59:59+02:00','2026-10-25T02:00:01+01:00','2026-12-31T23:59:59']){tid=+new Date(t);lik(før)}
}
console.log(ant,'like resultater for alle tre rekorder');
