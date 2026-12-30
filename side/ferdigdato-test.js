// Kort med skadet dato skal ikke stanse listen over fullførte spill.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),rad=(n,t)=>les(n).split('\n').find(x=>x.startsWith(t));
const del=(n,t)=>{const s=les(n),i=s.indexOf(t);return s.slice(i,s.indexOf('\n}',i)+2)};
const prøv=new Function('store',`
 const p2=x=>String(x).padStart(2,'0'),loggObj=o=>o&&typeof o==='object'&&!Array.isArray(o),obj2=o=>loggObj(o)?o:{};
 const demo=false,RANG=[['a']],jHvor=()=>true,mandag=()=>'';
 ${rad('start','const dayAt=')}
 ${rad('dekning','const dekDato=')}
 ${rad('steamtimer','const maaltTil=')}
 ${del('ko','function renskKo(')}
 ${rad('pass','const passer=')}
 ${rad('jakt','const JMAKS=')}
 ${rad('jakt','const jNyttAar=')}
 ${rad('jakt','const jakter=')jValg=')}
 ${rad('jakt','const jFri=')}
 ${rad('maaned','function renskMnd(')}
 ${rad('trenger','function renskNxt(')}
 renskKo(store);renskMnd(store);renskNxt(store);
 return {kort:store.fullfort.map(f=>f.id),pass:passer().map(p=>p.id),jakt:!!jakten(),fri:jFri(store.jakt),steam:store.steamda,mnd:store.mnd,nxt:store.nxt.skjul}
`);
const kort=(id,d)=>({id,d,n:'Test',m:10,k:8}),dag='2024-02-29';
for(const d of [[dag],null,{},42,'2025-02-29','2024-13-01','2025-04-31','2026-00-10','2024-01-00','2024-1-1']){
 const s={fullfort:[kort('a',dag),kort('b',d),kort('c','2026-10-25')],pass:[dag,d].map((slutt,id)=>({slutt,id:String(id),n:'Test',max:10,L:[[10,1]]})),jakt:{n:'Test',r:'a',til:d,fri:[d]},steamda:{d,m:{}},mnd:{'2024-02':{d:dag},'2025-03':{d}},nxt:{skjul:{a:dag,b:d}}};
 const r=prøv(s);a.deepEqual(r.kort,['a','c']);a.deepEqual(r.pass,['0']);a.equal(r.jakt,false);a.deepEqual(r.fri,[]);a.ok(!r.steam);a.deepEqual(r.mnd,{'2024-02':{d:dag}});a.deepEqual(r.nxt,{a:dag})
}
console.log('OK: ti skadde datoer, skuddår og gyldige rader på begge sider');
