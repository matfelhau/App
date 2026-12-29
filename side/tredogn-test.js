// #259. Etter build.py: node side/tredogn-test.js. Fem nye dokumenter, første besøk i fast rekkefølge.
// 72 timer med ett sidebytte per time. fastForward kjører hvert forfalt intervall én gang per sprang.
// Fjern bare prøvefilene i minnet like før dokument 4 og 5 lukkes, og mål på nytt.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),{les,rolig,til}=require('./testhjelp');
const a=require('node:assert/strict'),url='https://maya.invalid/',fil='~/AppData/Local/AltMulig/app/data.json';
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const start=Date.parse('2026-12-30T18:00:00+01:00'),time=3600000;
const sider=['spill','pc-tid','musikk','ai','okter','samlekort','spending','snarveier','innstillinger','stats','gacha','oversikt'];
const median=L=>[...L].sort((x,y)=>x-y)[Math.floor(L.length/2)],avr=x=>Math.round(x*100)/100;
function eksempel(){
  const {data:d}=require('../program/ytelse-data')(3,new Date(start));
  delete d.market;delete d.mcokt;delete d.opptak;
  const navn=Array.from({length:300},(_,i)=>'Game '+(i+1));
  for(const [n,x] of Object.entries(d.apps))if(x.c==='Spill')delete d.apps[n];
  for(const n of navn)d.apps[n]={c:'Spill'};
  let i=0;
  for(const [j,D] of Object.values(d.days).entries()){
    const m=j<20000-18*1096?19:18;
    D.ly.length=m*3;D.mus=D.mp.Spotify=m*3;
    for(let k=0;k<3;k++){
      const s=d.sess[i],n=navn[i++%300];
      for(const felt of [D.a,D.t,D.f]){felt[n]=felt[s.n];delete felt[s.n]}
      s.n=n;
    }
  }
  return JSON.stringify(d)
}
// Tell bare aktive klokker. Ingen historikk med peker til en gammel funksjon.
function klokker(){
  const T=new Set,I=new Set;
  const {setTimeout:etter,setInterval:hver,clearTimeout:av,clearInterval:slutt}=window;
  window.setTimeout=(f,t,...r)=>{const id=etter(function(...arg){T.delete(id);return f.apply(this,arg)},t,...r);T.add(id);return id};
  window.setInterval=(...r)=>{const id=hver(...r);I.add(id);return id};
  window.clearTimeout=id=>{T.delete(id);I.delete(id);av(id)};
  window.clearInterval=id=>{T.delete(id);I.delete(id);slutt(id)};
  window.antKlokker=()=>[I.size,T.size];
}
function maalere(){
  let vis=0;
  for(const [k,f] of Object.entries(V))V[k]=(...args)=>{const t=__ekteTid();try{return f(...args)}finally{vis+=__ekteTid()-t}};
  window.prove={
    klar:()=>loaded,
    ant:()=>[Object.keys(store.days).length,Object.values(store.apps).filter(x=>x.c==='Spill').length,Object.values(store.days).reduce((n,d)=>n+(d.ly?.length||0)/3,0)],
    bytt:n=>{
      history.replaceState(null,'','#'+n);vis=0;
      const s=__ekteTid();route();const r=__ekteTid();void document.body.offsetHeight;
      const e=__ekteTid();
      if(page!==n||!$('view').textContent.trim())throw Error('Feil side '+n+' → '+page);
      return {side:n,ms:e-s,vis,annet:r-s-vis,layout:e-r}
    },
    tegn:()=>{const s=__ekteTid();draw();void document.body.offsetHeight;return __ekteTid()-s},
    status:()=>{__C.length=0;return {timer:antKlokker(),noder:document.querySelectorAll('*').length,filer:Object.values(__F).reduce((n,x)=>n+(typeof x==='string'?x.length:0),0),t:Date.now()}}
  }
}
async function runde(b,data,lang){
  const c=await b.newContext({viewport:{width:1400,height:900},reducedMotion:'reduce',timezoneId:'Europe/Oslo',serviceWorkers:'block'});
  try{
    const p=await c.newPage(),cdp=await c.newCDPSession(p),feil=[];
    p.on('pageerror',e=>feil.push(e.message));
    const inn='\n('+maalere+')();\n',side=html.slice(0,sl)+inn+html.slice(sl);
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:side}):
      r.request().url()===url+'program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:data})+')');
    rolig(p);await p.clock.install({time:start});await p.addInitScript(klokker);
    await p.goto(url);
    a.ok(await til(p,()=>p.evaluate(()=>window.prove?.klar())));
    a.deepEqual(await p.evaluate(()=>prove.ant()),[1096,300,20000]);
    const bytt=n=>p.evaluate(k=>prove.bytt(k),n),tider=[];
    for(const n of sider){tider.push(await bytt(n));await p.clock.runFor(400)}
    async function maal(h,fjern){
      const T=[];
      for(let i=0;i<5;i++){T.push(await p.evaluate(()=>prove.tegn()));await p.clock.runFor(200)}
      const {timer,noder,filer,t}=await p.evaluate(()=>prove.status());
      await cdp.send('HeapProfiler.collectGarbage');
      const {usedSize}=await cdp.send('Runtime.getHeapUsage'),{nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters');
      let utenFiler;
      if(fjern){
        await p.evaluate(()=>{for(const k of Object.keys(__F))if(typeof __F[k]==='string')delete __F[k]});
        await cdp.send('HeapProfiler.collectGarbage');
        utenFiler=avr((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576);
      }
      console.log({timerEtter:h,tid:new Date(t).toISOString(),JS_MiB:avr(usedSize/1048576),utenFiler,fil_Mtegn:avr(filer/1e6),nodes,noder,lyttere:jsEventListeners,intervall:timer[0],ventende:timer[1],tegn_ms:avr(median(T))});
      return t
    }
    if(lang===3)await maal(0,true);
    if(lang===4){
      const t=await maal(0);
      for(let h=1;h<=72;h++){
        await p.clock.fastForward(time-400-(h%12===0?1000:0));
        await bytt(sider[(h-1)%sider.length]);await p.clock.runFor(400);
        if(h%12===0)a.equal(await maal(h,h===72),t+h*time)
      }
    }
    a.deepEqual(feil,[]);return tider;
  }finally{await c.close()}
}
(async()=>{
  process.env.TZ='Europe/Oslo';
  const data=eksempel(),b=await chromium.launch(),R=[];
  try{
    for(let i=0;i<5;i++)R.push(await runde(b,data,i));
    const A=sider.map((side,j)=>{const L=R.map(r=>r[j]),m=median(L.map(x=>x.ms)),x=L.find(x=>x.ms===m);return{side,ms:avr(m),sidefunksjon:avr(x.vis),øvrig:avr(x.annet),sisteLayout:avr(x.layout)}});
    // Oversikt var allerede åpen ved oppstart.
    console.table(A.filter(x=>x.side!=='oversikt').sort((u,v)=>v.ms-u.ms));
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
