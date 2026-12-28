// node side/kopirunde-test.js. Filene ligger i minnet. Stopp etter hvert trinn før filbyttet.
const a=require('node:assert/strict'),fs=require('node:fs'),les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
const start=+new Date('2026-12-31T12:00:00Z'),kode=les('kopisjekk');
function lag(){
  const d={nå:start,store:{diskkopi:'D:'},f:{data:'hel',kopi:'god'},skritt:[],svar:'ok',kall:[]};
  const trinn=n=>{d.skritt.push(n);if(d.feil===n)throw Error('ENOSPC')};
  const disk={
    readFile:async f=>{
      if(f==='kopiutgaver:')return '[]';
      if(f.startsWith('kopidom:')){d.kall.push(f);if(d.stopp)d.spill=true;if(d.låst)throw Error('EBUSY');return JSON.stringify({svar:d.svar,dag:'2026-12-31'})}
      trinn('les');return d.kort?'halv':d.f[f]
    },
    copyFile:async(f,g)=>{trinn('kopier');d.f[g]=d.f[f]},
    rename:async(f,g)=>{trinn('flytt');d.f[g]=d.f[f];delete d.f[f]}
  };
  return Object.assign(d,new Function('d','desk','Date',`
    const store=d.store,own=true,loaded=true,demo=false,lagreFeil=false,litenLest=false,addEventListener=()=>{},setInterval=()=>{},clearInterval=()=>{},playing=()=>d.spill,$=()=>({}),FILE='data',DIR='',KOPIER=['/data-kopi.json'];
    const key=t=>new Date(t).toISOString().slice(0,10),from=k=>new Date(k),erObj=x=>x&&typeof x==='object',save=async()=>true,diskKopi=async()=>d.laget=true;
    let dirty=false,kopiFeil='',diskFeil='';
    ${kode}
    return {neste:ksNeste,bytt:()=>ksBytt('kopi','hel'),rens:ksRens}
  `)(d,{fs:disk},class extends Date{static now(){return d.nå}}))
}
(async()=>{
  for(const feil of ['kopier','les','flytt']){const r=lag();r.feil=feil;await a.rejects(r.bytt(),/ENOSPC/);a.equal(r.f.kopi,'god')}
  const vern=new Function(kode.slice(kode.indexOf('function ksMer('),kode.indexOf('function ksRens('))+';return ksMer')();
  a.ok(!vern({days:{f:{a:{spill:30}}}},{days:{f:{a:{annet:300}}}}));
  a.ok(!vern({days:{f:{ly:[1,2,3]}}},{days:{f:{}}}));
  a.ok(!vern({days:{},sess:[1]},{days:{}}));
  a.ok(vern({days:{f:{}}},{days:{}}));
  a.ok(vern({days:{f:{a:{A:60,B:30}}}},{days:{f:{a:{C:88}}}}));
  a.ok(!vern({days:{f:{a:{A:60,B:30}}}},{days:{f:{a:{C:89}}}}));
  await rotasjon();
  const r=lag();r.kort=true;await a.rejects(r.bytt(),/EIO/);a.equal(r.f.kopi,'god');r.kort=false;await r.bytt();a.equal(r.f.kopi,'hel');
  for(const x of [null,[],{dag:'2026-02-30',svar:'ok'},{dag:['2026-12-31'],svar:'ok'},{dag:'2026-12-31',svar:1}]){const s={kopisjekk:x};r.rens(s);a.ok(!s.kopisjekk)}
  await r.neste();a.equal(r.kall.length,0);r.nå+=180000;r.spill=true;await r.neste();a.equal(r.kall.length,0);r.spill=false;
  await r.neste();a.equal(r.kall.length,1);await r.neste();await r.neste();a.equal(r.kall.length,2);
  r.nå-=86400000;await r.neste();a.equal(r.kall.length,2);
  r.nå+=2*86400000;await r.neste();a.equal(r.kall.length,3);a.equal(r.store.kopisjekk.dag,'2027-01-01');
  for(const s of [{låst:true},{stopp:true},{svar:'ulik'},{svar:'mer'},{svar:'ukjent'},{svar:'grunnlag'},{}]){
    const t=Object.assign(lag(),{svar:'skadet'},s);t.nå+=180000;await t.neste();a.equal(!!t.laget,!Object.keys(s).length)
  }
  console.log('OK: nyttår, klokke tilbake, pause, spill, skadet felt, lås og avbrudd før filbytte')
})().catch(e=>{console.error(e);process.exitCode=1});

async function rotasjon(){
  let nå=start;
  const f={},d={days:{'2026-12-20':{a:{Alfa:60,Beta:30,Nett:1}}},apps:{},sess:[{n:'Alfa'},{n:'Beta'}]};
  const disk={
    readFile:async n=>{if(!(n in f))throw Error('ENOENT');return f[n]},
    copyFile:async(n,m)=>{f[m]=f[n]},
    rename:async(n,m)=>{f[m]=f[n];delete f[n]}
  };
  const l=les('lagring'),s=les('sammen'),{kopier,flyttSpill,finnKopi,KOPIER}=new Function('desk','Date',`
    const own=null,litenLest=false,helFil=()=>true,key=t=>new Date(t).toISOString().slice(0,10),add=L=>L.reduce((x,y)=>x+y,0);
    const has=Object.hasOwn,bibGlemTid=()=>{},bossFlytt=bibGlemTid,krigFlytt=bibGlemTid,loggFlytt=bibGlemTid,pzFlytt=bibGlemTid,gqFlytt=bibGlemTid,sgFlytt=bibGlemTid,nyttSpillnavn=bibGlemTid;
    ${s.slice(s.indexOf('function flyttSpill'),s.indexOf('// Timene før'))}
    ${l.slice(0,l.indexOf('// Filen finnes'))}
    DIR='';FILE='data';
    ${kode.slice(kode.indexOf('function ksMer'),kode.indexOf('async function ksNeste'))}
    return {kopier,flyttSpill,finnKopi,KOPIER}
  `)({fs:disk},class extends Date{constructor(t=nå){super(t)}static now(){return nå}});
  const ta=async()=>{const t=f.data=JSON.stringify(d);await kopier(d);a.equal(KOPIER.filter(n=>f[n]===t).length,4)};
  const v=KOPIER.at(-1);
  await ta();flyttSpill(d,'Alfa','Beta');flyttSpill(d,'Beta','Gamma');flyttSpill(d,'Nett','Eksempel.no');flyttSpill(d,'Eksempel.no','Nett');d.sess.pop();
  for(let i=1;i<=40;i++){
    nå+=86400000;d.days[new Date(nå).toISOString().slice(0,10)]={a:{Gamma:500}};await ta();a.ok(!f[v])
  }
  const hel=f.data;delete d.days['2026-12-20'];await ta();a.equal(f[v],hel);
  d.days['2027-01-02'].a.Gamma=300;await ta();a.equal(f[v],hel);
  for(const n of KOPIER.slice(0,-1))delete f[n];
  a.deepEqual((await finnKopi()).d,JSON.parse(hel));
  const rest=new Function(les('../program/src/core').split('\n').find(x=>x.includes('const kopiRest='))+'return kopiRest')();
  for(const n of KOPIER)a.ok(rest(n.slice(1)+'.tmp'));
  for(const n of ['foer','naa'])a.ok(rest('data-kopi-'+n+'.json.tmp'));
  for(const n of ['data.json.tmp','data-kopi-venn.json.tmp','data-kopi-vern.json'])a.ok(!rest(n))
}
