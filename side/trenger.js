/* Next: det som trenger deg nå, og de tre øverste på Overview. Regnes ut på nytt hver gang, så en rad er borte når saken er løst. Det som har skjedd, står i bjella. Settes inn foran start.js av build.py. */
// En kilde er [nøkkel, navn, det den sier fra om, funksjon som gir radene]. En rad er {id, i: ikon, T, s, v: når det haster, k: [knappen, data-do, data-id]}. Lavest v står først, og 0 er det som står og venter.
// store.nxt={av: kildene som er slått av, skjul: {rad: dagen den er skjult ut}, over: false når Overview ikke viser dem}.
const NXMAKS=7,NXPER=2,nxtS=()=>obj2(store.nxt),nxtAv=()=>Array.isArray(nxtS().av)?nxtS().av:[];let nxtAlle=false,nxtSist=[];
const nxtSlutt=d=>+from(pluss(d,1)),nxtIkon=(i,h)=>`<i class="vik ${h}">${ic(i)}</i>`,nxtDager=n=>n===0?'the last day is today':`${fl(n,'day')} left`;
// Blir det flere enn to rader fra en kilde, blir de til én.
// De tre første navnene, og hvor mange som er igjen.
const nxtNavn=N=>ramse(N.length>3?[...N.slice(0,3),`${N.length-3} more`]:N);
const nxtSamle=(L,en)=>L.length>NXPER?[en(L)]:L;
// Dailies og weeklies: én rad per spill, og et trykk haker av. En dag som ikke ble haket av, forsvinner stille når den nye begynner.
const nxtGacha=h=>nxtSamle(gqOppgaver().map(o=>[o,h==='d'?o.dag:o.uke]).filter(([,x])=>x&&!x.ferdig&&(h==='d'||x.slutt-Date.now()<1728e5)).sort((a,b)=>a[1].slutt-b[1].slutt).map(([o,x])=>({id:`${h==='d'?'daglig':'ukentlig'}-${o.n}`,n:o.n,i:ico(o.n),T:`${vis(o.n)} ${h==='d'?'dailies':'weeklies'}`,s:h==='d'&&o.spilt>=1?`Played ${dur(o.spilt)}. Done?`:x.vet===false?'':`Resets in ${gqOm(x.slutt-Date.now())}`,v:x.slutt,k:['Done','gqhak',`${h}|${o.n}`]})),
  L=>({id:h==='d'?'daglig':'ukentlig',i:nxtIkon('star','or'),T:`${h==='d'?'Dailies':'Weeklies'} left in ${L.length} games`,s:nxtNavn(L.map(x=>vis(x.n))),v:L[0].v,k:['See them','nxtaapne','gacha']}));
