// #311. Kjør etter build.py. Oppdiktede målinger, ingen filer eller opptak fra PC-en.
const a=require('node:assert/strict'),{les,rolig,til}=require('./testhjelp.js'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const T=Date.parse('2026-12-28T15:50:00+01:00'),k='2026-12-28',fil='~/AppData/Local/AltMulig/app/data.json';
const nær=(x,y)=>a.ok(Math.abs(x-y)<1e-8,x+' skulle vært '+y);
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{for(const nettsted of [false,true]){
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),fra=nettsted?'Eksempel':'Valheim',tilNavn=nettsted?'chrome':'Rocket League';
    const d={v:1,imported:true,apps:{[fra]:{c:'Spill'},[tilNavn]:{c:nettsted?'Nett':'Spill'}},opptak:{sek:120,psek:{[fra]:120}},foer:{[fra]:45,[tilNavn]:25},
      days:{[k]:{a:{[fra]:10,[tilNavn]:5},t:{[fra]:{15:10},[tilNavn]:{15:5}},h:Array(24).fill(0),ai:[],f:{[fra]:[56400,57000],[tilNavn]:[55000,55300]}}},
      sess:[{n:fra,s:T-6e5,e:T,m:10,b:[]}],...(nettsted?{nettsted:[{n:fra,fra:T-6e5,b:tilNavn}]}:{ko:[fra],varselav:[fra],mester:{[fra]:['','','','2026-10-28',''],[tilNavn]:['2026-09-01','','','',''],Stardew:['','','','','']},dagrunde:{n:{t:T-6e5,o:'x',i:0,st:'ask',s:T,h:'pause',L:[[fra,null],['Stardew',null]]}}})};
    try{
      await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:JSON.stringify(d)})+')');rolig(p);await p.clock.install({time:T});
      await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nwindow.prove=s=>eval(s);\n'+html.slice(sl)}):r.abort());
      await p.goto('https://maya.invalid/');const e=s=>p.evaluate(s=>window.prove(s),s);a.ok(await til(p,()=>e('loaded')));
      if(nettsted)await e("nsBort('Eksempel')");else{
        await e("slaaSkjema(medNavn('Valheim'),medNavn('Rocket League'))");await p.click('#slf .bk')
      }
      const lesData=()=>e("structuredClone(store)"),etter=await lesData();nær(etter.days[k].a[tilNavn],15);
      await e("store.opptak.psek.Stardew=600;store.opptak.pkval={Stardew:'stor'};last=0");
      if(!nettsted)await e("store.mester['Rocket League']=['2026-09-01','','2026-12-28','2026-11-01',''];store.mester.Stardew[1]='2026-12-28';store.dagrunde.n.L[0][1]=5;1");
      const mål=nettsted?'chrome':'rocketleague';
      await e("const t="+T+";seen({k:'t',n:'"+mål+"',i:0},t);seen({k:'t',n:'"+mål+"',i:0},t+5000);seen({k:'t',n:'cs2',i:0},t+10000);1");
      const målt=await lesData();nær(målt.days[k].a[tilNavn],15+5/60);nær(målt.days[k].a['Counter-Strike 2'],5/60);
      await p.click('#undo');await e('saving');const s=await lesData(),dag=s.days[k];
      nær(dag.a[fra],10);nær(dag.a[tilNavn],5+5/60);nær(dag.t[tilNavn][15],5+5/60);nær(dag.a['Counter-Strike 2'],5/60);
      a.deepEqual(dag.f[fra],[56400,57000]);a.deepEqual(dag.f[tilNavn],[55000,55300,57000,57005]);
      a.deepEqual(s.opptak.psek,{[fra]:120,Stardew:600});a.equal(s.opptak.pkval.Stardew,'stor');
      a.equal(s.foer[fra],45);a.equal(s.foer[tilNavn],25);
      nær(s.sess.find(x=>x.n===fra).m,10);nær(s.sess.find(x=>x.n==='Counter-Strike 2').m,5/60);
      if(nettsted)a.deepEqual(s.nettsted,d.nettsted);else{
        nær(s.sess.findLast(x=>x.n===tilNavn).m,5/60);a.deepEqual(s.ko,d.ko);a.deepEqual(s.varselav,d.varselav);a.equal(s.samme?.[fra],undefined);
        a.deepEqual(s.mester,{...d.mester,Stardew:['','2026-12-28','','','']});a.deepEqual(s.dagrunde.n.L,[[fra,5],['Stardew',null]])
      }
      console.log('ok',fra)
    }catch(err){feil.push(err);console.error('FAIL',fra,err)}finally{await p.close()}
  }}finally{await b.close()}
  if(feil.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
