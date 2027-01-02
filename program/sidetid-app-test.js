// Hvor lenge du venter på starten og på hver side, i hele MAYA på ekte Windows. Alt er oppdiktet: tre år med dager, og nettet er av.
// node sidetid-app-test.js maal <fil>     én runde i denne utgaven, lagt til nederst i filen. SIDETID er navnet på utgaven.
// KUN=innstillinger måler bare den siden, i hver start, og skriver hva tiden gikk til.
// node sidetid-app-test.js vis <fil>      midterste tall av rundene, de ti tregeste sidene, og alt som skiller utgavene.
const fs=require('fs'),path=require('path'),os=require('os'),[,,DEL,FIL]=process.argv,GH=!!process.env.GITHUB_ACTIONS,vent=ms=>new Promise(r=>setTimeout(r,ms));
const median=L=>{const s=[...L].sort((a,b)=>a-b);return s.length%2?s[s.length>>1]:(s[s.length/2-1]+s[s.length/2])/2};
async function maal(){
  const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),{byggSrc,win32}=require('./winhjelp.js'),historikk=require('./ytelse-data.js');
  const SRC=process.env.SIDETID_BYGD?'src-sidetid':byggSrc('src-sidetid','loaded:()=>loaded,sider:()=>Object.keys(V).map(n=>n==="okt"?eoAdr(store.sess.at(-1)):n)');
  const M=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'sidetid-')),D=path.join(M,'AppData','Local','AltMulig','app');fs.mkdirSync(D,{recursive:true});fs.writeFileSync(path.join(M,'ps.sh'),'#!/bin/sh\nsleep 9999\n',{mode:0o755});
  fs.writeFileSync(path.join(D,'data.json'),JSON.stringify(historikk(3).data));const ut={utgave:process.env.SIDETID||'nå',start:[],sider:{}},feil=[];
  // Fire starter på de samme dataene. Den første er kald: koden er ikke oversatt ennå. Sidene måles i den siste.
  for(let i=0;i<4;i++){const t=Date.now(),a=await _electron.launch({executablePath:path.join(__dirname,'node_modules','electron','dist',win32?'electron.exe':'electron'),args:['--no-sandbox',path.resolve(__dirname,SRC,'main.js')],cwd:__dirname,env:{...process.env,ALTMULIG_HOME:M,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',...(win32?{}:{ALTMULIG_PS:M+'/ps.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9',ALTMULIG_TORNAPI:'http://127.0.0.1:9'}});
    const p=await a.firstWindow();p.on('pageerror',e=>feil.push(e.message));await p.waitForFunction(()=>window.__p?.loaded()&&document.querySelector('#view')?.childElementCount>0,null,{timeout:12e4,polling:20});ut.start.push(Date.now()-t);
    if(process.env.KUN){await vent(8e3);const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:500});await c.send('Profiler.start');console.log(ut.utgave,process.env.KUN,JSON.stringify(await p.evaluate(async n=>{const L=[],o=new PerformanceObserver(l=>L.push(...l.getEntries()));o.observe({type:'long-animation-frame'});
      const t=performance.now(),b=new Promise(r=>addEventListener('hashchange',()=>{const a=performance.now();void document.body.offsetHeight;r([a-t,performance.now()-a])},{once:true}));location.hash=n;const[tegn,plass]=await b;await new Promise(r=>setTimeout(r,900));o.disconnect();const R=Math.round;
      return{tegn:R(tegn),plass:R(plass),lange:L.map(e=>({alt:R(e.duration),stil:R(e.startTime+e.duration-e.styleAndLayoutStart),kode:e.scripts.map(s=>[s.invoker,R(s.duration),R(s.forcedStyleAndLayoutDuration)])}))}},process.env.KUN)));
      const PR=await c.send('Profiler.stop');
      // Delen du valgte i Settings, skal stå der når en ny utgave laster siden på nytt.
      if(process.env.KUN==='innstillinger'&&!i){const b='[data-do=idel][data-id=Gaming],[data-do=idel][data-id=Games]',paa=()=>p.evaluate(b=>document.querySelector(b)?.matches('[aria-current],[aria-pressed=true],[aria-selected=true],.on')+' '+window.name,b);await p.click(b);const f=await paa();await p.reload();await p.waitForSelector(b,{timeout:6e4});console.log(f===await paa()&&/idel:Games/.test(f)?'ok   delen er den samme etter en ny lasting':'FAIL delen etter en ny lasting: '+f+' | '+await paa())}
      // De fem funksjonene som brukte mest selv, og hvem som kalte dem.
      const{profile:P}=PR,I=new Map(P.nodes.map(n=>[n.id,n])),far=new Map(P.nodes.flatMap(n=>(n.children||[]).map(k=>[k,n.id]))),T=new Map;P.samples.forEach((x,i)=>T.set(x,(T.get(x)||0)+P.timeDeltas[i]/1e3));
      const navn=x=>{const f=I.get(x).callFrame;return`${f.functionName||'?'}:${f.lineNumber+1}:${f.columnNumber}`},vei=x=>{const V=[];for(;x&&V.length<5;x=far.get(x))V.push(navn(x));return V.join(' < ')};
      for(const[x,ms]of[...T].filter(([x])=>!/^\((idle|program|root)\)/.test(I.get(x).callFrame.functionName)).sort((a,b)=>b[1]-a[1]).slice(0,5))console.log('    ',Math.round(ms)+' ms',vei(x))}
    else if(i===3){await vent(15e3);const sider=await p.evaluate(()=>window.__p.sider());
      for(const runde of[0,1])for(const n of[...sider,'spill/Minecraft']){const r=await p.evaluate(async n=>{
        const L=[],o=new PerformanceObserver(l=>L.push(...l.getEntries()));o.observe({type:'longtask'});const ramme=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));await ramme();
        const t=performance.now(),b=new Promise(r=>addEventListener('hashchange',()=>{void document.body.offsetHeight;r(performance.now()-t)},{once:true}));location.hash=n;const tid=await b;await ramme();const vist=performance.now()-t;
        // Alt siden gjør det neste sekundet, for da trykker du videre. Det lengste stykket er så lenge ingenting svarer.
        await new Promise(r=>setTimeout(r,900));o.disconnect();return{tid,vist,lengst:Math.max(0,...L.map(e=>e.duration))}},n);const k=n.startsWith('okt/')?'okt':n;(ut.sider[k]??=[])[runde]=Object.fromEntries(Object.entries(r).map(([k,v])=>[k,Math.round(v)]))}}
    const pr=a.process(),f=new Promise(r=>pr.once('exit',r));a.evaluate(({app})=>app.quit()).catch(()=>{});await Promise.race([f,vent(15e3).then(()=>pr.kill())]);await vent(1500)}
  if(!process.env.KUN)fs.appendFileSync(FIL,JSON.stringify(ut)+'\n');try{fs.rmSync(M,{recursive:true,force:true,maxRetries:5})}catch{}
  console.log(ut.utgave,'start',ut.start.join(' '),'feil på siden:',feil.length,[...new Set(feil)].slice(0,3).join(' | '));if(feil.length)process.exitCode=1}