const NXKILDER=[
  ['feil','Problems','When MAYA can’t track or save',()=>(store.varsler||[]).filter(v=>v.t==='feil'&&['maaling','lagre','kopi','opptak'].includes(v.id)).map(v=>({id:'feil-'+v.id,i:nxtIkon('triangle-alert','ro'),T:v.T,s:v.s,v:0,k:['Fix','vgjor',v.id]}))],
  ['ai','AI sessions','When one waits for an answer',()=>nxtSamle([...new Map(aspQ.filter(q=>q.b?.k==='s').map(q=>[q.id,{id:'ai-'+q.id,i:ayLogo(q.id),T:'Claude in the cloud has a question',s:aprNavn(q.b.w),v:1,k:['Open','nxtaapne','ai']}])).values(),...(AINAA?.L||[]).filter(r=>!ayFast(r)&&aiVenter(r)).map(r=>({id:'ai-'+r.id,i:ayLogo(r.id),T:aiTit(r),raa:true,s:rsSpor(r)?'Has a question':aiStatT(r,aiKol(r)),v:1,k:['Open session','nxtaapne','ai/'+r.id]}))],L=>({id:'ai',i:nxtIkon('hand','or'),T:`${L.length} AI sessions wait for you`,s:'',v:1,k:['See them','nxtaapne','ai']}))],
  ['torn','Torn','Full bars and organized crime',()=>{
    if(!tnHar||!tnD||tnGml)return[];const E=tnEst(tnD),F=E.hjemme?TNBAR.filter(([k])=>tnPaa(k)&&E.B[k]&&E.B[k].c>=E.B[k].x).map(x=>x[1]):[],L=[];
    if(F.length)L.push(`${ogListe(F.map((n,i)=>i?n.toLowerCase():n))} ${F.length>1?'are':'is'} ready`);if(E.ocKlar&&tnPaa('oc'))L.push('Your organized crime is ready');
    return L.length?[{id:'torn',i:nxtIkon('swords','bl'),T:L[0],s:L[1]||'Torn',v:2,k:['Open Torn','nxtaapne','torn']}]:[]}],
  ['daglig','Dailies','Until you have done them',()=>nxtGacha('d')],
  ['ukentlig','Weeklies','The last two days',()=>nxtGacha('u')],
  ['energi','Energy in gacha games','Half an hour before it is full',()=>nxtSamle(gqOppgaver().filter(o=>o.energi?.sikker&&o.energi.full-Date.now()<18e5).map(o=>({id:'energi-'+o.n,i:ico(o.n),T:`${o.energi.navn} in ${vis(o.n)}`,s:o.energi.naa>=o.energi.tak?'Full':`Full ${o.energi.ca?'around':'at'} ${klok(o.energi.full)}`,v:o.energi.full,k:['Open Gacha','nxtaapne','gacha']})),L=>({id:'energi',i:nxtIkon('star','or'),T:`Energy is full ${L.every(x=>x.s==='Full')?'':'soon '}in ${L.length} games`,s:'',v:L[0].v,k:['See them','nxtaapne','gacha']}))],
  ['kort','Monthly cards','From three days before they run out',()=>nxtSamle(pzKort().map(k=>[k,until(k.slutt)]).filter(([k,u])=>u<=3&&u>=-2&&!nSkjult()(k.x.n)).map(([k,u])=>({id:'kort-'+k.x.id,i:ico(k.x.n),T:`${k.x.p} in ${vis(k.x.n)}`,s:u<0?`Ran out ${fmt(from(k.slutt),{day:'numeric',month:'long'})}`:nxtDager(u).replace(/^the/,'The'),v:nxtSlutt(k.slutt),k:['Bought again','pzigjen',k.x.id]})),L=>({id:'kort',i:nxtIkon('calendar-days','or'),T:`${L.length} monthly cards run out`,s:'',v:L[0].v,k:['See them','nxtaapne','spending']}))],
  ['abo','Subscriptions','Two days before they renew',()=>nxtSamle(pzP().ab.map(a=>[a,pzNeste(a)?.[0]]).filter(([,d])=>d&&until(d)<=2).map(([a,d])=>({id:'abo-'+a.id,i:ico(a.n),T:`${a.n} renews ${until(d)===1?'tomorrow':'on '+fmt(from(d),{weekday:'long'})}`,s:a.p||'',v:+from(d),k:['Show','nxtaapne','spending']})),L=>({id:'abo',i:nxtIkon('repeat','li'),T:`${L.length} subscriptions renew soon`,s:nxtNavn(L.map(x=>x.T.replace(/ renews .*/,''))),v:L[0].v,k:['See them','nxtaapne','spending']}))],
  ['pass','Battle pass','When you are behind and it ends within a week',()=>{const SK=nSkjult();return nxtSamle(passer().filter(p=>!SK(p.n)).map(p=>[p,passTall(p),until(p.slutt)]).filter(([,t,d])=>d>=0&&d<=7&&t.igjen&&!t.klarer).map(([p,t,d])=>({id:'pass-'+p.id,i:ico(p.n),T:vis(p.n)+' battle pass',s:`Level ${nf(t.naa)} of ${nf(p.max)}, ${nxtDager(d)}`,v:nxtSlutt(p.slutt),k:['Update level','pniva',p.id]})),L=>({id:'pass',i:nxtIkon('ticket','ro'),T:`${L.length} battle passes end soon`,s:'You are behind on all of them',v:L[0].v,k:['See them','slgaa','pass']}))}],
  ['gratis','Free games','On the last day',()=>{const H=new Set(store.hentet||[]),E=new Set(bibliotek().flatMap(navnene));return nxtSamle((demo?[]:GRATIS||[]).filter(x=>x.d===key(Date.now())&&gratisGjelder(x)&&!gratisNei(x)&&!H.has(x.id)&&!E.has(likt(x.n))).map(x=>({id:'gratis-'+x.id,i:nxtIkon('gift','gr'),T:`${x.n} is free`,s:`Last day on ${x.b}`,v:x.t||nxtSlutt(x.d),k:['Get it','gratishent',x.id]})),L=>({id:'gratis',i:nxtIkon('gift','gr'),T:`Last day for ${L.length} free games`,s:'',v:L[0].v,k:['See them','nxtgratis','']}))}],
  ['slipp','Games you follow','The day they come out',()=>{const SK=nSkjult();return nxtSamle((store.slipp||[]).filter(x=>x.d===key(Date.now())&&!SK(x.n)).map(x=>({id:'slipp-'+x.id,i:spillIko(medNavn(x.n)),T:x.n,s:'Out today',v:nxtSlutt(x.d)+1,k:['Open game','slippside',x.id]})),L=>({id:'slipp',i:nxtIkon('calendar-days','bl'),T:`${L.length} games you follow are out today`,s:nxtNavn(L.map(x=>x.T)),v:L[0].v,k:['See them','undertil','ko']}))}]];
