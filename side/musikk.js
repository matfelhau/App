/* Musikken som spilles nå. Settes inn foran start.js av build.py. */
// Den hentes bare mens et felt med data-musikk står på siden, MAYA er synlig, også mens du spiller. Ingenting lagres.
// Feltet er hele bunnlinjen (tegnStatus i ramme.js). Spiller ingenting, står den siste sangen der. MUS er {s:'spiller'|'pause', t: sang, a: artist, p: sekund, d: lengde, k:[forrige, pause, neste, spole, tilfeldig, gjenta], sh: tilfeldig er på, re: 'None'|'List'|'Track', bilde: Image eller null}, eller null når ingenting spilles.
let MUS=null,musGang=false,musN='',musVil={},musByttT=0,musSett=false;try{musSett=localStorage.getItem('altmulig-mussett')==='1'}catch{}
const musVed=()=>{if(MUS&&!musSett){musSett=true;try{localStorage.setItem('altmulig-mussett','1')}catch{}}tegnStatus();spFolg();sangSjekk();if(lstSide()&&lstKo())soft();omsStraks();liteSang()};
const musTid=()=>MUS?Math.max(0,Math.min(MUS.d||1/0,MUS.p+(MUS.s==='spiller'?(Date.now()-MUS.at)/1e3:0))):0,musKlokke=s=>`${Math.floor(s/60)}:${p2(Math.floor(s%60))}`;
const musNk=m=>[m.t,m.a,m.s,m.nr,m.k.join(),m.sh,m.re,m.n!=='',m.v===null,Math.round(m.d)].join('\n');
// Det Windows sa sist, før noe ble rettet her: {t, a, p, d, s, at}. musTomT er når navnet ble borte, musVent når lesingen sist ikke var i gang, og musBak er hvor lenge plassen kan være den forrige sangens.
let musRaa=null,musBak=0,musTomT=0,musVent=0;
async function musHent(){
  if(musGang||!own||(!document.querySelector('[data-musikk]')||document.hidden)&&!liteSer())return;musGang=true;let straks=false;
  // Kjernen svarer når noe er nytt (n er nummeret på svaret), så da spør vi igjen med en gang. En eldre kjerne har ikke nummer, og spørres hvert andre sekund.
  try{const o=JSON.parse(await desk.fs.readFile('musikk:'+musN,'utf8'));musN=Number.isSafeInteger(o.n)?o.n:'';straks=musN!=='';if(o.s==='venter'){musVent=Date.now();return}const før=MUS&&musNk(MUS);
    // Midt i et bytte kan navnet være tomt et øyeblikk. Da står den forrige, så linjen ikke blinker. Er det borte i halvannet sekund, er sangen det også.
    if(['spiller','pause'].includes(o.s)&&!o.t&&MUS){if(!musTomT){musTomT=Date.now();setTimeout(()=>{if(musTomT&&MUS){MUS=null;musVed()}},1500)}return}musTomT=0;
    if(!['spiller','pause'].includes(o.s)||!o.t){if(MUS){MUS=null;musVed()}return}
    const ny={s:o.s,t:String(o.t),a:String(o.a||''),al:String(o.al||''),p:+o.p||0,d:+o.d||0,k:Array.isArray(o.k)?o.k.map(Boolean):[],sh:o.sh===true,re:['List','Track'].includes(o.re)?o.re:'None',at:+o.at||Date.now(),nr:+o.nr||0,v:Number.isFinite(o.v)?Math.max(0,Math.min(100,o.v)):null,vm:o.vm===true,n:musN,bilde:MUS&&MUS.nr===o.nr&&MUS.t===String(o.t)?MUS.bilde:null};if(!lstSpurt){lstSpurt=true;lstSjekk()}else if(lstKo())Object.assign(ny,lstOver(ny));
    // Windows kan gi det nye navnet før den nye plassen. Går tiden videre der den forrige var, eller står den på slutten, begynner den nye på null til plassen er her, i høyst halvannet sekund.
    const f=musRaa,samme=!!f&&f.t===ny.t&&f.a===ny.a,gikk=f?Math.min(f.d||1/0,f.p+(f.s==='spiller'?(ny.at-f.at)/1e3:0)):0;musRaa={t:ny.t,a:ny.a,p:ny.p,d:ny.d,s:ny.s,at:ny.at};
    if(f&&MUS&&ny.p>3&&(Math.abs(ny.p-gikk)<1.5||!samme&&ny.p>=ny.d-.5&&ny.d>0)&&(!samme||Date.now()<musBak)){if(samme){ny.p=musTid();ny.at=Date.now()}else{ny.p=0;if(Date.now()>=musBak)musBak=Date.now()+1500}}else musBak=0;
    // Rett etter en pause kan hele pausen være regnet med i plassen. Da gjelder vår egen tid en liten stund, som etter spoling.
    if(samme&&f.s==='pause'&&ny.s==='spiller'&&ny.at-f.at<5e3&&!musHold)musHold={til:Date.now()+2500};
    // Starter lesingen på nytt, kommer volumet et par sekunder etter sangen. Det står imens.
    if(ny.v===null&&MUS&&MUS.v!==null&&Date.now()-musVent<8e3){ny.v=MUS.v;ny.vm=MUS.vm}
    // Det du nettopp trykket på, står til Spotify har svart, i høyst 2,5 sekunder. Sier Spotify noe annet da, gjelder det.
    for(const k in musVil){const[v,til]=musVil[k];if(Date.now()>til)delete musVil[k];else if(ny[k]!==v){ny[k]=v;if(k==='s'&&MUS){ny.p=musTid();ny.at=Date.now()}}else if(k!=='v')delete musVil[k]}
    if(musByttT&&MUS&&(ny.t!==MUS.t||ny.a!==MUS.a))musByttT=0;
    // Rett etter spoling svarer Windows med det gamle stedet en stund. Da beholdes det du valgte, så linjen ikke hopper tilbake.
    if(musHold&&Date.now()<musHold.til&&MUS&&ny.t===MUS.t&&Math.abs(ny.p+(ny.s==='spiller'?(Date.now()-ny.at)/1e3:0)-musTid())>3){ny.p=musTid();ny.at=Date.now()}else musHold=null;
    if(ny.nr&&!ny.bilde){const u=await desk.fs.readFile('musikkbilde:');if(/^data:image\/(png|jpeg);/.test(u)){const i=new Image;i.src=u;i.alt='';await i.decode().catch(()=>{});ny.bilde=i}}
    MUS=ny;if(musDra===null&&volDra===null&&før!==musNk(ny))musVed();else musFyll()}catch{musN='';straks=false;if(MUS){MUS=null;musVed()}}finally{musGang=false;if(straks)setTimeout(musHent,30)}
}
// Ett trykk er ett trykk hos Spotify. Hva som skjedde, leses tilbake derfra.
// Går til sangen i listen som spiller. Kom den ikke fra en liste i MAYA, åpnes siden for sangen.
function musTilSang(){
  if(!MUS?.a)return;const a=lyRen(MUS.a),t=lyRen(MUS.t),l=LSTS.paa&&lstMed(LSTS.id),i=l?l.s.findIndex(x=>x[0]&&sangNaa(x[1],x[0])):-1;if(i<0)return void(location.hash=sangAdr(a,t));
  const ny=location.hash!==lstAdr(l);if(ny)location.hash=lstAdr(l);lvQ='';setTimeout(()=>{if(lstSide()!==l)return;if(i>=LSTVIS*msAntall){msAntall=Math.ceil((i+1)/LSTVIS);draw()}document.querySelector(`[data-lst="${i}"]`)?.scrollIntoView({block:'center'})},ny?60:0);
}
// Ctrl og mellomrom, og Ctrl og pil til siden, virker på hele siden, men aldri der du skriver.
addEventListener('keydown',e=>{
  const k=e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.metaKey&&{' ':['muspause',1],ArrowLeft:['musforrige',0],ArrowRight:['musneste',2]}[e.key];if(!k||$('dlg').open||$('smeny')||e.target.closest?.('input:not([type=range],[type=checkbox],[type=radio]),textarea,select,[contenteditable]'))return;
  const b=!MUS&&k[1]===1&&document.querySelector('#slin [data-do=mussiste]');if(!b&&!MUS?.k[k[1]])return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)b?b.click():MUSDO[k[0]]();
},true);
const MUSDO={mussang:()=>musTilSang(),mussiste:()=>{const x=musSiste();if(x)lstSpill([[x.t,x.a,x.al]])},musapne:()=>apneProgram('Spotify'),mushjelp:()=>box('No music from Spotify','<p class="m">MAYA shows the song Spotify shares with Windows. If something is playing and you don’t see it here, open Settings in Spotify and turn on “Show desktop overlay when using media keys”.</p><p class="m">Music that plays on your phone or a speaker may not show up. You can turn this off in Settings, Music.</p>'),muspause:()=>{musNaa({s:MUS?.s==='spiller'?'pause':'spiller'});musTrykk('toggle')},musneste:()=>{if(lstKo())return void lstStyr('neste');musBytt();musTrykk('next')},musforrige:()=>{if(lstKo())return void lstStyr('forrige');musBytt();musTrykk('previous')},mustilf:()=>{if(lstKo())return void lstStyr('sh '+(LSTS.sh?0:1),{sh:!LSTS.sh});musNaa({sh:!MUS?.sh});musTrykk('shuffle')},musgjenta:()=>{const re={None:'List',List:'Track',Track:'None'}[MUS?.re]||'None';if(lstKo())return void lstStyr('re '+re,{re});musNaa({re});musTrykk('repeat')},musdemp:()=>{if(!MUS||MUS.v===null)return;if(MUS.vm||!MUS.v){const v=MUS.v||volSist;musNaa({vm:false,v});musTrykk('volum '+v)}else{musNaa({vm:true});musTrykk('demp 1')}}};
// Linjen svarer med en gang du trykker, og rettes etterpå hvis Spotify sier noe annet.
const musNaa=o=>{if(!MUS)return;const p=musTid();Object.assign(MUS,o,{p,at:Date.now()});for(const k in o)musVil[k]=[o[k],Date.now()+2500];tegnStatus();if('s'in o)sangSjekk();liteSang()};
// Neste og forrige: vi vet ikke hvilken sang som kommer, så tiden går til null og navnet blir svakere til den er her.
const musBytt=()=>{if(!MUS)return;MUS.p=0;MUS.at=Date.now();musHold={til:Date.now()+3e3};musByttT=Date.now();musFyll();setTimeout(musFyll,3100)};
const musTrykk=k=>desk.fs.writeFile('musikk:',k,'utf8').then(()=>{if(musN==='')setTimeout(musHent,700)}).catch(()=>{});
// Vi spør bare Windows om musikk når Spotify er åpent eller har vært brukt i dag, ellers er det ingenting å spørre om.
const musApen=()=>VINDU.has('spotify')||!!perf?.top?.some(x=>/^spotify$/i.test(x[0])),musIdag=()=>{const a=store.days[key(Date.now())]?.a;return!!a&&has(a,'Spotify')};
// Den siste sangen du hørte, det siste året. En annen app enn Spotify åpnes i stedet, for bare Spotify kan starte en bestemt sang.
function musSiste(){
  for(let b=0;b<400;b++){const k=key(dayAt(b)),L=store.days[k]?.ly?lyDag(k):[];for(let i=L.length-1;i>=0;i--){const x=L[i],s=store.lytt[x.opprinnelig],ap=s?.[4]||'Spotify';if(!s?.[0]||x.m<5||catOf(ap)===HIDE)continue;return{t:s[0],a:s[1]||'',al:s[3]||'',ap,naar:x.e*1e3,b}}}return null;
}
const musNaar=x=>`Last played ${x.b?x.b===1?'yesterday':jDag(key(x.naar)):klok(x.naar)}`;
function musStille(maalere,sier){
  const x=musSiste(),hint=musHint(),h=`<div class="mzh mzst">${loaded?kviKnapp():''}${sier}${maalere}</div>`;
  if(!loaded)return'<div class="mzz"></div><div class="mzm"></div>'+h;
  if(!x)return`<div class="mzz" role="group" aria-label="Music"><span class="mzb mztom">${ic('music')}</span><div class="mzt"><a class="mzap" href="#musikk">Open Music</a></div></div><div class="mzm">${hint}</div>${h}`;
  const egen=x.ap==='Spotify',hva=egen?`Play ${x.t}`:`Open ${x.ap}`;
  return`<div class="mzz" role="group" aria-label="Last played"><span class="mzb">${x.a?omsl(x.a,x.al||x.t):ico(x.ap)}</span><div class="mzt"><b class="el" title="${esc(x.t)}">${esc(x.t)}</b>${x.a?`<a class="el mza" href="${artAdr(x.a)}" title="Open ${esc(x.a)}">${esc(x.a)}</a>`:''}</div></div><div class="mzm" role="group" aria-label="${esc(x.ap)}"><div class="mzn"><button class="mzk stor" data-do="${egen?'mussiste':'aapne'}" data-id="${egen?'':esc(x.ap)}" aria-label="${esc(hva)}" title="${esc(hva)}">${ic('play')}</button></div><span class="mzsi">${musNaar(x)}</span></div>${h}`;
}
function musFelt(e,maalere='',sier=''){
  const paa=!!own&&!demo&&store.musikk!==false;const spor=paa&&(!!MUS||musApen()||musIdag()),M=paa?MUS:null;e.toggleAttribute('data-musikk',spor);musKlokker(spor,!!M);const staar=paa&&store.linje!==false;e.classList.toggle('medmus',!!M||staar);if(!M)return staar?musStille(maalere,sier):'';
  const b=(i,k,t,kan,c='',paa)=>`<button class="mzk ${c}" data-do="${k}" aria-label="${t}" title="${t}" ${paa===undefined?'':`aria-pressed="${paa}"`} ${kan?'':'disabled'}>${ic(i)}</button>`,sp=M.s==='spiller';
  // Tre deler: sangen til venstre, knappene over tiden i midten, og teksten, lyden og PC-en til høyre.
  return`<div class="mzz" role="group" aria-label="Playing now"><span class="mzb" data-nk="mzb${M.nr}">${M.bilde?.naturalWidth?'':ico('Spotify')}</span><div class="mzt">${M.a?`<button class="mzna" data-do="mussang" title="${esc(M.t)}"><b class="el">${esc(M.t)}</b></button>`:`<b class="el" title="${esc(M.t)}">${esc(M.t)}</b>`}${M.a?`<button class="el mza" data-do="musartist" title="Open ${esc(M.a)}">${esc(M.a)}</button>`:''}</div>${M.bilde?.naturalWidth?`<button class="mzo" data-do="musapne" aria-label="Open Spotify" title="Open Spotify">${ico('Spotify')}</button>`:''}${M.a?`<button class="mzk lstn" data-do="lstnaa" aria-label="Add to playlist" title="Add to playlist" aria-haspopup="menu">${lstI([lyRen(M.t),lyRen(M.a)]).length?lstHakeI():ic('plus')}</button>`:''}</div><div class="mzm" role="group" aria-label="Spotify"><div class="mzn">${M.k[4]?b('shuffle','mustilf','Shuffle',true,'valg',M.sh):''}${b('skip-back','musforrige','Previous song',M.k[0])}${b(sp?'pause':'play','muspause',sp?'Pause':'Play',M.k[1],'stor')}${b('skip-forward','musneste','Next song',M.k[2])}${M.k[5]?b(M.re==='Track'?'repeat-1':'repeat','musgjenta',{None:'Repeat',List:'Repeat: all',Track:'Repeat: this song'}[M.re],true,'valg',M.re!=='None'):''}</div>${M.d>0?`<div class="mzl"><span></span><u ${M.k[3]?`class="spol" id="musspol" role="slider" tabindex="0" aria-label="Where you are in the song" aria-valuemin="0" aria-valuemax="${Math.round(M.d)}"`:''}><i></i>${M.k[3]?'<s aria-hidden="true"></s>':''}</u><span></span></div>`:''}</div><div class="mzh">${kviKnapp()}<button class="mzy" id="lyrk" data-do="lyr" aria-pressed="${lyrApen}" aria-label="Lyrics" title="Lyrics">${ic('mic-vocal')}<span>Lyrics</span></button>${musVolum(M)}${sier}${maalere}</div>`;
}
// Sangen skulle vært slutt for en stund siden, og Windows er ikke spurt etter det, som når et spill har dekket MAYA. Da er navnet svakere til det nye er her.
const musGammel=()=>MUS.s==='spiller'&&MUS.d>0&&Date.now()-MUS.at>(MUS.d-MUS.p)*1e3+8e3;
// Bildet og tiden settes inn etterpå, så linjen ikke tegnes på nytt hvert sekund.
function musFyll(){
  if(!MUS)return;musVolFyll();document.querySelector('#slin .mzz')?.classList.toggle('byttes',!!musByttT&&Date.now()-musByttT<3e3||musGammel());const b=document.querySelector('#slin .mzb'),t=document.querySelector('#slin .mzl');if(b&&MUS.bilde?.naturalWidth&&b.firstChild!==MUS.bilde)b.replaceChildren(MUS.bilde);
  if(t){const n=musDra??musTid(),u=t.children[1];if(u.id){u.setAttribute('aria-valuenow',Math.round(n));u.setAttribute('aria-valuetext',`${musKlokke(n)} of ${musKlokke(MUS.d)}`)}t.children[0].textContent=musKlokke(n);t.children[2].textContent=musKlokke(MUS.d);t.querySelector('i').style.width=Math.min(100,n/MUS.d*100)+'%'}
}
// Spoling: dra eller trykk på linjen, eller bruk piltastene. Det sendes først når du slipper.
let musDra=null,musPil=0,musHold=null;
const musSpol=s=>{if(!MUS)return;s=Math.round(Math.max(0,Math.min(MUS.d-1,s)));MUS.p=s;MUS.at=Date.now();musHold={til:Date.now()+4e3};musFyll();musTrykk('seek '+s)},musVedX=x=>{const r=$('musspol').getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left)/r.width))*MUS.d};
document.addEventListener('pointerdown',e=>{if(e.button||!MUS||!e.target.closest?.('#musspol'))return;e.preventDefault();$('musspol').focus({focusVisible:false});musDra=musVedX(e.clientX);$('musspol').setPointerCapture(e.pointerId);$('musspol').classList.add('dras');musBoble(e.clientX);musFyll()});
document.addEventListener('pointermove',e=>{if(musDra===null){if(MUS&&e.target.id==='musspol')musBoble(e.clientX);return}if(!MUS||!$('musspol'))return void(musDra=null);musDra=musVedX(e.clientX);musBoble(e.clientX);musFyll()});
// Boblen viser tiden der musa er, både før du trykker og mens du drar.
const musBoble=x=>{const u=$('musspol'),b=u.querySelector('s'),t=musVedX(x);b.textContent=musKlokke(t);b.style.left=t/MUS.d*100+'%'};
document.addEventListener('pointerup',()=>{if(musDra===null)return;const s=musDra;musDra=null;$('musspol')?.classList.remove('dras');musSpol(s);tegnStatus()});document.addEventListener('pointercancel',()=>{if(musDra===null)return;musDra=null;$('musspol')?.classList.remove('dras');musFyll()});
document.addEventListener('keydown',e=>{if(!MUS||e.target.id!=='musspol')return;const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key],s=e.key==='Home'?0:e.key==='End'?MUS.d-1:d&&(musDra??musTid())+d;if(s===undefined)return;e.preventDefault();musDra=Math.max(0,Math.min(MUS.d-1,s));musFyll();clearTimeout(musPil);musPil=setTimeout(()=>{if(musDra===null)return;const s=musDra;musDra=null;musSpol(s)},350)});
// Volumet til Spotify i lydmikseren til Windows, aldri hovedvolumet. Skyv, musehjul, piltaster, og trykk på høyttaleren for å dempe.
let volDra=null,volSist=50,volT=0,volSendt=0,volRort=0; // volSist er volumet høyttaleren går tilbake til: det var før du begynte å dra eller rulle, ikke et tall på vei ned
const volHusk=()=>{if(MUS.v>0&&!MUS.vm)volSist=MUS.v};
const volNaa=()=>volDra??(MUS.vm?0:MUS.v??0),volIkon=v=>v<1?'volume-x':v<50?'volume-1':'volume-2';
const musVolum=M=>M.n===''||M.n===undefined?'':`<div class="mzv" ${M.v===null?`title="${M.s==='spiller'?'Waiting for the volume from Windows':'Press Play first. Spotify has no sound yet'}"`:''}><button class="mzk" data-do="musdemp" aria-label="Mute" aria-pressed="false" ${M.v===null?'disabled':''}>${ic('volume-2')}</button><input type="range" id="musvol" min="0" max="100" step="1" value="50" aria-label="Spotify volume" ${M.v===null?'disabled':''}></div>`;
function musVolFyll(){
  const i=$('musvol');if(!i||MUS.v===null)return;const v=Math.round(volNaa()),b=i.previousElementSibling,u=b.querySelector('use'),n='#'+volIkon(v);if(volDra===null&&Date.now()-volRort>1500)volHusk();
  if(+i.value!==v)i.value=v;i.style.setProperty('--v',v+'%');i.setAttribute('aria-valuetext',v?v+'%':'Muted');i.title=v?`Spotify ${v}%`:'Spotify is muted';if(u&&u.getAttribute('href')!==n)u.setAttribute('href',n);b.setAttribute('aria-pressed',!v);b.setAttribute('aria-label',v?'Mute':'Unmute');b.title=v?'Mute':'Unmute';
}
// Mens du drar, sendes det høyst hvert 60. millisekund, og alltid det siste.
const volSett=v=>{if(!MUS||MUS.v===null)return;v=Math.round(Math.max(0,Math.min(100,v)));if(volDra===null&&Date.now()-volRort>1500)volHusk();volRort=Date.now();MUS.v=v;MUS.vm=false;musVil.v=[v,Date.now()+1500];musVil.vm=[false,Date.now()+1500];musVolFyll();clearTimeout(volT);const send=()=>{volSendt=Date.now();musTrykk('volum '+v)};if(Date.now()-volSendt>=60)send();else volT=setTimeout(send,60)};
document.addEventListener('input',e=>{if(e.target.id!=='musvol')return;if(volDra!==null)volDra=+e.target.value;volSett(+e.target.value)});
document.addEventListener('pointerdown',e=>{if(e.target.id==='musvol'&&MUS){volHusk();volDra=volNaa()}});for(const t of['pointerup','pointercancel'])document.addEventListener(t,()=>{if(volDra!==null){volDra=null;volRort=0;if(MUS?.v>0)volHusk();tegnStatus()}});
document.addEventListener('wheel',e=>{if(!MUS||MUS.v===null||!e.deltaY||e.ctrlKey||!e.target.closest?.('.mzv'))return;e.preventDefault();volSett(volNaa()+(e.deltaY<0?5:-5))},{passive:false});
// Klokkene går bare mens det er noe å spørre om, og bare mens sangen vises.
let musT1=0,musT2=0;addEventListener('focus',()=>musHent());document.addEventListener('visibilitychange',()=>musHent()); // tilbake i MAYA spørres det med en gang
const musKlokker=(spor,vis)=>{if(spor&&!musT1)musT1=setInterval(musHent,2e3);else if(!spor&&musT1)musT1=clearInterval(musT1)||0;if(vis&&!musT2)musT2=setInterval(musFyll,1e3);else if(!vis&&musT2)musT2=clearInterval(musT2)||0};
const musHint=()=>!musSett&&own&&!demo&&store.musikk!==false&&musApen()&&!MUS?`<button data-do="mushjelp">${ic('music')}<span>No music from Spotify</span></button>`:'';
