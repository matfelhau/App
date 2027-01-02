// #395. Bare tidsregningen. Ingen opptak, programmer eller klokkeinnstillinger på PC-en.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{EventEmitter}=require('node:events');
const kilde=n=>fs.readFileSync(path.join(__dirname,'src',n+'.js'),'utf8'),kode=kilde('opptak'),leser=kilde('leser');
const BP=require('./src/battlepass'),O=require('./src/oppskrifter')(BP),SD=require('./src/sider')(),time=36e5;
let naa=0;const klokke={now:()=>naa};
const linje=n=>{const l=kode.split('\n').find(x=>x.startsWith('  const '+n+'='));a.ok(l,n);return l};
const opptak=S=>Function('Date','S','skrivOkt','stopp','status','d',linje('klokka')+'\n'+linje('sov')+'\n'+linje('okt')+'\nreturn {sov,okt}')(klokke,S,()=>{},()=>{S.stopper=true},()=>{},{pip(){}});
const ny=t=>({t0:t-120e3,okt:t-60e3,puls:t,sett:t,vent:[]});
function dager(dag,forrige){
  const t=Date.parse(dag+'T01:00Z'),skifte=Date.parse(dag+'T03:00Z'),s=ny(t-1e3),K=opptak(s);
  naa=t+1e3;a.equal(K.sov(s),false);a.equal(s.puls,naa);naa+=8*time;
  a.equal(K.sov(s),true);a.deepEqual(s.vent,[[t-61e3,t+1e3,1]]);a.equal(s.okt,0);
  const pass=BP.vurder({nivaa:5,igjenMin:480},null,t);
  a.equal(pass.slutt,t+8*time);a.equal(BP.vurder({nivaa:1,igjenMin:null},pass,pass.slutt).hva,'nytt');
  const L=[skifte-1,skifte,skifte+1].map(kl0=>({kl0,kl:kl0+1000,hentet:true,v:4}));
  a.deepEqual(O.hendelser({felt:'daglig'},L).map(e=>[e.fast,e.kl]),[[forrige,skifte-1],[dag,skifte+1000]]);
  const x={id:'test395',n:'Genshin Impact',s:t-3e3,l:60,type:'okt'},opptaksliste={liste:()=>[x]};
  const e={type:'dag',k:'Commissions',d:{v:4,tak:4},t:2,til:4,sikker:true};
  const J=require('./src/sidejobb')({SD,path,ROT:'test',opptak:opptaksliste,iro:f=>f(),les:()=>null,logg:t=>{throw Error(t)},
    fs:{readdirSync:()=>['test395.json'],readFileSync:()=>JSON.stringify({...x,v:1,e:[e]})}});
  a.deepEqual(J.funn().map(y=>y.kl),[t+1e3]);a.deepEqual(J.daglig(x.id).map(y=>y.t),[2]);
  const C=require('./src/kontroll')({fs:{promises:{}},path,ROT:'test',O,SD,opptak:opptaksliste,funn:()=>[],sider:J.ett,kamper:()=>[],feilet:()=>false,ugjort:()=>false});
  a.deepEqual(C.liste().map(y=>[y.s,y.K[0].til]),[[t-3e3,4]]);
}
async function bilder(){
  // To falske bilder. Bildetiden kommer fra videoen selv om veggklokken hopper.
  const ut=[],c=new EventEmitter;c.stderr=new EventEmitter;
  c.stdout=(async function*(){for(const t of [2,4]){naa+=t===2?8*time:-time;c.stderr.emit('data','pts_time: '+t+'\n');yield Buffer.alloc(16)}c.emit('close',0)})();
  const fra=leser.indexOf('async function opptak('),til=leser.indexOf('si({til:t,R,ferdig:true})}',fra);a.ok(fra>=0&&til>fra);
  const les=Function('Date','spawn','require','si','O','maal','ruter','ulike','lesFelt','return '+leser.slice(fra,til+'si({til:t,R,ferdig:true})}'.length))
    (klokke,()=>c,()=>({setPriority(){}}),x=>ut.push(x),{finnSpill:()=>({les:[{utsnitt:[0,0,1920,1080]}]}),plass:()=>[]},async()=>[2,2],()=>[],()=>1,async()=>({v:1}));
  await les({});a.deepEqual(ut.flatMap(x=>x.R).map(r=>r.t),[2,4]);a.equal(ut.at(-1).ferdig,true)
}
(async()=>{
  const tz=process.env.TZ;
  try{for(const sone of ['Europe/Oslo','America/New_York','Asia/Tokyo']){
    process.env.TZ=sone;dager('2027-03-28','2027-03-27');dager('2027-10-31','2027-10-30')
  }}finally{if(tz===undefined)delete process.env.TZ;else process.env.TZ=tz}
  await bilder();
  console.log('OK dvale, sommer- og vintertid, tidssoner og bildetid ved klokkehopp')
})().catch(e=>{console.error(e);process.exitCode=1});
