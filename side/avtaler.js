/* Avtalene dine i Calendar og Your week: Google-kalendere og vakter fra filen MinGat lager. Settes inn foran start.js av build.py. */
// Alt leses av program/src/avtaler.js og ligger kryptert der. Siden får tid og navn, aldri adressen til en kalender, og lagrer ingenting selv. Derfor er avtalene heller ikke med i data.json eller i sikkerhetskopien.
// AV.E er avtalene: {a,b,t,k,d?,s?}. a og b er millisekunder, eller datoer når det gjelder hele dager (d:1). s er 'jobb' eller 'fri' på det som kommer fra vaktfilen.
const AVTIME=36e5,AVFEIL={form:'That isn’t the secret address in iCal format. It starts with https://calendar.google.com/calendar/ical/ and ends with basic.ics.',finnes:'That calendar is here already.',mange:'There is room for ten calendars. Remove one first.',borte:'Google doesn’t know that address any more. Copy it again from Google Calendar.',nett:'Couldn’t reach Google. Check the internet connection and try again.',svar:'Google didn’t answer the way it should. Try again in a moment.',spill:'This waits until you close the game.',kryptering:'Windows can’t encrypt the address right now, so nothing was saved.',lagre:'It couldn’t be saved. Try again in a moment.',last:'Your saved calendars can’t be read on this PC. Remove them and add them again.',
  fil:'That file can’t be read. Download it from MinGat again.',ikkevakt:'That file isn’t from MinGat.',tom:'There are no shifts in that file, so nothing was changed.'};
let AV={K:[],E:[],ned:false},avVist={},avLest=false,avHenter=false,avProvd=0,avNedT=0,avFeil='',avDager=null;
const avKode=e=>/KALENDER: (\w+)/.exec(e?.message||'')?.[1]||'svar',avSi=e=>AVFEIL[avKode(e)]||AVFEIL.svar;
const avKl=t=>klok(t);
function avSett(t){const x=JSON.parse(t);if(!Array.isArray(x.E)||!Array.isArray(x.K))return;AV=x;avDager=null}
const avLes=async()=>{avSett(await desk.fs.readFile('avtaler:','utf8'));avFeil=''};
// Eksemplet i nettleseren. Oppdiktet.
const avProve=()=>{const d=(n,h,m=0)=>{const x=dayAt(-n);return new Date(x.getFullYear(),x.getMonth(),x.getDate(),h,m).getTime()},V=(n,a,b,t)=>({a:d(n,a,a%1*60),b:d(n,b),t,k:'jobb',s:'jobb'}),F=n=>({a:key(dayAt(-n)),b:key(dayAt(-n-1)),t:'F1',k:'jobb',s:'fri',d:1}),G=(n,a,b,t,m=0)=>({a:d(n,a,m),b:d(n,b,m),t,k:'g1'});
  return{K:[{id:'g1',n:'Personal',t:Date.now()-9e5},{id:'jobb',n:'Work',t:Date.now()-2*864e5,til:d(28,15)}],ned:true,E:[V(-8,15,23,'A1'),V(-5,8,15,'D3'),V(-4,8,15,'D3'),G(-4,17,18,'Gym',30),V(-3,8,15,'D3'),G(-1,11,14,'Football'),V(1,15,23,'A1'),V(2,8,15,'D3'),F(3),G(4,18,19,'Dentist',30),V(6,15,23,'A1'),V(7,15,23,'A1'),G(8,19,22,'Dinner with friends'),F(9),F(10),V(13,8,15,'D3'),V(14,8,15,'D3'),G(15,17,18,'Gym'),F(16),G(20,20,23,'Concert'),{a:key(dayAt(-22)),b:key(dayAt(-25)),t:'Trip to Bergen',k:'g1',d:1},V(27,15,23,'A1'),V(28,8,15,'D3')]}};
