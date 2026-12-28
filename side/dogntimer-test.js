// Your day ved klokkeskift. Kjør node side/dogntimer-test.js etter build.py.
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f,'utf8');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
function prøve(){
  const feil=[],sjekk=(t,v)=>{if(!v)feil.push(t)};
  store.apps={Example:{c:'Spill'}};store.dagfest='Example';
  function dag(d,i,m,f){
    const h=Array(24).fill(0);h[i]=m;
    store.days[d]={h,a:{Example:m},t:{Example:{[i]:m}},f:{Example:f}};
    return -until(d)
  }
  const høst=dag('2026-10-25',2,120,[7200,14400]),vår=dag('2026-03-29',3,30,[7200,9000]),vanlig=dag('2026-10-26',2,60,[7200,10800]);
  const x=document.createElement('div');
  for(filt of ['','Spill']){
    x.innerHTML=dgMinutt(høst);
    sjekk('02 er to timer '+filt,x.querySelector('.dgq b')?.textContent==='2 h');
    sjekk('samme bredde '+filt,[...x.querySelectorAll('.dgq p>i')].every(e=>parseFloat(e.style.width)<=100));
    x.innerHTML=dgMinutt(vanlig);
    sjekk('vanlig 02 '+filt,x.querySelector('.dgq b')?.textContent==='1 h')
  }
  filt='';sjekk('festet',festTimer(høst)[2]===120);
  sjekk('to timer i utvalg',stykkeProg(høst,2,3).get('Example')===120);
  for(const [f,t] of [[2,2.5],[2.25,2.75],[2.5,3]]){
    dagStykke=[f,t];
    sjekk('ingen aktivitet '+f,!stykkeProg(vår,f,t).size);
    const h=mestListe(vår).h;
    sjekk('forklaring '+f,h.includes('This hour didn’t exist that day')&&!/away from|Nothing used|used in/.test(h))
  }
  sjekk('etter hoppet',stykkeProg(vår,2.5,3.25).get('Example')===15);
  sjekk('før hoppet',dagSek(vår,2.75)-dagSek(vår,1.75)===900);
  sjekk('vanlig dag',stykkeProg(vanlig,2,2.5).get('Example')===30);
  sjekk('midnatt',dagSek(vår,24)===82800&&dagSek(høst,24)===90000&&dagSek(from('2026-12-31'),24)===86400);
  delete store.days['2026-03-29'].f;
  sjekk('timer uten intervaller',stykkeProg(vår,2.5,3.5).get('Example')===15);
  return feil
}
(async()=>{
  const b=await require(process.env.PLAYWRIGHT||'playwright').chromium.launch();
  try{
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),{rolig,til}=require('./testhjelp.js');
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify({days:{},sess:[],apps:{},imported:true})})+')');
    rolig(p);await p.clock.install({time:new Date('2026-12-28T12:00:00Z')});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nglobalThis.klar=()=>loaded;globalThis.prøve='+prøve.toString()+';\n'+html.slice(sl)}):r.abort());
    await p.goto('https://maya.invalid/');a.ok(await til(p,()=>p.evaluate(()=>globalThis.klar?.())));
    a.deepEqual(await p.evaluate(()=>globalThis.prøve()),[]);console.log('OK: minutter, festet program og utvalg ved begge klokkeskift')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
