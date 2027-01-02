// Music, Overview: «New from your artists». Alle navn er oppdiktet. Kjør etter build.py: node side/nyplater-test.js [mappe for bilder]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+String.raw`
const BM=process.argv[2],ID=i=>String(i).repeat(8)+'-1111-4111-8111-111111111111',ART=['Glass Orchard','Winter Foxes','Long Aurora','Paper Harbour','Velvet Static','Tin Choir'];
const ly=ART.map((a,i)=>['Song '+i,a,200,'Old '+i]),sj=Object.fromEntries(ART.map((a,i)=>[a.toLowerCase(),[NÅ-864e5,['indie'],'NO',i===5?'':ID(i+1)]]));
const D=(x={})=>{const days={};for(let k=40;k>=0;k--){const L=[];for(let i=0;i<6;i++)for(let j=0;j<7-i;j++)L.push(i,36000+(i*8+j)*210,200);days[dag(k)]={a:{Code:30},h:Array(24).fill(1),ai:[],ly:L}}return data({days,sess:[],lytt:ly,sjanger:sj,lister:[],apps:{Code:{c:'Lage'},Spotify:{c:'Musikk'},Valheim:{c:'Spill'}},...x})};
const d=k=>dag(k),svar=(L,t=NÅ)=>JSON.stringify({t,L}),LAGER='nyplater:{"lager":true}',N=[[ID(1),'Blue Lanterns','Album',d(1)],[ID(2),'Winter Seat','Single',d(1)],[ID(2),'Winter Seat (piano version)','Single',d(1)],[ID(3),'Long Signals','Album',d(9)],[ID(4),'First Light','EP',d(16)],[ID(1),'Older One','Single',d(20)],[ID(1),'Third One','Single',d(21)],[ID(5),'Half Roads','Single',d(0)],[ID(5),'Too Old','Album',d(31)],[ID(5),'Not Out Yet','Album',d(-2)],[ID(9),'Not Mine','Album',d(2)]];
const apen=async(F,x={},w=1440)=>{const p=await apne(D(x),{hash:'musikk',w,F});await p.vent(1500);return p};
const rad=p=>p.e('(()=>{const e=document.querySelector("#view .npr")?.parentNode;return e?{K:[...e.children].map(x=>[x.querySelector("a").innerText.trim(),x.querySelector("small").innerText.trim(),x.querySelector(":scope>.m").innerText.trim()+", "+x.querySelector(":scope>.m").dataset.tip]),A:[...e.querySelectorAll("div>a")].map(a=>decodeURIComponent(a.getAttribute("href"))),play:e.querySelectorAll(".igb").length,h:e.closest("section").querySelector("h2").textContent,etter:e.closest("section").previousElementSibling?.querySelector("h2")?.textContent,bred:document.documentElement.scrollWidth<=innerWidth,linjer:new Set([...e.children].map(x=>Math.round(x.getBoundingClientRect().top))).size}:null})()');
const spurt=p=>p.evaluate(()=>window.__LEST||[]);
b=await chromium.launch();
await Promise.all([1440,1000,420].map(w=>async()=>{const p=await apen({[LAGER]:svar(N)},{},w);let r=await rad(p);
  ok(w+': raden er der, ved siden av sangene',!!r&&r.h==='New from your artists'&&/^Songs/.test(r.etter),r);if(!r){await p.context().close();return}
  ok(w+': de fem nyeste, én gang hver, høyst to per artist, ikke for gamle eller ukjente',r.K.map(x=>x[0]).join()==='Half Roads,Blue Lanterns,Winter Seat,Long Signals,First Light',r.K);
  ok(w+': artist, slag og dag',r.K[0].slice(1).join()==='Velvet Static,Single, Out today'&&r.K[1].slice(1).join()==='Glass Orchard,Album, Out yesterday'&&/^EP, Out [0-9]+ [A-Z][a-z]+$/.test(r.K[4][2]),r.K);
  ok(w+': åpner platen',r.A[1]==='#musikk/Glass Orchard/album/Blue Lanterns',r.A);ok(w+': play på alle, og alt får plass',r.play===5&&r.bred&&r.linjer===5,r);
  if(BM)await p.screenshot({path:BM+'/nyplater-'+w+'.png'});
  if(w===1440){
    await p.e("window.__S=[];lstSpill=async(S,i,id)=>{window.__S.push([S,i,id])};albLes=async(a,al)=>al==='Blue Lanterns'?{n:al,T:[['One',100],['Two',120]]}:{};0");
    await p.locator('.npr .igb').nth(1).click();await p.vent(200);let S=await p.e('window.__S');ok('play starter hele platen',S.length===1&&S[0][0].map(x=>x[0]).join()==='One,Two'&&S[0][0][0][1]==='Glass Orchard'&&S[0][1]===0,S);
    await p.locator('.npr .igb').nth(0).click();await p.vent(200);S=await p.e('window.__S');ok('en singel uten liste er sangen selv',S.length===2&&S[1][0][0][0]==='Half Roads',S);
    await p.locator('.npr .igb').nth(3).click();await p.vent(200);S=await p.e('window.__S');ok('en plate uten liste sier det',S.length===2&&/Couldn’t find the songs on Long Signals/.test(await p.locator('body').innerText()),S);
    await p.e("msBak=1;draw();0");ok('ikke på en tidligere måned',await rad(p)===null);await p.e("msBak=0;draw();0");ok('tilbake på denne',!!await rad(p));
    await p.e("store.lyttav=true;draw();0");ok('borte når musikken er slått av',await p.e('lyPaa()')||await rad(p)===null)}
  ok(w+': ingen feil',!p.feil.length,p.feil);await p.context().close()}).concat([
async()=>{const p=await apen({[LAGER]:svar([[ID(5),'Too Old','Album',d(31)]])});ok('ingenting nytt: ingen rad',await rad(p)===null);await p.context().close()},
async()=>{const p=await apen({});ok('aldri spurt: ingen rad',await rad(p)===null);
  await p.e("window.__Q=[];window.__SV='';const r0=desk.fs.readFile;desk.fs.readFile=async(f,k)=>{if(!f.startsWith('nyplater:'))return r0(f,k);__Q.push(f);if(!__SV)throw Error('NETT: nett');return __SV};0");
  const spor=()=>p.e("nypHent().then(()=>window.__Q.length)");await p.e('nypLest=true;NYPL=null;nypVent=0;cur={n:"Valheim",s:Date.now()};0');
  ok('aldri mens et spill er foran',await spor()===0);await p.e('cur=null;0');ok('spør én gang',await spor()===1,await p.e('window.__Q'));const q=await p.e('JSON.parse(window.__Q[0].slice(9))');
  ok('bare numre og to dager sendes, og den uten nummer er ikke med',Object.keys(q).sort().join()==='I,a,b'&&q.I.length===5&&q.I[0]===ID(1)&&q.a===d(30)&&q.b===d(0),q);ok('uten svar ventes det',await spor()===1&&await p.e('NYPL')===null);
  await p.e('nypVent=0;window.__SV='+JSON.stringify(svar(N))+';0');ok('og prøver igjen',await spor()===2);await p.vent(200);ok('svaret vises',(await rad(p))?.K.length===5);await p.e('nypVent=0;0');ok('ikke igjen samme døgn',await spor()===2);await p.e('NYPL.t-=864e5+1;0');ok('igjen neste døgn',await spor()===3);
  for(const s of['null','[]','{"t":1}','{"t":1,"L":[null,[1,2],["a","b","c","2026-99-99"]]}'])await p.e('nypSett('+JSON.stringify(s)+');draw();0');ok('et ødelagt svar stopper ikke siden',!p.feil.length,p.feil);await p.context().close()}
]).map(f=>f()));
await b.close();console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0)
`;
new AsyncF('require','process','__dirname',kode)(require,process,__dirname).catch(e=>{console.error(e);process.exit(1)});
