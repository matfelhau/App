// Etter build.py: node side/lenge-paa-test.js. Bruk --alle for størrelsene ved hvert målepunkt.
// Hvert sprang vekker alle forfalte timere én gang. Åtte timer i dvale i andre døgn.
process.env.TZ='Europe/Oslo';
const {les,rolig,til}=require('./testhjelp.js');
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const start=Date.parse('2027-01-03T06:00:00+01:00'),min=60000,time=60*min,alle=process.argv.includes('--alle');
const sov=t=>t>=18*time&&t<26*time;
const avr=x=>Math.round(x*100)/100;
// Prøv navnene i det felles ytterste rommet, ikke inne i hver funksjon. Sjekk verdien igjen ved hver måling.
function navn(s){return [...new Set([...s.matchAll(/(?:^|[,;\s{])([\p{L}_$][\p{L}\p{N}_$]*)\s*(?:=[^=>]|[,;])/gu)].map(x=>x[1]))]}
function størrelser(N,hent){
  const R={};for(const k of N)try{const v=hent(k);if(Array.isArray(v))R[k]=v.length;else if(v instanceof Set||v instanceof Map)R[k]=v.size}catch{}
  return R
}
function rapport(h,rad,L){
  if(!h)console.log('timer MiB noder lyttere intervaller ventende samlinger');
  console.log(h,...rad,Object.keys(L).length);if(alle)console.log(JSON.stringify(L))
}
function vekst(rader){
  const R={};
  for(const k of new Set(rader.flatMap(Object.keys))){
    const v=rader.map(r=>r[k]??0),økning=v.slice(1).map((x,i)=>x-v[i]);
    if(v.at(-1)>v[0])console.log(k,v.join(' '));
    // Etablering den første dagen er forventet. Krav om fortsatt økning begge de neste dagene.
    if(økning.every(x=>x>=0)&&v[4]>v[0]&&v[8]>v[4]&&v[12]>v[8]){R[k]=v;console.log('Vokser alle tre døgn:',k,v[4],v[8],v[12])}
  }
  return R
}
function måling(){
  let b=10000;
  // De vanlige intervallene får én vekking per kvarter. Mat inn Windows-målinger for hvert minutt.
  const nå=Date.now;
  setInterval(()=>{
    const slutt=nå();
    try{for(let i=14;i>=0;i--){
    const t=slutt-i*60000;Date.now=()=>t;
    const d=new Date(t),h=d.getHours(),m=d.getMinutes(),spill=h>=19&&h<22;
    const n=spill?'Valheim':'Notepad',s=Math.floor(t/1000);
    __send({k:'t',n,p:'C:\\Demo\\'+n+'.exe',d:n,t:'',i:0,b:b+=60,m:100});
    __send({k:'f',c:40,g:70,r:55,w:spill?['Valheim']:[]});
    __send({k:'mu',t:'Sang '+Math.floor(s/240)%40,a:'Artist',p:s%240,l:240,al:'Album',ap:'Spotify'});
    __send({k:'a',l:m<40?[{a:'c',id:'a'+Math.floor(s/3600).toString(16).padStart(12,'0'),t,s:t-m*60000,w:'Prosjekt'}]:[]});
    if(m===40)E376('varsle')('ai',{id:'ai-'+Math.floor(t/3600000),T:'Session finished',s:'Prosjekt'});
    }}finally{Date.now=nå}
  },900000)
}
async function side(){
  const url='https://maya.invalid/',h=les('index.html'),i=h.lastIndexOf('</script>'),N=navn(h);
  const mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
  const s=les('tredogn-test.js'),klokker=s.slice(s.indexOf('function klokker'),s.indexOf('function maalere'));
  const inn=';window.L376=()=>('+størrelser+')('+JSON.stringify(N)+',__k=>eval(__k));window.E376=s=>eval(s);';
  const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
  const b=await chromium.launch(),feil=[],R=[];
  try{
    const c=await b.newContext({timezoneId:'Europe/Oslo',viewport:{width:1400,height:900},reducedMotion:'reduce'}),p=await c.newPage(),cdp=await c.newCDPSession(p);
    p.on('pageerror',e=>feil.push(e.message));
    await p.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html;charset=utf-8',body:h.slice(0,i)+inn+h.slice(i)}):
      r.request().url().endsWith('geist.woff2')?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    const D={v:1,imported:true,links:[],hide:[],apps:{Valheim:{c:'Spill'},Notepad:{c:'Annet'}},days:{},sess:[]};
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify(D)})+')');
    rolig(p);await p.clock.install({time:start});await p.addInitScript(klokker+';klokker()');
    await p.goto(url+'#innstillinger');a.ok(await til(p,()=>p.evaluate(()=>window.E376?.('loaded&&!starting'))));
    await p.clock.runFor(1200);await p.evaluate(måling);await p.evaluate(()=>Object.defineProperty(document,'hidden',{value:true,configurable:true}));
    for(let j=0;j<=72*60;){
      if(j%360===0){
        const [L,T]=await p.evaluate(async()=>{__C.length=0;return [L376(),antKlokker()]});
        await cdp.send('Runtime.discardConsoleEntries');await cdp.send('HeapProfiler.collectGarbage');
        const {usedSize}=await cdp.send('Runtime.getHeapUsage'),{nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters');
        // Første intervall i prøven sender målingene fra Windows.
        rapport(j/60,[avr(usedSize/1048576),nodes,jsEventListeners,T[0]-1,T[1]],L);R.push(L)
      }
      if(j===72*60)break;
      const steg=sov(j*min)?Math.min(26*60-j,360):15;
      if(sov(j*min))await p.clock.setSystemTime(await p.evaluate(()=>Date.now())+steg*min);
      else await p.clock.fastForward(steg*min);
      j+=steg
    }
    const aktivitet=await p.evaluate(()=>E376('[store.sess.length,Object.keys(store.days),store.lytt?.length,Object.values(store.days).map(d=>[d.ai?.length,d.ly?.length,d.a.Valheim]),store.varsler?.length]'));
    console.log('Aktivitet',JSON.stringify(aktivitet));
    a.equal(aktivitet[0],3);a.equal(aktivitet[1].length,4);a.ok(aktivitet[2]>0&&aktivitet[3].every(([ai,mus])=>ai&&mus)&&aktivitet[4]>0);
    const V=vekst(R);
    if(V.lmMinne){
      const {biter,måneder}=await p.evaluate(()=>E376(`(()=>{
        const biter=[...lmMinne.values()].map(x=>x.b.size),før=lmMinne.size,måneder=[];
        for(let i=1;i<=360;i++){const k=pluss("2026-01-01",i);lmMarked(k);lmMarked(k);if(i%30===0)måneder.push(lmMinne.size-før)}
        return {biter,måneder}
      })()`));
      console.log('Markedsdager, innslag',biter.join(' '),'vekst per 30 datoer',måneder.join(' '));
      // En dag til hver dag er riktig, så lenge de eldste kastes. Etter et år skal det stå stille.
      a.equal(måneder.at(-1),måneder.at(-4));a.ok(måneder.at(-1)<=100);delete V.lmMinne
    }
    // Music husker én utregning per dag med musikk, og dagene fra fil ligger der alt. Den skal aldri ha flere innslag enn dagene.
    if(V.msDagH){a.ok(await p.evaluate(()=>E376('msDagH.size<=Object.keys(store.days).length')));delete V.msDagH}
    console.log('Sekunder',avr(process.uptime()));
    a.deepEqual(feil,[]);return V
  }finally{await b.close()}
}
// Egen Node-prosess med opprydding av minnet. Les bare syntetiske filer i prøveområdet.
// Gi modulene en klokke som deler tid, og mål bare de aktive håndtakene.
async function program(){
  const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'maya-lenge-'));
  let t=start;
  class Klokke extends Date{constructor(...a){super(...(a.length?a:[t]))}static now(){return t}}
  const T=new Map,sett=fast=>(fn,ms,...a)=>{const id={unref(){return this}};T.set(id,{fast,fn,ms,neste:t+ms,a});return id},av=id=>T.delete(id);
  const målere={},R=[];
  const spill=()=>{const h=new Klokke().getHours();return h>=19&&h<22};
  function lag(n,d={}){
    const s=les('../program/src/'+n+'.js'),N=navn(s),m={};
    const inn='module.exports=d=>{__les376(k=>eval(k));';
    a.ok(s.includes('module.exports=d=>{'),n);
    new Function('module','require','Date','setTimeout','setInterval','clearTimeout','clearInterval','__les376',s.replace('module.exports=d=>{',inn))(
      m,require,Klokke,sett(false),sett(true),av,av,h=>målere[n]=()=>størrelser(N,h));
    return m.exports({DIR,HOME:DIR,ARTDIR:DIR,fs,path,crypto:require('node:crypto'),spiller:spill,opptatt:()=>false,videoer:()=>DIR,...d})
  }
  try{
    const aktiv=()=>({hale:Math.floor(t/time).toString(16).padStart(12,'0'),t,f:path.join(DIR,Math.floor(t/time)+'.jsonl')});
    const chat=lag('aichat',{erMappe:()=>true,finnProgram:()=>false,logg:async()=>aktiv()});
    const søk=lag('aisok',{filer:k=>k==='c'?[aktiv()]:[],linje:chat._.linje,lesbar:chat._.lesbar});
    const kø=lag('jobber'),lyd=lag('sangko',{tekst:String}),u=lag('utkast'),opptak=lag('opptak',{si(){}}),sky=lag('sky',{opptak}),logg=lag('nylogg');
    kø.type(sky.jobb);await u.LES['utkast:']();
    let S={};
    for(let j=0;j<=72*60;j++){
      t=start+j*min;
      if(j===18*60)logg.dvale();
      if(j&&!sov(t-start)){
        for(const [id,v] of [...T])if(v.neste<=t&&T.has(id)){
          if(v.fast)v.neste=t+v.ms;else T.delete(id);
          await v.fn(...v.a)
        }
        if(j%60===0){S={};kø.spill(spill()?'Valheim':'');await u.SKRIV['utkast:'](JSON.stringify({ny:'Tekst '+j}))}
        if(j%60<40&&j%10===0){
          const x=aktiv();fs.appendFileSync(x.f,JSON.stringify({type:'user',message:{role:'user',content:'Eksempel '+j}})+'\n');
          logg.følg(S,x.f,fs.statSync(x.f));logg.motta(S,{type:'session_meta',payload:{originator:'Codex Desktop',source:'vscode',id:'12345678-1234-1234-1234-'+x.hale}},1e6);
          await chat.LES['aichat:']('c'+x.hale);await søk.LES['aisok:']('{"q":"Eksempel"}')
        }
        lyd.LES['sanglenker:'](JSON.stringify([['Sang '+Math.floor(j/4)%40,'Artist','Album',240]]));
        opptak.LES['opptak:']();sky.LES['sky:']();chat.LES['aispor:']()
      }
      if(j%360===0){
        await new Promise(r=>setImmediate(r));global.gc();
        const mib=avr(process.memoryUsage().heapUsed/1048576),L={};
        for(const [n,f] of Object.entries(målere))for(const [k,v] of Object.entries(f()))L[n+'.'+k]=v;
        const I=[...T.values()].filter(v=>v.fast).length;
        rapport(j/60,[mib,'–',process.eventNames().reduce((s,n)=>s+process.listenerCount(n),0),I,T.size-I],L);R.push(L)
      }
    }
    kø.slutt();a.deepEqual(vekst(R),{})
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
}
async function kjør(){
  if(process.argv.includes('--program'))return program();
  console.log('Hovedprogram');
  const r=require('node:child_process').spawnSync(process.execPath,['--expose-gc',__filename,'--program',...(alle?['--alle']:[])],{stdio:'inherit'});
  console.log('Side');const V=await side();a.equal(r.status,0);a.deepEqual(V,{})
}
kjør().catch(e=>{console.error(e);process.exitCode=1});
