/* Milestones: elleve tall som stiger, det du gjør igjen og igjen, og det du ikke har oppdaget ennå. Settes inn foran start.js av build.py. */
// Neste runde tall for timene: hver femtiende time opp til tusen, og hver hundrede etterpå. Brukes også av Coming up.
const rundeTimer=t=>t<50?[10,25,50].find(v=>v>t):t<1000?(Math.floor(t/50)+1)*50:(Math.floor(t/100)+1)*100;
const MMTRAPP=[1,3,5,10,25,50,100,250,500,1000],mmStige=(L,steg)=>v=>L.find(x=>x>v)??(Math.floor(v/steg)+1)*steg,mmTrinn=(neste,v)=>{let i=0,x=0;while(i<400&&(x=neste(x))<=v)i++;return i};
// Tallene fra musikken går gjennom alle avspillingene. De huskes til en ny sang eller en ny dag kommer til, for da gir msAlle en ny liste.
let mmMus={P:null,fra:''};
function mmMusikk(fra){
  const P=msAlle();if(mmMus.P===P&&mmMus.fra===fra)return mmMus;const A=new Map,S=new Map,I=[],sang=[];let m=0,ny=0,mest=0;
  // I er sangen for hvert nummer i lytt, så navnene bare slås opp én gang.
  for(const x of P){m+=x.m;if(x.k>=fra)ny+=x.m;let q=I[x.i];if(!q){if(x.ar&&!A.has(x.ar))A.set(x.ar,x.k);const k=x.ar+'\n'+likN(x.t);q=S.get(k);if(!q)S.set(k,q={x,c:0});I[x.i]=q}if(x.m<MSFULL)continue;q.x=x;if(++q.c===100)sang.push([x.k,'',0,q]);if(q.c>mest)mest=q.c}
  for(const x of sang)x[2]=x[3].c;return mmMus={P,fra,m,ny,A,sang,mest};
}
// Trinnet du alt har nådd. Hva som er nærmest, måles derfra, ellers er et stort tall alltid nær det neste.
const mmForrige=(neste,v)=>{let f=0;for(let i=0,x;i<400&&(x=neste(f))<=v;i++)f=x;return f};
const mmDager=()=>Math.min(28,age()+1);
// De elleve tallene: [id, navn, ikon, farge, tallet nå, neste, tekst for et tall, hvor mye det øker på en dag]. De som er 0, vises ikke.
// Musikken og prestasjonene telles som på All stats (statmusikk.js og stsPrest i statspill.js), og AI-timene som AI på Overview.
function mmTall(){
  const S=samling(),G=gameSess(),d=mmDager(),mus=k=>{const m=store.days[key(dayAt(k))]?.mus;return m>0?m:0},km=m=>m/10,alleMus=add(Object.entries(store.days).map(([k,x])=>k<=key(Date.now())&&x.mus>0?x.mus:0)),siden=+dayAt(d-1),uker=(!demo&&store.league?.hist||[]).filter(h=>h.m).length,rammer=add(S.map(x=>RANG.filter(r=>Math.round(x.m)>=r[1]*60).length)),[rekke,best]=streak();
  const fra=key(siden),{A,...M}=mmMusikk(fra),q=stsPrest('').find(x=>x.id==='prest'),ny=q?pqData().L.filter(x=>x.k>=fra).length:0;
  let museDager=0;for(let i=0;i<d;i++)museDager+=mus(i);const t=v=>`${nf(v)} ${v===1?'hour':'hours'}`;
  return[['timer','Hours played','gamepad-2','#2fae66',add(S.map(x=>x.m))/60,rundeTimer,v=>nf(Math.floor(v))+' h',span(d-1,0,'c:Spill')/60/d,v=>`${dur(v*60)} to`,t,'hours played'],
    ['rekke','Days in a row','flame','#f0962b',best,mmStige([3,7,14,30,50,75,100,150,200,250,300,365],100),v=>fl(v,'day'),0,v=>`${fl(v,'more day')} to`,v=>fl(v,'day'),'days in a row'],
    ['okter','Sessions','history','#3b7cf6',G.length,mmStige([10,25,50,100,250,500,750,1000,1500,2000],1000),nf,G.filter(s=>s.s>=siden).length/d,v=>`${fl(v,'more session')} to`,nf,'sessions'],
    ['musikk','Hours of music','music','#e0568f',M.m/3600,rundeTimer,v=>nf(Math.floor(v))+' h',M.ny/3600/d,v=>`${dur(v*60)} to`,t,'hours of music'],
    ['artister','Artists heard','mic-vocal','#2b9fc4',A.size,mmStige([10,25,50,100,250,500,750,1000],500),nf,[...A.values()].filter(k=>k>=fra).length/d,v=>`${fl(v,'more artist')} to`,nf,'artists'],
    ['ai','Hours with AI','sparkles','#7a6ff0',span(age(),0,'c:AI')/60,rundeTimer,v=>nf(Math.floor(v))+' h',span(d-1,0,'c:AI')/60/d,v=>`${dur(v*60)} to`,t,'hours with AI'],
    ['spill','Games played','swords','#d8604a',S.filter(x=>x.m>=1).length,mmStige([3,5,10,25,50,75,100],50),nf,0,v=>`${fl(v,'more game')} to`,nf,'games'],
    ['prest','Achievements','trophy','#c98f1c',q?.v||0,mmStige([10,25,50,100,250,500,750,1000,1500,2000],1000),nf,ny/d,v=>`${fl(v,'more achievement')} to`,nf,'achievements'],
    ['rammer','Frames earned','layers','#8b63e6',rammer,mmStige([1,3,5,10,15,20,25,30,40,50],25),nf,0,v=>`${fl(v,'more frame')} to`,nf,'frames'],
    ['liga','Weeks in the league','trophy','#dfa128',uker,mmStige([1,5,10,25,52,75,100],50),nf,0,v=>`${fl(v,'more week')} to`,nf,'weeks in the league'],
    ['norge','Km across Norway','footprints','#3f9d98',km(alleMus),mmStige([10,50,100,250,500,750,1000,1500,2000],500),v=>nf(Math.floor(v))+' km',km(museDager)/d,v=>`${nf(Math.ceil(v))} km to`,v=>nf(v)+' km','km across Norway'],
  ].filter(x=>x[4]>=1).map(([id,navn,ikon,farge,v,neste,vis,fart,igjen,tekst,av])=>{const n=neste(v);const har=id==='rekke'?rekke:v,f0=mmForrige(neste,v),fra=har<f0?0:f0;return{id,navn,ikon,farge,v,n,har,naer:(har-fra)/(n-fra),etter:neste(n),vis,fart,igjen,tekst,av,trinn:mmTrinn(neste,v),p:Math.min(99.5,v/n*100)}});
}
/* Det som kan klares flere ganger. treff er [dagen, spillet eller '', tallet], den eldste først, og naer er hvor langt den beste er fra første gang. */
function mmIgjen(){
  const D=Object.keys(store.days).sort().filter(k=>k<=key(Date.now())),spilt=k=>Object.entries(store.days[k].a).filter(([n,m])=>m>=1&&catOf(n)==='Spill'),U=new Map,M=new Map,rad=new Map,T={uke:[],dag:[],mnd:[],okt:[],ti:[],tre:[],holo:[],jul:[],ferdig:[],sang:[],gull:[],natt:[],igjen:[]},N={uke:0,dag:0,mnd:0,okt:0,ti:0,tre:0,holo:0,jul:0,ferdig:0,sang:0,gull:0,natt:0,igjen:0},best=(k,v)=>N[k]=Math.max(N[k],Math.min(.99,v));
  const vokse=(K,k,m,grense,id,dag)=>{const f=K.get(k)||0;K.set(k,f+m);if(f<grense&&f+m>=grense)T[id].push([dag,'',0,k]);best(id,(f+m)/grense)};
  for(const k of D){const S=spilt(k),igaar=pluss(k,-1),m=add(S.map(x=>x[1]));if(!S.length)continue;vokse(U,mandag(+from(k)),m,900-.005,'uke',k);vokse(M,k.slice(0,7),m,2400-.005,'mnd',k);if(m>=300-.005)T.dag.push([k,'',m]);best('dag',m/300);if(S.length>=3)T.tre.push([k,'',S.length]);best('tre',S.length/3);if(k.endsWith('-12-25'))T.jul.push([k,'',m]);
    for(const[n]of S){const f=rad.get(n),rett=f?.[0]===igaar,borte=rett?1:f?until(k)-until(f[0]):0;if(borte>=30)T.igjen.push([k,n,borte]);best('igjen',borte/30);const r=rett?f[1]+1:1;rad.set(n,[k,r]);if(r===10)T.ti.push([k,n,10]);best('ti',r/10)}}
  for(const x of T.uke)x[2]=U.get(x[3]);for(const x of T.mnd)x[2]=M.get(x[3]);
  for(const s of gameSess()){if(s.m>=180-.005)T.okt.push([key(s.s),s.n,s.m]);best('okt',s.m/180)}
  const dato=(a,b)=>a[0]<b[0]?-1:1;for(const x of samling()){const Q=kvLop(x.n).nar;for(const[id,r,m]of[['holo','Holo',15000],['gull','Gold',6000]]){const q=Q[r];if(q&&!q[2])T[id].push([q[0],x.n,x.m]);best(id,x.m/m)}}T.holo.sort(dato);T.gull.sort(dato);
  // En natt teller én gang, med spillet du spilte lengst etter midnatt. Natten er fram til klokken fem, som på All stats.
  const Nt=new Map;for(const s of gameSess()){const d=new Date(s.s);if(d.getHours()>4&&s.e<=+new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))continue;for(let t=+from(key(s.s));t<s.e;t=+from(pluss(key(t),1))){
    const a=Math.max(s.s,t),b=Math.min(s.e,+new Date(t).setHours(5)),m=b>a?aktiv(s,a,b)/6e4:0;if(!m)continue;
    const k=key(t),spill=Nt.get(k)||new Map;spill.set(s.n,(spill.get(s.n)||0)+m);Nt.set(k,spill)
  }}
  for(const[k,spill]of Nt){let best=null;for(const[n,m]of spill)if(m>=1&&(!best||m>best[2]))best=[k,n,m];if(best)T.natt.push(best)}T.natt.sort(dato);
  const M2=mmMusikk(key(dayAt(mmDager()-1)));T.sang=M2.sang;best('sang',M2.mest/100);
  for(const f of synligFerdig())T.ferdig.push([f.d,f.n,f.m||0]);T.ferdig.sort((a,b)=>a[0]<b[0]?-1:1);
  return MMIGJEN.map(([id,navn,ikon,gruppe,tekst])=>({id,navn,ikon,gruppe,tekst,treff:T[id],naer:N[id]}));
}
const MMIGJEN=[['uke','15-hour week','calendar-days','Hours','Fifteen hours or more in a week, all your games together'],['dag','Five-hour day','sun','Hours','Five hours or more in a day, all your games together'],['mnd','40-hour month','trending-up','Hours','Forty hours or more in a month, all your games together'],
  ['okt','Three-hour session','timer','Sessions','A session of three hours or more, in any game'],['natt','After midnight','moon','Sessions','You played after midnight'],['ti','Ten days in a row','flame','Sessions','The same game ten days in a row'],['tre','Three games in a day','gamepad-2','Sessions','Three different games on the same day'],
  ['sang','Same song 100 times','repeat','Music','A song you have played a hundred times'],
  ['holo','A card in holo','sparkles','Collection','A card that reached 250 hours'],['gull','100 hours in one game','trophy','Collection','A game that reached a hundred hours'],['igjen','Back again','rotate-ccw','Collection','You played a game you had not opened for a month'],['jul','Christmas Day','star','Collection','You played on Christmas Day'],['ferdig','A finished game','flag','Collection','A game you marked as finished']];
