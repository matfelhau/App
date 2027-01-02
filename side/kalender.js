/* Up next: kalenderen, og året med ett spill per måned. Settes inn foran start.js av build.py. */
// store.kalskjul=[det kalenderen ikke viser]. store.plan={'2027': {'3': spill}} med måneden som tall fra 1. store.plannei={'2027': [spill du har takket nei til]}.
const KVALG=[['slipp','Releases'],['gratis','Free games'],['kort','Cards and passes'],['plan','Your plan'],['avtale','Your calendars'],['event','Events'],['tid','Time played']];
let koVis='liste',kalSteg=0,kalDag='';
// Hva kalenderen viser, velges i Settings, Pages. innst.js legger den inn.
const kalVisDel=()=>`<div class="ufl kavs"><p><b>Calendar in Up next</b><span class="m">What it shows</span></p>${KVALG.filter(x=>x[0]!=='avtale').map(([k,n])=>`<label>${n}<input type="checkbox" class="sw" role="switch" data-kalv="${k}" ${kalVises(k)?'checked':''}></label>`).join('')}${kanVanlig()?`<label>Usual time<input type="checkbox" class="sw" role="switch" data-kalv="vanlig" ${store.kalvanlig?'checked':''}></label>`:''}</div>`;
function renskPlan(s){
  const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),aar=f=>o=>obj(o)?Object.fromEntries(Object.entries(o).filter(([y])=>/^\d{4}$/.test(y)).map(([y,v])=>[y,f(v)])):{};
  if(s.kalskjul!==undefined)s.kalskjul=(Array.isArray(s.kalskjul)?s.kalskjul:[]).filter(k=>KVALG.some(x=>x[0]===k));
  if(s.plan!==undefined)s.plan=aar(v=>obj(v)?Object.fromEntries(Object.entries(v).filter(([m,n])=>+m>=1&&+m<=12&&typeof n==='string'&&n)):{})(s.plan);
  if(s.plannei!==undefined)s.plannei=aar(v=>(Array.isArray(v)?v:[]).filter(n=>typeof n==='string'&&n))(s.plannei);
}
// Øverst til venstre, på samme sted i alle visningene, som på Sessions, League og Clips.
const koBytt=()=>`<section class="okv2"><div class="ss" role="group" aria-label="View">${[['liste','List'],['kal','Calendar'],...(stPaa()||koVis==='live'?[['live','Live']]:[])].map(([k,n])=>`<button data-do="kovis" data-id="${k}" aria-pressed="${koVis===k}">${n}</button>`).join('')}</div></section>`;
const kalVises=k=>!(store.kalskjul||[]).includes(k);
// Det som skjer på hver dag. Bare det som er kjent: slipp med eksakt dag, siste dag for gratisspill og battle pass, og nye kort.
const kalSlipp=()=>(store.slipp||[]).filter(x=>!skjultNavnX(x));
function kalHendelser(fra,til){
  const H=new Map,inn=(d,x)=>{if(d>=fra&&d<=til)H.set(d,[...(H.get(d)||[]),x])};
  if(kalVises('slipp'))for(const x of kalSlipp())if(x.d.length===10)inn(x.d,{k:'s',t:x.n,u:erUte(x)?'Came out':'Comes out',l:`${x.n} ${erUte(x)?'came out':'comes out'}`,n:x.n,x});
  if(kalVises('gratis'))for(const x of demo?GRATISPROVE():GRATIS||[])if(x.d&&!gratisNei(x)&&!skjultNavnX(x))inn(x.d,{k:'g',t:`Last day: ${x.n}`,u:`Last day on ${x.b}`,l:`Last day to get ${x.n} for free on ${x.b}`,n:x.n});
  if(kalVises('kort')){
    for(const p of passer())if(!skjultSpill(p.n))inn(p.slutt,{k:'k',t:`${vis(p.n)} pass ends`,l:`The battle pass in ${vis(p.n)}${p.s?`, ${p.s},`:''} ends`,n:p.n});
    for(let ym=fra.slice(0,7);ym<=til.slice(0,7);ym=mNeste(ym)){if(ym>=MND0)inn(ym+'-01',{k:'k',t:`${mNavn(ym)} card`,l:`A new month card: ${mRegel(ym)[0].toLowerCase()}`});if(ym.endsWith('-01')&&+ym.slice(0,4)>=2027)inn(ym+'-01',{k:'k',t:`${ym.slice(0,4)} cards`,l:`A new series of cards for ${ym.slice(0,4)}`})}
  }
  if(kalVises('plan')){const s=kalSkjult();for(const k in store.spilldag||{})for(const n of planSynlig(k,s))inn(k,{k:'p',t:vis(n),n})}
  if(kalVises('avtale'))for(const[k,x]of avHendelser(fra,til))inn(k,x);
  return H;
}
// Spillene du spilte den dagen, mest først, ved siden av timene.
const kalIko=k=>{const S=skjulteNavn();return`<span class="kik" aria-hidden="true">${rank(group(-until(k),-until(k),'c:Spill','a')).filter(([n,m])=>m>=1&&!S.has(likt(n))).slice(0,3).map(([n])=>spillIko(medNavn(n))).join('')}</span>`};
// Dagen du velger, kan ha færre eller flere rader under seg, og Plan legger en rad over dagene. Da glir det under på plass i stedet for å hoppe.
const kalGli=(tegn=draw)=>glFold(tegn,{sek:'#view>section',rad:'.kru',panel:'.kalpr'});
const kalMnd=()=>{const n=new Date;return new Date(n.getFullYear(),n.getMonth()+kalSteg,1)};
function kalSide(){
  if(kalUke)return kalUkeSide();
  // Overskriften har plass til den lengste måneden. Ellers flytter pilene seg for hvert trykk, og Today havner under musa.
  const M=kalMnd(),ym=key(M).slice(0,7),før=(M.getDay()+6)%7,ant=new Date(M.getFullYear(),M.getMonth()+1,0).getDate(),uker=Math.ceil((før+ant)/7),D=Array.from({length:uker*7},(_,i)=>key(new Date(M.getFullYear(),M.getMonth(),1-før+i))),idag=key(Date.now()),H=kalHendelser(D[0],D.at(-1)),tid=kalVises('tid'),vanlig=store.kalvanlig&&kanVanlig(),sq=kalSokt(),ST=new Set(sq?kalTreff().map(t=>t.k):[]),KS=ksLag(D);
  if(!D.includes(kalDag))kalDag=D.includes(idag)?idag:ym+'-01';kalMinn();avSer(D);const sum=k=>k>idag?0:mins(-until(k),'c:Spill');
  const ute=kalSlipp().filter(x=>x.d.length!==10&&kalVises('slipp')).sort((a,b)=>rekke(spenn(a.d)?.[1],spenn(b.d)?.[1]));
  return`<section>${`<div class="t kato"><div class="kan"><h2 aria-live="polite" style="min-width:7.8em">${fmt(M,{month:'long',year:'numeric'})}</h2><button class="bt ikon liten" data-do="kalsteg" data-id="-1" aria-label="Month before" title="Month before">${ic('chevron-left')}</button><button class="bt ikon liten" data-do="kalsteg" data-id="1" aria-label="Next month" title="Next month">${ic('chevron-right')}</button>${kalSteg?'<button class="bt liten" data-do="kalidag">Today</button>':''}</div><div class="ctl">${avAntall()}${kuVelg()}${kalSokFelt()}<button class="bt" data-do="kalplan" aria-pressed="${kalPlan}">Plan</button></div></div>`}${kalMaaneder()}${planRad()}
<div class="kru ${sq?'soker':''} ${KS.V.length?'medstr':''}" role="group" aria-label="Days">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span class="m" aria-hidden="true">${d}</span>`).join('')}${D.map((k,i)=>{const E=(H.get(k)||[]).toSorted((a,b)=>AVREKKE(a)-AVREKKE(b)),m=tid?sum(k):0,vl=vanlig&&k>idag?kalVanlig(k):0;const mer=Math.max(0,E.length-2)+(KS.mer.get(k)||0);return`<button data-do="kaldag" data-id="${k}" ${KS.V.length?`style="grid-area:${(i/7|0)+2}/${i%7+1};--ks:${KS.hoyt.get(i/7|0)||0}"`:''} class="${k.slice(0,7)===ym?'':'ute'} ${k===idag?'idag':''} ${sq&&ST.has(k)?'treff':''} ${E.length>1?'kdto':''}" aria-pressed="${k===kalDag}" aria-label="${esc([fmt(from(k),{weekday:'long',day:'numeric',month:'long'}),...E.map(e=>e.k==='p'?e.t+' planned':e.m?e.l:e.t),m>=1?dur(m)+' played':vl>=1?dur(vl)+' usual':''].filter(Boolean).join(', '))}"><span>${k===idag?'Today':+k.slice(8)}</span>${avPrikk(k)}${E.slice(0,2).map(e=>{if(e.k!=='p')return`<em class="kh-${e.k}">${'ja'.includes(e.k)?`<b class="el">${esc(e.t)}</b>`:esc(e.k==='g'?e.n:e.t)}${e.u?`<i>${e.u}</i>`:''}${e.m?`<i class="avgl">${e.m.h}</i>`:''}</em>`;const x=medNavn(e.n);return`<em class="kh-p ${k<idag&&planSpilt(k,x)<1?'ikke':''}" ${k>=idag?`draggable="true" data-kpl="${esc(x.m||x.n)}" data-fra="${k}"`:''}>${spillIko(x)}<b class="el">${esc(visX(x))}</b>${planKl(k,e.n)===null?'':`<small>${skvTid(planKl(k,e.n))}</small>`}</em>`}).join('')}${mer?`<small>${KS.mer.get(k)?`${mer} more`:`+${mer}`}</small>`:''}${m>=1?`<u>${kalIko(k)}<span>${dur(m)}</span></u>`:vl>=1?`<u class="m">${dur(vl)} usual</u>`:''}</button>`}).join('')}${ksTegn(KS,D)}</div></section>
<section class="kad">${kalRad(kalDag,H.get(kalDag)||[],sum(kalDag),idag,ksLinjer(KS,kalDag))}</section>${planListe(kalDag,idag)?`<section class="kpr4">${planListe(kalDag,idag)}</section>`:''}${ute.length?`<section id="kalute">${hdr('No day yet','Games you follow, without an exact date')}<div class="kliste">${ute.map(x=>`<button class="krad" data-do="slippside" data-slipp="${esc(x.id)}" data-id="${esc(x.id)}"><span><b class="el">${esc(visX(x))}</b><span class="m el">${esc(slippUnder(x))}</span></span><b class="${x.d?'':'m'}">${esc(slippTekst(x.d))}</b></button>`).join('')}</div></section>`:''}`;
}
// Raden om dagen du har valgt: det du spilte, eller det som skjer.
function kalRad(k,E,m,idag,EV=[]){
  const navn=k===idag?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.slice(0,4)===iAar()?{}:{year:'numeric'})}),S=k>idag?[]:rank(group(-until(k),-until(k),'c:Spill','a')).filter(([,v])=>v>=1),n=S[0]?.[0]||E.find(e=>e.n)?.n,x=n&&medNavn(n);if(x)VIST.set(x.id,x);
  const spilt=S.slice(0,4).map(([n,v])=>`${vis(n)} ${dur(v)}`).join(', ')+(S.length>4?`, and ${S.length-4} more`:''),L=[...E.map(e=>e.l),...EV,spilt].filter(Boolean),ute=E.find(e=>e.x&&erUte(e.x)),sl=E.find(e=>e.x)?.x,vl=k>idag?kalVanlig(k):0;if(k>idag){const d=until(k),om=d===1?'Tomorrow':`In ${fl(d,'day')}`;L.push(om+(vl>=1?`. You usually play ${dur(vl)} on a ${fmt(from(k),{weekday:'long'})}`:''))}
  return`${x?spillPynt(x):''}<span><b>${navn}${m>=1?`, ${dur(m)}`:''}</b>${(L.length?L:[k===idag?'Nothing yet':'No games that day']).map(t=>`<span class="m">${esc(t)}</span>`).join('')}</span>${sl?`<button class="bt" data-do="slippside" data-id="${esc(sl.id)}">Open its page</button>`:''}${ute?koKnapp(ute.x,'slippko'):''}${m>=1?`<button class="bt" data-do="kalokt" data-id="${k}">Open in Sessions</button>`:''}`;
}

/* Året: ett hovedspill per måned. I desember er det neste år som vises. */
const planAar=()=>{const d=new Date;return d.getFullYear()+(d.getMonth()===11?1:0)};
// Måneden et spill du følger, kommer. Er bare kvartalet kjent, settes det i den siste måneden. Med bare året er det for lite å gå etter.
const slippMnd=(x,y)=>{if(x.d.length<7||x.d.slice(0,4)!==String(y))return 0;const q=/Q(\d)/.exec(x.d);return q?q[1]*3:+x.d.slice(5,7)};
function planen(y){
  const nei=(store.plannei?.[y]||[]).map(likt),P=Array(13).fill(null),brukt=new Set,ta=(m,n,h,mer)=>{const x=medNavn(n);P[m]={n,x,h,...mer};navnene(x).forEach(k=>brukt.add(k))},fri=x=>!navnene(x).some(k=>brukt.has(k)||nei.includes(k)),nå=new Date,min=y===nå.getFullYear()?nå.getMonth()+1:1;
  for(const v of planValgte(y))ta(v.m,v.n,'valgt',{i:v.i,l:v.l,fra:v.fra});
  for(const x of kalSlipp().sort((a,b)=>rekke(a.d,b.d))){const m=slippMnd(x,y);if(m&&!P[m]&&fri(medNavn(x.n)))ta(m,x.n,'slipp')}
  // Forslagene er fra køen, høyst tre, og aldri et spill som er ferdig.
  const F=new Set((store.fullfort||[]).flatMap(f=>navnene(medNavn(f.n)))),S=skjulteNavn();let k=0;for(const n of store.ko||[]){if(k===3)break;const x=medNavn(n);if(!fri(x)||navnene(x).some(q=>F.has(q)||S.has(q)))continue;const m=P.findIndex((p,i)=>i>=min&&!p);if(m<0)break;ta(m,n,'forslag');k++}
  return P;
}
// Kortet begynner på null hvert år, så dette vises bare for året som går.
const tilRammen=(x,y)=>{const k=x.m&&y===new Date().getFullYear()?aaretsKort(x.m):null,r=k&&k.serie===iAar()&&k.m>=60?over(k.m):null;return r?`${nf(Math.ceil(r[1]-k.m/60))} h to ${r[0].toLowerCase()}`:''};
function planTekst(p,y){
  if(p.h==='forslag')return'suggested';const s=(store.slipp||[]).find(x=>likt(x.n)===likt(p.n));if(s&&s.d&&!erUte(s))return`out ${slippTekst(s.d,true).replace(' '+y,'')}`;if(lengdeFor(p.x)&&igjenFor(p.x)>0)return igjenT(igjenFor(p.x));return tilRammen(p.x,y)||koTilstand(p.x).replace(/^./,c=>c.toLowerCase());
}
// Timene per måned i året før, bare fra den første måneden MAYA målte.
function aarKurve(y){
  const T=Array(12).fill(0);let første=12;for(const k of maalteDager())if(k.startsWith(y+'-')){const m=+k.slice(5,7)-1;let s=0;for(const n in store.days[k].a)if(catOf(n)==='Spill')s+=store.days[k].a[n];T[m]+=s;if(s>0)første=Math.min(første,m)}
  const nå=new Date,siste=y===nå.getFullYear()?nå.getMonth():11;if(siste-første<2)return'';const maks=Math.max(...T),P=[];for(let m=første;m<=siste;m++)P.push([m/11*100,94-T[m]/maks*82]);
  const c=P.map(([x,h],i)=>{if(!i)return`M${x} ${h}`;const[a,b]=P[i-1],q=(x-a)*.42;return`C${a+q} ${b} ${x-q} ${h} ${x} ${h}`}).join('');
  return`<div class="aak"><p class="m">Your hours in ${y}</p><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${c}L${P.at(-1)[0]} 100L${P[0][0]} 100Z" class="f"/><path d="${c}" class="l"/></svg>${P.map(([x,h],i)=>`<i tabindex="0" style="left:${x}%;--h:${h}%" data-tip="${fmt(new Date(y,første+i,1),{month:'long',year:'numeric'})}\t${T[første+i]<60?dur(T[første+i]):nf(Math.floor(T[første+i]/60))+' h'}"></i>`).join('')}</div><div class="m aam" aria-hidden="true">${Array.from({length:12},(_,m)=>`<span>${fmt(new Date(y,m,1),{month:'short'}).slice(0,3)}</span>`).join('')}</div></div>`;
}
function aarSide(){
  const y=planAar(),P=planen(y),n=P.filter(p=>p&&p.h!=='forslag').length,nå=new Date,kol=sideB()<=600?2:sideB()<=1000?3:4;for(const p of P)if(p)VIST.set(p.x.id,p.x);
  return`<section>${hdr(String(y),n?`${n} of 12 months planned`:'Choose a game for each month')}${aarKurve(y-1)}<div class="aar">${Array.from({length:12},(_,i)=>{const m=i+1,p=P[m],lm=k=>fmt(new Date(y,k-1,1),{month:'long'});if(p?.i&&(m-1)%kol&&m>1)return'';let bredt=1;while(p?.l>1&&m+bredt<=12&&(m-1+bredt)%kol&&P[m+bredt]?.i===p.i+bredt)bredt++;
    const navn=bredt>1?`${lm(m)} ${bredt>2?'to':'and'} ${lm(m+bredt-1)}`:lm(m),gått=y===nå.getFullYear()&&i+bredt-1<nå.getMonth();
    return`<article ${bredt>1?`style="grid-column:span ${bredt}"`:''} ${p?.h==='valgt'?`data-planm="${p.fra.join('-')}"`:''} class="${p?.h==='forslag'?'fsl':''} ${gått?'gmn':''}">${p?`<button class="aap" data-do="planvelg" data-id="${m}" aria-label="${navn}: ${esc(visX(p.x))}. Change the game">${spillPynt(p.x)}</button>`:gått?'<span class="aap"></span>':`<button class="aap tom" data-do="planvelg" data-id="${m}" aria-label="Choose a game for ${navn}">${ic('plus')}</button>`}${p?.h==='forslag'?`<div class="aaj"><button data-do="plannei" data-id="${m}" aria-label="Not ${esc(visX(p.x))}" title="No thanks">${ic('x')}</button><button class="ja" data-do="planja" data-id="${m}" aria-label="Yes, ${esc(visX(p.x))} in ${navn}" title="Yes">${ic('check')}</button></div>`:''}<div><span class="m el">${navn}${p?', '+esc(planTekst(p,y)):''}</span><b class="el ${p&&p.h!=='forslag'?'':'m'}">${p?esc(visX(p.x)):gått?'Nothing planned':'Choose a game'}</b></div></article>`}).join('')}</div></section>`;
}
function planSett(y,m,n){const gml=store.plan,l=planSettLengde(y,m,1),P={...gml?.[y]};if(n)P[m]=n;else delete P[m];store.plan={...gml,[y]:P};return tilFør({plan:gml},l)}
// Hvor mange måneder et valgt spill varer. Er en måned etter alt valgt, kan det ikke bli lengre.
function planLengdeFelt(y,m,x){const rom=planRom(y,m),l=Math.min(planLengde(y,m),rom),g=lengdeFor(x)?Math.max(0,igjenFor(x)):0;return`<div class="plv"><span class="m">Plan for</span><div class="ss" role="group" aria-label="How many months">${[1,2,3].map(n=>`<button type="button" data-do="planlengde" data-id="${y}-${m}-${n}" aria-pressed="${n===l}" ${n>rom?'disabled title="The month after has a game"':''}>${n===1?'1 month':n+' months'}${g>=60?`<small>${tt(Math.max(60,Math.round(g/n/60)*60))}${n>1?' a month':''}</small>`:''}</button>`).join('')}</div></div>`}
const planMeny=e=>{const a=e.closest?.('[data-planm]');if(!a)return null;const[y,m]=a.dataset.planm.split('-').map(Number),rom=planRom(y,m),l=Math.min(planLengde(y,m),rom),n=store.plan?.[y]?.[m];if(!n)return null;return[...[1,2,3].filter(k=>k<=rom).map(k=>['calendar',`Plan for ${k===1?'1 month':k+' months'}`,()=>LINJEDO.planlengde([y,m,k].join('-')),{valgt:k===l}]),null,['arrow-right','Open its page',()=>{location.hash=sideAdr(sideFor(medNavn(n)))}],['x','Take out of the plan',()=>{undone=planSett(y,m,'');save();draw();say(`${medNavn(n).n} is out of your plan.`,true)}]]};
function planVelg(m){
  let y=planAar(),p=planen(y)[m];if(p?.fra)[y,m]=p.fra;const navn=fmt(new Date(y,m-1,1),{month:'long'}),brukt=new Set(planen(y).flatMap(q=>q&&q.h!=='forslag'?navnene(q.x):[])),S=new Set,L=[...(store.ko||[]),...(store.slipp||[]).map(x=>x.n),...synlige().filter(x=>x.s==='ok').sort((a,b)=>a.min-b.min).map(x=>x.m||x.n)].map(n=>medNavn(n)).filter(x=>!navnene(x).some(k=>brukt.has(k))&&!S.has(likt(x.n))&&S.add(likt(x.n))).slice(0,5);for(const x of L)VIST.set(x.id,x);
  $('dlg').innerHTML=`<div class="f"><form id="pf"><h2>${navn} ${y}</h2>${p&&p.h!=='forslag'?`<p class="m">${esc(visX(p.x))} is planned now.</p>`:''}<label class="sfl sflb">${ic('search')}<input class="in" id="pfn" list="sv" maxlength="80" autocomplete="off" placeholder="Type a name" aria-label="Game">${spillValg()}</label>${p?.h==='valgt'?planLengdeFelt(y,m,p.x):''}${L.map(x=>{const s=(store.slipp||[]).find(s=>likt(s.n)===likt(x.n));return`<div class="hl">${spillIko(x)}<div><b class="el">${esc(visX(x))}</b><span class="m el">${esc(s?erUte(s)?'Out now':slippUnder(s):koUnder(x))}</span></div><button type="button" class="bt" data-n="${esc(x.n)}">Choose</button></div>`}).join('')}${p&&p.h!=='forslag'?`<div class="end"><button type="button" class="bt red" id="pfx">Take ${esc(visX(p.x))} out of ${navn}</button></div>`:''}</form>${kryss}</div>`;
  const velg=n=>{const x=medNavn(n),angre=planSett(y,m,navnEkte(x.m||x.n));undone=angre;save();$('dlg').close();draw();say(`${visX(x)} is your game for ${navn}.`,true)};
  $('dlg').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>velg(b.dataset.n));$('pf').onsubmit=e=>{e.preventDefault();const n=$('pfn').value.trim();if(n)velg(n)};
  if($('pfx'))$('pfx').onclick=()=>{const a=planSett(y,m,''),nei=store.plannei;if(p.h==='slipp')store.plannei={...nei,[y]:[...(nei?.[y]||[]),p.n]};undone=tilFør({plannei:nei},a);save();$('dlg').close();draw();say(`${p.x.n} is out of ${navn}.`,true)};
  $('dlg').showModal();$('pfn').focus();
}
document.addEventListener('change',e=>{const k=e.target.dataset?.kalv;if(!k)return;if(venterPåFil())return draw();if(k==='vanlig'){store.kalvanlig=e.target.checked||undefined;if(loaded)save();draw();return document.querySelector('[data-kalv=vanlig]')?.focus()}const S=new Set(store.kalskjul||[]);e.target.checked?S.delete(k):S.add(k);store.kalskjul=[...S];if(loaded)save();draw();document.querySelector(`[data-kalv="${k}"]`)?.focus()});
document.addEventListener('keydown',e=>{
  const b=e.target.closest?.('[data-do=kaldag]'),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!b||!d)return;e.preventDefault();const f=from(b.dataset.id);f.setDate(f.getDate()+d);kalDag=key(f);const n=new Date;kalSteg=(f.getFullYear()-n.getFullYear())*12+f.getMonth()-n.getMonth();draw();document.querySelector(`[data-do=kaldag][data-id="${kalDag}"]`)?.focus()});
