// Et spill kommer foran mens en lang logg leses. Siden kan vente, men sjefen må få det siste svaret. Kjør: node program/sjefspill-test.js
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
(async()=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'maya-sjefspill-')),f=path.join(DIR,'rollout.jsonl'),id='x0123456789ab';
  const l=(type,message)=>JSON.stringify({timestamp:new Date().toISOString(),type:'event_msg',payload:{type,message}})+'\n';
  try{
    let s=l('user_message','Gammelt spørsmål')+l('agent_message','Gammelt svar');s+=l('agent_message','x'.repeat(2e6)).repeat(5);
    fs.writeFileSync(f,s+l('task_started')+l('user_message','Nytt oppdrag')+l('agent_message','Nytt svar')+l('task_complete'));
    const d={DIR,HOME:DIR,fs,path,crypto:require('node:crypto'),spiller:()=>true,erMappe:()=>true,finnProgram:()=>false,mappeTil:async()=>DIR,logg:async()=>({f,hale:id.slice(1),mappe:DIR,t:Date.now()}),spawn(){throw Error('ingenting startes')},si(){}};
    const A=require('./src/aichat.js')(d);
    const side=JSON.parse(await A.LES['aichat:'](id));a.ok(!JSON.stringify(side).includes('Nytt svar'),'siden venter til spillet er lukket');
    const r=await A.SJEF.siste(id);a.equal(r.sporsmal,'Nytt oppdrag');a.equal(r.svar,'Nytt svar');
    console.log('OK: sjefen får det siste svaret mens et spill er foran');
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
  process.exit()
})().catch(e=>{console.error(e);process.exit(1)});
