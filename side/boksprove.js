// Felles start for stedspor-, tastliste-, spillvalg-, plassbruk-, liteai- og smlbygg-test: en side som i programmet, med oppdiktede data. Er ikke med på siden.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),H=require('./testhjelp.js'),FIL='~/AppData/Local/AltMulig/app/data.json';process.env.TZ='Europe/Oslo';
const mock=H.les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const NU=+new Date('2026-12-28T21:00:00+01:00'),dag=k=>new Date(NU-k*864e5).toISOString().slice(0,10),kl=(k,t)=>+new Date(dag(k)+'T'+t+':00+01:00'),PIKSEL='data:image/gif;base64,R0lGODlhAQABAIAAAP8AAP///yH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';
function data(x={}){const S=['Valheim','Hades II','Genshin Impact','Stardew Valley'],days={},sess=[];
  for(let k=40;k>=0;k--){const a={},h=Array(24).fill(0);S.forEach((n,i)=>{if((k+i)%(i+1))return;const m=80-i*12,s=kl(k,`${15+i}:00`);a[n]=m;sess.push({n,s,e:s+m*6e4,m});h[15+i]+=Math.min(60,m)});a.Discord=60;days[dag(k)]={a,h,ai:[]}}
  return{v:1,imported:true,hide:[],off:false,steam:[],sess,days,apps:{...Object.fromEntries(S.map(n=>[n,{c:'Spill',p:'C:\\G\\'+n+'.exe'}])),Discord:{c:'Prat'}},links:[],ko:[],gacha:[{n:'Genshin Impact'}],...x}}
const lag=()=>{let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))};return{ok,tall:()=>[pass,feil]}};
// Siden med en vei inn til det som er i modulen: p.e('uttrykk'). innen er kode som kjøres før siden.
async function kjor(navn,deler){
  const b=await chromium.launch(),{ok,tall}=lag(),errs=[],html=os.tmpdir()+`/${navn}-${process.pid}.html`,SKRIFT='../program/src/web/geist.woff2',h=H.les('index.html').replace(SKRIFT,()=>require('url').pathToFileURL(__dirname+'/'+SKRIFT).href),i=h.lastIndexOf('</script>');
  fs.writeFileSync(html,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i));
  const apne=async(D=data(),{w=1400,hoy=900,hash='oversikt',mork=false,F={},innen='',siden=html,bar=false}={})=>{
    const c=await b.newContext({viewport:{width:w,height:hoy},timezoneId:'Europe/Oslo',locale:'en-GB',reducedMotion:'reduce',colorScheme:mork?'dark':'light'}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>{if(!/network error/i.test(e.message))errs.push(e.message)});
    H.rolig(p);await p.clock.install({time:NU});if(!bar)await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify(D),...F})})`);if(!bar)await p.addInitScript(()=>{try{sessionStorage.removeItem('altmulig-idel')}catch{}});if(innen)await p.addInitScript(innen);await p.goto('file://'+siden+(hash?'#'+hash:''));
    p.e=s=>p.evaluate(s=>INNE(s),s);p.vent=(n=250)=>H.bolker(p,n).then(()=>H.ro(p));p.til=f=>H.til(p,f);p.gaa=async h=>{await p.evaluate(h=>location.hash=h,h);await p.vent()};p.t=s=>p.locator(s).allInnerTexts().then(L=>L.map(t=>t.replace(/\s+/g,' ').trim()).join('|'));p.fil=async()=>JSON.parse(await p.evaluate(f=>window.__F[f],FIL));
    p.bilde=n=>process.env.BILDER?p.screenshot({path:`${process.env.BILDER}/${navn}-${n}.png`}):0;if(!bar){ok(navn+': siden åpner',await p.til(()=>p.e('!!(store&&loaded)').catch(()=>false)));await p.vent()}return p};
  try{for(const f of deler)await f({apne,ok,b}).catch(e=>ok('kjørte ferdig',false,e.stack))}finally{await b.close();fs.rmSync(html,{force:true})}
  ok('ingen feil på sidene',!errs.length,errs);const[p,f]=tall();console.log(`${p} ok, ${f} feil`);process.exit(f?1:0);
}
module.exports={kjor,data,NU,dag,kl,PIKSEL,FIL};
