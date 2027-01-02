/* Varslene: bjella øverst, listen, og hva du vil få beskjed om. Settes inn foran start.js av build.py. */
// store.varsler=[{id, t: typen, T: tittel, s: tekst, n: spill, k: [knappen, det den gjør], at, l: lest, a: antall}], nyeste først.
// store.varsel={typen: {m: i MAYA, w: i Windows}}. store.varselMinne er det det alt er sagt fra om.
const VTYPER=[['feil','triangle-alert','ro','Something went wrong','Tracking and saving',true,true],['utgave','download','bl','New version','When it is ready to use',true,false],['kort','layers','li','Cards and records','New frame, longest session',true,false],['utfordring','trophy','gr','Arcade','League is decided, or a game is sold',true,false],['slipp','calendar-days','bl','Games you follow','A release date is moved',true,false],['onske','heart','rd','Wishlist','Under the price you chose, or a game is out',true,false],['event','calendar-days','bl','Banners and events','The day before a banner ends, and the ones you pick',true,false],['energi','star','or','Energy in gacha games','When it is about 90%',true,true],['daglig','check','bl','Dailies','When some are left before the reset',true,false],['oppd','download','bl','Updates to your games','Games you played this month',true,false],['disk','hard-drive','or','Disk almost full','Less than 20 GB left',true,false],['gratis','gift','gr','New free games','On Epic and Steam, yours to keep',true,false],['aispor','hand','or','When an AI chat needs you','It asks you something, or wants your OK',true,true],['aisjef','circle-check','gr','When your AI boss is done with a task','Off until you turn it on',false,false],['sjefstopp','pause','or','When your AI boss has used its part','It stops at the line you set',true,true],['ai','sparkles','or','AI chats that stopped','Only a row here',true,false],['aigrense','timer','or','Little left of your AI limit','When 20% of the week is left for Claude or Codex',true,false],['torn','swords','bl','Torn','Energy, nerve, landing and more',true,true],['live','radio','rd','Streamers','When someone you picked goes live',true,true],['okt','gamepad-2','gr','After a game','How long you played, with a tag to choose',false,true],['lukk','x','or','When you are done playing','Asks if the programs you opened should close',false,true]];
const KUNWIN=new Set(['okt','lukk']),KUNMAYA=new Set(['ai']); // de første finnes bare som varsler fra Windows, den siste bare som en rad som alt er lest (ønsket av Mathias 1.1.2027: si bare fra når det er noe å svare på)
const VMAKS=60,DISKGB=20,VGJOR={sjefvis:()=>LT.vis(),skypr:id=>sxcPrVis(id),aisporvis:id=>aspAapne(id.slice(6)),itspill:id=>itAapne(id),evlvis:id=>evlVis(id),utbvis:()=>UTBDO.utbvis(),fivis:()=>fiVis(),aivis:()=>aiVis(),aifort:()=>aiFort(),update:()=>own?.apply(),maal:()=>run(),lagre:()=>save().then(ok=>{if(ok){say('Your numbers are saved.');draw()}}),spillene:()=>{BDO.sfane('bib');if(page!=='spill'||sideNavn)location.hash='spill'},kopi:()=>{velgDel('Data');if(page==='innstillinger')draw();else location.hash='innstillinger'},rekord:id=>{const x=store.sess.find(x=>'rekord'+x.s===id);if(x)eoGaa(x);else location.hash='okter'},liga:()=>{fane='league';if(page==='challenges')draw();else location.hash='challenges'},aaret:()=>aarApne(),upnext:()=>{sfane='ko';if(page==='spill'&&!sideNavn)draw();else location.hash='spill'},marked:()=>{fane='market';mvis='t';if(page==='challenges')draw();else location.hash='challenges'},ldrvis:()=>ldrVis(),cnmaya:()=>cnAapne('a'),cnniva:()=>cnAapne('l'),knvis:id=>knVis(id),gratis:()=>{BDO.sfane('ko');koVis='liste';if(page==='spill'&&!sideNavn)draw();else location.hash='spill'}};
const obj2=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};let vApen='',vHtml='',vSjekket=0;
const vValg=t=>{const d=VTYPER.find(x=>x[0]===t),v=store.varsel?.[t];return{m:v?.m??!!d?.[5],w:!KUNMAYA.has(t)&&(v?.w??!!d?.[6])}};
// Et spill du har skjult, nevnes ikke her heller. Vises det igjen, er varslene tilbake.
// Det samme gjelder League og Game Market når de er skjult.
const vSkjult=(t,g)=>t==='utfordring'&&utfSkjult(g==='liga'?'league':'market'),vNevnes=v=>(!v.n||catOf(v.n)!==HIDE&&!skjultSpill(v.n))&&!nevnerSkjult(v.T)&&!nevnerSkjult(v.s),vSynlig=v=>!v.til&&vNevnes(v)&&!vSkjult(v.t,v.k?.[1]),synVarsler=()=>(store.varsler||[]).filter(vSynlig),ulesteVarsler=()=>synVarsler().filter(v=>!v.l).length;
// Det som venter på deg, står øverst, og bare det er med i tallet på bjella (he-viktigst A, Mathias 2.1.2027). Resten er greit å vite.
const VMAA=new Set(['feil','disk','aispor','sjefstopp']),vMaa=v=>VMAA.has(v.t),vTall=()=>synVarsler().filter(v=>!v.l&&vMaa(v)).length;
function renskVarsler(s){
  if(s.aigrense!==undefined)s.aigrense=agRen(s.aigrense);
  if(s.varsler!==undefined)s.varsler=(Array.isArray(s.varsler)?s.varsler:[]).filter(v=>v&&typeof v.id==='string'&&typeof v.T==='string'&&VTYPER.some(t=>t[0]===v.t)&&Number.isFinite(v.at)).map(v=>({id:v.id,t:v.t,T:v.T,s:typeof v.s==='string'?v.s:'',at:v.at,l:!!v.l,a:v.a>1?Math.floor(v.a):1,...(typeof v.n==='string'?{n:v.n}:{}),...(Array.isArray(v.k)&&typeof v.k[0]==='string'&&(has(VGJOR,v.k[1])||/^#[a-z-]+$/.test(v.k[1]))?{k:[v.k[0],v.k[1]]}:{}),...vseRens(v)})).slice(0,VMAKS);
  vsRensk(s);
  for(const k of['varsel','varselMinne'])if(s[k]!==undefined&&(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k])))delete s[k];
}
// Det som ligger i Windows nå: id → hva et trykk åpner. Det sies bare én gang der til saken er løst.
const vUte=new Map,vVent=new Map; // vVent er det som bare skal til Windows, og som kom mens et spill var i gang. Det vises når spillet er lukket.
function vTilWindows(t,{id,T,s='',k}){
  if(vUte.has(id))return;vUte.set(id,k?.[1]||'');if(vUte.size>50)vUte.delete(vUte.keys().next().value);
  if(id==='maaling')return winVarsel({id,T,s,v:[],k:k?[k[0]]:[],p:'',b:''},a=>{if(a)desk.window.show();else run()});
  // Kan ikke programmet dette ennå, kommer det vanlige varselet.
  desk.fs.writeFile('tornvarsel:',JSON.stringify(t==='torn'?{id,T,s}:{id,T:'MAYA',s:s?`${T}. ${s}`:T}),'utf8').catch(()=>desk.notification?.show?.({title:'MAYA',body:s?`${T}. ${s}`:T}));
}
// Ett om gangen, så det aldri står to varsler samtidig.
let vRekke=false;
function vEtterSpill(){if(vRekke||!vVent.size||playing()||etter&&!etter.lukket)return;const[id,o]=vVent.entries().next().value;vVent.delete(id);const vis=vValg(o.t).w&&!vsAv(o.n)&&vNevnes(o);if(vis)vTilWindows(o.t,o);if(vVent.size){vRekke=true;setTimeout(()=>{vRekke=false;vEtterSpill()},vis?8e3:0)}}
// Sier fra om noe. Den samme id-en er den samme raden, også når det skjer mange ganger. Ingenting vises i Windows mens et spill er foran.
// kort: vis den også på kortet nede til høyre (itide.js). Ser du på MAYA da, trengs ikke Windows i tillegg.
function varsle(t,{id,T,s='',n,k,stille,kort,lest}){
  if(demo||!loaded||vSkjult(t,k?.[1])||t!=='feil'&&vsAv(n))return;const v=vValg(t),L=store.varsler||[],g=L.find(x=>x.id===id),nå=Date.now();if(!v.m&&!v.w)return;
  // Kort og rekorder står i varselet om økten, så Windows aldri viser to på rad.
  const iOkt=t==='kort'&&vValg('okt').w&&(n?etter?.n===n&&!etter.sagt:etter);if(iOkt&&v.w&&!g&&n)oktNytt.set(n,{T,at:nå});
  if(v.w&&!stille&&!g&&!iOkt&&vNevnes({n,T,s})&&!(kort&&v.m&&(itSpilte||document.hasFocus()&&!document.hidden))){if(!playing())vTilWindows(t,{id,T,s,k});else if(!v.m)vVent.set(id,{t,id,T,s,k,n})}
  if(!v.m)return;
  if(g){if(!lest&&g.l&&nå-g.at>864e5)g.l=false;Object.assign(g,{T,s,at:nå,a:(g.a||1)+1});if(k)g.k=k;store.varsler=[g,...L.filter(x=>x!==g)]}
  else{const N=[{id,t,T,s,at:nå,l:!!lest,a:1,...(n?{n}:{}),...(k?{k}:{})},...L];while(N.length>VMAKS){const i=N.findLastIndex(x=>!x.til&&(x.l||!vSynlig(x)));N.splice(i<0?Math.max(1,N.findLastIndex(x=>!x.til)):i,1)}store.varsler=N;if(!lest)itNy(id,!!kort)}
  dirty=true;tegnVarsler();
}
// Når tiden til et spill slettes, går også varslene som nevner det i teksten.
const vaSlett=(s,N)=>{if(!Array.isArray(s.varsler))return;const V=new Set(N.flatMap(n=>[n,navnEkte(n)])),ord=/[\p{L}\p{N}]/u,nevner=t=>typeof t==='string'&&[...V].some(n=>{for(let i=t.indexOf(n);n&&i>=0;i=t.indexOf(n,i+1))if(!ord.test(t[i-1]||'')&&!ord.test(t[i+n.length]||''))return true;return false});s.varsler=s.varsler.filter(v=>!['kort','okt','utfordring'].includes(v?.t)||!nevner(v.T)&&!nevner(v.s))};
// Det som er i orden igjen, forsvinner.
function varselBorte(f){
  for(const id of vVent.keys())if(f(id))vVent.delete(id);for(const id of vUte.keys())if(f(id)){vUte.delete(id);if(id==='maaling')winBort(id);else skall('varselbort','m|'+id)}
  const L=store.varsler;if(!L?.length)return;const N=L.filter(v=>!f(v.id));if(N.length===L.length)return;store.varsler=N;dirty=true;tegnVarsler()}
// Teksten i en rad som alt står der. Den blir ikke ulest av det, og flytter seg ikke.
function varselTekst(id,s){const v=store.varsler?.find(v=>v.id===id);if(v&&v.s!==s){v.s=s;dirty=true}}
// Rader som ikke stemmer lenger: «tomorrow» dagen etter, noe som er over, og noe som er gjort eller borte. Et spill som skjules, tas også bort fra Windows.
function vRydd(nå=Date.now()){
  const har=f=>(store.varsler||[]).filter(v=>v.id.startsWith(f)),bort=new Set,E=har('event');
  if(E.length){const A=new Map(evlAlle().map(x=>[x.i,x]));for(const v of E){
    const m=/^(.* (starts?|ends?)) (?:today|tomorrow)$/.exec(v.T),x=A.get(v.id.slice(5)),t=m&&x&&x[m[2].startsWith('s')?'a':'b'];
    // Beskjeden kommer høyst et døgn før. Er hendelsen ute av listen, er den over når det døgnet er gått.
    if(!t?nå-v.at>864e5:m[2].startsWith('s')?key(t)<key(nå):t<=nå)bort.add(v.id);else if(t&&key(t)>=key(nå)&&until(key(t))<2)itTekst(v.id,`${m[1]} ${key(t)===key(nå)?'today':'tomorrow'}`,v.s)}}
  const F=har('fare');if(F.length){const K=kurser();for(const v of F){const f=v.n&&K.has(v.n)&&eier(v.n)>0&&knFare(K,v.n);if(!f||!/^fare[\d-]{10}u/.test(v.id)&&F.some(x=>x.n===v.n&&/^fare[\d-]{10}u/.test(x.id)))bort.add(v.id)}}
  for(const v of har('frist')){const l=bnkNaa();if(!l||'frist'+l.t!==v.id)bort.add(v.id)}
  for(const v of har('slipp'))if(!(store.slipp||[]).some(x=>v.id.startsWith('slipp'+x.id)))bort.add(v.id);
  if(bort.size)varselBorte(id=>bort.has(id));
  for(const v of store.varsler||[])if(vUte.has(v.id)&&v.id!=='maaling'&&!vNevnes(v)){vUte.delete(v.id);skall('varselbort','m|'+v.id)}
}
/* ---------- Det MAYA sier fra om ---------- */
function varselSjekk(){
  if(demo||!own||!loaded||Math.abs(Date.now()-vSjekket)<3e4)return;vSjekket=Date.now();vEtterSpill();for(const k in AGN){const v=agUke(k);if(v)itTekst('aigrense'+k,...agTekst(k,v));else varselBorte(id=>id.startsWith('aigrense'+k))}vRydd();const M={...store.varselMinne},først=!store.varselMinne?.t;
  if(newV&&M.v!==newV){M.v=newV;varsle('utgave',{id:'utgave'+newV,T:'An update is ready',s:'',k:['Update','update']})}
  // Rett etter en omstart vet vi ikke ennå om den ligger klar. Da står raden til vi vet det, eller til utgaven er i bruk.
  varselBorte(id=>id.startsWith('utgave')&&(newV?id!=='utgave'+newV:!nyereUtg(id.slice(6))));
  // Kortene som har fått ny ramme. Kommer mange på én gang, som når timene hentes fra Steam, blir det én rad.
  // Bare timer som er spilt siden sist, gir et varsel. Et spill som vises igjen, slås sammen eller får timer fra Steam, har ikke nådd noe nå.
  const nå=Date.now(),gått=M.t?Math.max(0,(nå-M.t)/6e4)+5:0,ÅR=iAar(),F=M.y===ÅR?obj2(M.r):{},R={...F},N=[];
  // Har kortet mistet en ramme, står den høyeste i år som tredje tall. Mister kortet den fordi tid slettes, og får den igjen, er det sagt fra om alt.
  for(const x of aarets()){const r=rang(x.m),navn=r===TOM?'':r[0],f=F[x.n],h=Array.isArray(f)?Math.max(+f[2]||0,rang(f[1])[1]):0;R[x.n]=[navn,Math.round(x.m),...h>r[1]?[h]:[]];if(!først&&navn&&Array.isArray(f)&&f[0]!==navn&&r[1]>h&&x.m>f[1]&&x.m-f[1]<=gått&&!vsAv(x.n))N.push([x.n,navn])}
  M.r=R;M.t=nå;M.y=ÅR;if(N.length>2)varsle('kort',{id:'ramme'+Date.now(),T:`${N.length} cards have a new frame`,s:'',k:['Show','#samlekort']});
  else for(const[n,r]of N){const j=jFolger(n);varsle('kort',{id:'ramme'+n+r+ÅR,n,T:`${vis(n)} reached ${r.toLowerCase()} in ${ÅR}`,s:j&&j.r===r?'You made it':'',k:['Show','#samlekort']})}
  aarVarsel(M);
  const S=gameSess(),o=S.at(-1);// En liten pause før økten er den lengste, avgjør ingenting.
  if(o&&!playing()&&M.o!==osmSiste(o)){const før=S.slice(0,-1);const ny=!først&&før.length>=5&&o.m>Math.max(...før.map(x=>x.m));const id='rekord'+o.s;if(ny&&store.varsler?.some(v=>v.id===id))varselTekst(id,`${dur(o.m)} of ${vis(o.n)}`);else if(ny)varsle('kort',{id,n:o.n,T:'Your longest session ever',s:`${dur(o.m)} of ${vis(o.n)}`,k:['Show','rekord']});if(ny||først||nå-o.e>GAP)M.o=osmSiste(o)}
  // Økten kan fortsette etter en liten pause. Da følger tiden med i raden.
  else if(o)varselTekst('rekord'+o.s,`${dur(o.m)} of ${vis(o.n)}`);
  cup();const h=liga()?.hist?.at(-1);if(h&&M.l!==h.u){if(!først&&h.m)varsle('utfordring',{id:'liga'+h.u,n:h.m,T:`${vis(h.m)} won the league`,s:`Week ${week(from(h.u))}`,k:['Show','liga']});M.l=h.u}
  // Små disker, som minnepinner, er ikke med.
  for(const[n,fri,alt]of info?.disks||[]){const id='disk'+n;if(alt>=100&&fri<DISKGB){if(!(store.varsler||[]).some(v=>v.id===id)&&M[id]!==key(Date.now())){M[id]=key(Date.now());varsle('disk',{id,T:`Disk ${n} is almost full`,s:`${nf(fri)} GB left`,k:['See your games','spillene']})}else varselTekst(id,`${nf(fri)} GB left`)}else if(fri>=DISKGB+2){varselBorte(x=>x===id);delete M[id]}}
  // En disk som er tatt ut, er ikke lenger noe å gjøre noe med.
  if(info?.disks?.length)varselBorte(x=>x.startsWith('disk')&&!info.disks.some(d=>'disk'+d[0]===x));
  const likt2=JSON.stringify({...M,t:0})===JSON.stringify({...store.varselMinne,t:0});store.varselMinne=M;if(!likt2)dirty=true
}
/* ---------- Bjella og listen ---------- */
const vIkon=v=>{const t=VTYPER.find(x=>x[0]===v.t);return v.n&&v.t!=='slipp'?ico(v.n):`<i class="vik ${t[2]}">${ic(t[1])}</i>`};
const vKl=v=>{const d=new Date(v.at);return`<span class="vkl">${p2(d.getHours())}:${p2(d.getMinutes())}</span>`},vPrikk=l=>`<u>${l?'':'<span class="vis0">Not read</span>'}</u>`;
// En rad som bare åpner noe, er selv knappen. Det som gjør noe, som å oppdatere, har en egen knapp.
function vRad(v){
  const tekst=[v.s,v.a>1&&v.t==='feil'?`${nf(v.a)} times`:''].filter(Boolean).join(', '),apner=v.k?.[0]==='Show',fort=v.k?.[1]==='aifort';
  const pris=vbPris(v),inn=`${vbBilde(v)}<span class="vtx"><b>${esc(pris?.T||v.T)}</b>${tekst?`<span class="m">${esc(tekst)}</span>`:''}${fort?`<span class="vkn"><button class="bt liten bk" data-do="vgjor" data-id="ai">${ic('terminal')}Continue</button><button class="bt liten" data-do="aimappe">Open folder</button></span>`:''}</span>${pris?.h||''}${v.k&&!apner&&!fort?`<button class="bt liten" data-do="vgjor" data-id="${esc(v.id)}">${esc(v.k[0])}</button>`:vKl(v)}${vPrikk(v.l)}`;
  return vsMed(v,apner?`<button class="var vkrad ${v.l?'':'ulest'}" data-do="vgjor" data-id="${esc(v.id)}">${inn}</button>`:`<div class="var ${v.l?'':'ulest'}">${inn}</div>`);
}
// Alt fra Torn samme dag står i én boks: barene som tall, og resten som linjer under. Tallene leses ut av teksten i varselet, så eldre varsler ser like ut.
const VTORN={land:['plane','bl'],oc:['users','li'],drug:['pill','tu'],booster:['rocket','tu'],medical:['syringe','tu'],nokkel:['triangle-alert','ro']};
function vTorn(V){
  const bar=v=>v.id.startsWith('torn-bar-')?v.s.split(', ').map(t=>{const m=/^(\w+) ([\d.,\s]+) of ([\d.,\s]+)$/.exec(t),b=m&&TNBAR.find(b=>b[1]===m[1]);return b&&[b,m[2],m[3]]}):[],B=V.find(v=>{const L=bar(v);return L.length&&L.every(Boolean)}),L=V.filter(v=>v!==B);
  return`<button class="vtb" data-do="vgjor" data-id="${esc(V[0].id)}"><span class="vth">${ic('swords')}Torn${B?vKl(B):''}${vPrikk(V.every(v=>v.l))}</span>${B?`<span class="vtt">${bar(B).map(([[,n,i,f],c,m])=>`<span><b>${c}</b><span class="${f}">${ic(i)}${c===m?n+' full':`of ${m} ${n.toLowerCase()}`}</span></span>`).join('')}</span>`:''}${L.map(v=>{const[i,f]=VTORN[v.id.split('-')[1]]||['swords','bl'];return`<span class="vtj ${v.l?'':'ulest'} ${f}">${ic(i)}<span class="vtx"><b>${esc(v.T)}</b>${v.s?`<span class="m">${esc(v.s)}</span>`:''}</span>${vKl(v)}</span>`}).join('')}</button>`;
}
function vRader(E,M){const V=E.map(e=>e.v),T=V.filter(v=>v.t==='torn');return V.map((v,i)=>v.t==='aispor'?bansRad(E[i],M.get(v.id.slice(6))):v.t!=='torn'?vRad(v):v===T[0]?vTorn(T):'').join('')}
// Under «Good to know»: hva linjen dekker, sagt kort. [én, flere]. Spillene nevnes ikke, de har bildene sine.
const VORD={utgave:['a new version'],ramme:['a new frame','new frames'],rekord:['a record','records'],aar:['your year'],utfordring:['news from Arcade'],slipp:['a moved date','moved dates'],ute:['a game that’s out','games that are out'],onske:['a sale','sales'],event:['an event','events'],energi:['energy'],daglig:['dailies'],oppd:['an update','updates'],gratis:['free games'],aisjef:['a finished task','finished tasks'],ai:['AI chats'],aigrense:['your AI limit'],torn:['Torn'],live:['a stream','streams']};
const vOrd=v=>v.t==='kort'?/^(ramme|rekord|aar)/.exec(v.id)?.[1]||'rekord':v.id.startsWith('onskeute')?'ute':v.t;
// vRest er om resten står åpen. Er det ingenting som venter på deg når du åpner bjella, gjør den det. Linjen blir stående til du lukker, så den ikke kommer og går mens du ser på.
let vRest=true,vLinje=false,vGjemt=false;
function vMer(V){
  const M=new Map;for(const v of V){const o=vOrd(v);M.set(o,(M.get(o)||0)+(o==='ramme'&&!v.n?2:1))}const P=[...M].map(([o,n])=>VORD[o]?.[n>1?1:0]||VORD[o]?.[0]).filter(Boolean),t=P.length>3?P.slice(0,3).join(', ')+' and more':ogListe(P),B=[...new Map(V.map(v=>[v.n||v.t,v])).values()].sort((a,b)=>!!b.n-!!a.n).slice(0,3);
  return`<button class="var vkrad vmer" data-do="vrest" aria-expanded="${vRest}"><span class="vmi" aria-hidden="true">${B.map(vIkon).join('')}</span><span class="vtx"><b>${nf(V.length)} more</b><span class="m">${t[0].toUpperCase()+t.slice(1)}</span></span>${ic('chevron-down')}</button>`;
}
function vListe(){
  const M=bansSpm(),L=bansFlett(synVarsler(),M),må=L.filter(e=>e.g==='Needs you'),R=L.filter(e=>!må.includes(e)),G=new Map;for(const e of R)G.set(e.g,[...(G.get(e.g)||[]),e]);
  if(må.length)vLinje=true;const linje=vLinje&&R.length>1,dager=()=>[...G].map(([d,V])=>`<h6>${esc(d)}</h6>${vRader(V,M)}`).join('');vGjemt=linje&&!vRest;
  // Det som venter på deg, går foran det MAYA holder på med, så en ny rad der aldri flytter svarene.
  return`<div class="vat"><h2>Notifications</h2>${ulesteVarsler()?'<button class="bt liten" data-do="vlest">Mark all as read</button>':''}<button class="bt liten ikon" data-do="vvalg" aria-label="Choose what you get told" title="Choose what you get told">${ic('settings')}</button></div>${må.length?`<h6>Needs you</h6>${vRader(må,M)}`:''}<div id="bnow" hidden><h6>Right now</h6></div>`+
    (linje?`<h6>Good to know</h6>${vMer(R.map(e=>e.v))}${vRest?dager():''}`:må.length&&R.length?`<h6>Good to know</h6>${vRader(R,M)}`:dager())+
    (L.length?'':`<div class="vtom">${ic('bell')}<b>Nothing new</b><span class="m">What happens while you play waits here.</span></div>`);
}
// Delen i Settings. Bjella fører hit. En rad er [navnet, varslene den styrer, radene i Next den styrer]. Det en rad ikke kan, har ingen bryter.
const VRADER=[['Something went wrong',['feil'],['feil']],['When an AI chat needs you',['aispor'],['ai']],['When your AI boss is done with a task',['aisjef'],[]],['When your AI boss has used its part',['sjefstopp'],[]],['AI chats that stopped',['ai'],[]],['AI limit is almost used',['aigrense'],[]],['Dailies and weeklies',['daglig'],['daglig','ukentlig']],['Energy in gacha games',['energi'],['energi']],['Games you follow',['slipp'],['slipp']],['Wishlist',['onske'],[]],['Banners and events',['event'],[]],['Updates to your games',['oppd'],[]],['Free games',['gratis'],['gratis']],['Battle pass and monthly cards',[],['pass','kort']],['Subscriptions',[],['abo']],['Torn',['torn'],['torn']],['Streamers',['live'],[]],['New version',['utgave'],[]],['Cards, records and Arcade',['kort','utfordring'],[]],['Disk almost full',['disk'],[]],['When you are done playing',['okt','lukk'],[]]];
// Det som er galt, står alltid i Next. Bryteren er der bare for den som alt har slått det av.
const vNext=N=>N.filter(k=>k==='feil'?nxtAv().includes(k):k==='torn'?tnHar:!['daglig','ukentlig','energi'].includes(k)||gqSpill().length);
const vDel=P=>P('Notifications','bell',[vnvDel(),`<div class="vab" ${vnvVis()?'':'hidden'} data-alltid aria-hidden="true"><span>MAYA</span><span>Windows</span><span>Next</span></div>`,...vnvRader().map(([T,V,N])=>{
  const b=(id,data,hvor,A)=>{const paa=A.some(x=>x),noen=paa&&!A.every(x=>x);return`<input type="checkbox" class="sw${noen?' swn':''}" role="switch" id="${id}" ${data} aria-label="${T}, ${hvor}${noen?', on for some of them':''}" ${paa?'checked':''}>`};
  return`<div class="var vav" ${vnvVis()?'':'hidden'}><div><b>${T}</b>${V.includes('torn')?`<button class="bt liten" data-do="tnvelg">Choose which ones</button>`:''}${V.includes('daglig')?itValg():''}</div>${[['m','in MAYA'],['w','from Windows']].map(([k,n])=>{const L=V.filter(t=>k==='w'?!KUNMAYA.has(t):!KUNWIN.has(t));return`<span>${L.length?b(`vb-${L[0]}-${k}`,`data-vars="${L.join('+')}-${k}"`,n,L.map(t=>!!vValg(t)[k])):''}</span>`}).join('')}<span>${N.length?b(`nxt-${N[0]}`,`data-nxtk="${N.join('+')}"`,'in Next',N.map(k=>!nxtAv().includes(k))):''}</span></div>`}),...vsRader()]);
function tegnVarsler(){
  const n=demo?0:vTall(),b=$('bja');ikonTall(n);b.hidden=!n;nyTekst(b,n>9?'9+':n);$('bj').setAttribute('aria-label',n?`Notifications, ${n} ${n===1?'needs':'need'} you`:'Notifications');$('bj').setAttribute('aria-expanded',!!vApen);
  const h=vApen?vListe():'';$('vp').hidden=!vApen;if(h!==vHtml){const e=document.activeElement,d=e.dataset,rad=e.closest?.('#vp [data-vr]')?.dataset.vr,f=$('vp').contains(e)&&(e.id?'#'+CSS.escape(e.id):d.do?`[data-do="${CSS.escape(d.do)}"]`+(d.id!==undefined?`[data-id="${CSS.escape(d.id)}"]`:''):'');const B=$('bnow');vHtml=h;$('vp').innerHTML=h;if(B)$('bnow')?.replaceWith(B);const r=rad&&$('vp').querySelector(`[data-vr="${CSS.escape(rad)}"]`);if(f||rad)(f&&$('vp').querySelector(f)||r?.querySelector('button')||r||$('vp').querySelector('button'))?.focus()}
  if(vApen){vbSett();bnowTegn();bnowTikk();bansEtter()}
}
// Peker du på listen, eller er du i den med tastaturet, står alt der det sto.
const vOver=()=>{const P=$('vp'),a=document.activeElement;return P.matches(':hover')||fmTast&&a!==P&&P.contains(a)};
document.getElementById('vp').addEventListener('mouseleave',()=>{if(vApen)tegnVarsler()});
// Ligger resten bak linjen, har du ikke sett den.
const vLest=sett=>{const nye=new Set(synVarsler().filter(v=>!v.l&&!(sett&&vGjemt&&!vMaa(v))));if(!nye.size)return;store.varsler=store.varsler.map(v=>nye.has(v)?{...v,l:true}:v);if(loaded)save()};
// Det du har sett, er lest når du lukker listen.
function vLukk(){if(!vApen)return;if(vApen==='l'){vLest(true);aiSettRad=true}vApen='';bnowStopp();bansNull();tegnVarsler()}
// Er du innom Cards, har du sett kortene. Ellers ble «2 new» i menyen stående til du åpnet linjen i bjella.
addEventListener('hashchange',()=>{if(location.hash!=='#samlekort'||demo||!loaded)return;let n=0;for(const v of synVarsler())if(v.t==='kort'&&!v.l){v.l=true;n++}if(n){dirty=true;tegnVarsler()}});
const VARDO={varsler:()=>{if(vApen)vLukk();else{vApen='l';vLinje=synVarsler().some(vMaa);vRest=!vLinje;tegnVarsler()}},vrest:()=>{vRest=!vRest;tegnVarsler()},bansvar:bansTrykk,bansneste:bansNeste,vlest:()=>{vLest();tegnVarsler()},vvalg:()=>{vLukk();ylV=null;velgDel('Notifications');gaaTil('innstillinger')()},
  vgjor:id=>{const v=(store.varsler||[]).find(x=>x.id===id);if(!v?.k)return;const g=v.k[1];vLukk();if(g[0]==='#')location.hash=g.slice(1);else VGJOR[g]?.(id)}};
// Et trykk på varselet i Windows åpner det samme som knappen i raden, og raden er lest. Oppdateringen settes aldri i gang av det.
function vTrykk(id){const v=(store.varsler||[]).find(x=>x.id===id),g=v?.k?.[1]??vUte.get(id);if(v&&!v.l){v.l=true;dirty=true}tegnVarsler();if(!g||g==='update'||venterPåFil())return;if(vApen)vLukk();if(g[0]==='#')location.hash=g.slice(1);else VGJOR[g]?.(id)}
// En rad for flere varsler kan være på for bare noen av dem. Da er bryteren halvveis, og det første trykket slår på alle.
document.addEventListener('change',e=>{const t=e.target;if(!t.classList?.contains('swn'))return;t.classList.remove('swn');t.checked=true;t.setAttribute('aria-label',t.getAttribute('aria-label').replace(/, on for some of them$/,''))},true);
document.addEventListener('change',e=>{const d=e.target.dataset?.vars;if(!d)return;if(venterPåFil())return draw();const[T,k]=d.split('-');for(const t of T.split('+'))store.varsel={...store.varsel,[t]:{...vValg(t),[k]:e.target.checked}};if(loaded)save();tegnVarsler()});
document.addEventListener('click',e=>{if(vApen&&e.target.isConnected&&!e.target.closest('#vk'))vLukk()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&vApen){e.stopImmediatePropagation();vLukk();$('bj').focus()}});
