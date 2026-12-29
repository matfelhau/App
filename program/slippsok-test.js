// #275. Prøv begge datorekkefølger uten å kontakte Steam eller Wikidata.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/src/core.js','utf8');
const lag=new Function('sokSteam','sokWiki',s.slice(s.indexOf('const likn='),s.indexOf('\n',s.indexOf('const likn=')))+
  s.slice(s.indexOf('const slippsok='),s.indexOf('const slipp=async'))+'return slippsok');
(async()=>{
  const før='2004-01-01',sen='2099-01-01';
  for(const [d,w,id,samme] of [[før,sen,'',false],[sen,før,'',false],[før,før,'',true],[sen,sen,'',true],[før,sen,'17',true],[før,før,'18',false]]){
    const x={n:'Example',s:'17',q:'',d},y={n:'Example',s:id,q:'Q1',d:w};
    const søk=lag(async()=>[{...x}],async()=>[{...y}]),L=JSON.parse(await søk('Example'));
    if(samme)a.deepEqual(L,[{...x,q:'Q1'}]);
    else{a.equal(L.length,2);a.deepEqual(L.find(r=>!r.q),x);a.deepEqual(L.find(r=>r.q),y)}
  }
  console.log('OK: 6 kombinasjoner av datoer og Steam-ID')
})().catch(e=>{console.error(e);process.exitCode=1});
