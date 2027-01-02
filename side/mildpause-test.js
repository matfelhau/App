// Game Market: lange pauser straffer litt mindre. Det som er i fritt fall, står stille mens PC-en er av, og den siste uken før pausen betales ut når du kommer tilbake, én gang.
// Kjør etter build.py: node side/mildpause-test.js. Alt er funnet på.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},errs=[],J=JSON.stringify;
const T=(k,t='12:00')=>+new Date(`${k}T${t}${t.length<6?':00':''}+01:00`),pl=(k,n)=>new Date(T(k)+n*864e5).toISOString().slice(0,10),nær=(a,b,e=1e-9)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(b));
// Alfa og Beta spilles til du drar. Gamma og programmet Kode sluttet du med 32 dager før. Torsdag 18. februar er den siste dagen før pausen.
const D0='2026-12-31',SIST='2027-02-18',SLUTT='2027-01-16',SANG=[['Lost Letters','Velvet Harbor',200,'One'],['Night Seat','Nora Lune',180,'Three']];
// pause er dagene PC-en er av, fra dagen etter SIST. Nora Lune høres ikke etter SLUTT.
function data(til,{pause=0,regel='2027-01-20',musikk=()=>true,start=14,...o}={}){
  const days={},sess=[],tilbake=pl(SIST,pause+1);for(let k=pl(D0,-60);k<=til;k=pl(k,1)){if(k>SIST&&k<tilbake)continue;const a={YouTube:20};let t=T(k,'10:00');
    for(const[g,m]of Object.entries({Alfa:30,Beta:20,...(k<=SLUTT?{Gamma:40}:{})})){a[g]=m;sess.push({n:g,s:t,e:t+m*6e4,m});t+=m*6e4+6e5}if(k<=SLUTT)a.Kode=40;
    const ly=[];let s=start*3600;if(k>='2027-01-02'&&musikk(k))for(const[i,m]of[[0,200],[0,200],[0,200],[0,200],...(k<=SLUTT?Array(5).fill([1,180]):[])]){ly.push(i,s,m);s+=m+5}days[k]={a,h:Array(24).fill(0),ai:[],...(ly.length?{ly}:{})}}
  const K=pl(D0,-40),F='2027-01-06';
  return{v:1,imported:true,hide:[],off:false,links:[],apps:{YouTube:{c:'Video'},Kode:{c:'Lage'},Alfa:{c:'Spill'},Beta:{c:'Spill'},Gamma:{c:'Spill'}},days,sess,lytt:SANG,hvile:pl(D0,-60),nykurs:{d:K,f:'prove',o:pl(K,2),m:pl(K,1),kd:pl(K,3),t:pl(K,4),...(regel?{p:regel}:{})},mynt:{d:D0,l:D0,ms:D0,u:{},ut:'2027-02-15',sett:{u:'2099-01-01',n:9}},
    musbors:{d:'2027-01-02',n:{'art:velvet harbor':[F,'Velvet Harbor'],'art:nora lune':[F,'Nora Lune'],'sang:nora lune¦nightseat':[F,'Night Seat','Nora Lune','Three']}},ldr:{r:T('2026-12-29'),t:'2026-12-28',p:3,m:'2027-01'},
    market:[[T('2027-01-20'),'Alfa',20,30],[T('2027-01-21'),'YouTube',5,20],[T('2027-01-22'),'art:velvet harbor',9,12]],firma:{n:'X',b:[{id:'a',g:'Alfa',k:'kafe',n:'X',f:0,p:0,l:[[T('2027-01-20'),1000]],i:{}}],h:[],a:[]},...o};
}
(async()=>{const b=await chromium.launch();
const apne=async(d,nu)=>{const p=await(await b.newContext({viewport:{width:1400,height:940},locale:'en-GB',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${J({[FIL]:J(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb').click());await p.clock.runFor(300);p.e=f=>p.evaluate(f=>__e(f),f);p.tikk=()=>p.e('utbSist=selgSist=knSist=mxSist=inSist=0;selgSjekk();myStart();utbSjekk();1');p.ferdig=()=>p.context().close();return p};
// Prisene, grunnverdien ved starten av hver dag, det de andre har, og uten det som er husket.
const ALT="(()=>{const K=kurser();return JSON.stringify([[...K].map(([g,P])=>[g,P]),[...K.kon],K.ldr.map(o=>[o.c,o.N,[...o.E],o.V]),[...K.st].map(([g,T])=>[g,T.map(x=>x&&[x.L,x.S,x.tom])])])})()",GLEM='lmHusk=null;lmEgen.clear();fiMinne={};mxHusk=null;ldrMinne=null;1';
const L=(p,g,k)=>p.e(`kurser().st.get(${J(g)}).at(-1-dgSiden('${k}'))?.L`),FALL=['Gamma','Kode','art:nora lune','sang:nora lune¦nightseat'];
const DEL=[
async()=>{ // Fritt fall mens PC-en er av
  const til=pl(SIST,29),d=data(til,{pause:28}),p=await apne(d,T(til,'20:00')),q=await apne(data(til,{pause:28,regel:til}),T(til,'20:00'));
  for(const g of FALL){const a=await L(p,g,SIST),x=await L(p,g,pl(SIST,1)),y=await L(p,g,til),z=await L(q,g,til);ok(g+' falt fram til du dro',x<a*.95,[a,x]);ok(g+' står stille i pausen, og falt før regelen',nær(y,x,.005)&&!(z>x*.3),[x,y,z])}
  ok('svinger ikke mer enn annet mens det står stille',await p.e(`kurser().st.get('Gamma').slice(-28,-1).every(s=>s.fall&&s.o.u<=2.2)`));
  ok('det du brukte, er likt med og uten regelen',J(await p.e("[...kurser().get('YouTube')]"))===J(await q.e("[...kurser().get('YouTube')]")));
  const a=await p.e(ALT);ok('likt når alt regnes på nytt',await p.e(GLEM).then(()=>p.e(ALT))===a);
  ok('handlene til de andre følger prisen',await p.e("(()=>{const K=kurser();return K.ldr.every(o=>o.N.filter(h=>h[1]==='Gamma'&&h[3]>0).every(([t,g,n,v])=>Math.abs(v-kr3(prisBane(K,g,key(t))(t)))<.002))})()"));
  // Gjenåpnet fra den samme fila.
  const s=JSON.parse(await p.e('JSON.stringify(store)')),r=await apne(s,T(til,'20:00'));ok('likt etter gjenåpning',await r.e(ALT)===a);
  // En dag PC-en er på uten at det brukes, faller som før.
  const e=await L(p,'Gamma',til);await p.clock.setFixedTime(T(pl(til,1),'20:00'));await p.e(`store.days['${pl(til,1)}']={a:{YouTube:20},h:Array(24).fill(0),ai:[]};1`);const f=await L(p,'Gamma',pl(til,1));ok('tilbake på PC-en faller det videre',f<e*.93&&f>e*.85,[e,f]);
  for(const x of[p,q,r])await x.ferdig()},
async()=>{ // Musikk: dagen i dag følger samme regel, så ingenting hopper ved midnatt
  const i='2027-02-17',g='art:nora lune',n=p=>p.e(`kurser().get('${g}').at(-1)`),d=data(i,{musikk:k=>k<i}),p=await apne(d,T(i,'15:00')),G=p=>p.e(`(K=>{const s=K.st.get('${g}').at(-1);return bkGrunn(s,0,dagdel(Date.now()),false)/s.L})(kurser())`);
  ok('uten musikk i dag står fallet stille',nær(await G(p),1,1e-3),await G(p));await p.clock.setFixedTime(T(i,'23:59:59'));const før=await n(p);await p.clock.setFixedTime(T(pl(i,1),'00:00:01'));const etter=await p.e(`kurser().get('${g}').at(-2)`);ok('ingen hopp ved midnatt uten musikk',nær(før,etter,1e-3),[før,etter]);await p.ferdig();
  // Første sang kl. 18. Det som var, står, og dagen ender som før regelen.
  const m=data(i,{start:18}),q=await apne({...m,days:{...m.days,[i]:{...m.days[i],ly:undefined}}},T(i,'17:00')),kl=t=>q.e(`prisBane(kurser(),'${g}','${i}')(${T(i,t)})`),a=await kl('12:00');
  await q.clock.setFixedTime(T(i,'20:00'));await q.e(`store.days['${i}'].ly=${J(m.days[i].ly)};lyNr++;1`);ok('prisen tidligere i dag flytter seg ikke når du hører noe',nær(await kl('12:00'),a),[a,await kl('12:00')]);ok('så begynner fallet',await G(q)<.99&&await G(q)>.9,await G(q));
  await q.clock.setFixedTime(T(i,'23:59:59'));const x=await n(q);await q.clock.setFixedTime(T(pl(i,1),'00:00:01'));const y=await q.e(`kurser().get('${g}').at(-2)`),u=await apne(data(i,{start:18,regel:i}),T(pl(i,1),'00:00:01')),z=await u.e(`(K=>[K.st.get('${g}').at(-2).L,K.st.get('${g}').at(-1).L])(kurser())`),w=await q.e(`(K=>[K.st.get('${g}').at(-2).L,K.st.get('${g}').at(-1).L])(kurser())`);
  ok('ingen hopp ved midnatt med musikk',nær(x,y,1e-3),[x,y]);ok('en dag med musikk faller like mye som før',w[1]<w[0]*.95&&nær(w[1]/w[0],z[1]/z[0],1e-3),[w,z]);
  // Det som huskes, følger når på dagen den første sangen kom.
  await q.e(`store.days['${i}']={...store.days['${i}'],ly:store.days['${i}'].ly.map((x,j)=>j%3===1?x-36000:x)};lyNr++;1`);const B=`prisBane(kurser(),'${g}','${i}')(${T(i,'12:00')})`,h=await q.e(B);await q.e(GLEM);ok('en flyttet sang når fram til det som huskes',nær(await q.e(B),h)&&!nær(h,a,1e-3),[a,h,await q.e(B)]);await q.ferdig();await u.ferdig()},
async()=>{ // Den siste uken før pausen
  const til=pl(SIST,32),W='2027-02-22',mon=await(async()=>{const p=await apne(data(til,{pause:28}),T(til,'20:00')),m=await p.e('mandag(Date.now())');await p.ferdig();return m})(); // dro torsdag 18., uken betales 22.
  const d=data(til,{pause:28}),p=await apne(d,T(til,'20:00'));await p.tikk();const s=JSON.parse(await p.e('JSON.stringify(store)')),U=s=>s.market.filter(h=>h[4]===('u'+W)),I=s=>s.firma.b[0].i;
  ok('utbytte for den siste uken før pausen',U(s).length===3&&U(s).every(h=>h[5]>0&&h[0]===T(til,'20:00')||h[0]>T(SIST)),s.market);ok('bedriften også',I(s)[W]?.[1]>10,I(s));ok('ingenting for ukene PC-en var av',s.market.filter(h=>h[4]?.[0]==='u').every(h=>h[4]==='u'+W||h[4]==='u'+mon)&&Object.keys(I(s)).every(k=>k===W||k===mon),[s.market,I(s)]);
  // Det samme som om du hadde åpnet den mandagen: satsen og andelene er for den uken, prisen er den nå.
  ok('satsen er for den uken',await p.e(`(()=>{const K=kurser(),h=store.market.find(h=>h[1]==='Alfa'&&h[4]==='u${W}');return Math.abs(h[5]/(20*naa(K,'Alfa'))-utbSats(K,'Alfa','2027-02-15'))<2e-5&&utbSats(K,'Alfa','2027-02-15')>.005})()`));
  const N=s=>[s.market.filter(h=>h[4]?.[0]==='u').length,J(I(s))];await p.tikk();await p.e('delete store.mynt.ut;1');await p.tikk();ok('aldri to ganger, heller ikke om dagen er glemt',J(N(await p.e('store')))===J(N(s)),[N(s),N(await p.e('store'))]);
  const q=await apne(s,T(pl(til,1),'20:00'));await q.tikk();ok('heller ikke etter gjenåpning',J(N(await q.e('store')))===J(N(s)));await q.clock.setFixedTime(T(pl(mon,7),'20:00'));await q.tikk();const e=await q.e('store');ok('eller uken etter',U(e).length===3&&Object.keys(I(e)).filter(k=>k===W).length===1,N(e));
  // Undo av noe i Company når uken er betalt i mellomtiden.
  const u=await apne({...d,mkvitt:9000},T(til,'05:00'));await u.e("fiGjor(f=>{f.n='Y'},'x');1");await u.clock.setFixedTime(T(til,'06:30'));await u.tikk();ok('kommer klokka seks',U(await u.e('store')).length===3);await u.e('undone();undone=null;1');await u.tikk();const v=await u.e('store');ok('én gang etter Undo også',U(v).length===3&&nær(I(v)[W][1],I(s)[W][1],.02)&&J(Object.keys(I(v)))===J(Object.keys(I(s))),[N(v),N(s)]);
  // Før regelen, og når uken alt er betalt.
  const g=await apne(data(til,{pause:28,regel:til}),T(til,'20:00'));await g.tikk();ok('en pause fra før regelen gir ikke noe ekstra',!U(await g.e('store')).length&&!I(await g.e('store'))[W],await g.e('store.market'));
  const h=await apne({...d,mynt:{...d.mynt,ut:W}},T(til,'20:00'));await h.tikk();ok('en uke som er betalt, kommer ikke igjen',!U(await h.e('store')).length&&!I(await h.e('store'))[W]);
  for(const x of[p,q,u,g,h])await x.ferdig()},
async()=>{ // Datoen
  const d=data(SIST,{regel:''}),p=await apne(d,T(SIST,'20:00')),a=await p.e(`(()=>{const p=store.nykurs.p;return[p,JSON.stringify([...kurser()])]})()`);await p.tikk();ok('dagen regelen kom, lagres én gang',await p.e('store.nykurs.p')===SIST,await p.e('store.nykurs'));ok('ingen pris endres den dagen',await p.e('JSON.stringify([...kurser()])')===a[1]);
  await p.clock.setFixedTime(T(pl(SIST,2)));await p.tikk();ok('og flyttes aldri',await p.e('store.nykurs.p')===SIST);await p.ferdig();const q=await apne(data(SIST,{regel:7}),T(SIST,'20:00'));ok('skadet verdi tas bort',await q.e('store.nykurs.p!==7'));await q.ferdig()}];
for(const f of DEL)try{await f()}catch(e){ok('kjørte ferdig',false,e.stack)}
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(`${pass} ok, ${feil} feil`);process.exit(feil?1:0)})();
