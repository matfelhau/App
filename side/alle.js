// node side/alle.js [--changed] [--jobs N] [navn ...]
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync,spawn}=require('node:child_process');
const rot=path.dirname(__dirname),win=process.platform==='win32',start=Date.now();
const tid=t=>((Date.now()-t)/1000).toFixed(1)+' s';
function velg(){
  const ord=[];let endret=false,jobber=Math.max(1,Math.min(4,os.availableParallelism()-1));
  for(let i=2;i<process.argv.length;i++){
    const s=process.argv[i];
    if(s==='--changed')endret=true;
    else if(s==='--jobs'){
      jobber=Number(process.argv[++i]);if(!Number.isSafeInteger(jobber)||jobber<1)throw Error('--jobs trenger et positivt heltall');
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
  });
  if(!filer.length)throw Error('Ingen prøver traff');
  return {jobber,filer};
}
function prøv(f){
  return new Promise(ferdig=>{
    const t=Date.now(),p=spawn(process.execPath,[path.join(__dirname,f)],{cwd:rot,detached:!win,stdio:['ignore','pipe','pipe']});
    let ut='',stopp=false;
    for(const r of [p.stdout,p.stderr])r.setEncoding('utf8').on('data',s=>ut+=s);
    p.on('error',e=>ut+=e.message);
    const vakt=setTimeout(()=>{
      stopp=true;
      try{if(win)execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore'});else process.kill(-p.pid,'SIGKILL')}catch{p.kill('SIGKILL')}
    },180000);
    p.on('close',kode=>{
      clearTimeout(vakt);
      const feil=stopp||kode!==0||!ut.trim()||/^\s*FAIL\b|^\s*(?:\d+\s+ok[,.: ]+)?[1-9]\d*\s+(?:feil|failed)\b|^\s*feil:\s*[1-9]/im.test(ut);
      console.log(f,stopp?'TIDSGRENSE':feil?'FEIL':'OK',tid(t));
      if(feil)console.log(ut.trim()||'(ingen utskrift)');
      ferdig(!feil);
    });
  });
}
async function alle(){
  const {jobber,filer}=velg(),kø=[...filer],igjen=[],ustabile=[],feil=[];
  execFileSync(win?'python':'python3',['side/build.py'],{cwd:rot,stdio:'inherit'});
  await Promise.all(Array.from({length:Math.min(jobber,kø.length)},async()=>{
    while(kø.length){const f=kø.shift();if(!await prøv(f))igjen.push(f)}
  }));
  if(igjen.length)console.log('Nytt forsøk, én om gangen');
  for(const f of igjen)(await prøv(f)?ustabile:feil).push(f);
  console.log(filer.length,'filer på',tid(start),'-',filer.length-igjen.length,'bestod,',ustabile.length,'ustabile,',feil.length,'feil');
  if(ustabile.length)console.log('Ustabile:',ustabile.join(', '));
  if(feil.length){console.log('Feil:',feil.join(', '));process.exitCode=1}
}
alle().catch(e=>{console.error(e.message);process.exitCode=1});
