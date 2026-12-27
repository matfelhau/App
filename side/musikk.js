/* Musikken som spilles nå. Settes inn foran start.js av build.py. */
// Den hentes bare mens et felt med data-musikk står på siden, MAYA er synlig og ingen spill er foran. Ingenting lagres.
// Feltet står i statuslinjen (tegnStatus i ramme.js). MUS er {s:'spiller'|'pause', t: sang, a: artist, p: sekund, d: lengde, k:[forrige, pause, neste], bilde: Image eller null}, eller null når ingenting spilles.
let MUS=null,musGang=false,musSett=false;try{musSett=localStorage.getItem('altmulig-mussett')==='1'}catch{}
const musVed=()=>{if(MUS&&!musSett){musSett=true;try{localStorage.setItem('altmulig-mussett','1')}catch{}}tegnStatus()};
const musTid=()=>MUS?Math.min(MUS.d||1/0,MUS.p+(MUS.s==='spiller'?(Date.now()-MUS.at)/1e3:0)):0,musKlokke=s=>`${Math.floor(s/60)}:${p2(Math.floor(s%60))}`;
async function musHent(){
  if(musGang||!own||!document.querySelector('[data-musikk]')||document.hidden||playing())return;musGang=true;
  try{const o=JSON.parse(await desk.fs.readFile('musikk:','utf8'));if(o.s==='venter')return;const før=MUS&&[MUS.t,MUS.a,MUS.s,MUS.nr,MUS.k.join()].join('\n');
    if(!['spiller','pause'].includes(o.s)||!o.t){if(MUS){MUS=null;musVed()}return}
    const ny={s:o.s,t:String(o.t),a:String(o.a||''),p:+o.p||0,d:+o.d||0,k:Array.isArray(o.k)?o.k.map(Boolean):[],at:+o.at||Date.now(),nr:+o.nr||0,bilde:MUS&&MUS.nr===o.nr?MUS.bilde:null};
    if(ny.nr&&!ny.bilde){const u=await desk.fs.readFile('musikkbilde:');if(/^data:image\/(png|jpeg);/.test(u)){const i=new Image;i.src=u;i.alt='';await i.decode().catch(()=>{});ny.bilde=i}}
    MUS=ny;if(før!==[ny.t,ny.a,ny.s,ny.nr,ny.k.join()].join('\n'))musVed()}catch{if(MUS){MUS=null;musVed()}}finally{musGang=false}
}
// Ett trykk er ett trykk hos Spotify. Hva som skjedde, leses tilbake derfra.
const MUSDO={musapne:()=>apneProgram('Spotify'),mushjelp:()=>box('No music from Spotify','<p class="m">MAYA shows the song Spotify shares with Windows. If something is playing and you don’t see it here, open Settings in Spotify and turn on “Show desktop overlay when using media keys”.</p><p class="m">Music that plays on your phone or a speaker may not show up. You can turn this off in Settings, Menu and bars.</p>'),muspause:()=>musTrykk('toggle'),musneste:()=>musTrykk('next'),musforrige:()=>musTrykk('previous')};
const musTrykk=k=>desk.fs.writeFile('musikk:',k,'utf8').then(()=>setTimeout(musHent,700)).catch(()=>{});
// Vi spør bare Windows om musikk når Spotify er åpent eller har vært brukt i dag, ellers er det ingenting å spørre om.
const musApen=()=>VINDU.has('spotify')||!!perf?.top?.some(x=>/^spotify$/i.test(x[0])),musIdag=()=>{const a=store.days[key(Date.now())]?.a;return!!a&&has(a,'Spotify')};
function musFelt(e){
  const paa=!!own&&!demo&&store.musikk!==false;const spor=paa&&(!!MUS||musApen()||musIdag()),M=paa&&!playing()?MUS:null;e.toggleAttribute('data-musikk',spor);musKlokker(spor,!!M);e.classList.toggle('medmus',!!M);if(!M)return'';
  const b=(i,k,t,kan,c='')=>`<button class="mzk ${c}" data-do="${k}" aria-label="${t}" title="${t}" ${kan?'':'disabled'}>${ic(i)}</button>`,sp=M.s==='spiller';
  return`<div class="mzz" role="group" aria-label="Spotify"><span class="mzb" data-nk="mzb${M.nr}">${M.bilde?.naturalWidth?'':ico('Spotify')}</span><div class="mzt"><b class="el" title="${esc(M.t)}">${esc(M.t)}</b><span class="el">${esc(M.a)}</span></div>${b('skip-back','musforrige','Previous song',M.k[0])}${b(sp?'pause':'play','muspause',sp?'Pause':'Play',M.k[1],'stor')}${b('skip-forward','musneste','Next song',M.k[2])}${M.d>0?'<div class="mzl"><span></span><u><i></i></u><span></span></div>':''}${M.bilde?.naturalWidth?`<button class="mzo" data-do="musapne" aria-label="Open Spotify" title="Open Spotify">${ico('Spotify')}</button>`:''}</div>`;
}
// Bildet og tiden settes inn etterpå, så linjen ikke tegnes på nytt hvert sekund.
function musFyll(){
  if(!MUS)return;const b=document.querySelector('#slin .mzb'),t=document.querySelector('#slin .mzl');if(b&&MUS.bilde?.naturalWidth&&b.firstChild!==MUS.bilde)b.replaceChildren(MUS.bilde);
  if(t){const n=musTid();t.children[0].textContent=musKlokke(n);t.children[2].textContent=musKlokke(MUS.d);t.querySelector('i').style.width=Math.min(100,n/MUS.d*100)+'%'}
}
// Klokkene går bare mens det er noe å spørre om, og bare mens sangen vises.
let musT1=0,musT2=0;
const musKlokker=(spor,vis)=>{if(spor&&!musT1)musT1=setInterval(musHent,2e3);else if(!spor&&musT1)musT1=clearInterval(musT1)||0;if(vis&&!musT2)musT2=setInterval(musFyll,1e3);else if(!vis&&musT2)musT2=clearInterval(musT2)||0};
const musHint=()=>!musSett&&own&&!demo&&store.musikk!==false&&musApen()&&!MUS&&!playing()?`<button data-do="mushjelp">${ic('music')}<span>No music from Spotify</span></button>`:'';
