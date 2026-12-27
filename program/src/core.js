// Hovedprogrammet: vindu, ikon ved klokka, lagring, måling og oppdatering.
const{app,BrowserWindow,Tray,Menu,Notification,ipcMain,protocol,net,shell,nativeImage,nativeTheme,session,safeStorage}=require('electron'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const URL_NY='https://raw.githubusercontent.com/matfelhau/App/main/oppdatering.json',MIN=6e4;
module.exports=({bundle:first,HOME,DIR,PROG,SHELL,state,saveState,put,lib,base,confirm})=>{
  const DATA=path.join(DIR,'app'),win32=process.platform==='win32',dev=!app.isPackaged;fs.mkdirSync(DATA,{recursive:true});
  let bundle=first;
  // Datofelt og beskjeder i skjemaer følger ellers språket i Windows. Resten av appen er på engelsk.
  app.commandLine.appendSwitch('lang','en-GB');
  // Kopi av dataene før en ny utgave tar dem i bruk. De fem siste beholdes.
  const backup=()=>{if(state.data===bundle.v)return;try{const f=path.join(DATA,'data.json');if(fs.existsSync(f))fs.copyFileSync(f,path.join(DATA,`data-for-${bundle.v}.json`));
    fs.readdirSync(DATA).filter(n=>/^data-for-/.test(n)).map(n=>[fs.statSync(path.join(DATA,n)).mtimeMs,n]).sort((a,b)=>b[0]-a[0]).slice(5).forEach(x=>fs.rmSync(path.join(DATA,x[1])))}catch(e){console.error(e)}state.data=bundle.v;saveState()};backup();
  let win,tray,quitting=false,ready=null,next=null,asked=0,watch;const kids=new Map,icon=nativeImage.createFromPath(path.join(base,'icon.png'));
  protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true}}]);
  const safe=(p,write)=>{const f=path.resolve(HOME,String(p).replace(/^~[\\/]/,''));const old=[path.join(DIR,'data.json'),path.join(HOME,'AppData','Local','Spilldagbok','okter.json')];
    if(f.startsWith(DATA+path.sep)||!write&&old.includes(f))return f;throw Error('EPERM: outside the app folder')};
  const send=(...a)=>{if(win&&!win.isDestroyed())win.webContents.send(...a)};
  const show=()=>{if(!win)return;if(win.isMinimized())win.restore();win.show();win.focus()};
  // Ingen tittellinje: Windows tegner bare de tre knappene, i samme farge som appen.
  const strip=()=>nativeTheme.shouldUseDarkColors?{color:'#141416',symbolColor:'#d8d8dd',height:52}:{color:'#e9f0fd',symbolColor:'#3a3a41',height:52};
  nativeTheme.on('updated',()=>{if(win&&!win.isDestroyed())try{win.setTitleBarOverlay(strip())}catch{}});
  const TEMA=['system','light','dark'];if(TEMA.includes(state.tema))nativeTheme.themeSource=state.tema;
  const login=()=>app.getLoginItemSettings({args:['--skjult']}).openAtLogin;
  const setLogin=v=>{app.setLoginItemSettings({openAtLogin:!!v,args:['--skjult']});menu();return login()};
  const menu=()=>tray?.setContextMenu(Menu.buildFromTemplate([{label:'Open MAYA',click:show},{label:'Start with Windows',type:'checkbox',checked:login(),click:i=>setLogin(i.checked)},...(ready?[{label:`Update to ${ready}`,click:()=>apply(true)}]:[]),{type:'separator'},{label:'Quit',click:()=>app.quit()}]));
  // Appen het Alt mulig før. Gir appens egne snarveier og navnet i listen over installerte programmer nytt navn. Programfilen, id-en og mappene beholder det gamle.
  const nyttNavn=()=>{if(!win32||dev)return;const vår=f=>{try{return shell.readShortcutLink(f).target.toLowerCase()===process.execPath.toLowerCase()}catch{return false}};let endret=state.navn!=='MAYA';
    for(const d of[app.getPath('desktop'),path.join(app.getPath('appData'),'Microsoft','Windows','Start Menu','Programs')])try{const a=path.join(d,'Alt mulig.lnk'),b=path.join(d,'MAYA.lnk');if(!fs.existsSync(a)||!vår(a))continue;if(!fs.existsSync(b))fs.renameSync(a,b);else if(vår(b))fs.rmSync(a);endret=true}catch(e){console.error(e)}
    if(!endret)return;const N='HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\AltMulig',reg=(a,f)=>spawn('reg.exe',a,{windowsHide:true,stdio:'ignore'}).on('error',console.error).on('exit',f);
    reg(['query',N],k=>{if(k===0)reg(['add',N,'/v','DisplayName','/d','MAYA','/f'],k=>{if(k===0){state.navn='MAYA';saveState()}})})};
  const killAll=()=>{for(const c of kids.values())c.kill();kids.clear()};
  // Lagrer først, og starter så på nytt eller avslutter.
  let flushed=false;const flush=()=>new Promise(r=>{const t=setTimeout(r,2500);ipcMain.once('avsluttet',()=>{clearTimeout(t);r()});send('avslutt')});
  const restart=vis=>{app.relaunch({args:process.argv.slice(1).filter(a=>a!=='--skjult').concat(vis?[]:['--skjult'])});app.quit()};
  // Er hovedprogrammet uendret, byttes bare siden, og vinduet blir stående. Ellers startes appen på nytt.
  let busy=false;const apply=async vis=>{
    if(!next||busy)return;if(next.files['core.js']!==bundle.files['core.js'])return restart(vis);
    busy=true;await flush();busy=false;if(quitting)return;killAll();bundle=next;next=ready=null;backup();menu();win.reload();clearTimeout(watch);
    watch=setTimeout(()=>{state.bad.push(bundle.v);saveState();restart(win.isVisible())},3e4);
  };
  // Legger inn oppdateringen av seg selv når det ikke forstyrrer: aldri mens vinduet er i bruk eller en boks er åpen.
  const quiet=async()=>{if(!next||quitting)return;if(!win.isVisible())return apply(false);
    if(win.isFocused()||next.files['core.js']!==bundle.files['core.js'])return;if(!await win.webContents.executeJavaScript('!!document.querySelector("dialog[open]")').catch(()=>true))await apply(true)};
  app.on('before-quit',e=>{quitting=true;if(flushed)return;e.preventDefault();flush().then(()=>{flushed=true;killAll();app.quit()})});
  app.on('second-instance',show);app.on('window-all-closed',()=>{});
  async function check(){
    asked=Date.now();
    const src=[];try{src.push(fs.readFileSync(path.join(PROG,'levert.json'),'utf8'))}catch{}
    try{const r=await net.fetch(dev&&process.env.ALTMULIG_URL||URL_NY,{cache:'no-cache'});if(r.ok)src.push(await r.text())}catch{}
    for(const t of src){const b=lib.open(t);if(!b||b.shell>SHELL||!lib.newer(b.v,ready||bundle.v)||state.bad.includes(b.v))continue;
      const ny=path.join(PROG,'ny.json');try{if(state.ok===bundle.v&&lib.open(fs.readFileSync(ny,'utf8'))?.v===bundle.v)fs.copyFileSync(ny,path.join(PROG,'forrige.json'))}catch{}put(ny,t);next=b;ready=b.v}
    const v=ready;if(v){menu();send('oppdatering',v);quiet()}
    return v;
  }
  // Installerte skall har en fast preload.js. Nye kall går derfor gjennom lesing, skriving og kopiering med egne navn.
  const ikon=async p=>{if(!/^[a-z]:\\[^"<>|?*]+\.exe$/i.test(p)||!dev&&!fs.existsSync(p))return'';const i=await app.getFileIcon(p,{size:'large'});return i.isEmpty()?'':i.toDataURL()};
  // Største ikon i en programfil, til samlekortene. Bare lesing, og bare ikondelen av filen.
  const storikon=p=>{if(!/^[a-z]:\\[^"<>|?*]+\.exe$/i.test(p)&&!dev)return'';let f;try{f=fs.openSync(p,'r');
    const rd=(o,n)=>{if(!(n>0&&n<4e6))throw 0;const b=Buffer.alloc(n);if(fs.readSync(f,b,0,n,o)<n)throw 0;return b},h=rd(rd(60,4).readUInt32LE(0),264),opt=24,dir=opt+(h.readUInt16LE(opt)===0x20b?112:96)+16,rva=h.readUInt32LE(dir),pe=rd(60,4).readUInt32LE(0),n=h.readUInt16LE(6),T=rd(pe+opt+h.readUInt16LE(20),n*40);
    const sec=[...Array(n).keys()].map(i=>[T.readUInt32LE(i*40+12),Math.max(T.readUInt32LE(i*40+8),T.readUInt32LE(i*40+16)),T.readUInt32LE(i*40+20)]),at=r=>{const s=sec.find(s=>r>=s[0]&&r<s[0]+s[1]);if(!s)throw 0;return r-s[0]+s[2]},base=at(rva);
    const list=o=>{const c=rd(base+o,16),k=c.readUInt16LE(12)+c.readUInt16LE(14);if(!k)return[];const b=rd(base+o+16,k*8);return Array.from({length:k},(_,i)=>[b.readUInt32LE(i*8),b.readUInt32LE(i*8+4)&0x7fffffff])};
    const data=o=>{const d=rd(base+list(o)[0][1],8);return rd(at(d.readUInt32LE(0)),d.readUInt32LE(4))},root=list(0),of=t=>list(root.find(x=>x[0]===t)[1]),g=data(of(14)[0][1]);
    const best=Array.from({length:g.readUInt16LE(4)},(_,i)=>{const e=g.subarray(6+i*14,20+i*14);return{e,w:e[0]||256,b:e.readUInt16LE(6),id:e.readUInt16LE(12)}}).sort((a,b)=>b.w-a.w||b.b-a.b)[0];if(best.w<96)return'';
    const d=data(of(3).find(x=>x[0]===best.id)[1]);if(d.readUInt32BE(0)===0x89504e47)return'data:image/png;base64,'+d.toString('base64');
    const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);best.e.copy(ico,6,0,12);ico.writeUInt32LE(d.length,14);ico.writeUInt32LE(22,18);return'data:image/x-icon;base64,'+Buffer.concat([ico,d]).toString('base64')}catch{return''}finally{if(f!==undefined)fs.closeSync(f)}};
  if(dev)global.__storikon=storikon;
  // Bildene Steam har lagt på PC-en for et spill. Bare lesing, og bare filer med kjente navn i mappen for akkurat den id-en.
  let steam;const steammappe=()=>steam||=new Promise(r=>{if(!win32)return r(process.env.ALTMULIG_STEAM||'');let t='';const c=spawn('reg.exe',['query','HKCU\\Software\\Valve\\Steam','/v','SteamPath'],{windowsHide:true});c.stdout.on('data',d=>t+=d);c.on('error',()=>r(''));c.on('close',()=>r(/REG_SZ\s+(.+)/.exec(t)?.[1].trim()||''))}).then(s=>{if(!s)steam=null;return s});
  const steambilde=async id=>{const s=await steammappe();if(!s||!/^\d{1,20}$/.test(id))return'';const rot=path.join(s,'appcache','librarycache'),egen=path.join(rot,id),F=[],les=d=>{try{return fs.readdirSync(d,{withFileTypes:true})}catch{return[]}};
    for(const e of les(egen))if(e.isFile())F.push(path.join(egen,e.name));else if(e.isDirectory())for(const x of les(path.join(egen,e.name)))if(x.isFile())F.push(path.join(egen,e.name,x.name));
    for(const n of['header','library_hero','library_600x900'])F.push(path.join(rot,`${id}_${n}.jpg`));
    let liten='';for(const n of['header','library_hero','library_600x900'])for(const f of F.filter(f=>new RegExp(`^(${id}_)?${n}(_2x)?\\.(jpg|png)$`,'i').test(path.basename(f))))try{if(fs.statSync(f).size>8e6)continue;const i=nativeImage.createFromPath(f);if(i.isEmpty())continue;const w=i.getSize().width,u='data:image/jpeg;base64,'+(w>1280?i.resize({width:1280,quality:'good'}):i).toJPEG(84).toString('base64');if(n==='header'&&w<900){liten||=u;continue}return n==='library_600x900'&&liten||u}catch{}
    return liten};
  // Steam-timene hentes med nøkkelen brukeren selv har laget, og bare når siden ber om det. Nøkkelen ligger kryptert utenfor datamappen: siden kan sette og slette den, men aldri lese den.
  const NOKKEL=path.join(DIR,'steam.bin'),API=dev&&process.env.ALTMULIG_STEAMAPI||'https://api.steampowered.com',harNokkel=()=>fs.existsSync(NOKKEL);
  const settNokkel=k=>{if(k===''){fs.rmSync(NOKKEL,{force:true});return true}if(!/^[0-9a-f]{32}$/i.test(k))throw Error('STEAM: form');if(!safeStorage.isEncryptionAvailable())throw Error('STEAM: kryptering');const t=NOKKEL+'.tmp';fs.writeFileSync(t,safeStorage.encryptString(k));fs.renameSync(t,NOKKEL);return true};
  const steamkall=async(vei,q)=>{let k;try{k=safeStorage.decryptString(fs.readFileSync(NOKKEL))}catch{throw Error('STEAM: mangler')}
    let r;try{r=await net.fetch(`${API}/${vei}/?${new URLSearchParams(q)}`,{headers:{'x-webapi-key':k},cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15e3)})}catch{throw Error('STEAM: nett')}
    if(r.status===401||r.status===403)throw Error('STEAM: nokkel');if(!r.ok)throw Error('STEAM: svar');try{return(await r.json()).response||{}}catch{throw Error('STEAM: svar')}};
  // Svaret er {velg:[navn]} når PC-en har flere kontoer, ellers {spill:[[id, navn, minutter]]}. Konto-id-en sendes bare til Steam og lagres ikke.
  const steamtimer=async valg=>{
    if(!harNokkel())throw Error('STEAM: mangler');let id;
    if(!valg||/^\d{1,2}$/.test(valg)){const s=await steammappe();let K=[];try{K=fs.readdirSync(path.join(s,'userdata'),{withFileTypes:true}).filter(e=>s&&e.isDirectory()&&/^[1-9]\d{0,9}$/.test(e.name)).map(e=>String(76561197960265728n+BigInt(e.name))).sort()}catch{}
      if(!K.length)throw Error('STEAM: konto');if(K.length>1&&!valg){const P=(await steamkall('ISteamUser/GetPlayerSummaries/v2',{steamids:K.slice(0,20).join()})).players||[];return JSON.stringify({velg:K.slice(0,20).map((k,i)=>String(P.find(p=>p.steamid===k)?.personaname||`Account ${i+1}`).slice(0,60))})}id=K[+valg||0];if(!id)throw Error('STEAM: konto')}
    else{const m=/^(?:https:\/\/steamcommunity\.com\/(?:profiles\/(\d{17})|id\/([\w-]{2,64}))\/?|(\d{17}))$/.exec(valg);if(!m)throw Error('STEAM: lenke');id=m[1]||m[3]||(await steamkall('ISteamUser/ResolveVanityURL/v1',{vanityurl:m[2]})).steamid;if(!/^\d{17}$/.test(id||''))throw Error('STEAM: lenke')}
    const g=(await steamkall('IPlayerService/GetOwnedGames/v1',{steamid:id,include_appinfo:1,include_played_free_games:1})).games;if(!Array.isArray(g))throw Error('STEAM: privat');
    return JSON.stringify({spill:g.filter(x=>x&&Number.isSafeInteger(x.appid)&&x.playtime_forever>0&&typeof x.name==='string').map(x=>[String(x.appid),x.name.slice(0,120),Math.round(x.playtime_forever)])})};
  const ned=()=>{const D=dev?path.join(HOME,'Downloads'):app.getPath('downloads');fs.mkdirSync(D,{recursive:true});return D};
  // Ber vinduet til ett program om å lukke seg, slik krysset gjør, så det kan spørre om å lagre. Bare et navn slipper inn, aldri en kommando, og programmet tvinges aldri.
  const lukk=n=>new Promise((ja,nei)=>{if(!/^[\w .+()&-]{1,60}$/.test(n))throw Error('EINVAL: name');const kode='Get-Process|Where-Object{$_.ProcessName -eq $env:MAYA_LUKK -and $_.MainWindowHandle -ne 0}|ForEach-Object{[void]$_.CloseMainWindow()}';
    const p=spawn(win32?'powershell.exe':process.env.ALTMULIG_PS||'pwsh',['-NoProfile','-NonInteractive','-Command',kode],{windowsHide:true,stdio:'ignore',env:{...process.env,MAYA_LUKK:n}});p.on('error',nei);p.on('exit',()=>ja())});
  const special=(p,d)=>{
    if(p==='lukk:')return lukk(String(d));
    if(String(p).startsWith('bilde:')){const n=p.slice(6),m=/^data:image\/png;base64,([\w+/]+=*)$/.exec(d);if(!m||d.length>2e7||!/^[^\\/:*?"<>|\x00-\x1f]{1,80}$/.test(n))throw Error('EPERM: images only');const f=path.join(ned(),`Card ${n}.png`);fs.writeFileSync(f,Buffer.from(m[1],'base64'));shell.showItemInFolder(f);return true}
    if(p==='tema:'){if(!TEMA.includes(d))throw Error('EPERM: unknown theme');state.tema=d;saveState();nativeTheme.themeSource=d;return true}
    if(p==='steamnokkel:')return settNokkel(String(d));
    if(p==='slett-kopier:'){for(const n of fs.readdirSync(DATA))if(/^data-(for-|kopi|skadet-).*\.json$/.test(n))fs.rmSync(path.join(DATA,n));return true}
    return null};
  const eksport=a=>{const d=new Date,f=path.join(ned(),`MAYA ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`);fs.copyFileSync(safe(a),f);shell.showItemInFolder(f);return true};
  // Tvinger dataene ned på disken før filen får sitt endelige navn, så et strømbrudd ikke gir en fil med nuller.
  const skriv=async(f,d)=>{const h=await fs.promises.open(f,'w');try{await h.writeFile(d);await h.sync()}finally{await h.close()}};
  const api={
    ready(){if(bundle===first)confirm();else{clearTimeout(watch);state.ok=bundle.v;state.trying=null;state.tries=0;saveState()}return true},login:v=>v===undefined||v===null?login():setLogin(v),check,apply:()=>apply(true),show,
    tray:t=>tray?.setToolTip('MAYA: '+String(t).slice(0,60)),note:b=>{const n=new Notification({title:'MAYA',body:String(b).slice(0,300),icon});n.on('click',show);n.show()},dir:()=>shell.openPath(DATA),
    read:p=>p==='nyheter:'?JSON.stringify(next?.news||[]):String(p).startsWith('ikon:')?ikon(p.slice(5)):String(p).startsWith('storikon:')?storikon(p.slice(9)):String(p).startsWith('steambilde:')?steambilde(p.slice(11)):p==='steamnokkel:'?(harNokkel()?'1':''):String(p).startsWith('steamtimer:')?steamtimer(p.slice(11).trim()):fs.promises.readFile(safe(p),'utf8'),write:(p,d)=>special(p,d)??skriv(safe(p,1),String(d)),copy:(a,b)=>b==='nedlastinger:'?eksport(a):fs.promises.copyFile(safe(a),safe(b,1)),rename:(a,b)=>fs.promises.rename(safe(a,1),safe(b,1)),
    spawn(id,c,a){
      if(c==='powershell.exe'){ // bare appens eget måleskript, aldri tekst fra siden
        const p=spawn(win32?'powershell.exe':process.env.ALTMULIG_PS||'pwsh',['-NoProfile','-NonInteractive','-Command',bundle.files['maling.txt']],{windowsHide:true});kids.set(id,p);p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');
        p.stdout.on('data',d=>send('barn',id,'data',d));p.stderr.on('data',d=>send('barn',id,'feil',d));p.on('error',e=>send('barn',id,'error',{message:e.message}));p.on('exit',()=>{kids.delete(id);send('barn',id,'exit',0)});return}
      const u=String(a?.[a.length-1]||'');
      // Butikkene starter sine egne spill. Bare disse to adressene slipper gjennom, med id-er og ingenting annet.
      if(c==='rundll32.exe'&&/^(steam:\/\/rungameid\/\d{1,20}|com\.epicgames\.launcher:\/\/apps\/[\w.-]+%3A[\w.-]+%3A[\w.-]+\?action=launch&silent=true)$/.test(u))return shell.openExternal(u);
      if(c==='rundll32.exe'&&/^https?:\/\/[^\s"]+$/i.test(u))return shell.openExternal(u);
      if(c==='explorer.exe'&&/^(shell:AppsFolder\\[^"]+|[a-z]:\\[^"<>|?*]*)$/i.test(u)){const p=spawn('explorer.exe',[u],{detached:true,stdio:'ignore'});p.on('error',e=>send('barn',id,'error',{message:e.message}));p.unref();return}
      throw Error('EPERM: not allowed');
    },
    kill(id){kids.get(id)?.kill();kids.delete(id)}};
  const own=e=>e.senderFrame?.url.startsWith('app://alt/');
  ipcMain.on('info',e=>{e.returnValue=own(e)?{v:bundle.v,news:bundle.news||[],platform:dev?'win32':process.platform,packaged:!dev}:{}});
  ipcMain.handle('kall',async(e,n,...a)=>{try{if(!own(e)||!Object.hasOwn(api,n))throw Error('EPERM: unknown call');const r=await api[n](...a);return{ok:r&&typeof r==='object'?true:r}}catch(x){return{err:x.message}}});
  app.whenReady().then(()=>{
    const CSP="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src app:; img-src data:; connect-src 'none'";
    protocol.handle('app',r=>{const n=new URL(r.url).pathname.slice(1)||'index.html';if(n==='index.html')return new Response(bundle.files[n],{headers:{'content-type':'text/html; charset=utf-8','content-security-policy':CSP}});
      if(n==='geist.woff2')return new Response(Buffer.from(bundle.files[n],'base64'),{headers:{'content-type':'font/woff2'}});return new Response('',{status:404})});
    // Uten dette henter den innebygde stavekontrollen en ordliste fra Google. Appen skal bare snakke med GitHub.
    session.defaultSession.setSpellCheckerLanguages([]);session.defaultSession.setSpellCheckerEnabled(false);
    win=new BrowserWindow({width:1400,height:940,minWidth:420,minHeight:440,show:false,icon,title:'MAYA',autoHideMenuBar:true,backgroundColor:strip().color,titleBarStyle:'hidden',titleBarOverlay:strip(),webPreferences:{preload:path.join(base,'preload.js'),sandbox:true,contextIsolation:true,backgroundThrottling:false}});
    win.removeMenu();win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return{action:'deny'}});win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('app://alt/'))e.preventDefault()});
    win.webContents.on('render-process-gone',()=>{if(!quitting){killAll();setTimeout(()=>win.reload(),1500)}});win.webContents.on('did-start-navigation',e=>{if(e.isMainFrame&&!e.isSameDocument)killAll()});
    win.on('close',e=>{if(quitting)return;e.preventDefault();win.hide();if(!state.told){state.told=true;saveState();api.note('Tracking continues. You’ll find the app next to the clock in the bottom right.')}quiet()});win.on('blur',quiet);win.on('focus',()=>{if(Date.now()-asked>MIN)check()});
    if(!process.argv.includes('--skjult'))win.once('ready-to-show',show);
    win.loadURL('app://alt/index.html');tray=new Tray(icon.resize({width:32,height:32}));tray.setToolTip('MAYA');tray.on('click',show);menu();setTimeout(nyttNavn,5e3);
    setTimeout(check,dev?1500:2e4);setInterval(check,5*MIN);
  });
};
