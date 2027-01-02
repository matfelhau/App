/* Torn, nettspillet: hvor mye energy, nerve, happy og life du har, hvor du er, og beskjed når noe er klart. Settes inn foran start.js av build.py. */
// Alt kommer fra det offisielle API-et, aldri fra en side i nettleseren, og MAYA gjør ingenting i spillet. Lenker til Torn går bare til forsiden, og ingen bilder er fra Torn: det er reglene deres.
// store.torn={av: {e: true}, naar: {v: 2, e: 120}, m: det det alt er sagt fra om, sagt: at nøkkelen ikke virker, er sagt, pan: {ws: true}, timer: 24, dager: 90, lenker: [[navn, adresse]], sok: [sist søkte varer], status, orden}. Tallene fra sist ligger i sist.js, så siden ikke står tom ved start. tnGml sier at de er derfra: da kommer det ingen beskjeder før Torn har svart.
// naar er tallet i hver bar du vil ha beskjed ved, og uten tall gjelder full. Uten v er 25, 50 og 75 prosent fra en eldre utgave. De skrives '50%' til Torn har svart, for taket er ikke kjent før.
// Settes til false for å skjule alt av Torn. Da spørres heller ingenting.
const TNKLAR=true;let tnHar=null,tnInfo={},tnD=null,tnFeil='',tnHenter=false,tnLeser=false,tnNeste=0,tnTry=0,tnSist=0,tnGml=false;
// Fargene er bestemt av Mathias: energy grønn, nerve oransje, happy gul, life blå. Bruk klassene her overalt der tallene vises.
const TNBAR=[['e','Energy','zap','tfe'],['n','Nerve','flame','tfn'],['h','Happy','sun','tfh'],['l','Life','heart','tfl']],TNAV=new Set(['h','booster','medical']),TNSI=[['land','Landed','When you arrive, and what is full when you get home'],['oc','Organized crime','When your OC is ready'],['drug','Drug cooldown','When it is over'],['booster','Booster cooldown','When it is over'],['medical','Medical cooldown','When it is over']],TNCD=[['drug','d'],['booster','b'],['medical','m']];
const TNFEIL={form:'That doesn’t look like a Torn key. It is 16 letters and numbers.',kryptering:'This PC can’t store the key safely, so it wasn’t saved.',nokkel:'Torn doesn’t accept this key. Make a new one on Torn and connect again.',nivaa:'This key can’t see your bars. Make a Minimal key, or a custom key with the choices MAYA lists.',full:'This is a Full Access key, and MAYA shouldn’t have one. Make a Minimal key instead.',nett:'Couldn’t reach Torn.',svar:'Torn didn’t answer the way it should.',mange:'Your tools have asked Torn too often. MAYA waits a little.',stengt:'Torn’s API is closed right now.',fengsel:'The key doesn’t work while you are in federal jail.',borte:'Torn has turned the key off because you haven’t been online for a while. Sign in on Torn.',pause:'You have paused this key on Torn.',mangler:'Connect Torn first.',laast:'Windows couldn’t unlock your Torn key. MAYA tries again soon.'};
const tnKode=e=>/TORN: (\w+)/.exec(e?.message||'')?.[1]||'svar',tnVis=x=>x[0]!=='torn'||!!tnHar||tnVent(),tnNr=e=>/TORN: svar (\d+)/.exec(e?.message||'')?.[1]||'',
  // Før nøkkelen er lest, vet MAYA ikke om Torn er koblet til. Har Torn svart før (store.torn.m), regnes det som koblet til så lenge.
  tnVent=()=>tnHar===null&&own&&!demo&&!!store.torn?.m&&!store.torn.sagt,tnS=()=>store.torn||{},tnPaa=k=>{const a=tnS().av;return has(a||{},k)?!a[k]:!TNAV.has(k)};