const mmNivaa=n=>MMTRAPP.filter(t=>t<=n).length,mmFarge=l=>RANG.find(r=>r[0]===(l>=5?'Gold':l>=3?'Silver':'Bronze'))[3],mmMerke=(x,l)=>`<span class="mmr" style="--r:linear-gradient(135deg,${mmFarge(l)})"><i>${ic(x.ikon)}</i><b aria-label="Level ${l}">${l}</b></span>`;
const mmNaar=k=>until(k)===0?'today':until(k)===-1?'yesterday':jDag(k),mmGanger=n=>n===1?'Once':n===2?'Twice':`${nf(n)} times`;
// Spillet du spilte mest sist du klarte det: i hele uka eller måneden når det er den som teller, ellers den dagen. Et skjult spill får aldri bildet sitt her, da står det neste.
function mmSist(x){
  const[k,n,,r]=x.treff.at(-1);if(n)return skjultSpill(n)?'':n;const S=Object.create(null),ta=d=>{const a=store.days[d]?.a;for(const q in a)if(a[q]>=1)S[q]=(S[q]||0)+a[q]},nå=key(Date.now());
  if(x.id==='uke')for(let i=0;i<7;i++){const d=pluss(r,i);if(d<=nå)ta(d)}else if(x.id==='mnd')for(let d=r+'-01';d.startsWith(r)&&d<=nå;d=pluss(d,1))ta(d);else ta(k);
  return Object.entries(S).sort((a,b)=>b[1]-a[1]).find(([q])=>catOf(q)==='Spill'&&!skjultSpill(q))?.[0]||'';
}
// En sang viser coveret sitt.
function mmBilde(x){
  const s=x.id==='sang'&&x.treff.at(-1)[3].x,n=s?'':mmSist(x),y=n&&medNavn(n);if(y)VIST.set(y.id,y);
  return`<span class="mmbi" aria-hidden="true">${s?omsl(s.a,s.al||s.t,'plate'):y?spillPynt(y):''}</span>`;
}
const mileTopp=()=>kortVelger('milepaeler');
function mileside(){
  const id=location.hash.split('/')[1]||'';if(id==='norge')return['Across Norway','','<a class="bt" href="#milepaeler">All milestones</a>',norgedel()[1]];
  const I=mmIgjen(),e=I.find(x=>x.id===id&&x.treff.length);if(e)return mmEn(e);
  const T=mmTall(),Å=I.filter(x=>x.treff.length),H=I.filter(x=>!x.treff.length&&x.naer>=.05).sort((a,b)=>b.naer-a.naer).slice(0,3),f=[...T].sort((a,b)=>b.naer-a.naer)[0],topp=['Cards',`${T.length+Å.length} milestones${H.length?`, and ${H.length} you have not discovered`:''}`,mileTopp()];
  if(!T.length)return['Cards','The big numbers, and the things you do again.',mileTopp(),`<section>${tomSide('flag','No milestones yet','Play a game, and the first ones start to fill up.')}</section>`];
  // Til neste rekke mangler det du ikke har i rekka nå, ikke i rekorden.
  const v=f.n-f.har,dato=f.fart>0&&milNylig('')?jFramme(Math.ceil(v/f.fart),[]):'',nær=`<section><div class="mmn" style="--q:${f.farge}"><i>${ic(f.ikon)}</i><div><span class="m">Closest</span><h2>${f.igjen(v)} ${nf(f.n)} ${f.av}</h2>${bar(Math.min(99.5,f.har/f.n*100))}<p class="m">${dato&&until(dato)<400?`Around ${jDag(dato)}, if you carry on as usual`:`You are at ${f.vis(f.har)}`}</p></div><div><span class="m">Then</span><b>${f.tekst(f.etter)}</b></div></div></section>`;
  const tall=`<section><div class="mmg mmgt">${T.map(x=>`<div style="--q:${x.farge}"${x.id==='norge'?' class="mmno"':''}>${x.id==='norge'?'<a href="#milepaeler/norge" aria-label="Across Norway"></a>':''}<span class="mmt"><i>${ic(x.ikon)}</i><span><b>${x.navn}</b>${x.trinn?`<span class="m">Level ${x.trinn}</span>`:''}</span></span><span class="mmv"><b>${x.vis(x.v)}</b><span class="m">Next: ${x.vis(x.n)}</span></span>${bar(x.p)}</div>`).join('')}</div></section>`;
  const igjen=Å.length?`<section>${hdr('Again and again','')}<div class="mmg">${Å.map(x=>{const n=x.treff.length,l=mmNivaa(n),neste=MMTRAPP[l];return`<button data-do="mmapne" data-id="${x.id}">${mmBilde(x)}<span class="mmt">${mmMerke(x,l)}<span><b>${x.navn}</b><span class="m">${mmGanger(n)}</span></span></span>${bar(neste?n/neste*100:100)}<span class="m mmu"><span>${neste?`${nf(neste-n)} more to level ${l+1}`:'The highest level'}</span><span>${{today:'Today',yesterday:'Yesterday'}[mmNaar(x.treff.at(-1)[0])]||'Last '+mmNaar(x.treff.at(-1)[0])}</span></span></button>`}).join('')}</div></section>`:'';
  const skjult=H.length?`<section>${hdr('Not discovered yet','')}<div class="mmg mmh">${H.map(x=>`<div><i>${ic('lock')}</i><span><span><b>Hidden</b><span class="m">${Math.floor(x.naer*100)}%</span></span>${bar(x.naer*100)}</span></div>`).join('')}</div></section>`:'';
  return[...topp,nær+tall+igjen+skjult];
}
// Spillene bak en uke, en måned eller en dag, mest først: [navnet, minuttene]. De skjulte slås sammen uten navn og står sist.
function mmBak(x,t,skj){
  const D=x.id==='uke'?Array.from({length:7},(_,i)=>pluss(t[3],i)):x.id==='mnd'?Array.from({length:31},(_,i)=>t[3]+'-'+p2(i+1)):[t[0]],S=new Map;let borte=0;
  for(const k of D)for(const[n,m]of Object.entries(store.days[k]?.a||{}))if(m>=1&&catOf(n)==='Spill'){if(skj.has(likt(n)))borte+=m;else S.set(n,(S.get(n)||0)+m)}
  return[...[...S].sort((a,b)=>b[1]-a[1]),...(borte?[[SKJULTNAVN,borte]]:[])];
}
// Linjen er delt på spillene. Er en del for smal til ikonet, står navnet når du peker på den.
function mmDelt(L,mest){
  const sum=add(L.map(x=>x[1])),T=L.map(([n,m])=>`${n===SKJULTNAVN?n:vis(n)}, ${dur(m)}`);
  return`<span class="mmbak"><span role="img" aria-label="${esc(T.join('; '))}" style="width:${Math.min(100,sum/mest*100)}%">${L.map(([n,m],i)=>`<i data-tip="${esc(T[i])}" style="flex:${Math.round(m)} 1 0;${n===SKJULTNAVN?'':`background:${spillfarge(n)}`}">${n===SKJULTNAVN?skjultIko():ico(n)}</i>`).join('')}</span></span>`;
}
// Én milepæl: nivåene på en strek, og alle gangene med den nyeste først.
function mmEn(x){
  const n=x.treff.length,l=mmNivaa(n),neste=MMTRAPP[l],V=[...x.treff].map((t,i)=>[...t,MMTRAPP.includes(i+1),i]).reverse(),mest=Math.max(1,...x.treff.map(t=>t[2])),maal=MMTRAPP.slice(Math.max(0,l-3),l+1),m1=maal.at(-1),tid=['uke','dag','mnd','okt','natt'].includes(x.id),
    tekst=t=>x.id==='uke'?`${kvDag(t[3])} to ${kvDag(pluss(t[3],6))}`:x.id==='mnd'?mNavn(t[3],true):jDag(t[0]),sg=x.id==='sang',tall=t=>tid?dur(t[2]):sg?fl(t[2],'play'):x.id==='igjen'?`${fl(t[2],'day')} away`:'',vist=V.slice(0,mmAlle?1e4:40),skj=skjulteNavn(),delt=['uke','dag','mnd','tre','jul'].includes(x.id),Bak=new Map(delt?vist.map(t=>[t,mmBak(x,t,skj)]):[]),lengst=Math.max(1,mest,...[...Bak.values()].map(L=>add(L.map(q=>q[1]))));
  return[x.navn,x.tekst,'<a class="bt" href="#milepaeler">All milestones</a>',`<section class="mme">${mmMerke(x,l)}<div><h2>Level ${l}</h2><p class="m">${mmGanger(n)}, the first ${until(x.treff[0][0])>=-1?'':'on '}${mmNaar(x.treff[0][0])}</p><div class="mmst" role="img" aria-label="${n} of ${m1}"><u style="width:${Math.min(100,n/m1*100)}%"></u>${maal.map((t,i)=>`<i class="${n>=t?'ja':''}" style="left:${t/m1*100}%"></i>${i&&(t-maal[i-1])/m1<.09&&i<maal.length-1?'':`<span class="m" style="left:${t/m1*100}%">${t}</span>`}`).join('')}</div></div>${neste?`<div class="mmnl"><b>${nf(neste-n)} more to level ${l+1}</b><span class="m">Level ${l+1} is ${nf(neste)} times</span></div>`:''}</section>
  <section>${hdr('Every time','')}<div class="mmo ${delt?'mmod':''}">${vist.map(t=>`<button data-do="ukokt" data-id="${t[0]}">${sg?omsl(t[3].x.a,t[3].x.al||t[3].x.t,'app'):t[1]?ico(t[1]):Bak.get(t)?.length?Bak.get(t)[0][0]===SKJULTNAVN?skjultIko():ico(Bak.get(t)[0][0]):`<i class="mmi">${ic(x.ikon)}</i>`}<span><b class="el">${sg?esc(t[3].x.t):t[1]?esc(vis(t[1])):tekst(t)}</b>${sg||t[1]?`<span class="m">${tekst(t)}</span>`:''}</span>${Bak.get(t)?.length?mmDelt(Bak.get(t),lengst):tid?bar(t[2]/mest*100):'<span></span>'}<b>${tall(t)}</b><span class="mmp">${t.at(-2)?`<i title="This one gave a new level" role="img" aria-label="New level">${ic('arrow-up')}</i>`:''}</span></button>`).join('')}</div>${V.length>vist.length?`<button class="bt" data-do="mmalle">Show all ${nf(V.length)}</button>`:''}</section>`];
}
/* Åpner du en milepæl, vokser merket fra kortet til toppen av siden, og streken fylles (Mathias valgte A 2.1.2027, an-mile). */
// Delene som beveger seg, merket først. Siden toner ikke inn som helhet, bare det rundt merket.
const mmDeler=()=>{const m=page==='milepaeler'&&document.querySelector('.mme');return m?[m.querySelector('.mmr'),m.querySelector('.mmst>u'),...glAlle(':scope>:not(.mmr)',m),...glAlle('#view>section:not(.mme)')]:[]};
function mmFor(){const E=mmDeler();return{E,G:E.map(glGaar),M:page==='milepaeler'?glKart(glAlle('[data-do=mmapne]').map(e=>[e.dataset.id,e.querySelector('.mmr').getBoundingClientRect()])):new Map}}
// Svaret er true når merket kom fra et kort du så. Ellers toner siden inn som før.
function mmGli(F){
  const E=mmDeler(),f=E.length&&F?.M.get(location.hash.split('/')[1]);if(!f||!glSynlig(f))return false;for(const a of $('view').getAnimations())if(a.id==='glid')a.cancel();
  const[e,u,...L]=E,r=e.getBoundingClientRect(),z={position:'relative',zIndex:5,transformOrigin:'0 0'},inne={opacity:0,transform:'translateY(8px)'},tom={clipPath:'inset(0 100% 0 0)'};
  glSpill(e,[z,z],{duration:420});glSpill(e,[{transform:`translate(${f.left-r.left}px,${f.top-r.top}px) scale(${f.width/r.width})`},{transform:'none'}],{duration:420,easing:GLSTOR});
  glSpill(u,[tom,{...tom,offset:.3},{clipPath:'inset(0 0 0 0)'}],{duration:480,easing:GLSTOR});for(const x of L)glSpill(x,[inne,{...inne,offset:.3},{opacity:1,transform:'none'}],{duration:420});return true;
}
// Tegnes siden på nytt imens, går det videre derfra.
function mmVidere(F){const E=mmDeler();if(F&&E.length===F.E.length&&E[0]!==F.E[0])E.forEach((e,i)=>glVidere(e,F.G[i]))}
let mmAlle=false;addEventListener('hashchange',()=>{mmAlle=false});
const MMDO={mmapne:k=>{location.hash='milepaeler/'+k},mmalle:()=>{mmAlle=true;draw()}};
