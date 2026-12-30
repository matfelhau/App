// Vakten mot at MAYA blir tregere: måler hver side og veksten i data.json i en eldre utgave og i denne, om hverandre på samme maskin.
// node side/fartvakt.js <eldre commit> [fil for funnene, markdown]. Bruker oppsettet i fart.js, og bare oppdiktede tall.
// Et funn må være over ti prosent og over GOLV i både medianen og den raskeste runden, og stå fast når alt måles en gang til.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const ROT=path.join(__dirname,'..'),RUNDER=+process.env.RUNDER||5,GRENSE=1.1,GOLV={ms:5,mb:3,kb:1},FIL='~/AppData/Local/AltMulig/app/data.json';
const median=L=>L.toSorted((a,b)=>a-b)[L.length>>1];
// Tregere bare når både det vanlige og det beste er det. Da teller ikke én runde der maskinen var opptatt.
const tregere=(foer,naa,golv)=>{const m=[median(foer),median(naa)],b=[Math.min(...foer),Math.min(...naa)];return[m,b].every(([f,n])=>n>f*GRENSE&&n-f>golv)};
function funn(F,N){
  const ut=[];for(const navn in N){const f=F[navn],n=N[navn];if(!f)continue;for(const k in n)if(f[k]?.length&&n[k].length&&tregere(f[k],n[k],GOLV[n.enhet?.[k]]??GOLV.ms))ut.push({navn,k,f:median(f[k]),n:median(n[k])})}return ut}
// fart.js i den utgaven som måles, uten at den kjører sin egen måling. Dataene kommer alltid fra denne utgaven, så begge får det samme.
function last(rot){
  const S=path.join(rot,'side'),linje=(k,a,b)=>{if(!k.includes(a))throw Error('fart.js er endret: '+a);return k.replace(a,()=>b)};let k=fs.readFileSync(path.join(S,'fart.js'),'utf8').replaceAll('\r\n','\n').replace(/hoved\(\)\.catch[\s\S]*$/,'return{bygg,runde,lag}');
  // Hver side åpnes en gang til, og til slutt går to og en halv time med målinger, for å se hvor mye datafilen vokser.
  k=linje(k,"await p.evaluate(()=>fart.gaa('oversikt'));","for(const n of [...sider,'spill/Minecraft'])await legg({...await p.evaluate(n=>fart.maal('x',()=>fart.gaa(n)),n),navn:'Tilbake '+(n.startsWith('okt/')?'okt':n)});await p.evaluate(()=>fart.gaa('oversikt'));");
  k=linje(k,"await p.goto(adr);","if(modus==='vekst')await p.clock.install({time:new Date(new Date().setHours(9,0,0,0))});await p.goto(adr);if(modus==='vekst')await p.clock.runFor(3000);");
  k=linje(k,"if(modus){","if(modus&&modus!=='vekst'){");k=linje(k,"const rader=[];","if(modus==='vekst')return await VEKST(p);const rader=[];");
  const VEKST=async p=>{
    // Første gang en ny utgave åpnes, lagrer den dagen nye regler gjelder fra, og regner alt på nytt. Det skjer én gang, og skal ikke telle som en treg side.
    if(vekst.varm){const V=()=>p.evaluate(()=>vent());for(const n of await p.evaluate(()=>fart.sider())){await p.evaluate(n=>fart.gaa(n),n);await V()}await p.clock.runFor(120000);if(!await p.evaluate(()=>fart.save()))throw Error('Lagring feilet');return p.evaluate(f=>window.__F[f],FIL)}
    const les=async()=>{if(!await p.evaluate(()=>fart.save()))throw Error('Lagring feilet');return p.evaluate(f=>new Blob([window.__F[f]]).size,FIL)};
    const steg=async(n,i0)=>{for(let i=i0;i<i0+n;i++){await p.evaluate(i=>{const v=i%240;__send(v<120?{k:'t',n:'valheim',d:'Valheim',t:'',p:'',u:1,i:0}:{k:'t',n:'code',d:'Code',t:'main '+v%5,p:'',u:1,i:0});__send({k:'f',c:10+i*7%60,g:i*13%90,r:40+i%30})},i);await p.clock.fastForward(15000)}};
    // Den første halvtimen lager feltene for dagen. Veksten regnes av timene etter, så den er per time.
    await p.evaluate(()=>fart.gaa('next'));await steg(120,0);const a=await les();await steg(480,120);return(await les()-a)/2/1024};
  const vekst={};return{rot,vekst,...new Function('require','__dirname','process','VEKST',k)(m=>m==='../program/ytelse-data'?require('../program/ytelse-data'):require(m),S,process,VEKST)}}
