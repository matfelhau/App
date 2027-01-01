// #377. Bare oppdiktede mapper, sangnavn og hendelser i minnet.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
async function spill(path){
 const spill=require('./src/spillfiler')({path,likn:s=>s.toLowerCase(),fs:{promises:{readdir:async()=>filer}}});
 const filer=['MyGame.exe'].map(name=>({name,isDirectory:()=>false}));
 for(const del of 'unins crash setup install redist report updat dump cheat battleye beservice helper prereq dotnet dxweb webview cefprocess subprocess benchmark server'.split(' ')){
  filer[1]={name:'MyGame-'+del+'.exe',isDirectory:()=>false};
  a.deepEqual(await spill.beste('MyGame','D:\\Test'),['D:\\Test\\MyGame.exe'],del);
 }
}
function sang(){
 const s=fs.readFileSync(__dirname+'/src/sangko.js','utf8'),lik=new Function(s.slice(s.indexOf('const vask='),s.indexOf('const sammeNavn=')).concat(s.match(/const sammeNavn=.*$/m)[0],'\nreturn sammeNavn'))();
 a.ok(lik('Et spor','Et spor (2024 Remaster)'));a.ok(lik('Et spor','Et spor (Single Version)'));
 for(const utgave of 'version edit instrumental slowed demo extended cover reprise sessions vip dub unplugged orchestral piano stripped interlude'.split(' ')){
  a.equal(lik('Et spor','Et spor ('+utgave+')'),false,utgave);
 }
}
function logg(){
 const lag=require('./src/nylogg'),id='00000000-0000-0000-0000-111111111111';
 function les(stopp,status='completed',lengde=128,tegn=160){
  const L=[],p=lag({svar:x=>L.push(x)}),S={},turn_id='a'.repeat(lengde),tekst='MAYA new chat: '.padEnd(tegn,'x');
  const rad=(type,payload)=>p.linje(S,{type,payload},true),hend=(type,x)=>rad('event_msg',{type,turn_id,...x});
  rad('session_meta',{id,originator:'Codex Desktop',source:'vscode',thread_source:'user'});
  hend('task_started');rad('turn_context',{turn_id,cwd:'/Test',approval_policy:'on-request',sandbox_policy:{type:'read-only'}});
  hend('agent_message',{message:tekst,phase:'final_answer'});if(stopp)hend(stopp);
  hend('task_complete',{status,last_agent_message:tekst});return L.map(x=>x.tekst);
 }
 a.deepEqual(les(null),['MAYA new chat: '.padEnd(160,'x')]);
 for(const feil of ['task_aborted','error','turn_failed'])a.deepEqual(les(feil),[],feil);
 a.deepEqual(les(null,'completed',129),[]);a.deepEqual(les(null,'completed',128,161),[]);
}
(async()=>{await spill(path.win32);await spill(path.posix);sang();logg();console.log('OK: spillfiler, sangutgaver og loggavbrudd')})().catch(e=>{console.error(e);process.exitCode=1});
