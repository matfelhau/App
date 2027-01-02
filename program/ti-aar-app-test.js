// Music med ti år og 2000 spillelister i hele MAYA: hvor lenge du venter, at alt virker uten nett og uten Spotify, og at ingenting blir borte når MAYA lagrer og startes igjen. Alt er oppdiktet.
// Kjør i program: node ti-aar-app-test.js   (Linux: xvfb-run -a node ti-aar-app-test.js)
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
// Siden i appen kan ikke kjøre kode fra tekst, så alt prøven gjør inne i den, legges inn når den bygges.
const STEG=[['Music',`location.hash='musikk'`],...['muart','musang','musj','muhist','mulister','muover'].map(k=>[k,`MSDO.msfane('${k}')`]),...['uke','mnd','aar','alt'].map(k=>['periode '+k,`MSDO.msper('${k}')`]),['artist',`location.hash=artAdr(msSum(msAlle()).A[0].n).slice(1)`],['artist, forrige år',`arPer='aar';draw();document.querySelector('[data-do=arbla]:not(:disabled)')?.click()`],['den lengste listen',`location.hash=lstAdr(store.lister[0]).slice(1)`],['søk i MAYA',`sosAlle()`]];
const INNE=[
  'return Object.keys(store.days).length===3651&&store.lytt.length===6000&&store.lister.length===2000',
  `MSDO.msfane('musang')`,
  `location.hash='musikk'`,
  `MSDO.msfane('mulister')`,
  `store.lister=[{id:'ny1',n:'Made in the test',at:Date.now(),s:store.lister[3].s.slice(0,3)},...store.lister];save()`,
  'return saving',
  `return store.lister.length===2001&&store.lister[0].n==='Made in the test'&&msAlle().length>5e4`];
