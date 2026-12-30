// Gamle svar skal ikke endre filen som er hentet inn mens forespørselen ventet.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const fn=(n,f)=>{const s=les(n),i=s.indexOf('async function '+f+'(');return s.slice(i,s.indexOf('\n}',i)+2)};
const lag=new Function('bytt',`
 const ny=()=>({slipp:[{s:'123',d:'2029'}],slippnei:['123'],aigrense:{c:1},mcokt:[1]});
 let store=ny(),slippProvd=0,dirty=false,vareGaar=false,agHenter=false,agT=0,agTomt=0,mcLeser=false,mcFeil=false;
 const spill={s:'123',n:'Spill',d:'2030'},own=true,loaded=true,demo=false,DOGN=1,DATO=/^20/,mcPaa=true,MC={},AGN={c:1},agSt={},agH={};
 const desk={fs:{readFile:async k=>{if(bytt)store=ny();return JSON.stringify(k==='aigrense:'?{c:{st:'ut'}}:k.startsWith('steamvare:')?{gb:4}:[spill])}}};
 const tom=()=>{},save=tom,soft=tom,say=tom,venterPåFil=()=>false,bibliotek=()=>[],playing=venterPåFil,hentSteamliste=tom,erUte=venterPåFil,setTimeout=tom,has=Object.hasOwn,steamId=x=>x.id,agTegn=tom,agVarsle=tom,mcApent=venterPåFil;
 const leggSlipp=x=>{store.slipp.push(x);store.slippnei=[]},slippFlytt=(x,d)=>x.d=d,mcInn=()=>store.mcokt.push(2);
 ${/^const alderNaa=.*$/m.exec(les('feil'))[0]}
 ${les('slippdra').split('const sdBort')[0]}
 ${fn('slipp','hentSlipp')}
 ${fn('kolater','hentVare')}
 ${fn('aigrense','agHent')}
 ${fn('verdener','mcLes')}
 return {ny,les:()=>store,prøver:[()=>sdHent('https://store.steampowered.com/app/123'),hentSlipp,()=>hentVare([{id:'123'}]),()=>agHent(true),mcLes]}
`);
(async()=>{
 for(const bytt of [false,true])for(let i=0;i<5;i++){
   const p=lag(bytt);await p.prøver[i]();a[bytt?'deepEqual':'notDeepEqual'](p.les(),p.ny(),'prøve '+i+' bytte '+bytt)
 }
 console.log('OK: Steam, størrelser, grenser og verdener med og uten filbytte')
})().catch(e=>{console.error(e);process.exitCode=1});
