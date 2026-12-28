// Varslene i Windows, i den installerte appen: ligger de i varselsenteret, og går de bort når saken er løst?
// Kjør fra program/ på Windows, med appen installert: PLAYWRIGHT=playwright-core node varsel-test.js
const{_electron}=require(process.env.PLAYWRIGHT||'playwright-core'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const L=process.env.LOCALAPPDATA,EXE=path.join(L,'Programs','alt-mulig','Alt mulig.exe'),APP=path.join(L,'AltMulig','app');fs.mkdirSync(APP,{recursive:true});
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log(`::${c?'notice':'error'}::${c?'ok':'FEIL'} ${n} ${typeof x==='string'?x:JSON.stringify(x)}`.slice(0,600))},wait=ms=>new Promise(r=>setTimeout(r,ms));
const senter=()=>{try{return execFileSync('powershell.exe',['-NoProfile','-Command',`$null=[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime];[Windows.UI.Notifications.ToastNotificationManager]::History.GetHistory('no.altmulig.app')|ForEach-Object{$_.Content.InnerText}`],{encoding:'utf8'}).split(/\r?\n/).map(s=>s.trim()).filter(Boolean)}catch(e){return['FEIL '+String(e.stderr||e.message).slice(0,300)]}};
const vent=async(f,ms=15000)=>{let S;for(let t=0;t<ms;t+=1500){S=senter();if(f(S))return S;await wait(1000)}return S};
(async()=>{fs.writeFileSync(path.join(APP,'data.json'),JSON.stringify({v:1,days:{},sess:[],apps:{},links:[],hide:[],off:false,imported:true}));
  let a=await _electron.launch({executablePath:EXE,args:[]}),p=await a.firstWindow();await p.waitForSelector('h1');await wait(3000);ok('utgaven appen melder',true,await a.evaluate(({app})=>app.getVersion())+' / '+await p.evaluate(()=>(document.body.innerText.match(/Updated to [\d.]+/)||[''])[0]));
  const skriv=(k,v)=>p.evaluate(([k,v])=>claude.use('desktop').then(d=>d.fs.writeFile(k,v,'utf8')),[k,v]);
  await skriv('tornvarsel:',JSON.stringify({id:'proveen',T:'MAYA',s:'Prove en'}));await wait(1000);await skriv('tornvarsel:',JSON.stringify({id:'proveto',T:'MAYA',s:'Prove to'}));
  let S=await vent(S=>S.some(x=>/Prove en/.test(x))&&S.some(x=>/Prove to/.test(x)));ok('begge ligger i varselsenteret',S.some(x=>/Prove en/.test(x))&&S.some(x=>/Prove to/.test(x)),S);
  await wait(9000);S=senter();ok('de ligger der også etter at de er borte fra skjermen',S.filter(x=>/Prove/.test(x)).length===2,S);
  await skriv('varselbort:','m|proveen');S=await vent(S=>!S.some(x=>/Prove en/.test(x)));ok('løst: det ene går bort, det andre står',!S.some(x=>/Prove en/.test(x))&&S.some(x=>/Prove to/.test(x)),S);
  await a.close().catch(()=>{});await wait(2000);S=senter();ok('etter at MAYA er lukket',true,S);console.log(feil,'feil');process.exit(feil?1:0)})().catch(e=>{ok('testen kjørte ferdig',false,e.stack);process.exit(1)});
