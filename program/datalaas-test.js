// Dataene til MAYA når filene er låst eller skadet, i det ekte programmet. Alt er oppdiktet. Låsene prøves bare på Windows.
// Bruk: node datalaas-test.js (Windows) eller xvfb-run -a node datalaas-test.js. MAYA kjøres fra kilden med sin egen hjemmemappe.
let pw;try{pw=require('playwright-core')}catch{pw=require('playwright')}
const{_electron}=pw,fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),win32=process.platform==='win32',vent=ms=>new Promise(r=>setTimeout(r,ms));
process.on('unhandledRejection',e=>{console.log('FEIL utenfor: '+(e?.stack||e));process.exit(1)});
let feil=0,ant=0;const ok=(n,c,x='')=>{ant++;if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n+(c?'':' '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,700)))};
const key=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},NAA=Date.now(),days={},sess=[];
for(let i=60;i>0;i--){const t=NAA-i*864e5,h=Array(24).fill(0);h[20]=50;h[10]=30;days[key(t)]={a:{Valheim:50+i,'Hades II':20,Discord:30},t:{Valheim:{20:50+i},'Hades II':{20:20},Discord:{10:30}},h,ai:[]};const s=new Date(t).setHours(20,0,0,0);sess.push({n:'Valheim',s,e:s+(50+i)*6e4,m:50+i,b:[]})}
const RIK={v:1,imported:true,days,sess,apps:{Valheim:{c:'Spill'},'Hades II':{c:'Spill'},Discord:{c:'Prat'}},foer:{Valheim:120}};
const sum=d=>d?.days?Object.entries(days).reduce((t,[k,x])=>t+Object.keys(x.a).reduce((u,n)=>u+(d.days[k]?.a?.[n]||0),0),0):-1,FULL=sum(RIK);
// Holder filen åpen uten å dele den, slik et virusprogram eller en sky kan gjøre.
const laas=async f=>{const p=spawn('powershell',['-NoProfile','-Command',`$f=[IO.File]::Open('${f.replace(/'/g,"''")}','Open','Read','None');'klar';[Console]::ReadLine()|Out-Null;$f.Close()`],{stdio:['pipe','pipe','inherit']});await new Promise((r,x)=>{p.stdout.once('data',r);p.once('exit',()=>x(Error('låsen kom ikke på')))});return async()=>{const f=new Promise(r=>p.once('exit',r));p.stdin.write('\n');await f}};
const les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}};
async function lop(navn,{skade,laaser=[],slipp=0}){
  const H=fs.mkdtempSync(path.join(os.tmpdir(),'data æ-')),D=path.join(H,'AppData','Local','AltMulig','app'),F=path.join(D,'data.json');fs.mkdirSync(D,{recursive:true});
  if(!win32){fs.writeFileSync(H+'/ps.sh','#!/bin/sh\nsleep 999\n',{mode:0o755})}
  const t=JSON.stringify(RIK);fs.writeFileSync(F,t);fs.writeFileSync(path.join(D,'data-kopi.json'),t);if(skade)skade(F,t);const foer=fs.readFileSync(F);
  const L=[];for(const n of laaser)L.push(await laas(path.join(D,n)));
  let a;try{a=await _electron.launch({executablePath:path.join(__dirname,'node_modules/electron/dist/electron'+(win32?'.exe':'')),args:['--no-sandbox',path.join(__dirname,'src/main.js')],env:{...process.env,ALTMULIG_HOME:H,...(win32?{}:{ALTMULIG_PS:H+'/ps.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'}});
    const p=await a.firstWindow(),E=[];p.on('pageerror',e=>E.push(e.message));const t0=Date.now();while(Date.now()-t0<9e4&&(await p.evaluate(()=>document.body.innerText).catch(()=>'')).length<100)await vent(250);console.log('  '+navn+': siden kom etter '+(Date.now()-t0)+' ms');await vent(6e3);
    if(L.length&&slipp){const midt=win32&&laaser.includes('data.json')?null:fs.readFileSync(F);if(midt)ok(navn+': den skadde filen er ikke skrevet over mens kopien er låst',midt.equals(foer)||sum(les(F))>=FULL,midt.length+' byte');const s=await p.evaluate(()=>document.body.innerText.slice(0,500)).catch(e=>e.message);console.log('  mens det er låst: '+s.replace(/\s+/g,' ').slice(0,260));await vent(slipp);for(const f of L.splice(0))await f();await vent(75e3)}
    // MAYA prøver en låst kopi seks ganger, omtrent ett minutt, og starter så uten den.
    if(L.length){const t1=Date.now();while(Date.now()-t1<11e4&&/Waiting for the file/.test(await p.evaluate(()=>document.body.innerText)))await vent(1e3);console.log('  '+navn+': startet uten den låste filen etter '+(Date.now()-t0)+' ms');await vent(5e3)}
    const T=await p.evaluate(()=>document.body.innerText);await p.evaluate(()=>location.hash='spill');await vent(1500);ok(navn+': MAYA venter ikke lenger',!/Waiting for the file/.test(T),T.replace(/\s+/g,' ').slice(0,300));ok(navn+': timene står i MAYA',/Valheim/.test(await p.evaluate(()=>document.body.innerText)),T.replace(/\s+/g,' ').slice(0,300));ok(navn+': ingen feil på siden',!E.length,E);
    const pr=a.process(),ferdig=new Promise(r=>pr.once('exit',r));a.evaluate(({app})=>app.quit()).catch(()=>{});await Promise.race([ferdig,vent(15e3).then(()=>pr.kill())]);await vent(500);
  }catch(e){ok(navn+': kjørte ferdig',false,e.stack)}finally{for(const f of L)await f()}
  const d=les(F);ok(navn+': alt som var målt, er der etterpå',Math.abs(sum(d)-FULL)<.01&&(d?.sess||[]).filter(x=>x.n==='Valheim').length>=60&&d.foer?.Valheim===120,[sum(d),FULL,d?.sess?.length]);
  const kopi=les(path.join(D,'data-kopi.json'));ok(navn+': den gode kopien er like hel',Math.abs(sum(kopi)-FULL)<.01,[sum(kopi),FULL]);
  if(skade)ok(navn+': den skadde filen er tatt vare på',fs.readdirSync(D).some(n=>/^data-skadet-/.test(n)),fs.readdirSync(D).join(' '));
  try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5,retryDelay:500})}catch{}
}
const halv=(f,t)=>fs.writeFileSync(f,t.slice(0,t.length>>1)),null0=(f,t)=>fs.writeFileSync(f,Buffer.alloc(t.length));
(async()=>{if(!fs.existsSync(path.join(__dirname,'node_modules/electron/dist/electron'+(win32?'.exe':''))))require('child_process').execFileSync(process.execPath,[path.join(__dirname,'node_modules/electron/install.js')],{stdio:'inherit'});
  const R=[['hel fil',{}],['halv fil',{skade:halv}],['bare nuller',{skade:null0}],...(win32?[['låst data.json',{laaser:['data.json'],slipp:8e3}],['låst kopi',{laaser:['data-kopi.json']}],['halv fil og låst kopi',{skade:halv,laaser:['data-kopi.json'],slipp:8e3}]]:[])];
  await Promise.all(R.map(([n,o])=>lop(n,o)));console.log(ant-feil+' ok '+feil+' feil');process.exit(feil?1:0)})();
