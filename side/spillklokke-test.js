// Sidene for spill når klokka er noe annet enn vanlig: nyttår, skuddag, klokkeskift, og en klokke som går lenge foran eller bak. Ingen side skal kaste feil eller vise NaN, «undefined» eller minus minutter. Og når en gal klokke stilles tilbake mens MAYA er åpen, skal det som ventes på, ikke stoppe. Alt er oppdiktet. Kjør etter build.py: node side/spillklokke-test.js [navnet på et tidspunkt]
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],M='~/AppData/Local/AltMulig/',SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
const DOGN=864e5,sv=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'}),key=t=>sv.format(t);
const SP=['Valheim','Hades II','Genshin Impact','Honkai: Star Rail','Zenless Zone Zero','Alfa','Beta'];
function data(T){const days={},sess=[];let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 for(let i=800;i>=0;i--){const s=T-i*DOGN,k=key(s),a={},h=Array(24).fill(0);if(R()<.25&&i>3)continue;for(let j=0;j<3;j++){const n=SP[Math.floor(R()*7)],m=20+Math.floor(R()*100);if(a[n])continue;a[n]=m;const st=s-(j+1)*3*36e5;sess.push({n,s:st,e:st+m*6e4,m});h[new Date(st).getHours()]+=m}days[k]={a,h,ai:[]}}
 sess.sort((a,b)=>a.s-b.s);const d0=key(T-800*DOGN);
 const apps={};for(const n of SP)apps[n]={c:'Spill'};
 return{v:1,imported:true,hide:[],off:false,links:[],apps,days,sess,hvile:d0,gacha:[{n:'Genshin Impact'},{n:'Honkai: Star Rail'},{n:'Zenless Zone Zero'}],ailogg2:1,ailogg3:1,ailogg4:1,
  onsker:{t:T,l:[{s:'1',n:'Pris Ned',d:'2020-12-10',e:1,p:22900,f:59900,til:T+5*DOGN,u:30000,h:[[key(T-300*DOGN),59900],[key(T-3*DOGN),22900]]},{s:'2',n:'Kommer Snart',d:key(T+20*DOGN),e:1,p:null,f:null,til:0,k:1,h:[]}]},
  slipp:[{id:'2',s:'2',n:'Kommer Snart',d:key(T+20*DOGN),q:''}],ko:['Alfa'],
  dagrunde:{h:[[T-DOGN,T-DOGN+36e5,[['Genshin Impact',20],['Honkai: Star Rail',-1]]]]},
  grok:{f:1,s:{}},ferdig:{Beta:key(T-10*DOGN)}}}
