/* Streamers: hvem av dem du har valgt som sender på Twitch nå, når de pleier å sende, og beskjed når noen starter. Settes inn foran start.js av build.py. */
// Alt kommer fra det offisielle API-et til Twitch, gjennom program/src/twitch.js. Innloggingen har ingen tillatelser, så MAYA ser ikke hvem du følger.
// store.strom={L: [[navnet i adressen, det du skrev]], av: {navn: true} uten beskjed, ov: false når raden på Overview er av, m: {navn: [da sendingen startet, sist sett direkte]}}.
// Twitch lar oss ta vare på svarene i høyst ett døgn. Navn, planer, tidligere sendinger og profilbilder ligger kryptert i twitch.js så lenge, og vises med en gang MAYA er åpen. Titler, tall og bilder av sendingene ligger bare i minnet, og m og varslene slettes etter et døgn.
const STFRA=[['xqc','xQc'],['caedrel','Caedrel'],['thebausffs','Thebausffs']],STMAKS=20,STPAUSE=18e5,STDOGN=864e5;
// Tilbake 29.12.2026 («I want the streamer stuff»). Live i Up next vises først når Twitch er koblet til. Raden på Overview ble tatt bort i gjennomgangen 28.12.2026, og stOver() kalles ikke.
let stInfo=null,stLive=null,stFolk={},stFolkT=0,stBilde=new Map,stFeil='',stHenter=false,stHenterFolk=false,stSist=0,stNeste=0,stTry=0,stRunde=0,stSkriver='';
const STFEIL={form:'That doesn’t look like a Client ID. It is 30 letters and numbers.',id:'Twitch doesn’t know this Client ID. Check that you copied all of it, and that Client Type is Public.',avvist:'Twitch turned down the sign-in itself. Your Client ID may be fine, so this has to be fixed in MAYA.',kryptering:'This PC can’t store the sign-in safely, so nothing was saved.',nett:'Couldn’t reach Twitch.',svar:'Twitch didn’t answer the way it should.',mange:'Twitch asks MAYA to wait a little.',igjen:'Twitch has signed MAYA out. Connect again in Settings.',utlopt:'The code has run out. Get a new one.',mangler:'Connect Twitch first.'};
const stKode=e=>/TWITCH: (\w+)/.exec(e?.message||'')?.[1]||'svar',stS=()=>store.strom||{},stL=()=>stS().L||STFRA,stLes=p=>desk.fs.readFile(p,'utf8'),stPaa=()=>demo||!!stInfo?.paa,stFersk=(t,maks)=>alderNaa(t)<=maks,stNavn=l=>stFolk[l]?.n||stLive?.L.find(x=>x.l===l)?.n||stL().find(x=>x[0]===l)?.[1]||l;
function renskStrom(s){
  if(s.strom===undefined)return;const o=obj2(s.strom),sett=new Set,nå=Date.now(),L=Array.isArray(o.L)?o.L.filter(x=>Array.isArray(x)&&/^[a-z0-9_]{1,25}$/.test(x[0])&&!sett.has(x[0])&&sett.add(x[0])).slice(0,STMAKS).map(([l,n])=>[l,typeof n==='string'&&n?n.slice(0,40):l]):undefined;
  s.strom={...(L?{L}:{}),av:Object.fromEntries(Object.entries(obj2(o.av)).filter(([k,v])=>/^[a-z0-9_]{1,25}$/.test(k)&&v===true)),...(o.ov===false?{ov:false}:{}),m:Object.fromEntries(Object.entries(obj2(o.m)).filter(([k,v])=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&nå-v[1]<STDOGN&&v[1]-nå<6e4))};
}
const stSett=o=>{store.strom={...stS(),...o};if(loaded)save();draw()};
/* ---------- Eksempler, til siden vises uten appen ---------- */
const stProve=()=>{const n=Date.now(),t=(d,h,m=0)=>{const x=dayAt(d);return+new Date(x.getFullYear(),x.getMonth(),x.getDate(),h,m)},P=(h,l,hopp)=>Array.from({length:14},(_,i)=>i+1).filter(d=>!hopp(d)).map(d=>[t(d,h,d*17%50),(l+d%3)*3600]);
  return{live:{t:n,L:[{l:'xqc',n:'xQc',sp:'Just Chatting',T:'Sample title of the stream',s:41230,fra:n-134*6e4},{l:'caedrel',n:'Caedrel',sp:'League of Legends',T:'Another sample title',s:22840,fra:n-47*6e4}]},folk:{xqc:{n:'xQc',plan:[],ferie:0,for:P(1,8,d=>d%6===5)},caedrel:{n:'Caedrel',plan:[[t(-1,15),t(-1,21),'League of Legends']],ferie:0,for:P(15,6,d=>d%4===3)},thebausffs:{n:'Thebausffs',plan:[],ferie:0,for:P(13,7,d=>d%5===2)}}}};
