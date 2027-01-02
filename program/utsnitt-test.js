// node program/utsnitt-test.js. Bare oppdiktede filer.
const fs=require('node:fs'),a=require('node:assert/strict');
const kode=fs.readFileSync(__dirname+'/src/opptak.js','utf8'),x={id:'1',s:0,l:60,f:'Spill.mp4',k:'Kamera.mp4',ka:0};
async function prøv(filer,nummer,mer={},sanger={}){
  let ny=null;const V={...x,...mer},liste=[V,{f:'Spill clip 2.mp4'}],mål=[];
  const h={lesListe:()=>liste,finn:()=>V,ibygg:f=>f(),nr:1,exe:'',nyId:id=>id,utfil:async(_,L)=>{a.ok(L.includes('-n'));mål.push(L.at(-1))},P:{stat:async()=>({size:2}),access:async f=>{if(!filer.includes(f))throw Object.assign(Error(),{code:'ENOENT'})}},lagBilde:async()=>{},klar:async()=>{},skrivListe(L){ny=L.at(-1)},opprinnelig:(x,t)=>t};
  const f=new Function(...Object.keys(h),kode.match(/^  const spilt=.*$/m)[0]+kode.slice(kode.indexOf('  const utsnitt='),kode.indexOf('  // En kopi til å dele'))+';return utsnitt')(...Object.values(h));
  await f(JSON.stringify({id:'1',a:10,b:25}));
  a.deepEqual(mål,['Spill clip '+nummer+'.mp4','Spill clip '+nummer+' camera.mp4']);
  a.deepEqual({sang:ny.sang,sp:ny.sp},{sang:undefined,sp:undefined,...sanger});
}
(async()=>{await prøv([],1);await prøv(['Spill clip 1.mp4','Spill clip 3 camera.mp4'],4);const A=['A','X','Spotify'],B=['B','Y'];await prøv([],1,{sang:A},{sang:A});await prøv([],1,{sang:B,sp:[[0,12,...A],[12,20,...A],[50,60,...B]]},{sang:A,sp:[[0,2,...A],[2,10,...A]]});await prøv([],1,{sang:B,sp:[[40,60,...B]]});
  console.log('OK: kuttet får sangene fra sin egen del, hull i lista, hovedfil og kamerafil på disk, -n')})();
