// Music med mange års musikk og mange spillelister: tallene som huskes, er nøyaktig de samme som når alt regnes på nytt, og gamle dager regnes ikke om igjen. Alt er oppdiktet. Kjør etter build.py: node side/mus10-test.js
const fs=require('fs'),{chromium}=require('playwright'),{itur,sidetid,utenGlid}=require('./testhjelp.js');
const les=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),FIL='~/AppData/Local/AltMulig/app/data.json',NU=+new Date('2026-12-28T21:00:00+01:00');
const html=les('index.html'),i=html.lastIndexOf('</script>'),SIDE=__dirname+'/mus10-'+process.pid+'.tmp.html';fs.writeFileSync(SIDE,html.slice(0,i)+';globalThis.INNE=s=>eval(s);'+html.slice(i));process.on('exit',()=>fs.rmSync(SIDE,{force:true}));
// Alltid de samme tallene fra samme frø.
const tilf=z=>()=>(z=(Math.imul(z,1103515245)+12345)>>>0)/4294967296;
const DAGER=430,dagnr=(n,t=12)=>{const d=new Date(Date.UTC(2026,11,28-n,t));return d.toISOString().slice(0,10)};
function data(ant=0,store=0){
  const r=tilf(11),v=L=>L[Math.floor(r()*L.length)],F=['Velvet','Amber','Hollow','Silver','Northern','Paper','Quiet','Crimson'],E=['Harbour','Lanterns','Orchard','Signals','Foxes','Tides','Engines','Meadow'],O=['Clear','Salt','Winter','Neon','Slow','Glass','Paper','Golden'],P=['Window','River','Morning','Static','Letters','Garden','Summer','Roads'];
  const A=Array.from({length:60},(_,i)=>F[i%8]+' '+E[(i>>3)%8]),lytt=Array.from({length:400},(_,i)=>[O[i%8]+' '+P[(i>>3)%8]+(i%5?'':' (Live)')+(i>63?' '+(i>>6):''),A[Math.floor(r()*r()*60)],150+Math.floor(r()*150),i%7?'Album '+i%40:'',i%9?'Spotify':'TIDAL']);
  // To rader for den samme sangen, fra hvert sitt album.
  lytt.push([lytt[3][0],lytt[3][1],lytt[3][2],'Another Album','Spotify'],[lytt[3][0].toUpperCase(),lytt[3][1],lytt[3][2],'Third Album','Spotify']);
  const days={},sess=[];for(let n=DAGER;n>=0;n--){const k=dagnr(n),ly=[],t0=Math.floor(r()*6e4);let t=t0;const ant=n?Math.floor(r()*r()*30):6;for(let j=0;j<ant&&t<86000;j++){const i=Math.floor(r()*r()*lytt.length),m=Math.floor(r()*lytt[i][2])+1;ly.push(i,n?t:60000+j*300,m);t+=m+Math.floor(r()*900)}
    days[k]={a:{Spotify:60},h:Array(24).fill(0),ai:[],...(ly.length?{ly}:{})};if(n%3===0){const s=+new Date(k+'T00:00:00Z')+t0*1e3;sess.push({n:v(['Valheim','Celeste']),s,e:s+36e5,m:60})}if(n%4===0){days[k].akt={c1:[t0,t0+4000]};days[k].ak={c1:['c','maya',1,1]}}}
  const sjanger=Object.fromEntries(A.slice(0,40).map((a,i)=>[a.toLowerCase(),[1,i%6?[v(['indie','rock','ambient','jazz','folk'])]:[],'NO','']])),lister=Array.from({length:ant},(_,i)=>({id:'l'+i,n:v(F)+' mix '+i,at:NU-i*36e5,s:Array.from({length:i<store?300:3+i%20},()=>{const s=v(lytt);return[s[0],s[1],s[3],s[2],...(i%2?['a'.repeat(21)+i%10]:[])]})}));
  return{version:1,days,sess,lytt,sjanger,lister,apps:{Valheim:{c:'Spill'},Celeste:{c:'Spill'},Spotify:{c:'Musikk'}}};
}
// Slik tallene ble regnet før, uten å huske noe.
const GAMMEL=String.raw`
globalThis.gAlle=()=>{const D=store.days,S=store.lytt||[],t=Date.now(),nå=key(t),P=[];for(const k of Object.keys(D).sort())if(k<=nå&&D[k].ly)for(const x of lyDag(k,Infinity)){if(x.s*1000>t)continue;const s=S[x.i];if(s[0])P.push({...x,k,t:s[0],a:s[1],ar:sjNokkel(s[1]),al:S[x.opprinnelig]?.[3]||s[3]})}return P};
globalThis.gSum=P=>{const A=new Map,S=new Map;let m=0,n=0;for(const x of P){m+=x.m;const f=x.m>=30;if(f)n++;if(x.ar){const r=A.get(x.ar)||{k:x.ar,n:x.a,m:0,c:0,S:new Set};r.m+=x.m;if(f){r.c++;r.S.add(x.i)}A.set(x.ar,r)}const s=S.get(x.i)||{i:x.i,t:x.t,a:x.a,al:x.al,m:0,c:0};s.m+=x.m;if(f)s.c++;S.set(x.i,s)}return{m,n,A:[...A.values()].sort((a,b)=>b.m-a.m),S:[...S.values()].filter(s=>s.c).sort((a,b)=>b.c-a.c||b.m-a.m)}};
globalThis.gSj=P=>{const T=new Map;let kjent=0,ukjent=0;for(const x of P){const g=sjFor(x.ar)[0];if(!g){ukjent+=x.m;continue}kjent+=x.m;const r=T.get(g)||{g,m:0,A:new Map};r.m+=x.m;r.A.set(x.ar,(r.A.get(x.ar)||0)+x.m);T.set(g,r)}return{kjent,ukjent,alt:kjent+ukjent,L:[...T.values()].sort((a,b)=>b.m-a.m)}};
globalThis.gImens=P=>{const G=new Map,D=new Map,X=maAktive(store.sess);let kode=0,annet=0;for(const x of P){if(!D.has(x.k))D.set(x.k,[]);D.get(x.k).push(x)}for(const[k,M]of D){const U=maBiter([...maKoding(k,M).values()].flatMap(o=>o.T));for(const x of M){const m=maKutt(x,X,(a,b,n)=>G.set(n,(G.get(n)||0)+(b-a))),c=maLedig(x,U,X);kode+=c;annet+=Math.max(0,x.m-m-c)}}return{G,spill:add([...G.values()]),kode,annet}};
globalThis.gSok=P=>{const S=new Map,ta=(t,a,al)=>{const k=sjNokkel(a)+'\n'+likN(t);let r=S.get(k);if(!r)S.set(k,r={t,a,al:al||'',c:0,m:0});else if(!r.al&&al)r.al=al;return r};for(const x of P){if(!x.t||!x.a)continue;const r=ta(x.t,x.a,x.al);r.m+=x.m;if(x.m>=30)r.c++}for(const l of store.lister||[])for(const x of l.s)if(x[0]&&x[1])ta(x[0],x[1],x[2]);return[...S.values()].sort((a,b)=>b.c-a.c||b.m-a.m)};
globalThis.gTekst=s=>{const NØY=new Set(fnAlle().flatMap(f=>f.S.map(x=>x.u)));return JSON.stringify(s,function(k,v){if(NØY.has(this))return v;const d=k==='3'&&typeof this[1]==='string'?1e3:k==='2'&&typeof this[1]==='string'?1e6:100;return typeof v==='number'?Math.round(v*d)/d:v})};
// Også rekkefølgen i Map og Set skal være lik.
globalThis.T=x=>JSON.stringify(x,(k,v)=>v instanceof Map?['M',...v]:v instanceof Set?['S',...v]:v);
globalThis.gLik=()=>{const U=[],lik=(n,a,b)=>{if(T(a)!==T(b))U.push(n)},Q=gAlle(),P=msAlle();lik('avspillingene',P,Q);
  for(const per of['uke','mnd','aar','alt'])for(const bak of per==='alt'?[0]:[0,1,3]){const p=msPeriode(per,bak),a=msInni(p),b=Q.filter(x=>x.k>=p.a&&x.k<=p.b),n=per+bak;lik(n+' i perioden',a,b);const{m,n:ant,A,S}=msSum(a);lik(n+' summen',{m,n:ant,A,S},gSum(b));const s=sjSum(a);lik(n+' sjangrene',{kjent:s.kjent,ukjent:s.ukjent,alt:s.alt,L:s.L},gSj(b));const{G,spill,kode,annet}=msImens(a);lik(n+' imens',{G,spill,kode,annet},gImens(b))}
  lik('søket',sosAlle().S.map(r=>[r.t,r.a,r.al,r.c,r.m]),gSok(Q).map(r=>[r.t,r.a,r.al,r.c,r.m]));lik('det som lagres',lagreTekst(store),gTekst(store));return U.join()};0`;
