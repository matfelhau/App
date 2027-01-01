// #185. Avspillinger skal dukke opp igjen når klokken tar dem igjen.
process.env.TZ='Europe/Oslo';
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,fra,til)=>{const s=les(n);return require('./testhjelp.js').utsnitt(s,fra,til)};
const lag=new Function('store','Date','from','key',[
  'const likN=String,sjNokkel=String,lyNr=0;',
  del('lytt','let LYKAN=','/* ---------- Av og på'),
  del('musikkside','let msHusk=','function msPeriode'),
  del('musokt','const moPaa=','function moSkriv'),
  del('musokt','const moGanger=','const moApnet='),
  'return {msAlle,lyDag,moGanger,moRaa}'
].join('\n'));
const from=k=>new Date(k+'T00:00:00'),key=t=>new Date(t).toLocaleDateString('sv-SE');
for(const k of ['2026-03-29','2026-10-25','2026-12-31']){
  const dag=+from(k),natt=from(k).setDate(from(k).getDate()+1),t=natt/1000,s=t-dag/1000;
  let nå=natt-60000;
  const store={days:{},sess:[]},m=lag(store,{now:()=>nå},from,key);
  a.deepEqual(m.msAlle(),[]);
  store.lytt=store.sanger=[['One','Band',120,'Album']];
  store.days[k]={ly:[0,s-60,75,0,s-30,15]};
  store.days[key(natt)]={ly:[0,0,30]};
  store.sess=[{s:nå,e:natt+90000,mu:[0,t-60,0,t-30]},{s:natt,mu:[0,t]}];
  const før=JSON.stringify(store);
  for(const [sek,ant] of [[-60,1],[-31,1],[-30,2],[0,3],[-50,1]]){
    nå=natt+sek*1000;
    a.equal(m.msAlle().length,ant,k+' '+sek);
    a.equal(m.lyDag(k).length,Math.min(ant,2));
    a.equal(m.moGanger().get(0),ant);
    a.equal(m.moRaa(store.sess[0]).length,2);
    a.strictEqual(m.msAlle(),m.msAlle());
    a.equal(JSON.stringify(store),før)
  }
}
console.log('OK: musikk ved klokkehopp, sommertid, vintertid og nyttår')
