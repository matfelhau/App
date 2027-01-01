// All stats, Music: statmusikk.js regner i kolonner, og skal gi akkurat de samme tallene som den enkle utregningen i statmusikk-fasit.js. Hver rad, måned og liste sammenlignes på tilfeldige data:
// over midnatt, begge dagene klokka stilles, halve tidssoner, rader i feil rekkefølge, og mens en sang spiller i dag. Alt er oppdiktet. Kjør etter build.py: node side/statmuslik-test.js [frø]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const hode=kilde.slice(0,slutt).replace('async function apne(D,{','async function apne(D,{tid=NÅ,sone=\'Europe/Oslo\',').replace("timezoneId:'Europe/Oslo'",'timezoneId:sone').replace('p.clock.install({time:NÅ})','p.clock.install({time:tid})');if(!/time:tid/.test(hode)||!/timezoneId:sone/.test(hode))throw Error('apne er flyttet');
const kode=hode+`
const FASIT=fs.readFileSync(__dirname+'/statmusikk-fasit.js','utf8'),{itur}=require('./testhjelp.js');
// Kjører på siden. Lager data med fast frø, fra dager dager siden til nå, i tidssonen til siden.
const lag=(fro,dager,naa)=>{
  let q=fro;const t=()=>{q=q+0x6D2B79F5|0;let x=Math.imul(q^q>>>15,1|q);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296},hel=(a,b)=>a+Math.floor(t()*(b-a+1)),en=L=>L[hel(0,L.length-1)],p2=x=>String(x).padStart(2,'0');
  const lytt=Array.from({length:90},(_,i)=>i%15===14?['Song '+(i-1)+en([' (feat. Somebody)',' - Remastered','']),'Artist '+(i-1)%11,200,en(['','Album '+i%7+' (Deluxe)']),'TIDAL']:['Song '+i,i%13===7?'':en(['Artist ','ARTIST ','Artist '])+i%11,i%8?hel(25,420):0,i%6?'Album '+i%7:'',...(i%10?[]:['Apple Music'])]),days={},sess=[],apps={Spotify:{c:'Musikk'},Code:{c:'Lage'}},G=['Valheim','Hades II','Balatro','Celeste'];for(const g of G)apps[g]={c:'Spill'};
  for(let k=dager;k>=0;k--){
    const n=new Date(naa),f=new Date(n.getFullYear(),n.getMonth(),n.getDate()-k),K=f.getFullYear()+'-'+p2(f.getMonth()+1)+'-'+p2(f.getDate()),D={a:{},h:Array(24).fill(0),ai:[]},byttes=new Date(+f+864e5).getHours()!==0;if(!byttes&&k&&(t()<.08||K.slice(5,7)==='02'&&t()<.97))continue;
    const ly=[];let s=en([0,hel(0,9e3),hel(2e4,7e4)]);for(let j=en([0,hel(1,8),hel(5,50)]);j-->0&&s<89e3;){let i=hel(0,89);const x=en([1,1,1,hel(2,4)]);for(let z=0;z<x&&s<89e3;z++){const l=lytt[i][2]||200,m=t()<.7?l:hel(0,l);ly.push(i,s,m);s+=m+en([0,0,hel(0,5),hel(600,8e3)])}}
    if(t()<.5)ly.push(hel(0,89),en([86399,86340,hel(85800,86399)]),hel(20,900)); // over midnatt
    if(t()<.06&&ly.length>6)ly.push(...ly.splice(3,3)); // feil rekkefølge
    if(ly.length)D.ly=ly;for(const g of G)if(t()<.35){const a=+f+hel(0,86399)*1e3+hel(0,999),m=en([.5,hel(1,9),hel(20,200)]),e=a+m*6e4;if(e<naa+6e5)sess.push({n:g,s:a,e,m,...(t()<.4?{b:[[a+(e-a)*.3,a+(e-a)*.5],[a+(e-a)*.45,a+(e-a)*.6]]}:{})})}
    if(t()<.4){D.ak={};D.akt={};for(let c=hel(1,3);c--;){const id='c'+k+'x'+c,L=[];let a=en([0,hel(0,8e4)]);for(let z=hel(1,5);z--&&a<86399;){const e=Math.min(86400,a+hel(5,5e3));L.push(a,e);a=e+hel(1,4e3)}D.ak[id]=['c','prosjekt',+f,+f];D.akt[id]=L}}
    if(t()<.9)D.a.Spotify=hel(0,200);if(t()<.3)D.hs={0:hel(0,5),3:1};days[K]=D;
  }
  const sjanger={};for(let i=0;i<11;i++)if(i%4)sjanger['artist '+i]=[1,i%5?[en(['rock','pop','folk']),'x']:[]];store.lytt=lytt;store.days=days;store.sess=sess.sort((a,b)=>a.s-b.s);store.sjanger=sjanger;Object.assign(store.apps,apps);store.skjulte=['Celeste'];
};
// Alt rammen kan lese av det et område gir fra seg, bit for bit: tallene rundes ikke. Coveret statmusikk.js legger på en artist uten bilde, skal være det artAlbum finner, og tas bort før det sammenlignes. En sang uten artist får ikke coveret til en annen sang uten artist.
const flat=(R,F)=>{
  const ren=h=>{if(typeof h!=='string'||!h.includes('data-cov'))return h;const e=document.createElement('i');e.innerHTML=h;const q=e.firstChild,o=q.dataset.omsl||'';if(o!==(q.dataset.art&&artAlbum(q.dataset.art)))return'galt cover: '+o;return h.replace(/ data-cov=""/,'').replace(/ data-omsl="[^"]*"/,'')};
  const g=x=>x&&{...x,til:x.til&&{navn:x.til.navn,ikon:ren(x.til.ikon)},f:typeof x.f==='function'?x.f(x.v):x.f,bilde:ren(x.bilde),ikon:ren(x.ikon),gaa:x.gaa},f=F();
  return JSON.stringify([f&&{...f,topp:f.topp.map(g)},...R().map(q=>({...q,rader:q.rader.map(r=>({...g(r),naar:g(r.naar),mnd:r.mnd?.().map(([m,v,x])=>[m,v,g(x)])})),...Object.fromEntries(['soyler','bilder','liste'].filter(f=>q[f]).map(f=>[f,q[f].map(g)]))}))].map(x=>x??null));
};
const mal="(()=>{const F=(()=>{"+FASIT+"})(),f="+flat+",tr=b=>b?medBuf(()=>f(STATOMR.music.regn,STATOMR.music.forside)):f(STATOMR.music.regn,STATOMR.music.forside);return()=>{const a=f(F.regn,F.forside),b=tr(false),c=tr(true);if(a===b&&a===c)return{n:a.length,sp:JSON.parse(a).length};let i=0;const x=a===b?c:b;while(a[i]===x[i])i++;return{feil:a.slice(Math.max(0,i-160),i+60)+' <> '+x.slice(Math.max(0,i-20),i+60)}}})()";
b=await chromium.launch();let alt=0;const fro=+process.argv[2]||1;
// [tidssonen, klokka, dager]: en vanlig kveld, nyttår, sommertid fram og tilbake, halve timer, og midnatt som ikke finnes.
await itur([['Europe/Oslo','2026-12-28T20:00:00Z',420],['Europe/Oslo','2026-12-31T23:04:00Z',70],['Europe/Oslo','2026-03-29T01:20:00Z',200],['Europe/Oslo','2026-10-25T01:10:00Z',230],['Europe/Oslo','2026-10-25T23:03:00Z',30],['Asia/Kolkata','2026-12-28T20:00:00Z',60],['Australia/Lord_Howe','2026-04-20T10:00:00Z',300],['America/Havana','2026-03-20T12:00:00Z',200],['America/New_York','2026-11-02T05:02:00Z',20],['Europe/Oslo','2026-12-28T20:00:00Z',0]].map(([sone,tid,dager],nr)=>async()=>{
  const p=await apne(data(),{sone,tid:+new Date(tid)}),navn=sone+' '+tid;await p.e('(window.LIK='+mal+',0)');
  for(let r=0;r<4;r++){await p.evaluate(([f,d,n])=>{window.LAG=INNE('('+f+')');LAG(...d,n)},[String(lag),[fro*1000+nr*10+r,dager],+new Date(tid)]);const v=await p.e('LIK()');alt+=v.n||0;ok(navn+', frø '+r,!v.feil&&(v.sp>4||dager<30),v)}
  // En sang spiller nå, og blir lengre mens klokka går. Hvert steg er en måling fra Windows.
  const S=await p.evaluate(()=>INNE("(()=>{const U=[];lySist=null;lyApp={};for(let j=0;j<14;j++){const nå=Date.now()+j*3e4;lySett({t:j<9?'Long Tide':'Song 3',a:j<9?'New Harbour':'Artist 3',al:'Low Water',d:j<9?600:200,p:j<9?j*30:(j-9)*30,ap:'Spotify',s:'spiller'},nå);U.push([nå,key(nå)])}return U})()"));let feil='',n0=-1,vokser=0;
  for(let j=0;j<7;j++){const v=await p.e('LIK()');if(v.feil)feil||=v.feil;const n=await p.e('STATOMR.music.forside()?.v||0');if(n!==n0)vokser++;n0=n;await p.clock.fastForward(6e4)}ok(navn+', mens en sang spiller',!feil&&S.length===14&&vokser>1,[feil,vokser]);ok(navn+', uten feil',!p.feil.length,p.feil);await p.context().close();
}));
ok('det er sammenlignet mye nok',alt>2e6,alt);
await b.close();fs.unlinkSync(HTML);console.log(Math.round(alt/1e6)+' MB tall sammenlignet, '+pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','__dirname','process','globalThis',kode)(require,__dirname,process,globalThis).catch(e=>{console.error(e);process.exit(1)});
