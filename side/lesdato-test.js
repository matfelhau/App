// Sessions → Go to date, #291. Året 00 skal ikke bety «siste gang».
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/periode.js','utf8');
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const lag=new Function('Date','key',s.slice(s.indexOf('const MNDER='),s.indexOf('const datoOkter='))+';return lesDato');
const les=lag(class extends Date{constructor(...v){super(...(v.length?v:[2026,11,29]))}},key);
for(const [t,k] of [['14/11/00','2000-11-14'],['29 feb 00','2000-02-29'],['14/11/01','2001-11-14'],['14/11/99','2099-11-14'],['14/11/2000','2000-11-14'],['14/11','2026-11-14'],['29 feb','2024-02-29'],['31 dec','2025-12-31'],['29 feb 01',''],['14/11/0000',''],['0000-11-14',''],['Nov 14 0000','']])a.equal(les(t),k,t);
// «saturday» er den siste lørdagen før i dag, også over nyttår. 29. desember 2026 er en tirsdag.
for(const [t,k] of [['saturday','2026-12-26'],['last sat','2026-12-26'],['on Monday','2026-12-28'],['tuesday','2026-12-22'],['satisfactory',''],['last','']])a.equal(les(t),k,t);
const jan=lag(class extends Date{constructor(...v){super(...(v.length?v:[2027,0,1]))}},key);a.equal(jan('thursday'),'2026-12-31');a.equal(jan('friday'),'2026-12-25');a.equal(jan('14 nov'),'2026-11-14');
// De samme ordene i søket øverst («december», «last week»). Måneden som går, er i år, og uka begynner på mandag.
{const {setning,les}=require('./testhjelp.js'),v=les('soksvar.js'),tid=nå=>{const D=class extends Date{constructor(...v){super(...(v.length?v:nå))}};return new Function('Date','lesDato','const ntPaa=0,p2=n=>String(n).padStart(2,"0");'+["const dayAt=","const LAG="].map((l,i)=>les(['start.js','liga.js'][i]).split('\n').find(x=>x.startsWith(l))).join('\n')+'\n'+setning(v,'SVNO')+'\nconst '+v.match(/SVM=\[.*?\],SVU=\[.*?\];/)[0]+'\n'+setning(v,'svDag')+'\n'+setning(v,'svTid')+';return svTid')(D,lag(D,key))};
 const spenn=(f,t)=>{const r=f(t);return r&&r.a+' '+r.b},des=tid([2026,11,29]),n=tid([2027,0,2]);
 for(const[f,t,k]of[[des,'december','2026-12-01 2026-12-31'],[des,'this month','2026-12-01 2026-12-31'],[des,'november','2026-11-01 2026-11-30'],[des,'last week','2026-12-21 2026-12-27'],[des,'last year','2025-01-01 2025-12-31'],[n,'december','2026-12-01 2026-12-31'],[n,'january','2027-01-01 2027-01-31'],[n,'february','2026-02-01 2026-02-28'],[n,'last month','2026-12-01 2026-12-31'],[n,'last week','2026-12-21 2026-12-27'],[n,'week','2026-12-27 2027-01-02'],[n,'january 2026','2026-01-01 2026-01-31']])a.equal(spenn(f,t),k,t)}
// Bindestrek deler ord både i søket og i merkelappen.
{const k=require('node:fs').readFileSync(__dirname+'/datoord.js','utf8'),f=new Function('doAlt','lesUkedag',k.slice(k.includes('const doOrd')?k.indexOf('const doOrd'):k.indexOf('function doTreff'),k.indexOf('const doDager'))+';return doTreff')(()=>[['2026-12-01','Co-op','Alfa','co-op alfa'],['2026-12-02','Cooking','Alfa','cooking alfa']],()=>null);
 for(const[t,n]of[['co-op',1],['Co-op alfa',1],['co op',1],['cook',1],['co-',2],['alfa',2],['op-co',1],['---',0],['co-zz',0]])a.equal(f(t).length,n,t)}
console.log('OK: Sessions med og uten år, årsskifte og skuddår');
