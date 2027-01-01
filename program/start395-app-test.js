// Bare på GitHub. Tiden omfatter start av prosessen og Playwright, ikke oppretting av prøvefiler.
if(process.env.GITHUB_ACTIONS!=='true')throw Error('Kjøres bare på GitHub');
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{_electron}=require('playwright');
const H=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'start395-')),D=path.join(H,'AppData','Local','AltMulig','app');
async function prøve(){
  const L=[path.join(H,'.claude','projects','test'),path.join(H,'.codex','sessions','2027','01','01')];
  for(const d of [D,...L])fs.mkdirSync(d,{recursive:true});
  const apps={};
  for(let i=0;i<2000;i++){
    const id='00000000-0000-4000-8000-'+String(i).padStart(12,'0'),cwd='D:/Test';
    fs.writeFileSync(path.join(L[i%2],id+'.jsonl'),JSON.stringify(i%2?{type:'session_meta',payload:{id,cwd}}:{type:'user',sessionId:id,cwd,message:{content:'Hei'}})+'\n');
    apps['Test '+i]={c:'Spill'}
  }
  fs.writeFileSync(path.join(D,'data.json'),JSON.stringify({v:1,imported:true,days:{},sess:[],apps}));
  const env={...process.env,ALTMULIG_HOME:H,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'};
  const executablePath=path.join(__dirname,'node_modules/electron/dist/electron.exe'),args=['--no-sandbox',path.join(__dirname,'src/main.js')];
  const t=performance.now(),app=await _electron.launch({executablePath,args,env});
  try{
    const p=await app.firstWindow();
    await require('node:timers/promises').setTimeout(0);
    for(let i=0;i<300&&!await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().some(w=>w.isVisible()));i++)await new Promise(r=>setTimeout(r,50));
    a.ok(await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().some(w=>w.isVisible())));
    console.log('Synlig etter ms',Math.round(performance.now()-t));await p.waitForSelector('h1');
    const ny=require('node:child_process').spawn(executablePath,args,{env,timeout:15000,stdio:'ignore'});
    const [kode,signal]=await require('node:events').once(ny,'exit');a.equal(signal,null);a.equal(kode,0);
    a.ok(!p.isClosed());a.ok(JSON.parse(fs.readFileSync(path.join(D,'data.json'))).apps['Test 1999'])
  }finally{await app.close()}
}
prøve().catch(e=>{console.error(e);process.exitCode=1});
