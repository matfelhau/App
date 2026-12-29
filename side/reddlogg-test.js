// node side/reddlogg-test.js. Kjør den delen av load som velger mellom kopiering og reparasjon.
const fs=require('node:fs'),sjekk=require('node:assert/strict'),src=fs.readFileSync(__dirname+'/lagring.js','utf8').replaceAll('\r\n','\n');
const del=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);sjekk(i>=0&&j>i);return src.slice(i,j)};
const lag=new Function('K','spor',`
  ${fs.readFileSync(__dirname+"/dekning.js","utf8")}
  const helMus=()=>true,helPenger=()=>true,helGacha=()=>true,reddMus=()=>{},reddPenger=()=>{},reddGacha=()=>{},has=Object.hasOwn;
  const t='',FILE='data',DIR='',KOPIER=['kopi'],lesFil=async()=>K,finnKopi=async()=>({d:K}),say=()=>{};
  const desk={fs:{copyFile:async()=>spor.push('skadet')}},kopier=async()=>spor.push('kopiert');let kopiT=1;
  ${del('const erObj=','async function load()')}
  return {helFil,les:async d=>{${del('if(d)delete d._med','else{\n    k=await finnKopi()')}return d}};
`);
const dag=()=>({a:{A:90},h:Array(24).fill(0)}),dato='2026-12-31',ny='2027-01-01';
const frisk=()=>({pc:[[10,20],[30,40]],days:{[dato]:{...dag(),f:{A:[10,20,30,40]},akt:{c:[10,20,30,40]},
  px:{b:2,r:['A',4]},mic:{A:5,B:1},fs:{A:[0,1,-1,5,1]},o:{A:{1:2,2:1}}}}});
async function prøv(){
  for(const [felt,rad]of Object.entries({pc:[[10,20],null],f:{A:[10,20,30,null]},akt:{c:[10,20,30,25]},px:{b:2,r:['A',null]},mic:{A:-1,B:1},fs:{A:[0,0,-1,5,1]},o:{A:{1:null,2:1}}})){
    for(const verdi of [null,'feil',rad]){
      const d=frisk(),K=frisk(),spor=[],{helFil,les}=lag(K,spor);
      (felt==='pc'?d:d.days[dato])[felt]=verdi;
      sjekk(!helFil(d),'Skade oversett i '+felt+' '+JSON.stringify(verdi));
      await les(d);sjekk.deepEqual(spor,['skadet']);sjekk.deepEqual(d,frisk());sjekk.deepEqual(K,frisk());
      const to=structuredClone(d);(felt==='pc'?to:to.days[dato])[felt]=verdi;
      const begge=lag(structuredClone(to),[]);await begge.les(to);sjekk(helFil(to),'Skadet kopi '+felt);
    }
  }
  const d=frisk(),K=frisk(),x=d.days[dato];d.days[ny]=dag();d.pc=[[10,25],null,[50,60]];
  x.f.A=[10,25,30,null,50,60];x.o.A={1:null,2:7};x.mic={A:null,C:8};delete x.fs;
  await lag(K,[]).les(d);
  sjekk.deepEqual(d.pc,[[10,25],[30,40],[50,60]]);sjekk.deepEqual(x.f.A,[10,25,30,40,50,60]);
  sjekk.deepEqual(x.o.A,{1:2,2:7});sjekk.deepEqual(x.mic,{A:5,C:8});sjekk.deepEqual(d.days[ny],dag());sjekk(!('fs' in x));
  const spor=[],a=lag(K,spor);await a.les({days:{[dato]:dag()}});await a.les(frisk());sjekk.deepEqual(spor,['kopiert','kopiert']);
  const tre={pc:[],days:{}};
  for(let i=0;i<1096;i++){tre.days[new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10)]=frisk().days[dato];
    for(let j=0;j<10;j++)tre.pc.push([i*100+j*2,i*100+j*2+1])}
  const tider=Array.from({length:11},()=>{const t=performance.now();sjekk(a.helFil(tre));return performance.now()-t});
  console.log('OK #72. Tre år, median helFil med musikk og penger simulert:',tider.sort((a,b)=>a-b)[5].toFixed(2),'ms');
}
prøv().catch(e=>{console.error(e);process.exitCode=1});
