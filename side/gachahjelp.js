// Felles for prøvene av det som ligger rundt kortene på Gacha og på Events (gachatrukket, gachamnd, gachasmal, eventhar, eventgave og eventvent). Alt er oppdiktet.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),T=require('./testhjelp.js');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').replace(/\r\n/g,'\n').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/app/data.json';
const NAA=+new Date('2027-01-02T21:00:00+01:00'),DAG=864e5,dag=k=>new Date(NAA-k*DAG+36e5).toISOString().slice(0,10),G='Genshin Impact',S='Honkai: Star Rail',Z='Zenless Zone Zero',N='Neverness to Everness';
const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const data=(L=[G,S,Z,N],o={})=>({v:1,imported:true,hide:[],off:false,links:[],ko:[],fullfort:[],slipp:[],pass:[],foer:{},sess:L.map((n,i)=>({n,s:NAA-(i+20)*36e5,e:NAA-(i+20)*36e5+24e5,m:40})),days:Object.fromEntries([1,2].map(k=>[dag(k),{a:Object.fromEntries([...L,'Valheim'].map(n=>[n,30])),h:Array(24).fill(0),ai:[]}])),apps:Object.fromEntries([...L,'Valheim'].map(n=>[n,{c:'Spill',p:'C:\\G\\'+n.replace(/\W/g,'')+'.exe'}])),...o});
// En lesing fra et opptak, slik lestsider: gir den.
const les=(spill,type,k,d={},kl=NAA-36e5,x={})=>({id:'okt00001',spill,type,k,d,t:60,kl,...x});
async function start(L){
  const HTML=path.join(os.tmpdir(),`gachahjelp-${process.pid}.html`),h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.lastIndexOf('</script>');fs.writeFileSync(HTML,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i));
  const b=await chromium.launch(),R={pass:0,feil:0},errs=[],ok=(n,c,x='')=>{c?R.pass++:R.feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))};
  const apne=async(D,side='gacha',{w=1400,h=1000,F={},mork=false}={})=>{
    const p=await(await b.newContext({viewport:{width:w,height:h},locale:'en-GB',timezoneId:'Europe/Oslo',reducedMotion:'reduce',colorScheme:mork?'dark':'light'})).newPage();p.on('pageerror',e=>{if(!/network error/i.test(e.message))errs.push(e.message)});p.setDefaultTimeout(15e3);
    await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify(D),...F})})`);T.rolig(p);await p.clock.install({time:NAA});await p.goto('file://'+HTML+'#'+side);
    p.i=s=>p.evaluate(s=>INNE(s),s);p.vent=ms=>p.clock.runFor(ms);await T.til(p,()=>p.i('!!(store&&loaded)').catch(()=>0),{steg:200});await p.vent(900);
    p.t=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\s+/g,' ').trim()).join(' / '),s);p.til=async h=>{await p.evaluate(h=>location.hash=h,h);await p.vent(500)};p.trykk=async s=>{await p.locator(s).first().click();await p.vent(200)};
    // Venter til noe er sant, med klokken i siden.
    p.blir=async(f,n=60)=>{for(let i=0;i<n;i++){if(await(typeof f==='string'?p.i(f):f()))return true;await p.vent(100);await new Promise(r=>setTimeout(r,10))}return false};
    p.bilde=async n=>{if(process.env.BILDE)await p.screenshot({animations:'disabled',path:process.env.BILDE+'/'+n+'.png'})};
    p.bred=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);p.lagret=async()=>{await p.vent(3e3);return JSON.parse(await p.evaluate(f=>__F[f],FIL))};p.slutt=()=>p.context().close();return p};
  try{for(const f of L)await f({apne,ok,b})}catch(e){console.log(e);R.feil++}finally{await b.close();try{fs.unlinkSync(HTML)}catch{}}
  ok('ingen feil på siden',!errs.length,errs);console.log(R.pass+' ok '+R.feil+' feil');process.exit(R.feil?1:0);
}
module.exports={start,data,les,dag,NAA,DAG,G,S,Z,N,PNG};
// Et banner eller et event, slik det ligger i store.evdato.
module.exports.ev=(k,y,n,a,b,x={})=>({i:`${k}:${y}:${n.toLowerCase().replace(/\W/g,'')}:${dag(-a)}`,k,y,n,a:dag(-a)+'T12:008',b:b===null?'':dag(-b)+'T20:008',u:'1',...x});
module.exports.evd=(l,x={})=>({evdato:{t:{gi:NAA,sr:NAA,zz:NAA,nte:NAA},l,f:{},...x}});
