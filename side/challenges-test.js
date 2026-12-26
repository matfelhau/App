// Prøver reglene for Across Norway, Game Market og League mot fasiten i skisser/challenges/regler.md, og mot regler som alltid skal gjelde.
// Kjør: node side/challenges-test.js <fil med reglene>. Filen gir ut STOPP, meter, reise, dagsslutt, pris, kurs, holde og tabell, som regler.js.
const path=require('path'),R=require(path.resolve(process.argv[2]||path.join(__dirname,'regler.js')));let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x))},r=x=>Math.round(x*10)/10;
let f=7;const slump=()=>(f=f*16807%2147483647)/2147483647,mange=(n,g)=>{for(let i=0;i<n;i++){const x=g(i);if(x!==undefined&&x!==null)return x}return null};
// Across Norway
ok('piksler til meter',R.meter(3780)===1&&R.meter(5670,1.5)===1);
for(const[m,km,neste,igjen,tur,nord]of[[0,0,'Kristiansand',59,0,true],[210,21,'Kristiansand',38,0,true],[6120,612,'Oppdal',41,0,true],[19009,1900.9,'North Cape',.1,0,true],[19010,0,'Alta',163,1,false],[38020,0,'Kristiansand',59,2,true]]){const x=R.reise(m);ok(`${m} m`,r(x.km)===km&&x.neste===neste&&r(x.igjen)===igjen&&x.ferdig===tur&&x.nord===nord,x)}
ok('snuplassen er riktig ved hver tur',!mange(200,i=>{const x=R.reise(19010*i);return x.ferdig!==i||x.km>1e-6||x.nord!==(i%2===0)?[i,x]:null}),mange(200,i=>{const x=R.reise(19010*i);return x.ferdig!==i||x.km>1e-6?[i,x]:null}));
ok('reisen går aldri bakover, og neste stopp ligger alltid foran',!mange(20000,()=>{const m=slump()*1e5,a=R.reise(m),b=R.reise(m+.5),t=x=>x.ferdig*1901+x.km;return t(b)<t(a)||!(a.igjen>0)||!a.neste?[m,a]:null}));
// Game Market
ok('nytt spill og to dager uten',R.kurs([90,0,0]).map(r).join()==='19,18.4,17.8',R.kurs([90,0,0]));ok('pris 110 med 90, 70 og 0 min',[90,70,0].map(m=>r(R.pris(R.dagsslutt(100,m)))).join()==='112,110,103');
ok('60 og 180 min hver dag',r(R.kurs(Array(100).fill(60)).at(-1))===95.7&&Math.round(R.kurs(Array(400).fill(180)).at(-1))===267);ok('prisen er aldri under 10',!mange(2000,()=>{const k=R.kurs(Array.from({length:60},()=>slump()<.5?0:slump()*600));return k.some(p=>!(p>=10))?k:null}));
ok('«keeps the price» holder prisen',!mange(2000,()=>{const p=10+slump()*300,m=Math.ceil(R.holde(p)-1e-9);const n=R.pris(R.dagsslutt(p-10,m));return n<p-1e-9||n>p+.1+1e-9?[p,m,n]:null}));
// League
const L=(M,F)=>M.map((min,i)=>({n:'ABCDEFGH'[i],min,forrige:F?F[i]:i+1})),T=R.tabell(L([336,283,157,150,45,0]));ok('eksempelet i reglene',T.map(x=>x.p).join()==='15,12,7,7,3,0'&&T.map(x=>x.n).join('')==='ABCDEF',T);
for(const[d,p]of[[9.9,'1,1'],[10,'3,0'],[0,'1,1']]){const t=R.tabell(L([100+d,100]));ok(`${d} min forskjell`,t.map(x=>x.p).join()===p,t)}
ok('lik tid: plassen forrige uke avgjør',R.tabell(L([50,50,50],[3,1,2])).map(x=>x.n).join('')==='BCA');
ok('rekkefølgen er den samme uansett hvordan spillene kommer inn',!mange(2000,()=>{const l=L(Array.from({length:6},()=>Math.floor(slump()*60))),a=R.tabell(l).map(x=>x.n).join(''),b=R.tabell([...l].reverse()).map(x=>x.n).join('');return a!==b?[l,a,b]:null}));
{const l=L([30,30,30]).map((x,i)=>i?{n:x.n,min:x.min}:x),a=R.tabell(l).map(x=>x.n).join(''),b=R.tabell([...l].reverse()).map(x=>x.n).join('');ok('to nye spill med lik tid gir en fast rekkefølge',a===b,[a,b])}
ok('ulike poeng stemmer med kampene',!mange(2000,()=>{const t=R.tabell(L(Array.from({length:6},()=>slump()*300)));return t.some(x=>x.v+x.u+x.t!==5||x.p!==3*x.v+x.u)||t.some((x,i)=>i&&x.p>t[i-1].p)?t:null}));
console.log(feil,'feil');process.exit(feil?1:0);
