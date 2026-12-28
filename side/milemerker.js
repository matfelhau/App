/* Milestones: seks tall som stiger, det du gjør igjen og igjen, og det du ikke har oppdaget ennå. Settes inn foran start.js av build.py. */
// Neste runde tall for timene: hver femtiende time opp til tusen, og hver hundrede etterpå. Brukes også av Coming up.
const rundeTimer=t=>t<50?[10,25,50].find(v=>v>t):t<1000?(Math.floor(t/50)+1)*50:(Math.floor(t/100)+1)*100;
const MMTRAPP=[1,3,5,10,25,50,100,250,500,1000],mmStige=(L,steg)=>v=>L.find(x=>x>v)??(Math.floor(v/steg)+1)*steg,mmTrinn=(neste,v)=>{let i=0,x=0;while(i<400&&(x=neste(x))<=v)i++;return i};
// De seks tallene: [id, navn, ikon, farge, tallet nå, neste, tekst for et tall, hvor mye det øker på en dag].
function mmTall(){
  const S=samling(),G=gameSess(),d=Math.min(28,age()+1),mus=k=>{const m=store.days[key(dayAt(k))]?.mus;return m>0?m:0},km=m=>m/10,alleMus=add(Object.entries(store.days).map(([k,x])=>k<=key(Date.now())&&x.mus>0?x.mus:0)),siden=+dayAt(d-1),uker=(!demo&&store.league?.hist||[]).filter(h=>h.m).length,rammer=add(S.map(x=>RANG.filter(r=>Math.round(x.m)>=r[1]*60).length)),[,best]=streak();
  let museDager=0;for(let i=0;i<d;i++)museDager+=mus(i);const t=v=>`${nf(v)} ${v===1?'hour':'hours'}`;
  return[['timer','Hours played','gamepad-2','#2fae66',add(S.map(x=>x.m))/60,rundeTimer,v=>nf(Math.floor(v))+' h',span(d-1,0,'c:Spill')/60/d,v=>`${dur(v*60)} to`,t,'hours played'],
    ['rekke','Days in a row','flame','#f0962b',best,mmStige([3,7,14,30,50,75,100,150,200,250,300,365],100),v=>fl(v,'day'),0,v=>`${fl(v,'more day')} to`,v=>fl(v,'day'),'days in a row'],
    ['okter','Sessions','history','#3b7cf6',G.length,mmStige([10,25,50,100,250,500,750,1000,1500,2000],1000),nf,G.filter(s=>s.s>=siden).length/d,v=>`${fl(v,'more session')} to`,nf,'sessions'],
    ['rammer','Frames earned','layers','#8b63e6',rammer,mmStige([1,3,5,10,15,20,25,30,40,50],25),nf,0,v=>`${fl(v,'more frame')} to`,nf,'frames'],
    ['liga','Weeks in the league','trophy','#dfa128',uker,mmStige([1,5,10,25,52,75,100],50),nf,0,v=>`${fl(v,'more week')} to`,nf,'weeks in the league'],
    ['norge','Km across Norway','footprints','#3f9d98',km(alleMus),mmStige([10,50,100,250,500,750,1000,1500,2000],500),v=>nf(Math.floor(v))+' km',km(museDager)/d,v=>`${nf(Math.ceil(v))} km to`,v=>nf(v)+' km','km across Norway'],
  ].filter(x=>x[4]>=1).map(([id,navn,ikon,farge,v,neste,vis,fart,igjen,tekst,av])=>{const n=neste(v);return{id,navn,ikon,farge,v,n,etter:neste(n),vis,fart,igjen,tekst,av,trinn:mmTrinn(neste,v),p:Math.min(99.5,v/n*100)}});
}
/* Det som kan klares flere ganger. treff er [dagen, spillet eller '', tallet], den eldste først, og naer er hvor langt den beste er fra første gang. */
function mmIgjen(){
  const D=Object.keys(store.days).sort().filter(k=>k<=key(Date.now())),spilt=k=>Object.entries(store.days[k].a).filter(([n,m])=>m>=1&&catOf(n)==='Spill'),U=new Map,M=new Map,rad=new Map,T={uke:[],dag:[],mnd:[],okt:[],ti:[],tre:[],holo:[],jul:[],ferdig:[]},N={uke:0,dag:0,mnd:0,okt:0,ti:0,tre:0,holo:0,jul:0,ferdig:0},best=(k,v)=>N[k]=Math.max(N[k],Math.min(.99,v));
  const vokse=(K,k,m,grense,id,dag)=>{const f=K.get(k)||0;K.set(k,f+m);if(f<grense&&f+m>=grense)T[id].push([dag,'',0,k]);best(id,(f+m)/grense)};
  for(const k of D){const S=spilt(k),m=add(S.map(x=>x[1]));if(!S.length)continue;vokse(U,mandag(+from(k)),m,900-.005,'uke',k);vokse(M,k.slice(0,7),m,2400-.005,'mnd',k);if(m>=300-.005)T.dag.push([k,'',m]);best('dag',m/300);if(S.length>=3)T.tre.push([k,'',S.length]);best('tre',S.length/3);if(k.endsWith('-12-25'))T.jul.push([k,'',m]);
    for(const[n]of S){const f=rad.get(n),r=f&&pluss(f[0],1)===k?f[1]+1:1;rad.set(n,[k,r]);if(r===10)T.ti.push([k,n,10]);best('ti',r/10)}}
  for(const x of T.uke)x[2]=U.get(x[3]);for(const x of T.mnd)x[2]=M.get(x[3]);
  for(const s of gameSess()){if(s.m>=180-.005)T.okt.push([key(s.s),s.n,s.m]);best('okt',s.m/180)}
  for(const x of samling()){const q=kvLop(x.n).nar.Holo;if(q&&!q[2])T.holo.push([q[0],x.n,x.m]);best('holo',x.m/15000)}T.holo.sort((a,b)=>a[0]<b[0]?-1:1);
  for(const f of synligFerdig())T.ferdig.push([f.d,f.n,f.m||0]);T.ferdig.sort((a,b)=>a[0]<b[0]?-1:1);
  return MMIGJEN.map(([id,navn,ikon,gruppe,tekst])=>({id,navn,ikon,gruppe,tekst,treff:T[id],naer:N[id]}));
}
const MMIGJEN=[['uke','15-hour week','calendar-days','Hours','Fifteen hours or more in a week, all your games together'],['dag','Five-hour day','sun','Hours','Five hours or more in a day, all your games together'],['mnd','40-hour month','trending-up','Hours','Forty hours or more in a month, all your games together'],
  ['okt','Three-hour session','timer','Sessions','A session of three hours or more, in any game'],['ti','Ten days in a row','flame','Sessions','The same game ten days in a row'],['tre','Three games in a day','gamepad-2','Sessions','Three different games on the same day'],
  ['holo','A card in holo','sparkles','Collection','A card that reached 250 hours'],['jul','Christmas Day','star','Collection','You played on Christmas Day'],['ferdig','A finished game','flag','Collection','A game you marked as finished']];