/* ---------- Dag for dag ---------- */
// En vakt som går over midnatt, står bare på dagen den begynner. En avtale over flere dager står på alle.
function avPaa(k){
  if(demo&&!AV.K.length){AV=avProve();avDager=null}
  if(!avDager){avDager=new Map;const inn=(k,x)=>{const L=avDager.get(k);L?L.push(x):avDager.set(k,[x])};
    for(const x of AV.E){if(x.d){for(let q=x.a,n=0;q<x.b&&n<400;q=pluss(q,1),n++)inn(q,x);continue}const a=key(x.a);inn(a,x);if(x.b-x.a>864e5)for(let q=pluss(a,1),n=0;q<=key(x.b-1)&&n<400;q=pluss(q,1),n++)inn(q,x)}
    const r=x=>x.s==='fri'?0:x.d?1:2;/* Ellers etter klokka, også jobben. */for(const L of avDager.values())L.sort((a,b)=>r(a)-r(b)||(a.d?0:a.a-b.a))}
  return avDager.get(k)||[];
}
const avNavn=x=>x.s==='jobb'?'Work':x.s==='fri'?'Day off':x.t,avTid=(x,mellom='–')=>x.d?'':x.b>x.a?avKl(x.a)+mellom+avKl(x.b):avKl(x.a);
// Det kalenderen viser på hver dag, i samme form som de andre hendelsene i kalHendelser.
const avHendelser=(fra,til)=>{const H=[];if(AV.E.length||demo){avPaa(fra);for(const[k,L]of avDager)if(k>=fra&&k<=til){const M=avEndret(k);for(const x of L){const t=avTid(x,' to '),m=M?.get(x);H.push([k,{k:x.s==='jobb'?'j':x.s==='fri'?'f':'a',t:avNavn(x),u:avTid(x).replace(/–.*/,'<span>$&</span>'),l:avNavn(x)+(t?' '+t:'')+(x.s==='jobb'&&x.t?`, ${x.t}`:'')+(m?`, ${m.l}`:''),m}])}}
  for(const k of avMerket())if(k>=fra&&k<=til){const m=avEndret(k).get('');if(m)H.push([k,{k:'f',t:'',l:`No work, ${m.l}`,m}])}}return H};
