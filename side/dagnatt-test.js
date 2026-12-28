// Your day på Overview når du sitter over midnatt, og timen som går. Kjør etter build.py: node side/dagnatt-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))},errs=[];
const T=t=>+new Date(t),dg=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Oslo'});
// pc er bitene PC-en var i bruk. Timene og tidene i dag regnes fra dem, alt i Alfa.
const data=(nå,pc)=>{const P=pc.map(([a,b])=>[T(a),b?T(b):nå]),idag=dg(nå),days={};
  for(const[a,b]of P)for(let t=a;t<b;t+=6e4){const k=dg(t),D=days[k]||={a:{},h:Array(24).fill(0),ai:[],t:{Alfa:Array(24).fill(0)},f:{Alfa:[]}},h=+new Date(t).toLocaleTimeString('en-GB',{timeZone:'Europe/Oslo',hour:'2-digit'}).slice(0,2);D.a.Alfa=(D.a.Alfa||0)+1;D.h[h]++;D.t.Alfa[h]++}
  const m=t=>{const k=dg(t);let u=t;while(dg(u-6e4)===k)u-=6e4;return u};for(const[a,b]of P)for(const k in days){const m0=m(T(k+'T12:00:00+01:00')),m1=(()=>{let u=m0;while(dg(u)===k)u+=18e5;return u})(),s=Math.max(a,m0),e=Math.min(b,m1);if(e>s)days[k].f.Alfa.push((s-m0)/1e3,(e-m0)/1e3)}
  return{v:1,imported:true,hide:[],off:false,links:[],sess:[],apps:{Alfa:{c:'Annet'}},days,pc:P,pcti:'2026-01-01'}};