// Page Up og Page Down bytter måned. Står du på en dag, blir du stående på den samme dagen. I et felt, et vindu eller en meny gjør tastene som ellers.
document.addEventListener('keydown',e=>{
  const d={PageUp:-1,PageDown:1}[e.key],K=document.querySelector('#view .kru'),t=e.target;if(!d||!K||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||t!==document.body&&!t.closest('#main')||t.closest('input,select,textarea,#dlg,#smeny,.ksl')||document.querySelector('dialog[open]'))return;
  e.preventDefault();const k=t.closest('[data-do=kaldag]')?.dataset.id;if(!k)return KALDO.kalsteg(d);
  const f=from(k),s=new Date(f.getFullYear(),f.getMonth()+d+1,0),n=new Date;kalDag=key(new Date(s.getFullYear(),s.getMonth(),Math.min(f.getDate(),s.getDate())));kalSteg=(s.getFullYear()-n.getFullYear())*12+s.getMonth()-n.getMonth();draw();document.querySelector(`[data-do=kaldag][data-id="${kalDag}"]`)?.focus({preventScroll:true})});
// Raden om dagen står under måneden. Siden rulles så langt ned at raden synes, og ikke lenger enn at dagen du trykket på fortsatt står der, når det er plass til begge.
function kalFram(){
  const m=$('main'),k=document.querySelector('.kad'),c=document.querySelector('.kru [aria-pressed=true]');if(!k||!c)return;const M=m.getBoundingClientRect(),R=k.getBoundingClientRect(),L=document.querySelector('.kpr4')?.getBoundingClientRect(),må=R.bottom-M.top-m.clientHeight+8,ned=Math.min(R.top-M.top-8,Math.max(må,Math.min((L||R).bottom-M.top-m.clientHeight+8,c.getBoundingClientRect().top-M.top-8)));
  if(ned>0)m.scrollTo({top:m.scrollTop+ned,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
// Måneden og dagen ligger i historikken, så Tilbake fra Sessions eller et spill går til den samme dagen.
let kalHusk=null;
function kalMinn(){const v=kalSteg+'|'+kalDag;if(location.hash==='#spill'&&history.state?.kal!==v)try{history.replaceState({...history.state,kal:v},'')}catch{}}
addEventListener('popstate',e=>{kalHusk=location.hash==='#spill'&&(page!=='spill'||sideNavn)&&typeof e.state?.kal==='string'?e.state.kal:null});
const KALDO={kovis:k=>{koVis=k;uvHusk(k);kalNullstill();draw()},kalsteg:d=>{kalSteg+= +d;kalDag='';draw()},kalidag:()=>{kalSteg=0;kalDag='';draw()},kaldag:k=>{if(kalPlan&&kalTatt)return planGjor(k,kalTatt);kalDag=k;if(kalUke)return draw();kalGli(()=>{draw();kalFram()})},kalokt:k=>UDO.ukokt(k),planvelg:m=>planVelg(+m),
  planja:m=>{const y=planAar(),p=planen(y)[m];if(!p)return;undone=planSett(y,+m,p.n);save();draw();say(`${p.x.n} is your game for ${fmt(new Date(y,m-1,1),{month:'long'})}.`,true)},
  plannei:m=>{const y=planAar(),p=planen(y)[m],nei=store.plannei;if(!p)return;store.plannei={...nei,[y]:[...(nei?.[y]||[]),p.n]};undone=tilFør({plannei:nei});save();draw();say(`${p.x.n} won’t be suggested for ${y}.`,true)}};
