/* Game Market: lønn av seg selv. Du får coins for tiden din på PC-en, og de andre spillerne får lønn fra jobbene sine. Settes inn etter mynt.js av build.py. */
// store.mynt.l er dagen regelen kom, og den gjelder fra midnatt etter. Før det gjelder coins for spilling i mynt.js, og ingenting av det regnes på nytt.
// Hver uke låses to tall i store.mynt.u: b er det en time med spilling gir, og h er timene du pleier å tjene for i en uke, der alt er regnet om til spilletimer.
// Det er ikke noe tak. Satsene gjør jobben i stedet.
const LO={UKE:2.5,   // en uke som du pleier, gir det to og en halv andel av spillene dine koster. Timelønnen er det delt på timene du pleier, og låses for uken
  SPILL:1,KODE:.6,AI:.3,PROG:.25,APENT:.1,MUS:.1, // hva en time teller, målt mot spilling
  MINUKE:5};         // de andre jobber aldri for mindre enn dette i uken
// Snittet av prisene, der spillene veier like mye som du har spilt dem de siste 28 dagene. Medianen hopper mellom spill fra uke til uke.
function loPris(K,GG,i){let s=0,t=0;for(const[g,G]of GG){if(catOf(g)!=='Spill')continue;let m=0;for(let j=Math.max(0,i-28);j<i;j++)m+=G.M[j]||0;s+=m*(i&&K.get(g)[i-1]||BK.NY);t+=m}return Math.max(GM.BUNN,t>=1?s/t:0)}
const loPaa=k=>typeof store.mynt?.l==='string'&&k>store.mynt.l;
// Musikken telles fra sangene fra dagen etter store.mynt.ms. Dagene før regnes som da de ble tjent, så ingen coins flytter seg.
const loNyMus=k=>typeof store.mynt?.ms==='string'&&k>store.mynt.ms;
// Uken lønnen begynner, er noe av det fra den gamle regelen.
const loOrd=()=>{const m=mandag(Date.now());return!(store.mynt?.u?.[m]?.b>0)?'from playing':store.mynt.l>=m?'earned':'in pay'};
// f er det jobben gir, målt mot det du pleier å tjene. dg er dagene (0 er mandag), og kl er når de jobber.
const LOJOBB={maya:{n:'Developer',f:1.1,dg:[0,1,2,3,4],kl:[9,17]},viktor:{n:'Sales, on commission',f:1,dg:[0,1,2,3,4,5],kl:[10,18],s:.6},luna:{n:'Teacher',f:.95,dg:[0,1,2,3,4],kl:[8,15]},otto:{n:'Shop assistant',f:.85,dg:[0,2,3,4,5],kl:[12,20]},iris:{n:'Nurse',f:1,dg:[0,2,4,6],kl:[7,19]},nova:{n:'Streamer',f:1,dg:[2,3,4,5,6],kl:[17,23],s:.4},felix:{n:'Freelancer',f:1,dg:[0,1,2,3,4,5,6],kl:[11,16],s:.3},saga:{n:'Accountant',f:1.1,dg:[0,1,2,3,4],kl:[8,16]}};
function loDeler(k){
  const d=store.days[k],o={spill:0,kode:0,ai:0,prog:0,apent:0,mus:0};if(!d)return o;
  for(const g in d.a||{}){const c=catOf(g),m=d.a[g];if(c===HIDE)continue;o[c==='Spill'?'spill':STAKODE.test(g)?'kode':c==='AI'?'ai':'prog']+=m}
  o.ai=Math.max(o.ai,loAi(d));for(const g in d.aap||{})if(catOf(g)==='Spill')o.apent+=bkApenMin(g,k);o.mus=loNyMus(k)?bnkMusikk(k):Math.max(0,d.mus||0);return o;
}
const loAi=d=>stABiter(d).reduce((s,x,i)=>s+(i%2?x:-x),0)/60;
// Det som gir lønn, i den rekkefølgen det vises: [felt, sats, ikon, farge, navn].
const LODEL=[['spill',LO.SPILL,'gamepad-2','bl','Games'],['kode',LO.KODE,'file-code','li','Coding'],['ai',LO.AI,'sparkles','ro','AI at work'],['prog',LO.PROG,'monitor','tu','Other programs'],['mus',LO.MUS,'music','gr','Music'],['apent',LO.APENT,'layers','or','Games left open']];
const loTimer=k=>{const o=loDeler(k);return LODEL.reduce((s,[f,v])=>s+o[f]*v,0)/60};
const loUke=(k,n)=>{let t=0,på=0;for(let j=0;j<n;j++){const q=pluss(k,j);if(has(store.days,q)){på++;t+=loTimer(q)}}return[t,på]};
function loVanlig(mon,k){
  const f=Object.keys(store.mynt.u).filter(q=>q<mon&&store.mynt.u[q].h>=0).sort().at(-1);if(!f){const[t,på]=loUke(pluss(k,-28),28);return t/Math.max(7,på)*7}
  const v=store.mynt.u[f].h,[t,på]=loUke(f,7);return på?v+(1-2**(-på/GM.HALV))*(Math.min(t/på*7,GM.VANE*Math.max(LO.MINUKE,v))-v):v;
}
// Det spiller i har tjent på dagen k fram til T.
function loAndre(i,k,T=Infinity){
  const J=LOJOBB[LDRS[i].id],mon=mandag(+from(k)),u=store.mynt.u[mon],j=dgSiden(mon)-dgSiden(k);if(!J||!(u?.b>0)||!J.dg.includes(j))return 0;
  const D=from(k),kl=h=>+new Date(D.getFullYear(),D.getMonth(),D.getDate(),h),a=kl(J.kl[0]),b=kl(J.kl[1]),del=T===Infinity?1:Math.max(0,Math.min(1,(T-a)/(b-a)));
  return u.b*Math.max(LO.MINUKE,u.h)*J.f/J.dg.length*(1+(J.s||.1)*(2*bkKast(`${store.nykurs.f}|lønn|${LDRS[i].id}|${k}`)-1))*del;
}
/* ---------- Siden ---------- */
// Som utbTall, men rask nok til mange søyler.
const loTall=c=>c<100?c.toFixed(1):mtal(c);
// Søyler delt i farger, for dagene i Pay og ukene i Company. S er [{l: teksten under, b: tallet over, tip, D: [[verdi, farge]] nedenfra}], Y er toppen, st er avstanden mellom strekene bak, 0 for ingen, og ord er enheten etter hele tall på dem.
const gmSoyler=(S,Y,st=0,ord='')=>`<div class="gsoy${st?' gsoa':''}${S.length>12?' gsot':''}">${st?Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${nf2(i*st/Y*100)}%"><em>${ord?nf(i*st)+ord:i*st<1e4?nf(i*st,st<1?1:0):mtal(i*st)}</em></div>`).join(''):''}${S.map(s=>`<div class="gsok"${s.tip?` data-tip="${esc(s.tip)}"`:''}>${s.b?`<b>${s.b}</b>`:''}${s.D.filter(([v])=>v/Y>.004).reverse().map(([v,f])=>`<i style="height:${nf2(v/Y*100)}%;background:${f}"></i>`).join('')}${s.l?`<s>${s.l}</s>`:''}</div>`).join('')}</div>`;
// Denne uken, det hver ting har gitt, og hva alle tjente.
function loSide(K){
  const mon=mandag(Date.now()),u=store.mynt?.u?.[mon],D=Array.from({length:7},(_,j)=>pluss(mon,j)).filter(k=>loPaa(k)&&until(k)<=0);if(!(u?.b>0)||!D.length)return tomSide('coins','Your first pay comes tomorrow','','');
  const T=D.map(loDeler),R=LODEL.map(([f,v,i,c,n])=>{const m=add(T.map(o=>o[f]));return{i,c,n,m,s:v*u.b,v:m/60*v*u.b}}).sort((a,b)=>b.v-a.v),/* Dag for dag med samme avrunding som i Your coins. */alt=add(D.map(k=>myRund(u.b*loTimer(k)))),A=[{id:'du',n:'You',f:CNIVA[cnNiva(K)][2]},...LDRS].map(o=>{const i=LDRS.findIndex(x=>x.id===o.id);return{o,n:i<0?'You':o.n,j:i<0?'':LOJOBB[o.id]?.n||'',v:i<0?alt:add(D.map(k=>loAndre(i,k,k===key(Date.now())?Date.now():Infinity)))}}).sort((a,b)=>b.v-a.v);
  // Dagene i uken, i rekkefølgen i LODEL. En dag uten noe er tom.
  const S=Array.from({length:7},(_,j)=>{const k=pluss(mon,j),o=T[D.indexOf(k)],P=LODEL.map(([f,v,,c,n])=>[o?o[f]/60*v*u.b:0,`var(--${c})`,n]),s=add(P.map(p=>p[0])),dag=w=>fmt(from(k),{weekday:w});return{s,D:P,l:until(k)?dag('short'):'Today',b:s>=.5?mtal(s):'',tip:s>=.05?dag('long')+P.filter(p=>p[0]>=.05).map(p=>`\n${p[2]}\t${loTall(p[0])}`).join(''):''}});
  return two(hdr('Your pay this week','',`<b class="pris">+${mtal(alt)}</b>`)+gmSoyler(S,Math.max(1,...S.map(x=>x.s))*1.12)+R.map(r=>`<div class="hl lonr"><i class="lonk ${r.c}">${ic(r.i)}</i><div><b class="el">${r.n}</b><span class="m">${ett(r.s)} an hour</span></div><span class="m">${dur(r.m)}</span><b class="${fkl(r.v)}">${fmynt(r.v)||'0'}</b></div>`).join(''),
    hdr('Everyone’s pay','This week')+A.map(a=>`<div class="hl lonr">${ldrIko(a.o)}<div><b class="el">${a.n}</b>${a.j?`<span class="m">${a.j}</span>`:''}</div><b>+${mtal(a.v)}</b></div>`).join(''));
}
