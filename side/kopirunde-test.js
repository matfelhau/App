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
  a.ok(vern({days:{f:{a:{spill:30}}}},{days:{f:{a:{annet:300}}}}));
  a.ok(vern({days:{f:{ly:[1,2,3]}}},{days:{f:{}}}));
  a.ok(vern({days:{},sess:[1]},{days:{}}));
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