const stNaa=()=>demo?stProve().live:stLive,stOm=l=>(demo?stProve().folk:stFolk)[l];
// Et svar som er eldre enn 20 minutter, sier ingenting om nå. Da står ingen som direkte.
const stSender=()=>{const x=stNaa();if(!x||!stPaa()||!demo&&!stFersk(x.t,12e5))return[];const o=stL().map(y=>y[0]);return x.L.filter(y=>o.includes(y.l)).sort((a,b)=>o.indexOf(a.l)-o.indexOf(b.l))};
/* ---------- Beskjeden ---------- */
// Hver sending meldes én gang. Faller den ut og kommer igjen innen en halv time, er det den samme. Første gang MAYA ser etter, sies det bare fra om det som nettopp har begynt.
// Spiller de noe du har skjult, nevnes bare at de er i gang.
const stTekst=L=>{const sp=s=>s.sp&&!nevnerSkjult(s.sp)?s.sp:'';return[`${ogListe(L.map(s=>s.n))} ${L.length>1?'are':'is'} live`,L.length>1?L.filter(sp).map(s=>`${s.n}: ${sp(s)}`).join(', '):sp(L[0])]};
function stSjekk(x,først){
  const F=obj2(stS().m),M={},nå=x.t,nye=[];for(const[k,v]of Object.entries(F))if(Math.abs(nå-v[1])<STDOGN)M[k]=v;
  for(const s of x.L){const f=F[s.l],samme=f&&(f[0]===s.fra||nå-f[1]<STPAUSE);if(!samme&&!stS().av?.[s.l]&&(!først||Math.abs(nå-s.fra)<12e5))nye.push(s);M[s.l]=[s.fra,nå]}
  const inne=new Set(x.L.map(s=>s.l));varselBorte(i=>i.startsWith('live-')&&!i.split('-')[1].split('+').some(l=>inne.has(l)));
  // Er én av flere ferdig, står bare de andre igjen.
  for(const v of store.varsler||[])if(/^live-[^-]*\+/.test(v.id)){const I=v.id.split('-')[1].split('+'),L=x.L.filter(s=>I.includes(s.l));if(L.length)itTekst(v.id,...stTekst(L))}
  if(JSON.stringify(M)!==JSON.stringify(F)){store.strom={...stS(),m:M};dirty=true}
  if(nye.length)varsle('live',{id:`live-${nye.map(s=>s.l).join('+')}-${nå}`,T:stTekst(nye)[0],s:stTekst(nye)[1],k:['Show','strom']});
}
// Det som er eldre enn et døgn, eller som er fra før klokka ble stilt tilbake, slettes, også når nettet er borte og ingenting nytt kommer. Uten innlogging skal ingenting være igjen.
function stGamle(){
  const gammel=t=>alderNaa(t)>=STDOGN,G=(store.varsler||[]).filter(v=>v.id.startsWith('live-')&&gammel(v.at)).map(v=>v.id);varselBorte(i=>G.includes(i)||i.startsWith('live-')&&gammel(+i.split('-').at(-1)));
  const m=Object.entries(obj2(stS().m)),B=m.filter(([,v])=>!gammel(v[1]));if(B.length<m.length){store.strom={...stS(),m:Object.fromEntries(B)};dirty=true}
  if(stLive&&gammel(stLive.t))stLive=null;for(const[n,b]of stBilde)if(n[0]==='r'&&b.u&&gammel(b.f))stBilde.delete(n);if(alderNaa(stRyddT)>=6e5)stRydd();
}
// Hva det er sagt fra om, trengs også etter en omstart, så ingen meldes to ganger. Det ligger kryptert i twitch.js, aldri i data.json, for den kopieres hver dag og kopiene står i månedsvis.
// Siden leser det før den spør hvem som sender, og skriver det når det er endret.
const stHusk=()=>JSON.stringify({m:obj2(stS().m),v:(store.varsler||[]).filter(v=>v.id.startsWith('live-'))});let stHusket='',stHuskFor=null;
// En ny runde med load() gir nye data uten dette. Da legges det samme inn igjen.
async function stHuskInn(){
  if(stHuskFor===store)return;const s=store;let o={};try{o=JSON.parse(stHusket||await stLes('twitchhusket:'))}catch{}if(store!==s)return;
  const har=new Set((s.varsler||[]).map(v=>v.id)),t={varsler:(Array.isArray(o.v)?o.v:[]).filter(v=>!har.has(v?.id))};renskVarsler(t);if(t.varsler.length){s.varsler=[...s.varsler||[],...t.varsler].sort((a,b)=>b.at-a.at);tegnVarsler()}
  const n={strom:{m:{...obj2(o.m),...obj2(stS().m)}}};renskStrom(n);s.strom={...stS(),m:n.strom.m};stHuskFor=s;stGamle();
}
function stHuskUt(){if(stHuskFor!==store||!stInfo?.paa)return;const t=stHusk();if(t===stHusket)return;stHusket=t;desk.fs.writeFile('twitchhusk:',t,'utf8').catch(()=>{if(stHusket===t)stHusket=''})}
// Navn, planer og profilbilder: programmet vet hvor gamle de er. Det som ikke er der lenger, skal ikke stå her heller.
let stRyddT=Date.now(),stFolkOk=0;
async function stRydd(){
  stRyddT=Date.now();const g=stRunde,H=[...stBilde].filter(([n,b])=>n[0]==='h'&&b.u&&!b.gaar).map(x=>x[0]),F=Object.keys(stFolk),N=[...new Set([...F,...H.map(n=>n.slice(5))])];if(!stInfo?.paa||!N.length)return;
  try{const x=JSON.parse(await stLes('twitchsist:'+N.join()));if(g!==stRunde)return;let n=0;for(const l of F)if(stFolk[l]?!x.folk[l]:alderNaa(stFolkOk)>=STDOGN){delete stFolk[l];n++}for(const h of H)if(!x.hoder[h.slice(5)]){stBilde.delete(h);n++}if(n)soft()}catch{}
}
/* ---------- Henting ---------- */
// Har PC-en sovet, er det som når MAYA starter: en sending som begynte for lenge siden, er ikke nytt. Etter et spill sies det fra.
let stSpilt=false,stFolkFeil=false;
// Hvert andre minutt når listen er åpen, ellers hvert femte. Aldri mens et spill er foran.
const stAapen=()=>!roBorte()&&page==='spill'&&!sideNavn&&spillFane()==='ko'&&koVis==='live';
async function stHent(){
  if(stHenter||!stInfo?.paa||!stL().length)return;stHenter=true;const g=stRunde,L=stL().map(x=>x[0]);
  try{await stHuskInn();const x=JSON.parse(await stLes('twitchnaa:'+L.join()));if(g!==stRunde)return;x.t=Math.min(x.t,Date.now());const først=!stLive||!stSpilt&&Math.abs(Date.now()-stSist)>12e5;stSpilt=false;stLive=x;stSist=Date.now();stFeil='';stTry=0;stNeste=0;stSjekk(x,først);stHuskUt();for(const s of stSender())if(!stBilde.has('rute:'+s.l))stBildet('rute',s.l)}
  catch(e){if(g!==stRunde)return;const k=stKode(e);if(k!=='spill'){stFeil=k;stTry++;stNeste=Date.now()+Math.min(k==='nett'?3e5:18e5,6e4*2**Math.min(stTry,9));if(k==='igjen'){stInfo={id:true,paa:false};stLive=null}else if(k==='mangler'){stFeil='';stInfo=stLive=null}}}
  finally{if(g===stRunde)stHenter=false}soft();
}
// Det som ble hentet sist, ligger på PC-en og vises med en gang. Det nye hentes bak.
async function stHentSist(){
  const g=stRunde;if(stL().length)try{const x=JSON.parse(await stLes('twitchsist:'+stL().map(x=>x[0]).join()));if(g!==stRunde)return;stFolk={...x.folk,...stFolk};for(const[l,u]of Object.entries(x.hoder))if(!stBilde.has('hode:'+l)&&stBILDE.test(u))stBilde.set('hode:'+l,{t:0,u});soft()}catch{}
}
// Navn, sendeplan og tidligere sendinger. Mangler noen i svaret, fikk vi ikke vite noe om dem nå. Da står det vi hadde, og det prøves igjen om fem minutter. Høyst hver tredje time, også når listen er lukket, så den er klar når du åpner den.
async function stHentFolk(){
  if(stHenterFolk||!stInfo?.paa||!stL().length||playing())return;stHenterFolk=true;const g=stRunde;stFolkT=Date.now();
  try{const N=stL().map(x=>x[0]),f=JSON.parse(await stLes('twitchfolk:'+N.join()));if(g===stRunde){stFolkOk=Date.now();stFolk={...stFolk,...f};stFolkFeil=N.some(l=>!(l in f));if(stFolkFeil)stFolkT=Date.now()-3*36e5+3e5;for(const l in f)if(f[l])stBildet('hode',l)}}catch(e){if(g===stRunde)stFolkFeil=true,stFolkT=Date.now()-3*36e5+3e5}finally{if(g===stRunde)stHenterFolk=false}if(g===stRunde)soft();
}
function stTikk(){
  if(demo||!own||!loaded)return;stGamle();if(!stInfo){stInfo={paa:false};stLes('twitchinfo:').then(t=>{stInfo=t?{id:true,...JSON.parse(t)}:{paa:false};/* Client ID-en er igjen, men ikke innloggingen: Twitch har logget deg ut, ikke du. */if(t&&!stInfo.paa)stFeil='igjen';if(stInfo.paa){stHent();stHentSist().then(stHentFolk)}soft()}).catch(()=>{});return}
  if(!stInfo.paa||!stL().length){if(Object.keys(obj2(stS().m)).length){store.strom={...stS(),m:{}};dirty=true}return varselBorte(i=>i.startsWith('live-'))}if(stHuskFor!==store)stHuskInn();else stHuskUt();if(playing()){stSpilt=true;return}const nå=Date.now(),alder=Math.abs(nå-stSist);if((nå>=stNeste||stNeste-nå>19e5)&&(!stLive||alder>=(stAapen()?12e4:3e5)))stHent();if(Math.abs(nå-stFolkT)>=3*36e5)stHentFolk();
}
setInterval(stTikk,1e4);roNaar(stTikk);
// Er nettet tilbake, spørres Twitch med en gang, om ikke et spill er foran.
addEventListener('online',()=>{if(stFolkFeil)stFolkT=0;if(stFeil==='nett')stNeste=0;if(stFolkFeil||stFeil==='nett')stTikk()});
// Første gang så snart dataene er lest, ikke ti sekunder etter.
const stFørst=setInterval(()=>{if(!own||demo||!loaded)return;clearInterval(stFørst);if(!stInfo)stTikk()},300);
// Nytt utvalg: det som er på vei, gjelder ikke lenger.
const stNytt=()=>{stRunde++;stHenter=stHenterFolk=false;stSist=stNeste=stFolkT=0;if(stInfo?.paa){stHent();stHentFolk()}};
/* ---------- Bildene ---------- */
// slag er «rute» (bildet av sendingen) eller «hode». Ruten hentes på nytt hvert femte minutt.
const stBILDE=/^data:image\/(png|jpeg);base64,[\w+/]+=*$/;
function stBildet(slag,l){
  if(demo||!stInfo?.paa)return'';const n=slag+':'+l,b=stBilde.get(n);
  if(!playing()&&(!b||!b.gaar&&Date.now()-b.t>(slag==='rute'?3e5:b.u?432e5:3e5))){stBilde.set(n,{...b,t:Date.now(),u:b?.u||'',gaar:true});stLes(`twitch${slag}:${l}`).then(u=>{const ok=stBILDE.test(u);stBilde.set(n,{t:Date.now(),u:ok?u:b?.u||'',f:ok?Date.now():b?.f});if(ok&&u!==b?.u)soft()}).catch(()=>stBilde.set(n,{...b,t:Date.now(),u:b?.u||'',gaar:false}))}
  return b?.u||'';
}
const stHode=l=>{const u=stOm(l)?stBildet('hode',l):'';return`<i class="sth">${u?`<img src="${u}" alt="">`:ic('radio')}</i>`};
/* ---------- Når de pleier å sende ---------- */
// Hvor mange av de siste 14 dagene de var direkte i hver time på døgnet, i din tid. Begynner med den neste hele timen for to uker siden, ellers telles timen som er nå, 15 ganger.
function stTimer(F,nå=Date.now()){
  const T=Array.from({length:24},()=>new Set),D=new Date(nå),fra=+new Date(D.getFullYear(),D.getMonth(),D.getDate()-14,D.getHours()+1);for(const[a,s]of F){const b=Math.min(nå,a+s*1e3);for(let t=Math.max(a,fra);t<b;){const d=new Date(t);T[d.getHours()].add(key(t));d.setMinutes(60,0,0);t=+d}}return T.map(x=>x.size);
}
// Det vanlige klokkeslettet, som et snitt rundt døgnet. Uten minst fire sendinger, eller når de sprer seg mer enn to timer, finnes det ikke noe vanlig.
function stVanlig(F){
  const S=F.filter(x=>Date.now()-x[0]<30*STDOGN&&x[1]>=1200);if(S.length<4)return'';const V=S.map(([t])=>{const d=new Date(t);return(d.getHours()*60+d.getMinutes())/1440*2*Math.PI}),x=add(V.map(Math.cos))/V.length,y=add(V.map(Math.sin))/V.length;
  if(Math.sqrt(Math.max(0,-2*Math.log(Math.hypot(x,y))))/2/Math.PI*24>2)return'No fixed time';const m=Math.round(((Math.atan2(y,x)/2/Math.PI*1440+1440)%1440)/30)*30%1440;return`Usually starts around ${p2(Math.floor(m/60))}:${p2(m%60)}`;
}
const stDag=t=>{const d=until(key(t));return d<0?lav(near(-d)):d===0?'today':d===1?'tomorrow':fmt(t,d<7?{weekday:'long'}:{weekday:'long',day:'numeric',month:'long'})};
function stLinje(l,s){
  if(s)return`Live for ${dur(Math.max(1,(Date.now()-s.fra)/6e4))}${s.sp?`, ${esc(s.sp)}`:''}`;const o=stOm(l);if(o===null)return'Not found on Twitch. Check the name';if(!o)return stPaa()&&(demo||stFersk(stLive?.t??-Infinity,12e5))?'Not live':'';
  const nå=Date.now(),p=o.plan.find(x=>x[0]>nå),v=stVanlig(o.for),sist=o.for[0];if(o.ferie===1||o.ferie>nå)return o.ferie>1?`On a break until ${fmt(o.ferie,SH)}`:'On a break';
  return[p?`Next: ${stDag(p[0])} at ${klok(p[0])}${p[2]?`, ${esc(p[2])}`:''}`:v,sist?`Last live ${stDag(sist[0]+sist[1]*1e3)}`:''].filter(Boolean).join('. ')||'No plan and no past streams on Twitch';
}
function stStripe(l){
  const F=stOm(l)?.for;if(!F?.length)return'<div class="stu"></div>';const T=stTimer(F),M=Math.max(...T);if(!M)return'<div class="stu"></div>';const h=new Date().getHours();
  return`<div class="stu" role="img" aria-label="${esc(stNavn(l))}, live most often around ${p2(T.indexOf(M))}:00 in the last 14 days">${T.map((n,i)=>`<i ${i===h?'class="stna"':''} style="--a:${n?Math.round(18+n/M*82):0}%" data-tip="${p2(i)}:00 to ${p2((i+1)%24)}:00${i===h?', now':''}\nLive\t${n} of 14 days"></i>`).join('')}</div>`;
}
/* ---------- Up next, Live ---------- */
const stSe=l=>launch({n:stNavn(l),u:'https://www.twitch.tv/'+l}),stSeKnapp=(l,c='')=>`<button class="bt ${c}" data-do="stse" data-id="${l}" aria-label="Watch ${esc(stNavn(l))} on Twitch">${ic('play')}Watch</button>`;
const stSeere=n=>n===1?'1 viewer':`${n>=1e4?nf(n/1e3,n<1e5?1:0)+'k':nf(n)} viewers`;
function stKort(s){const u=stBildet('rute',s.l);return`<article class="stk2"><button class="stb" data-do="stse" data-id="${s.l}" aria-label="Watch ${esc(s.n)} on Twitch">${u?`<img src="${u}" alt="">`:ic('radio')}<span class="stl">Live</span><span class="stv">${stSeere(s.s)}</span></button><div>${stHode(s.l)}<div><b class="el">${esc(s.n)}</b><span class="m">${s.sp?esc(s.sp)+', ':''}${dur(Math.max(1,(Date.now()-s.fra)/6e4)).replace(/ /g,'\u00a0')}</span></div>${stSeKnapp(s.l,'bk')}</div>${s.T?`<p class="m el" title="${esc(s.T)}">${esc(s.T)}</p>`:''}</article>`}
// Direkte først, så den som sender snart, så resten slik du la dem til. Rekkefølgen settes når du åpner siden, så ingenting flytter seg mens du ser på den.
let stRekke=null;
function stOrden(L){
  const vet=!!stNaa()+2*L.some(([l])=>stOm(l)),nå=Date.now();
  if(!stRekke||vet!==stRekke.vet||!document.querySelector('.stlst')){const S=new Set(stSender().map(s=>s.l)),n=l=>S.has(l)?0:stOm(l)?.plan.find(x=>x[0]>nå)?.[0]??Infinity,T=new Map(L.map(([l])=>[l,n(l)]));stRekke={vet,L:L.map(x=>x[0]).sort((a,b)=>T.get(a)===T.get(b)?0:T.get(a)-T.get(b))}}
  const i=x=>{const j=stRekke.L.indexOf(x[0]);return j<0?1e3:j};return[...L].sort((a,b)=>i(a)-i(b));
}
function stSide(){
  const L=stL(),S=stSender();if(!document.querySelector('.stlst'))stApnet=Date.now();stVist={L:L.map(x=>x[0]).join(),ser:stPaa()&&stFersk(stLive?.t??-Infinity,12e5)&&stSist>stApnet};
  const paa=stPaa(),V=vValg('live'),topp=hdr('Streamers',!paa?stFeil==='igjen'&&!demo?STFEIL.igjen:'Not connected to Twitch yet':stFeil&&!demo?STFEIL[stFeil]:!demo&&L.length&&!stFersk(stLive?.t??-Infinity,12e5)?playing()?'Waits until you close the game':'Asking Twitch…':S.length?`${S.length} of ${L.length} live now`:L.length?'Nobody is live right now':'',`<div class="ctl"><button class="bt" data-do="stny" ${L.length>=STMAKS?'disabled':''}>${ic('plus')}Add a streamer</button></div>`);
  const kobling=paa?'':`<div class="stko"><div><b>Connect Twitch to see who is live</b><span class="m">You do it once, in Settings</span></div><a class="bt bk" href="#innstillinger" data-del="Games">Open Settings</a></div>`;
  const rad=([l])=>{const s=S.find(x=>x.l===l),n=esc(stNavn(l)),av=!!stS().av?.[l];return`<div class="str ${s?'paa':''}">${stHode(l)}<div><b class="el">${n}${s?tag('Live','rd'):''}</b><span class="m">${stLinje(l,s)}</span></div>${stStripe(l)}<button class="bt liten ikon" data-do="stvarsel" data-id="${l}" aria-pressed="${!av}" aria-label="Tell me when ${n} goes live" title="${av?'You don’t get told':'You get told'} when ${n} goes live">${ic(av?'bell-off':'bell')}</button><button class="bt liten ikon" data-do="stse" data-id="${l}" aria-label="Open ${n} on Twitch" title="Open on Twitch">${ic('arrow-up-right')}</button><button class="bt liten ikon" data-do="stbort" data-id="${l}" aria-label="Remove ${n}" title="Remove">${ic('x')}</button></div>`};
  const harTid=L.some(([l])=>stOm(l)?.for?.length);
  if(!L.length)return`<section>${topp}${kobling}${tomSide('radio','No streamers yet','Add someone to see when they are live.')}</section>`;
  return`<section>${topp}${kobling}${S.length?`<div class="stgr">${S.map(stKort).join('')}</div>`:''}</section><section>${hdr('When they stream','',V.m||V.w?'':`<button class="bt" data-do="stbjelle">${ic('bell-off')}Notifications are off</button>`)}<div class="stlst">${harTid?`<div class="str stak" aria-hidden="true"><span></span><span></span><div>${[0,6,12,18].map(h=>`<span style="left:${h/24*100}%">${p2(h)}</span>`).join('')}</div></div>`:''}${stOrden(L).map(rad).join('')}</div></section>`;
}
/* Bevegelse, kalt fra bevegelse.js. Når noen går live eller slutter mens du ser på: kortene glir til side, det nye kommer fram på plassen sin, og merket Live dukker opp i listen under (Mathias valgte A 2.1.2027, an-live). */
// stVist er det som står på skjermen: hvem du følger, og om det er hentet etter at du åpnet siden eller vinduet kom fram igjen. Den første hentingen etter det sier hvem som alt var i gang, og flytter ingenting. Det gjør heller ikke et nytt utvalg, for stNytt setter stSist til 0.
let stApnet=0,stVist={};roNaar(()=>{stApnet=Date.now();stVist.ser=false});
// Kortene måles fra midten, så et kort som vokser fram, ikke ser ut til å ha flyttet seg.
const stMidt=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,syn:glSynlig(r)}},stMerker=()=>glAlle('#view .str.paa').map(e=>[e.querySelector('[data-do=stse]').dataset.id,e.querySelector('b>.st')]);
const stKortene=()=>glAlle('#view .stk2').map(e=>[e.querySelector('.stb').dataset.id,e]);
function stFor(){
  const l=document.querySelector('#view .stlst'),s=l?.closest('section');if(!l)return null;
  return{...stVist,l,K:new Map(stKortene().map(([k,e])=>[k,{...stMidt(e),G:glGaar(e)}])),M:new Map(stMerker().map(([k,e])=>[k,glGaar(e)])),y:s.getBoundingClientRect().top,G:glGaar(s)};
}
function stGli(F){
  const l=document.querySelector('#view .stlst'),s=l?.closest('section');if(!F||!l||F.l===l)return;
  const K=stKortene().map(([k,e])=>[e,F.K.get(k),stMidt(e)]),M=stMerker().map(([k,e])=>[e,F.M.get(k)]);
  // De samme kortene tegnet på nytt: det som er på vei, går videre der det var.
  if(K.length===F.K.size&&K.every(x=>x[1])){for(const[e,f]of K)glVidere(e,f.G);for(const[e,G]of M)glVidere(e,G||[]);return glVidere(s,F.G)}
  if(!F.ser||!stVist.ser||F.L!==stVist.L)return;
  const T={duration:420,easing:GLSTOR},d=F.y-s.getBoundingClientRect().top;
  for(const[e,f,m]of K){
    if(!f){if(m.syn)glSpill(e,[{opacity:0,transform:'scale(.92)'},{opacity:0,transform:'scale(.94)',offset:.5},{opacity:1,transform:'none'}],{...T,duration:480});continue}
    // Kom det fram nettopp, fortsetter det med det mens det glir videre.
    glVidere(e,f.G.filter(g=>'opacity'in g[0][0]));const x=f.x-m.x,y=f.y-m.y;if(Math.abs(x)+Math.abs(y)>1&&(f.syn||m.syn))glSpill(e,[{translate:`${x}px ${y}px`},{translate:'0 0'}],T);
  }
  if(Math.abs(d)>1)glSpill(s,[{translate:`0 ${d}px`},{translate:'0 0'}],T);
  for(const[e,G]of M)if(G)glVidere(e,G);else glSpill(e,[{opacity:0,transform:'scale(.6)'},{opacity:0,transform:'scale(.6)',offset:.3},{opacity:1,transform:'none'}],T);
}
/* ---------- Overview ---------- */
// Raden finnes bare når noen sender.
function stOver(){
  if(stS().ov===false)return'';const S=stSender();if(!S.length)return'';
  return`<section class="sto"><h2>${tag('Live now','rd')}</h2>${S.slice(0,3).map(s=>`<button data-do="stse" data-id="${s.l}" aria-label="Watch ${esc(s.n)} on Twitch" title="Watch on Twitch">${stHode(s.l)}<span><b class="el">${esc(s.n)}</b><span class="m el">${s.sp?esc(s.sp):`Live for ${dur(Math.max(1,(Date.now()-s.fra)/6e4))}`}</span></span></button>`).join('')}<button class="bt" data-do="stvis">${S.length>3?`${S.length-3} more`:'Show all'}</button></section>`;
}
/* ---------- Koble til ---------- */
function stSkjema(){
  if(demo||!own)return say('Available in the app on your PC.');stSkriver='';const kjent=!!stInfo?.id;
  $('dlg').innerHTML=`<form id="stf1" class="stf"><h2>Connect Twitch</h2><p class="m">MAYA only asks Twitch who is live. It gets no permissions, so it can’t see who you follow, your chat or your email, and it can’t do anything on your account.</p>${kjent?'<p class="m">The Client ID is saved from last time.</p>':`<ol><li><div><b>Register MAYA on Twitch</b><span class="m">Twitch needs two-factor sign-in first. Type http://localhost:3000 as the redirect URL and don’t press Add, because an empty line stops Create. Set Client Type to Public.</span></div><button type="button" class="bt" data-do="stkonsoll">Open Twitch</button></li><li><div><b>Paste the Client ID from Twitch</b><input class="in" id="stid" autocomplete="off" spellcheck="false" maxlength="60" aria-label="Client ID" required></div></li></ol>`}<p class="fm" id="ste" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="stg">Get a code</button></div></form>`;
  $('stf1').onsubmit=async e=>{e.preventDefault();const F=$('stf1'),g=$('stg'),id=$('stid')?.value.trim().toLowerCase()||'';$('ste').hidden=true;g.disabled=true;
    try{const r=JSON.parse(await stLes('twitchstart:'+id));if($('stf1')===F)stVent(r)}catch(x){if($('stf1')!==F)return;$('ste').hidden=false;$('ste').textContent=STFEIL[stKode(x)];g.disabled=false}};
  if(!$('dlg').open)$('dlg').showModal();
}
async function stVent(r){
  const denne=stSkriver=uid();$('dlg').innerHTML=`<div class="f stf"><h2>Approve MAYA on Twitch</h2><p class="m">Twitch opens in your browser. Check that it shows this code, and approve.</p><output class="stkode" aria-label="Code">${esc(r.kode)}</output><p class="fm" id="ste" role="alert" hidden></p><p class="m" id="stw" role="status">Waiting for Twitch…</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" id="sta">Open Twitch</button></div></div>`;
  $('sta').onclick=()=>launch({n:'Twitch',u:r.url});const her=()=>stSkriver===denne&&$('dlg').open&&!!$('stw');let nett=0;
  while(her()){await new Promise(f=>setTimeout(f,2e3));if(!her())return;let s;try{s=await stLes('twitchvent:')}catch(x){const k=stKode(x);if(k==='nett'&&++nett<30)continue;if(!her())return;$('stw').hidden=true;$('ste').hidden=false;$('ste').textContent=STFEIL[k];$('sta').textContent='Get a new code';$('sta').onclick=stSkjema;return}
    if(s!=='1')continue;stInfo={id:true,paa:true};stFeil='';stTry=0;stLive=null;stFolk={};stBilde=new Map;if(her())$('dlg').close();stNytt();draw();say('Twitch is connected.');return}
}
// Alt er borte herfra med en gang. Programmet venter på Twitch, som kan bruke tid på å svare.
async function stGlem(){stRunde++;stInfo={paa:false};stLive=null;stFolk={};stBilde=new Map;stFeil=stHusket='';stHenter=stHenterFolk=false;stSist=stNeste=stFolkT=0;if(store.strom)store.strom={...store.strom,m:{}};varselBorte(i=>i.startsWith('live-'));draw();try{await desk.fs.writeFile('twitchglem:','','utf8')}catch(e){stInfo=null;throw e}}
const stPersonvern=()=>box('How MAYA uses Twitch',`<div class="stpv">${[['What MAYA asks for','Who of the streamers you picked is live, their plan, their past streams and their pictures.'],['What it can’t see','Who you follow, your chat, your email and your password. The sign-in has no permissions.'],['What is stored','The sign-in, their plans, past streams and profile pictures, encrypted on this PC. Everything but the sign-in is deleted after a day. The rest is only in memory.'],['Who gets it','Nobody. MAYA talks straight to Twitch, and there is no server in between.'],['How to delete it','Disconnect in Settings. MAYA then signs out and deletes all of it. The names you picked stay until you remove them.']].map(([a,b])=>`<div><b>${a}</b><span class="m">${b}</span></div>`).join('')}</div>`);
/* ---------- Legge til ---------- */
// Navnet, @navnet eller hele adressen på Twitch.
const stFinnNavn=t=>{const l=t.trim().replace(/^(https?:\/\/)?((www|m)\.)?twitch\.tv\//i,'').replace(/^@/,'').replace(/[/?#].*$/,'').toLowerCase();return/^[a-z0-9_]{1,25}$/.test(l)?l:''};
function stNy(){
  $('dlg').innerHTML=`<form id="stnf"><h2>Add a streamer</h2><label>Name on Twitch<input class="in" id="stnn" maxlength="120" autocomplete="off" spellcheck="false" placeholder="Name or twitch.tv address" required autofocus></label><p class="fm" id="stne" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="stnk">Add</button></div></form>`;
  $('stnf').onsubmit=async e=>{e.preventDefault();const F=$('stnf'),t=$('stnn').value.trim(),l=stFinnNavn(t),si=x=>{$('stne').hidden=false;$('stne').textContent=x;$('stnk').disabled=false;$('stnn').focus()};if(!l)return si('Names on Twitch have only letters, numbers and _.');if(stL().some(x=>x[0]===l))return si(`${stNavn(l)} is already in your list.`);
    const her=()=>$('dlg').open&&$('stnf')===F;
    $('stnk').disabled=true;if(!demo&&stInfo?.paa)try{const f=JSON.parse(await stLes('twitchfolk:'+l))[l];if(!her())return;if(!f)return si(`There is nobody called ${l} on Twitch.`);stFolk={...stFolk,[l]:f}}catch{if(!her())return}
    if(venterPåFil()){$('stnk').disabled=false;return}$('dlg').close();const n=/^[\w@]+$/.test(t)?t.replace(/^@/,''):l;store.strom={...stS(),L:[...stL(),[l,n]]};if(loaded)save();stNytt();draw();say(`${stNavn(l)} is in your list.`)};
  if(!$('dlg').open)$('dlg').showModal();
}
const stVis=()=>{BDO.sfane('ko');koVis='live';if(page==='spill'&&!sideNavn)draw();else{location.hash='spill';addEventListener('hashchange',()=>{koVis='live';draw()},{once:true})}stTikk()};
VGJOR.strom=stVis;
const STDO={stse:stSe,stvis:stVis,stny:stNy,stkoble:stSkjema,stlesmer:stPersonvern,stkonsoll:()=>launch({n:'Twitch',u:'https://dev.twitch.tv/console/apps'}),stbjelle:()=>{vApen='v';tegnVarsler()},
  stvarsel:l=>{if(venterPåFil())return;const av={...stS().av};if(av[l])delete av[l];else av[l]=true;stSett({av});say(av[l]?`You won’t get told about ${stNavn(l)}.`:`You get told when ${stNavn(l)} goes live.`)},
  stbort:l=>{if(venterPåFil())return;const f=store.strom,n=stNavn(l);undone=tilFør({strom:f},stNytt);store.strom={...stS(),L:stL().filter(x=>x[0]!==l)};if(loaded)save();stNytt();draw();say(`${n} is out of your list.`,true)},
  stfra:async()=>{try{await stGlem();if(loaded)save();draw();say('Twitch is disconnected, and the sign-in is deleted.')}catch(e){say('Couldn’t disconnect: '+grunn(e))}}};
document.addEventListener('change',e=>{if(e.target.id!=='stov')return;if(venterPåFil())return draw();stSett({ov:e.target.checked?undefined:false})});
