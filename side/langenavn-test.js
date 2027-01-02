// Lange navn på sidene for spill: ingen side skal rulle sidelengs, og navn brytes i stedet for å kuttes, i tre bredder. Alt er oppdiktet. Kjør etter build.py: node side/langenavn-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],M='~/AppData/Local/AltMulig/',SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
const DOGN=864e5,sv=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'}),key=t=>sv.format(t);
const SP=['Valheim','The Elder Scrolls V: Skyrim Special Edition Anniversary Upgrade','Genshin Impact','Honkai: Star Rail','Zenless Zone Zero','Supercalifragilisticexpialidocious_Simulator','Warhammer 40,000: Space Marine 2 – Master Crafted Edition'];
function data(T){const days={},sess=[];let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 for(let i=800;i>=0;i--){const s=T-i*DOGN,k=key(s),a={},h=Array(24).fill(0);if(R()<.25&&i>3)continue;for(let j=0;j<3;j++){const n=SP[Math.floor(R()*7)],m=20+Math.floor(R()*100);if(a[n])continue;a[n]=m;const st=s-(j+1)*3*36e5;sess.push({n,s:st,e:st+m*6e4,m});h[new Date(st).getHours()]+=m}days[k]={a,h,ai:[]}}
 sess.sort((a,b)=>a.s-b.s);const d0=key(T-800*DOGN);
 const apps={};for(const n of SP)apps[n]={c:'Spill'};
 return{v:1,imported:true,hide:[],off:false,links:[],apps,days,sess,hvile:d0,gacha:[{n:'Genshin Impact'},{n:'Honkai: Star Rail'},{n:'Zenless Zone Zero'}],ailogg2:1,ailogg3:1,ailogg4:1,
  onsker:{t:T,l:[{s:'1',n:'Warhammer 40,000: Rogue Trader – Voidfarer Edition Deluxe',d:'2020-12-10',e:1,p:22900,f:59900,til:T+5*DOGN,u:30000,h:[[key(T-300*DOGN),59900],[key(T-3*DOGN),22900]]},{s:'2',n:'Supercalifragilisticexpialidocious_Simulator Two',d:key(T+20*DOGN),e:1,p:null,f:null,til:0,k:1,h:[]}]},
  slipp:[{id:'2',s:'2',n:'Supercalifragilisticexpialidocious_Simulator Two',d:key(T+20*DOGN),q:''}],ko:['Alfa'],
  dagrunde:{h:[[T-DOGN,T-DOGN+36e5,[['Genshin Impact',20],['Honkai: Star Rail',-1]]]]},
  grok:{f:1,s:{}},ferdig:{Beta:key(T-10*DOGN)}}}
const s=Array.from({length:30},(_,i)=>['A'+i,'Ach '+i,'Do '+i,0,'https://steamcdn-a.akamaihd.net/x/'+i+'.jpg']);
const pr=T=>JSON.stringify({spill:{892970:{t:T,st:T,p:Array.from({length:20},(_,i)=>['A'+i,Math.round((T-i*35*DOGN-5e6)/1e3)]),s,n:[['d','Deaths']],tall:[['d',120]],h:[[T-9*DOGN,{d:100}]]}}});
const GN=T=>[['Genshin Impact','AAAAAA',2,key(T+5*DOGN)],['Genshin Impact','BBBBBB',40,key(T-3*DOGN)],['Honkai: Star Rail','CCCCCC',0,'']].map(([g,k,f,b])=>({i:'kode-'+k,slag:'kode',spill:g,y:'',n:'60 Gems',a:'',b,at:0,bt:0,u:'https://example.com/k',p:'',f:'',nr:0,t:T-f*DOGN,k,en:false}));
const Z=s=>Date.parse(s),BASE=Z('2027-01-02T20:00:00+01:00');
const SIDENE=[['grid','spill',"sfane='bib';sideNavn='';bform='kort';draw()"],['liste','spill',"bform='liste';draw()"],...['','okter','hist','prest','om'].map(f=>['spill '+f,'spill/Valheim',`sgFane='${f}';draw()`]),['spill genshin','spill/'+encodeURIComponent('Genshin Impact'),"sgFane='';draw()"],['tid','spill',"sfane='tid';sideNavn='';draw()"],['ko','spill',"sfane='ko';draw()"],...['u','c','y'].map(v=>['league '+v,'challenges',`fane='league';lgSide='${v}';draw()`]),['cards','samlekort',''],...['siste','vegg','dag','mnd','to'].map(v=>['prest '+v,'prest',`pqAar='2026';pqVis='${v}';draw()`]),['koder','koder','gnFunn'],['gacha','gacha',''],['wishlist','wishlist',''],['ytelse','ytelse',''],['events','events',''],['oversikt','oversikt',''],['okter','okter','']];

