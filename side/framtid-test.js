// node side/framtid-test.js etter build.py. Historikk når klokken stilles tilbake (#184, #185).
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f,'utf8');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
function prøve(){
 const feil=[],sjekk=(t,v)=>{if(!v)feil.push(t)},nå=Date.now(),i='2026-12-26',f='2026-12-27',n='Example';
 store.apps={[n]:{c:'Spill'}};store.fra=+from('2026-12-01');store.pcti='2026-12-01';
 store.days={};store.lytt=[['Eksempel','Artist',180,'']];
 for(const [k,m] of [[i,30],[f,60]]){
   const h=Array(24).fill(0);h[12]=m;
   store.days[k]={h,a:{[n]:m},t:{[n]:{12:m}},f:{[n]:[43200,43200+m*60]},ly:[0,43200,120]}
 }
 const økt=(s,m)=>({n,s,e:s+m*60000,m,b:[]});
 store.sess=Array.from({length:5},(_,j)=>økt(+from(i)+12*36e5-j*864e5,30));
 store.sess.push(økt(+from(f)+12*36e5,150));
 const før=JSON.stringify([store.days,store.sess,store.lytt]);
 sjekk('Habits',lnOkter().length===5);
 sjekk('PC time',!pkBlokker(f).B.length&&pkBlokker(i).B.length===1);
 sjekk('dagssum',mins(-1)===0&&mins(0)===30);
 sjekk('gruppering',group(0,-1,'','a').get(n)===30);
 sjekk('Library',bibTider().tid.get(n)===30&&bibTider().sist.get(n)<=nå);
 const x=samling()[0];sjekk('Cards',x.m===30&&x.ok===5&&x.long===30);
 sjekk('musikk',msAlle().length===1);
 // Senere samme dag og etter midnatt skal tallene komme tilbake uten at brukeren gjør noe.
 const klokke=Date;let tikk=nå;globalThis.Date=class extends klokke{constructor(...a){super(...(a.length?a:[tikk]))}static now(){return tikk}};
 try{
   const t=(nå-from(i))/1000+300;
   store.days[i].ly.push(0,t,60);
   sjekk('senere sang',msAlle().length===1&&lyDag(i).length===1);
   tikk=nå+600000;
   sjekk('klokken tar igjen sangen',msAlle().length===2&&lyDag(i).length===2);
   tikk=+from(f)+16*36e5;
   sjekk('neste dag',msAlle().length===3&&gameSess().length===6&&bibTider().tid.get(n)===90&&pkBlokker(f).B.length===1);
   store.days[i].ly.length=3
 }finally{globalThis.Date=klokke}
 sjekk('tilbake igjen',msAlle().length===1&&gameSess().length===5&&bibTider().tid.get(n)===30);
 sjekk('ingen sletting',JSON.stringify([store.days,store.sess,store.lytt])===før);
 const natt=økt(+from(i)-60000,5);store.sess.push(natt,økt(nå+60000,150));
 sjekk('over midnatt',gameSess().includes(natt));sjekk('senere i dag',gameSess().length===6);
 return feil
}
(async()=>{
 const b=await require(process.env.PLAYWRIGHT||'playwright').chromium.launch();
 try{
  const p=await b.newPage({timezoneId:'Europe/Oslo'});
  await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify({days:{},sess:[],apps:{},imported:true})})+')');
  await p.clock.install({time:new Date('2026-12-26T20:20:00Z')});
  await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nglobalThis.klar=()=>loaded;globalThis.prøve='+prøve.toString()+';\n'+html.slice(sl)}):r.abort());
  await p.goto('https://maya.invalid/',{timeout:90000});await p.waitForFunction(()=>globalThis.klar?.());
  a.deepEqual(await p.evaluate(()=>globalThis.prøve()),[]);console.log('OK: økter, PC time, Library, Cards, musikk, midnatt og lagrede data')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
