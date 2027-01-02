// Bytt lager når én av de asynkrone operasjonene har startet, før svaret kommer.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/innst.js','utf8');
const lag=new Function('steg','ok','bytt=true',`
 let store={m:60},disk=60,loaded=true,n=0,cur,laast,lySist,lyNr=0,laRunde=0;
 const E={},$=k=>E[k]||={close(){},showModal(){}},own=true,FILE='data',DIR='',FOER='før';
 const gjenopprett=()=>{store={m:360};disk=360},svar=async()=>{await Promise.resolve();if(++n===steg){if(bytt)gjenopprett();return ok}return true};
 const save=async()=>{const d=store;if(!await svar())return false;if(store===d)disk=d.m;return true};
 const desk={fs:{copyFile:svar}},maaltPaa=()=>store.m,add=L=>L[0],vis=String,ramse=String,heleEl=String,esc=String,tyngde=x=>x.m;
 const draw=()=>{},say=draw,laBestill=draw,laAvslutt=draw,laLestSlett=async()=>{await svar();return {ok:true}},kopidisker=()=>[];
 const utfNavn=N=>N,mkSplitt=f=>f(),slettMaalt=d=>d.m=0,medNytt=d=>structuredClone(d);
 ${s.slice(s.indexOf('async function slettNoe('),s.indexOf('async function slettFraKopier('))}
 return {slett:()=>slettNoe(['Example']),angre:()=>$('slu').onclick?.(),gjenopprett,les:()=>[store.m,disk],tilbake:()=>store.tilbake}
`);
(async()=>{
 for(const steg of [1,2,3,4,5])for(const ok of [true,false]){
   const p=lag(steg,ok);await p.slett();await p.angre();a.deepEqual(p.les(),[360,360],'svar '+steg+' '+ok)
 }
 const p=lag(0,true);await p.slett();a.deepEqual(p.les(),[0,0]);p.gjenopprett();await p.angre();a.deepEqual(p.les(),[360,360]);
 const q=lag(0,true);await q.slett();await q.angre();a.deepEqual(q.les(),[60,60]);
 // Sletting og Undo setter et nytt merke (tilbake). Uten det henter MAYA den slettede tiden inn igjen fra en kopi med mer tid.
 {const t=Date.now(),p=lag(0,true);await p.slett();a.ok(p.tilbake()>=t,'merket etter sletting');await p.angre();a.ok(p.tilbake()>=t,'merket etter Undo')}
 // Går ikke lagringen, er tiden tilbake i minnet også. Ellers blir den borte ved neste lagring, selv om det sto «Nothing was deleted».
 for(const steg of [1,3]){const p=lag(steg,false,false);await p.slett();a.deepEqual(p.les(),[60,60],'sletting uten lagring, svar '+steg)}
 {const p=lag(5,false,false);await p.slett();await p.angre();a.deepEqual(p.les(),[0,0],'Undo uten lagring')}
 console.log('OK: bytte før svar på lagring, kopi, sletting og Angre, også ved skrivefeil')
})().catch(e=>{console.error(e);process.exitCode=1});