// Mens et spill er åpent, regnes ingenting, og listen står som den var.
function nxtRader(){
  if(!loaded&&!demo)return[];if(playing())return nxtSist;const av=nxtAv(),S=obj2(nxtS().skjul),idag=key(Date.now());
  return nxtSist=NXKILDER.filter(([k])=>!av.includes(k)).flatMap(([,,,f])=>f()).filter(r=>!(S[r.id]>=idag)).sort((a,b)=>a.v-b.v);
}
const nxtRad=r=>`<div class="nxt" data-nxt="${esc(r.id)}">${r.i}<div><b class="el">${r.raa?r.T:esc(r.T)}</b>${r.s?`<span class="m el">${esc(r.s)}</span>`:''}</div><button class="bt" data-do="${r.k[1]}" data-id="${esc(r.k[2])}">${r.k[0]}</button></div>`;
function nxtSide(){
  const M=milepaeler(),dl=dlrRad(true),L=nxtRader().filter(r=>!dl||!/^(daglig|ukentlig)/.test(r.id)),V=nxtAlle?L:L.slice(0,NXMAKS),mil=V.some(r=>/^slipp/.test(r.id))?M?.filter(x=>!(x.slipp&&x.dager<1)):M; // Det som er ute i dag, står allerede over
  return['Next','','',dl+(L.length?`<section class="nxtl">${V.map(nxtRad).join('')}${L.length>V.length?`<button class="bt flere" data-do="nxtalle">Show ${L.length-V.length} more</button>`:''}</section>`:dl?'':`<section>${tomSide('check','Nothing needs you','')}</section>`)+(mil?.some(x=>x.dager!==null)?snartDel(mil):'')];
}
// På Overview: de tre øverste. Dailies og weeklies har sin egen rad (dagrad.js), og det som er ute i dag, står i News. Er det ingenting, er det ikke noe felt.
function nxtFelt(){
  if(nxtS().over===false||oppRed)return'';const L=nxtRader().filter(r=>!/^(daglig|ukentlig|slipp)/.test(r.id));if(!L.length)return'';
  return`<section class="nxtl" aria-label="Next">${L.slice(0,3).map(nxtRad).join('')}${L.length>3?`<a class="bt flere" href="#next">Show all ${L.length}</a>`:''}</section>`;
}
const nxtLagre=o=>{store.nxt={...nxtS(),...o};if(loaded)save();draw()};
const nxtSkjul=id=>{const før=store.nxt,S=Object.fromEntries(Object.entries(obj2(nxtS().skjul)).filter(([,d])=>d>=key(Date.now())));undone=tilFør({nxt:før});nxtLagre({skjul:{...S,[id]:key(Date.now())}});say('Hidden until tomorrow.',true)};
document.addEventListener('contextmenu',e=>{const r=e.target.closest?.('[data-nxt]');if(!r)return;e.preventDefault();e.stopImmediatePropagation();const b=r.getBoundingClientRect(),id=r.dataset.nxt;meny([['clock','Hide until tomorrow',()=>{if(!venterPåFil())nxtSkjul(id)}],['settings','Choose what shows here',()=>{velgDel('Notifications');gaaTil('innstillinger')()}]],e.clientX||b.x+20,e.clientY||b.y+20)},true);
document.addEventListener('change',e=>{const t=e.target,K=t.id==='nxt-over'?['over']:t.dataset?.nxtk?.split('+');if(!K)return;if(venterPåFil())return draw();const paa=t.checked;if(K[0]==='over')return nxtLagre({over:paa});nxtLagre({av:paa?nxtAv().filter(x=>!K.includes(x)):[...new Set([...nxtAv(),...K])]})});
function renskNxt(s){if(s.nxt===undefined)return;const o=obj2(s.nxt);s.nxt={...(Array.isArray(o.av)?{av:o.av.filter(k=>NXKILDER.some(x=>x[0]===k))}:{}),...(o.over===false?{over:false}:{}),skjul:Object.fromEntries(Object.entries(obj2(o.skjul)).filter(([,d])=>dekDato(d)))}}
const NXTDO={nxtaapne:h=>{location.hash=h},nxtalle:()=>{nxtAlle=true;draw()},nxtgratis:()=>VGJOR.gratis()};
