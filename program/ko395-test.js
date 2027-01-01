// #395. Verken oppslag eller venting på låste filer skal holde igjen spillet.
const test=require('node:test'),a=require('node:assert/strict'),path=require('node:path');
const lag=(t,d)=>{const K=require('./src/jobber')({path,DIR:'.',opptatt:()=>false,spiller:()=>false,venter:{tikk:1e6,start:0,feil:[0]},...d});t.after(()=>K.slutt());return K};
test('Spill før første runde, mellom jobbsøk og mens Windows svarer',async t=>{
  let spill=true,les=0,søk=0,start=0;
  const lesFil=()=>{les++;return '{}'},K=lag(t,{fs:{readFileSync:lesFil,promises:{readFile:lesFil}},spiller:()=>spill,apent:async()=>{spill=true;return false}});
  K.type({navn:'a',finn:async()=>{if(++søk===1)spill=true;return[]}});
  K.type({navn:'b',finn:()=>{søk++;return[{for:'x'}]},kjor:()=>{start++;spill=true}});
  await K.runde();a.deepEqual([les,søk,start],[0,0,0]);
  spill=false;await K.runde();a.deepEqual([les,søk,start],[1,1,0]);
  spill=false;await K.runde();a.deepEqual([les,søk,start],[1,3,0]);
  a.equal(JSON.parse(K.LES['jobber:']()).hvorfor,'spill')
});
test('Begge låsene slipper gjennom tidsuret mellom forsøkene',async t=>{
  const sett=new Map,logg=[];
  const les=f=>{
    const n=path.basename(f);logg.push(n);
    if(!sett.has(n)){sett.set(n,1);setTimeout(()=>logg.push('tikk'),0);throw Object.assign(Error(n),{code:'EBUSY'})}
    return '{}'
  };
  const fs={readFileSync:les,promises:{readFile:les}},K=lag(t,{fs});
  const R=require('./src/leseopptak')({fs,path,DIR:'.',opptak:{logg(){}},oppskrifter:{VERSJON:1}});
  K.type(R.jobber.find(j=>j.navn==='prove'));R.SKRIV['lestvalg:']('1');
  await K.runde();
  a.deepEqual(logg,['jobber.json','tikk','jobber.json','prove.json','tikk','prove.json'])
});
test('Låst mappe med funn lar tidsuret gå før neste forsøk',async t=>{
  const logg=[],fs={promises:{readFile:async()=>'{}'},readdirSync:()=>{
    logg.push('funn');if(logg.length===1){setTimeout(()=>logg.push('tikk'),0);throw Object.assign(Error(),{code:'EBUSY'})}
    return[]
  }},K=lag(t,{fs});
  const R=require('./src/leseopptak')({fs,path,DIR:'.',opptak:{logg(){},liste:()=>[]},oppskrifter:{VERSJON:1}});
  K.type(R.jobber.find(j=>j.navn==='les'));R.SKRIV['lestvalg:']('1');
  await K.runde();a.deepEqual(logg,['funn','tikk','funn'])
});
test('Sky venter på låst oversikt uten å stanse og avbryter før neste klipp',async t=>{
  const spor=[];let spill=false;
  const les=f=>{
    if(path.basename(f)!=='sky.json')return '{}';
    spor.push('sky');if(spor.length===1){setTimeout(()=>spor.push('tikk'),0);throw Object.assign(Error(),{code:'EBUSY'})}
    return '{}'
  };
  const fs={existsSync:()=>true,readFileSync:les,promises:{readFile:les,stat:async()=>{spor.push('klipp');spill=true;return{size:1}}}};
  const spiller=()=>spill,K=lag(t,{fs,spiller});
  const S=require('./src/sky')({fs,path,DIR:'.',spiller,opptak:{logg(){},liste:()=>[1,2].map(id=>({id:String(id),type:'klipp',f:'klipp'+id}))}});
  K.type(S.jobb);await K.runde();a.deepEqual(spor,['sky','tikk','sky','klipp'])
});