/* ---------- Vaktene som ble endret ---------- */
// AV.N er vaktene slik de var, på dagene som er annerledes i den nye vaktfilen. avVist er de du har fått se nå. De blir stående til du går ut av kalenderen, men er borte neste gang.
const avGml=k=>kalVises('avtale')?AV.N?.[k]||avVist[k]:null,avMerket=()=>kalVises('avtale')?[...new Set([...Object.keys(AV.N||{}),...Object.keys(avVist)])].sort():[];
// Hva som står på hver oppføring den dagen: den gamle tiden, eller at vakten er ny. '' er en vakt som er borte uten at noe står der nå.
function avEndret(k){
  const G=avGml(k);if(!G)return null;const M=new Map,P=avPaa(k),J=P.filter(x=>x.s==='jobb'),lik=(a,b)=>a.a===b.a&&a.b===b.b,ny=J.filter(x=>!G.some(g=>lik(g,x))),ut=G.filter(g=>!J.some(x=>lik(g,x))),t=(g,m)=>g.d?'all day':avTid(g,m),s=(L,n='')=>({h:L.map(g=>`<s>${n}${t(g).replace(/–.*/,'<wbr><span>$&</span>')}</s>`).join(' '),l:`was ${L.map(g=>n+t(g,' to ')).join(' and ')}`});
  ny.forEach((x,i)=>M.set(x,ut[i]?s([ut[i]]):{h:'New shift',l:'new shift'}));const rest=ut.slice(ny.length);if(rest.length)M.set(J.length?'':P.find(x=>x.s==='fri')||'',s(rest,'Work '));return M;
}
const avPrikk=k=>avGml(k)?'<i class="avpr" aria-hidden="true"></i>':'',avAntall=()=>{const n=avMerket().length;return n?`<span class="avant"><i class="avpr" aria-hidden="true"></i>${fl(n,'shift')} changed</span>`:''};
// Merkene på dagene som står på skjermen, er sett når siden har stått framme i to sekunder.
let avSerT=0;
function avSer(D){
  clearTimeout(avSerT);if(demo||!own||!D.some(k=>AV.N?.[k]))return;
  avSerT=setTimeout(async()=>{if(document.hidden||!document.hasFocus()||!document.querySelector('.kru,.kuxk'))return;const S=D.filter(k=>AV.N?.[k]);if(!S.length)return;for(const k of S){avVist[k]=AV.N[k];delete AV.N[k]}try{await desk.fs.writeFile('avtsett:',S.join(),'utf8')}catch{/* Da står de der neste gang også. */}},2000);
}
addEventListener('focus',()=>{if(document.querySelector('.kru,.kuxk'))avSer([...document.querySelectorAll('.kru>button[data-id],.kuxd')].map(kalDagen))});
// Det du må rekke, står øverst på dagen, så slipp, så resten. Fri står sist.
// Er det ikke plass til alt, er jobben og avtalene med først, men de står etter klokka.
const AVREKKE=e=>e.m?0:({j:0,a:1,s:2,p:3,f:5}[e.k]??4),avRad=L=>{const E=L.toSorted((a,b)=>AVREKKE(a)-AVREKKE(b)),T=E.slice(0,2);if(T.length>1&&T.every(e=>'ja'.includes(e.k)))T.sort((a,b)=>L.indexOf(a)-L.indexOf(b));return[...T,...E.slice(2)]},avHar=u=>kalVises('avtale')&&upDager(u).some(k=>avPaa(k).length);
// Linjene over spillene på en dag i Your week, og når dagen er ledig. En dag som er vært, viser bare det som var.
const avLinjer=(k,før)=>{if(!kalVises('avtale'))return'';const F=før?'':avLedig(k);return avPaa(k).filter(x=>x.s!=='fri'||!F).map(x=>`<div class="avl av-${x.s==='jobb'?'j':x.s==='fri'?'f':'a'}"><b class="el" title="${esc(avNavn(x))}">${esc(avNavn(x))}</b>${x.d?'':`<span>${avTid(x)}</span>`}</div>`).join('')+(F?`<p class="m avfri">${F}</p>`:'')};
/* ---------- Ledig tid ---------- */
const avT=(k,h)=>{const d=from(k);return+new Date(d.getFullYear(),d.getMonth(),d.getDate(),h)};
// Det som har klokkeslett og rører dagen, også det som begynte kvelden før.
const avRorer=(k,a=avT(k,0),b=avT(k,24))=>[...new Set([...avPaa(pluss(k,-1)),...avPaa(k)])].filter(x=>!x.d&&x.b>a&&x.a<b).sort((x,y)=>x.a-y.a);
// Hullene mellom fra og til, som [start, slutt] i millisekunder.
function avHull(k,fra,til){let p=avT(k,fra);const s=avT(k,til),H=[];for(const x of avRorer(k,p,s)){if(x.a>p)H.push([p,x.a]);p=Math.max(p,x.b)}if(p<s)H.push([p,s]);return H}
// Vaktfilen sier bare noe om dagene den dekker. Uten en Google-kalender er dagene etter den ukjent, ikke ledige.
const avKjent=k=>AV.K.some(x=>x.id!=='jobb')||AV.K.some(x=>x.til&&k<=key(x.til))||avPaa(k).length>0;
const avBorte=k=>avPaa(k).some(x=>x.d&&x.s!=='fri'&&pluss(x.a,1)<x.b);
// «Free until 15:00». Det lengste hullet på minst to timer, og ett til når det er minst tre, fra åtte om morgenen.
function avLedig(k){
  if(!AV.E.length||!avKjent(k)||avPaa(k).some(x=>x.d&&x.s!=='fri'))return'';const a=avT(k,8),b=avT(k,24),H=avHull(k,8,24);if(H.length===1&&H[0][0]===a&&H[0][1]===b)return'Free all day';
  const L=H.filter(h=>h[1]-h[0]>=2*AVTIME).sort((x,y)=>y[1]-y[0]-x[1]+x[0]).filter((h,i)=>!i||i===1&&h[1]-h[0]>=3*AVTIME).sort((x,y)=>x[0]-y[0]).map(([s,e])=>s===a?`until ${avKl(e)}`:e===b?`from ${avKl(s)}`:`${avKl(s)}–${avKl(e)}`);return L.length?'Free '+L.join(' and '):'';
}
// En kveld er fri når ingen vakt går etter klokka 18.
const avKveldFri=k=>!avRorer(k,avT(k,18)).some(x=>x.s==='jobb');
// Så mange minutter det er plass til i ett strekk. Har du jobbet den dagen, telles det fra vakten er over.
function avPlass(k){
  if(avBorte(k)||!avKveldFri(k))return 0;const slutt=Math.max(0,...avRorer(k).filter(x=>x.s==='jobb').map(x=>x.b));
  return Math.max(0,...avHull(k,10,24).map(([a,b])=>(b-Math.max(a,slutt))/6e4));
}
const avSpor=u=>avHar(u)?upDager(u).map(k=>avPlass(k)).join():'';
// Forslaget til neste uke, lagt rundt jobb og avtaler. Det som har plass, blir der du pleier. Resten flyttes til den nærmeste dagen med plass, med samme lengde. Finnes ingen, kortes det ned.
function upRundt(u,P){
  const D=upDager(u),R=Object.fromEntries(D.map(k=>[k,[]])),V=D.map(k=>store.pausedag?.includes(k)||rpPaa(k)?0:avPlass(k)),brukt=i=>add(R[D[i]].map(x=>x[1])),igjen=[];
  D.forEach((k,i)=>{for(const[n,m]of P[k])V[i]-brukt(i)>=m?R[k].push([n,m]):igjen.push([i,n,m])});
  for(const[i,n,m]of igjen){
    const N=D.map((_,j)=>j).filter(j=>j!==i).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i)||b-a),rom=j=>Math.min(V[j],240)-brukt(j),har=j=>R[D[j]].find(x=>x[0]===n);
    const j=N.find(j=>rom(j)>=m&&!har(j)&&R[D[j]].length<3)??N.find(j=>rom(j)>=m&&har(j)&&har(j)[1]+m<=180);if(j!==undefined){const h=har(j);if(h)h[1]+=m;else R[D[j]].push([n,m]);continue}
    const kort=Math.floor((V[i]-brukt(i))/30)*30;if(kort>=Math.max(30,m/2))R[D[i]].push([n,kort]);
  }
  return R;
}
/* ---------- Sessions ---------- */
// Bak øktene på linjen for dagen. P er den samme omregningen fra klokke til plass som øktene bruker, og I er øktene. Dekker en økt navnet, står det bare når du peker.
const avBak=(k,a,b,P,I)=>!kalVises('avtale')||!AV.E.length&&!demo?'':avRorer(k,a,b).filter(x=>x.b>x.a).map(x=>{const s=Math.max(0,P(x.a)),w=Math.min(100,P(x.b))-s;return w>0?`<span class="avb" style="left:${s}%;width:${w}%" data-tip="${esc(avNavn(x))}\t${avTid(x)}">${I.some(o=>P(o.s)<s+9&&P(o.e)>s)?'':`<span class="el">${esc(avNavn(x))}</span>`}</span>`:''}).join('');
/* ---------- Events ---------- */
// Dagene med vakt ligger skygget bak tidslinjen. Uten vakter ser siden ut som før.
const avJobb=k=>kalVises('avtale')&&avPaa(k).some(x=>x.s==='jobb');
function avSkygge(slutt){
  let u='';for(let d=-EVLFOR;d<slutt;d++){if(!avJobb(key(dayAt(-d))))continue;let n=1;while(d+n<slutt&&avJobb(key(dayAt(-d-n))))n++;u+=`<i class="avsk" style="left:${(d+EVLFOR)*EVLDAG}px;width:${n*EVLDAG}px"></i>`;d+=n}return u;
}
// Kveldene du har fri før det er over. Vaktfilen går bare så langt den går, og da står det til hvilken dag.
function avKvelder(x){
  const nå=Date.now(),J=AV.K.find(k=>k.id==='jobb');if(!kalVises('avtale')||!J?.til||!x.b||x.b<=nå)return'';
  const sist=new Date(x.b).getHours()>=20?key(x.b):pluss(key(x.b),-1),til=key(J.til),slutt=sist>til?til:sist,fra=key(Math.max(nå,x.a)),D=[];for(let k=fra;k<=slutt&&D.length<49;k=pluss(k,1))D.push(k);if(!D.length||!D.some(avJobb))return'';
  const n=D.filter(avKveldFri).length,siste=D.at(-1);
  return`<div class="avkv"><p><b>${n?fl(n,'free evening'):'No free evenings'} ${siste===sist?'before it ends':`until ${fmt(from(siste),{day:'numeric',month:'long'})}`}</b></p><div>${WD.map(d=>`<span class="m" aria-hidden="true">${d[0]}</span>`).join('')}${D.map((k,i)=>{const fri=avKveldFri(k);return`<span class="${fri?'avgr':'avop'}" ${i?'':`style="grid-column:${(from(k).getDay()+6)%7+1}"`} aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}, ${fri?'free':'work'}">${+k.slice(8)}${fri?'':'<small>Work</small>'}</span>`}).join('')}</div></div>`;
}
/* ---------- Henting ---------- */
// Hver time, aldri mens et spill er foran. Det som ble hentet sist, vises med en gang. Svikter det, prøves det igjen etter ti minutter.
async function avHent(naa){
  if(demo||!own||!avLest||avHenter||playing()||!AV.K.some(x=>x.id!=='jobb'))return;if(!naa&&iVente(avProvd,6e5))return;if(!naa&&AV.K.every(x=>x.id==='jobb'||!x.f&&alderNaa(x.t)<AVTIME))return;
  avHenter=true;avProvd=Date.now();try{avSett(await desk.fs.readFile('avthent:','utf8'))}catch(e){if(avKode(e)!=='spill')avFeil=avKode(e)}finally{avHenter=false}soft();
}
const avVakter=r=>{const L=[r.nye?`${fl(r.nye,'new day','new days')}`:'',r.endret?`${r.endret} changed`:'',r.borte?`${r.borte} gone`:''].filter(Boolean);return L.length?`Your shifts are updated: ${L.join(', ')}.`:'Your shifts are up to date. Nothing was changed.'};
// Etter en ny vaktfil. Angre setter tilbake det som var.
async function avInne(t){
  const r=JSON.parse(t);await avLes();draw();
  if(r.etter){undone=async()=>{try{await desk.fs.writeFile('avtkort:',String(r.til),'utf8');await avLes();draw();say('The later shifts are removed.')}catch(e){say(avSi(e))}};return say(`${avVakter(r)} ${fl(r.etter,'later day isn’t','later days aren’t')} in this file, and ${r.etter===1?'was':'were'} kept.`,true,'Remove them')}
  undone=async()=>{try{await desk.fs.writeFile('avtangre:','','utf8');await avLes();draw()}catch(e){say(avSi(e))}};say(avVakter(r),true);
}
async function avNed(){
  if(demo||!own||!avLest||!AV.ned||playing()||iVente(avNedT,3e5))return;avNedT=Date.now();
  try{const t=await desk.fs.readFile('avtned:','utf8');if(t)await avInne(t)}catch(e){if(!['spill','svar'].includes(avKode(e)))say(avSi(e))}
}
async function avTikk(){
  if(demo||!own||!loaded)return;if(!avLest){avLest=true;try{await avLes()}catch(e){avFeil=avKode(e)}soft()}avHent();avNed();planFlytt();fuTikk();reiseSjekk();
}
setInterval(avTikk,6e4);addEventListener('focus',()=>{if(avLest)avNed()});addEventListener('online',()=>{avProvd=0;avHent()});
const avForst=setInterval(()=>{if(!own||demo||!loaded)return;clearInterval(avForst);avTikk()},300);
/* ---------- Settings ---------- */
function avDel(row,sw,btn){
  const G=AV.K.filter(x=>x.id!=='jobb'),J=AV.K.find(x=>x.id==='jobb'),naar=t=>key(t)===key(Date.now())?`today at ${avKl(t)}`:fmt(t,{day:'numeric',month:'long'}),bort=(x,n)=>`<button class="bt" data-do="avtbort" data-id="${esc(x.id)}" aria-label="Remove ${esc(n)}">Remove</button>`;
  return[avFeil==='last'?row('Your calendars can’t be read','Remove them and add them again','<button class="bt" data-do="avtbort" data-id="*">Remove all</button>'):'',
    ...G.map(x=>row(esc(x.n),x.f?`<span class="fm">${esc(AVFEIL[x.f]||AVFEIL.svar)}</span>`:`Google Calendar, updated ${naar(x.t)}`,bort(x,x.n))),
    row(G.length?'Another Google calendar':'Google Calendar',G.length?'':'Your appointments in Calendar and Your week. MAYA can only read them',btn('Add','avtny')),
    row('Work shifts',J?`Read ${naar(J.t)}${J.til?`, with shifts until ${fmt(J.til,{day:'numeric',month:'long'})}`:''}`:'From the calendar file you download in MinGat',btn(J?'Choose a newer file':'Choose the file','avtvelg')+(J?bort(J,'work shifts'):'')),
    row('Find new shift files by itself','When you download ShiftCalendar.ics, MAYA reads it from Downloads',sw('avtned',AV.ned),'avtned'),
    AV.K.length?row('Show them in Calendar, Your week and Sessions','',sw('avtvis',kalVises('avtale')),'avtvis'):''];
}
function avSkjema(){
  if(demo||!own)return say('Available in the app on your PC.');
  $('dlg').innerHTML=`<form id="avf" class="stf"><h2>Add a Google calendar</h2><ol><li><div><b>Open the settings in Google Calendar</b><span class="m">Choose your calendar on the left, then Integrate calendar.</span></div><button type="button" class="bt" data-do="avtgoogle">Open Google</button></li><li><div><b>Copy the secret address in iCal format</b><span class="m">Paste it here.</span><input class="in" id="avu" type="password" autocomplete="off" spellcheck="false" maxlength="600" aria-label="Secret address in iCal format" required></div></li></ol><p class="m">Anyone with this address can read the calendar. MAYA encrypts it, and it stays on this PC.</p><p class="fm" id="ave" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="avg">Add</button></div></form>`;
  $('avf').onsubmit=async e=>{e.preventDefault();const F=$('avf'),g=$('avg'),u=$('avu').value.trim();$('ave').hidden=true;g.disabled=true;
    try{await desk.fs.writeFile('avtny:',u,'utf8');await avLes();if($('avf')===F)$('dlg').close();draw();say('Your Google calendar is in MAYA.')}catch(x){if($('avf')!==F)return;$('ave').hidden=false;$('ave').textContent=avSi(x);g.disabled=false}};
  if(!$('dlg').open)$('dlg').showModal();
}
const AVDO={avtny:avSkjema,avtgoogle:()=>launch({n:'Google Calendar',u:'https://calendar.google.com/calendar/r/settings'}),
  avtvelg:async()=>{if(demo||!own)return say('Available in the app on your PC.');try{const t=await desk.fs.readFile('avtvelg:','utf8');if(t)await avInne(t)}catch(e){say(avSi(e))}},
  avtbort:async id=>{if(demo||!own)return say('Available in the app on your PC.');try{await desk.fs.writeFile('avtbort:',id,'utf8');await avLes();draw();say(id==='jobb'?'Your shifts are removed from MAYA.':id==='*'?'Your calendars are removed from MAYA.':'The calendar is removed from MAYA, and so is its address.')}catch(e){say(avSi(e))}}};
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='avtvis'){if(venterPåFil())return draw();const S=(store.kalskjul||[]).filter(k=>k!=='avtale');if(!t.checked)S.push('avtale');if(S.length)store.kalskjul=S;else delete store.kalskjul;if(loaded)save();draw()}
  else if(t.id==='avtned'){if(demo||!own)return draw();try{await desk.fs.writeFile('avtsettned:',t.checked?'1':'','utf8');await avLes();avNedT=0;avNed()}catch(x){say(avSi(x))}draw()}});
// «Delete everything» tar avtalene og adressene også.
const avGlem=async()=>{await desk.fs.writeFile('avtbort:','*','utf8');AV={K:[],E:[],ned:false};avDager=null;avFeil=''};
