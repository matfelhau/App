// Sessions → Go to date, #291. Året 00 skal ikke bety «siste gang».
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/periode.js','utf8');
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const lag=new Function('Date','key',s.slice(s.indexOf('const MNDER='),s.indexOf('const datoOkter='))+';return lesDato');
const les=lag(class extends Date{constructor(...v){super(...(v.length?v:[2026,11,29]))}},key);
for(const [t,k] of [['14/11/00','2000-11-14'],['29 feb 00','2000-02-29'],['14/11/01','2001-11-14'],['14/11/99','2099-11-14'],['14/11/2000','2000-11-14'],['14/11','2026-11-14'],['29 feb','2024-02-29'],['31 dec','2025-12-31'],['29 feb 01',''],['14/11/0000',''],['0000-11-14',''],['Nov 14 0000','']])a.equal(les(t),k,t);
console.log('OK: Sessions med og uten år, årsskifte og skuddår');