let pass=0,feil=0;const ok=(t,v,x)=>{v?pass++:feil++;console.log((v?'ok   ':'FAIL ')+t+(v||x===undefined?'':' -> '+(JSON.stringify(x)||'').slice(0,400)))},errs=[];
(async()=>{const b=await chromium.launch();
const apne=async(D,hash='musikk',bredde=1400)=>{const c=await b.newContext({viewport:{width:bredde,height:900},timezoneId:'Europe/Oslo',locale:'en-GB',reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultNavigationTimeout(9e4);p.on('pageerror',e=>{if(!/network error/.test(e.message))errs.push(e.message)});await utenGlid(p);
  await p.addInitScript(n=>{const D0=Date;window.__NU=n;window.Date=class extends D0{constructor(...a){a.length?super(...a):super(window.__NU)}static now(){return window.__NU}}},NU);
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify(D),'musikk:':'{"s":"ingen"}','sangko:':'{"s":""}'})})`);await p.goto('file://'+SIDE+'#'+hash);await p.waitForFunction(()=>{try{return INNE('!!(store&&loaded)')}catch{return false}},null,{timeout:9e4});
  p.e=s=>p.evaluate(s=>INNE(`(async()=>{${s}})()`),s);return p};
await itur([
async()=>{
  const p=await apne(data(40));await p.evaluate(s=>INNE(s),GAMMEL);const steg=async(navn,kode)=>{const v=await p.e(kode+';return gLik()');ok('tallene er de samme: '+navn,v==='',v)};
  await steg('fra start','lstEn();lstFyll()');
  await steg('en ny sang',`__NU+=30e3;lySett({t:'Brand New Song',a:'Velvet Harbour',l:200,al:'',p:2});__NU+=60e3;lySett({t:'Brand New Song',a:'Velvet Harbour',l:200,al:'',p:62})`);
  await steg('sangen blir lengre',`__NU+=15e3;lySett({t:'Brand New Song',a:'Velvet Harbour',l:200,al:'',p:77})`);
  await steg('albumet blir kjent',`__NU+=15e3;lySett({t:'Brand New Song',a:'Velvet Harbour',l:200,al:'New Album',p:92})`);
  await steg('en ny artist mellom to gamle',`__NU+=200e3;lySett({t:'Another Song',a:'Unheard Band',l:200,al:'X',p:2});__NU+=60e3;lySett({t:'Another Song',a:'Unheard Band',l:200,al:'X',p:62})`);
  // Ingenting av det gamle regnes en gang til når en sang blir lengre.
  const n=await p.e(`msAlle();const for_=lyKan;let n=0;lyKan=(...a)=>{n++;return for_(...a)};__NU+=15e3;lySett({t:'Another Song',a:'Unheard Band',l:200,al:'X',p:77});n=0;try{msAlle()}finally{lyKan=for_}return[n,store.days[key(Date.now())].ly.length/3]`);
  ok('bare dagen i dag regnes når en sang blir lengre',n[0]===n[1],n);
  await p.e('globalThis.__før=structuredClone(store)');
  await steg('en gammel dag rettes, og en annen mister musikken',`const K=Object.keys(store.days).filter(k=>store.days[k].ly).sort();store.days[K[20]].ly[2]+=7;store.days[K[90]].ly.splice(0,3);delete store.days[K[60]].ly;lyNr++`);
  await steg('en gammel økt rettes',`const s=store.sess[40];s.e-=18e5;s.m-=30;store.sess.splice(60,1);save()`);
  await steg('koding på en gammel dag',`const k=Object.keys(store.days).sort()[100];store.days[k].akt={c9:[100,90000]};store.days[k].ak={c9:['c','w',1,2]};save()`);
  await steg('et spill er ikke lenger et spill',`store.apps.Valheim.c='Annet';save()`);
  await steg('ny sjanger og rettet album',`store.sjanger['velvet harbour']=[1,['polka'],'NO',''];store.lytt[2]=[...store.lytt[2]];store.lytt[2][3]='Changed Album';lyNr++`);
  await steg('en sang får et annet navn',`store.lytt[5]=[store.lytt[3][0],store.lytt[3][1],200,'','Spotify'];lyNr++`);
  await steg('musikken fra TIDAL slettes',`musSlett(store,['TIDAL']);lyNr++;save()`);
  await steg('en liste endres',`store.lister[2].s=store.lister[2].s.slice(1);store.lister.splice(5,1);store.lister[0].s=[...store.lister[0].s,['Only In A List','List Band','',0]]`);
  await steg('et navn i en liste kommer senere',`store.lister[1].s=[...store.lister[1].s,['','','',0,'b'.repeat(22)]];sosAlle();const x=store.lister[1].s.at(-1);x[0]='Late Name';x[1]='List Band'`);
  await steg('alt kommer tilbake',`store=globalThis.__før;cur=null;lySist=null;lyNr++;save()`);
  await steg('dagen etter',`__NU+=864e5;lySett({t:'Next Day',a:'Unheard Band',l:200,al:'X',p:40})`);
  await steg('klokken går bakover',`__NU-=3*864e5`);
  const v=await p.e(`const o={days:{a:{x:1.23456,'2':[1,'a',1.1234567,2.34567],u:undefined},b:undefined,c:null,'5':{t:1e15/3}},lister:[null,undefined,{s:[['a','b',1.5]]},()=>1],f:()=>1,u:undefined,n:NaN,i:Infinity,d:new Date(0),z:-0,'2':9e12+.123,a:[1,,3,1.8e12+.5,'x',1e10],q:'\\u2028"\\ud800',w:[1,'s',9007199254740991,123456789.12345678]};return lagreTekst(o)===gTekst(o)`);ok('rare verdier lagres som før',v);
  await p.context().close()},
async()=>{ // Forvarmingen av søket, 14 sekunder etter start
  const p=await apne(data(40));await p.evaluate(s=>INNE(s),GAMMEL);await p.waitForFunction(()=>INNE('!!sosG'),null,{timeout:6e4});const v=await p.e('const G=sosG,v=gLik();return[v,sosG===G]');ok('søket som gjøres klart etter start, er likt',v[0]===''&&v[1],v);
  await p.context().close()},
async()=>{
  const p=await apne(data(230,2));await p.e(`muFane='mulister';draw()`);await sidetid(p,300);const n=()=>p.locator('.lstg>div').count();const før=await n();ok('oversikten tegner ikke alle listene med en gang',før>=20&&før<=96,før);
  ok('overskriften teller alle',/230 playlists/.test(await p.textContent('#view')));
  for(let i=0;i<20&&await n()<230;i++){await p.evaluate(()=>{const m=document.getElementById('main');m.scrollTop=m.scrollHeight});await sidetid(p,100)}
  const L=await p.$$eval('.lstg>div',E=>E.map(e=>e.dataset.l).filter(x=>!/^auto/.test(x)));ok('alle kommer når du ruller, i rett rekkefølge og én gang hver',L.length===230&&L.every((x,i)=>x==='l'+i),L.length);
  await p.evaluate(()=>{document.querySelector('.lstg>[data-l=l150]').scrollIntoView({block:'center'})});await sidetid(p,100);const r=await p.evaluate(()=>document.getElementById('main').scrollTop);await p.e('soft()');await sidetid(p,100);ok('en omtegning flytter deg ikke',Math.abs(await p.evaluate(()=>document.getElementById('main').scrollTop)-r)<2&&await n()>=150);
  await p.click('.lstg>[data-l=l150] a');await sidetid(p,200);await p.goBack();await sidetid(p,300);ok('tilbake fra en liste står du der du var',await p.evaluate(()=>{const e=document.querySelector('.lstg>[data-l=l150]')?.getBoundingClientRect();return!!e&&e.top>0&&e.bottom<innerHeight}));
  await p.context().close()},
async()=>{
  const p=await apne(data(230));await p.e(`muFane='musang';msPer='alt';draw()`);await p.evaluate(()=>document.querySelectorAll('[data-do=lstpluss]')[1].click());const rad=()=>p.$$eval('#smeny button',E=>E.map(e=>e.textContent));let R=await rad();ok('menyen viser de siste, ikke alle',R.length<30&&/mix 0/.test(R.join())&&/New playlist/.test(R.join()),R.length);
  ok('søkefeltet er klart til å skrive i',await p.evaluate(()=>document.activeElement?.id==='smsok'));await p.keyboard.type('mix 217');await sidetid(p,50);R=await rad();ok('en gammel liste finnes med søk',R.filter(x=>/mix/.test(x)).length===1&&/mix 217/.test(R.join()),R);
  const ant=await p.e(`return store.lister.find(l=>l.id==='l217').s.length`);await p.keyboard.press('Enter');await sidetid(p,100);ok('Enter legger sangen der',/added to .* mix 217|Already in .* mix 217/.test(await p.textContent('#msg'))&&await p.e(`return store.lister.find(l=>l.id==='l217').s.length`)>=ant,await p.textContent('#msg'));
  await p.context().close();
  const q=await apne(data(6));await q.e(`muFane='musang';msPer='alt';draw()`);await q.evaluate(()=>document.querySelectorAll('[data-do=lstpluss]')[1].click());ok('med få lister er menyen som før',await q.locator('#smsok').count()===0&&await q.locator('#smeny button').count()===7);await q.context().close()},
]);
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
