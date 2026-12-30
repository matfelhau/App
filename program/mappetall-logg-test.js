// Er et prosjekt flyttet på PC-en, kan den samme økten ligge i loggene to steder. Den skal telles én gang, og navnet skal ikke avhenge av om mappen eller disken finnes. Alt er laget her. Kjør: node program/mappetall-logg-test.js
process.env.TZ='Europe/Oslo';
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');let feil=0,n=0;const ok=(t,c,x='')=>{n++;if(!c)feil++;console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x)?.slice(0,900))};
const k=fs.readFileSync(__dirname+'/src/core.js','utf8').replace(/\r\n/g,'\n'),mel=(a,b)=>k.slice(k.indexOf(a),k.indexOf(b)),rot=fs.mkdtempSync(path.join(os.tmpdir(),'mappetall-'));process.env.CLAUDE_CONFIG_DIR=path.join(rot,'c');process.env.CODEX_HOME=path.join(rot,'x');
const lag=()=>new Function('fs','path','spawn','win32','HOME','DIR','process','Buffer','require',`const lib=require('./src/lib.js');let spiller=false;${mel('  const AIMAPPE=k','  // Loggene slettes etter')}${mel('  const programSteder=','  const aiokt=')}${mel('  /* AI-siden:','  // En snarvei til ett spill')}return{ailogg}`)(fs,path,spawn,false,rot,rot,process,Buffer,require);
const uid=i=>'0b7e6f1a-1111-4222-8333-'+i.toString(16).padStart(12,'0'),C=i=>'c'+i.toString(16).padStart(12,'0'),X=i=>'x'+i.toString(16).padStart(12,'0'),T0=+new Date('2026-12-20T18:00:00+01:00'),MIN=6e4;
const skriv=(f,L,tid)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,L.map(x=>JSON.stringify(x)).join('\n')+'\n');fs.utimesSync(f,new Date(tid),new Date(tid));return f};
const linje=(i,cwd)=>j=>({type:'assistant',cwd,timestamp:new Date(T0+j*MIN).toISOString(),message:{id:i+'m'+j,model:'claude-opus-5-6',usage:{output_tokens:10},content:[{type:'text',text:'x'}]}}),R=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const claude=(mappe,i,L,tid)=>skriv(path.join(rot,'c','projects',mappe,uid(i)+'.jsonl'),L,tid),codex=(navn,i,cwd,til,tid)=>skriv(path.join(rot,'x','sessions','2026','12','20',`rollout-${navn}-${uid(i)}.jsonl`),[{timestamp:new Date(T0).toISOString(),type:'session_meta',payload:{id:uid(i),cwd}},...R(0,til).map(j=>({timestamp:new Date(T0+j*MIN).toISOString(),type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{input_tokens:30*(j+1),cached_input_tokens:20*(j+1),output_tokens:10*(j+1)}}}}))],tid);
const les=async()=>{const L=JSON.parse(await lag().ailogg('')).L;return{L,M:Object.fromEntries(L.map(x=>[x.id,{w:x.w,sek:Object.values(x.D).reduce((s,d)=>s+d[0].reduce((a,v,i)=>a+(i%2?v:-v),0),0),ut:Object.values(x.D).reduce((s,d)=>s+d[1][0],0)}]))}};
(async()=>{try{
 const G='/finnes-ikke/kode/spillet',N='/finnes-ikke/nytt/spillet';
 // 1: loggen er kopiert til den nye mappen, og økten fortsatte der. 2: kopiert, men ikke brukt etterpå. 3: arbeidstre. 4 og 5: to mapper med samme navn. 6: en disk som er koblet fra. 7: Codex med ny fil etter flytting.
 claude('C--kode-spillet',1,R(0,30).map(linje(1,G)),T0+30*MIN);const ny=claude('C--nytt-spillet',1,[...R(0,30).map(linje(1,G)),...R(31,60).map(linje(1,N))],T0+60*MIN);
 for(const m of['C--kode-spillet','C--nytt-spillet'])claude(m,2,R(0,20).map(linje(2,G)),T0+20*MIN);
 claude('C--kode-spillet--claude-worktrees-trygg-hopper',3,R(0,10).map(linje(3,G+'/.claude/worktrees/trygg-hopper')),T0+10*MIN);
 claude('C--kode-kopi',4,R(0,10).map(linje(4,'C:\\kode\\kopi')),T0+10*MIN);claude('D--gammelt-kopi',5,R(0,15).map(linje(5,'D:\\gammelt\\kopi')),T0+15*MIN);claude('E--ekstern',6,R(0,12).map(linje(6,'E:\\ekstern')),T0+12*MIN);
 codex('2026-12-20T18-00-00',7,G,10,T0+10*MIN);codex('2026-12-20T19-00-00',7,N,25,T0+25*MIN);
 const{L,M}=await les(),alt=()=>Object.values(M).reduce((s,x)=>[s[0]+x.sek/60,s[1]+x.ut],[0,0]);
 ok('hver økt står én gang',L.length===7&&new Set(L.map(x=>x.id)).size===7,L.map(x=>x.id));
 ok('en økt som fortsatte etter flyttingen: hele tiden og alle tokens, én gang',M[C(1)]?.sek===3600&&M[C(1)].ut===610,M[C(1)]);
 ok('en kopi som ikke er brukt, teller ikke',M[C(2)]?.sek===1200&&M[C(2)].ut===210,M[C(2)]);
 ok('Codex: bare den nyeste filen',M[X(7)]?.sek===1500&&M[X(7)].ut===260,M[X(7)]);
 ok('arbeidstreet har sitt eget navn, og to med samme navn heter det samme',M[C(3)]?.w==='trygg-hopper'&&M[C(4)]?.w==='kopi'&&M[C(5)]?.w==='kopi',M);
 ok('en disk som er koblet fra, gir samme navn og tid',M[C(6)]?.w==='ekstern'&&M[C(6)].sek===720,M[C(6)]);
 ok('alt til sammen',Math.abs(alt()[0]-(60+20+10+10+15+12+25))<1e-6,alt());
 // Angret flytting: den nye mappen er borte igjen, og den gamle loggen gjelder.
 fs.rmSync(ny);const E=await les();ok('flyttet tilbake: økten har det den gamle loggen har',E.M[C(1)]?.sek===1800&&E.L.length===7&&Object.keys(M).every(id=>id===C(1)||JSON.stringify(E.M[id])===JSON.stringify(M[id])),E.M);
}catch(e){ok('prøven gikk til ende',false,e.stack)}fs.rmSync(rot,{recursive:true,force:true});console.log(n-feil,'ok',feil,'feil');process.exit(feil?1:0)})();