const TNPST=[75,50,25],tnGrens=(k,m,N=tnS().naar)=>{const v=has(N||{},k)?N[k]:0;return typeof v==='string'?Math.ceil(m*parseInt(v)/100):v>0?Math.min(v,m):m};
function tnRenskNaar(v){const o=obj2(v),ny=o.v===2,R=Object.entries(o).filter(([k])=>TNBAR.some(x=>x[0]===k)).map(([k,x])=>[k,ny?x:TNPST.includes(x)?x+'%':0]).filter(([,x])=>Number.isInteger(x)&&x>0&&x<1e9||TNPST.some(p=>x===p+'%'));return R.length?{v:2,...Object.fromEntries(R)}:{}}
function renskTorn(s){
  if(s.torn===undefined)return;const o=obj2(s.torn),K=[...TNBAR,...TNSI].map(x=>x[0]),m=o.m&&typeof o.m==='object'&&!Array.isArray(o.m)?o.m:undefined;
  s.torn={av:Object.fromEntries(Object.entries(obj2(o.av)).filter(([k,v])=>K.includes(k)&&typeof v==='boolean')),naar:tnRenskNaar(o.naar),...(m?{m}:{}),...(o.sagt===true?{sagt:true}:{}),...(o.timer===24?{timer:24}:{}),...([90,365].includes(o.dager)?{dager:o.dager}:{}),pan:Object.fromEntries(Object.entries(obj2(o.pan)).filter(([k,v])=>TNPAN.some(x=>x[0]===k)&&typeof v==='boolean')),...(Array.isArray(o.lenker)?{lenker:o.lenker.filter(x=>Array.isArray(x)&&x.length===2&&x.every(t=>typeof t==='string')&&x[0]&&tnLov(x[1])).slice(0,12).map(([n,u])=>[n.slice(0,40),u])}:{}),...(Array.isArray(o.sok)?{sok:o.sok.filter(x=>typeof x==='string'&&x).slice(0,6).map(x=>x.slice(0,60))}:{}),...(TESTAT.some(x=>x[0]===o.status)?{status:o.status}:{}),...(TEORD.some(x=>x[0]===o.orden)?{orden:o.orden}:{}),...(tmrRensk(o.pris).length?{pris:tmrRensk(o.pris)}:{})};
}
/* ---------- Regning ---------- */
// Når en bar når x. Ingenting spørres for å vite det: Torn sier hvor mye som kommer, og hvor ofte.
function tnNaar(b,x,t){const[c,,inn,hver,tikk]=b;if(c>=x)return t;if(!(inn>0&&hver>0))return Infinity;return t+((tikk||hver)+(Math.ceil((x-c)/inn)-1)*hver)*1e3}
// En forbrytelse med ledige plasser kan ikke startes, selv om tiden Torn oppgir, er ute. Flere som blir med, flytter også tiden.
const TNOCF=['Successful','Failure','Expired'];
function tnEst(d,nå=Date.now()){
  const B={};for(const[k]of TNBAR){const b=d.b[k];if(!b){B[k]=null;continue}const[c,m,inn,hver,tikk]=b,g=(nå-d.t)/1e3-(tikk||hver),n=inn>0&&hver>0&&g>=0?1+Math.floor(g/hver):0;B[k]={c:c>=m?c:Math.min(m,c+n*inn),m,x:tnGrens(k,m),full:tnNaar(b,m,d.t)}}
  const r=d.r,an=r?r.igjen>0?d.t+r.igjen*1e3:0:0,flyr=an>nå,sted=!r||!r.til||r.til==='Torn'?'Torn':String(r.til).replace(/[<>&"]/g,''),C={};for(const k of['d','m','b'])C[k]=d.c?.[k]>0?Math.max(0,d.c[k]-Math.max(0,nå-d.t)/1e3):0;
  const o=d.o||null,ledig=!o||TNOCF.includes(o.s)?0:(o.p||[]).filter(p=>!p.n).length||(o.s==='Recruiting'?1:0);return{B,an,flyr,sted,hjemme:!flyr&&sted==='Torn',C,harC:!!d.c,harR:!!r,o,ledig,ocKlar:!!o&&!ledig&&o.klar>0&&o.klar*1e3<=nå&&!TNOCF.includes(o.s)};
}
/* ---------- Beskjedene ---------- */
// Er du borte, venter barene til du er hjemme, for der ute får du ikke brukt dem. Hvert varsel kommer én gang, og er klart igjen når tallet har vært under.
function tnSjekk(E,nå=Date.now(),prøv=false){
  const F=tnS().m,M=structuredClone(F||{}),S=[],full=[],si=(k,x)=>{if(tnPaa(k))S.push(x)};
  for(const[k,n]of TNBAR){const b=E.B[k];if(!b)continue;if(b.c<b.x)delete M[k];else if(!M[k]&&E.hjemme){M[k]=1;if(F&&tnPaa(k))full.push([k,n,b])}}
  const tekst=()=>{const L=full.map(([,n],i)=>i?n.toLowerCase():n),alle=full.every(([,,b])=>b.c>=b.m);return`${ogListe(L)} ${full.length>1?'are':'is'} ${alle?'full':full.length>1?'ready':`at ${nf(full[0][2].c)}`}`};
  let hjem=false;if(E.flyr)M.fly=[E.sted,Math.round(E.an/6e4)*6e4];else if(M.fly){const[til,an]=M.fly;delete M.fly;if(F&&E.harR&&nå-an<18e5&&til===E.sted){if(til==='Torn'){hjem=tnPaa('land');if(hjem)S.push({id:'land',T:'You are back in Torn',s:full.length?tekst():''})}else si('land',{id:'land',T:`You have landed in ${tnI(til)}`,s:''})}}
  if(full.length&&!hjem)S.push({id:'bar-'+full.map(x=>x[0]).join(''),T:tekst(),s:full.length===1&&full[0][2].c<full[0][2].m&&full[0][2].full-nå<864e5?`Full at ${klok(full[0][2].full)}`:full.map(([,n,b])=>`${n} ${nf(b.c)} of ${nf(b.m)}`).join(', ')});
  if(E.ocKlar){if(M.oc!==E.o.id){M.oc=E.o.id;if(F)si('oc',{id:'oc',T:'Your organized crime is ready',s:E.o.n+(E.hjemme?'':', and you are not in Torn')})}}else if(E.o?.id!==M.oc)delete M.oc;
  for(const[k,c]of TNCD)if(E.C[c]>0)M[k]=1;else if(M[k]){delete M[k];if(F&&E.harC)si(k,{id:k,T:`Your ${k} cooldown is over`,s:''})}
  if(prøv)return JSON.stringify(M)!==JSON.stringify(F||{});
  varselBorte(i=>{const m=/^torn-bar-([enhl]+)-/.exec(i);return m&&![...m[1]].some(k=>M[k])});
  // Forbrytelsen er gjort, medisinen er tatt på nytt, eller du er på vei videre: da gjelder ikke beskjeden lenger.
  varselBorte(i=>i.startsWith('torn-bank-')||i.startsWith('torn-oc-')&&!E.ocKlar||i.startsWith('torn-land-')&&E.flyr||TNCD.some(([k,c])=>i.startsWith(`torn-${k}-`)&&E.C[c]>0));
  if(!F||JSON.stringify(M)!==JSON.stringify(F)){store.torn={...tnS(),m:M};dirty=true}
  for(const x of S){varselBorte(i=>i.startsWith(`torn-${x.id.split('-')[0]}-`));varsle('torn',{id:`torn-${x.id}-${nå}`,T:x.T,s:x.s,k:['Show','#torn']})}
}
// Du velger et nytt tall, og slår på beskjeden. Er du over det alt, sies det først fra neste gang.
function tnVelgTall(k,v,paa){
  if(venterPåFil())return false;const T={...tnS()},m=tnD?.b[k]?.[1],N={...T.naar};if(typeof v==='number'&&m&&v>=m||!v)delete N[k];else N[k]=v;if(Object.keys(N).some(x=>x!=='v'))N.v=2;else delete N.v;T.naar=N;if(paa!==undefined)T.av={...T.av,[k]:!paa};store.torn=T;
  if(m&&T.m){const E=tnEst(tnD),b=E.B[k];T.m={...T.m};if(b.c>=b.x&&E.hjemme)T.m[k]=1;else delete T.m[k]}if(loaded)save();draw();return true;
}
// Prosentene fra en eldre utgave blir til tall når taket er kjent.
function tnTilTall(d){const N=tnS().naar||{};for(const[k]of TNBAR)if(typeof N[k]==='string'&&d.b?.[k]?.[1]>0){store.torn={...tnS(),naar:{...tnS().naar,[k]:tnGrens(k,d.b[k][1],N)}};dirty=true}}
const tnI=l=>/^(United Kingdom|UAE|Cayman Islands)$/.test(l)?'the '+l:l;
/* ---------- Henting ---------- */
// Slutter nøkkelen å virke, kommer det ingen flere beskjeder. Da sier MAYA fra om det, én gang.
const tnBort=()=>{tnD=null;tnGml=false;tmrNull();sistGlem('torn')};
function tnMistet(k){if(!tnS().sagt){store.torn={...tnS(),sagt:true};dirty=true;varsle('torn',{id:'torn-nokkel',T:'MAYA can’t read your numbers from Torn',s:k==='nivaa'?'The key can’t see your bars any more. Connect a new one.':'Torn doesn’t accept the key any more. Connect a new one.',k:['Show','#torn']})}if(k!=='nivaa'){tnHar=false;tnBort();tnFeil=k}}
const tnVirker=()=>{if(store.torn?.sagt){delete store.torn.sagt;dirty=true}varselBorte(i=>i==='torn-nokkel')};
// Uten nett spørres det oftere enn når Torn selv ber om ro. Kommer nettet tilbake, spørres det med en gang.
const tnPause=k=>['borte','pause','fengsel'].includes(k)?36e5:Math.min(k==='nett'?3e5:18e5,6e4*2**Math.min(tnTry,9));addEventListener('online',()=>{if(tnHar&&tnFeil==='nett'){tnNeste=0;tnTikk()}});
// Hvert minutt når siden er åpen, ellers hvert femte. Er noe på vei til å bli klart, spørres det én gang til først, så du ikke får beskjed om energy du nettopp brukte.
// Kommer du tilbake til MAYA etter å ha logget inn på Torn eller slått på nøkkelen igjen, spørres det med en gang, men høyst én gang i minuttet.
let tnSpurt=0;addEventListener('focus',()=>{if(tnHar&&['borte','pause'].includes(tnFeil)&&!playing()&&Math.abs(Date.now()-tnSpurt)>=6e4){tnNeste=0;tnTikk()}});
async function tnHent(){
  if(tnHenter||!tnHar)return;tnHenter=true;tnSpurt=Date.now();const info=tnInfo; // er nøkkelen byttet eller fjernet imens, gjelder ikke svaret
  try{const d=JSON.parse(await desk.fs.readFile('torn:','utf8'));if(!tnHar||info!==tnInfo)return;tnD=d;tnGml=false;sistGjem('torn',d);tnSist=Date.now();tnFeil='';tnTry=0;tnNeste=0;tnVirker();tnTilTall(d);tnSjekk(tnEst(d));
    if(Array.isArray(d.v)&&d.v.join()!==(tnInfo.v||[]).join()){const v=await desk.fs.readFile('torninfo:','utf8').catch(()=>'');if(v&&info===tnInfo)tnInfo=JSON.parse(v)}}
  catch(e){const k=tnKode(e);if(info!==tnInfo)return;if(k==='spill')tnNeste=Date.now()+3e4;else if(k!=='vent'){tnFeil=k;tnTry++;tnNeste=Date.now()+tnPause(k);if(k==='nokkel'||k==='nivaa')tnMistet(k);else if(k==='mangler'){tnHar=false;tnBort()}}}
  finally{tnHenter=false;tegnTopptall()}tnTegn();
}
function tnTikk(){
  if(!TNKLAR||demo||!own||!loaded)return;if(Math.abs(tnNeste-Date.now())>37e5)tnNeste=0;if(tnHar===null){if(tnLeser||Date.now()<tnNeste)return;tnLeser=true;desk.fs.readFile('torninfo:','utf8').then(v=>{if(tnHar!==null)return;const I=v?JSON.parse(v):{};tnHar=!!v;if(!v)tnBort();tnFeil='';tnTry=0;tnInfo=I;if(tnHar)tnHent()}).catch(e=>{if(tnHar!==null)return;tnFeil=tnKode(e);if(tnFeil==='laast'){tnTry++;tnNeste=Date.now()+tnPause('nett')}else tnHar=false}).finally(()=>{tnLeser=false;if(page==='torn'||page==='innstillinger'||tnHar)draw()});return}
  if(!tnHar)return;if(page==='torn'&&tnD)tnGraf();if(tnD)tmrTikk();const nå=Date.now(),alder=tnD&&!tnGml?Math.abs(nå-tnSist):Infinity;if(playing()){if(tnD&&!tnGml)tnSjekk(tnEst(tnD));return}
  if(nå>=tnNeste&&(alder>=(page==='torn'&&!roBorte()?6e4:3e5)||alder>=3e4&&tnSjekk(tnEst(tnD),nå,true)))tnHent();else tnTegn();
}
// Mens du skriver i søket, tegnes siden ikke på nytt, for da lukkes forslagene. Står markøren der mens du er i et annet vindu, som etter et søk med Enter, skal tallene likevel følge med.
const tnTegn=()=>{if(page!=='torn'||roBorte())return;if(document.activeElement?.id==='tnsok'&&!document.hasFocus())medBuf(()=>tegnAlt(true));else soft()};
setInterval(tnTikk,1e4);roNaar(tnTikk);
const tnGlem=async()=>{await desk.fs.writeFile('tornnokkel:','','utf8');tnHar=false;tnInfo={};tnBort();tnG={};tnVarer=null;tnFeil='';tnNeste=tnTry=0;if(store.torn)delete store.torn.m;tnVirker();varselBorte(i=>i.startsWith('torn-'))};
/* ---------- Koble til ---------- */
function tnSkjema(){
  if(demo||!own)return say('Available in the app on your PC.');
  $('dlg').innerHTML=`<form id="tnf" class="stf"><h2>Connect Torn</h2><p class="m">MAYA reads your numbers from Torn’s own API and tells you when something is ready. It never does anything in the game.</p><ol><li><div><b>Make a key</b><span class="m">On Torn, open Settings and then API Keys. A Minimal key gives everything but money, points and battle stats. For those too, make a custom key with these under User: bars, cooldowns, travel, organizedcrime, refills, basic, merits, workstats, personalstats, money, battlestats, stocks and medals. Under Torn, add items and stocks.</span></div><button type="button" class="bt" data-do="tnapne">Open Torn</button></li><li><div><b>Paste it here</b><input class="in" id="tnk" type="password" autocomplete="off" spellcheck="false" maxlength="40" aria-label="Torn key" required></div></li></ol><dl class="tnv">${[['Data storage','Only on this PC, until you remove the key'],['Data sharing','Nobody'],['Purpose','Your own status and notifications'],['Key storage','Encrypted on this PC, used only to ask Torn, not shared'],['Key access','Minimal, or custom with the choices above']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="fm" id="tne" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="tng">Connect</button></div></form>`;
  $('tnf').onsubmit=async e=>{e.preventDefault();const i=$('tnk'),k=i.value.trim(),g=$('tng');$('tne').hidden=true;g.disabled=true;g.textContent='Asking Torn…';
    try{await desk.fs.writeFile('tornnokkel:',k,'utf8');i.value='';tnInfo=JSON.parse(await desk.fs.readFile('torninfo:','utf8')||'{}');tnHar=true;tnFeil='';tnBort();tnG={};tnNeste=tnTry=0;if(store.torn)delete store.torn.m;tnVirker();if($('tnf'))$('dlg').close();draw();say('Torn is connected.');tnHent()}
    catch(x){if(!$('tne'))return;$('tne').hidden=false;$('tne').textContent=TNFEIL[tnKode(x)];g.disabled=false;g.textContent='Connect'}};
  if(!$('dlg').open)$('dlg').showModal();
}
// Har du dratt bjella til et annet tall enn de tre, står det for seg i listen.
function tnValg(k,n,m){
  const v=tnS().naar?.[k],T=TNPST.map(p=>[p+'%',m?`From ${nf(Math.ceil(m*p/100))}`:`From ${p}%`]),x=m?tnGrens(k,m):v,p=!v||x===m?'':TNPST.find(p=>v===p+'%'||m&&x===Math.ceil(m*p/100));
  return sel('tnm-'+k,p===''?'':p?p+'%':'eget',[['','When full'],...(p===undefined?[['eget',`From ${nf(x)}`]]:[]),...T],n+', tell me');
}
// Siden «Torn notifications» i Settings, under Notifications: hva du får beskjed om. Vises når Torn er koblet til. Uten tall fra Torn står grensene i prosent.
function tnRader(row,sw){
  if(!own||!TNKLAR||!tnHar)return'';const B=tnD?.b||{};
  return[...TNBAR.filter(([k])=>!tnD||B[k]).map(([k,n])=>row(n,'',tnValg(k,n,B[k]?.[1])+sw('tn-'+k,tnPaa(k)),'tn-'+k)),
    ...TNSI.filter(([k])=>!tnD||(k==='land'?tnD.r:k==='oc'?tnD.o!==null:tnD.c)).map(([k,n,s])=>row(n,s,sw('tn-'+k,tnPaa(k)),'tn-'+k))].join('');
}
/* ---------- Siden ---------- */
// Over et døgn fram sier klokkeslettet ingenting uten dagen, så da står bare hvor lenge det er til.
const tnOm=(t,nå=Date.now())=>`${t-nå<864e5?klok(t)+', ':''}in ${dur(Math.max(1,(t-nå)/6e4))}`,tnFull=(t,nå)=>`Full ${t-nå<864e5?'at ':''}${tnOm(t,nå)}`;
const tnK=n=>{const a=Math.abs(n);return a>=1e9?nf(n/1e9,2)+'b':a>=1e6?nf(n/1e6,2)+'m':a>=1e4?nf(n/1e3,1)+'k':nf(n)},TNPLY='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>';
// Panelene under tallene. Det nøkkelen ikke gir, mangler av seg selv. De tre siste er av til du slår dem på.
const TNPAN=[['nw','Networth','Over time'],['bs','Battle stats','Over time'],['oc','Organized crime','The one you have joined'],['ws','Work stats','Over time'],['reise','Flight','How far you have come, while you travel'],['tid','What is ready','A timeline for the next hours'],['pr','Prices you follow','The market value, day by day'],['ak','Stocks','What they are worth, and the next payout'],['me','Medals','The four you are closest to']],TNFRA=['nw','bs','oc','pr','ak','me'];
const tnGir=k=>['pr','ak','me'].includes(k)?tmrGir(k):k==='nw'?!!tnInfo.h:k==='reise'?!!tnD?.r:k==='oc'?!!tnD&&tnD.o!==null:k==='tid'||!!tnD?.[k],tnPan=k=>tnGir(k)&&(has(tnS().pan||{},k)?tnS().pan[k]:TNFRA.includes(k));
function tnPaneler(){box('Panels on this page',`<div class="tnpv">${TNPAN.map(([k,n,s])=>`<div class="row"><div><label for="tnp-${k}">${n}</label><p class="m">${tnGir(k)?s:'Your key doesn’t give this'}</p></div><div class="ctl"><input type="checkbox" class="sw" role="switch" id="tnp-${k}" ${tnPan(k)?'checked':''} ${tnGir(k)?'':'disabled'}></div></div>`).join('')}</div>`)}
// Hjemme tidligst: snur du med en gang, tar turen tilbake like lang tid.
const tnHjem=E=>!E.flyr?0:E.sted==='Torn'?E.an:tnD.r.an>tnD.r.fra?E.an+(tnD.r.an-tnD.r.fra)*1e3:0;
function tnReise(E,nå){
  const r=tnD.r;
  if(!E.flyr)return`<section class="tnf"><div><h2>In ${tnI(E.sted)}</h2><p class="m">Energy, nerve, happy and life wait until you are home</p></div></section>`;
  const hjemover=E.sted==='Torn',p=r.an>r.fra?Math.max(0,Math.min(100,(nå-r.fra*1e3)/((r.an-r.fra)*10))):0,H=tnHjem(E);
  return`<section class="tnf"><div><h2>${hjemover?'On your way home':esc(E.sted)}</h2><p class="m">Lands at ${klok(E.an)}${!hjemover&&H?`. Home at ${klok(H)} at the earliest`:''}</p></div><div class="tnfl" role="img" aria-label="${dur(Math.max(1,(E.an-nå)/6e4))} left"><u><i style="width:${p}%"></i></u><span style="left:${p}%"><b>${dur(Math.max(1,(E.an-nå)/6e4))}</b><i${hjemover?' class="hjem"':''}>${TNPLY}</i></span></div></section>`;
}
function tnTid(E,nå){
  const T=tnS().timer===24?24:12,slutt=nå+T*36e5,H=tnHjem(E),R=[],uten=[],inn=(n,i,h,t,s)=>{if(t>nå&&t<=slutt)R.push([n,i,h,t,s]);else if(t>slutt&&t<Infinity)uten.push(`${n} in ${dur((t-nå)/6e4)}`)};
  if(E.flyr)inn('Flight','map-pin','bl',E.an,E.sted==='Torn'?'Home':`Lands in ${tnI(E.sted)}`);
  for(const[k,n,i,h]of TNBAR){const b=E.B[k];if(b&&b.c<b.m)inn(n,i,h,b.full,H&&b.full<H?`Full, ${dur(Math.max(1,(H-b.full)/6e4))} before you can be home`:'Full')}
  for(const[k,n]of[['d','Drug cooldown'],['b','Booster cooldown'],['m','Medical cooldown']])if(E.C[k]>0)inn(n,'timer','tu',nå+E.C[k]*1e3,'Over');
  const o=E.o;if(o&&o.klar&&!E.ocKlar&&!E.ledig)inn('Organized crime','swords','li',o.klar*1e3,H&&o.klar*1e3<H?'Ready before you can be home':'Ready');
  const f=tnD.f,brukt=f?[f.e?'energy':'',f.n?'nerve':''].filter(Boolean):[],igjen=f?[f.e?'':'energy',f.n?'':'nerve'].filter(Boolean):[];if(brukt.length)inn('Refills','undo-2','ga',(Math.floor(nå/864e5)+1)*864e5,`New ${brukt.join(' and ')} refill`);
  R.sort((a,b)=>a[3]-b[3]);const x=t=>(t-nå)/(T*36e3),steg=T/6,A=[],d=new Date(nå);d.setMinutes(0,0,0);for(let t=+d+36e5;t<slutt;t+=36e5)if(new Date(t).getHours()%steg===0&&x(t)>5&&x(t)<98)A.push(t);
  const linjer=A.map(t=>`<i style="left:${x(t)}%"></i>`).join(''),under=[E.ocKlar?'Your organized crime is ready now':'',igjen.length?`You still have today’s ${igjen.join(' and ')} refill`:'',uten.length?`Later: ${uten.join(', ')}`:''].filter(Boolean);
  return`<section>${hdr(`The next ${T} hours`,R.length?`First: ${R[0][0]}, in ${dur(Math.max(1,(R[0][3]-nå)/6e4))}`:'Nothing is on its way',`<div class="ss" role="group" aria-label="How far ahead">${[12,24].map(h=>`<button data-do="tntimer" data-id="${h}" aria-pressed="${h===T}">${h} h</button>`).join('')}</div>`)}${R.length?`<div class="tnt"><div class="tnta"><span style="left:0">Now</span>${A.map((t,i)=>`<span ${i%2?'class="odde"':''} style="left:${x(t)}%">${klok(t)}</span>`).join('')}</div><div class="tntg">${linjer}</div>${R.map(([n,i,h,t,s])=>`<div class="tntr ${h}"><b>${ic(i)}<span>${n}</span></b><div><u style="width:${x(t)}%"></u><span ${x(t)>55?`class="inni" style="right:${100-x(t)}%"`:`style="left:${x(t)}%"`}><b>${klok(t)}</b> ${s}</span></div></div>`).join('')}</div>`:''}${under.length?`<p class="m tnn">${under.join('. ')}.</p>`:''}</section>`;
}
/* ---------- Grafene ---------- */
// tnG[dager]={t, d: [[dagen, {networth, strength …}]], feil}. Hentes bare når siden er åpen, og ligger i minnet. Programmet husker punktene i sin egen fil, så hvert punkt hentes én gang.
// tnGP er periodene der vi har sett etter punktene fra sist. Til det er gjort, står plassen til grafen tom i stedet for at det blinker «Getting …».
// tnGV er perioden som ble tegnet sist. Den blir stående til den nye er hentet, så siden ikke blir kortere og knappene ikke flytter seg under musa.
let tnG={},tnGH=false,tnGV=0;const tnGP=new Set, tnDager=()=>[90,365].includes(tnS().dager)?tnS().dager:30,tnVilGraf=()=>['nw','bs','ws'].some(tnPan);
async function tnGraf(){
  const k=tnDager(),gang=tnInfo;if(!tnHar||!tnInfo.h||!tnVilGraf()||playing())return;
  // Punktene fra sist vises med en gang, også uten nett og mens en annen periode hentes.
  if(!tnG[k]&&!tnGP.has(k)){try{const d=JSON.parse(await desk.fs.readFile(`torngraf:${k}|lager`,'utf8'));if(gang===tnInfo&&!tnG[k]&&Array.isArray(d)&&d.length>1)tnG[k]={t:0,d}}catch{}tnGP.add(k);if(page==='torn')soft();if(gang!==tnInfo||!tnHar||k!==tnDager()||playing())return}
  const g=tnG[k];if(tnGH||tnFeil||g&&Math.abs(Date.now()-g.t)<(g.feil?6e5:216e5))return;tnGH=true;
  try{const d=JSON.parse(await desk.fs.readFile('torngraf:'+k,'utf8'));if(gang===tnInfo)tnG[k]={t:Date.now(),d:Array.isArray(d)?d:[]}}catch(e){if(gang===tnInfo){const f=tnKode(e);tnG[k]={t:Date.now(),d:tnG[k]?.d||[],feil:f,nr:tnNr(e)};if(f==='nokkel')tnMistet(f)}}finally{tnGH=false}if(page==='torn')soft();
}
function tnGrafPanel(tittel,S,naa,penger){
  const k=tnDager(),G=tnG[k]||!tnFeil&&tnG[tnGV]||undefined,venter=!G&&!tnFeil&&!playing(),P=(G?.d||[]).filter(([,v])=>S.every(s=>Number.isFinite(v[s[0]]))),pre=penger?'$':'',sum=v=>add(S.map(s=>v[s[0]])),n=naa??(P.length?sum(P.at(-1)[1]):null),f=P.length>1?(naa??sum(P.at(-1)[1]))-sum(P[0][1]):0;
  let g=`<p class="m tnn">${G?.feil?(TNFEIL[G.feil]||TNFEIL.svar)+(G.nr?` Error ${G.nr}.`:''):!G&&tnFeil?TNFEIL[tnFeil]||TNFEIL.svar:G?'Torn has no history for this yet.':'Getting the graph from Torn…'}</p>`;
  // Mens den første grafen hentes, holdes plassen dens av, også for tallet over.
  if(venter||!G&&!tnGP.has(k)&&!playing())g=`<div class="tng m tnn">${tnGP.has(k)?'Getting the graph from Torn…':''}</div><div class="tngx m"><span>&nbsp;</span></div>`;
  if(P.length>1){if(tnG[k])tnGV=k;const V=P.flatMap(([,v])=>S.map(s=>v[s[0]])),a=Math.min(...V),b=Math.max(...V),m=(b-a||Math.abs(b)||1)*.12,x=t=>(t-P[0][0])/(P.at(-1)[0]-P[0][0])*400,y=v=>120-(v-a+m)/(b-a+2*m)*120,nå=Date.now()-P.at(-1)[0]<1296e5?'Today':fmt(P.at(-1)[0],SH);
    g=`<svg class="tng" viewBox="0 0 400 120" preserveAspectRatio="none" role="img" aria-label="${tittel} from ${fmt(P[0][0],SH)} to ${nå==='Today'?'today':nå}">${S.map(([k,,h],i)=>{const d=P.map(([t,v])=>`${x(t).toFixed(1)},${y(v[k]).toFixed(1)}`).join(' L');return`${S.length===1?`<path class="flate" d="M${d} L400,120 L0,120Z"/>`:''}<path class="${h}" d="M${d}"/>`}).join('')}</svg><div class="tngx m"><span>${fmt(P[0][0],SH)}</span><span>${fmt((P[0][0]+P.at(-1)[0])/2,SH)}</span><span>${nå}</span></div>`}
  return`<div>${hdr(tittel,'')}<div class="tngt"><strong>${n===null?venter?'&nbsp;':'':pre+tnK(n)}</strong>${P.length>1?`<span class="${f>=0?'opp':'ned'}">${f>=0?'+':'−'}${pre}${tnK(Math.abs(f))}</span>`:''}</div>${g}${S.length>1?`<div class="tngl">${S.map(([,n,h,v])=>`<div class="${h}"><span><i></i>${n}</span><b>${tnK(v)}</b></div>`).join('')}</div>`:''}${S[0][0]==='networth'?tmrFormue(P,venter||!G&&!tnGP.has(k)&&!playing()):''}</div>`;
}
// Battle stats som søyler: hvor mye hver stat har økt fra et punkt til det neste. Torn gir elleve punkter i perioden og ett for i dag. Mangler Torn et punkt, er søylene på begge sider av det tomme.
function tnStatPanel(tittel,S){
  const k=tnDager(),vis=tnG[k]?k:tnGV,G=tnG[vis],P=(G?.d||[]).filter(([,v])=>S.every(s=>Number.isFinite(v[s[0]]))).map(([t,v])=>[t,S.map(s=>v[s[0]])]);const rad=(s,i,B,f)=>`<div class="${s[2]}"><span>${s[1]}<small>${tnK(s[3])}</small></span>${B}${f}</div>`,topp=f=>`${hdr(tittel,'')}<div class="tngt"><strong>${tnK(add(S.map(s=>s[3])))}</strong>${f}</div>`;
  // Mens den første hentes, står radene der med tomme søyler, så ingenting flytter seg når tallene kommer.
  if(P.length<2)return!G&&!tnFeil&&!playing()?`<div>${topp(tnGP.has(k)?'<span class="m">Getting the graph from Torn…</span>':'')}<div class="tnsl">${S.map((s,i)=>rad(s,i,`<div class="tnsb">${'<i class="tom"></i>'.repeat(11)}</div>`,'<b></b>')).join('')}</div></div>`:tnGrafPanel(tittel,S,add(S.map(s=>s[3])));
  if(tnG[k])tnGV=k;const idag=Date.now()-P.at(-1)[0]<864e5;if(idag)P[P.length-1]=[P.at(-1)[0],S.map(s=>s[3])];const steg=Math.floor(vis/10)*864e5,B=[];
  P.slice(1).forEach(([t,v],i)=>{const n=Math.max(1,Math.round((t-P[i][0])/steg));for(let j=0;j<n;j++)B.push(n>1?null:[P[i][0],t,v.map((x,a)=>x-P[i][1][a])])});
  const opp=S.map((s,i)=>P.at(-1)[1][i]-P[0][1][i]),f=add(opp),maks=Math.max(1,...B.flatMap(b=>b?b[2]:[0])),T=v=>`${v>=0?'+':'−'}${tnK(Math.abs(v))}`,naar=t=>Date.now()-t<864e5?'today':fmt(t,SH);
  return`<div>${topp(`<span class="${f>=0?'opp':'ned'}">${T(f)}</span>`)}<div class="tnsl">${S.map((s,i)=>rad(s,i,`<div class="tnsb" role="img" aria-label="${s[1]}: ${T(opp[i])} since ${fmt(P[0][0],SH)}">${B.map(b=>b&&b[2][i]>0?`<i style="height:${Math.max(8,b[2][i]/maks*100).toFixed(1)}%" title="${fmt(b[0],SH)} to ${naar(b[1])}: ${T(b[2][i])}"></i>`:'<i class="tom"></i>').join('')}</div>`,`<b class="${opp[i]>0?'opp':opp[i]<0?'ned':'m'}">${T(opp[i])}</b>`)).join('')}</div></div>`;
}
const tnGrafer=()=>{const D=tnD,s=(L,V)=>L.map((x,i)=>[...x,V[i]]),ut=[];
  if(tnPan('nw'))ut.push(tnGrafPanel('Networth',[['networth','Networth','bl']],null,true));
  if(tnPan('bs'))ut.push(tnStatPanel('Battle stats',s([['strength','Strength','or'],['defense','Defense','bl'],['speed','Speed','gr'],['dexterity','Dexterity','li']],D.bs)));
  if(tnPan('ws'))ut.push(tnGrafPanel('Work stats',s([['manuallabor','Manual labor','or'],['intelligence','Intelligence','bl'],['endurance','Endurance','gr']],D.ws),add(D.ws)));return ut};
let tnAlle=false;
// Bare den du er med i nå. De andre som er med, ligger bak en knapp.
function tnOC(E,nå){
  const o=E.o;if(!o)return`<div>${hdr('Organized crime','')}<p class="m tnn">You haven’t joined one.</p></div>`;const du=(o.p||[]).find(p=>p.du),R=[['Your role',du?esc(du.r):''],['Your chance',du?du.k+'%':''],['Item',o.mangler?'<span class="tno">You are missing it</span>':du?.ting?'You have it':'']].filter(r=>r[1]);
  return`<div>${hdr('Organized crime','')}<div class="tngt"><strong>${esc(o.n)}</strong></div><p class="m">${E.ocKlar?'Ready now':E.ledig?`Waiting for ${E.ledig} more ${E.ledig>1?'people':'person'}`:o.klar*1e3>nå?`Ready ${o.klar*1e3-nå<864e5?'at ':''}${tnOm(o.klar*1e3,nå)}`:esc(o.s)}</p><div class="tnoc">${R.map(([a,v])=>`<div><span class="m">${a}</span><b>${v}</b></div>`).join('')}${tnAlle?o.p.filter(p=>!p.du).map(p=>`<div><span class="m el">${esc(p.r)}</span><span class="el">${p.n?`${esc(p.n)}, ${p.k}%`:'Open'}</span></div>`).join(''):''}</div>${(o.p||[]).length>1?`<button class="bt" data-do="tnalle" aria-expanded="${tnAlle}">${tnAlle?'Hide the others':'Who else is in it'}</button>`:''}</div>`;
}
/* ---------- Knappene og søket ---------- */
// Adressene åpnes i nettleseren. MAYA henter ingenting fra noen av dem. Torn selv tillater bare lenker til forsiden.
const TNLENKER=[['Torn Intel','https://torn-intel.com/'],['Baldr’s Targets','https://oran.pw/baldrstargets/'],['Torn Exchange','https://tornexchange.com/']];
const tnLenker=()=>tnS().lenker||TNLENKER,tnTorn=u=>{try{return/(^|\.)torn\.com$/.test(new URL(u).hostname)}catch{return false}},tnLov=u=>/^https?:/i.test(u)&&okUrl(u)&&(!tnTorn(u)||/^https:\/\/www\.torn\.com\/?$/.test(u));
const tnKnapper=()=>`<nav class="tnkn" aria-label="Torn links">${tnLenker().map(([n],i)=>`<button class="bt" data-do="tnlenke" data-id="${i}">${ic('arrow-up-right')}<span class="el">${esc(n)}</span></button>`).join('')}<button class="bt" data-do="tnendre">${ic('pencil')}Edit buttons</button></nav>`;
function tnEndre(){
  const rad=([n,u]=['',''])=>`<div class="tner"><input class="in" aria-label="Name" placeholder="Name" maxlength="40" value="${esc(n)}"><input class="in" aria-label="Web address" placeholder="https://" maxlength="1000" value="${esc(u)}"><button type="button" class="bt" data-bort aria-label="Remove">${ic('trash-2')}</button></div>`;
  $('dlg').innerHTML=`<form id="tnlf" class="stf"><h2>Buttons on the Torn page</h2><p class="m">They open in your browser.</p><div id="tnlr">${tnLenker().map(rad).join('')}</div><button type="button" class="bt" id="tnlny">${ic('plus')}Add a button</button><p class="fm" id="tnle" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const R=$('tnlr');R.onclick=e=>{const k=e.target.closest('[data-bort]');if(k){k.parentNode.remove();$('tnlny').hidden=false}};$('tnlny').hidden=R.children.length>11;$('tnlny').onclick=()=>{R.insertAdjacentHTML('beforeend',rad());R.lastElementChild.firstElementChild.focus();$('tnlny').hidden=R.children.length>11};
  $('tnlf').onsubmit=e=>{e.preventDefault();const L=[],si=(t,i)=>{$('tnle').hidden=false;$('tnle').textContent=t;i.focus()};
    for(const r of R.children){const[n,u]=r.querySelectorAll('input'),t=u.value.trim();if(!t&&!n.value.trim())continue;const a=adresse(t,true);if(!a||!/^http/i.test(a.u))return si('That isn’t a web address. It starts with https://',u);if(!tnLov(a.u))return si('Torn only lets apps link to its front page, https://www.torn.com/',u);L.push([n.value.trim()||a.n,a.u])}
    if(venterPåFil())return;$('dlg').close();tnSett('lenker',L)};
  if(!$('dlg').open)$('dlg').showModal();
}
// Søket i Torn Exchange er bare en ferdig adresse. Valgene og verdiene er de i skjemaet deres: model_name_contains, order_by og status. Handlerne der kjøper, så høyest pris først er best når du selger.
const TESTAT=[['Online','Online now'],['Idle','Idle'],['Offline','Offline'],['','Any status']],TEORD=[['-effective_price','Highest price first'],['effective_price','Lowest price first'],['-owner__vote_score','Best rating first'],['owner__vote_score','Lowest rating first']];
let tnSok='',tnVarer=null;const tnStat=()=>tnS().status??'Online',tnOrd=()=>tnS().orden||TEORD[0][0],tnAdr=v=>'https://tornexchange.com/listings?'+new URLSearchParams({model_name_contains:v,order_by:tnOrd(),status:tnStat()});
// «Stingray plushies» finnes ikke hos dem, men «Stingray Plushie» gjør det. Med varelisten rettes navnet, uten den bare flertallet av plushie og flower.
function tnVare(t){t=t.trim().replace(/\s+/g,' ').slice(0,60);const L=tnVarer||[],finn=x=>L.find(n=>n.toLowerCase()===x.toLowerCase())||(L.some(n=>n.toLowerCase().includes(x.toLowerCase()))?x:'');const v=finn(t)||finn(t.replace(/s$/i,''));if(v)return v;
  // En skrivefeil: er én vare nærmere enn alle andre, er det den. Er flere like nær, må du velge selv.
  const g=x=>{const q=x.toLowerCase(),f=q.length<5?0:q.length<8?1:2;let b=f+1,N=[];if(f)for(const n of L){const d=Math.max(skrivefeil(q,n.toLowerCase()),Math.abs(n.length-q.length)>f?99:0);if(d<b){b=d;N=[n]}else if(d===b&&d<=f)N.push(n)}return N},N=g(t),M=N.length?N:g(t.replace(/s$/i,''));
  return M.length>1?M:M[0]||t.replace(/\b(plushie|flower)s$/i,'$1')}
const tnSelg=()=>`<section class="tnse"><div class="tnsh"><h2 id="tnsh">Sell an item</h2>${tnPan('pr')?tmrTom():''}</div><form id="tnsf" role="search" aria-labelledby="tnsh"><input class="in" id="tnsok" list="tnvl" autocomplete="off" maxlength="60" required placeholder="Item, for example Stingray Plushie" aria-label="Item" value="${esc(tnSok)}"><datalist id="tnvl">${(tnVarer||[]).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>${sel('tnstat',tnStat(),TESTAT,'Buyers who are')}${sel('tnord',tnOrd(),TEORD,'Sort by')}<button class="bt bk" title="Opens Torn Exchange in your browser">${ic('arrow-up-right')}Find buyers</button></form>${tnS().sok?.length?`<div class="tnsi"><span class="m">Recent</span>${tnS().sok.map((v,i)=>`<button class="bt" data-do="tnigjensok" data-id="${i}"><span class="el">${esc(v)}</span></button>`).join('')}</div>`:''}</section>`;
const tnFinn=t=>{const v=tnVare(t);if(!v)return;if(Array.isArray(v)){say(`Did you mean ${v.slice(0,3).join(' or ')}?`);return}launch({n:'Torn Exchange',u:tnAdr(v)});tnSok='';tnSett('sok',[v,...(tnS().sok||[]).filter(x=>x.toLowerCase()!==v.toLowerCase())].slice(0,6))};
// Navnene på varene kommer fra Torns eget API, når nøkkelen gir dem. De hentes først når du går inn i feltet.
const tnHentVarer=async()=>{if(tnVarer||!tnInfo.i||playing())return;tnVarer=[];try{const L=JSON.parse(await desk.fs.readFile('tornvarer:','utf8'));tnVarer=L.filter(x=>typeof x==='string');const d=$('tnvl');if(d)d.innerHTML=tnVarer.map(n=>`<option value="${esc(n)}">`).join('')}catch{tnVarer=null}};
document.addEventListener('focusin',e=>{if(e.target.id==='tnsok')tnHentVarer()});document.addEventListener('input',e=>{if(e.target.id==='tnsok')tnSok=e.target.value});document.addEventListener('submit',e=>{if(e.target.id==='tnsf'){e.preventDefault();tnFinn($('tnsok').value)}});
function tnSide(){
  const inn=`<a class="bt" href="#innstillinger" data-del="Torn notifications">${ic('settings')}Settings</a><button class="bt" data-do="tnapne">${ic('arrow-up-right')}Open Torn</button>`;
  if(tnHar===null&&!tnD&&!demo&&(own||!loaded)&&tnFeil!=='laast')return['Torn','',inn,`<section>${empty('Waiting for the first numbers.')}</section>`];
  if(!tnHar&&!(tnHar===null&&tnD))return['Torn','','',`<section>${tomSide('swords',tnFeil==='laast'?'MAYA can’t read your Torn key yet':'Connect Torn',tnFeil==='nokkel'||tnFeil==='laast'?TNFEIL[tnFeil]:'See your energy, nerve and travel here, and get told when something is ready. You connect in Settings.','<a class="bt bk" href="#innstillinger" data-del="Games">Open Settings</a>')}</section>`];
  if(!tnD)return['Torn','',inn+(tnFeil?'<button class="bt bk" data-do="tnigjen">Try again</button>':''),`<section>${tnFeil?tomSide('swords','No numbers from Torn',TNFEIL[tnFeil]):empty('Waiting for the first numbers.')}</section>`];
  const nå=Date.now(),D=tnD,E=tnEst(D,nå),H=E.flyr?E.sted==='Torn'?'On your way home':`Flying to ${tnI(E.sted)}`:E.hjemme?'In Torn':`In ${tnI(E.sted)}`,fraT=nå-D.t<432e5?klok(D.t):`${lav(nearT(D.t))} at ${klok(D.t)}`,gammel=tnFeil?`${TNFEIL[tnFeil]} These numbers are from ${fraT}.`:playing()?`Waiting while you play. Counted on from ${fraT}.`:'';
  const barer=TNBAR.filter(([k])=>E.B[k]).map(([k,n,i,h])=>{const b=E.B[k];return`<div class="${h}"><b class="tnh"><i>${ic(i)}</i>${n}</b><em>${nf(b.c)}<small> / ${nf(b.m)}</small></em><u><i style="width:${Math.min(100,b.c/b.m*100)}%"></i></u><span class="m">${b.c>=b.m?b.c>b.m?'Above full':'Full':b.full<Infinity?tnFull(b.full,nå):''}</span></div>`}).join('');
  const S=[...(D.p?[['Money on you','$'+nf(D.p.w)],['Points',nf(D.p.p)]]:[]),...(D.lv?[['Level',nf(D.lv)]]:[]),...(typeof D.me==='number'?[['Merits',`${nf(D.me)} to use`]]:[]),...(D.r?[[E.flyr?`Travel, lands at ${klok(E.an)}`:'Travel',E.flyr?`${E.sted==='Torn'?'Home':`To ${tnI(E.sted)}`}, ${dur(Math.max(1,(E.an-nå)/6e4))}`:H,!E.hjemme]]:[])];
  if(!tnG[tnDager()])queueMicrotask(tnGraf);if(!tmrLest)queueMicrotask(tmrTikk);
  const G=tnGrafer(),nederst=[...G,...(tnPan('oc')?[tnOC(E,nå)]:[])],valg=G.length?`<section class="tngv">${hdr('Over time','',`<div class="ss" role="group" aria-label="How far back">${[[30,'30 days'],[90,'90 days'],[365,'1 year']].map(([d,n])=>`<button data-do="tndager" data-id="${d}" aria-pressed="${d===tnDager()}">${n}</button>`).join('')}</div>`)}</section>`:'';
  return['Torn','',`<button class="bt" data-do="tnpaneler">${ic('layout-grid')}Panels</button>`+inn,`${gammel?`<p class="tngml" role="status">${ic(tnFeil?'triangle-alert':'clock')}<span>${gammel}</span>${tnFeil&&!playing()?'<button class="bt" data-do="tnigjen">Try again</button>':''}</p>`:''}<div class="tnbr">${barer}</div>${S.length?`<div class="tnst">${S.map(([a,b,x])=>`<div${x?' class="paa"':''}><span class="m">${a}</span><b>${b}</b></div>`).join('')}</div>`:''}${tnKnapper()}${tnSelg()}${tnPan('pr')?tmrPriser():''}${!E.hjemme&&tnPan('reise')?tnReise(E,nå):''}${tnPan('tid')?tnTid(E,nå):''}${valg}${nederst.length?`<div class="tnpg">${nederst.join('')}</div>`:''}${tnPan('ak')?tmrAksjer():''}${tnPan('me')?tmrMedaljer():''}`];
}
const tnSett=(k,v)=>{if(venterPåFil())return;store.torn={...tnS(),[k]:v};if(loaded)save();draw()};
const TNDO={tnvelg:()=>{vLukk();velgDel(tnHar?'Torn notifications':'Games');if(page==='innstillinger')draw();else location.hash='innstillinger'},tnkoble:tnSkjema,tnapne:()=>launch({n:'Torn',u:'https://www.torn.com/'}),tnlenke:i=>{const l=tnLenker()[i];if(l)launch({n:l[0],u:l[1]})},tnendre:tnEndre,tnigjensok:i=>{const v=tnS().sok?.[i];if(v)tnFinn(v)},tnigjen:()=>{if(Math.abs(Date.now()-tnSpurt)<6e4)return say('MAYA just asked Torn. Try again in a minute.');tnNeste=0;tnFeil='';draw();tnHent()},tnpaneler:tnPaneler,tnalle:()=>{tnAlle=!tnAlle;draw()},tntimer:h=>tnSett('timer',+h),tndager:d=>{tnSett('dager',+d);tnGraf()},
  tnglem:async()=>{try{await tnGlem();save();draw();say('The key is removed from this PC. Delete it on Torn too if you don’t need it.')}catch(e){say('Couldn’t remove the key: '+grunn(e))}}};
document.addEventListener('change',e=>{
  const i=e.target.id||'',q=/^tnp-(\w+)$/.exec(i);if(q)return tnSett('pan',{...tnS().pan,[q[1]]:e.target.checked});
  const m=/^tn(m)?-(\w+)$/.exec(i);if(i==='tnstat'||i==='tnord')return tnSett(i==='tnstat'?'status':'orden',e.target.value);if(!m)return;if(venterPåFil())return draw();const T={...tnS()};
  if(m[1]){const k=m[2],v=e.target.value,M=tnD?.b[k]?.[1];if(v!=='eget')tnVelgTall(k,!v?0:M?Math.ceil(M*parseInt(v)/100):v);return}T.av={...T.av,[m[2]]:!e.target.checked};
  store.torn=T;if(loaded)save();draw();
});
