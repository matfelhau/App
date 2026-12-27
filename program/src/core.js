// Hovedprogrammet: vindu, ikon ved klokka, lagring, måling og oppdatering.
const{app,BrowserWindow,Tray,Menu,Notification,ipcMain,protocol,net,shell,nativeImage,nativeTheme,session,safeStorage,globalShortcut,screen,clipboard,ClipboardItem,dialog}=require('electron'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{createHash}=require('crypto');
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
  // Den eneste veien inn til siden utenfra: et fast navn og en tekst.
  const side=(n,v='')=>{if(win&&!win.isDestroyed())win.webContents.executeJavaScript(`globalThis.MAYAKALL?.(${JSON.stringify(n)},${JSON.stringify(String(v))})`).catch(()=>{})};
  // Et spill valgt på oppgavelinjen kommer som --spill=<id>. Siden starter det bare hvis det står i Library.
  const spillArg=A=>{const x=A.find(a=>/^--spill=[\w.%~!*'()-]{1,600}$/.test(a));try{return x?decodeURIComponent(x.slice(8)):''}catch{return''}};let vent=spillArg(process.argv),pause='',spiller=false,spillApent=false;
  // Det lille vinduet ved klokka. Siden lager innholdet, og dette vinduet viser det bare. Det har ingen tilgang til noe: alt det kan, er å sette en tittel, som sier hva som er skrevet eller valgt.
  let lite,liteKlar=false,liteLukket=0,liteH=0;
  const LITE_CSS=`html,body{height:auto;margin:0;background:var(--card);overflow:hidden}#lh{max-height:min(560px,calc(100vh - 54px));overflow-y:auto;padding:8px;box-sizing:border-box;scrollbar-width:thin}#lh section{padding:0;border:0}#lh section+section{border-top:1px solid var(--line);margin-top:8px;padding-top:8px}#lh header{display:flex;align-items:center;gap:12px;padding:8px 10px;font-size:15px}#lh header b{font-weight:500;flex:1;min-width:0}#lh .lsp .app{width:36px;height:36px}#lh .lsp div{flex:1;min-width:0;display:grid;line-height:19px}#lh .lsp .m{font-size:13px}#lh h6{padding:6px 10px 4px}#lh section>button{display:flex;align-items:center;gap:12px;width:100%;height:42px;padding:0 10px;border-radius:var(--d-hjorne);font-size:14px;text-align:left}#lh section>button>b{font-weight:400;flex:1;min-width:0}#lh section>button>svg.i{width:17px;height:17px;margin:0 3px;flex:none}#lh .app,#lh .sy{width:26px;height:26px;flex:none}#lh .m{font-size:13px;white-space:nowrap}#lh section>button>.m{max-width:45%;overflow:hidden;text-overflow:ellipsis}#lh p.m{padding:12px 10px;margin:0}#lh .lgr{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}#lh .lgr button{display:grid;justify-items:center;gap:8px;padding:12px 6px;border-radius:var(--d-hjorne);font-size:13px;min-width:0}#lh .lgr span{max-width:100%}#lh .lgr .app{width:40px;height:40px}#lh .lgr .app svg.i{width:20px;height:20px}#lh button:not(.bt):hover,#lh button.on{background:var(--fill)}#lf0{display:flex;align-items:center;gap:12px;height:53px;padding:0 14px 0 20px;border-top:1px solid var(--line)}#lf0 input{flex:1;min-width:0;border:0;outline:0;background:none;color:inherit;font:inherit;font-size:14.5px}#lf0 kbd:not([hidden]),#lh kbd{display:inline-block;white-space:nowrap;border:1px solid var(--edge);border-radius:var(--d-hjorne);padding:3px 8px;color:var(--mid)}`;
  const LITE_JS=`let nr=0;const H=document.getElementById('lh'),q=document.getElementById('lq'),send=o=>document.title=(++nr)+' '+JSON.stringify(o),B=()=>[...H.querySelectorAll('[data-hit]')],velg=b=>{B().forEach(x=>x.classList.toggle('on',x===b));b?.scrollIntoView({block:'nearest'})};
let gen=0;globalThis.vis=(k,h,g)=>{gen=g;document.getElementById('lk').textContent=k;document.getElementById('lk').hidden=!k;H.innerHTML=h;H.scrollTop=0;if(q.value.trim())velg(B()[0]);send({h:H.scrollHeight+54})};globalThis.tom=()=>{q.value='';q.focus();send({q:''})};
q.oninput=()=>send({q:q.value});H.onclick=e=>{const b=e.target.closest('[data-hit]');if(b)send({i:+b.dataset.hit,g:gen})};document.getElementById('lo').onclick=()=>send({apne:1});
addEventListener('keydown',e=>{const L=B(),i=L.findIndex(b=>b.classList.contains('on'));if(e.key==='Escape')send({lukk:1});else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(L.length)velg(L[(i+(e.key==='ArrowDown'?1:i<0?0:-1)+L.length)%L.length])}else if(e.key==='Enter'&&document.activeElement===q){e.preventDefault();if(i>=0)send({i:+L[i].dataset.hit,g:gen})}});`;
  const liteSide=()=>{const h=bundle.files['index.html'],css=h.slice(h.lastIndexOf('<style>')+7,h.lastIndexOf('</style>')),i=h.indexOf('<svg width="0"'),ik=h.slice(i,h.indexOf('</defs></svg>',i)+13);return`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>0 {}</title><style>@font-face{font-family:Geist;src:url(app://alt/geist.woff2);font-weight:100 900}\n${css}${LITE_CSS}</style>${ik}<div id="lh"></div><div id="lf0"><svg class="i"><use href="#search"/></svg><input id="lq" placeholder="Search" aria-label="Search games, programs and pages" autocomplete="off" spellcheck="false"><kbd id="lk" hidden></kbd><button id="lo" class="bt">Open MAYA</button></div><script>${LITE_JS}</script></html>`};
  const liteLukk=()=>{if(lite&&!lite.isDestroyed()&&lite.isVisible()){lite.hide();liteLukket=Date.now()}};
  // Står rett ved ikonet, innenfor det Windows ikke bruker selv, uansett hvilken kant oppgavelinjen ligger på.
  const STR={s:.9,n:1,l:1.15},forst=()=>STR[state.tekst]||1;
  // h er i sidens egne piksler, og tekststørrelsen forstørrer begge vinduene.
  const liteSted=h=>{h=Math.ceil(h*forst());const t=tray.getBounds(),p=t.width?{x:Math.round(t.x+t.width/2),y:Math.round(t.y+t.height/2)}:screen.getCursorScreenPoint(),a=screen.getDisplayNearestPoint(p).workArea,b=Math.min(Math.round(380*forst()),a.width-24),H=Math.min(h,a.height-24),x=Math.max(a.x+12,Math.min(p.x-b/2,a.x+a.width-b-12)),y=p.y>a.y+a.height/2?a.y+a.height-H-12:a.y+12;return{x:Math.round(x),y:Math.round(y),width:b,height:Math.round(H)}};
  const liteSend=o=>{if(win&&!win.isDestroyed())win.webContents.executeJavaScript(`globalThis.MAYALITE?.(${JSON.stringify(JSON.stringify(o))})`).catch(()=>{})};
  let liteBes=false;const liteApne=()=>{
    if(!lite||lite.isDestroyed()){
      liteKlar=false;lite=new BrowserWindow({width:380,height:400,show:false,frame:false,resizable:false,maximizable:false,minimizable:false,fullscreenable:false,skipTaskbar:true,alwaysOnTop:true,icon,title:'MAYA',backgroundColor:strip().color,webPreferences:{sandbox:true,contextIsolation:true,backgroundThrottling:false}});
      lite.webContents.setWindowOpenHandler(()=>({action:'deny'}));lite.webContents.on('will-navigate',e=>e.preventDefault());lite.on('blur',liteLukk);lite.on('close',e=>{if(!quitting){e.preventDefault();liteLukk()}});
      lite.on('page-title-updated',(e,t)=>{e.preventDefault();let o;try{o=JSON.parse(t.slice(t.indexOf(' ')+1))}catch{return}
        if(typeof o.q==='string')liteSend({q:o.q.slice(0,80)});else if(Number.isInteger(o.i)){liteLukk();liteSend({i:o.i,g:o.g})}else if(o.apne){liteLukk();show()}else if(o.lukk)liteLukk();else if(o.h>0){lite.setBounds(liteSted(liteH=o.h));if(liteBes){liteBes=false;lite.show();lite.focus()}}});
      lite.webContents.on('did-finish-load',()=>{liteKlar=true;lite.webContents.executeJavaScript('tom()').catch(()=>{})});lite.loadURL('app://alt/lite.html');liteBes=true;return}
    liteBes=true;if(liteKlar)lite.webContents.executeJavaScript('tom()').catch(()=>{});
  };
  const liteBytt=()=>{if(lite&&!lite.isDestroyed()&&lite.isVisible())liteLukk();else if(Date.now()-liteLukket>300)liteApne()};
  // Windows sier fra bare når akkurat denne kombinasjonen trykkes. MAYA hører ingen andre taster, og gir den fra seg mens et spill er foran.
  let tast='',tastSpill=false;const TASTER=['Control+Space','Control+Shift+Space','Control+Shift+M','Control+Shift+K'],tastReg=()=>{globalShortcut.unregisterAll();return!tast||spiller&&!tastSpill||globalShortcut.register(tast,liteBytt)};
  // Ingen tittellinje: Windows tegner bare de tre knappene, i samme farge som appen.
  const strip=()=>nativeTheme.shouldUseDarkColors?{color:'#141416',symbolColor:'#d8d8dd',height:52}:{color:'#e9f0fd',symbolColor:'#3a3a41',height:52};
  // Feltet bak vindusknappene er gjennomsiktig, så det dimmes sammen med resten når en dialog er åpen.
  const knapper=()=>({...strip(),color:'rgba(0,0,0,0)'});
  nativeTheme.on('updated',()=>{if(win&&!win.isDestroyed())try{win.setTitleBarOverlay(knapper());win.setBackgroundColor(strip().color)}catch{}});
  // Tekststørrelsen er en forstørring av hele siden, så alt følger med. Vinduet kan ikke bli smalere enn at siden får plass.
  const storrelse=()=>{const f=forst();if(liteH&&lite&&!lite.isDestroyed())lite.setBounds(liteSted(liteH));win.webContents.setZoomFactor(f);win.setMinimumSize(Math.round(420*Math.max(1,f)),440);win.setTitleBarOverlay(knapper())};
  const TEMA=['system','light','dark'];if(TEMA.includes(state.tema))nativeTheme.themeSource=state.tema;
  const login=()=>app.getLoginItemSettings({args:['--skjult']}).openAtLogin;
  const setLogin=v=>{app.setLoginItemSettings({openAtLogin:!!v,args:['--skjult']});menu();return login()};
  const menu=()=>tray?.setContextMenu(Menu.buildFromTemplate([{label:'Open MAYA',click:show},...(pause?[{label:pause==='1'?'Resume tracking':'Pause until I start a game',click:()=>side('pause')}]:[]),{label:'Start with Windows',type:'checkbox',checked:login(),click:i=>setLogin(i.checked)},...(ready?[{label:`Update to ${ready}`,click:()=>apply(true)}]:[]),{type:'separator'},{label:'Quit',click:()=>app.quit()}]));
  // Appen het Alt mulig før. Gir appens egne snarveier og navnet i listen over installerte programmer nytt navn. Programfilen, id-en og mappene beholder det gamle.
  // Electron lager selv en snarvei for å få vise varsler. Den har id-en Windows trenger, så av to like snarveier er det den som beholdes.
  const nyttNavn=()=>{if(!win32||dev)return;const vår=f=>{try{return shell.readShortcutLink(f).target.toLowerCase()===process.execPath.toLowerCase()}catch{return false}};let endret=state.navn!=='MAYA';
    for(const d of[app.getPath('desktop'),path.join(app.getPath('appData'),'Microsoft','Windows','Start Menu','Programs')])try{const a=path.join(d,'Alt mulig.lnk'),b=path.join(d,'MAYA.lnk');if(!fs.existsSync(a)||!vår(a))continue;if(!fs.existsSync(b))fs.renameSync(a,b);else if(vår(b)){if(shell.readShortcutLink(a).appUserModelId){fs.rmSync(b);fs.renameSync(a,b)}else fs.rmSync(a)}endret=true}catch(e){console.error(e)}
    if(!endret)return;const N='HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\AltMulig',reg=(a,f)=>spawn('reg.exe',a,{windowsHide:true,stdio:'ignore'}).on('error',console.error).on('exit',f);
    reg(['query',N],k=>{if(k===0)reg(['add',N,'/v','DisplayName','/d','MAYA','/f'],k=>{if(k===0){state.navn='MAYA';saveState()}})})};
  const killAll=()=>{musSlutt();for(const c of kids.values())c.kill();kids.clear()};
  // Lagrer først, og starter så på nytt eller avslutter. Gir false når tallene ikke kom på disken. En side som ikke svarer tre ganger på rad, stopper ikke en oppdatering, for den kan være det oppdateringen retter.
  let flushed=false;let lagret=true,taus=0;const flush=()=>new Promise(r=>{lagret=true;const ferdig=ok=>{clearTimeout(t);ipcMain.removeListener('avsluttet',svar);taus=ok===null?taus+1:0;r(ok===null?taus>2:ok)},svar=()=>ferdig(lagret),t=setTimeout(()=>ferdig(null),2500);ipcMain.once('avsluttet',svar);send('avslutt')});
  const restart=vis=>{app.relaunch({args:process.argv.slice(1).filter(a=>a!=='--skjult'&&!a.startsWith('--spill=')).concat(vis?[]:['--skjult'])});app.quit()};
  // Er hovedprogrammet uendret, byttes bare siden, og vinduet blir stående. Ellers startes appen på nytt.
  let busy=false;const apply=async vis=>{
    if(!next||busy)return;busy=true;const ok=await flush();busy=false;if(!ok||quitting||!next)return;if(next.files['core.js']!==bundle.files['core.js'])return restart(vis);
    killAll();bundle=next;next=ready=null;backup();menu();if(lite&&!lite.isDestroyed()){lite.destroy();lite=null}win.reload();clearTimeout(watch);
    watch=setTimeout(()=>{state.bad.push(bundle.v);saveState();restart(win.isVisible())},3e4);
  };
  // Legger inn oppdateringen av seg selv når det ikke forstyrrer: aldri mens vinduet er i bruk eller en boks er åpen.
  const quiet=async()=>{if(!next||quitting||spillApent||state.auto===false)return;if(!win.isVisible())return apply(false);
    if(win.isFocused()||next.files['core.js']!==bundle.files['core.js'])return;if(!await win.webContents.executeJavaScript('!!document.querySelector("dialog[open]")').catch(()=>true))await apply(true)};
  app.on('before-quit',e=>{quitting=true;if(flushed)return;e.preventDefault();flush().then(ok=>ok||new Promise(r=>setTimeout(r,700)).then(flush)).then(()=>{flushed=true;killAll();app.quit()})});
  app.on('second-instance',(e,A)=>{const s=spillArg(A||[]);s?side('spill',s):(A||[]).includes('--lite')?liteApne():show()});app.on('window-all-closed',()=>{});
  // Av seg selv spørres det ikke mens et spill er åpent, og sjeldnere når det har sviktet flere ganger på rad. En fil som er lik sist, kontrolleres ikke på nytt.
  let svikt=0;const lest=[],sjekk=()=>{if(!spillApent&&Math.abs(Date.now()-asked)>=(svikt?Math.min(2**(svikt-1),12)*5-1:1)*MIN)check()};
  async function check(){
    asked=Date.now();
    const src=[];try{src.push(fs.readFileSync(path.join(PROG,'levert.json'),'utf8'))}catch{}
    try{const r=await net.fetch(dev&&process.env.ALTMULIG_URL||URL_NY,{cache:'no-cache',signal:AbortSignal.timeout(MIN)});if(!r.ok)throw 0;src.push(await r.text());svikt=0}catch{svikt++}
    for(const t of src){if(lest.includes(t))continue;lest.push(t);if(lest.length>2)lest.shift();const b=lib.open(t);if(!b||b.shell>SHELL||!lib.newer(b.v,ready||bundle.v)||state.bad.includes(b.v))continue;
      const ny=path.join(PROG,'ny.json');try{if(state.ok===bundle.v&&lib.open(fs.readFileSync(ny,'utf8'))?.v===bundle.v)fs.copyFileSync(ny,path.join(PROG,'forrige.json'))}catch{}try{await skriv(ny+'.tmp',t);fs.renameSync(ny+'.tmp',ny)}catch{put(ny,t)}next=b;ready=b.v}
    const v=ready;if(v){menu();send('oppdatering',v);quiet()}
    return v;
  }
  // Installerte skall har en fast preload.js. Nye kall går derfor gjennom lesing, skriving og kopiering med egne navn.
  const ikon=async p=>{if(!/^[a-z]:\\[^"<>|?*]+\.exe$/i.test(p)||!dev&&!fs.existsSync(p))return'';const i=await app.getFileIcon(p,{size:'large'});return i.isEmpty()?'':i.toDataURL()};
  // Ikonet til programmet snarveien i startmenyen peker på. Bare navnet kommer fra siden, og bare de to startmenyene ses gjennom.
  let startL=null;const startikon=async t=>{const n=String(t).trim().toLowerCase();if(!n||n.length>80)return'';
    if(!startL||Date.now()-startL.t>6e5){const M=new Map,gaa=async(d,dyp)=>{for(const e of await fs.promises.readdir(d,{withFileTypes:true}).catch(()=>[]))if(e.isDirectory()){if(dyp<4)await gaa(path.join(d,e.name),dyp+1)}else if(/\.lnk$/i.test(e.name)&&M.size<3000&&!M.has(e.name.slice(0,-4).toLowerCase()))M.set(e.name.slice(0,-4).toLowerCase(),path.join(d,e.name))};
      for(const d of win32?[path.join(app.getPath('appData'),'Microsoft','Windows','Start Menu','Programs'),path.join(process.env.ProgramData||'C:\\ProgramData','Microsoft','Windows','Start Menu','Programs')]:[path.join(HOME,'Start Menu')])await gaa(d,0);startL={t:Date.now(),M}}
    const f=startL.M.get(n);if(!f)return'';let mål='';if(win32)try{mål=shell.readShortcutLink(f).target||''}catch{}return mål&&await ikon(mål).catch(()=>'')||(i=>i.isEmpty()?'':i.toDataURL())(await app.getFileIcon(f,{size:'large'}))};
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
  // «<id>» gir det liggende bildet, «<id>/staa» det stående omslaget. Steam har brukt flere navn på de samme bildene.
  const STEAMBILDER={ligg:['library_header','header','library_hero'],staa:['library_600x900','library_capsule'],banner:['library_header','header'],scene:['library_hero']};
  const steambilde=async t=>{const m=/^(\d{1,20})(?:\/(staa|banner|scene))?$/.exec(t),s=await steammappe();if(!s||!m)return'';const id=m[1],slag=m[2]||'',staa=slag==='staa',rot=path.join(s,'appcache','librarycache'),egen=path.join(rot,id),F=[],maks=staa?600:1280,les=d=>{try{return fs.readdirSync(d,{withFileTypes:true})}catch{return[]}};
    for(const e of les(egen))if(e.isFile())F.push(path.join(egen,e.name));else if(e.isDirectory())for(const x of les(path.join(egen,e.name)))if(x.isFile())F.push(path.join(egen,e.name,x.name));
    for(const n of[...STEAMBILDER.ligg,...STEAMBILDER.staa])F.push(path.join(rot,`${id}_${n}.jpg`));
    let liten='';for(const n of slag?STEAMBILDER[slag]:[...STEAMBILDER.ligg,...STEAMBILDER.staa])for(const f of F.filter(f=>new RegExp(`^(${id}_)?${n}(_2x)?\\.(jpg|png)$`,'i').test(path.basename(f))).sort((a,b)=>/_2x/i.test(b)-/_2x/i.test(a)))try{if(fs.statSync(f).size>8e6)continue;const i=nativeImage.createFromPath(f);if(i.isEmpty())continue;const w=i.getSize().width,u='data:image/jpeg;base64,'+(w>maks?i.resize({width:maks,quality:'good'}):i).toJPEG(84).toString('base64');if(!slag&&/header$/.test(n)&&w<900){liten||=u;continue}return!slag&&STEAMBILDER.staa.includes(n)&&liten||u}catch{}
    return liten};
  // Det lille ikonet Steam selv viser i listen sin. Bare app-id med sifre, og bare fra mappen til Steam.
  const steamikon=async id=>{const s=/^\d{1,10}$/.test(id)&&await steammappe();if(!s)return'';const rot=path.join(s,'appcache','librarycache');let F=[];try{F=fs.readdirSync(path.join(rot,id)).filter(n=>/^[0-9a-f]{40}\.jpg$/.test(n)).map(n=>path.join(rot,id,n))}catch{}
    for(const f of[...F,path.join(rot,id+'_icon.jpg')])try{if(fs.statSync(f).size>2e5)continue;const b=fs.readFileSync(f);if(!nativeImage.createFromBuffer(b).isEmpty())return'data:image/jpeg;base64,'+b.toString('base64')}catch{}return''};
  // Steam-timene hentes med nøkkelen brukeren selv har laget, og bare når siden ber om det. Nøkkelen ligger kryptert utenfor datamappen: siden kan sette og slette den, men aldri lese den.
  const NOKKEL=path.join(DIR,'steam.bin'),API=dev&&process.env.ALTMULIG_STEAMAPI||'https://api.steampowered.com',harNokkel=()=>fs.existsSync(NOKKEL);
  const kryptert=(f,t)=>{if(!safeStorage.isEncryptionAvailable())throw Error('STEAM: kryptering');fs.writeFileSync(f+'.tmp',safeStorage.encryptString(t));fs.renameSync(f+'.tmp',f);return true};
  const settNokkel=k=>{if(k===''){fs.rmSync(NOKKEL,{force:true});fs.rmSync(SKONTO,{force:true});return true}if(!/^[0-9a-f]{32}$/i.test(k))throw Error('STEAM: form');return kryptert(NOKKEL,k)};
  const steamspor=async(vei,q)=>{let k;try{k=safeStorage.decryptString(fs.readFileSync(NOKKEL))}catch{throw Error('STEAM: mangler')}
    try{return await net.fetch(`${API}/${vei}/?${new URLSearchParams(q)}`,{headers:{'x-webapi-key':k},cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15e3)})}catch{throw Error('STEAM: nett')}};
  const steamkall=async(vei,q)=>{const r=await steamspor(vei,q);
    if(r.status===401||r.status===403)throw Error('STEAM: nokkel');if(!r.ok)throw Error('STEAM: svar');try{return(await r.json()).response||{}}catch{throw Error('STEAM: svar')}};
  // Svaret er {velg:[navn]} når PC-en har flere kontoer, ellers {spill:[[id, navn, minutter]]}. Konto-id-en sendes bare til Steam, og lagres bare når du slår på prestasjoner.
  const finnKonto=async valg=>{
    if(!harNokkel())throw Error('STEAM: mangler');let id;
    if(!valg||/^\d{1,2}$/.test(valg)){const s=await steammappe();let K=[];try{K=fs.readdirSync(path.join(s,'userdata'),{withFileTypes:true}).filter(e=>s&&e.isDirectory()&&/^[1-9]\d{0,9}$/.test(e.name)).map(e=>String(76561197960265728n+BigInt(e.name))).sort()}catch{}
      if(!K.length)throw Error('STEAM: konto');if(K.length>1&&!valg){const P=(await steamkall('ISteamUser/GetPlayerSummaries/v2',{steamids:K.slice(0,20).join()})).players||[];return{velg:K.slice(0,20).map((k,i)=>String(P.find(p=>p.steamid===k)?.personaname||`Account ${i+1}`).slice(0,60))}}id=K[+valg||0];if(!id)throw Error('STEAM: konto')}
    else{const m=/^(?:https:\/\/steamcommunity\.com\/(?:profiles\/(\d{17})|id\/([\w-]{2,64}))\/?|(\d{17}))$/.exec(valg);if(!m)throw Error('STEAM: lenke');id=m[1]||m[3]||(await steamkall('ISteamUser/ResolveVanityURL/v1',{vanityurl:m[2]})).steamid;if(!/^\d{17}$/.test(id||''))throw Error('STEAM: lenke')}
    return{id}};
  const steamtimer=async valg=>{const{velg,id}=await finnKonto(valg);if(velg)return JSON.stringify({velg});
    const g=(await steamkall('IPlayerService/GetOwnedGames/v1',{steamid:id,include_appinfo:1,include_played_free_games:1})).games;if(!Array.isArray(g))throw Error('STEAM: privat');
    return JSON.stringify({spill:g.filter(x=>x&&Number.isSafeInteger(x.appid)&&x.playtime_forever>0&&typeof x.name==='string').map(x=>[String(x.appid),x.name.slice(0,120),Math.round(x.playtime_forever)])})};
  // Prestasjoner og spillets egne tall. Konto-id-en ligger kryptert ved siden av nøkkelen, og siden får aldri se den. Uten den spør MAYA aldri Steam av seg selv.
  const SKONTO=path.join(DIR,'steamkonto.bin'),steamkonto=async valg=>{const{velg,id}=await finnKonto(valg.trim());if(velg)return JSON.stringify({velg});kryptert(SKONTO,id);return'{"ok":1}'};
  // Svaret er {ingen:1} når spillet ikke har noe, {nekt:1} når Steam ikke vil gi det ut, ellers {p:[[id, sekunder]], s:[[id, navn, forklaring, skjult, ikon]], n:[[id, navn]], t:[[id, tall]]}.
  const steampr=async t=>{const m=/^(\d{1,10})(\|s)?$/.exec(t);if(!m)throw Error('EINVAL: app');let id;try{id=safeStorage.decryptString(fs.readFileSync(SKONTO))}catch{throw Error('STEAM: konto')}
    const spør=async(vei,q)=>{const r=await steamspor(vei,q);if(r.status===401)throw Error('STEAM: nokkel');if(r.status===429||r.status>=500)throw Error('STEAM: svar');let j={};try{j=await r.json()}catch{}return{k:r.status,j}},s=(v,n)=>String(v??'').slice(0,n),L=a=>Array.isArray(a)?a:[],q={steamid:id,appid:m[1],l:'english'};
    const a=await spør('ISteamUserStats/GetPlayerAchievements/v1',q),p=a.j.playerstats;if(a.k===403)return'{"nekt":1}';const ut={p:L(p?.achievements).filter(x=>x?.achieved).slice(0,5e3).map(x=>[s(x.apiname,120),Number.isSafeInteger(x.unlocktime)?x.unlocktime:0])};
    if(m[2]){const g=(await spør('ISteamUserStats/GetSchemaForGame/v2',{appid:m[1],l:'english'})).j.game?.availableGameStats;ut.s=L(g?.achievements).slice(0,5e3).map(x=>[s(x.name,120),s(x.displayName,120),s(x.description,240),x.hidden?1:0,IKONVEI.test(x.icon)?x.icon:'']);ut.n=L(g?.stats).slice(0,500).map(x=>[s(x.name,120),s(x.displayName,80)]);if(!ut.s.length&&!ut.n.length)return'{"ingen":1}'}
    const u=await spør('ISteamUserStats/GetUserStatsForGame/v2',{steamid:id,appid:m[1]});ut.t=L(u.j.playerstats?.stats).filter(x=>Number.isFinite(x?.value)).slice(0,500).map(x=>[s(x.name,120),x.value]);return JSON.stringify(ut)};
  // Hvor langt du er kommet i mange spill på én gang: {appid: [klart, i alt]}. Hundre spill i hvert kall.
  const steamprsum=async t=>{const I=t.split(',').filter(a=>/^\d{1,10}$/.test(a)).slice(0,1000);let id;try{id=safeStorage.decryptString(fs.readFileSync(SKONTO))}catch{throw Error('STEAM: konto')}
    const ut={};for(let i=0;i<I.length;i+=100){const q={steamid:id,language:'english',max_achievements:1e4};I.slice(i,i+100).forEach((a,j)=>q[`appids[${j}]`]=a);const G=(await steamkall('IPlayerService/GetTopAchievementsForGames/v1',q)).games;for(const g of Array.isArray(G)?G:[])if(Number.isSafeInteger(g?.appid)&&g.total_achievements>0)ut[g.appid]=[Math.min(Array.isArray(g.achievements)?g.achievements.length:0,g.total_achievements),g.total_achievements]}return JSON.stringify(ut)};
  // Ikonene ligger på bildeserverne til Steam. De hentes én gang og ligger så i datamappen.
  const IKONVEI=/^https:\/\/(?:steamcdn-a\.akamaihd\.net|media\.steampowered\.com|(?:cdn|shared)\.[a-z]{3,12}\.steamstatic\.com)\/steamcommunity\/public\/images\/apps\/\d{1,10}\/([0-9a-f]{40})\.jpg$/,PRIKON=path.join(DIR,'prikoner');
  const prikon=async u=>{const h=IKONVEI.exec(u)?.[1];if(!h)return'';const f=path.join(PRIKON,h+'.jpg'),svar=b=>nativeImage.createFromBuffer(b).isEmpty()?'':'data:image/jpeg;base64,'+b.toString('base64');try{return svar(await fs.promises.readFile(f))}catch{}
    const r=await net.fetch(u,{headers:{'user-agent':'MAYA/'+bundle.v},redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15e3)});if(!r.ok)return'';const b=Buffer.from(await r.arrayBuffer());if(b.length>2e5||!svar(b))return'';await fs.promises.mkdir(PRIKON,{recursive:true});await fs.promises.writeFile(f,b);return svar(b)};
  // Det som hentes fra nettet når siden ber om det: gratis spill fra GamerPower og slippdatoer fra Wikidata og Steam. Uten informasjonskapsler, og bare til disse adressene.
  const nett=async(vert,vei)=>{const N=dev&&process.env.ALTMULIG_NETT;let r;try{r=await net.fetch(N?`${N}/${vert}${vei}`:`https://${vert}${vei}`,{headers:{'user-agent':'MAYA/'+bundle.v},cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15e3)})}catch{throw Error('NETT: nett')}if(!r.ok)throw Error('NETT: svar');return r};
  const nettJson=async(vert,vei)=>{const r=await nett(vert,vei);if(r.status===201)return[];try{return await r.json()}catch{throw Error('NETT: svar')}},tekst=(x,n=120)=>String(x??'').slice(0,n);
  const GP=new Map,gratis=async()=>{const L=await nettJson('www.gamerpower.com','/api/filter?platform=epic-games-store.steam&type=game');if(!Array.isArray(L))throw Error('NETT: svar');GP.clear();
    return JSON.stringify(L.filter(x=>x&&Number.isSafeInteger(x.id)).slice(0,60).map(x=>{try{const u=new URL(x.image);if(u.protocol==='https:'&&u.host==='www.gamerpower.com')GP.set(String(x.id),u.pathname)}catch{}return{id:String(x.id),n:tekst(x.title),u:tekst(x.open_giveaway_url,300),p:tekst(x.platforms),e:tekst(x.end_date,20),t:tekst(x.type,20)}}))};
  const gratisbilde=async id=>{if(!GP.has(id))return'';const b=Buffer.from(await(await nett('www.gamerpower.com',GP.get(id))).arrayBuffer()),i=b.length<4e6&&nativeImage.createFromBuffer(b);return!i||i.isEmpty()?'':'data:image/jpeg;base64,'+(i.getSize().width>480?i.resize({width:480,quality:'good'}):i).toJPEG(84).toString('base64')};
  // En dato er '2027-03-12', '2027-03', '2027-Q1', '2027' eller '' når den ikke er kjent. Kjenner kilden bare kvartalet, blir det aldri til en dag.
  const spilldato=c=>{const V=(c?.P577||[]).filter(x=>x.rank!=='deprecated'&&/^\+\d{4}-\d\d-\d\dT/.test(x.mainsnak?.datavalue?.value?.time)&&[9,10,11].includes(x.mainsnak.datavalue.value.precision)),B=V.filter(x=>x.rank==='preferred'),P=(B.length?B:V),W=P.filter(x=>(x.qualifiers?.P400||[]).some(q=>q.datavalue?.value?.id==='Q1406'));
    return(W.length?W:P).map(x=>x.mainsnak.datavalue.value).map(v=>v.time.slice(1,v.precision===9?5:v.precision===10?8:11)).sort((a,b)=>a.padEnd(10,'~')<b.padEnd(10,'~')?-1:1)[0]||''};
  const steamslipp=async ids=>{const q={ids:ids.map(i=>({appid:+i})),context:{language:'english',country_code:'NO'},data_request:{include_release:true}},M=new Map;for(const x of(await nettJson('api.steampowered.com','/IStoreBrowseService/GetItems/v1/?input_json='+encodeURIComponent(JSON.stringify(q)))).response?.store_items||[]){
    const r=x?.release||{},t=r.steam_release_date>0?new Date(r.steam_release_date*1e3):0,p=n=>String(n).padStart(2,'0'),u=t&&t.toISOString(),k=r.is_coming_soon?r.coming_soon_display:'date_full';
    if(x?.appid&&x.name)M.set(String(x.appid),{n:tekst(x.name),d:!t?'':k==='date_full'?`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`:k==='date_month'?u.slice(0,7):k==='date_quarter'?`${u.slice(0,4)}-Q${Math.floor(t.getUTCMonth()/3)+1}`:k==='date_year'?u.slice(0,4):''})}return M};
  const wiki=async q=>nettJson('www.wikidata.org','/w/api.php?'+new URLSearchParams({format:'json',...q})),wikihent=async(ids,props)=>(await wiki({action:'wbgetentities',ids:ids.join('|'),props,languages:'en'})).entities||{},steamid=e=>e?.claims?.P1733?.map(x=>String(x.mainsnak?.datavalue?.value||'')).find(x=>/^\d{1,10}$/.test(x))||'';
  const slippsok=async t=>{const s=/^https:\/\/store\.steampowered\.com\/app\/(\d{1,10})(?:[/?#]|$)/.exec(t);if(s){const x=(await steamslipp([s[1]])).get(s[1]);return JSON.stringify(x?[{...x,s:s[1],q:'',o:'On Steam'}]:[])}
    const I=((await wiki({action:'wbsearchentities',search:tekst(t,80),language:'en',limit:15})).search||[]).map(x=>x.id).filter(x=>/^Q\d+$/.test(x));if(!I.length)return'[]';const E=await wikihent(I,'claims|labels|descriptions');
    return JSON.stringify(I.map(q=>E[q]).filter(e=>e?.claims&&((e.claims.P31||[]).some(x=>x.mainsnak?.datavalue?.value?.id==='Q7889')||/\bvideo game\b/i.test(e.descriptions?.en?.value||'')&&!/series|franchise|character|soundtrack|company|developer|publisher|genre/i.test(e.descriptions.en.value))).slice(0,6).map(e=>({q:e.id,s:steamid(e),n:tekst(e.labels?.en?.value||e.id),o:tekst(e.descriptions?.en?.value),d:spilldato(e.claims)})))};
  // Wikidata først. Steam spørres bare om spill du følger, og bare når Wikidata ikke kjenner dagen. Et spill som ikke fikk svar, er ikke med i svaret.
  const slipp=async t=>{const L=JSON.parse(t).filter(x=>x&&(/^Q\d{1,12}$/.test(x.q)||/^\d{1,10}$/.test(x.s))).slice(0,50),U=new Map;let feil=0;const Q=L.filter(x=>/^Q\d+$/.test(x.q)).map(x=>x.q);
    if(Q.length)try{const E=await wikihent(Q,'claims');for(const q of Q)if(E[q]?.claims){const x=L.find(x=>x.q===q);U.set(x,{q,s:x.s||steamid(E[q]),d:spilldato(E[q].claims)})}}catch{feil++}
    const S=L.map(x=>[x,U.get(x)?.s||x.s]).filter(([x,s])=>/^\d{1,10}$/.test(s)&&(U.get(x)?.d||'').length<10);if(S.length)try{const M=await steamslipp([...new Set(S.map(x=>x[1]))]);for(const[x,s]of S){const y=M.get(s);if(y&&(y.d||!U.has(x)))U.set(x,{q:x.q||'',s,d:y.d})}}catch{feil++}
    if(feil&&!U.size)throw Error('NETT: nett');return JSON.stringify([...U.values()])};
  // Det butikksiden på Steam sier om ett spill: plassen utgiveren skriver, demo, type og en kort tekst. Spørres uten nøkkel, og bare id-en til spillet sendes.
  const steamvare=async id=>{if(!/^\d{1,10}$/.test(id))throw Error('EINVAL: app');const d=(await nettJson('store.steampowered.com',`/api/appdetails?appids=${id}&cc=no&l=english`))?.[id];if(!d?.success||!d.data)return'{}';const x=d.data,ren=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim(),krav=ren(x.pc_requirements?.minimum),m=/(?:Storage|Hard (?:Disk|Drive)(?: Space)?)\s*:\s*(\d+(?:[.,]\d+)?)\s*(TB|GB|MB)/i.exec(krav),v=m?+m[1].replace(',','.')*{TB:1e3,GB:1,MB:.001}[m[2].toUpperCase()]:0,demo=Array.isArray(x.demos)?String(x.demos[0]?.appid||''):'';
    return JSON.stringify({n:tekst(x.name),gb:v>0&&v<3e3?Math.round(v*10)/10:0,demo:/^\d{1,10}$/.test(demo)?demo:'',u:tekst(Array.isArray(x.developers)?x.developers[0]:'',80),j:(Array.isArray(x.genres)?x.genres:[]).slice(0,3).map(g=>tekst(g?.description,30)),k:tekst(ren(x.short_description),400),snart:x.release_date?.coming_soon?1:0})};
  // Bildet Steam har av et spill som ikke er på PC-en. Lagres, så det hentes bare én gang.
  const VAREB=path.join(DIR,'varebilder'),varebilde=async id=>{if(!/^\d{1,10}$/.test(id))throw Error('EINVAL: app');const f=path.join(VAREB,id+'.jpg'),svar=b=>nativeImage.createFromBuffer(b).isEmpty()?'':'data:image/jpeg;base64,'+b.toString('base64');try{return svar(await fs.promises.readFile(f))}catch{}
    const b=Buffer.from(await(await nett('shared.fastly.steamstatic.com',`/store_item_assets/steam/apps/${id}/header.jpg`)).arrayBuffer());if(b.length>4e6||!svar(b))return'';await fs.promises.mkdir(VAREB,{recursive:true});await fs.promises.writeFile(f,b).catch(()=>{});return svar(b)};
  // Ønskelisten, i rekkefølgen den har på Steam. Er den skjult, svarer Steam uten liste.
  const steamonske=async valg=>{const{velg,id}=await finnKonto(valg);if(velg)return JSON.stringify({velg});const L=(await steamkall('IWishlistService/GetWishlist/v1',{steamid:id})).items;if(!Array.isArray(L))throw Error('STEAM: privat');
    const A=L.filter(x=>Number.isSafeInteger(x?.appid)&&x.appid>0).sort((a,b)=>(a.priority||1e9)-(b.priority||1e9)).slice(0,1000).map(x=>String(x.appid)),M=new Map;for(let i=0;i<A.length;i+=100)for(const[k,v]of await steamslipp(A.slice(i,i+100)))M.set(k,v);return JSON.stringify({liste:A.filter(a=>M.has(a)).map(a=>[a,M.get(a).n,M.get(a).d]),alle:A.length})};
  // Alle spillene du eier, også dem du aldri har startet.
  const steameide=async valg=>{const{velg,id}=await finnKonto(valg);if(velg)return JSON.stringify({velg});const g=(await steamkall('IPlayerService/GetOwnedGames/v1',{steamid:id,include_appinfo:1,include_played_free_games:0})).games;if(!Array.isArray(g))throw Error('STEAM: privat');return JSON.stringify({spill:g.filter(x=>x&&Number.isSafeInteger(x.appid)&&typeof x.name==='string').map(x=>[String(x.appid),x.name.slice(0,120),Math.round(x.playtime_forever)||0,/^[0-9a-f]{40}$/.test(x.img_icon_url)?x.img_icon_url:''])})};
  // Skjermbildene leses bare fra disse mappene. Siden får en kort id, aldri stien, og ingenting slettes, flyttes eller endres.
  const LITE=path.join(DIR,'smaabilder'),BI=new Map,KN=new Map,ER=/\.(jpe?g|png|webp)$/i,lesMappe=d=>fs.promises.readdir(d,{withFileTypes:true}).catch(()=>[]);
  const MAPPER=`$ErrorActionPreference='SilentlyContinue'; $r=Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders'; $o=@{s=[string]$r.'{B7BEDE81-DF94-4682-A7D8-57A52620B86F}';c=[string]$r.'{EDC0FE71-98D8-4F4A-B920-C8DC133CB165}';g=@(Get-ChildItem 'HKCU:\\Software\\Cognosphere\\HYP','HKCU:\\Software\\miHoYo\\HYP' -Recurse | Where-Object { $_.PSChildName -match '^hk4e' } | ForEach-Object { [string]$_.GetValue('GameInstallPath') } | Where-Object { $_ })}; [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes((ConvertTo-Json -Compress -InputObject $o)))`;
  const mapper=()=>win32?new Promise(r=>{let t='';const c=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',MAPPER],{windowsHide:true});c.stdout.on('data',d=>t+=d);c.on('error',()=>r({}));c.on('close',()=>{try{r(JSON.parse(Buffer.from(t.trim(),'base64').toString('utf8')))}catch{r({})}})}):Promise.resolve({g:[path.join(HOME,'Genshin')]});
  // Tiden står i navnet på bilder fra Steam, Minecraft og Windows. Ellers brukes tiden filen sist ble endret.
  const navnetid=n=>{const m=/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)_\d+\.|(\d{4})-(\d\d)-(\d\d)[_ ](\d\d)[._]?(\d\d)[._]?(\d\d)/.exec(n);if(!m)return 0;const[Y,M,D,h,i,s]=(m[1]?m.slice(1,7):m.slice(7,13)).map(Number),t=new Date(Y,M-1,D,h,i,s);return Y>1999&&M<13&&D<32&&h<24&&t<=Date.now()+864e5?+t:0};
  const kopi=x=>!!x&&x.k!=='Windows'&&x.k!=='Game Bar';let leser;const skjermbilder=()=>leser||=(async()=>{
    const M=await mapper(),hjem=dev?HOME:'',bil=hjem?path.join(hjem,'Pictures'):app.getPath('pictures'),vid=hjem?path.join(hjem,'Videos'):app.getPath('videos'),roam=hjem?path.join(hjem,'AppData','Roaming'):app.getPath('appData'),st=await steammappe(),F=[],under=async d=>(await lesMappe(d)).filter(e=>e.isDirectory()).map(e=>path.join(d,e.name));
    if(st)for(const u of await under(path.join(st,'userdata')))if(/^\d+$/.test(path.basename(u)))for(const a of await under(path.join(u,'760','remote')))if(/^\d{1,20}$/.test(path.basename(a)))F.push(['Steam',path.join(a,'screenshots'),path.basename(a)]);
    F.push(['Minecraft',path.join(roam,'.minecraft','screenshots'),'']);for(const u of await under(path.join(roam,'Minecraft Bedrock','Users')))for(const x of await under(path.join(u,'games','com.mojang','Screenshots')))F.push(['Minecraft',x,'']);
    for(const g of[M.g||[]].flat())if(typeof g==='string'&&path.isAbsolute(g))F.push(['Genshin Impact',path.join(g,'ScreenShot'),'']);
    F.push(['Game Bar',M.c||path.join(vid,'Captures'),''],['Windows',M.s||path.join(bil,'Screenshots'),'']);
    const L=[],sett=new Set;for(const[k,d,a]of F){const N=(await lesMappe(d)).filter(e=>e.isFile()&&ER.test(e.name)).map(e=>e.name);for(let i=0;i<N.length;i+=64)await Promise.all(N.slice(i,i+64).map(async n=>{const p=path.join(d,n);if(sett.has(p))return;sett.add(p);
      let x=KN.get(p);if(!x||x.sky)try{const s=await fs.promises.stat(p);if(!s.size)return;x={p,k,h:a||(k==='Game Bar'?n.replace(ER,'').slice(0,120):''),t:navnetid(n)||Math.round(s.mtimeMs),b:s.size,sky:win32&&s.blocks===0,id:createHash('sha1').update(p+'|'+s.mtimeMs).digest('hex').slice(0,16)};KN.set(p,x)}catch{return}L.push(x)}))}
    for(const p of KN.keys())if(!sett.has(p))KN.delete(p);L.sort((a,b)=>b.t-a.t);BI.clear();for(const x of L.slice(0,2e4))BI.set(x.id,x);
    // En liten kopi blir borte når bildet er borte. Bilder fra Windows får aldri en kopi, for de kan være private.
    try{let N=await fs.promises.readdir(LITE);const bort=N.filter(n=>/^[0-9a-f]{16}\.jpg$/.test(n)&&!kopi(BI.get(n.slice(0,16))));for(const n of bort)await fs.promises.rm(path.join(LITE,n),{force:true});N=N.filter(n=>!bort.includes(n));if(N.length>4000){const T=await Promise.all(N.map(async n=>[(await fs.promises.stat(path.join(LITE,n))).mtimeMs,n]));for(const[,n]of T.sort((a,b)=>a[0]-b[0]).slice(0,N.length-3000))if(/^[0-9a-f]{16}\.jpg$/.test(n))await fs.promises.rm(path.join(LITE,n),{force:true})}}catch{}
    return JSON.stringify([...BI.values()].map(x=>[x.id,x.k,x.h,x.t,x.sky?1:0,x.b]))})().finally(()=>leser=null);
  // Små utgaver lages ett og ett når siden ber om dem. Et bilde som bare ligger i skyen, lastes ikke ned for dette.
  const litebilde=async id=>{const x=BI.get(id);if(!x)return'';const f=path.join(LITE,id+'.jpg'),u=b=>'data:image/jpeg;base64,'+b.toString('base64');try{return u(await fs.promises.readFile(f))}catch{}if(x.sky)return'';
    let i=null;if(win32)try{i=await nativeImage.createThumbnailFromPath(x.p,{width:640,height:640})}catch{}if(!i||i.isEmpty()||i.getSize().width<200){const s=await fs.promises.stat(x.p);if(s.size>6e7)return'';i=nativeImage.createFromBuffer(await fs.promises.readFile(x.p));if(i.isEmpty())return'';if(i.getSize().width>640)i=i.resize({width:640,quality:'good'})}
    const b=i.toJPEG(82);if(!kopi(x))return u(b);await fs.promises.mkdir(LITE,{recursive:true});await fs.promises.writeFile(f,b).catch(()=>{});return u(b)};
  // Favoritter, navn og skjulte bilder huskes på innholdet, så de følger bildet når filen flyttes eller får nytt navn. Et bilde i skyen lastes ikke ned for dette.
  const bildehash=async id=>{const x=BI.get(id);if(!x||x.sky||x.b>6e7)return'';return createHash('sha1').update(await fs.promises.readFile(x.p)).digest('hex').slice(0,20)};
  const bildeinfo=id=>{const x=BI.get(id);return x?JSON.stringify({n:path.basename(x.p),d:path.basename(path.dirname(x.p)),b:x.b}):''};
  // Ett bilde kopieres som bilde, flere som filer. Stiene går inn til PowerShell som data, aldri som en del av kommandoen.
  const kopierbilder=t=>new Promise((ja,nei)=>{const L=[...new Set(t.split('\n'))].slice(0,200).map(i=>BI.get(i)).filter(Boolean);if(!L.length)throw Error('ENOENT: no such picture');
    if(L.length===1||!win32){const i=nativeImage.createFromPath(L[0].p);if(!i.isEmpty())return clipboard.write([new ClipboardItem({'image/png':new Blob([i.toPNG()],{type:'image/png'})})]).then(()=>ja(true),nei);if(!win32)throw Error('EINVAL: picture')}
    const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-STA','-Command','$ErrorActionPreference="Stop";$b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim());$f=[string[]]@(([Text.Encoding]::UTF8.GetString($b)|ConvertFrom-Json)|ForEach-Object{[string]$_});Set-Clipboard -LiteralPath $f'],{windowsHide:true,stdio:['pipe','ignore','ignore']});
    p.on('error',nei);p.on('exit',k=>k?nei(Error('EIO: clipboard')):ja(true));p.stdin.on('error',()=>{});p.stdin.end(Buffer.from(JSON.stringify(L.map(x=>x.p)),'utf8').toString('base64'))});
  const stortbilde=async id=>{const x=BI.get(id);if(!x)return'';if((await fs.promises.stat(x.p)).size>6e7)return'';return`data:image/${/png$/i.test(x.p)?'png':/webp$/i.test(x.p)?'webp':'jpeg'};base64,`+(await fs.promises.readFile(x.p)).toString('base64')};
  /* Musikken Spotify deler med Windows, til linjen nederst. Et lite skript går bare mens siden spør, aldri mens et spill er foran, og ingenting av det lagres. */
  // PowerShell skiller ikke mellom store og små bokstaver: $M er listen fra Windows, så ingen annen variabel kan hete $m.
  const musikkKode=`$ErrorActionPreference="SilentlyContinue"; Add-Type -AssemblyName System.Runtime.WindowsRuntime; $ut=New-Object IO.StreamWriter([Console]::OpenStandardOutput(),(New-Object Text.UTF8Encoding $false)); $ut.AutoFlush=$true; $inn=New-Object IO.StreamReader([Console]::OpenStandardInput())
$as=@([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq "AsTask" -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -like "IAsyncOperation*1" })[0]
function Vent($op,$t){ $k=$as.MakeGenericMethod($t).Invoke($null,@($op)); if($k.Wait(3000)){ $k.Result } }
$tM=[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime]; $tE=[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties,Windows.Media.Control,ContentType=WindowsRuntime]; $tS=[Windows.Storage.Streams.IRandomAccessStreamWithContentType,Windows.Storage.Streams,ContentType=WindowsRuntime]
$tI=[Windows.Storage.Streams.IInputStream,Windows.Storage.Streams,ContentType=WindowsRuntime]; $strom=[System.IO.WindowsRuntimeStreamExtensions].GetMethod("AsStreamForRead",[type[]]@($tI))
$M=Vent ($tM::RequestAsync()) $tM; if(-not $M){ $ut.WriteLine('{"s":"nei"}'); exit }
$les=$inn.ReadLineAsync(); $sang=""; $prov=0; $bilde=""
while($true){
  $S=@($M.GetSessions() | Where-Object { $_.SourceAppUserModelId -match $env:MAYA_MUSIKK } | Sort-Object { [string]$_.GetPlaybackInfo().PlaybackStatus -ne "Playing" })[0]
  if(-not $S){ $sang=""; $ut.WriteLine('{"s":"ingen"}') } else {
    $i=$S.GetPlaybackInfo(); $e=Vent ($S.TryGetMediaPropertiesAsync()) $tE; $t=$S.GetTimelineProperties(); $spiller=([string]$i.PlaybackStatus -eq "Playing"); $p=($t.Position-$t.StartTime).TotalSeconds; $d=($t.EndTime-$t.StartTime).TotalSeconds
    if($spiller -and $t.LastUpdatedTime.Year -gt 2000){ $p+=([DateTimeOffset]::Now-$t.LastUpdatedTime).TotalSeconds }; if($d -gt 0){ $p=[Math]::Min($p,$d) }
    $ny=[string]$e.Title+[char]10+[string]$e.Artist; if($ny -ne $sang){ $sang=$ny; $prov=0; $bilde="" }; $o=@{ s=$(if($spiller){"spiller"}else{"pause"}); t=[string]$e.Title; a=[string]$e.Artist; p=[Math]::Round([Math]::Max(0,$p),1); d=[Math]::Round($d,1); k=@([bool]$i.Controls.IsPreviousEnabled,[bool]($i.Controls.IsPlayPauseToggleEnabled -or $i.Controls.IsPauseEnabled -or $i.Controls.IsPlayEnabled),[bool]$i.Controls.IsNextEnabled); id=[string]$S.SourceAppUserModelId }
    if(-not $bilde -and $prov -lt 4 -and $e.Thumbnail){ $prov++; $r=Vent ($e.Thumbnail.OpenReadAsync()) $tS; if($r){ $n=$strom.Invoke($null,@($r)); $minne=New-Object IO.MemoryStream; $n.CopyTo($minne); $n.Dispose(); if($minne.Length -and $minne.Length -lt 4000000){ $bilde="ja"; $o.b=[Convert]::ToBase64String($minne.ToArray()) } } }
    $ut.WriteLine(($o | ConvertTo-Json -Compress)) }
  if($les.Wait(1500)){ $c=$les.Result; if($c -eq $null){ exit }; if($S){ if($c -eq "toggle"){ [void](Vent ($S.TryTogglePlayPauseAsync()) ([bool])) } elseif($c -eq "next"){ [void](Vent ($S.TrySkipNextAsync()) ([bool])) } elseif($c -eq "previous"){ [void](Vent ($S.TrySkipPreviousAsync()) ([bool])) }; Start-Sleep -Milliseconds 250 }; $les=$inn.ReadLineAsync() } }`;
  let mus=null;const musSlutt=()=>{const m=mus;mus=null;if(m){clearInterval(m.vakt);m.p.kill()}};
  const musStart=()=>{
    const m={sett:Date.now(),siste:{s:'venter'},bilde:'',nr:0,buf:''};m.p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(musikkKode,'utf16le').toString('base64')],{windowsHide:true,stdio:['pipe','pipe','ignore'],env:{...process.env,MAYA_MUSIKK:dev&&process.env.ALTMULIG_MUSIKK||'(?i)spotify'}});
    m.p.stdin.on('error',()=>{});m.p.stdout.setEncoding('utf8');m.p.stdout.on('data',d=>{m.buf+=d;if(m.buf.length>1e7)m.buf='';for(let i;(i=m.buf.indexOf('\n'))>=0;){const l=m.buf.slice(0,i);m.buf=m.buf.slice(i+1);let o;try{o=JSON.parse(l)}catch{continue}
      if(o.t!==m.siste.t||o.a!==m.siste.a){m.bilde='';m.nr++}if(o.b){try{const b=nativeImage.createFromBuffer(Buffer.from(o.b,'base64')),{width:w,height:h}=b.getSize();if(w){m.bilde=(Math.max(w,h)>160?b.resize(w>=h?{width:160,quality:'good'}:{height:160,quality:'good'}):b).toDataURL();m.nr++}}catch{}delete o.b}m.siste={...o,nr:m.bilde?m.nr:0,at:Date.now()}}});
    const slutt=()=>{if(mus===m){clearInterval(m.vakt);m.dod=Date.now();m.siste={s:'nei'}}};m.p.on('error',slutt);m.p.on('exit',slutt);m.vakt=setInterval(()=>{if(Date.now()-m.sett>7e3||!win?.isVisible())musSlutt()},2e3);return mus=m};
  // Svaret er {s:'spiller'|'pause', t: sang, a: artist, p: sekund, d: lengde, k:[forrige, pause, neste], nr: bildet, at: når}, ellers {s:'venter'}, {s:'ingen'} eller {s:'nei'}.
  const musikk=()=>{if(!win32||spiller||!win?.isVisible()||win.isMinimized()){musSlutt();return'{"s":"ingen"}'}if(mus?.dod&&Date.now()-mus.dod>6e4)musSlutt();const m=mus||musStart();m.sett=Date.now();return JSON.stringify(m.siste)};
  const musikkTrykk=k=>{if(!['toggle','next','previous'].includes(k))throw Error('EINVAL: music');if(!mus||mus.dod||spiller)return false;mus.p.stdin.write(k+'\n');return true};
  // Lesingene siden kan be om, utenom vanlige filer.
  // Lukker ett spill, bare etter et trykk. Først pent, slik krysset gjør. Tvinges bare når tving er 1, som siden først spør om. Svarer 'borte', 'staar' eller 'nekt' etter høyst ti sekunder.
  // Prosessen må ha den samme filen som spillet. Et spill som kjører som administrator, viser ikke filen sin, og Windows lar oss da heller ikke lukke det.
  // Filen kommer fra Windows sin egen liste. .Path på en prosess ville ha åpnet spillet med rett til å lese minnet.
  const spillukkKode='$f=@{}; if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){Get-CimInstance Win32_Process -Property ProcessId,ExecutablePath|ForEach-Object{$f[[int]$_.ProcessId]=[string]$_.ExecutablePath}}else{Get-Process|ForEach-Object{$f[[int]$_.Id]=[string]$_.Path}}; $a=@(Get-Process|Where-Object{$_.ProcessName -eq $env:MAYA_LUKK -and ($f[[int]$_.Id] -eq $env:MAYA_STI -or (-not $f[[int]$_.Id] -and $env:MAYA_LUKK -notmatch "^javaw?$"))}); if(!$a.Count){"borte";exit}; $id=$a.Id; $nekt=$false; foreach($p in $a){try{if($env:MAYA_TVING -eq "1"){$p.Kill()}elseif($p.MainWindowHandle -ne 0){[void]$p.CloseMainWindow()}}catch{$nekt=$true}}; for($i=0;$i -lt 20;$i++){Start-Sleep -Milliseconds 500; if(!@(Get-Process -Id $id -ErrorAction SilentlyContinue).Count){"borte";exit}; if($nekt){break}}; if($nekt){"nekt"}else{"staar"}';
  const spillukk=t=>new Promise((ja,nei)=>{const{sti,tving}=JSON.parse(t),n=/^[a-z]:\\(?!windows\\)(?:[^\\/:*?"<>|\x00-\x1f]+\\)*([^\\/:*?"<>|\x00-\x1f]{1,80})\.exe$/i.exec(String(sti))?.[1];if(!n)throw Error('EINVAL: game');let ut='';
    const p=spawn(win32?'powershell.exe':process.env.ALTMULIG_PS||'pwsh',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(spillukkKode,'utf16le').toString('base64')],{windowsHide:true,env:{...process.env,MAYA_LUKK:n,MAYA_STI:sti,MAYA_TVING:tving===1?'1':''},stdio:['ignore','pipe','ignore']});p.stdout.on('data',d=>ut+=d);p.on('error',nei);p.on('close',()=>{ut=ut.trim();['borte','staar','nekt'].includes(ut)?ja(ut):nei(Error('EIO: '+ut.slice(0,80)))})});
  /* Åpner en økt i Claude Code eller Codex igjen, bare etter et trykk. Siden sender de tolv siste tegnene av id-en. Hele id-en og mappen leses her, fra loggen, og verken de eller tittelen går til siden. Mappen er arbeidsmappe for vinduet og aldri en del av kommandoen.
     Svarer 'ok', 'borte' (loggen er slettet), 'flyttet' (mappen finnes ikke), 'opptatt' (økta skrives til nå), 'uten' (programmet er ikke på PC-en) eller 'avbrutt'. */
  const AIMAPPE=k=>k==='c'?path.join(process.env.CLAUDE_CONFIG_DIR||path.join(HOME,'.claude'),'projects'):path.join(process.env.CODEX_HOME||path.join(HOME,'.codex'),'sessions'),erMappe=m=>{try{return(!win32||/^[a-z]:\\/i.test(m))&&fs.statSync(m).isDirectory()}catch{return false}};
  const aiLogg=async(k,hale)=>{const rot=AIMAPPE(k),re=new RegExp(`(?:^|-)([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-${hale})\\.jsonl$`),F=[];let L=[];try{if(k==='c')for(const m of await fs.promises.readdir(rot,{withFileTypes:true})){if(m.isDirectory())L.push(...(await fs.promises.readdir(path.join(rot,m.name))).map(n=>path.join(rot,m.name,n)))}else L=(await fs.promises.readdir(rot,{recursive:true})).map(n=>path.join(rot,n))}catch{}
    for(const f of L){const id=re.exec(path.basename(f))?.[1];if(id)try{F.push({f,id,t:(await fs.promises.stat(f)).mtimeMs})}catch{}}const x=F.sort((a,b)=>b.t-a.t)[0];if(!x)return null;
    const h=await fs.promises.open(x.f,'r');try{const b=Buffer.alloc(65536),{bytesRead:n}=await h.read(b,0,65536,0),m=/"cwd":"((?:[^"\\]|\\.)*)"/.exec(b.toString('utf8',0,n));try{x.mappe=m?JSON.parse(`"${m[1]}"`):''}catch{x.mappe=''}}finally{await h.close()}return x};
  const finnProgram=n=>{for(const d of[...(process.env.PATH||'').split(path.delimiter),path.join(HOME,'.local','bin'),...(process.env.APPDATA?[path.join(process.env.APPDATA,'npm')]:[])])if(path.isAbsolute(d))for(const e of win32?['.exe','.cmd']:[''])if(fs.existsSync(path.join(d,n+e)))return d;return''};
  const aiokt=async t=>{const m=/^([cx])([0-9a-f]{12})\|(fortsett|ny|mappe)(\|velg)?$/.exec(t);if(!m)throw Error('EINVAL: session');const x=await aiLogg(m[1],m[2]);if(!x)return'borte';let mappe=x.mappe;
    if(m[4]){const r=await dialog.showOpenDialog(win,{title:'Choose the folder',properties:['openDirectory']});if(r.canceled||!r.filePaths[0])return'avbrutt';mappe=r.filePaths[0]}if(!erMappe(mappe))return'flyttet';
    if(m[3]==='mappe')return await shell.openPath(mappe)?'flyttet':'ok';if(m[3]==='fortsett'&&Date.now()-x.t<12e4)return'opptatt';
    const n=m[1]==='c'?'claude':'codex',d=finnProgram(n);if(!d)return'uten';const K=[n,...(m[3]==='ny'?[]:m[1]==='c'?['--resume',x.id]:['resume',x.id])],env={...process.env,PATH:(process.env.PATH||'')+path.delimiter+d};
    // cmd ser ellers i arbeidsmappen før PATH, og da kunne en fil i et prosjekt fra nettet ha kjørt i stedet. Derfor full sti til cmd, og beskjed om å la mappen være. Det gjelder også det claude selv starter gjennom cmd.
    env.NoDefaultCurrentDirectoryInExePath='1';
    if(!win32){global.__aiokt={K,mappe};return'ok'}
    return new Promise((ja,nei)=>{const cmd=path.join(process.env.SystemRoot||'C:\\Windows','System32','cmd.exe'),p=spawn(cmd,['/d','/c','start','""',`"${cmd}"`,'/k',...K],{cwd:mappe,env,windowsHide:true,windowsVerbatimArguments:true,stdio:'ignore'});p.on('error',nei);p.on('close',k=>k?nei(Error('EIO: terminal')):ja('ok'))})};
  // En snarvei til ett spill, på skrivebordet eller i startmenyen. Steam og Epic får sin egen adresse, resten starter gjennom MAYA. Adressen lages her, aldri av siden, og en fil som finnes, byttes bare når siden sier «bytt».
  const snarvei=t=>{const o=JSON.parse(t),n=String(o.n||'').replace(/[\\/:*?"<>|\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().slice(0,80).replace(/[. ]+$/,''),id=String(o.id||'');if(!n||!id||id.length>200||!['skrivebord','start'].includes(o.hvor))throw Error('EINVAL: shortcut');
    const mappe=!win32?path.join(HOME,o.hvor==='start'?'Start Menu':'Desktop'):o.hvor==='start'?path.join(app.getPath('appData'),'Microsoft','Windows','Start Menu','Programs'):app.getPath('desktop'),u=/^\d{1,20}$/.test(o.steam||'')?'steam://rungameid/'+o.steam:/^[\w.-]+:[\w.-]+:[\w.-]+$/.test(o.epic||'')?`com.epicgames.launcher://apps/${o.epic.split(':').join('%3A')}?action=launch&silent=true`:'',f=path.join(mappe,n+(u?'.url':'.lnk')),har=fs.existsSync(f);if(har&&!o.bytt)return'finnes';
    let ikonfil='';const b=/^data:image\/png;base64,([\w+/=]{100,2000000})$/.exec(o.bilde||''),p=b&&Buffer.from(b[1],'base64');if(p&&p.readUInt32BE(0)===0x89504e47){const h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(p.length,14);h.writeUInt32LE(22,18);const d=path.join(DIR,'snarveier');fs.mkdirSync(d,{recursive:true});ikonfil=path.join(d,require('crypto').createHash('sha1').update(id).digest('hex').slice(0,16)+'.ico');fs.writeFileSync(ikonfil,Buffer.concat([h,p]))}
    if(u){const T=['[InternetShortcut]','URL='+u,...(ikonfil?['IconFile='+ikonfil,'IconIndex=0']:[]),''].join('\r\n');fs.writeFileSync(f,/^[\x00-\x7f]*$/.test(T)?T:Buffer.concat([Buffer.from([0xff,0xfe]),Buffer.from(T,'utf16le')]))}
    else if(!win32)fs.writeFileSync(f,'--spill='+encodeURIComponent(id));else if(!shell.writeShortcutLink(f,har?'replace':'create',{target:process.execPath,args:'--spill='+encodeURIComponent(id),description:`Start ${n}`,icon:ikonfil||process.execPath,iconIndex:0}))throw Error('EIO: shortcut');return'ok'};
  /* Minecraft Java: to små filer i hver verden, bare etter at det er slått på, og bare når verdenen er lukket. Alt åpnes for lesing, og filene med innlogging røres aldri. Siden får en id, aldri stien. */
  const MCVALG=path.join(DIR,'minecraft.json'),mcValg=()=>{try{const o=JSON.parse(fs.readFileSync(MCVALG,'utf8'));return{valgt:Array.isArray(o.valgt)?o.valgt.map(String):[],egne:Array.isArray(o.egne)?o.egne.filter(p=>typeof p==='string'&&path.isAbsolute(p)):[],paa:!!o.paa}}catch{return{valgt:[],egne:[],paa:false}}},mcLagre=o=>put(MCVALG,JSON.stringify(o));
  const mcId=t=>createHash('sha1').update(t.toLowerCase()).digest('hex').slice(0,12),mcFinnes=f=>fs.promises.stat(f).then(s=>s,()=>null),mcUnder=async d=>(await lesMappe(d)).filter(e=>e.isDirectory()||e.isSymbolicLink()).map(e=>e.name).slice(0,500);
  const mcVerdener=async saves=>{const R=[];for(const n of await mcUnder(saves)){const N=(await lesMappe(path.join(saves,n))).map(e=>e.name);if(['level.dat','session.lock','players','stats'].some(k=>N.includes(k)))R.push(n)}return R.slice(0,200)};
  // Kjente steder: spillmappen til Minecraft, og en mappe per oppsett hos de andre startprogrammene. Egne mapper godtas når de har saves i seg, eller når undermappene har det.
  const mcKilder=async()=>{
    const hjem=dev?HOME:app.getPath('home'),roam=dev?path.join(HOME,'AppData','Roaming'):app.getPath('appData'),R=[],sett=new Set,V=mcValg();
    const legg=async(n,saves,alltid)=>{const id=mcId(saves);if(sett.has(id))return;const v=await mcVerdener(saves);if(!v.length&&!alltid)return;sett.add(id);const kort=path.relative(hjem,saves);R.push({id,n,s:!kort||kort.startsWith('..')||path.isAbsolute(kort)?saves:kort,w:v.length,saves,v,borte:!await mcFinnes(saves)})};
    if(await mcFinnes(path.join(roam,'.minecraft')))await legg('Minecraft Launcher',path.join(roam,'.minecraft','saves'),true);
    for(const[n,d]of[['Prism',path.join(roam,'PrismLauncher','instances')],['Prism',path.join(hjem,'scoop','persist','prismlauncher','instances')],['Modrinth',path.join(roam,'ModrinthApp','profiles')],['Modrinth',path.join(roam,'com.modrinth.theseus','profiles')],['CurseForge',path.join(hjem,'curseforge','minecraft','Instances')],['ATLauncher',path.join(roam,'ATLauncher','instances')]]){
      if(!await mcFinnes(d))continue;const før=R.length;for(const i of await mcUnder(d))for(const u of['','.minecraft','minecraft'])await legg(`${n}, ${i}`,path.join(d,i,u,'saves'));if(R.length===før){const kort=path.relative(hjem,d);R.push({id:mcId(d),n,s:kort,w:0,saves:'',v:[],tom:1})}}
    for(const d of V.egne)await legg(path.basename(path.dirname(d))||d,d,true);
    return{R,V}};
  const mcEgne=async d=>{const har=async p=>await mcFinnes(path.join(p,'saves'))?path.join(p,'saves'):'';if(path.basename(d).toLowerCase()==='saves')return[d];if((await mcVerdener(d)).length)return[d];
    const R=[],s=await har(d);if(s)return[s];for(const a of await mcUnder(d)){const s=await har(path.join(d,a));if(s){R.push(s);continue}for(const b of['.minecraft','minecraft']){const s=await har(path.join(d,a,b));if(s)R.push(s)}}return R.slice(0,50)};
  const mcUt=({R,V})=>JSON.stringify(R.map(k=>({id:k.id,n:k.n,s:k.s,w:k.w,...(V.valgt.includes(k.id)?{v:1}:{}),...(k.borte?{borte:1}:{}),...(k.tom?{tom:1}:{})})));
  const MCF=/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\.json$/i,mcSum=(o,f=()=>true)=>o&&typeof o==='object'?Object.entries(o).reduce((a,[k,v])=>a+(Number.isFinite(v)&&v>0&&f(k)?v:0),0):0;
  const mcTopp=(o,f=k=>k)=>{const M=new Map;for(const[k,v]of Object.entries(o&&typeof o==='object'?o:{}))if(Number.isFinite(v)&&v>0){const n=f(k);if(n)M.set(n,(M.get(n)||0)+v)}return[...M].sort((a,b)=>b[1]-a[1]).slice(0,400)};
  // Låst betyr at verdenen er åpen. Vi leser én byte og prøver aldri å låse den selv.
  const mcLaast=async d=>{let h;try{h=await fs.promises.open(path.join(d,'session.lock'),'r');await h.read(Buffer.alloc(1),0,1,0);return false}catch(e){return['EBUSY','EPERM','EACCES'].includes(e.code)}finally{await h?.close().catch(()=>{})}};
  const mcFiler=async d=>{for(const m of[path.join('players','stats'),'stats']){const N=(await lesMappe(path.join(d,m))).filter(e=>e.isFile()&&MCF.test(e.name)).map(e=>e.name);if(N.length)return{m,N}}return null};
  const mcTall=async f=>{const s=await fs.promises.stat(f);if(s.size>5e6)throw Error('stor');return JSON.parse(await fs.promises.readFile(f,'utf8'))};
  let mcLeser;const mcLes=()=>mcLeser||=(async()=>{
    const K=await mcKilder(),paa=K.R.filter(k=>K.V.valgt.includes(k.id)),W=[],tell=new Map,borte=K.V.valgt.filter(id=>!K.R.some(k=>k.id===id&&!k.borte));if(!K.V.paa)throw Error('EPERM: off');
    for(const k of paa)for(const n of k.v){const d=path.join(k.saves,n),w={id:mcId(d),n,d};W.push(w);if(await mcLaast(d)){w.feil='apen';continue}w.F=await mcFiler(d);if(!w.F){w.feil='tom';continue}for(const u of w.F.N)tell.set(u,(tell.get(u)||0)+1)}
    // Har flere spilt i verdenen, er det den som går igjen i flest verdener. Id-en sendes aldri til siden.
    for(const w of W)if(w.F){w.u=[...w.F.N].sort((a,b)=>tell.get(b)-tell.get(a)||a.localeCompare(b))[0];w.f=path.join(w.d,w.F.m,w.u);w.s=await mcFinnes(w.f)}
    if(W.some(w=>w.s))await new Promise(r=>setTimeout(r,2000));
    for(const w of W)if(w.F)try{const s=await fs.promises.stat(w.f);if(!w.s||s.size!==w.s.size||s.mtimeMs!==w.s.mtimeMs){w.feil='apen';continue}w.t=Math.round(s.mtimeMs);const j=await mcTall(w.f),S=j?.stats;if(!S||typeof S!=='object'){w.feil=j&&typeof j==='object'&&Object.keys(j).some(k=>/^stat\./.test(k))?'gammel':'feil';continue}
        const C=S['minecraft:custom']||{},c=k=>Number.isFinite(C['minecraft:'+k])?C['minecraft:'+k]:0;
        w.tall={b:mcSum(S['minecraft:mined']),m:c('mob_kills'),d:c('deaths'),r:mcSum(C,k=>k.endsWith('_one_cm')),h:c('jump'),f:c('fish_caught'),a:c('animals_bred'),l:mcSum(S['minecraft:crafted']),t:c('play_time')||c('play_one_minute')};
        w.g={b:mcTopp(S['minecraft:mined']),m:mcTopp(S['minecraft:killed']),r:mcTopp(C,k=>k.endsWith('_one_cm')?k.slice(0,-7):''),l:mcTopp(S['minecraft:crafted']),d:mcTopp(S['minecraft:killed_by'])};
        // Den første datoen i filen, også fra oppskrifter og det som ikke er ferdig, er den samme så lenge verdenen finnes. Den skiller en ny verden fra en gammel med samme navn.
        w.f1=0;w.m=Math.round((await fs.promises.stat(w.d).catch(()=>null))?.birthtimeMs)||0;const dato=v=>Object.values(v?.criteria||{}).map(x=>+new Date(String(x).replace(/^(\S+) (\S+) ([+-]\d\d)(\d\d)$/,'$1T$2$3:$4'))).filter(x=>x>0);
        w.adv=[];try{const A=await mcTall(path.join(w.d,w.F.m.replace(/stats$/,'advancements'),w.u));for(const[k,v]of Object.entries(A)){if(!v||typeof v!=='object')continue;const T=dato(v);for(const x of T)if(!w.f1||x<w.f1)w.f1=x;if(v.done===true&&!/(^|[:/])recipes\//.test(k))w.adv.push([k.slice(0,120),T.length?Math.max(...T):0])}}catch{}
      }catch{w.feil='feil'}
    return JSON.stringify({v:W.map(({id,n,t,tall,g,adv,feil,f1,m})=>feil?{id,n,feil}:{id,n,t,tall,g,adv,f:f1,m}),borte})})().finally(()=>mcLeser=null);
  const minecraft=async t=>{
    if(t==='paa')return mcValg().paa?'1':'';if(t==='finn')return mcUt(await mcKilder());if(t==='les')return mcLes();
    if(t==='mappe'){const r=await dialog.showOpenDialog(win,{title:'Choose the folder with your worlds',properties:['openDirectory']});if(r.canceled||!r.filePaths[0])return'';const E=await mcEgne(r.filePaths[0]);if(!E.length)return'{"ingen":1}';const V=mcValg();V.egne=[...new Set([...V.egne,...E])].slice(-60);V.valgt=[...new Set([...V.valgt,...E.map(mcId)])];mcLagre(V);return mcUt(await mcKilder())}
    throw Error('EINVAL: minecraft')};
  // Tom tekst slår av og glemmer mappene. Ellers en liste med id-er fra mcKilder.
  const settMinecraft=d=>{if(d===''){fs.rmSync(MCVALG,{force:true});return true}const L=JSON.parse(d);if(!Array.isArray(L)||L.length>200||!L.every(x=>/^[0-9a-f]{12}$/.test(x)))throw Error('EINVAL: minecraft');mcLagre({...mcValg(),valgt:L,paa:true});return true};
  const LES={'minecraft:':minecraft,'snarvei:':snarvei,'musikk:':musikk,'musikkbilde:':()=>mus?.bilde||'','steamkonto:':steamkonto,'steamauto:':()=>harNokkel()&&fs.existsSync(SKONTO)?'1':'','steampr:':steampr,'steamprsum:':steamprsum,'steamvare:':steamvare,'varebilde:':varebilde,'steamonske:':steamonske,'steameide:':steameide,'prikon:':prikon,'steamikon:':steamikon,'startikon:':startikon,'spillukk:':spillukk,'aiokt:':aiokt,'skadet:':()=>JSON.stringify(fs.readdirSync(DATA).filter(n=>/^data-(skadet|ulest)-\d+\.json$/.test(n))),'gratis:':gratis,'gratisbilde:':gratisbilde,'slippsok:':t=>slippsok(t.trim()),'slipp:':slipp,'skjermbilder:':skjermbilder,'litebilde:':litebilde,'bildehash:':bildehash,'bildeinfo:':bildeinfo,'stortbilde:':stortbilde,'startspill:':()=>{const s=vent;vent='';return s},'auto:':()=>state.auto===false?'0':'1','diskkopier:':async d=>String((await mineKopier(diskMappe(d))).length),'synlig:':()=>win?.isVisible()&&!win.isMinimized()?win.isFocused()?'2':'1':'0','hjemdisk:':()=>/^[a-z]:/i.exec(DATA)?.[0].toUpperCase()||'C:'},lesNy=p=>{const k=Object.keys(LES).find(k=>p.startsWith(k));return k&&(()=>LES[k](p.slice(k.length)))};
  const ned=()=>{const D=dev?path.join(HOME,'Downloads'):app.getPath('downloads');fs.mkdirSync(D,{recursive:true});return D};
  // Ber vinduet til ett program om å lukke seg, slik krysset gjør, så det kan spørre om å lagre. Bare et navn slipper inn, aldri en kommando, og programmet tvinges aldri.
  const lukk=n=>new Promise((ja,nei)=>{if(!/^[\w .+()&-]{1,60}$/.test(n))throw Error('EINVAL: name');const kode='Get-Process|Where-Object{$_.ProcessName -eq $env:MAYA_LUKK -and $_.MainWindowHandle -ne 0}|ForEach-Object{[void]$_.CloseMainWindow()}';
    const p=spawn(win32?'powershell.exe':process.env.ALTMULIG_PS||'pwsh',['-NoProfile','-NonInteractive','-Command',kode],{windowsHide:true,stdio:'ignore',env:{...process.env,MAYA_LUKK:n}});p.on('error',nei);p.on('exit',()=>ja())});
  // Varsler med knapper. Siden sender bare tekst, og svaret går tilbake som nummeret på knappen. Bildene er spillets eget ikon og bildet Steam har på PC-en.
  app.setName('MAYA'); // ellers lager Electron en egen snarvei med det gamle navnet i Start-menyen for å få vise varsler
  let varsel=null;const VB=path.join(DIR,'varselbilder'),xml=t=>String(t).replace(/[^\t\n\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),varselSvar=(id,a,v='')=>side('varsel',JSON.stringify({id,a,v}));
  const varselfil=async(navn,data)=>{const m=/^data:image\/(png|jpeg);base64,(.+)$/.exec(data);if(!m)return'';fs.mkdirSync(VB,{recursive:true});const f=path.join(VB,createHash('sha1').update(navn+m[2].length).digest('hex').slice(0,16)+(m[1]==='png'?'.png':'.jpg'));if(!fs.existsSync(f))await fs.promises.writeFile(f,Buffer.from(m[2],'base64'));return f};
  const toast=(o,ikonfil,bilde)=>`<toast><visual><binding template="ToastGeneric"><text>${xml(o.T)}</text><text>${xml(o.s)}</text>${ikonfil?`<image placement="appLogoOverride" src="${xml(ikonfil)}"/>`:''}${bilde?`<image placement="hero" src="${xml(bilde)}"/>`:''}</binding></visual>${o.v.length||o.k.length?`<actions>${o.v.length?`<input id="valg" type="selection" ${o.d>=0?`defaultInput="${o.d}"`:'placeHolderContent="Choose a tag"'}>${o.v.map((t,i)=>`<selection id="${i}" content="${xml(t)}"/>`).join('')}</input>`:''}${o.k.map((t,i)=>`<action activationType="foreground" arguments="type=action&amp;action=${i}&amp;tag=${o.id}" content="${xml(t)}"/>`).join('')}</actions>`:''}</toast>`;
  const varselBort=()=>{const n=varsel;varsel=null;try{n?.close()}catch{}};
  const visVarsel=async t=>{const x=JSON.parse(t),kort=(a,n)=>String(a??'').slice(0,n),liste=(a,n)=>(Array.isArray(a)?a:[]).slice(0,n).map(y=>kort(y,40)).filter(Boolean),o={id:String(x.id),T:kort(x.T,120),s:kort(x.s,240),v:liste(x.v,5),k:liste(x.k,3),d:Number.isInteger(x.d)?x.d:-1};if(!/^[a-z]{1,12}$/.test(o.id))throw Error('EINVAL: notice');if(spiller)return false;
    let I='',B='';try{I=x.p?await varselfil(kort(x.p,400),await ikon(String(x.p))):'';B=/^\d{1,20}$/.test(x.b)?await varselfil('b'+x.b,await steambilde(String(x.b))):''}catch{}if(spiller)return false;
    varselBort();const X=toast(o,I,B),n=varsel=new Notification(win32?{id:o.id,title:o.T,body:o.s,toastXml:X}:{title:o.T,body:o.s,icon});if(dev)global.__varsel={xml:X,svar:varselSvar};n.on('click',()=>varselSvar(o.id,-1));n.on('failed',(e,f)=>console.error('varsel',f));n.show();setTimeout(nyttNavn,5e3);return true};
  if(win32)Notification.handleActivation?.(d=>{const m=/(?:^|&)action=(\d)&tag=([a-z]{1,12})$/.exec(d.arguments||'');if(d.type==='action'&&m)varselSvar(m[2],+m[1],String(d.userInputs?.valg??''))});
  // Tallet på MAYA på oppgavelinjen, og i teksten på ikonet ved klokka.
  let ulest='',tips='';const tipset=()=>tray?.setToolTip('MAYA: '+tips+(ulest?`. ${ulest} new`:''));
  const settTall=t=>{const m=/^(\d\+?)\|(data:image\/png;base64,[\w+/]+=*)$/.exec(t);if(t&&(!m||t.length>2e4))throw Error('EINVAL: badge');ulest=m?m[1]:'';tipset();if(win32)win.setOverlayIcon(m?nativeImage.createFromDataURL(m[2]):null,m?`${m[1]} new notifications`:'');return true};
  // Henter fram vinduet til ett program, som når du trykker på det i oppgavelinjen. Er vinduet borte, sier vi fra.
  const hopp=n=>new Promise((ja,nei)=>{if(!/^[\w .+()&-]{1,60}$/.test(n))throw Error('EINVAL: name');const hent='$p=@(Get-Process|Where-Object{$_.ProcessName -eq $env:MAYA_HOPP -and $_.MainWindowHandle -ne 0})[0];if(-not $p){exit 3};$w=Add-Type -PassThru -Name Hopp -Namespace Maya -MemberDefinition "[DllImport(`"user32.dll`")]public static extern bool SetForegroundWindow(IntPtr h);[DllImport(`"user32.dll`")]public static extern bool IsIconic(IntPtr h);[DllImport(`"user32.dll`")]public static extern bool ShowWindowAsync(IntPtr h,int n);";$h=$p.MainWindowHandle;if($w::IsIconic($h)){[void]$w::ShowWindowAsync($h,9)};[void]$w::SetForegroundWindow($h)';
    const p=spawn(win32?'powershell.exe':process.env.ALTMULIG_PS||'pwsh',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(hent,'utf16le').toString('base64')],{windowsHide:true,stdio:'ignore',env:{...process.env,MAYA_HOPP:n}});p.on('error',nei);p.on('exit',k=>k?nei(Error('ENOENT: window')):ja(true))});
  // Spillene du spilte sist, i menyen på oppgavelinjen. Har du fjernet et av dem der, legges det ikke inn igjen.
  const spilliste=t=>{const L=JSON.parse(t).filter(x=>x&&typeof x.id==='string'&&x.id.length<200&&typeof x.n==='string'&&x.n);if(!win32)return true;const bort=new Set((app.getJumpListSettings().removedItems||[]).map(x=>x.args)),items=L.map(x=>({type:'task',title:x.n.slice(0,80),description:`Start ${x.n.slice(0,80)}`,program:process.execPath,args:'--spill='+encodeURIComponent(x.id),iconPath:/^[a-z]:\\[^"<>|?*]+\.exe$/i.test(x.p)&&fs.existsSync(x.p)?x.p:process.execPath,iconIndex:0})).filter(x=>!bort.has(x.args)).slice(0,5);
    if(!items.length){app.setJumpList(null);return true}if(app.setJumpList([{type:'custom',name:'Your games',items}])!=='ok')app.setJumpList([{type:'tasks',items}]);return true};
  // Daglig kopi på en disk du har valgt. De sju siste beholdes, og bare filer MAYA selv har laget, byttes ut.
  // Navnet på filen har en merkelapp for denne installasjonen, så kopier fra en annen PC aldri byttes ut eller slettes.
  const inst=()=>{if(!/^[0-9a-f]{6}$/.test(state.inst)){state.inst=require('crypto').randomBytes(3).toString('hex');saveState()}return state.inst};
  const diskMappe=d=>{if(!/^[a-z]:$/i.test(d))throw Error('EINVAL: disk');if(dev)return path.join(HOME,'disk-'+d[0]);if(!fs.existsSync(d+'\\'))throw Error('ENOENT: disk');return path.join(d+'\\','MAYA backup')};
  const mineKopier=async(M,tmp)=>(await fs.promises.readdir(M).catch(e=>{if(e.code==='ENOENT'&&!dev)return[];throw e})).filter(x=>new RegExp(`^MAYA \\d{4}-\\d\\d-\\d\\d ${inst()}\\.json${tmp?'\\.tmp':''}$`).test(x)).sort();
  const slettDiskkopier=async d=>{const M=diskMappe(d);for(const n of[...await mineKopier(M),...await mineKopier(M,true)])await fs.promises.rm(path.join(M,n),{force:true});return true};
  const diskkopi=async d=>{const M=diskMappe(d),n=new Date,f=path.join(M,`MAYA ${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')} ${inst()}.json`);
    await fs.promises.mkdir(M,{recursive:true});for(const g of await mineKopier(M,true))await fs.promises.rm(path.join(M,g),{force:true});await fs.promises.copyFile(path.join(DATA,'data.json'),f+'.tmp');await fs.promises.rename(f+'.tmp',f);
    for(const g of(await mineKopier(M)).slice(0,-7))await fs.promises.rm(path.join(M,g),{force:true});return true};
  const special=(p,d)=>{
    if(p==='gjem:'){win.hide();return true}
    if(p==='pause:'){pause=['0','1'].includes(d)?d:'';menu();return true}
    if(p==='panel:'){const[k,h,g]=JSON.parse(d);if(lite&&!lite.isDestroyed())lite.webContents.executeJavaScript(`vis(${JSON.stringify(String(k))},${JSON.stringify(String(h))},${+g||0})`).catch(()=>{});return true}
    if(p==='tast:'){const[t,s]=String(d).split('|');if(t&&!TASTER.includes(t))throw Error('EINVAL: tast');tast=t;tastSpill=s==='1';if(!tastReg())throw Error('TAST: opptatt');return true}
    if(p==='musikk:')return musikkTrykk(String(d));
    if(p==='minecraft:')return settMinecraft(String(d));
    if(p==='spiller:'){spiller=d==='1';spillApent=spiller||d==='2';if(spiller){varselBort();musSlutt()}tastReg();if(!spillApent){quiet();if(Math.abs(Date.now()-asked)>5*MIN)sjekk()}return true}
    if(p==='lagret:'){lagret=d==='1';return true}
    if(p==='auto:'){state.auto=d!=='0';saveState();if(state.auto)quiet();return true}
    if(p==='spilliste:')return spilliste(String(d));
    if(p==='diskkopi:')return diskkopi(String(d));if(p==='slett-diskkopier:')return slettDiskkopier(String(d));
    if(p==='lukk:')return lukk(String(d));if(p==='varsel:')return visVarsel(String(d));if(p==='varselbort:'){varselBort();return true}if(p==='tall:')return settTall(String(d));
    if(p==='hopp:')return hopp(String(d));
    if(String(p).startsWith('bilde:')){const n=p.slice(6),m=/^data:image\/png;base64,([\w+/]+=*)$/.exec(d);if(!m||d.length>2e7||!/^[^\\/:*?"<>|\x00-\x1f]{1,80}$/.test(n))throw Error('EPERM: images only');const f=path.join(ned(),`Card ${n}.png`);fs.writeFileSync(f,Buffer.from(m[1],'base64'));shell.showItemInFolder(f);return true}
    if(p==='tema:'){if(!TEMA.includes(d))throw Error('EPERM: unknown theme');state.tema=d;saveState();nativeTheme.themeSource=d;return true}
    if(p==='tekst:'){if(!Object.hasOwn(STR,d))throw Error('EPERM: unknown size');state.tekst=d;saveState();storrelse();return true}
    if(p==='steamauto:'){if(d!=='')throw Error('EINVAL');fs.rmSync(SKONTO,{force:true});return true}
    if(p==='steamnokkel:')return settNokkel(String(d));
    if(p==='kopierbilder:')return kopierbilder(String(d));
    if(p==='visbilde:'){const x=BI.get(String(d));if(!x)throw Error('ENOENT: no such picture');shell.showItemInFolder(x.p);return true}
    if(p==='slett-kopier:'){fs.rmSync(LITE,{recursive:true,force:true});fs.rmSync(VB,{recursive:true,force:true});fs.rmSync(PRIKON,{recursive:true,force:true});fs.rmSync(VAREB,{recursive:true,force:true});for(const n of fs.readdirSync(DATA))if(/^data-(for-|kopi|skadet-|ulest-).*\.json$/.test(n))fs.rmSync(path.join(DATA,n));return true}
    return null};
  const eksport=a=>{const d=new Date,n=`MAYA ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    // En kopi du har fra før, skrives aldri over.
    for(let i=1;;i++){const f=path.join(ned(),`${n}${i>1?` (${i})`:''}.json`);try{fs.copyFileSync(safe(a),f,fs.constants.COPYFILE_EXCL)}catch(e){if(e.code==='EEXIST'&&i<1e3)continue;throw e}shell.showItemInFolder(f);return true}};
  // Tvinger dataene ned på disken før filen får sitt endelige navn, så et strømbrudd ikke gir en fil med nuller.
  const skriv=async(f,d)=>{const h=await fs.promises.open(f,'w');try{await h.writeFile(d);await h.sync()}finally{await h.close()}};
  const api={
    ready(){if(bundle===first)confirm();else{clearTimeout(watch);state.ok=bundle.v;state.trying=null;state.tries=0;saveState()}return true},login:v=>v===undefined||v===null?login():setLogin(v),check,apply:()=>apply(true),show,
    tray:t=>{tips=String(t).slice(0,60);tipset()},note:b=>{const n=new Notification({title:'MAYA',body:String(b).slice(0,300),icon});n.on('click',show);n.show()},dir:()=>shell.openPath(DATA),
    read:p=>p==='nyheter:'?JSON.stringify(next?.news||[]):lesNy(String(p))?lesNy(String(p))():String(p).startsWith('ikon:')?ikon(p.slice(5)):String(p).startsWith('storikon:')?storikon(p.slice(9)):String(p).startsWith('steambilde:')?steambilde(p.slice(11)):p==='steamnokkel:'?(harNokkel()?'1':''):String(p).startsWith('steamtimer:')?steamtimer(p.slice(11).trim()):fs.promises.readFile(safe(p),'utf8'),write:(p,d)=>special(p,d)??skriv(safe(p,1),String(d)),copy:(a,b)=>b==='nedlastinger:'?eksport(a):fs.promises.copyFile(safe(a),safe(b,1)),rename:(a,b)=>fs.promises.rename(safe(a,1),safe(b,1)),
    spawn(id,c,a){
      if(c==='powershell.exe'){ // bare appens eget måleskript, aldri tekst fra siden
        const p=spawn(win32?'powershell.exe':process.env.ALTMULIG_PS||'pwsh',['-NoProfile','-NonInteractive','-Command',bundle.files['maling.txt']],{windowsHide:true});kids.set(id,p);p.stdout.setEncoding('utf8');p.stderr.setEncoding('utf8');
        p.stdout.on('data',d=>send('barn',id,'data',d));p.stderr.on('data',d=>send('barn',id,'feil',d));p.on('error',e=>send('barn',id,'error',{message:e.message}));p.on('exit',()=>{kids.delete(id);send('barn',id,'exit',0)});return}
      const u=String(a?.[a.length-1]||'');
      // Butikkene starter sine egne spill. Bare disse adressene slipper gjennom, med id-er og ingenting annet.
      if(c==='rundll32.exe'&&/^(steam:\/\/(?:rungameid|validate)\/\d{1,20}|steam:\/\/nav\/games\/details\/\d{1,20}|ms-settings:appsfeatures-app\?[\w.-]{3,120}|com\.epicgames\.launcher:\/\/apps\/[\w.-]+%3A[\w.-]+%3A[\w.-]+\?action=launch&silent=true)$/.test(u))return shell.openExternal(u);
      if(c==='rundll32.exe'&&/^https?:\/\/[^\s"]+$/i.test(u))return shell.openExternal(u);
      if(c==='explorer.exe'&&/^(shell:AppsFolder\\[^"]+|[a-z]:\\[^"<>|?*]*)$/i.test(u)){const p=spawn('explorer.exe',[u],{detached:true,stdio:'ignore'});p.on('error',e=>send('barn',id,'error',{message:e.message}));p.unref();return}
      throw Error('EPERM: not allowed');
    },
    kill(id){kids.get(id)?.kill();kids.delete(id)}};
  const own=e=>e.sender===win?.webContents&&e.senderFrame?.url.startsWith('app://alt/');
  ipcMain.on('info',e=>{e.returnValue=own(e)?{v:bundle.v,news:bundle.news||[],platform:dev?'win32':process.platform,packaged:!dev}:{}});
  ipcMain.handle('kall',async(e,n,...a)=>{try{if(!own(e)||!Object.hasOwn(api,n))throw Error('EPERM: unknown call');const r=await api[n](...a);return{ok:r&&typeof r==='object'?true:r}}catch(x){return{err:x.message}}});
  app.whenReady().then(()=>{
    const CSP="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src app:; img-src data:; connect-src 'none'";
    protocol.handle('app',r=>{const n=new URL(r.url).pathname.slice(1)||'index.html';if(n==='lite.html')return new Response(liteSide(),{headers:{'content-type':'text/html; charset=utf-8','content-security-policy':CSP}});if(n==='index.html')return new Response(bundle.files[n],{headers:{'content-type':'text/html; charset=utf-8','content-security-policy':CSP}});
      if(n==='geist.woff2')return new Response(Buffer.from(bundle.files[n],'base64'),{headers:{'content-type':'font/woff2'}});return new Response('',{status:404})});
    // Uten dette henter den innebygde stavekontrollen en ordliste fra Google. Appen skal bare snakke med GitHub.
    session.defaultSession.setSpellCheckerLanguages([]);session.defaultSession.setSpellCheckerEnabled(false);
    win=new BrowserWindow({width:1400,height:940,minWidth:420,minHeight:440,show:false,icon,title:'MAYA',autoHideMenuBar:true,backgroundColor:strip().color,titleBarStyle:'hidden',titleBarOverlay:knapper(),webPreferences:{preload:path.join(base,'preload.js'),sandbox:true,contextIsolation:true,backgroundThrottling:false}});
    win.removeMenu();win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return{action:'deny'}});win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('app://alt/'))e.preventDefault()});
    win.webContents.on('render-process-gone',()=>{if(!quitting){killAll();setTimeout(()=>win.reload(),1500)}});win.webContents.on('did-start-navigation',e=>{if(e.isMainFrame&&!e.isSameDocument)killAll()});
    win.on('close',e=>{if(quitting)return;e.preventDefault();win.hide();if(!state.told){state.told=true;saveState();api.note('Tracking continues. You’ll find the app next to the clock in the bottom right.')}quiet()});win.on('blur',quiet);win.on('query-session-end',()=>flush()); // Windows slås av: siden lagrer, og ingenting stoppes hvis du ombestemmer deg
    win.on('focus',sjekk);
    if(!process.argv.includes('--skjult')&&!vent)win.once('ready-to-show',show);
    win.webContents.on('did-finish-load',storrelse);win.loadURL('app://alt/index.html');tray=new Tray(icon.resize({width:32,height:32}));tray.setToolTip('MAYA');tray.on('click',liteBytt);tray.on('double-click',()=>{liteLukk();liteBes=false;show()});menu();setTimeout(nyttNavn,5e3);
    setTimeout(check,dev?1500:2e4);setInterval(sjekk,5*MIN);
  });
};
