// #185. Bare ukas allerede målte dager og økter skal telle i League.
const a=require('node:assert/strict'),fs=require('node:fs');
const les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8').replaceAll('\r\n','\n');
const rad=(n,start)=>les(n).split('\n').find(s=>s.startsWith(start));
const del=(n,navn)=>{const s=les(n),i=s.indexOf('function '+navn+'(');return s.slice(i,s.indexOf('\n}',i)+2)};
let tid=+new Date('2026-12-31T13:00:00');
const ons='2026-12-30',tor='2026-12-31',fre='2027-01-01',uke='2026-12-28';
const from=k=>new Date(k+'T00:00:00'),key=t=>{const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const s=(k,h,m)=>({n:'A',s:+new Date(k+'T'+h+':00:00'),m});
const store={days:{[ons]:{a:{A:10}},[tor]:{a:{A:30}},[fre]:{a:{A:100,B:200}}},sess:[s(ons,18,10),s(tor,12,30),s(tor,18,50),s(fre,12,100)]},før=JSON.stringify(store);
const kode=[rad('liga','const LAG='),rad('liga','const minutter='),rad('liga','const lHva='),rad('liga','function dagerVunnet'),rad('liga','const førsteUke='),rad('ligabord','function lgUkeSum'),rad('ligabord','const lgFire='),del('ligamer','lgUker')].join('\n');
const lesUke=new Function('store','Date','key','from','has','maalteDager','maalteOkter',kode+`
return u=>[minutter('A',u,7),ligaTall('A',u,'dager'),ligaTall('A',u,'okt'),dagerVunnet(['A','B'],u).get('B'),førsteUke('B'),lgSistSpilt('A'),lgUker(()=>true)[0].M.get('A')]`)(store,class extends Date{static now(){return tid}},key,from,Object.hasOwn,()=>Object.keys(store.days).filter(k=>k<=key(tid)),()=>store.sess.filter(x=>x.s<=tid));
a.deepEqual(lesUke(uke),[40,2,30,0,'',tor,40]);
tid=+new Date('2027-01-01T17:00:00');
a.deepEqual(lesUke(uke),[140,3,100,1,uke,fre,140]);
tid=+new Date('2026-12-31T20:00:00');
a.deepEqual(lesUke(uke),[40,2,50,0,'',tor,40]);a.equal(JSON.stringify(store),før);
const aarMer=t=>{tid=+new Date(t);let D;new Function('store','key','dayAt','lgAar','lgOk','lgMedaljer','lgMaaneder','lgHelger',del('ligaar','lgAarMer')+';return lgAarMer')(store,key,()=>new Date(tid),u=>u.slice(0,4),()=>()=>true,()=>'',(l,y,d)=>{D=d;return''},()=>'')({uke});return D.map(d=>d[0])};
a.deepEqual(aarMer('2026-12-30T13:00:00'),[ons]);a.deepEqual(aarMer('2026-12-31T13:00:00'),[ons,tor]);
console.log('OK: League, klokken fram og tilbake over nyttår');
