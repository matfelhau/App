// Reelle logglinjer i egen mappe. Forventet tid er regnet fra intervallene i prøven.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),test=require('node:test');
const kode=fs.readFileSync(path.join(__dirname,'src/core.js'),'utf8'),del=(fra,til)=>kode.slice(kode.indexOf(fra),kode.indexOf(til));
const lag=Function('fs','path','HOME','DIR','process','require',"const spiller=false,lib=require('./src/lib');"+del('  const AIMAPPE=k','  // Loggene slettes etter')+del('  /* AI-siden:','  // En snarvei til ett spill')+'return{ailogg,aiDogn,aiNy,aiMerkT}');
const min=60000,serie=(s,n)=>Array.from({length:n+1},(_,i)=>Date.parse(s)+i*min);
const sek=P=>P.reduce((v,t,i)=>v+(i%2?t:-t),0);
async function mål(t,T,soner,fasit){
  const H=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'tid395-')),env={CLAUDE_CONFIG_DIR:path.join(H,'c'),CODEX_HOME:path.join(H,'x')};
  t.after(()=>fs.rmSync(H,{recursive:true,force:true}));
  const id='00000000-0000-4000-8000-000000000012';
  for(const [k,p] of [['c',path.join(H,'c','projects','test')],['x',path.join(H,'x','sessions','2027','01','01')]]){
    fs.mkdirSync(p,{recursive:true});
    const L=T.map((n,i)=>({timestamp:new Date(n).toISOString(),...k==='c'?{type:'assistant',cwd:'D:/Test',message:{id:String(i),usage:{output_tokens:1},content:[]}}:{type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{output_tokens:i+1}}}}}));
    if(k==='x')L.unshift({timestamp:L[0].timestamp,type:'session_meta',payload:{id,cwd:'D:/Test'}});
    fs.writeFileSync(path.join(p,(k==='x'?'rollout-2027-01-01T10-00-00-':'')+id+'.jsonl'),L.map(x=>JSON.stringify(x)).join('\n')+'\n')
  }
  const K=lag(fs,path,H,H,{env},require);
  for(let i=0;i<2;i++){
    const {L}=JSON.parse(await K.ailogg('|'+JSON.stringify(soner)));a.equal(L.length,2);
    for(const x of L)a.deepEqual(Object.fromEntries(Object.entries(x.D).map(([d,r])=>[d,sek(r[0])])),fasit,x.id)
  }
}
test('Åtte timer i dvale over nyttår',t=>mål(t,[...serie('2026-12-31T22:58Z',2),...serie('2027-01-01T07:00Z',3)],[],{'2026-12-31':120,'2027-01-01':180}));
test('Sommertid',t=>mål(t,serie('2027-03-28T00:30Z',120),[],{'2027-03-28':7200}));
test('Vintertid, begge forekomster av klokken to',t=>mål(t,serie('2027-10-31T00:00Z',120),[],{'2027-10-31':7200}));
test('Bytt tidssone mens økten er aktiv',t=>mål(t,serie('2027-06-02T20:00Z',90),[[0,'Europe/Oslo'],[Date.parse('2027-06-02T20:30Z'),'Asia/Tokyo']],{'2027-06-02':1800,'2027-06-03':3600}));
test('Klokken stilles tilbake over midnatt. Gjentatte minutter teller én gang',t=>mål(t,[...serie('2027-01-02T00:00Z',3),...serie('2027-01-01T22:55Z',10),...serie('2027-01-02T00:01Z',3)],[],{'2027-01-01':300,'2027-01-02':540}));
test('Rekkefølgen på tidsstemplene endrer ikke summen eller femminuttersgrensen',()=>{
  const K=lag(fs,path,'.','.',{env:{}},require);
  let frø=395;
  for(let i=0;i<100;i++){
    const S=K.aiNy(),T=Array.from({length:250},()=>{frø=(Math.imul(frø,1664525)+1013904223)>>>0;return min*(1+frø%720)});
    for(const t of T)K.aiMerkT(S,t);
    const P=[];for(const t of [...new Set(T)].sort((x,y)=>x-y)){
      if(!P.length||t-P.at(-1)>=5*min)P.push(t,t);else P[P.length-1]=t
    }
    a.deepEqual(S.P,P)
  }
});
