// node side/nattblokk-test.js. Kjør oppdelingen som lager nattblokken i Calendar.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/pckal.js','utf8');
const del=new Function('d',`const N=true,pkNatt=false,lo=6,from=k=>new Date(k+'T00:00:00'),pkMest=M=>[...M].sort((a,b)=>b[1]-a[1])[0][0];
${s.slice(s.indexOf('// Er natta lukket'),s.indexOf('  const tips=',s.indexOf('// Er natta lukket')))}
return deler(d)`);
for(const k of ['2026-12-23','2026-03-29','2026-10-25']){
 const t=h=>+new Date(k+'T'+h+':00');
 const x={n:'Alpha',a:3600,b:7200,M:new Map([['Alpha',60]]),L:[{n:'Alpha',s:t('01:00'),e:t('02:00'),vekt:1}]};
 const y={n:'Beta',a:19800,b:27000,M:new Map([['Beta',120]]),L:[{n:'Beta',s:t('05:30'),e:t('07:30'),vekt:1}]};
 const [natt,dag]=del({k,B:[x,y]});
 a.equal(natt.M.get('Beta'),30);a.equal(natt.n,'Alpha');a.equal(dag.hel.M.get('Beta'),120);
 y.L=[{n:'Beta',s:t('05:30'),e:t('06:20'),vekt:.5},{n:'Neste',s:t('06:20'),e:t('07:30'),vekt:1}];
 const [flere]=del({k,B:[x,y]});a.deepEqual([...flere.M],[['Alpha',60],['Beta',15]]);
 const [grovt]=del({k,B:[x,{...x,g:true,L:[]}]});a.equal(grovt.M.get('Alpha'),120)
}
console.log('OK: natt, morgen, vekter, flere programmer, grove timer og begge klokkeskifter')
