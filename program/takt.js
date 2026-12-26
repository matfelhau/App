// Maaler om noe spilletid forsvinner naar prosessoren er helt opptatt. Bruk: node takt.js <ingen|normal|hoy>
const{spawn}=require('child_process'),os=require('os'),fs=require('fs'),last=process.argv[2]||'ingen',SEK=+process.argv[3]||100;
const naa=JSON.parse(fs.readFileSync(__dirname+'/src/bundle.json')).files['maling.txt'],SENK="try{ (Get-Process -Id $PID).PriorityClass='BelowNormal' }catch{};";
if(!naa.includes(SENK))throw Error('fant ikke linjen om prioritet');
const VAR={naa,normal:naa.replace(SENK,''),over:naa.replace("'BelowNormal'","'AboveNormal'")},vent=ms=>new Promise(r=>setTimeout(r,ms));
async function prov(ps){
  const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',ps],{windowsHide:true}),t=[];let buf='';p.stdout.setEncoding('utf8');
  p.stdout.on('data',d=>{buf+=d;const L=buf.split('\n');buf=L.pop();for(const l of L)try{if(JSON.parse(Buffer.from(l.trim(),'base64')).k==='t')t.push(Date.now())}catch{}});
  for(let i=0;i<600&&!t.length;i++)await vent(100); // vent til maalingen er i gang
  const B=[];if(last!=='ingen')for(let i=0;i<os.cpus().length*2;i++){const b=spawn(process.execPath,['-e','while(1);'],{windowsHide:true});if(last==='hoy')try{os.setPriority(b.pid,os.constants.priority.PRIORITY_HIGH)}catch{}B.push(b)}
  await vent(5000);const a=Date.now();await vent(SEK*1000);const e=Date.now();B.forEach(b=>b.kill());
  const x=t.filter(v=>v>=a&&v<=e),punkt=[a,...x,e],gap=punkt.slice(1).map((v,i)=>v-punkt[i]);
  // Appen regner hoeyst 12 sekunder mellom to maalinger, akkurat som i seen().
  const r={maalinger:x.length,lengst_s:+(Math.max(...gap)/1000).toFixed(1),talt_pst:+(100*gap.reduce((s,g)=>s+Math.min(g,12e3),0)/(e-a)).toFixed(1)};p.kill();await vent(3000);return r}
(async()=>{try{os.setPriority(process.pid,os.constants.priority.PRIORITY_HIGHEST)}catch{}
  const ut={};for(let r=0;r<2;r++)for(const n in VAR)(ut[n]||=[]).push(await prov(VAR[n]));console.log(`::notice title=Takt ${last}::${JSON.stringify(ut)}`);process.exit()})();