const s=Array.from({length:30},(_,i)=>['A'+i,'Ach '+i,'Do '+i,0,'https://steamcdn-a.akamaihd.net/x/'+i+'.jpg']);
const pr=T=>JSON.stringify({spill:{892970:{t:T,st:T,p:Array.from({length:20},(_,i)=>['A'+i,Math.round((T-i*35*DOGN-5e6)/1e3)]),s,n:[['d','Deaths']],tall:[['d',120]],h:[[T-9*DOGN,{d:100}]]}}});
const GN=T=>[['Genshin Impact','AAAAAA',2,key(T+5*DOGN)],['Genshin Impact','BBBBBB',40,key(T-3*DOGN)],['Honkai: Star Rail','CCCCCC',0,'']].map(([g,k,f,b])=>({i:'kode-'+k,slag:'kode',spill:g,y:'',n:'60 Gems',a:'',b,at:0,bt:0,u:'https://example.com/k',p:'',f:'',nr:0,t:T-f*DOGN,k,en:false}));
const Z=s=>Date.parse(s),BASE=Z('2027-01-02T20:00:00+01:00');
// [navn, når dataene er fra, hva klokka er]
const TIDER=[['vanlig',BASE,BASE],['bak 400 døgn',BASE,BASE-400*DOGN],['bak ti år',BASE,BASE-3650*DOGN],['fram 400 døgn',BASE,BASE+400*DOGN],['nyttårsdag',Z('2027-01-01T00:00:30+01:00'),0],['skuddag',Z('2028-02-29T12:00:00+01:00'),0],['vintertid andre gang',Z('2027-10-31T02:30:00+01:00'),0],['uke 53',Z('2032-12-31T12:00:00+01:00'),0]];
const SIDENE=[['grid','spill',"sfane='bib';sideNavn='';bform='kort';draw()"],['liste','spill',"bform='liste';draw()"],...['','okter','hist','prest','om'].map(f=>['spill '+f,'spill/Valheim',`sgFane='${f}';draw()`]),['spill genshin','spill/'+encodeURIComponent('Genshin Impact'),"sgFane='';draw()"],['tid','spill',"sfane='tid';sideNavn='';draw()"],['ko','spill',"sfane='ko';draw()"],...['u','c','y'].map(v=>['league '+v,'challenges',`fane='league';lgSide='${v}';draw()`]),['cards','samlekort',''],...['siste','vegg','dag','mnd','to'].map(v=>['prest '+v,'prest',`pqAar='2026';pqVis='${v}';draw()`]),['koder','koder','gnFunn'],['gacha','gacha',''],['wishlist','wishlist',''],['ytelse','ytelse',''],['events','events',''],['oversikt','oversikt',''],['okter','okter','']];
const GALT=/NaN|undefined|Invalid|Infinity|\[object|(?<![\w–-])[-]\d+(?:[.,]\d+)? ?(?:min|h|d|days?|hours?|weeks?|months?)\b|\bin -|\bnull\b/;
(async()=>{const b=await chromium.launch(),bare=process.argv[2];let feil=0,sett=0;
 const en=async([navn,T,nu])=>{nu||=T;const c=await b.newContext({viewport:{width:1400,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.message));
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:1,[M+'app/data.json']:JSON.stringify(data(T)),[M+'app/prestasjoner.json']:pr(T),'steamnokkel:':'1','steamauto:':'1'})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(1500);
  const e=f=>p.evaluate(f=>{try{return __e(f)}catch(x){return 'KAST '+x.message}},f);await p.evaluate(l=>__send({k:'b',l}),[{b:'Steam',n:'Valheim',d:'D:\\v',id:'892970',gb:1,s:'ok'}]);await p.clock.runFor(500);
  await p.evaluate(L=>{window.__GN=L},GN(T));await p.evaluate(L=>{__F['grokfunn:']=JSON.stringify({F:L})},GN(T)).catch(()=>{});await e('gnInn().catch(()=>0)');
  for(const[n,h,js]of SIDENE){await p.evaluate(h=>{location.hash=h},h);await p.clock.runFor(200);if(js){const r=await e(js+';1');if(String(r).startsWith('KAST'))feil++,console.log('FAIL',navn,n,r)}await p.clock.runFor(700);
   const r=await p.evaluate(()=>{const v=document.querySelector('main')||document.body;return{t:v.innerText,a:[...v.querySelectorAll('[title],[data-tip],[aria-label],[style]')].map(e=>[e.title,e.dataset.tip,e.getAttribute('aria-label'),e.getAttribute('style')].join('|')).join('\n')}});
      for(const[x,hv]of[[r.t,'tekst'],[r.a,'hint']]){const m=GALT.exec(x);if(m){feil++;console.log('FAIL',navn,'|',n,hv,JSON.stringify(x.slice(Math.max(0,m.index-90),m.index+60)))}}
   sett++;if(r.t.length<30){feil++;console.log('FAIL tom side',navn,n,r.t)}
   if(E.length){feil++;console.log('FAIL kastet',navn,n,E.splice(0).join(' / ').slice(0,300))}}
  await c.close()};
 // Klokka går 300 døgn foran, og stilles tilbake mens MAYA er åpen.
 const tilbake=async()=>{const nu=BASE+300*DOGN,c=await b.newContext({viewport:{width:1400,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'}),p=await c.newPage(),ok=(n,v,x)=>{sett++;if(v)console.log('ok   '+n);else{feil++;console.log('FAIL '+n,JSON.stringify(x))}};
  const d=data(BASE);d.steamliste={o:1,t:nu-1e3,f:{}};await p.addInitScript(`(${mock})(${JSON.stringify({__own:1,[M+'app/data.json']:JSON.stringify(d),[M+'app/prestasjoner.json']:pr(BASE),'steamnokkel:':'1','steamauto:':'1','skjermbilder:':'[]'})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(1500);
  const e=f=>p.evaluate(f=>__e(f),f),send=async(o,ms=5e3)=>{await p.evaluate(o=>__send(o),o);await p.clock.runFor(ms)},V={k:'t',n:'valheim',p:'D:\\steamapps\\common\\Valheim\\valheim.exe',d:'Valheim',t:'',i:0},N={k:'t',n:'notepad',p:'C:\\n.exe',d:'Notepad',t:'',i:0};
  await e("window.__sb=0;{const h=desk.fs.readFile;desk.fs.readFile=function(f,...x){if(f==='skjermbilder:')window.__sb++;return h.call(this,f,...x)}};1");
  await send({k:'b',l:[{b:'Steam',n:'Valheim',d:'D:\\v',id:'892970',gb:1,s:'ok'}]});for(let i=0;i<4;i++)await send(V);await send({k:'f',c:1,g:1,r:1,top:[],w:['explorer']},100);await send(N);const a=await e('({l:etter&&etter.lukket,sb:window.__sb})');ok('spillet er lukket mens klokka går foran',a.l>BASE+299*DOGN&&a.sb>0,a);
  await p.clock.setSystemTime(BASE);await send(N);await send(N);const f=await e('({l:etter&&etter.lukket,pr:etter&&etter.pr,nå:Date.now(),sb:window.__sb})');ok('stilt tilbake: ventingen på prestasjonene begynner på nytt, og stopper ikke i 300 døgn',f.l&&f.l<=f.nå&&f.pr>=1&&f.sb>a.sb,[a,f]);
  const sb=await p.evaluate(()=>window.__sb);await p.clock.runFor(61e3);await e('hentSkjerm();1');ok('bildene leses igjen etter et minutt',await p.evaluate(()=>window.__sb)>sb,sb);await c.close()};
 if(!bare)await tilbake();
 const L=TIDER.filter(t=>!bare||t[0].includes(bare));await Promise.all([0,1,2].map(async()=>{while(L.length)await en(L.shift())}));await b.close();console.log(sett-feil,'ok',feil,'feil');process.exit(feil?1:0)})();
