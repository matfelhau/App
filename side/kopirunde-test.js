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
    writeFile:async(k,n)=>{if(k==='kopirest:')delete d.f['/'+n]},
    rename:async(f,g)=>{trinn('flytt');if(d.lås-->0)throw Error('EBUSY');d.f[g]=d.f[f];delete d.f[f]}
  };
  return Object.assign(d,new Function('d','desk','Date',`
    const store=d.store,own=true,loaded=true,demo=false,lagreFeil=false,litenLest=false,addEventListener=()=>{},setInterval=()=>{},clearInterval=()=>{},playing=()=>d.spill,$=()=>({}),FILE='data',DIR='',KOPIER=['/data-kopi.json'];
    const key=t=>new Date(t).toISOString().slice(0,10),from=k=>new Date(k),erObj=x=>x&&typeof x==='object',save=async()=>true,diskKopi=async()=>d.laget=true;
    const grunn=e=>e.message;let dirty=false,kopiFeil='';const DK={},dkS=d=>DK[d]??={feil:''},kopiSted=()=>store.diskkopi?[store.diskkopi]:[];
    ${kode}
    return {neste:ksNeste,bytt:()=>ksBytt('kopi','hel'),rens:ksRens}
  `)(d,{fs:disk},class extends Date{static now(){return d.nå}}))
}
(async()=>{
  for(const feil of ['kopier','les','flytt']){const r=lag();r.feil=feil;await a.rejects(r.bytt(),/ENOSPC/);a.equal(r.f.kopi,'god')}
  const rest=lag();rest.store.diskkopi='';rest.nå+=180000;rest.f['/data-kopi.json.tmp']='rest';
  await rest.neste();a.ok(!('/data-kopi.json.tmp' in rest.f));
  const lås=Object.assign(lag(),{svar:'skadet',lås:Infinity});
  lås.store.diskkopi='';lås.nå+=180000;lås.f['/data-kopi.json']='før';
  await lås.neste();a.equal(lås.f['/data-kopi.json'],'før');a.ok(!('/data-kopi.json.tmp' in lås.f));
  lås.lås=1;await lås.neste();a.equal(lås.kall.length,1);
  lås.nå+=120000;await lås.neste();a.equal(lås.f['/data-kopi.json'],'hel');a.equal(lås.kall.length,2);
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
    writeFile:async(n,t)=>{f[n]=t},
    copyFile:async(n,m)=>{f[m]=f[n]},
    rename:async(n,m)=>{f[m]=f[n];delete f[n]}
  };
  const l=les('lagring'),s=les('sammen'),{kopier,flyttSpill,finnKopi,KOPIER,tilstand}=new Function('desk','Date',`
    const grunn=String,own=null,litenLest=false,helFil=()=>true,key=t=>new Date(t).toISOString().slice(0,10),add=L=>L.reduce((x,y)=>x+y,0);
    const has=Object.hasOwn,bibGlemTid=()=>{},bossFlytt=bibGlemTid,krigFlytt=bibGlemTid,tpBytt=bibGlemTid,loggFlytt=bibGlemTid,pzFlytt=bibGlemTid,gqFlytt=bibGlemTid,drnNavn=bibGlemTid,sgFlytt=bibGlemTid,endrNavnBytt=()=>{},nyttSpillnavn=bibGlemTid,oqBytt=bibGlemTid,endrNavnBytt=bibGlemTid;
    ${s.slice(s.indexOf('function flyttSpill'),s.indexOf('// Timene før'))}
    ${l.slice(0,l.indexOf('// Filen finnes'))}
    DIR='';FILE='data';
    ${kode.slice(kode.indexOf('function ksMer'),kode.indexOf('async function ksNeste'))}
    return {kopier,flyttSpill,finnKopi,KOPIER,tilstand:()=>({feil:kopiFeil,tid:kopiTid()})}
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
  // To forskjellige historier. Behold begge, men ikke dobbelttell samme dag.
  f[v]=JSON.stringify({days:{'2025-01-01':{a:{A:19}},'2025-01-02':{a:{A:20}},'2025-01-03':{a:{A:22}}}});
  f[KOPIER[0]]=JSON.stringify({days:{'2025-01-02':{a:{B:21}},'2025-01-03':{a:{B:20}},'2025-01-04':{a:{C:25}}}});
  const før=f[KOPIER[0]],bytt=disk.rename;
  disk.rename=async(n,m)=>{if(m===v)throw Error('EBUSY');return bytt(n,m)};
  await kopier(d);a.equal(f[KOPIER[0]],før);a.match(tilstand().feil,/EBUSY/);a.ok(!tilstand().tid);
  disk.rename=bytt;nå+=60000;a.ok(tilstand().tid);await ta();a.equal(tilstand().feil,'');
  const begge={'2025-01-01':{a:{A:19}},'2025-01-02':{a:{B:21}},'2025-01-03':{a:{A:22}},'2025-01-04':{a:{C:25}}};
  const plasser=new Set;
  // Etter 40 dager fortsetter vi et år, slik at også alle månedsplassene blir brukt.
  for(let dag=1;dag<=406;dag++){
    nå+=86400000;d.dag=dag;await ta();a.deepEqual(JSON.parse(f[v]).days,begge);
    for(const n of KOPIER.slice(0,-1))if(f[n]===f.data)plasser.add(n);
    if(dag===40)for(const n of KOPIER.slice(0,8))a.ok(JSON.parse(f[n]).dag>=34)
  }
  a.equal(plasser.size,KOPIER.length-1);
  const rest=new Function(les('../program/src/core').split('\n').find(x=>x.includes('const kopiRest='))+'return kopiRest')();
  for(const n of KOPIER)a.ok(rest(n.slice(1)+'.tmp'));
  for(const n of ['foer','naa'])a.ok(rest('data-kopi-'+n+'.json.tmp'));
  for(const n of ['data.json.tmp','data-kopi-venn.json.tmp','data-kopi-vern.json'])a.ok(!rest(n))
}
