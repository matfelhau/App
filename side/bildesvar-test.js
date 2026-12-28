// Ingen ekte bilder eller filer. Vent med første svar til det neste valget er lagret.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const k='a|artist',b='b|album',filer={},tom=[],vent=new Map;
let nr=0;
const desk={fs:{writeFile:async(f,d)=>{
  if(d==='feil')throw Error('ENOSPC');
  if(!d)tom.push(f);
  if(d.startsWith('vent'))await new Promise((ok,feil)=>vent.set(d,{ok,feil}));
  filer[f]=d
}}};
const lag=new Function('desk','uid',`
let store={};const has=Object.hasOwn,DIR='',save=async()=>!desk.låst;
${les('musbilde')}
return {skriv:mbSkriv,fjern:mbFjern,rad:mbRad,bytt:()=>store={}}
`)(desk,()=>++nr);
const skriv=(t,n=k)=>lag.skriv(n,t,[50,22,1]),bilde=n=>filer['/'+lag.rad(n)?.f];
(async()=>{
 const p=skriv('vent1');await skriv('ny');vent.get('vent1').ok();await p;
 a.equal(bilde(k),'ny');a.deepEqual(tom,['/spillbilde-1.txt']);
 await a.rejects(skriv('feil'),/ENOSPC/);a.equal(bilde(k),'ny');
 desk.låst=true;await a.rejects(skriv('metadata'),/EIO/);desk.låst=false;a.equal(bilde(k),'ny');
 const q=skriv('vent2');lag.fjern(k);vent.get('vent2').ok();await q;a.equal(lag.rad(k),null);
 const r=skriv('vent3');lag.bytt();await skriv('etter sletting');vent.get('vent3').ok();await r;
 a.equal(bilde(k),'etter sletting');
 const s=skriv('vent4');await skriv('album',b);vent.get('vent4').ok();await s;
 a.equal(bilde(k),'vent4');a.equal(bilde(b),'album');
 const t=skriv('vent5');await skriv('siste');vent.get('vent5').feil(Error('for sent'));await t;
 a.equal(bilde(k),'siste');a.equal(bilde(b),'album');
 console.log('OK: to svar i feil rekkefølge, fjerning, sletting, ulike nøkler og full disk')
})().catch(e=>{console.error(e);process.exitCode=1});
