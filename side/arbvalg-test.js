// #330 og #331. Et nytt bilde med samme mål og lengde er et nytt bilde, og 30 % er også et valg. Alt er oppdiktet. Kjør: node side/arbvalg-test.js
const a=require('node:assert/strict'),kode=require('fs').readFileSync(__dirname+'/arbanner.js','utf8').replaceAll('\r\n','\n'),rad=s=>require('./testhjelp.js').setning(kode,s);
const lagre=kode.slice(kode.indexOf('function arbLagre'),kode.indexOf('\n}',kode.indexOf('function arbLagre'))+2);
const f=new Function(`let arbF=null;const store={musbild:{}},mbRad=k=>store.musbild[k]||null,mbU=k=>mbRad(k).u,venterPåFil=()=>false,save=()=>{},arbUt=()=>arbF=null;
${rad('const ARBSTREKK=')}
${rad('const ARBS=')}
${lagre}
return{store,arbU,arbN,sett:(ar,U)=>{arbF={ar,U};arbLagre()}}`)();
const foto={id:'topp',m:[400,500],b:'x'.repeat(99)};f.store.musbild['t|a']={f:'spillbilde-1.txt',u:[50,30,1]};
const n=f.arbN('a',foto);a.deepEqual(f.arbU('a',{y:12}),[50,12,1],'uten valg: høyt bilde vises lenger opp');
f.sett('a',[50,30,1]);a.equal(f.arbU('a',{y:12})[1].toFixed(0),'30','valgt 30 % blir stående');
f.sett('a',[50,45,1]);a.deepEqual(f.arbU('a',{y:12}),[50,45,1]);a.equal(f.arbN('a',foto),n,'utsnittet gir ikke et nytt bilde');
f.store.musbild['t|a'].f='spillbilde-2.txt';a.notEqual(f.arbN('a',foto),n,'nytt bilde');
f.store.musbild['a|a']={f:'spillbilde-3.txt'};const e=f.arbN('a',{...foto,id:'eget'});f.store.musbild['a|a']={f:'spillbilde-4.txt'};a.notEqual(f.arbN('a',{...foto,id:'eget'}),e);
console.log('OK: artistbildet');
