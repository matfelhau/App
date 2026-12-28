// node side/forgrunn-test.js. Tett veksling mellom to programmer.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const k='2026-12-28',from=k=>new Date(k+'T00:00:00'),d={a:{}},store={days:{[k]:d}};
const h={store,day:()=>d,from,pluss:(k,i)=>{const t=from(k);return new Date(t.setDate(t.getDate()+i)).toLocaleDateString('sv-SE')},
  add:L=>L.reduce((a,b)=>a+b,0),catOf:()=> 'Annet',HIDE:'Ikke mål',rank:M=>[...M].sort((a,b)=>b[1]-a[1]),has:Object.hasOwn};
const logg=les('logg'),f=new Function(...Object.keys(h),'let dirty=false;'+logg.slice(logg.indexOf('const loggSamme'),logg.indexOf('\n',logg.indexOf('const loggSamme'))+1)+logg.slice(logg.indexOf('function loggForan'),logg.indexOf('// Øktene i Claude'))+
  les('pcbruk').split('function pbForstType')[0]+les('pckal').split('const pkStripe')[0]+';return {loggForan,pkFine,pbRegn,pbDag}')(...Object.values(h));
function fyll(n){
  d.f={};d.a={A:n*40/60,B:n*20/60};
  for(let i=0;i<n;i++){const t=+from(k)+9*36e5+i*6e4;f.loggForan('A',t,t+4e4);f.loggForan('B',t+4e4,t+6e4)}
}
fyll(480);console.log('960 bytter, byte i f:',Buffer.byteLength(JSON.stringify(d.f)));
fyll(10);
const [b]=f.pkFine(k,d.f,['A','B']);a.equal(b.b-b.a,600);
a.equal(Math.round(b.M.get('A')*60),400);a.equal(Math.round(b.M.get('B')*60),200);
const sum=f.pbDag(k);a.equal(sum.A[1],400);a.equal(sum.B[1],200);
d.fs=JSON.parse(JSON.stringify(sum));d.fk=1;a.deepEqual(f.pbDag(k),sum);delete d.fk;delete d.fs;
d.a={};const [g]=f.pkFine(k,d.f,['A','B']);a.ok([...g.M.values()].reduce((a,b)=>a+b)<=10.000001);
d.a={A:10,B:3};d.f={A:[0,600],B:[60,240]};const [x]=f.pkFine(k,d.f,['A','B']);a.equal(x.b,600);
console.log('OK: blokklengde, fordeling, eldre dager og lagret sum.');
