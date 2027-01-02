// node side/alle.js [--changed] [--jobs N] [--del 2/6] [--dato 2027-02-28] [navn ...]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync,spawn}=require('node:child_process');
const rot=path.dirname(__dirname),win=process.platform==='win32',start=Date.now();
// Prøvene legger siden i mappen for midlertidige filer. Skriften til MAYA ligger klar ved siden av, så teksten er like bred her som i appen, på alle maskiner.
const BASE=fs.mkdtempSync(path.join(os.tmpdir(),'alle-')),TMP=path.join(BASE,'t');
for(const m of[BASE,TMP]){const til=path.join(m,'program/src/web');fs.mkdirSync(til,{recursive:true});fs.copyFileSync(path.join(rot,'program/src/web/geist.woff2'),path.join(til,'geist.woff2'))}
process.on('exit',()=>{try{fs.rmSync(BASE,{recursive:true,force:true,maxRetries:3})}catch{}});
const tid=t=>((Date.now()-t)/1000).toFixed(1)+' s';
function velg(){
  const ord=[];let endret=false,del=null,jobber=Math.max(1,Math.min(4,os.availableParallelism()-1));
  for(let i=2;i<process.argv.length;i++){
    const s=process.argv[i];
    if(s==='--changed')endret=true;
    else if(s==='--jobs'){
      jobber=Number(process.argv[++i]);if(!Number.isSafeInteger(jobber)||jobber<1)throw Error('--jobs trenger et positivt heltall');
    }else if(s==='--del'){
      del=/^(\d+)\/(\d+)$/.exec(process.argv[++i])?.slice(1).map(Number);if(!del||!del[0]||del[0]>del[1])throw Error('--del trenger for eksempel 2/6');
    }else if(s==='--dato'){
      const d=process.argv[++i];if(!/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(d))throw Error('--dato trenger for eksempel 2027-02-28');
      process.env.PROVEDATO=d;process.env.NODE_OPTIONS=`${process.env.NODE_OPTIONS||''} --require ${JSON.stringify(path.join(__dirname,'provedato.js').replaceAll('\\','/'))}`.trim()
    }else if(s.startsWith('-'))throw Error('Ukjent valg '+s);
    else ord.push(s.toLowerCase());
  }
  const git=(...a)=>execFileSync('git',a,{cwd:rot,encoding:'utf8'}).split('\0').filter(Boolean);
  const navn=endret?[...git('diff','--name-only','-z','origin/main'),...git('ls-files','--others','--exclude-standard','-z')].map(f=>path.basename(f)):[];
  const filer=fs.readdirSync(__dirname).filter(f=>f==='test.js'||f.endsWith('-test.js')).filter(f=>{
    if(endret&&['deler-test.js','sprak-test.js'].includes(f))return true;
    if(ord.length&&!ord.some(o=>f.toLowerCase().includes(o)))return false;
    if(!endret)return true;
    const tekst=fs.readFileSync(path.join(__dirname,f),'utf8');
    return navn.some(n=>f===n||f===path.parse(n).name+'-test.js'||tekst.includes(n));
  }).filter((_,i)=>!del||i%del[1]===del[0]-1);
  if(!filer.length)throw Error('Ingen prøver traff');
  return {jobber,filer};
}
function prøv(f){
  return new Promise(ferdig=>{
    const t=Date.now(),p=spawn(process.execPath,[path.join(__dirname,f)],{cwd:rot,env:{...process.env,TMPDIR:TMP,TEMP:TMP,TMP},detached:!win,stdio:['ignore','pipe','pipe']});
    let ut='',stopp=false,vakt,sist=0;
    for(const r of [p.stdout,p.stderr])r.setEncoding('utf8').on('data',s=>{ut+=s;if(!stopp)vent()});
    p.on('error',e=>ut+=e.message);
    // En prøve som henger, sier ingenting. En lang prøve på en treg maskin sier fra underveis, og får gå videre i høyst 25 minutter.
    const vent=()=>{const nå=Date.now();if(sist&&nå-sist<1000)return;sist=nå;clearTimeout(vakt);vakt=setTimeout(stans,Math.min(win?600000:360000,1500000-(nå-t)))};
    const stans=()=>{
      stopp=true;
      try{if(win)execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore'});else process.kill(-p.pid,'SIGKILL')}catch{p.kill('SIGKILL')}
    };
    vent();
    p.on('close',kode=>{
      clearTimeout(vakt);
      const feil=!ut.trim()||/^\s*FAIL\b|^\s*(?:\d+\s+ok[,.: ]+)?[1-9]\d*\s+(?:feil|failed)\b|^\s*feil:\s*[1-9]/im.test(ut);
      const hopp=kode===77&&!feil&&/^HOPPET OVER: [^\r\n]*\S/m.test(ut);
      const resultat=stopp?'TIDSGRENSE':hopp?'HOPPET OVER':feil||kode!==0?'FEIL':'OK';
      console.log(f,resultat,tid(t));
      if(resultat!=='OK')console.log(ut.trim()||'(ingen utskrift)');
      ferdig(resultat);
    });
  });
}
async function alle(){
  const {jobber,filer}=velg(),kø=[...filer],igjen=[],over=[],hopp=[],ustabile=[];
  execFileSync(win?'python':'python3',['side/build.py'],{cwd:rot,stdio:'inherit'});
  await Promise.all(Array.from({length:Math.min(jobber,kø.length)},async()=>{
    while(kø.length){
      const f=kø.shift(),r=await prøv(f);
      if(r==='FEIL')igjen.push(f);
      if(r==='TIDSGRENSE')over.push(f);
      if(r==='HOPPET OVER')hopp.push(f)
    }
  }));
  if(igjen.length)console.log('Nytt forsøk, én om gangen');
  for(const f of igjen)if(await prøv(f)==='OK')ustabile.push(f);
  console.log(filer.length,'filer på',tid(start),'- første runde:',filer.length-igjen.length-over.length-hopp.length,'grønne,',igjen.length,'røde,',over.length,'over tiden,',hopp.length,'hoppet over');
  if(ustabile.length)console.log('Bestod alene:',ustabile.join(', '));
  if(igjen.length||over.length)process.exitCode=1
}
alle().catch(e=>{console.error(e.message);process.exitCode=1});
