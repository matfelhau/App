// node side/mckopier-test.js. Les råtallene gjennom mcInn og summer som i All worlds.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/verdener.js','utf8');
const ny=new Function('setTimeout','desk','DIR','store','save',s.slice(0,s.indexOf('const mcKm='))+`
 MC={v:{}};
 return v=>{mcInn({v});const L=mcMed();return [L.reduce((n,w)=>n+w.tall.b,0),L.reduce((n,w)=>n+(w.g.b.find(x=>x[0]==='stone')?.[1]||0),0)]}
`);
const start=()=>ny(()=>{},{fs:{writeFile:async()=>{},rename:async()=>{}}},'',{sess:[]},()=>{});
const w=(id,b,m=0)=>({id,n:id,f:1,m:id.charCodeAt(0),t:1000,tall:{b,m,t:b*10},g:{b:[['stone',b]]}});
const A=w('a',5000),B=w('b',5300),C=w('c',5300);
{
 const les=start();
 for(const [L,n] of [[[A],5000],[[A,B],5300],[[A,B,C],5300],[[C,B,A],5300],[[A,C],5300],[[A,w('c',5400)],5400],[[A,B,w('c',5400)],5400]])
   a.deepEqual(les(L),[n,n],L.map(x=>x.id).join())
}
{
 // To kopier av A som har fått hver sin fremdrift før neste lesing.
 const les=start();les([A]);
 a.deepEqual(les([A,B,w('c',5100)]),[5400,5400]);
 a.deepEqual(les([A,B,w('c',5100),w('d',5100)]),[5400,5400])
}
{
 const les=start();les([A]);les([A,B]);
 a.deepEqual(les([B]),[5300,5300]);
 a.deepEqual(les([w('b',5400)]),[5400,5400])
}
{
 // Å flytte originalen mens en kopi står igjen, gir ikke en ny kopi.
 const les=start();les([A]);les([A,B]);
 a.deepEqual(les([w('d',5010),B]),[5310,5310]);
 a.deepEqual(les([B,w('d',5010),C]),[5310,5310])
}
console.log('OK: kopi av kopi, søsken, slettet kilde, ny lesing og tall per blokk')
