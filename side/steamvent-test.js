// node side/steamvent-test.js. Hold igjen svaret mens dialogen brukes på nytt.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/steamtimer.js','utf8');
const lag=new Function(`
 let store={},loaded=true;const dlg={open:true},svar=[],vist=[];
 const $=k=>k==='dlg'?dlg:dlg[k],esc=x=>x,steamFeil=e=>e.message,say=x=>vist.push(x),steamVis=x=>vist.push(x);
 const steamLes=()=>new Promise((ja,nei)=>svar.push({ja,nei}));
 const skjema=()=>{dlg.open=true;dlg.sfe={};dlg.sg={};dlg.innerHTML='Steam'};
 ${s.slice(s.includes('let steamTur=')?s.indexOf('let steamTur='):s.indexOf('async function steamHent'),s.indexOf('function steamSkjema'))}
 skjema();return {dlg,svar,vist,skjema,hent:steamHent,bytt:()=>store={}}
`);
(async()=>{
 for(const bytte of ['timer','steam','lukket','lager','nyere','samme'])for(const svar of ['konto','spill','feil']){
   const p=lag(),q=p.hent();
   if(bytte==='timer'){p.dlg.open=false;p.skjema();p.dlg.innerHTML='Test 35';delete p.dlg.sfe}
   if(bytte==='steam')p.skjema();
   if(bytte==='lukket')p.dlg.open=false;
   if(bytte==='lager')p.bytt();
   if(bytte==='nyere'){const r=p.hent();p.svar[1].ja({spill:'ny'});await r}
   const før=JSON.stringify([p.dlg,p.vist]);
   if(svar==='feil')p.svar[0].nei(Error('Test'));else p.svar[0].ja(svar==='konto'?{velg:['A','B']}:{spill:'gammel'});
   await q;
   a.equal(før===JSON.stringify([p.dlg,p.vist]),bytte!=='samme',bytte+' '+svar)
 }
 console.log('OK: 18 sene svar, avbrudd, filbytte og aktive svar')
})().catch(e=>{console.error(e);process.exitCode=1});
