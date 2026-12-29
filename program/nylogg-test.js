// #310. Kun oppdiktede hendelser i minnet. Kjør node program/nylogg-test.js.
const a=require('node:assert/strict'),lag=require('./src/nylogg.js');
const id='00000000-0000-0000-0000-111111111111',tekst='MAYA new chat: #305 Kort tittel';
const rad=(type,payload)=>({type,payload}),ev=(type,x)=>rad('event_msg',{type,...x});
const meta=x=>rad('session_meta',{id,originator:'Codex Desktop',source:'vscode',thread_source:'user',...x});
const start=ev('task_started',{turn_id:'t'}),slutt=ev('task_complete',{turn_id:'t',last_agent_message:tekst});
const kontekst=x=>rad('turn_context',{turn_id:'t',cwd:'/App',approval_policy:'on-request',
  sandbox_policy:{type:'workspace-write',writable_roots:[],network_access:false},...x});
const svar=ev('agent_message',{message:'Ferdig\n'+tekst,phase:'final_answer'});
const melding=rolle=>rad('response_item',{type:'message',role:rolle,phase:'final_answer',content:[{type:'output_text',text:tekst}]});
{
  const sett=[],p=lag({svar:x=>sett.push(x)}),S={},tur=[start,kontekst(),svar,slutt];
  let pos=0;
  const les=(L,ino=1)=>{p.følg(S,'f',{ino,size:pos+L.length});for(const x of L)p.motta(S,x,pos++)};
  les([meta(),...tur]);a.equal(sett.length,0);
  p.dvale();les(tur);a.equal(sett.length,0);
  les(tur);a.equal(sett.length,1);
  p.dvale();a.equal(sett[0].gyldig(),false);
  les([meta(),...tur],2);a.equal(sett.length,1);
  const T={};p.motta(T,meta(),0);tur.forEach((o,i)=>p.motta(T,o,i+1));a.equal(sett.length,1);
  const F={};p.følg(F,'f',{ino:2,size:10});p.motta(F,meta(),0);
  p.følg(F,'f',{ino:2,size:20});tur.forEach((o,i)=>p.motta(F,o,i+9));a.equal(sett.length,1);
  p.følg(F,'flyttet',{ino:2,size:30});tur.forEach((o,i)=>p.motta(F,o,i+20));a.equal(sett.length,1)
}
let n=0;
function prøv(navn,L,ant=0){
  const K=[],p=lag({svar:x=>K.push(x)});let S={};
  for(const o of L){
    if(o==='dvale')p.nullstill(S);
    else if(o==='flyttet')S={};
    else if(o.gammel)p.linje(S,o.gammel,false);
    else p.linje(S,o,true)
  }
  a.equal(K.length,ant,navn);n++;return K[0]
}
const m={gammel:meta()},tur=[start,kontekst(),svar,slutt];
a.deepEqual(prøv('ny tur på fulgt logg',[m,...tur],1),{id:'x111111111111',turnId:'t',mappe:'/App',tekst,
  rett:{approvalPolicy:'on-request',sandbox:{type:'workspaceWrite',writableRoots:[],networkAccess:false}}});
prøv('avspilling ved oppstart',[m,...tur.map(gammel=>({gammel}))]);
prøv('tidligere svar, ny slutt',[m,...tur.slice(0,-1).map(gammel=>({gammel})),slutt]);
prøv('dvale',[m,start,kontekst(),svar,'dvale',slutt]);
prøv('flyttet fil',[m,start,kontekst(),svar,'flyttet',slutt]);
prøv('samme tur to ganger',[m,...tur,...tur],1);
prøv('ingen kilde',tur);
for(const x of [{originator:'maya'},{source:'cli'},{source:{subagent:{thread_spawn:{}}}},{thread_source:'automation'},{parent_thread_id:id},{agent_role:'worker'}])
  prøv('feil kilde '+JSON.stringify(x),[meta(x),...tur]);
for(const x of [{turn_id:'annen'},{approval_policy:null},{cwd:null},{sandbox_policy:null},{sandbox_policy:{type:'danger-full-access'}},{sandbox_policy:{type:'read-only',access:{type:'restricted'}}}])
  prøv('manglende eller uklar tilgang '+JSON.stringify(x),[m,start,kontekst(),kontekst(x),svar,slutt]);
for(const o of [melding('user'),ev('user_message',{message:tekst}),ev('agent_message',{message:tekst,phase:'commentary'}),
  rad('response_item',{type:'function_call_output',output:tekst}),ev('agent_message',{message:tekst+'\nMer',phase:'final_answer'})])
  prøv('ikke et sluttsvar',[m,start,kontekst(),o,slutt]);
prøv('nytt svar erstatter det gamle',[m,start,kontekst(),svar,ev('agent_message',{message:'Mer',phase:'final_answer'}),slutt]);
prøv('annen slutt',[m,start,kontekst(),svar,ev('task_complete',{turn_id:'annen'})]);
prøv('annen siste melding',[m,start,kontekst(),svar,ev('task_complete',{turn_id:'t',last_agent_message:'Nei'})]);
prøv('avbrutt',[m,start,kontekst(),svar,ev('turn_aborted'),slutt]);
prøv('feil ved fullføring',[m,start,kontekst(),svar,ev('task_complete',{turn_id:'t',error:{}})]);
prøv('mangler ny kontekst',[m,start,kontekst(),ev('turn_aborted'),start,svar,slutt]);
prøv('svar i response_item',[m,start,kontekst(),melding('assistant'),slutt],1);
prøv('turn_started og turn_complete',[m,ev('turn_started',{turn_id:'t'}),kontekst(),svar,ev('turn_complete',{turn_id:'t'})],1);
prøv('uverifisert ny melding',[m,start,kontekst(),svar,ev('user_message',{message:tekst}),slutt]);
prøv('uklare røtter',[m,start,kontekst({sandbox_policy:{type:'workspace-write',writable_roots:null}}),svar,slutt]);
prøv('uklar nettilgang',[m,start,kontekst({sandbox_policy:{type:'read-only',network_access:null}}),svar,slutt]);
prøv('ukjent godkjenner',[m,start,kontekst({approvals_reviewer:'ukjent'}),svar,slutt]);
prøv('ny tur etter dvale',[m,start,kontekst(),svar,'dvale',...tur],1);
const k=prøv('alle begrensninger med',[m,start,kontekst({cwd:'/App/b',sandbox_policy:{type:'workspace-write',
  writable_roots:['/App/b'],network_access:false,exclude_tmpdir_env_var:true,exclude_slash_tmp:true}}),svar,slutt],1);
a.equal(k.mappe,'/App/b');a.deepEqual(k.rett.sandbox,{type:'workspaceWrite',networkAccess:false,writableRoots:['/App/b'],excludeTmpdirEnvVar:true,excludeSlashTmp:true});


for(const [type,st] of [['danger-full-access','tilgang'],['ukjent','tilgang_ukjent']]){
  const K=[],p=lag({svar:()=>a.fail('ingen start'),avslag:x=>K.push(x)}),S={};
  p.linje(S,meta(),false);
  for(const o of [start,kontekst({sandbox_policy:{type}}),svar,slutt])p.linje(S,o,true);
  a.deepEqual(K,[{id:'x111111111111',turnId:'t',tekst,avslag:st}]);n++
}
console.log(n,'ok');