async function maal(b,U,runder){
  const R=U.map(()=>({'data.json':{'KB i timen':[],enhet:{'KB i timen':'kb'}}}));
  for(let r=0;r<runder;r++)for(let j=0;j<U.length;j++){
    const i=(j+r)%U.length,u=U[i],rader=await u.runde(b,u.kilde,u.data);
    for(const x of rader)for(const[k,v]of[['åpne',x.tid],['tegne på nytt',x.ny]])if(v!==undefined)((R[i][x.navn]??={})[k]??=[]).push(v);
    ((R[i]['Minne']??={enhet:{MB:'mb'}}).MB??=[]).push(rader[0].mb);console.log('runde',r+1,i?'nå':'før',Math.round(rader[0].tid)+' ms oppstart');
  }
  for(const[i,u]of U.entries()){console.log('vekst',i?'nå':'før');R[i]['data.json']['KB i timen'].push(await u.runde(b,u.kilde,u.ett,'vekst'))}
  return R}
async function hoved(eldre,ut){
  const sha=execFileSync('git',['rev-parse','--verify',eldre+'^{commit}'],{cwd:ROT,encoding:'utf8'}).trim(),D=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'fartvakt-')),'eldre');
  execFileSync('git',['worktree','add','-q','--detach',D,sha],{cwd:ROT});const b=await chromium.launch();
  try{
    const U=[last(D),last(ROT)].map(u=>({...u,kilde:u.bygg()}));const data=U[1].lag(3),ett=U[1].lag(1);/* Regelen for prisene i Game Market har gjeldt en stund, som hos dem som bruker MAYA. Ellers lagres prisene hele den første dagen. */for(const F of[data,ett])for(const f in F)if(f.endsWith('/data.json')){const D=JSON.parse(F[f]);D.nykurs??={d:'2026-01-01',f:'maya',m:'2026-01-01',o:'2026-01-01'};F[f]=JSON.stringify(D)}U[1].vekst.varm=true;for(const F of[data,ett])for(const f in F)if(f.endsWith('/data.json'))F[f]=await U[1].runde(b,U[1].kilde,F,'vekst');U[1].vekst.varm=false;for(const u of U){u.data=data;u.ett=ett}
    const en=await maal(b,U,RUNDER),A=funn(...en);console.log('Første måling:',A.length,'mulige funn',A.map(x=>x.navn).join(', '));let L=[];
    if(A.length){const to=await maal(b,U,RUNDER),B=funn(...to);L=B.filter(x=>A.some(y=>y.navn===x.navn&&y.k===x.k))}
    const t=x=>x<10?x.toFixed(1):Math.round(x),tab=L.map(x=>`| ${x.navn} | ${x.k} | ${t(x.f)} | ${t(x.n)} | +${Math.round((x.n/x.f-1)*100)} % |`).join('\n');
    const tekst=L.length?`Målt mot ${sha.slice(0,8)} med de samme oppdiktede dataene. Funnene er bekreftet av to målinger.\n\n| Side | Hva | Før | Nå | Endring |\n|---|---|---|---|---|\n${tab}\n`:'';
    console.log(tekst||'Ingenting er mer enn ti prosent tregere.');console.log('data.json, KB i timen:',en.map(r=>r['data.json']['KB i timen'].map(v=>v.toFixed(2)).join(' og ')).join(' mot '));if(ut)fs.writeFileSync(ut,tekst);return L.length
  }finally{await b.close();execFileSync('git',['worktree','remove','--force',D],{cwd:ROT})}}
if(require.main===module)hoved(process.argv[2],process.argv[3]).catch(e=>{console.error(e);process.exitCode=1});
module.exports={tregere,funn};
