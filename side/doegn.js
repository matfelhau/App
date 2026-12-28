// MAYA oppe et helt døgn: spill av og på, musikk, AI og bytte av side hvert minutt. Skriver hva som vokser.
// Kjør etter build.py: node side/doegn.js [timer, ellers 24]. Klokka på siden går av seg selv fram, så et døgn tar noen minutter.
const fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),historikk=require('../program/ytelse-data');
const les=f=>fs.readFileSync(__dirname+'/'+f,'utf8').replaceAll('\r\n','\n'),TIMER=+process.argv[2]||24,adr='http://maya.invalid/',fil='~/AppData/Local/AltMulig/app/data.json';
const skall=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
// Samlingene som ligger øverst i hver fil. Størrelsen leses fra modulen selv.
const NAVN=[...new Set(les('build.py').match(/FILER='([^']+)'/)[1].split(' ').flatMap(f=>[...les(f+'.js').matchAll(/([A-Za-z_$][\w$]*)=(?:new (?:Map|Set|WeakMap)\b|\[|\{)/g)].map(m=>m[1])))];
const maaler=`window.dg={antall:()=>{const U={};${NAVN.map(n=>`try{const v=${n};if(v&&typeof v==='object'&&!(v instanceof Node))U.${n}=v.size??(Array.isArray(v)?v.length:Object.keys(v).length)}catch{}`).join('')}return U},lager:()=>JSON.stringify(store).length,felt:()=>Object.fromEntries(Object.entries(store).map(([k,v])=>[k,JSON.stringify(v)?.length||0])),sider:()=>Object.keys(V).map(n=>n==='okt'?eoAdr(store.sess.at(-1)):n),klar:()=>loaded&&child&&!starting};`;
// Teller tidsur og lyttere som lever. Et tidsur er borte når det er stoppet eller har gått.
function tellere(){
  const I=new Map,T=new Map,L=new Map;window.__I=I;window.__T=T;window.__L=L;
  const hvor=()=>(new Error).stack.split('\n').slice(3,5).map(x=>x.trim().replace(/\(?http[^)]*?:(\d+:\d+)\)?/,'$1')).join(' < ');
  const si=setInterval,ci=clearInterval,st=setTimeout,ct=clearTimeout;
  window.setInterval=(f,ms,...a)=>{const id=si(f,ms,...a);I.set(id,hvor());return id};
  window.setTimeout=(f,ms,...a)=>{const id=st(()=>{T.delete(id);f(...a)},ms);T.set(id,hvor());return id};
  window.clearInterval=id=>{I.delete(id);T.delete(id);ci(id)};window.clearTimeout=id=>{I.delete(id);T.delete(id);ct(id)};
  for(const[navn,o]of[['window',window],['document',document]]){
    const S=new Map,til=o.addEventListener.bind(o),fra=o.removeEventListener.bind(o),k=(t,f,v)=>t+'|'+!!(v===true||v?.capture);
    o.addEventListener=(t,f,v)=>{const n=k(t,f,v);if(!S.has(f))S.set(f,new Set);if(!S.get(f).has(n)){S.get(f).add(n);L.set(navn+' '+t,(L.get(navn+' '+t)||0)+1)}
      if(v?.once){const g=f;til(t,function(e){S.get(g)?.delete(n);L.set(navn+' '+t,L.get(navn+' '+t)-1)},{once:true,capture:!!v.capture})}til(t,f,v)};
    o.removeEventListener=(t,f,v)=>{const n=k(t,f,v);if(S.get(f)?.delete(n))L.set(navn+' '+t,L.get(navn+' '+t)-1);fra(t,f,v)};
  }
}
// Det måleskriptet sender mens PC-en er på. To timer spill, så en time uten.
function dag(){
  let i=0;const P=[['chrome','Google Chrome','C:\\p\\chrome.exe'],['discord','Discord','C:\\p\\discord.exe'],['claude','Claude','C:\\p\\claude.exe'],['code','Visual Studio Code','C:\\p\\code.exe']],G=[['valheim','Valheim'],['stardew valley','Stardew Valley'],['terraria','Terraria']];
  const tikk=()=>{
    const m=Math.floor(i/12),spill=m%30>=12,g=G[Math.floor(m/30)%3],p=P[Math.floor(m/2)%4],s=Math.floor(i*5/200),nå=Date.now();window.__F['synlig:']=spill?m%60<30?'0':'1':'2';
    if(!!window.__sp!==spill){window.__sp=spill;window.dispatchEvent(new Event(spill?'blur':'focus'))}
    __send(spill?{k:'t',n:g[0],d:g[1],t:'',p:'C:\\s\\'+g[0]+'.exe',u:1,i:0}:{k:'t',n:p[0],d:p[1],t:'',p:p[2],u:0,i:m%30===5?400:0,m:3});
    if(m%60<50)__send({k:'mu',t:'Song '+s%400,a:'Artist '+s%60,al:'Album '+s%120,p:i*5%200,l:200,ap:'Spotify'});
    if(i%2===0)__send({k:'f',c:10+i%50,g:i%90,r:40+i%20,top:[['chrome',10],['valheim',30]].map(x=>({n:x[0],p:x[1]})),w:['chrome','discord',spill?g[0]:'claude']});
    if(i%12===0)__send({k:'a',l:[0,1,2].map(q=>({a:'Claude Code',id:'s'+(Math.floor(m/40)+q),p:'app',t:nå-q*3e5,s:nå-36e5,w:q===0}))});
    if(i%120===0)__send({k:'i',cpu:'CPU',gpu:'GPU',ram:32,up:60+m/60,disks:[{n:'C:',f:212.4-i/1e4,s:900}]});
    if(i%360===0)__send({k:'b',l:G.map(([n,d],q)=>({b:'Steam',n:d,d:'C:\\s\\'+n,id:String(1000+q),gb:5,s:'ok'}))});
    i++};setInterval(tikk,5e3);tikk();
}
(async()=>{
  const {data,klipp}=historikk(1,new Date('2026-12-27T08:00:00+01:00')),frø={__own:1,[fil]:JSON.stringify(data),'minecraft:paa':'1','opptakliste:':JSON.stringify({l:klipp,ledig:1e11,mappe:''})};
  const html=les('index.html').replaceAll("location.protocol==='app:'","location.protocol=='http:'").replace('</script></body>',()=>'\n'+maaler+'</script></body>');
  const b=await chromium.launch({args:['--js-flags=--expose-gc']}),c=await b.newContext({viewport:{width:1400,height:940},timezoneId:'Europe/Oslo',serviceWorkers:'block'}),p=await c.newPage(),cdp=await c.newCDPSession(p),feil=[];
  p.on('pageerror',e=>feil.push(e.message));await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
  await p.clock.install({time:new Date('2026-12-27T08:00:00+01:00')});await p.addInitScript('('+tellere+')();('+skall+')('+JSON.stringify(frø)+');');await cdp.send('Performance.enable');
  await p.goto(adr);for(let i=0;i<40&&!await p.evaluate(()=>dg.klar());i++)await p.clock.runFor(250);
  await p.evaluate('('+dag+')()');const sider=[...await p.evaluate(()=>dg.sider()),'spill/Minecraft','spill/Valheim'],R=[];
  const maal=async t=>{
    await p.evaluate(()=>location.hash='oversikt');await p.clock.runFor(3e3);await p.evaluate(()=>{__C.length=0;for(let i=0;i<4;i++)gc()});await cdp.send('HeapProfiler.collectGarbage');
    const m=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
    const x=await p.evaluate(()=>{const n=M=>{const o={};for(const v of M.values())o[v]=(o[v]||0)+1;return o};return{A:dg.antall(),felt:dg.felt(),lager:dg.lager(),filer:Object.values(__F).reduce((s,v)=>s+String(v).length,0),antFiler:Object.keys(__F).length,I:n(__I),T:n(__T),L:Object.fromEntries(__L),dom:document.querySelectorAll('*').length,les:JSON.stringify(localStorage).length}});
    R.push({t,mb:m.JSHeapUsedSize/1048576,noder:m.Nodes,lytt:m.JSEventListeners,cpu:m.TaskDuration,...x});const q=R.at(-1),s=o=>Object.values(o).reduce((a,v)=>a+v,0);
    console.log([t+' t',q.mb.toFixed(1)+' MB',q.noder+' noder',q.dom+' i siden',q.lytt+' lyttere',s(q.I)+' intervaller',s(q.T)+' tidsur',s(q.L)+' på vindu/dokument','data '+(q.lager/1024|0)+' kB','filer '+(q.filer/1024|0)+' kB/'+q.antFiler,'localStorage '+(q.les/1024|0)+' kB','CPU '+(q.cpu|0)+' s'].join(' | '))};
  await maal(0);let s=0;
  for(let t=1;t<=TIMER;t++){for(let m=0;m<60;m++){await p.evaluate(h=>location.hash=h,sider[s++%sider.length]);for(let k=0;k<4;k++)await p.clock.runFor(15e3)}await maal(t)}
  // Første runde fyller lagrene i minnet. Det som teller, er om det fortsatt vokser etterpå.
  const a=R[Math.min(3,R.length-1)],z=R.at(-1);for(const f of['A','felt','I','T','L']){const U=Object.keys({...a[f],...z[f]}).map(k=>[k,a[f][k]||0,z[f][k]||0]).filter(([,x,y])=>y>x).sort((x,y)=>y[2]-y[1]-x[2]+x[1]).slice(0,25);console.log({A:'Samlinger',felt:'Lagret (tegn)',I:'Intervaller',T:'Tidsur',L:'Lyttere på vindu og dokument'}[f]+' som vokste fra time '+a.t+':',U.map(x=>x[0]+' '+x[1]+'→'+x[2]).join(', ')||'ingen')}
  console.log('Feil på siden:',[...new Set(feil)].join(' | ')||'ingen');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