(async()=>{const b=await chromium.launch();
const apne=async(nå,pc,form='',w=1400)=>{const nu=T(nå),p=await(await b.newContext({viewport:{width:w,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`try{localStorage.setItem('altmulig-dagform','${form}')}catch{};(${mock})(${JSON.stringify({[FIL]:JSON.stringify(data(nu,pc))})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(200);await p.evaluate(()=>{document.getElementById('tb').click();location.hash='oversikt'});await p.clock.runFor(300);p.t=s=>p.textContent(s).then(x=>x.replace(/[\u00a0\u202f]/g,' '));p.under=()=>p.locator('.dgr .t p.m').first().textContent().catch(()=>'').then(x=>(x||'').replace(/[\u00a0\u202f]/g,' '));return p};
const under=async(navn,nå,pc,re,form)=>{const p=await apne(nå,pc,form),n=await p.locator('.dgr .t p.m').count(),u=n?await p.under():'';ok(navn+(form?' ('+form+')':''),re.test(u),u||'(tom)');ok(navn+': ingen rare tall',!/NaN|undefined|Infinity/.test(await p.t('.dgr')));await p.context().close()};
const Z='+01:00',S='+02:00',N='2026-11-18T08:38:00'+Z;
await Promise.all([
async()=>{ // Hele natten, med to pauser
 const p=await apne(N,[['2026-11-17T16:20:00'+Z,'2026-11-18T02:10:00'+Z],['2026-11-18T02:50:00'+Z,'2026-11-18T08:06:00'+Z],['2026-11-18T08:07:00'+Z]]),u=await p.under();ok('hele natten',/^On since 16:20 yesterday, away 40 min$/.test(u),u);
 ok('timen som går, er skravert der den ikke har vært',Math.abs(await p.$eval('.dsy .col>u',e=>parseFloat(e.style.height))-22/60*100)<1);await p.selectOption('#dagform','dogn');await p.clock.runFor(150);
 ok('hele døgnet har det samme, uten kurve og merke',Math.abs(await p.$eval('.dsy .col>u',e=>parseFloat(e.style.height))-22/60*100)<1&&!await p.locator('.naat,.naa,.dgst').count());
 ok('boksen har de ekte minuttene',/37 min/.test(await p.getAttribute('.col >> nth=8','data-tip')),await p.getAttribute('.col >> nth=8','data-tip'));if(process.env.BILDER)await p.locator('.dgr').screenshot({path:process.env.BILDER+'/dagnatt.png'});
 await p.selectOption('#dagform','dogn');await p.clock.runFor(100);ok('hele døgnet: 24 timer',await p.locator('.dsy .col').count()===24);await p.selectOption('#dagform','sum');await p.clock.runFor(100);ok('lagt sammen er som før',/so far/.test(await p.t('.naat'))&&!await p.locator('.dgst').count());await p.context().close()},
()=>under('hele natten',N,[['2026-11-17T16:20:00'+Z]],/^On since 16:20 yesterday$/,'bilde'),
()=>under('pause rett før midnatt',N,[['2026-11-17T15:00:00'+Z,'2026-11-17T20:30:00'+Z],['2026-11-17T23:50:00'+Z]],/^On since 23:50 yesterday$/),
()=>under('kort pause over midnatt',N,[['2026-11-17T18:00:00'+Z,'2026-11-17T23:55:00'+Z],['2026-11-18T00:20:00'+Z]],/^On since 18:00 yesterday/),
()=>under('lang pause som slutter rett etter midnatt',N,[['2026-11-17T15:00:00'+Z,'2026-11-17T20:30:00'+Z],['2026-11-18T00:10:00'+Z]],/^You started at 00:10/),
()=>under('sov om natten',N,[['2026-11-17T17:00:00'+Z,'2026-11-18T01:00:00'+Z],['2026-11-18T06:10:00'+Z]],/^You started at 06:10/),
()=>under('sov om natten',N,[['2026-11-17T17:00:00'+Z,'2026-11-18T01:00:00'+Z],['2026-11-18T06:10:00'+Z]],/^You started at 06:10$/,'bilde'),
()=>under('mer enn et døgn: bare tiden borte',N,[['2026-11-16T17:00:00'+Z,'2026-11-18T02:10:00'+Z],['2026-11-18T02:50:00'+Z]],/^Away 40 min$/),
()=>under('mer enn et døgn uten pause',N,[['2026-11-16T17:00:00'+Z]],/^$/),
()=>under('en vanlig dag','2026-11-18T15:20:00'+Z,[['2026-11-18T09:12:00'+Z]],/^You started at 09:12$/),
()=>under('klokka stilles tilbake','2026-10-25T08:38:00'+Z,[['2026-10-24T16:20:00'+S]],/^On since 16:20 yesterday/),
()=>under('klokka stilles fram','2026-03-29T08:38:00'+S,[['2026-03-28T16:20:00'+Z]],/^On since 16:20 yesterday/),
()=>under('klokka stilles tilbake, startet om morgenen','2026-10-25T11:20:00'+Z,[['2026-10-25T09:10:00'+Z]],/^You started at 09:10$/,'bilde'),
async()=>{for(const[n,t,s]of[['fire minutter inn i timen','2026-11-18T12:04:00'+Z,false],['fem minutter inn i timen','2026-11-18T12:05:00'+Z,true]]){const p=await apne(t,[['2026-11-18T06:00:00'+Z]],'dogn');ok(n+': bare søyler i Whole day',await p.locator('.dsy .col').count()===24&&!await p.locator('.naa,.dgst').count());
  {const q=await apne(t,[['2026-11-18T06:00:00'+Z]]);const H=await q.$$eval('.dsy .col',E=>E.map(c=>([...c.querySelectorAll('p i')].reduce((a,e)=>a+e.offsetHeight,0)+(c.querySelector('u')?.offsetHeight||0))/c.offsetHeight));ok(n+': søylen er full så langt timen har kommet',H.length>5&&H.every(h=>Math.abs(h-1)<.03),H);await q.context().close()}await p.context().close()}},
async()=>{for(const[t,pc]of[['2026-11-18T00:02:00'+Z,'2026-11-17T20:00:00'+Z],['2026-11-18T01:30:00'+Z,'2026-11-17T20:00:00'+Z]])for(const f of['','dogn','sum','bilde'])for(const w of[1400,420]){const p=await apne(t,[[pc]],f,w);ok(`rett etter midnatt ${t.slice(11,16)} ${f} ${w}`,await p.locator('.dgr').count()===1&&!/NaN|undefined/.test(await p.innerHTML('.dgr')));if(!f&&w===1400)ok('timene som kommer, har ingen søyle',await p.$$eval('.dsy .col.no',E=>E.length>0&&E.every(e=>!e.querySelector('p,u'))));await p.context().close()}},
async()=>{const p=await apne('2026-11-18T12:20:00'+Z,[['2026-11-18T10:00:00'+Z]],'dogn');await p.hover('.mu>div >> nth=0');await p.click('.mu>div >> nth=0 >> .dgna');await p.clock.runFor(100);ok('ingen merkelapp på timen som går',!await p.locator('.naat').count());ok('det festede har sin del av søylen',await p.locator('.dsy .col[data-t="12"] p i').count()===1&&/Alfa/.test(await p.t('.dgr .lg2')));await p.context().close()}
].map(f=>f().catch(e=>ok('prøven kjørte ferdig',false,e.message+e.stack.slice(0,300)))));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})();
