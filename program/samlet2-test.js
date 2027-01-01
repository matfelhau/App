// Et opptak som aldri er lest, skal aldri slettes av plassgrensen, heller ikke når MAYA har gitt opp etter tre forsøk. Er det lest av en eldre utgave, gjelder plassgrensen når den nye har gitt opp. Det gjelder også når lesingen av kampene og sidene bygger på den som feilet. Kjør: node program/samlet2-test.js
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),S=n=>require('./src/'+n);
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
(async()=>{const H=fs.mkdtempSync(path.join(os.tmpdir(),'samlet2-')),video=path.join(H,'a.mp4');fs.writeFileSync(video,'x');
  const O=S('oppskrifter.js')(S('battlepass.js'));
  // Verktøyet for å lese finnes ikke, så hver lesing feiler, som med en ødelagt video.
  const lag=async(navn,n,ferdig=[])=>{const DIR=path.join(H,navn),L=[{id:'opptak1',type:'okt',n,s:Date.now()-9e6,l:60,f:video}],opptak={liste:()=>L,logg(){},klar:async()=>{},rydd:async()=>{}};
    for(const[m,v]of ferdig){fs.mkdirSync(path.join(DIR,'opptak',m),{recursive:true});fs.writeFileSync(path.join(DIR,'opptak',m,'opptak1.json'),JSON.stringify({v,n,type:'okt',s:L[0].s,l:60,e:[],k:[]}))}
    const K=S('jobber.js')({fs,path,DIR,spawn(){},win32:false,spiller:()=>false,opptatt:()=>false,apent:async()=>false,venter:{tikk:1e9,start:0,feil:[0,0]}});
    const R=S('leseopptak.js')({fs,path,DIR,spawn(){},crypto,opptak,oppskrifter:O,leseverk:path.join(H,'finnes-ikke'),gittOpp:K.gittOpp,kode:{},kamper:S('kamper.js'),srnavn:{},ginavn:{},kampjobb:S('kampjobb.js'),sider:S('sider.js')(),sidejobb:S('sidejobb.js')});
    R.jobber.forEach(K.type);R.SKRIV['lestvalg:']('1');return{K,R,x:L[0],feil:()=>{try{return Object.keys(JSON.parse(fs.readFileSync(path.join(DIR,'opptak/jobber.json'),'utf8')).feil)}catch{return[]}}}};
  for(const[navn,spill,ferdig,eldre]of[['g','Genshin Impact'],['s','Honkai: Star Rail'],['k','Honkai: Star Rail',[['funn',O.VERSJON]]],['e','Genshin Impact',[['funn',1],['sider',1]],true],['f','Honkai: Star Rail',[['funn',O.VERSJON],['kamper',1],['sider',1]],true]]){
    const{K,R,x,feil:F}=await lag(navn,spill,ferdig);ok(`${navn}: et opptak som ikke er lest, venter`,R.venter(x)===true);await K.runde();
    ok(`${navn}: MAYA gir opp etter tre forsøk`,F().length>0,F());ok(`${navn}: ${eldre?'lest av en eldre utgave, så da gjelder plassgrensen':'men det holdes unna plassgrensen'}`,R.venter(x)===!eldre,F());
    K.prøvIgjen(x.id);ok(`${navn}: «Try again» holder på det igjen`,R.venter(x)===true);K.slutt()}
  fs.rmSync(H,{recursive:true,force:true});console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
