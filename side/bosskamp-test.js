// Boss: «The battle so far», livet gjennom uka. Bare oppdiktede økter. Kjør etter build.py: node side/bosskamp-test.js [mappe for bilder]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+String.raw`
const BM=process.argv[2],S='Sky Harbour',T='Tin Forest',H='Hidden Game X';
// Øktene regnes ut i siden, så dagene alltid er i denne uka: [spill, dagen fra mandag, klokka, minutter].
const fyll=(p,L,o={})=>p.e('((L,o)=>{const u=mandag(Date.now());cur=null;demo=false;store.days={};store.sess=[];store.skjulte=o.skjulte||[];delete store.boss;for(const n of ["'+S+'","'+T+'","'+H+'"])store.apps[n]={c:"Spill"};for(const[n,d,h,m]of L){const k=pluss(u,d),s=+from(k)+h*36e5,e=s+m*6e4;if(s>Date.now())throw Error("fram i tid");const q=store.days[k]||={a:{},h:Array(24).fill(0),ai:[]};q.a[n]=(q.a[n]||0)+m;for(let i=0;i<m;i++)q.h[Math.floor(h+i/60)%24]++;store.sess.push({n,s,e,m})}store.sess.sort((a,b)=>a.s-b.s);bossSist=null;if(o.liv){bossSjekk();store.boss.liv=store.boss.igjen=store.boss.naa=o.liv;bossSist=null}draw();return 0})('+JSON.stringify(L)+','+JSON.stringify(o)+')');
const les=p=>p.e('(()=>{const e=document.querySelector(".bokamp");if(!e)return null;const g=e.querySelector(".bokg").getBoundingClientRect(),d=e.querySelector("path:not(.f)").getAttribute("d"),P=[...e.querySelectorAll(".boki")],r=bossSjekk();return{d,tall:d.match(/[0-9.]+/g).map(Number),slutt:100*(1-r.igjen/r.liv),naa:100*(Date.now()-from(mandag(Date.now())))/6048e5,liv:r.liv,igjen:r.igjen,ikon:P.map(x=>{const b=x.getBoundingClientRect();return[b.left-g.left,b.top-g.top,b.width,x.dataset.tip,x.querySelector(".app,svg,img")?1:0]}),dager:[...e.querySelectorAll("s")].map(x=>x.textContent).join(),hoyde:[...e.querySelectorAll("em")].map(x=>x.textContent),bredt:document.documentElement.scrollWidth>innerWidth,plass:[...e.parentNode.children].indexOf(e)-[...e.parentNode.children].findIndex(x=>x.matches(".ukbossh"))}})()');
const bilde=async(p,n)=>{if(BM){await p.locator('.bokamp').scrollIntoViewIfNeeded();await p.screenshot({path:BM+'/kamp-'+n+'.png'})}};
b=await chromium.launch();
const uke=[[S,0,20,90],[S,1,19,60],[T,2,18,45],[S,3,17,30],[T,3,20,60],[S,4,10,40]];
const apen=async(w,x={})=>{const d=data({days:{},sess:[],apps:{}});const p=await apne(d,{hash:'challenges',w,...x});await p.clock.setFixedTime(new Date('2027-01-08T15:00:00+01:00'));await p.e("location.hash='challenges';MDO.fane('boss');0");await p.vent(300);return p};
await Promise.all([1440,1000,420].map(w=>async()=>{const p=await apen(w);await fyll(p,uke,{liv:900});await p.vent(200);const r=await les(p);
  ok(w+': linjen er der, rett under laget',!!r&&r.plass===1,r);if(!r)return;
  ok(w+': slutter på livet nå og klokka nå',Math.abs(r.tall.at(-2)-r.slutt)<.1&&Math.abs(r.tall.at(-1)-r.naa)<.1,r);ok(w+': begynner mandag på det uka begynte med',r.tall[0]===0&&r.tall[1]<.5,r.d);
  const X=r.d.match(/H[0-9.]+/g).map(x=>+x.slice(1)),Y=r.d.match(/V[0-9.]+/g).map(x=>+x.slice(1));ok(w+': går bare fram og ned',X.every((x,i)=>!i||x>=X[i-1])&&Y.every((y,i)=>!i||y>=Y[i-1]),r.d);
  const alle=r.ikon.flatMap(x=>x[3].split('\n'));ok(w+': alle treffene er med',alle.length===6&&alle.every(t=>/^(Sky Harbour|Tin Forest), [0-9,]+ damage, (Mon|Tue|Wed|Thu|Fri) [0-9]{2}:[0-9]{2}$/.test(t)),alle);
  ok(w+': tidspunktet er når økta sluttet',/Mon 21:30/.test(alle[0]),alle[0]);ok(w+': ikonene ligger ikke oppå hverandre',r.ikon.every((q,i)=>r.ikon.every((v,j)=>i<=j||Math.abs(q[0]-v[0])>=28||Math.abs(q[1]-v[1])>=28)),r.ikon);ok(w+': ekte ikon i hver',r.ikon.every(x=>x[4]&&Math.abs(x[2]-28)<1),r.ikon);
  ok(w+': dagene og livet står ved',r.dager==='Mon,Tue,Wed,Thu,Fri,Sat,Sun'&&r.hoyde.join()==='900,450,0'&&!r.bredt,r);await bilde(p,w);
  if(w===1440){await fyll(p,uke,{liv:200});let s=await les(p);ok('slått: linjen til den neste begynner med fullt liv ved det siste slaget, og går til nå',s&&s.tall[0]>5&&s.tall[1]===0&&Math.abs(s.tall.at(-2)-s.slutt)<.1&&Math.abs(s.tall.at(-1)-s.naa)<.1,s);await bilde(p,'slaatt');
    await fyll(p,[...uke,[H,2,12,60]],{liv:900,skjulte:[H]});s=await les(p);ok('et skjult spill har ikke navn her',!/Hidden Game X/.test(await p.locator('.bokamp').innerHTML()),await p.locator('.bokamp').innerHTML());
    await fyll(p,[]);ok('ingen treff: ingen tom graf',await les(p)===null)}
  ok(w+': ingen feil',!p.feil.length,p.feil);await p.context().close()}).map(f=>f()));
await b.close();console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0)`+'`;'.slice(0,0)+`
`;
new AsyncF('require','process','__dirname',kode)(require,process,__dirname).catch(e=>{console.error(e);process.exit(1)});
