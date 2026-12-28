// Loggene til Claude Code og Codex når PC-en har byttet tidssone. Dette programmet blir stående i den gamle, så dagene må deles etter listen fra siden. Alt er laget her. Kjør: node program/aisoner-test.js
process.env.TZ='Europe/Oslo';
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');let feil=0,n=0;const ok=(t,c,x='')=>{n++;if(!c)feil++;console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x)?.slice(0,900))};
const k=fs.readFileSync(__dirname+'/src/core.js','utf8'),mel=(a,b)=>k.slice(k.indexOf(a),k.indexOf(b)),rot=fs.mkdtempSync(path.join(os.tmpdir(),'aisoner-'));process.env.CLAUDE_CONFIG_DIR=path.join(rot,'c');process.env.CODEX_HOME=path.join(rot,'x');
const lag=()=>new Function('fs','path','spawn','win32','HOME','DIR','process','Buffer','require',`const lib=require('./src/lib.js');let spiller=false;${mel('  const AIMAPPE=k','  // Loggene slettes etter')}${mel('  const programSteder=','  const aiokt=')}${mel('  /* AI-siden:','  // En snarvei til ett spill')}return{ainaa,ailogg,AIS,aiDogn}`)(fs,path,spawn,false,rot,rot,process,Buffer,require);
const uid=i=>'0b7e6f1a-1111-4222-8333-'+i.toString(16).padStart(12,'0'),skriv=(f,L)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,L.map(x=>JSON.stringify(x)).join('\n')+'\n')};
const claude=(i,T)=>skriv(path.join(rot,'c','projects','p',uid(i)+'.jsonl'),T.map((t,j)=>({type:'assistant',cwd:'/x/Prosjekt',timestamp:new Date(t).toISOString(),message:{id:i+'m'+j,model:'claude-opus-5-6',usage:{output_tokens:10},content:[{type:'tool_use',id:'e'+j,name:'Edit',input:{file_path:'/x/a.js'}}]}})));
const codex=(i,T)=>skriv(path.join(rot,'x','sessions','2027','05','12',`rollout-2027-05-12T10-00-00-${uid(i)}.jsonl`),[{timestamp:new Date(T[0]).toISOString(),type:'session_meta',payload:{id:uid(i),cwd:'/x/Prosjekt'}},...T.map((t,j)=>({timestamp:new Date(t).toISOString(),type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{input_tokens:30*(j+1),cached_input_tokens:20*(j+1),output_tokens:10*(j+1)}}}}))]);
const les=async(K,L)=>Object.fromEntries(JSON.parse(await K.ailogg(L?'|'+(typeof L==='string'?L:JSON.stringify(L)):'')).L.map(x=>[x.id,x.D])),MIN=6e4,rekke=(a,m)=>Array.from({length:m+1},(_,i)=>a+i*MIN),lengde=L=>L.reduce((s,v,i)=>s+(i%2?v:-v),0),C=i=>'c'+i.toString(16).padStart(12,'0'),X=i=>'x'+i.toString(16).padStart(12,'0');
(async()=>{try{
 const T0=+new Date('2027-05-12T20:00:00+02:00'),NY=T0+60*MIN,TK=T0+120*MIN,S=[[0,'Europe/Oslo'],[NY,'America/New_York'],[TK,'Asia/Tokyo']];
 claude(1,rekke(T0,180));codex(2,rekke(T0,180));claude(3,rekke(+new Date('2027-05-11T23:30:00+02:00'),60));claude(4,rekke(+new Date('2027-10-31T00:30:00+02:00'),300));claude(5,rekke(+new Date('2027-03-27T23:30:00+01:00'),300));
 const K=lag(),uten=await les(K),en=await les(K,[[0,'Europe/Oslo']]);ok('én sone er som ingen liste',JSON.stringify(uten)===JSON.stringify(en));
 const D=await les(K,S);for(const[i,navn]of[[C(1),'Claude'],[X(2),'Codex']]){const d=D[i];
  ok(`${navn}: hver time i sonen som gjaldt da`,JSON.stringify(d['2027-05-12']?.[0])==='[54000,57600,72000,75600]'&&JSON.stringify(d['2027-05-13']?.[0])==='[18000,21600]',[d['2027-05-12']?.[0],d['2027-05-13']?.[0]]);
  ok(`${navn}: tiden og tokens én gang`,Object.values(d).reduce((s,x)=>s+lengde(x[0]),0)===10800&&Object.values(d).reduce((s,x)=>s+x[1][0],0)===1810&&d['2027-05-13'][1][0]===610,Object.values(d).map(x=>[x[0],x[1]]))}
 ok('dagene før reisen er som før',[3,4,5].every(i=>i!==3||JSON.stringify(D[C(3)])===JSON.stringify(uten[C(3)])),[D[C(3)],uten[C(3)]]);
 // Den samme sonen regnet på de to måtene, for hvert kvarter i et år.
 const slutt=+new Date(2028,0,2),F=await les(K,[[0,'Europe/Oslo'],[slutt,'Asia/Tokyo']]);ok('nettene klokka stilles er like',JSON.stringify(F)===JSON.stringify(uten),[F[C(4)],uten[C(4)]]);const U=lag();let ulik=0;for(let t=+new Date(2027,0,1);t<slutt-2*864e5;t+=9e5)if(JSON.stringify(K.aiDogn(t))!==JSON.stringify(U.aiDogn(t)))ulik++;ok('datoen, midnatt og slutten på døgnet i et helt år',!ulik,ulik);
 ok('ødelagte lister gir det samme som ingen',JSON.stringify(await les(K,'{tull'))===JSON.stringify(uten)&&JSON.stringify(await les(K,[[0,'Europe/Oslo'],[5,'Tull/Finnes ikke']]))===JSON.stringify(uten)&&JSON.stringify(await les(K,[null,[1],['a','Asia/Tokyo']]))===JSON.stringify(uten));
 let kast='';try{await K.ailogg('12a')}catch(e){kast=e.message}ok('andre svar enn en tid avvises',/EINVAL/.test(kast));
 // Listen endres mens AI-siden leser de samme loggene.
 const Q=lag(),[,G]=await Promise.all([Q.ainaa(''),les(Q,S)]);ok('listen kan endres mens loggene leses',JSON.stringify(G)===JSON.stringify(D),[G[C(1)],D[C(1)]]);
 // Rett PC-klokken etter at første fil ble lest. Bare den andre er ny.
 const naa=Date.now(),fram=naa+864e5,skrivTid=(i,tid,m=1)=>{
   claude(i,rekke(naa-600000,m));const f=path.join(rot,'c','projects','p',uid(i)+'.jsonl');
   fs.utimesSync(f,new Date(tid),new Date(tid))
 };
 skrivTid(31,fram);skrivTid(32,naa-1000);
 const lesNy=async(k,t)=>JSON.parse(await k.ailogg(String(t)));
 for(const k of [K,lag()]){
   const x=await lesNy(k,fram);
   ok('etter klokkehopp finnes den nye filen og leseposisjonen er rett',x.L.some(r=>r.id===C(32))&&x.til<=Date.now());
   ok('framtidig stempel leses ikke om igjen',!(await lesNy(k,x.til)).L.length);
   skrivTid(31,fram,3);ok('større fil med samme stempel leses', (await lesNy(k,x.til)).L.some(r=>r.id===C(31)));
   skrivTid(31,fram)
 }
}catch(e){ok('prøven gikk til ende',false,e.stack)}fs.rmSync(rot,{recursive:true,force:true});console.log(n-feil,'ok',feil,'feil');process.exit(feil?1:0)})();
