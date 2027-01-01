// Prosjekter der mappen er borte fra PC-en, i den ekte appen med ekte mapper: ute av listen på Ideas, og tilbake når mappen er tilbake. Ingenting slettes.
// Bruk: node idemapper-app-test.js (Windows) eller xvfb-run -a node idemapper-app-test.js. Krever at pakk.js er kjørt.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path'),win32=process.platform==='win32';
let feil=0,ant=0;const ok=(n,c,x='')=>{ant++;if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':typeof x==='string'?x:JSON.stringify(x))},vent=ms=>new Promise(r=>setTimeout(r,ms));
const H=fs.mkdtempSync(path.join(require('os').tmpdir(),'idemapper æ-')),D=path.join(H,'AppData','Local','AltMulig'),d=new Date(),dag=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,naa=Date.now();
fs.mkdirSync(D+'/app',{recursive:true});fs.writeFileSync(H+'/pwsh.sh','#!/bin/sh\nsleep 999\n');fs.chmodSync(H+'/pwsh.sh',0o755);
const id=n=>'c'+String(n).padStart(12,'0'),P={Alfa:[1],Beta:[2],Tree:[3,4],Moved:[5],Flyttet:[6]},m=(...n)=>path.join(H,'Prosjekter',...n),ak={},husk={};
for(const[w,N]of Object.entries(P))for(const n of N){ak[id(n)]=['c',w,naa-n*6e4-6e4,naa-n*6e4];husk[id(n)]=[m(w),naa-n*6e4]}
// Tree: den nyeste økten gikk i et arbeidstre som er slettet. Moved: husket på det gamle stedet, men loggen vet hvor mappen ligger nå.
husk[id(3)][0]=m('Tree','.claude','worktrees','x');fs.mkdirSync(m('Tree'),{recursive:true});fs.mkdirSync(m('Alfa','.maya','ideas'),{recursive:true});fs.writeFileSync(m('Alfa','.maya','ideas','one.json'),JSON.stringify({title:'A quiet idea'}));fs.mkdirSync(m('Moved here'));
const L=path.join(H,'.claude','projects','moved');fs.mkdirSync(L,{recursive:true});fs.writeFileSync(path.join(L,'00000000-0000-4000-8000-'+id(5).slice(1)+'.jsonl'),JSON.stringify({type:'user',cwd:m('Moved here'),message:{role:'user',content:'Hi'}})+'\n');
fs.writeFileSync(path.join(L,'00000000-0000-4000-8000-'+id(6).slice(1)+'.jsonl'),JSON.stringify({type:'user',cwd:m('Flyttet'),message:{role:'user',content:'Hi'}})+'\n'+['src/a.js','b.html'].map(f=>JSON.stringify({type:'assistant',message:{role:'assistant',content:[{type:'tool_use',name:'Write',input:{file_path:path.join(m('Flyttet'),f),content:'x'}}]}})).join('\n')+'\n');
// Et prosjekt der noe jobber akkurat nå, står på Projects uansett. Økten her er en time gammel.
fs.utimesSync(path.join(L,'00000000-0000-4000-8000-'+id(6).slice(1)+'.jsonl'),naa/1e3-3600,naa/1e3-3600);
fs.writeFileSync(D+'/app/data.json',JSON.stringify({v:1,imported:true,days:{[dag]:{a:{Claude:30},h:Array(24).fill(0),ai:Object.keys(ak),ak}},sess:[],apps:{Claude:{c:'AI'}},aipro:Object.fromEntries(Object.values(ak).map(x=>[x[1],{p:1}]))}));fs.writeFileSync(D+'/aimapper.json',JSON.stringify(husk));
(async()=>{
  const a=await _electron.launch({executablePath:__dirname+'/node_modules/electron/dist/electron'+(win32?'.exe':''),args:['--no-sandbox',__dirname+'/src/main.js'],env:{...process.env,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_HOME:H,...(win32?{}:{ALTMULIG_PS:H+'/pwsh.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'}}),p=await a.firstWindow();p.on('pageerror',e=>ok('sidefeil',false,e.message));await p.waitForSelector('h1');
  if(await p.evaluate(()=>document.getElementById('dlg').open))await p.evaluate(()=>document.getElementById('dlg').close());
  const N=()=>p.evaluate(()=>[...document.querySelectorAll('.aprk>b')].map(e=>e.textContent).sort().join()),til=async(v,s=40)=>{for(let j=0;j<s*2;j++){if(await N()===v)return true;await vent(500)}return false};
  await p.evaluate(()=>{location.hash='ai'});await p.click('[data-do=aifane][data-id=aipro]');
  ok('bare de med en mappe som finnes',await til('Alfa,Moved,Tree'),await N());
  const st=async n=>{await p.click(`.aprk:has-text("${n}")`);await p.click('[data-do=pjsfane][data-id=ideer]');await p.locator('.iqr').filter({hasText:/A quiet idea|No ideas yet|has moved/}).first().waitFor();const t=await p.evaluate(()=>document.querySelector('.iqr').textContent);await p.click('#nav [data-id=aipro]');return t};
  for(const n of['Tree','Moved','Alfa']){const t=await st(n);ok(n+' kan brukes',!/has moved/.test(t)&&(n==="Alfa"?/A quiet idea/:/Give me ideas/).test(t),t)}
  if(process.env.BILDER)await p.screenshot({path:process.env.BILDER+'/idemapper.png'});
  fs.renameSync(m('Alfa'),m('Gjemt'));ok('borte når mappen er borte',await til('Moved,Tree'),await N());ok('aldri «has moved»',!/has moved/.test(await p.evaluate(()=>document.querySelector('#main').textContent)));
  fs.mkdirSync(m('Beta'));fs.renameSync(m('Gjemt'),m('Alfa'));ok('tilbake av seg selv, også den som aldri var der',await til('Alfa,Beta,Moved,Tree'),await N());ok('idéen er der',/A quiet idea/.test(await st('Alfa')));
  // Flyttet inn i en annen mappe: funnet på filene, uten at du gjør noe.
  fs.mkdirSync(m('Samlet','Flyttet','src'),{recursive:true});fs.writeFileSync(m('Samlet','Flyttet','src','a.js'),'x');fs.writeFileSync(m('Samlet','Flyttet','b.html'),'x');
  const lagret=()=>{try{return JSON.parse(fs.readFileSync(D+'/aiflytt.json','utf8'))}catch{return[]}};
  ok('ikke lett etter på nytt med en gang',!lagret().length);
  const q=await p.evaluate(async i=>{const d=await claude.use('desktop');return[await d.fs.readFile('idemapper:'+i),await d.fs.readFile('aiokt:'+i+'|glem')]},id(6));ok('fortsatt borte, og ingenting å angre',q[0]==='[""]'&&q[1]==='feil',q);
  await a.evaluate((x,v)=>{global.__velg=v},m('Samlet','Flyttet'));const v=await p.evaluate(async i=>{const d=await claude.use('desktop'),R=[];for(const k of['aiokt:'+i+'|husk|velg','idemapper:'+i,'aiokt:'+i+'|glem','idemapper:'+i])R.push(await d.fs.readFile(k));return R},id(6));ok('mappen du velger, huskes, og kan angres',v[0]==='ok'&&v[1]===`["${id(6)}"]`&&v[2]==='ok'&&v[3]==='[""]',v);
  // To mapper med samme navn, og Undo på et nytt valg av mappe.
  fs.mkdirSync(m('To','Dobbel'),{recursive:true});fs.mkdirSync(m('Dobbel'));fs.mkdirSync(m('Annet','Flyttet'),{recursive:true});const HF=D+'/aimapper.json',hk=JSON.parse(fs.readFileSync(HF,'utf8'));hk[id(7)]=[m('Dobbel'),naa];hk[id(8)]=[m('To','Dobbel'),naa-1e3];fs.writeFileSync(HF,JSON.stringify(hk));
  const do2=await p.evaluate(async([a,b])=>{const d=await claude.use('desktop'),l=x=>d.fs.readFile(x).then(JSON.parse);return[await l('aidoble:'+a+','+b+';'+a),await l('idemapper:'+a+','+b)]},[id(7),id(8)]);ok('to mapper med samme navn: stien til den som brukes',do2[0][0]===m('Dobbel')&&do2[0][1]===''&&do2[1][0]===id(7),do2);
  const les=k=>p.evaluate(async k=>(await claude.use('desktop')).fs.readFile(k),k),velgM=async(...n)=>{await a.evaluate((x,v)=>{global.__velg=v},m(...n));return les('aiokt:'+id(6)+'|husk|velg')},hvor=()=>lagret().find(x=>x[0]===m('Flyttet'))?.[1];
  await velgM('Samlet','Flyttet');await velgM('Annet','Flyttet');const f1=hvor();await les('aiokt:'+id(6)+'|glem');ok('Undo setter tilbake mappen du hadde før',f1===m('Annet','Flyttet')&&hvor()===m('Samlet','Flyttet'),[f1,hvor()]);await les('aiokt:'+id(6)+'|glem');ok('og enda en gang tar den bort',hvor()===undefined,hvor());
  ok('MAYA har ikke rørt mappene',fs.readdirSync(m('Beta')).length===0&&fs.readdirSync(m('Alfa')).join()==='.maya'&&fs.readdirSync(m('Alfa','.maya')).join()==='ideas'&&fs.readdirSync(m('Tree')).length===0,fs.readdirSync(m('Alfa')));
  const pr=a.process(),ferdig=new Promise(r=>pr.once('exit',r));a.evaluate(({app})=>app.quit()).catch(()=>{});await Promise.race([ferdig,vent(15e3).then(()=>pr.kill())]);const o=JSON.parse(fs.readFileSync(D+'/app/data.json','utf8'));ok('timene og øktene er lagret som før, og ingenting er tatt bort',Object.keys(o.days[dag].ak).length===6&&!o.aibort,o.days[dag]?.ak);
  try{fs.rmSync(H,{recursive:true,force:true})}catch{}console.log(ant-feil+' ok '+feil+' feil');process.exit(feil?1:0)})();
