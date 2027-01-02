// Sessions → Go to date, #291. Året 00 skal ikke bety «siste gang».
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/periode.js','utf8');
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const lag=new Function('Date','key',s.slice(s.indexOf('const MNDER='),s.indexOf('const datoOkter='))+';return lesDato');
const les=lag(class extends Date{constructor(...v){super(...(v.length?v:[2026,11,29]))}},key);
for(const [t,k] of [['14/11/00','2000-11-14'],['29 feb 00','2000-02-29'],['14/11/01','2001-11-14'],['14/11/99','2099-11-14'],['14/11/2000','2000-11-14'],['14/11','2026-11-14'],['29 feb','2024-02-29'],['31 dec','2025-12-31'],['29 feb 01',''],['14/11/0000',''],['0000-11-14',''],['Nov 14 0000','']])a.equal(les(t),k,t);
// «saturday» er den siste lørdagen før i dag, også over nyttår. 29. desember 2026 er en tirsdag.
for(const [t,k] of [['saturday','2026-12-26'],['last sat','2026-12-26'],['on Monday','2026-12-28'],['tuesday','2026-12-22'],['satisfactory',''],['last','']])a.equal(les(t),k,t);
const jan=lag(class extends Date{constructor(...v){super(...(v.length?v:[2027,0,1]))}},key);a.equal(jan('thursday'),'2026-12-31');a.equal(jan('friday'),'2026-12-25');a.equal(jan('14 nov'),'2026-11-14');
console.log('OK: Sessions med og uten år, årsskifte og skuddår');
