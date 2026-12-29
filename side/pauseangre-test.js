// Pause skal ikke endre hvilke svar som er ferdige. Angre skal gi tilbake den samme stoppen.
// Kjør node side/pauseangre-test.js etter build.py. Bare oppdiktede økter og varsler.
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f,'utf8');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
function prøve(){
  const feil=[],sjekk=(t,v)=>{if(!v)feil.push(t)},id='xaaaaaaaaaa01',t=Date.now()-6e5,rad={id,w:'Example',t,m:5};
  const r={id,e:t,tit:'Example',A:[],state:'failed',galt:true,ferdig:false,svart:0};
  const antall=o=>{const K={tur:[],lest:[],lagt:[],vent:[],stopp:[]};K[aiKol(o)].push(o);return fdFerdig(K,[]).filter(x=>x.id===id).length};
  for(const [navn,o,n] of [['feil',r,0],['stopp',{...r,state:'stopped',galt:false},0],['venter',{...r,state:'blocked',galt:false},0],['svar',{...r,state:'done',galt:false,svart:t},1]]){
    AINAA={L:[o]};sjekk(navn+' før',antall(o)===n);aiPause(id);
    sjekk(navn+' på pause',aiKol(o)==='lagt'&&antall(o)===n);undone();sjekk(navn+' etter',antall(o)===n)
  }
  let sendt=0;vTilWindows=()=>sendt++;store.varsel={ai:{w:true,m:true}};
  for(const valg of ['lest','ulest','aktiv','ny tid','annen']){
    ais=[];AINAA={L:[r]};store.varsler=[];store.aistopp=[rad];
    const v={id:'ai',t:'ai',T:'Codex has stopped',l:valg==='lest',at:t+3e5};store.varsler.push(v);
    aiPause(id);sjekk('fjernet '+valg,!store.aistopp?.length&&!store.varsler.length);
    if(valg==='aktiv')AINAA={L:[{...r,state:'working',galt:false}]};
    if(valg==='ny tid')ais=[{a:'x',id:id.slice(1),t:t+1}];
    if(valg==='annen'){store.aistopp=[{...rad,id:'xaaaaaaaaaa02',t:t+1}];store.varsler=[{...v,at:t+4e5,l:false}]}
    undone();const V=store.varsler.filter(x=>x.id==='ai'),L=store.aistopp||[];
    if(valg==='aktiv'||valg==='ny tid')sjekk(valg,!L.length&&!V.length);
    else if(valg==='annen')sjekk(valg,L.length===2&&L[0].id==='xaaaaaaaaaa02'&&L[1].id===id&&V.length===1&&V[0].at===t+4e5&&!V[0].l);
    else sjekk(valg,L.length===1&&L[0].id===id&&L[0].t===t&&V.length===1&&V[0].at===v.at&&V[0].l===v.l)
  }
  sjekk('ingen nye Windows-varsler',!sendt);return feil
}
(async()=>{
  const b=await require(process.env.PLAYWRIGHT||'playwright').chromium.launch();
  try{
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),{rolig,til}=require('./testhjelp.js');
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify({days:{},sess:[],apps:{},imported:true})})+')');
    rolig(p);await p.clock.install({time:new Date('2026-12-28T12:00:00Z')});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nglobalThis.klar=()=>loaded;globalThis.prøve='+prøve.toString()+';\n'+html.slice(sl)}):r.abort());
    await p.goto('https://maya.invalid/');a.ok(await til(p,()=>p.evaluate(()=>globalThis.klar?.())));
    a.deepEqual(await p.evaluate(()=>globalThis.prøve()),[]);console.log('OK: ferdige svar og angre pause med stoppvarsel')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
