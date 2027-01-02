// node side/bildegrupper-test.js. Gruppene som vises og valgene de åpner.
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const kode=les('skjermbilder'),grupper=kode.slice(kode.indexOf('SBB=sbBunker(SBV)'),kode.indexOf('const uten=B=>'));
const apne=les('skjermmoment').split('\n').find(s=>s.trim().startsWith('sbutenapne:'));
const prøv=new Function('økter','eoGaa',`
  const skj=false,mo=false,gr=false,L=[],H=[],SBV=[],sbBunker=()=>[],sbUten=()=>økter,dayAt=()=>0,key=()=>'',fmt=()=>'',stor1=fmt,vis=fmt,medNavn=fmt,spillIko=fmt,sbDag=fmt,dur=fmt;
  const document={querySelector:()=>({getBoundingClientRect:()=>({left:0,top:0})})};
  let SBB,SBG,valg;
  const meny=L=>{valg=L};
  ${grupper}
  const handling={${apne}
  return SBG[0].B.map(b=>{valg=null;handling.sbutenapne(b.id);if(!valg)return 1;for(const v of valg)v[2]();return valg.length});
`);
for(const n of [1,39,40,41,80,81]){
  const økter=Array.from({length:n},(_,i)=>({id:'u'+i,t:n-i,U:[{n:'Alfa',s:n-i,m:15}]})),valgt=[];
  const antall=prøv(økter,s=>valgt.push(s.s));
  a.deepEqual(antall,Array.from({length:Math.ceil(n/40)},(_,i)=>Math.min(40,n-i*40)));
  a.deepEqual(valgt,Array.from({length:n},(_,i)=>n-i));
}
console.log('OK: alle øktene kan åpnes én gang, i riktig rekkefølge.');