const fn=L=>'['+L.map(x=>`()=>{${x}}`).join()+']',SRC=byggSrc('src-tiaar',`loaded:()=>loaded,steg:${fn(STEG.map(x=>x[1]))},k:${fn(INNE)}`),M=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'tiaar-')),D=path.join(M,'AppData','Local','AltMulig','app'),FIL=path.join(D,'data.json'),feil=[],TID={};
fs.mkdirSync(D,{recursive:true});fs.writeFileSync(path.join(M,'ps.sh'),'#!/bin/sh\nsleep 9999\n',{mode:0o755});const FØR=data();fs.writeFileSync(FIL,JSON.stringify(FØR));
const start=async()=>{const t=Date.now(),a=await _electron.launch({executablePath:path.join(__dirname,'node_modules','electron','dist',win32?'electron.exe':'electron'),args:['--no-sandbox',path.resolve(__dirname,SRC,'main.js')],cwd:__dirname,env:{...process.env,ALTMULIG_HOME:M,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',...(win32?{}:{ALTMULIG_PS:M+'/ps.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9',ALTMULIG_TORNAPI:'http://127.0.0.1:9'}}),p=await a.firstWindow();
  p.on('pageerror',e=>feil.push(e.message));await p.waitForFunction(()=>window.__p?.loaded()&&document.querySelector('#view')?.childElementCount>0,null,{timeout:12e4,polling:20});return{a,p,ms:Date.now()-t}};
const slutt=async a=>{const pr=a.process(),u=new Promise(r=>pr.once('exit',r));a.evaluate(({app})=>app.quit()).catch(()=>{});await Promise.race([u,vent(2e4).then(()=>pr.kill())]);await vent(1500)};
// Fra trykket til siden er tegnet, og det lengste stykket den ikke svarer i sekundet etterpå.
const maal=(p,i)=>p.evaluate(async i=>{const L=[],o=new PerformanceObserver(l=>L.push(...l.getEntries()));o.observe({type:'longtask'});const ramme=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));await ramme();const t=performance.now();window.__p.steg[i]();void document.body.offsetHeight;await ramme();const vist=performance.now()-t;await new Promise(r=>setTimeout(r,1000));o.disconnect();return[Math.round(vist),Math.round(Math.max(0,...L.map(e=>e.duration)))]},i);
(async()=>{
  let{a,p,ms}=await start();TID.start=ms;await vent(win32?16e3:9e3);
  const e=i=>p.evaluate(i=>window.__p.k[i](),i);ok('alle dagene, sangene og listene er lest',await e(0));
    for(const[i,[n]]of STEG.entries()){const x=await maal(p,i),y=await maal(p,i);TID[n]=[x,y]}
  const treg=Object.entries(TID).filter(([k,v])=>Array.isArray(v)&&Math.min(v[0][0],v[1][0])>(win32?900:600)).map(([k,v])=>[k,v]);ok('ingen side i Music lar deg vente',!treg.length,treg);
  // Uten Spotify og uten nett: Play sier fra, og ingenting stopper.
  await p.evaluate(()=>location.hash='musikk');await vent(400);await e(1);await vent(500);const nFør=feil.length;
  const K=p.locator('#view .lspk').first(),rad=p.locator('#view .mql>li').first();await rad.hover();await K.click({timeout:5000});const sagt=new Set,t0=Date.now();let igang=true;while(Date.now()-t0<6e4&&(igang||Date.now()-t0<3e3)){const x=await p.evaluate(()=>[[...document.querySelectorAll('#msg,.msg,[role=status],[role=alert]')].map(e=>e.innerText.trim().replace(/\s+/g,' ')).filter(Boolean),!!document.querySelector('#view .lspk .aysp')]);x[0].forEach(t=>sagt.add(t));igang=x[1];await vent(250)}
  TID['Play uten Spotify ferdig etter']=Date.now()-t0+' ms: '+[...sagt].join(' | ').slice(0,300);ok('Play uten Spotify og nett: det snurrer ikke videre',!igang,[...sagt]);ok('og MAYA sier hva som skjedde',[...sagt].some(t=>!/^(Tracking|Starting)/.test(t)),[...sagt]);ok('ingen feil på siden av det',feil.length===nFør,feil.slice(nFør));
  await e(2);await vent(300);await e(3);await vent(500);ok('listene vises fortsatt',await p.locator('.lstg>div').count()>=48);
  // En ny liste lagres, og alt det andre er som før når MAYA startes igjen.
  await e(4);await e(5);await vent(2500);await slutt(a);
  const lik=()=>{const E=JSON.parse(fs.readFileSync(FIL,'utf8')),idag=nk(new Date),U=[];for(const k in FØR.days)if(k<idag&&JSON.stringify(E.days[k]?.ly)!==JSON.stringify(FØR.days[k].ly))U.push(k);if(JSON.stringify(E.lytt.map(x=>x.slice(0,3)))!==JSON.stringify(FØR.lytt.map(x=>x.slice(0,3))))U.push('lytt');if(JSON.stringify(E.lister.slice(1).map(l=>[l.id,l.n,l.s.map(x=>x.slice(0,2))]))!==JSON.stringify(FØR.lister.map(l=>[l.id,l.n,l.s.map(x=>x.slice(0,2))])))U.push('lister');if(E.lister[0]?.n!=='Made in the test')U.push('den nye listen');return U};
  ok('alt er på disken, og ingenting er endret',!lik().length,lik().slice(0,8));TID.fil=Math.round(fs.statSync(FIL).size/1e6)+' MB';
  ({a,p,ms}=await start());TID['start igjen']=ms;ok('listen og avspillingene er der etter en omstart',await p.evaluate(()=>window.__p.k[6]()));await vent(3000);await slutt(a);ok('og filen er hel etterpå',!lik().length,lik().slice(0,8));
  ok('ingen feil på siden',!feil.length,[...new Set(feil)].slice(0,5));
})().catch(e=>ok('krasj',false,e.stack)).finally(()=>{const t=Object.entries(TID).map(([k,v])=>k+' '+(Array.isArray(v)?v.map(x=>x.join('/')).join(' '):v)).join(' · ');console.log((process.env.GITHUB_ACTIONS?'::notice title=Ti år med musikk::':'')+t);try{fs.rmSync(M,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch{}console.log(f?f+' feil':'alt ok');process.exit(f?1:0)});
