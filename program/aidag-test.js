// «What did Claude do today?»: den første setningen i det siste svaret hver dag, lest fra loggene (aidag: i core.js). Alt er laget her, ingen ekte samtaler. Kjør: node program/aidag-test.js
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');let feil=0,ant=0;const ok=(t,c,x='')=>{ant++;if(!c)feil++;console.log((c?'ok   ':'FEIL ')+t,c?'':JSON.stringify(x)?.slice(0,700))};
const k=fs.readFileSync(__dirname+'/src/core.js','utf8'),mel=(a,b)=>k.slice(k.indexOf(a),k.indexOf(b)),rot=fs.mkdtempSync(path.join(os.tmpdir(),'aidag-')),win32=process.platform==='win32';
process.env.CLAUDE_CONFIG_DIR=path.join(rot,'c');process.env.CODEX_HOME=path.join(rot,'x');process.env.PATH=win32?path.join(process.env.SystemRoot,'System32'):'/usr/bin:/bin';
const lag=()=>new Function('fs','path','spawn','win32','HOME','DIR','process','Buffer','require',`const lib=require('./src/lib.js');let spiller=false;${mel('  const AIMAPPE=k','  // Loggene slettes etter')}${mel('  const programSteder=','  const aiokt=')}${mel('  /* AI-siden:','  // En snarvei til ett spill')}return{ainaa,ailogg,aidag,sp:v=>spiller=v}`)(fs,path,spawn,win32,rot,rot,process,Buffer,require);
const PR=path.join(rot,'c','projects'),uid=i=>'0b7e6f1a-1111-4222-8333-'+i.toString(16).padStart(12,'0'),D0=new Date();D0.setHours(12,0,0,0);const T0=+D0-864e5,ts=m=>new Date(T0+m*6e4).toISOString();
const skriv=(m,i,L,alder=5)=>{const f=path.join(PR,m,uid(i)+'.jsonl');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,L.map(x=>JSON.stringify(x)).join('\n')+'\n');const t=Date.now()/1e3-alder*60;fs.utimesSync(f,t,t);return f};
const U=(m,t,o={})=>({type:'user',uuid:'u'+m,cwd:'/x/Kari',timestamp:ts(m),message:{role:'user',content:t},...o}),A=(m,id,ut,C=[{type:'text',text:'x'}],o={})=>({type:'assistant',uuid:'a'+m,cwd:'/x/Kari',timestamp:ts(m),message:{id,role:'assistant',model:'claude-opus-5-6',usage:{output_tokens:ut,input_tokens:10},content:C,stop_reason:'end_turn'},...o});
const S=(m,id,t,slutt='end_turn')=>({...A(m,id,5,[{type:'text',text:t}]),message:{...A(m,id,5,[{type:'text',text:t}]).message,stop_reason:slutt}}),d=new Date(T0),n=x=>String(x).padStart(2,'0'),dag=k=>{const x=new Date(T0+k*864e5);return`${x.getFullYear()}-${n(x.getMonth()+1)}-${n(x.getDate())}`};
(async()=>{
  skriv('p',1,[{type:'ai-title',aiTitle:'Rain in the river'},U(0,'Lag regn'),S(1,'a1','Done.\n\nThe river rises while it rains. Tests are green.'),U(5,'Og broen?'),S(6,'a2','## Summary\nThe bridge stays above the water. Should I add boats?'),U(1441,'Båter'),S(1442,'a3','The boats now follow the river.')]);
  skriv('p',2,[U(3,'Rydd i butikkene'),S(4,'b1','The shops are sorted by name.')],1500);
  skriv('p',3,[U(3,'Holder på'),S(4,'c1','Jeg skal se på det nå, vent litt.','tool_use')]);
  skriv('p',4,[U(3,'Bare et spørsmål'),S(4,'d1','Which one do you want?')]);
  const X=lag(),alle=async v=>{for(let i=0;i<40;i++){const o=JSON.parse(await X.aidag(v));if(!o.mer)return o}},o=await alle(dag(0)+'|'+dag(1)),F=(o,i)=>o.L.find(x=>x.id==='c'+uid(i).slice(-12));
  ok('bare samtaler som ble ferdige med noe',o.st==='ok'&&o.L.length===2&&!F(o,3)&&!F(o,4),o);
  ok('den siste setningen hver dag',F(o,1).D[dag(0)][1]==='The bridge stays above the water.'&&F(o,1).D[dag(1)][1]==='The boats now follow the river.'&&F(o,1).D[dag(0)][0]===T0+6*6e4,F(o,1));
  ok('tittelen, og bare navnet på mappen',F(o,1).tit==='Rain in the river'&&F(o,1).w==='Kari'&&!/\/x\/|Lag regn/.test(JSON.stringify(F(o,1))),F(o,1));
  const i=await alle(dag(1)+'|'+dag(1));ok('bare dagene det spørres om',i.L.length===1&&Object.keys(i.L[0].D).join()===dag(1),i);
  const l=await alle(dag(2)+'|'+dag(3));ok('ingen dager etter det siste svaret',!l.L.length,l);
  X.sp(true);ok('leser ikke mens et spill er åpent',JSON.parse(await X.aidag(dag(0)+'|'+dag(1))).st==='spill');X.sp(false);
  for(const v of['','2026-01-01','x|y','2026-01-01|2026-01-02|3'])ok('avviser «'+v+'»',await X.aidag(v).then(()=>false,e=>/EINVAL/.test(e.message)));
  fs.rmSync(rot,{recursive:true,force:true});console.log(`${ant-feil} ok, ${feil} feil`);process.exit(feil?1:0)})();