function vis(){
  const R=fs.readFileSync(FIL,'utf8').trim().split('\n').map(x=>JSON.parse(x)),U=[...new Set(R.map(r=>r.utgave))],skriv=(t,x)=>console.log((GH?`::notice title=${t}::`:t+': ')+x);
  const tall=(u,f)=>{const L=R.filter(r=>r.utgave===u).map(f).filter(x=>x!==undefined);return L.length?Math.round(median(L)):null},N=U.at(-1);
  for(const u of U)skriv('Start '+u,`kald ${tall(u,r=>r.start[0])} ms, varm ${tall(u,r=>median(r.start.slice(1)))} ms, ${R.filter(r=>r.utgave===u).length} runder`);
  const S=[...new Set(R.flatMap(r=>Object.keys(r.sider)))],rad=(u,s,i,k)=>tall(u,r=>r.sider[s]?.[i]?.[k]),en=(s,i)=>U.map(u=>`${rad(u,s,i,'vist')??'–'} (${rad(u,s,i,'lengst')??'–'})`).join(' mot ');
  const topp=i=>S.filter(s=>rad(N,s,i,'vist')!==null).sort((a,b)=>Math.max(rad(N,b,i,'vist'),rad(N,b,i,'lengst'))-Math.max(rad(N,a,i,'vist'),rad(N,a,i,'lengst')));
  for(const i of[0,1])skriv(i?'Ti tregeste, tilbake':'Ti tregeste, første gang',`${U.join(' mot ')}, ms til siden vises (lengste stopp): `+topp(i).slice(0,10).map(s=>s+' '+en(s,i)).join(' · '));
  if(U.length>1){const A=i=>S.filter(s=>{const f=rad(U[0],s,i,'vist'),n=rad(N,s,i,'vist');return f!==null&&n!==null&&Math.abs(n-f)>15&&(n>f*1.2||f>n*1.2)});for(const i of[0,1])skriv(i?'Skiller seg, tilbake':'Skiller seg, første gang',A(i).map(s=>s+' '+en(s,i)).join(' · ')||'ingen')}
}
if(DEL==='maal')maal().catch(e=>{console.log('FEIL',e);process.exit(1)});else if(DEL==='vis')vis();else{console.log('maal eller vis');process.exit(1)}
