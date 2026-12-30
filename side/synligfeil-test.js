// #289. Skallet svarer med vinduets tilstand, eller svikter midt i en måling.
const a=require('node:assert/strict'),kode=require('node:fs').readFileSync(__dirname+'/rotegn.js','utf8');
const ved={},svar=['0',null,null,'1',null,'0',null],desk={fs:{async readFile(f){
  a.equal(f,'synlig:');const v=svar.shift();if(v===null)throw Error('EBUSY');return v
}}};
let tegnet=0;
const maal=new Function('desk','soft','addEventListener','setInterval','setTimeout','oqStopp',`
  const own=true,document={hidden:false,hasFocus:()=>false,documentElement:{dataset:{}}},medBuf=f=>f(),roligSjekk=()=>{},playing=()=>false,roDag='';
  ${kode}
  return roMaling
`)(desk,()=>tegnet++,(k,f)=>ved[k]=f,()=>0,()=>0,()=>{});
(async()=>{
  ved.blur();
  for(let i=0;i<3;i++){await maal();a.equal(tegnet,0,'Et skjult vindu skal fortsatt vente')}
  ved.focus();a.equal(tegnet,1);ved.focus();a.equal(tegnet,1);
  ved.blur();await maal();await maal();a.equal(tegnet,3,'Et synlig vindu blir fortsatt tegnet');
  await maal();await maal();a.equal(tegnet,3);ved.focus();a.equal(tegnet,4);a.equal(svar.length,0);
  console.log('OK skjult og synlig ved lesefeil, tegner straks ved fokus')
})().catch(e=>{console.error(e);process.exitCode=1});
