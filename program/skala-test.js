// Større skrift i Windows (125, 150 og 200 %) og en datafil som er låst når appen starter. Kjøres mot den installerte appen på Windows.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright-core'),fs=require('fs'),path=require('path'),{execSync,spawn}=require('child_process');
const L=process.env.LOCALAPPDATA,EXE=path.join(L,'Programs','alt-mulig','Alt mulig.exe'),APP=path.join(L,'AltMulig','app'),FIL=path.join(APP,'data.json'),BIL=path.resolve('bilder-skala');
fs.mkdirSync(BIL,{recursive:true});fs.mkdirSync(APP,{recursive:true});
let feil=0;const bra=[],funn=[],ok=(n,c,x='')=>{if(c)bra.push(n+(x===''?'':` (${x})`));else{feil++;funn.push(`${n} ${String(x).slice(0,250)}`)}},wait=ms=>new Promise(r=>setTimeout(r,ms));
const stopp=async()=>{try{execSync('taskkill /F /T /IM "Alt mulig.exe"',{stdio:'ignore'})}catch{}await wait(1500)};
const dag=k=>{const d=new Date;d.setDate(d.getDate()-k);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const data=()=>{const s={v:1,days:{},sess:[],apps:{},links:[],hide:[],off:false,imported:true};for(const[n,m,c]of[['Genshin Impact',95,'Spill'],['Counter-Strike 2',60,'Spill'],['S.T.A.L.K.E.R. 2: Heart of Chornobyl',40,'Spill'],['Google Chrome',120,'Nett']]){s.apps[n]={c};for(let k=1;k<30;k++){const d=s.days[dag(k)]||={a:{},h:Array(24).fill(0),ai:[]};d.a[n]=m;d.h[18]+=m/8;if(c==='Spill'){const t=Date.now()-k*864e5;s.sess.push({n,s:t,e:t+m*6e4,m})}}}s.sess.sort((a,b)=>a.s-b.s);return s};
const start=async(arg=[])=>{const a=await _electron.launch({executablePath:EXE,args:arg}),p=await a.firstWindow();p.on('pageerror',e=>ok('ingen feil på siden',false,e.message));await p.waitForSelector('h1');await wait(2500);return[a,p]};
(async()=>{
  for(const f of[1,1.25,1.5,2]){
    await stopp();fs.writeFileSync(FIL,JSON.stringify(data()));const[a,p]=await start(['--force-device-scale-factor='+f]),pst=f*100+' %';
    const v=await a.evaluate(({BrowserWindow,screen})=>{const w=BrowserWindow.getAllWindows()[0],b=w.getBounds();return{b,s:screen.getDisplayMatching(b).workArea,f:screen.getPrimaryDisplay().scaleFactor}});
    ok(pst+': skaleringen er i bruk',v.f===f,v.f);const plass=v.b.x>=v.s.x-8&&v.b.y>=v.s.y-8&&v.b.x+v.b.width<=v.s.x+v.s.width+8&&v.b.y+v.b.height<=v.s.y+v.s.height+8;ok(pst+': hele vinduet er innenfor skjermen ved start',plass,`vindu ${v.b.width}x${v.b.height} på ${v.b.x},${v.b.y}, skjerm ${v.s.width}x${v.s.height}`);
    await a.evaluate(({BrowserWindow},s)=>BrowserWindow.getAllWindows()[0].setBounds(s),v.s);await wait(500);
    for(const s of['oversikt','spill','pc-tid','okter','samlekort','snarveier','innstillinger']){await p.evaluate(s=>location.hash=s,s);await wait(500);
      const u=await p.evaluate(()=>{for(const c of document.querySelectorAll('.col'))c.style.width=0;/* usynlige felt for pekeren, klippes av siden */const m=document.querySelector('main');return[Math.max(document.documentElement.scrollWidth-innerWidth,m.scrollWidth-m.clientWidth),innerWidth]});ok(`${pst}: ${s} får plass i bredden`,u[0]<=0,u);await p.screenshot({path:path.join(BIL,`${f*100}-${s}.jpg`),type:'jpeg',quality:70})}
    await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].maximize());await wait(700);const mx=await p.evaluate(()=>[innerWidth,innerHeight]);ok(pst+': maksimert',mx[0]>0,mx.join('x'));
  }
  // Et annet program holder filen, slik virusskann og sikkerhetskopi kan gjøre.
  await stopp();fs.writeFileSync(FIL,JSON.stringify(data()));
  const las=spawn('powershell.exe',['-NoProfile','-Command',`$f=[IO.File]::Open('${FIL}','Open','Read','None');'laast';Start-Sleep 300`]);await new Promise(r=>las.stdout.once('data',r));
  const[,p]=await start();const m=await p.textContent('#msg');las.kill();await wait(500);const igjen=async()=>{const s=await p.textContent('#stat').catch(()=>'');return!!s&&!/Eksempeldata|Måling av/.test(s)};let t=0;for(;t<60&&!await igjen();t++)await wait(1000);
  ok('låst fil: målingen starter av seg selv når filen er ledig',t<60,`melding: ${m}, status: ${await p.textContent('#stat')}`);await p.screenshot({path:path.join(BIL,'laast.jpg'),type:'jpeg',quality:70});
  // Virusskann holder filen mens appen lagrer: sier fra, mister ingenting, og lagrer igjen når filen er ledig. Feilloggen skal vise hvorfor.
  {const l2=spawn('powershell.exe',['-NoProfile','-Command',`$f=[IO.File]::Open('${FIL}','Open','Read','Read');'laast';Start-Sleep 300`]);await new Promise(r=>l2.stdout.once('data',r));const m0=fs.statSync(FIL).mtimeMs;await p.evaluate(()=>location.hash='innstillinger');await wait(300);await p.click('[data-do=theme][data-id=dark]');await wait(3000);const sa=await p.textContent('#msg');ok('låst mens den lagrer: appen sier fra',/Klarte ikke å lagre/.test(sa),sa);ok('låst mens den lagrer: filen er hel',!!JSON.parse(fs.readFileSync(FIL)).days[dag(3)]);
  await p.evaluate(()=>location.hash='oversikt');await wait(200);await p.evaluate(()=>location.hash='innstillinger');await wait(500);const logg=await p.$('[data-do=logg]');ok('feilloggen finnes',!!logg);if(logg){await logg.click();await wait(300);const t=await p.inputValue('.lg');ok('feilloggen viser årsaken, uten brukernavn',/EBUSY|EPERM|EACCES/.test(t)&&!/runneradmin/i.test(t),t);await p.screenshot({path:path.join(BIL,'feillogg.jpg'),type:'jpeg',quality:70});await p.click('[data-do=close]')}
  l2.kill();await wait(500);let i=0;for(;i<130&&fs.statSync(FIL).mtimeMs===m0;i++)await wait(1000);ok('låst mens den lagrer: lagrer igjen når filen er ledig',i<130,i+' s');await p.click('[data-do=theme][data-id=system]');await wait(1500)}
  await stopp();ok('låst fil: timene er beholdt',!!JSON.parse(fs.readFileSync(FIL)).days[dag(3)]);
  // Strømbrudd kan gi en fil full av nuller. Timene skal hentes fra kopien, og kopien skal overleve neste start.
  await stopp();for(const f of fs.readdirSync(APP))if(/^data-/.test(f))fs.rmSync(path.join(APP,f));fs.writeFileSync(path.join(APP,'data-kopi.json'),JSON.stringify(data()));fs.writeFileSync(FIL,Buffer.alloc(4000));const har=f=>{try{return!!JSON.parse(fs.readFileSync(path.join(APP,f))).days[dag(3)]}catch{return false}};
  for(let i=1;i<3;i++){const[,q]=await start();await wait(1500);ok(`skadet fil, start ${i}: timene er hentet, og kopien er god`,har('data.json')&&har('data-kopi.json'),await q.textContent('#msg'));if(i===1)await q.screenshot({path:path.join(BIL,'skadet.jpg'),type:'jpeg',quality:70});await stopp()}
  for(let i=0;i<bra.length;i+=8)console.log('::notice::ok '+bra.slice(i,i+8).join('; '));for(let i=0;i<funn.length;i+=4)console.log('::error::FEIL '+funn.slice(i,i+4).join(' || '));process.exit(feil?1:0);
})().catch(async e=>{console.log('::error::FEIL testen stoppet '+String(e.stack).slice(0,500)+' || '+funn.join(' || ').slice(0,1500));await stopp();process.exit(1)});
