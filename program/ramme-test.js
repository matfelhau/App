// Vet MAYA når et spill dekker hele vinduet? Leser rammen med måleskriptet og regner med koden fra core.js. Kjøres på Windows: npx electron ramme-test.js
const{app,BrowserWindow,screen}=require('electron'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log(`::${c?'notice':'error'}::${c?'ok':'FEIL'} ${n} ${x}`)},vent=ms=>new Promise(r=>setTimeout(r,ms));
process.on('unhandledRejection',e=>{console.log('::error::prøven stoppet '+e?.stack);process.exit(1)});
const core=fs.readFileSync(path.join(__dirname,'src','core.js'),'utf8').replace(/\r/g,''),i=core.indexOf('let ramme=null;'),kode=core.slice(i,core.indexOf('\n  const musikk=async',i));
const sm=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replace(/\r\n/g,'\n'),mi=sm.indexOf('const PS='),PS=eval(sm.slice(mi+9,sm.indexOf(';\nfunction take',mi)));
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{
  const maya=new BrowserWindow({width:900,height:600,x:40,y:40,title:'maya'}),D=screen.getPrimaryDisplay();let siste=null,n=0,u='';
  const F=new Function('win','screen',`let spiller=true;${kode};return{settRamme,dekket,spill:v=>{spiller=v}}`)(maya,screen),q=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',PS],{env:{...process.env,ALTMULIG_MUS:path.join(app.getPath('temp'),'mus.txt')}});
  q.stdout.setEncoding('utf8');q.stdout.on('data',d=>{u+=d;for(let i;(i=u.indexOf('\n'))>=0;u=u.slice(i+1))try{const o=JSON.parse(Buffer.from(u.slice(0,i),'base64'));if(o.k==='e')console.log('::error::skriptet '+o.m);if(o.k==='t'){siste=o;n++}}catch{}});
  const les=async()=>{const m=n;for(let i=0;i<120&&n<m+2;i++)await vent(250);if(siste?.rm)F.settRamme(siste.rm.join());return JSON.stringify({rm:siste?.rm,n:siste?.n,maya:maya.getBounds(),d:D.bounds,s:D.scaleFactor})};
  for(let i=0;i<240&&!n;i++)await vent(250);ok('måleskriptet sender rammen',Array.isArray(siste?.rm)&&siste.rm.length===4,JSON.stringify(siste));
  const spill=new BrowserWindow({...D.bounds,frame:false,title:'spill'});const frem=async()=>{spill.show();spill.focus();spill.moveTop();await vent(700)};
  spill.setBounds(D.bounds);await frem();let t=await les();ok('et spill over hele skjermen dekker MAYA',!maya.isFocused()&&F.dekket(),t);
  ok('MAYA sier selv at det er synlig, så rammen trengs',maya.isVisible());F.spill(false);ok('uten spill spørres det som før',!F.dekket());F.spill(true);
  maya.maximize();await vent(500);await frem();t=await les();ok('også når MAYA er maksimert',F.dekket(),t);maya.unmaximize();await vent(500);
  spill.setBounds({x:D.bounds.x+300,y:D.bounds.y+200,width:500,height:350});await frem();t=await les();ok('et spill i et lite vindu dekker ikke',!F.dekket(),t);
  spill.setBounds(D.bounds);await frem();await les();maya.show();maya.focus();maya.moveTop();await vent(700);ok('går du til MAYA, er det synlig med en gang',!maya.isFocused()||!F.dekket(),String(maya.isFocused()));
  for(const x of['','1,2','a,b,c,d'])F.settRamme(x);await frem();ok('tull i rammen dekker aldri',!F.dekket());
  q.kill();app.exit(feil?1:0)});
