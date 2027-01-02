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
  const pris=new Function(s.match(/const sokpris=.*/)[0]+'return sokpris')(),b=(c,f)=>({best_purchase_option:{final_price_in_cents:c,formatted_final_price:f}});
  for(const[x,v]of[[b('24500','245,00 kr'),{p:24500}],[b('24500'),{p:24500}],[b('2499','24,99€'),{}],[b('0','0,00 kr'),{}],[b('-5','kr'),{}],[b('1e9','kr'),{}],[{},{}],[{is_free:true,...b('100','1 kr')},{g:1}],[{is_free:'ja'},{}]])a.deepEqual(pris(x),v);
  console.log('OK: 6 kombinasjoner av datoer og Steam-ID, og prisen')
})().catch(e=>{console.error(e);process.exitCode=1});
