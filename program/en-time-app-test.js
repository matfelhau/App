// En time med Music i hele MAYA uten å lukke den: ti år med data, en ny sang hvert 35. sekund, og en side om gangen. Minnet skal stå stille, og sidene skal vise det som nettopp skjedde. Alt er oppdiktet.
// Kjør i program: node en-time-app-test.js [minutter]   (Linux: xvfb-run -a node en-time-app-test.js 3)
const fs=require('fs'),path=require('path'),os=require('os'),{_electron}=require(process.env.PLAYWRIGHT||'playwright'),{byggSrc,win32}=require('./winhjelp.js'),vent=ms=>new Promise(r=>setTimeout(r,ms));
let f=0;const ok=(n,c,x='')=>{if(!c)f++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x)?.slice(0,700)??'')};
const tilf=z=>()=>(z=(Math.imul(z,1103515245)+12345)>>>0)/4294967296,nk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function data(){
  const r=tilf(7),v=L=>L[Math.floor(r()*L.length)],F=['Velvet','Amber','Hollow','Silver','Northern','Paper','Quiet','Crimson','Salt','Glass'],E=['Harbour','Lanterns','Orchard','Signals','Foxes','Tides','Engines','Meadow','Static','Roads'];
  const A=[];for(const a of F)for(const b of E)for(const c of['','s United',' Trio'])A.push(`${a} ${b}${c}`);
  const lytt=Array.from({length:6000},(_,i)=>[`${F[i%10]} ${E[(i/10|0)%10]} ${i/100|0}`,A[Math.floor(r()*r()*A.length)],150+Math.floor(r()*150),i%7?'Album '+i%900:'','Spotify']);
  const days={},nå=new Date;for(let n=3650;n>=0;n--){const d=new Date(nå.getFullYear(),nå.getMonth(),nå.getDate()-n,12),k=nk(d),ly=[];let t=3600*(7+Math.floor(r()*3));const ant=n?12+Math.floor(r()*30):0;for(let j=0;j<ant&&t<85000;j++){const i=Math.floor(r()*r()*lytt.length),m=Math.floor(r()*lytt[i][2])+1;ly.push(i,t,m);t+=m+Math.floor(r()*900)}
    days[k]={a:{Spotify:60,Valheim:30},h:Array(24).fill(0),ai:[],...(ly.length?{ly}:{})}}
  const lister=Array.from({length:2000},(_,i)=>({id:'l'+i,n:`${v(F)} mix ${i}`,at:+nå-i*36e5,s:Array.from({length:i?5+i%40:1000},(_,j)=>{const s=lytt[(i*37+j)%lytt.length];return[s[0],s[1],s[3],s[2]]})}));
  return{v:1,version:1,imported:true,hide:[],links:[],off:false,days,sess:[],lytt,lister,sjanger:Object.fromEntries(A.map((a,i)=>[a.toLowerCase(),[1,[v(['indie','rock','ambient','jazz'])],'NO','']])),apps:{Valheim:{c:'Spill'},Spotify:{c:'Musikk'}}};
}
const MIN=+process.argv[2]||55,SANG=35,SIDER='musikk oversikt pc-tid stats spill okter ytelse challenges samlekort progkort jakten milepaeler challenges:boss challenges:krig to innstillinger kalender'.split(' ');
// Music: fanene og periodene, artisten og sangen som spiller, en liste og søket.
const STEG=[...SIDER.map(v=>`location.hash='${v}'`),...['muart','musang','musj','muhist','mulister','muover'].map(k=>`location.hash='musikk';MSDO.msfane('${k}')`),...['uke','mnd','aar','alt'].map(k=>`location.hash='musikk';MSDO.msper('${k}')`),`location.hash=artAdr(MUS?MUS.a:msSum(msAlle()).A[0].n).slice(1)`,`location.hash=lstAdr(store.lister[3]).slice(1)`,`sosAlle()`];
const INNE=[`location.hash='musikk';MSDO.msfane('muhist')`,`return[MUS&&MUS.t,[...document.querySelectorAll('#view .mql>li')].slice(0,1).map(e=>e.innerText.replace(/\\s+/g,' '))[0]||'',(document.querySelector('[data-musikk]')||{}).innerText||'',(store.days[key(Date.now())]?.ly||[]).length/3]`,
  // Målingen sier fra om sangen hvert femte sekund, slik måleskriptet gjør på Windows.
  `setInterval(()=>{if(MUS)take(btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({k:'mu',t:MUS.t,a:MUS.a,al:MUS.al,p:Math.round((Date.now()-MUS.at)/1e3),l:MUS.d,ap:'Spotify'})))))},5e3)`];
const fn=L=>'['+L.map(x=>`()=>{${x}}`).join()+']',SRC=byggSrc('src-entime',`loaded:()=>loaded,steg:${fn(STEG)},k:${fn(INNE)}`);
// Musikken: kjernen svarer som om Spotify spiller den ene sangen etter den andre. Svaret venter til noe er nytt, som i den ekte.
{const f=path.join(__dirname,SRC,'bundle.json'),b=JSON.parse(fs.readFileSync(f)),a="'musikk:':musikk,";if(!b.files['core.js'].includes(a))throw Error('fant ikke musikken');
  b.files['core.js']=b.files['core.js'].replace(a,`'musikk:':async n=>{const T0=globalThis.__t0||=Date.now(),nr=()=>Math.floor((Date.now()-T0)/${SANG*1e3})+1;while(+n===nr())await new Promise(r=>setTimeout(r,250));const i=nr();return JSON.stringify({s:'spiller',t:'Hour '+i,a:'Evening '+(i%7),al:'Long night',p:0,d:${SANG},at:T0+(i-1)*${SANG*1e3},k:[1,1,1,1],n:i,nr:0})},`);fs.writeFileSync(f,JSON.stringify(b));fs.writeFileSync(path.join(__dirname,SRC,'core.js'),b.files['core.js'])}
