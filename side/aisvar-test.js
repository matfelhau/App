// Et synlig oppslag kan gå forbi et stille oppslag. Bare det nyeste får tegne siden.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/aisiden.js','utf8');
const lag=new Function('desk','setTimeout','her',`
  let aiHenter=false,aiSlaatt='',aiFeil=false,AINAA=null,aiSpurt=0;
  const demo=false,own=true,page='ai',aiFane='ainaa',playing=()=>false,document={},aiHer=()=>her.id,soft=()=>{};
  ${s.slice(s.indexOf('const AIVENT='),s.indexOf('setInterval(aiHent'))}
  return {aiHent,les:()=>[AINAA?.L[0]?.status,aiFeil,!!aiHenter],slaatt:()=>aiSlaatt}
`);
(async()=>{
  for(const feil of [true,false]){
    const kø=[],etter=[],x=lag({fs:{readFile:()=>new Promise((ja,nei)=>kø.push({ja,nei}))}},(f,t)=>etter.push(t),{id:''});
    const svar=status=>JSON.stringify({st:'ok',L:[{id:'c123456789abc',status,e:300}]});
    const gammel=x.aiHent('stille'),ny=x.aiHent();
    if(feil)kø[1].nei(Error('EBUSY'));else kø[1].ja(svar('waiting'));
    await ny;
    const stille=x.aiHent('stille');
    kø[0].ja(svar('busy'));await gammel;
    a.deepEqual(x.les(),[feil?undefined:'waiting',feil,true]);
    const siste=x.aiHent();kø[2].nei(Error('EBUSY'));await stille;
    kø[3].ja(svar('waiting'));await siste;
    a.deepEqual(x.les(),['waiting',false,false]);a.deepEqual(etter,[30000,30000,30000,30000])
  }
  // En gammel økt åpnet, tilbake til oversikten, og åpnet igjen: den er ikke borte før et nytt oppslag på den har svart (#287).
  {const her={id:'c999999999999'},x=lag({fs:{readFile:async()=>JSON.stringify({st:'ok',L:[]})}},()=>0,her);await x.aiHent();a.equal(x.slaatt(),her.id);her.id='';await x.aiHent();a.equal(x.slaatt(),'')}
  console.log('OK: sene svar, feil og nye oppslag')
})()