const mmNivaa=n=>MMTRAPP.filter(t=>t<=n).length,mmFarge=l=>RANG.find(r=>r[0]===(l>=5?'Gold':l>=3?'Silver':'Bronze'))[3],mmMerke=(x,l)=>`<span class="mmr" style="--r:linear-gradient(135deg,${mmFarge(l)})"><i>${ic(x.ikon)}</i><b aria-label="Level ${l}">${l}</b></span>`;
const mmNaar=k=>until(k)===0?'today':until(k)===-1?'yesterday':jDag(k),mmGanger=n=>n===1?'Once':n===2?'Twice':`${nf(n)} times`;
const mileTopp=()=>`<a class="bt" href="#snart">${ic('calendar-days')}Coming up</a>`+kortVelger('milepaeler');
function mileside(){
  const id=location.hash.split('/')[1]||'',I=mmIgjen(),e=I.find(x=>x.id===id&&x.treff.length);if(e)return mmEn(e);
  const T=mmTall(),Å=I.filter(x=>x.treff.length),H=I.filter(x=>!x.treff.length&&x.naer>=.05).sort((a,b)=>b.naer-a.naer).slice(0,3),f=[...T].sort((a,b)=>b.p-a.p)[0],topp=['Cards',`${T.length+Å.length} milestones${H.length?`, and ${H.length} you have not discovered`:''}`,mileTopp()];
  if(!T.length)return['Cards','The big numbers, and the things you do again.',mileTopp(),`<section>${tomSide('flag','No milestones yet','Play a game, and the first ones start to fill up.')}</section>`];
  const v=f.n-f.v,dato=f.fart>0&&milNylig('')?jFramme(Math.ceil(v/f.fart),[]):'',nær=`<section><div class="mmn" style="--q:${f.farge}"><i>${ic(f.ikon)}</i><div><span class="m">Closest</span><h2>${f.igjen(v)} ${nf(f.n)} ${f.av}</h2>${bar(f.p)}<p class="m">${dato&&until(dato)<400?`Around ${jDag(dato)}, if you play as usual`:`You are at ${f.vis(f.v)}`}</p></div><div><span class="m">Then</span><b>${f.tekst(f.etter)}</b></div></div></section>`;
  const tall=`<section><div class="mmg">${T.map(x=>`<div style="--q:${x.farge}"><span class="mmt"><i>${ic(x.ikon)}</i><span><b>${x.navn}</b><span class="mms" role="img" aria-label="Level ${x.trinn}">${Array.from({length:5},(_,i)=>`<i class="${i<(x.trinn?((x.trinn-1)%5)+1:0)?'ja':''}"></i>`).join('')}</span></span></span><span class="mmv"><b>${x.vis(x.v)}</b><span class="m">Next: ${x.vis(x.n)}</span></span>${bar(x.p)}</div>`).join('')}</div></section>`;
  const igjen=Å.length?`<section>${hdr('Again and again','Each one goes up a level when you do it again')}<div class="mmg">${Å.map(x=>{const n=x.treff.length,l=mmNivaa(n),neste=MMTRAPP[l];return`<button data-do="mmapne" data-id="${x.id}"><span class="mmt">${mmMerke(x,l)}<span><b>${x.navn}</b><span class="m">${mmGanger(n)}</span></span></span>${bar(neste?n/neste*100:100)}<span class="m mmu"><span>${neste?`${nf(neste-n)} more to level ${l+1}`:'The highest level'}</span><span>Last ${mmNaar(x.treff.at(-1)[0])}</span></span></button>`}).join('')}</div></section>`:'';
  const skjult=H.length?`<section>${hdr('Not discovered yet','You see what it was when you get there')}<div class="mmg mmh">${H.map(x=>`<div><i>${ic('lock')}</i><span><span><b>Hidden</b><span class="m">${Math.floor(x.naer*100)}%</span></span>${bar(x.naer*100)}</span></div>`).join('')}</div></section>`:'';
  return[...topp,nær+tall+igjen+skjult];
}
// Én milepæl: nivåene på en strek, og alle gangene med den nyeste først.
function mmEn(x){
  const n=x.treff.length,l=mmNivaa(n),neste=MMTRAPP[l],V=[...x.treff].map((t,i)=>[...t,MMTRAPP.includes(i+1),i]).reverse(),mest=Math.max(1,...x.treff.map(t=>t[2])),maal=MMTRAPP.slice(Math.max(0,l-3),l+1),m1=maal.at(-1),tid=['uke','dag','mnd','okt'].includes(x.id),
    tekst=t=>x.id==='uke'?`${kvDag(t[3])} to ${kvDag(pluss(t[3],6))}`:x.id==='mnd'?mNavn(t[3],true):jDag(t[0]),vist=V.slice(0,mmAlle?1e4:40);
  return[x.navn,x.tekst,'<a class="bt" href="#milepaeler">All milestones</a>',`<section class="mme">${mmMerke(x,l)}<div><h2>Level ${l}</h2><p class="m">${mmGanger(n)}, the first ${until(x.treff[0][0])>=-1?'':'on '}${mmNaar(x.treff[0][0])}</p><div class="mmst" role="img" aria-label="${n} of ${m1}"><u style="width:${Math.min(100,n/m1*100)}%"></u>${maal.map((t,i)=>`<i class="${n>=t?'ja':''}" style="left:${t/m1*100}%"></i>${i&&(t-maal[i-1])/m1<.09&&i<maal.length-1?'':`<span class="m" style="left:${t/m1*100}%">${t}</span>`}`).join('')}</div></div>${neste?`<div class="mmnl"><b>${nf(neste-n)} more to level ${l+1}</b><span class="m">Level ${l+1} is ${nf(neste)} times</span></div>`:''}</section>
  <section>${hdr('Every time','Press one to open it in Sessions')}<div class="mmo">${vist.map(t=>`<button data-do="ukokt" data-id="${t[0]}">${t[1]?ico(t[1]):`<i class="mmi">${ic(x.ikon)}</i>`}<span><b class="el">${t[1]?esc(vis(t[1])):tekst(t)}</b>${t[1]?`<span class="m">${tekst(t)}</span>`:''}</span>${tid?bar(t[2]/mest*100):'<span></span>'}<b>${tid?dur(t[2]):''}</b><span class="mmp">${t.at(-2)?`<i title="This one gave a new level" role="img" aria-label="New level">${ic('arrow-up')}</i>`:''}</span></button>`).join('')}</div>${V.length>vist.length?`<button class="bt" data-do="mmalle">Show all ${nf(V.length)}</button>`:''}</section>`];
}
let mmAlle=false;addEventListener('hashchange',()=>{mmAlle=false});
const MMDO={mmapne:k=>{location.hash='milepaeler/'+k},mmalle:()=>{mmAlle=true;draw()}};