const M=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'entime-')),D=path.join(M,'AppData','Local','AltMulig','app'),feil=[],logg=new Set;fs.mkdirSync(D,{recursive:true});fs.writeFileSync(path.join(M,'ps.sh'),'#!/bin/sh\nsleep 9999\n',{mode:0o755});fs.writeFileSync(path.join(D,'data.json'),JSON.stringify(data()));
const start=async()=>{const t=Date.now(),a=await _electron.launch({executablePath:path.join(__dirname,'node_modules','electron','dist',win32?'electron.exe':'electron'),args:['--no-sandbox',path.resolve(__dirname,SRC,'main.js')],cwd:__dirname,env:{...process.env,ALTMULIG_HOME:M,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',...(win32?{}:{ALTMULIG_PS:M+'/ps.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9',ALTMULIG_TORNAPI:'http://127.0.0.1:9'}}),p=await a.firstWindow();
  p.on('pageerror',e=>feil.push(e.message));await p.waitForFunction(()=>window.__p?.loaded()&&document.querySelector('#view')?.childElementCount>0,null,{timeout:12e4,polling:20});return{a,p,ms:Date.now()-t}};
const slutt=async a=>{const pr=a.process(),u=new Promise(r=>pr.once('exit',r));a.evaluate(({app})=>app.quit()).catch(()=>{});await Promise.race([u,vent(2e4).then(()=>pr.kill())]);await vent(1500)};
(async()=>{
  const{a,p}=await start();p.on('console',m=>{if(['error','warning'].includes(m.type()))logg.add(m.text().slice(0,200))});await vent(win32?16e3:9e3);const c=await p.context().newCDPSession(p);await c.send('Performance.enable');await p.evaluate(()=>{window.__p.k[2]()});
  const maal=async()=>{await c.send('HeapProfiler.collectGarbage');await vent(200);await c.send('HeapProfiler.collectGarbage');const m=Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value])),h=await a.evaluate(()=>{const m=process.memoryUsage();return[m.heapUsed,m.rss]});return{side:Math.round(m.JSHeapUsedSize/1e5)/10,noder:m.Nodes,lyttere:m.JSEventListeners,hoved:Math.round(h[0]/1e5)/10,rss:Math.round(h[1]/1e6)}};
  const t0=Date.now(),T=[],gammelt=[],runde=async()=>{for(let i=0;i<STEG.length;i++){await p.evaluate(i=>{window.__p.steg[i]()},i);await vent(120)}await p.keyboard.press('Escape')};
  await runde();await runde();
  while(Date.now()-t0<MIN*6e4){await runde();
    // Historikken skal ha sangen som nettopp var ferdig, øverst, og linjen nederst skal ha den som spiller.
    await p.evaluate(()=>{window.__p.k[0]()});await vent(6e3);const[t,rad,linje,n]=await p.evaluate(()=>window.__p.k[1]());const i=+String(t||'').slice(5);if(!t||!linje.includes(t))gammelt.push(['linjen',t,linje.slice(0,60)]);if(i>2&&!rad.includes('Hour '+(i-1))&&!rad.includes('Hour '+i))gammelt.push(['historikken',t,rad]);
    // Minnet måles på en side som ikke vokser med sangene.
    await p.evaluate(()=>{location.hash='innstillinger'});await vent(400);
    T.push({min:Math.round((Date.now()-t0)/6e3)/10,...await maal(),ly:n});await vent(MIN>10?2e4:1e3)}
  console.log(T.filter((_,i)=>i%Math.ceil(T.length/14)===0||i===T.length-1).map(x=>JSON.stringify(x)).join('\n'));
  const B=T[Math.floor(T.length/5)],S=T.at(-1),snitt=(L,k)=>L.reduce((s,x)=>s+x[k],0)/L.length,A1=T.slice(Math.floor(T.length/5),Math.floor(T.length*2/5)+1),A2=T.slice(-Math.ceil(T.length/5)),vekst=Object.fromEntries(['side','noder','lyttere','hoved','rss'].map(k=>[k,[Math.round(snitt(A1,k)*10)/10,Math.round(snitt(A2,k)*10)/10]]));
  console.log((process.env.GITHUB_ACTIONS?'::notice title=En time med Music::':'')+MIN+' min, '+T.length+' runder, fra og til: '+JSON.stringify(vekst));
  const av=(k,p,n)=>vekst[k][1]<=vekst[k][0]*p+n;ok('minnet i siden står stille',av('side',1.1,8),vekst.side);ok('det som er tegnet og slettet, slippes',av('noder',1.15,1500),vekst.noder);ok('lyttere hoper seg ikke opp',av('lyttere',1.15,150),vekst.lyttere);ok('minnet i kjernen står stille',av('hoved',1.15,10),vekst.hoved);
  ok('sangene telles hele veien',S.ly>B.ly,[B.ly,S.ly]);ok('ingenting på skjermen ble gammelt',!gammelt.length,gammelt.slice(0,6));ok('ingen feil på siden',!feil.length,[...new Set(feil)].slice(0,5));ok('ingen feil i loggen',![...logg].some(x=>!/ERR_|Failed to load|net::/.test(x)),[...logg].slice(0,8));await slutt(a);
})().catch(e=>ok('krasj',false,e.stack)).finally(()=>{try{fs.rmSync(M,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch{}console.log(f?f+' feil':'alt ok');process.exit(f?1:0)});
