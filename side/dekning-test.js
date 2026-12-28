// node side/dekning-test.js. Bare oppdiktede tidsstempler. Bruk de virkelige datohjelperne.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
const bit=(f,x,y)=>{const s=les(f),i=s.indexOf(x),j=s.indexOf(y,i+1);a.ok(i>=0&&j>i);return s.slice(i,j)};
const kl=t=>+new Date(t),ny=()=>new Function(`
const p2=x=>String(x).padStart(2,'0'),erObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
${bit('start','const dayAt=','// Datoene')}
${bit('logg','function loggSlaaI','// Øktene')}
let store={},loaded=true,demo=false,own=true,pauset=false,dirty=false,spiller=false;
const playing=()=>spiller;
${les('dekning')}
return {store,m:dekMaal,v:dekValg,les:dekLes,hel:helDekning,redd:reddDekning,p:x=>pauset=x,spill:x=>spiller=x,bytt:s=>store=s,skrevet:()=>dirty}
`)();
const d='2027-01-01',t=kl(d+'T00:00:00'),dag=x=>x.store.dekning[d];
{
 const x=ny();x.m('t',t-3000);x.m('t',t+2000);
 a.deepEqual(x.store.dekning['2026-12-31'].t,[86397,86400]);a.deepEqual(dag(x).t,[0,2]);
 for(const n of [7,7200,7205,7300,7305,500,505,6])x.m('t',t+n*1000);
 a.deepEqual(dag(x).t,[0,7,500,505,7200,7205,7300,7305]);
 x.m('e',t+7310000);x.m('t',t+7312000);a.equal(dag(x).e,7310);a.equal(dag(x).t.at(-2),7312);
 x.m('t',t+3*86400000);a.equal(Object.keys(x.store.dekning).length,3);
 const s={};x.bytt(s);x.m('t',t+3*86400000+5000);a.deepEqual(s.dekning['2027-01-04'].t,[5,5]);
 x.les(x.store,'s',true,t);a.ok(!s.dekning[d]);
}
for(const [dato,n]of [['2027-03-28',23],['2027-10-31',25]]){
 const x=ny(),z=kl(dato+'T00:00:00');
 for(const h of [2,3,n]){const b=z+h*36e5;x.m('f',b-5000);x.m('f',b+10000)}
 const L=x.store.dekning[dato].f;a.deepEqual(L,[7195,7210,10795,10810,n*3600-5,n*3600]);a.ok(x.hel(x.store))
}
{
 const x=ny(),s=x.store;x.m('mt',t);x.m('mu',t+15000);x.spill(true);x.m('mt',t+45000);
 s.lyttav=true;x.v(t+46000);x.m('mu',t+50000);s.lyttav=false;x.v(t+52000);x.m('mt',t+55000);
 a.deepEqual(dag(x).l,[46,52]);a.deepEqual(dag(x).m,[0,45,55,55]);
 x.p(true);x.m('t',t+60000);x.p(false);x.v(t+65000);s.off=true;x.v(t+70000);s.off=false;x.v(t+75000);
 a.deepEqual(dag(x).p,[60,65]);a.deepEqual(dag(x).v,[70,75]);a.equal(dag(x).t,undefined);
 for(const f of ['a','s']){x.les(s,f,true,t);x.les(s,f,false,t+1000);x.les(s,f,true,t+2000);a.deepEqual(dag(x)[f],[2,1])}
 const B=structuredClone(s);dag(x).m=[-1];dag(x).a='feil';dag(x).s=[9,8];dag(x).navn='hemmelig';s.dekning['2027-02-30']={};
 a.ok(!x.hel(s));x.redd(s,B);a.deepEqual(dag(x),{...B.dekning[d],s:[9,8]});a.ok(x.hel(s));
 s.dekning=null;x.redd(s,B);a.deepEqual(s,B);x.redd({},B);a.equal(x.skrevet(),false)
}
// Treg PC: svar som kommer med inntil ett minutts mellomrom, hører sammen.
for(const n of [5,9,12,30]){
 const x=ny(),s=x.store;
 for(let i=0;i<3600;i+=n){
   x.m('t',t+i*1000);
   if(i%(n*3)===0)x.m('f',t+i*1000);
   x.m('mt',t+i*1000);
 }
 const D=dag(x);a.deepEqual(D.t,[0,3600-n]);a.deepEqual(D.m,D.t);
 if(3*n<=60)a.deepEqual(D.f,[0,Math.floor(3599/(3*n))*3*n]);
 else a.equal(D.f.length,80); // nitti sekunder er mer enn grensen
 const y=ny();y.store.lyttav=true;
 for(let i=0;i<=3600;i+=n)y.m('f',t+i*1000);
 for(const f of ['f','l'])a.deepEqual(dag(y)[f],[0,3600]);
 y.m('f',t+3660000);y.m('f',t+3780000);
 for(const f of ['f','l'])a.deepEqual(dag(y)[f],[0,3660,3780,3780]);
 console.log(n,'sekunder OK, også med to minutters hull')
}
for(const stopp of [false,true]){
 const x=ny(),s=x.store;
 for(let i=0;i<12*3600;i+=5){
   if(stopp&&i%120<60)continue;
   const z=t+1000*(i+28800);x.m('t',z);if(!(i%15)){x.m('f',z);x.m('mt',z)}if(!(i%600))x.les(s,'a',true,z)
 }
 x.les(s,'s',true,t+30000000);a.ok(x.hel(s));a.equal(dag(x).t.length,stopp?192:2);
 if(stopp)for(const f of ['t','f','m']){
   const sum=L=>L.reduce((s,v,i)=>s+(i%2?v:-v),0);
   a.equal(sum(dag(x)[f])+dag(x)[f.toUpperCase()].reduce((a,b)=>a+b),360*(f==='t'?55:45))
 }
 const n=Buffer.byteLength(JSON.stringify(s));console.log(stopp?'360 opphold':'Vanlig dag',n,'byte');a.ok(n<(stopp?4000:200));a.equal(x.skrevet(),false)
}
console.log('OK: nyttår, sommertid, vintertid, klokkehopp, omstart, av, pause, feil og kopi')
