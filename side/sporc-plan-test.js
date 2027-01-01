// Et ufullstendig svar skal ikke fjerne tidligere spill fra Coming soon eller Wishlist.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const store={slipp:[{s:'7',n:'Før',w:'o',d:'2027-02-01'}],onsker:{l:[{s:'7',n:'Før',w:1}]}};
const {slInn,olnInn,planen}=new Function('store',[
 'const DATO=/^2027-/,setTimeout=()=>{},setInterval=()=>{},document={addEventListener(){}},bibliotek=()=>[],navnene=x=>[x.n],erUte=()=>false,likt=String,until=()=>100,uid=()=>"a",slippFlytt=()=>{};',
 'const planValgte=()=>[],medNavn=n=>({n}),skjulteNavn=()=>new Set(["Ny"]),skjultNavnX=x=>skjulteNavn().has(x.n),rekke=(a,b)=>a.localeCompare(b);',
 les('onske'),les('onskeliste'),
 les('kalender').split('\n').filter(s=>s.startsWith('const kalSlipp=')).join(''),
 les('kalender').split('const slippMnd=')[1].split('const tilRammen=')[0].replace(/^/,'const slippMnd='),
 'return {slInn,olnInn,planen}'
].join('\n'))(store);
const r=['8','Ny','2027-01-01'];
slInn('o',[r,r],4);olnInn([r,r],4);
const navn=planen(2027).filter(Boolean).map(x=>x.n);
console.log('Årsplan',navn,'slipp',store.slipp.map(x=>x.s));
a.deepEqual(store.slipp.map(x=>x.s),['7','8']);
a.deepEqual(store.onsker.l.filter(x=>x.w).map(x=>x.s),['7','8']);
a.deepEqual(navn,['Før']);
console.log('OK: unike spill i begge lister og bare synlige i årsplanen');
