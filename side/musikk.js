/* Musikken som spilles nå. Settes inn foran start.js av build.py. */
// Den hentes bare mens et felt med data-musikk står på siden, MAYA er synlig og ingen spill er foran. Ingenting lagres.
// Feltet står i statuslinjen (tegnStatus i ramme.js). MUS er {s:'spiller'|'pause', t: sang, a: artist, p: sekund, d: lengde, k:[forrige, pause, neste, spole, tilfeldig, gjenta], sh: tilfeldig er på, re: 'None'|'List'|'Track', bilde: Image eller null}, eller null når ingenting spilles.
let MUS=null,musGang=false,musSett=false;try{musSett=localStorage.getItem('altmulig-mussett')==='1'}catch{}
const musVed=()=>{if(MUS&&!musSett){musSett=true;try{localStorage.setItem('altmulig-mussett','1')}catch{}}tegnStatus()};
const musTid=()=>MUS?Math.min(MUS.d||1/0,MUS.p+(MUS.s==='spiller'?(Date.now()-MUS.at)/1e3:0)):0,musKlokke=s=>`${Math.floor(s/60)}:${p2(Math.floor(s%60))}`;
async function musHent(){
  if(musGang||!own||!document.querySelector('[data-musikk]')||document.hidden||playing())return;musGang=true;
  try{const o=JSON.parse(await desk.fs.readFile('musikk:','utf8'));if(o.s==='venter')return;const før=MUS&&[MUS.t,MUS.a,MUS.s,MUS.nr,MUS.k.join(),MUS.sh,MUS.re].join('\n');
    if(!['spiller','pause'].includes(o.s)||!o.t){if(MUS){MUS=null;musVed()}return}
    const ny={s:o.s,t:String(o.t),a:String(o.a||''),p:+o.p||0,d:+o.d||0,k:Array.isArray(o.k)?o.k.map(Boolean):[],sh:o.sh===true,re:['List','Track'].includes(o.re)?o.re:'None',at:+o.at||Date.now(),nr:+o.nr||0,bilde:MUS&&MUS.nr===o.nr?MUS.bilde:null};
    if(ny.nr&&!ny.bilde){const u=await desk.fs.readFile('musikkbilde:');if(/^data:image\/(png|jpeg);/.test(u)){const i=new Image;i.src=u;i.alt='';await i.decode().catch(()=>{});ny.bilde=i}}
    MUS=ny;if(før!==[ny.t,ny.a,ny.s,ny.nr,ny.k.join(),ny.sh,ny.re].join('\n'))musVed()}catch{if(MUS){MUS=null;musVed()}}finally{musGang=false}
}
// Ett trykk er ett trykk hos Spotify. Hva som skjedde, leses tilbake derfra.
const MUSDO={musapne:()=>apneProgram('Spotify'),mushjelp:()=>box('No music from Spotify','<p class="m">MAYA shows the song Spotify shares with Windows. If something is playing and you don’t see it here, open Settings in Spotify and turn on “Show desktop overlay when using media keys”.</p><p class="m">Music that plays on your phone or a speaker may not show up. You can turn this off in Settings, Menu and bars.</p>'),muspause:()=>musTrykk('toggle'),musneste:()=>musTrykk('next'),musforrige:()=>musTrykk('previous'),mustilf:()=>musTrykk('shuffle'),musgjenta:()=>musTrykk('repeat'),musartist:()=>musTrykk('artist')};
const musTrykk=k=>desk.fs.writeFile('musikk:',k,'utf8').then(()=>setTimeout(musHent,700)).catch(()=>{});
// Vi spør bare Windows om musikk når Spotify er åpent eller har vært brukt i dag, ellers er det ingenting å spørre om.
const musApen=()=>VINDU.has('spotify')||!!perf?.top?.some(x=>/^spotify$/i.test(x[0])),musIdag=()=>{const a=store.days[key(Date.now())]?.a;return!!a&&has(a,'Spotify')};
function musFelt(e){
  const paa=!!own&&!demo&&store.musikk!==false;const spor=paa&&(!!MUS||musApen()||musIdag()),M=paa&&!playing()?MUS:null;e.toggleAttribute('data-musikk',spor);musKlokker(spor,!!M);e.classList.toggle('medmus',!!M);if(!M)return'';
  const b=(i,k,t,kan,c='',paa)=>`<button class="mzk ${c}" data-do="${k}" aria-label="${t}" title="${t}" ${paa===undefined?'':`aria-pressed="${paa}"`} ${kan?'':'disabled'}>${ic(i)}</button>`,sp=M.s==='spiller';
  return`<div class="mzz" role="group" aria-label="Spotify"><span class="mzb" data-nk="mzb${M.nr}">${M.bilde?.naturalWidth?'':ico('Spotify')}</span><div class="mzt"><b class="el" title="${esc(M.t)}">${esc(M.t)}</b>${M.a?`<button class="el mza" data-do="musartist" title="Find ${esc(M.a)} in Spotify">${esc(M.a)}</button>`:''}</div>${M.k[4]?b('shuffle','mustilf','Shuffle',true,'valg',M.sh):''}${b('skip-back','musforrige','Previous song',M.k[0])}${b(sp?'pause':'play','muspause',sp?'Pause':'Play',M.k[1],'stor')}${b('skip-forward','musneste','Next song',M.k[2])}${M.k[5]?b(M.re==='Track'?'repeat-1':'repeat','musgjenta',{None:'Repeat',List:'Repeat: all',Track:'Repeat: this song'}[M.re],true,'valg',M.re!=='None'):''}${M.d>0?`<div class="mzl"><span></span><u ${M.k[3]?`class="spol" id="musspol" role="slider" tabindex="0" aria-label="Where you are in the song" aria-valuemin="0" aria-valuemax="${Math.round(M.d)}"`:''}><i></i></u><span></span></div>`:''}<button class="mzy" id="lyrk" data-do="lyr" aria-pressed="${lyrApen}" aria-label="Lyrics" title="Lyrics">${ic('mic-vocal')}<span>Lyrics</span></button>${M.bilde?.naturalWidth?`<button class="mzo" data-do="musapne" aria-label="Open Spotify" title="Open Spotify">${ico('Spotify')}</button>`:''}</div>`;
}
// Bildet og tiden settes inn etterpå, så linjen ikke tegnes på nytt hvert sekund.
function musFyll(){
  if(!MUS)return;const b=document.querySelector('#slin .mzb'),t=document.querySelector('#slin .mzl');if(b&&MUS.bilde?.naturalWidth&&b.firstChild!==MUS.bilde)b.replaceChildren(MUS.bilde);
  if(t){const n=musDra??musTid(),u=t.children[1];if(u.id){u.setAttribute('aria-valuenow',Math.round(n));u.setAttribute('aria-valuetext',`${musKlokke(n)} of ${musKlokke(MUS.d)}`)}t.children[0].textContent=musKlokke(n);t.children[2].textContent=musKlokke(MUS.d);t.querySelector('i').style.width=Math.min(100,n/MUS.d*100)+'%'}
}
// Spoling: dra eller trykk på linjen, eller bruk piltastene. Det sendes først når du slipper.
let musDra=null,musPil=0;
const musSpol=s=>{if(!MUS)return;s=Math.round(Math.max(0,Math.min(MUS.d-1,s)));MUS.p=s;MUS.at=Date.now();musFyll();musTrykk('seek '+s)},musVedX=x=>{const r=$('musspol').getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left)/r.width))*MUS.d};
document.addEventListener('pointerdown',e=>{if(e.button||!MUS||!e.target.closest?.('#musspol'))return;musDra=musVedX(e.clientX);$('musspol').setPointerCapture(e.pointerId);musFyll()});
document.addEventListener('pointermove',e=>{if(musDra===null)return;if(!MUS||!$('musspol'))return void(musDra=null);musDra=musVedX(e.clientX);musFyll()});
document.addEventListener('pointerup',()=>{if(musDra===null)return;const s=musDra;musDra=null;musSpol(s)});document.addEventListener('pointercancel',()=>{musDra=null});
document.addEventListener('keydown',e=>{if(!MUS||e.target.id!=='musspol')return;const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key],s=e.key==='Home'?0:e.key==='End'?MUS.d-1:d&&(musDra??musTid())+d;if(s===undefined)return;e.preventDefault();musDra=Math.max(0,Math.min(MUS.d-1,s));musFyll();clearTimeout(musPil);musPil=setTimeout(()=>{if(musDra===null)return;const s=musDra;musDra=null;musSpol(s)},350)});
// Klokkene går bare mens det er noe å spørre om, og bare mens sangen vises.
let musT1=0,musT2=0;
const musKlokker=(spor,vis)=>{if(spor&&!musT1)musT1=setInterval(musHent,2e3);else if(!spor&&musT1)musT1=clearInterval(musT1)||0;if(vis&&!musT2)musT2=setInterval(musFyll,1e3);else if(!vis&&musT2)musT2=clearInterval(musT2)||0};
const musHint=()=>!musSett&&own&&!demo&&store.musikk!==false&&musApen()&&!MUS&&!playing()?`<button data-do="mushjelp">${ic('music')}<span>No music from Spotify</span></button>`:'';
