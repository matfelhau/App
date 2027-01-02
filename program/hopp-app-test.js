// Fra utgaven som er ute, til koden i denne grenen, og tilbake. Kjør etter pakk.js med ALTMULIG_NOKKEL: node hopp-app-test.js [utgaven som er ute] [år med data]
// Den gamle utgaven hentes fra git. De nye signeres med nøkkelen fra prøven: n+1 er denne grenen, n+2 har bare en ny side, og feil.json er en utgave som ikke starter.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync,spawnSync}=require('child_process');process.chdir(__dirname);
const BF='src/bundle.json',K=fs.readFileSync(path.join(process.env.ALTMULIG_NOKKEL||'nokkel','privat.pem')),nyTekst=fs.readFileSync(BF,'utf8'),ny=JSON.parse(nyTekst);
try{execFileSync('git',['fetch','-q','--depth','1','origin','main'])}catch{}
const gml=JSON.parse(execFileSync('git',['show','origin/main:program/src/bundle.json'],{maxBuffer:2**28}).toString()),FRA=process.argv[2]||gml.v;if(gml.v!==FRA){console.log('main er '+gml.v+', ikke '+FRA);process.exit(1)}
const[a,b]=FRA.split('.').map(Number),V=i=>`${a}.${b+1}.${i}`;fs.mkdirSync('sprang',{recursive:true});
const lag=(fil,v,f=x=>x)=>{const d=structuredClone(ny),h=d.files['index.html'],i=h.lastIndexOf('<script type="module">')+22;d.v=v;d.files['index.html']=h.slice(0,i)+`window.__kode='${v}';`+h.slice(i);f(d);const data=JSON.stringify(d);fs.writeFileSync('sprang/'+fil+'.json',JSON.stringify({sig:crypto.sign(null,Buffer.from(data),K).toString('base64'),data}))};
lag(V(0),V(0));lag(V(1),V(1));lag('feil',V(2),d=>{d.files['core.js']="throw Error('starter ikke')"});
fs.writeFileSync(BF,JSON.stringify(gml));let k=1;try{k=spawnSync(process.execPath,['sprang-test.js','src/main.js','tilbake',FRA,V(0),V(1)],{stdio:'inherit',env:{...process.env,AAR:process.argv[3]||'5'}}).status??1}finally{fs.writeFileSync(BF,nyTekst)}process.exit(k);