// Pallen i League har to linjer og hele navnet når du peker. gqhak er dagslisten på Overview, et smalt felt i en rad.
const GREIT=/a\.lgn\.el|gqhak/;
(async()=>{const b=await chromium.launch(),F=new Map;let ok=0,feil=0;
 const en=async w=>{const T=BASE,c=await b.newContext({viewport:{width:w,height:900},locale:'nb-NO',timezoneId:'Europe/Oslo'}),p=await c.newPage();p.on('pageerror',e=>{feil++;console.log('KAST',w,e.message)});
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:1,[M+'app/data.json']:JSON.stringify(data(T)),[M+'app/prestasjoner.json']:pr(T),'steamnokkel:':'1','steamauto:':'1'})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:T});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(1500);
  const e=f=>p.evaluate(f=>{try{return __e(f)}catch(x){return 'KAST '+x.message}},f);await p.evaluate(l=>__send({k:'b',l}),SP.map((n,i)=>({b:'Steam',n,d:'D:\\v'+i,id:i?String(1000+i):'892970',gb:1,s:'ok'})));await p.clock.runFor(500);
  await p.evaluate(L=>{__F['grokfunn:']=JSON.stringify({F:L})},GN(T));await e('gnInn().catch(()=>0)');
  const S=SIDENE.concat([['spill langt','spill/'+encodeURIComponent(SP[1]),"sgFane='';draw()"],['spill langt ord','spill/'+encodeURIComponent(SP[5]),"sgFane='';draw()"],['panel','spill',"sfane='bib';sideNavn='';bform='kort';draw();bpApne(finnSpill?bibliotek().find(x=>x.n.startsWith('The Elder')).id:0)"]]);
  for(const[n,h,js]of S){await p.evaluate(h=>{location.hash=h},h);await p.clock.runFor(200);if(js&&js!=='gnFunn')await e(js+';1');await p.clock.runFor(900);
   const r=await p.evaluate(()=>{const ut=[],m=document.querySelector('main'),V=document.querySelector('#view');if(!V)return ut;if(document.documentElement.scrollWidth>innerWidth||m.scrollWidth>m.clientWidth+1)ut.push('siden ruller sidelengs '+m.scrollWidth+'>'+m.clientWidth);
     const synlig=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&+s.opacity>.05};
     for(const e of document.querySelectorAll('#view *,#head *')){if(e.closest('svg')||!synlig(e))continue;const s=getComputedStyle(e),egen=[...e.childNodes].some(c=>c.nodeType===3&&c.data.trim()),k=(e.parentElement?.dataset?.do||e.parentElement?.getAttribute('href')||'')+' '+e.tagName.toLowerCase()+'.'+[...e.classList].join('.')+' < '+(e.parentElement?.className||'');
       if(egen&&e.scrollWidth>e.clientWidth+1&&/hidden|clip/.test(s.overflowX)&&e.clientWidth)ut.push('kuttet: '+k+' «'+e.textContent.trim().slice(0,40)+'» '+e.clientWidth+'/'+e.scrollWidth);
       if(egen&&s.webkitLineClamp!=='none'&&e.scrollHeight>e.clientHeight+2)ut.push('linjer kuttet: '+k+' «'+e.textContent.trim().slice(0,40)+'»');
       let f=e.parentElement,inn=false;for(;f&&f!==m;f=f.parentElement)if(/auto|scroll|hidden|clip/.test(getComputedStyle(f).overflowX)){inn=true;break}
       if(egen&&!inn){const R=document.createRange();R.selectNodeContents(e);const q=R.getBoundingClientRect(),v=V.getBoundingClientRect();if(q.right>v.right+2||q.left<v.left-2)ut.push('utenfor: '+k+' «'+e.textContent.trim().slice(0,40)+'» '+Math.round(q.right)+'>'+Math.round(v.right))}}
     return[...new Set(ut)]});
   for(const x of r){const t=x.replace(/\d+[/>]\d+/,'');const K=n+' | '+t;if(!F.has(K))F.set(K,[]);F.get(K).push(w)}
  if(!r.some(x=>!GREIT.test(x)))ok++}
  await c.close()};
 const L=[360,760,1000];await Promise.all([0,1,2].map(async()=>{while(L.length)await en(L.shift())}));await b.close();for(const[k,w]of F)if(!GREIT.test(k)){feil++;console.log('FEIL',w.join(),k)}
 console.log(ok+' ok '+feil+' feil');process.exit(feil?1:0)})();
