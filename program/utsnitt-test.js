// node program/utsnitt-test.js. Bare oppdiktede filer.
const fs=require('node:fs'),a=require('node:assert/strict');
const kode=fs.readFileSync(__dirname+'/src/opptak.js','utf8'),x={id:'1',s:0,l:60,f:'Spill.mp4',k:'Kamera.mp4',ka:0};
async function prøv(filer,nummer){
  const liste=[x,{f:'Spill clip 2.mp4'}],mål=[];
  const h={lesListe:()=>liste,finn:()=>x,ibygg:f=>f(),nr:1,exe:'',nyId:id=>id,utfil:async(_,L)=>{a.ok(L.includes('-n'));mål.push(L.at(-1))},P:{stat:async()=>({size:2}),access:async f=>{if(!filer.includes(f))throw Object.assign(Error(),{code:'ENOENT'})}},lagBilde:async()=>{},klar:async()=>{},skrivListe(){}};
  const f=new Function(...Object.keys(h),kode.slice(kode.indexOf('  const utsnitt='),kode.indexOf('  // En kopi til å dele'))+';return utsnitt')(...Object.values(h));
  await f(JSON.stringify({id:'1',a:0,b:5}));
  a.deepEqual(mål,['Spill clip '+nummer+'.mp4','Spill clip '+nummer+' camera.mp4']);
}
(async()=>{await prøv([],1);await prøv(['Spill clip 1.mp4','Spill clip 3 camera.mp4'],4);console.log('OK: hull i lista, hovedfil og kamerafil på disk, -n')})();
