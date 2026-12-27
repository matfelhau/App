/* Musikken som spilles nå. Settes inn foran start.js av build.py. */
// Den hentes bare mens et felt med data-musikk står på siden, MAYA er synlig og ingen spill er foran. Ingenting lagres.
// Rammen tegner feltet. MUS er {s:'spiller'|'pause', t: sang, a: artist, p: sekund, d: lengde, k:[forrige, pause, neste], bilde: Image eller null}, eller null når ingenting spilles.
let MUS=null,musNr=0,musGang=false,musVed=()=>{};
const musTid=()=>MUS?Math.min(MUS.d||1/0,MUS.p+(MUS.s==='spiller'?(Date.now()-MUS.at)/1e3:0)):0,musKlokke=s=>`${Math.floor(s/60)}:${p2(Math.floor(s%60))}`;
async function musHent(){
  if(musGang||!own||!document.querySelector('[data-musikk]')||document.hidden||playing())return;musGang=true;
  try{const o=JSON.parse(await desk.fs.readFile('musikk:','utf8'));if(o.s==='venter')return;const før=MUS&&[MUS.t,MUS.a,MUS.s,MUS.nr,MUS.k.join()].join('\n');
    if(!['spiller','pause'].includes(o.s)||!o.t){if(MUS){MUS=null;musVed()}return}
    const ny={s:o.s,t:String(o.t),a:String(o.a||''),p:+o.p||0,d:+o.d||0,k:Array.isArray(o.k)?o.k.map(Boolean):[],at:+o.at||Date.now(),nr:+o.nr||0,bilde:MUS&&MUS.nr===o.nr?MUS.bilde:null};
    if(ny.nr&&!ny.bilde){const u=await desk.fs.readFile('musikkbilde:');if(/^data:image\/(png|jpeg);/.test(u)){const i=new Image;i.src=u;i.alt='';await i.decode().catch(()=>{});ny.bilde=i}}
    MUS=ny;if(før!==[ny.t,ny.a,ny.s,ny.nr,ny.k.join()].join('\n'))musVed()}catch{if(MUS){MUS=null;musVed()}}finally{musGang=false}
}
setInterval(musHent,2e3);
// Ett trykk er ett trykk hos Spotify. Hva som skjedde, leses tilbake derfra.
const MUSDO={muspause:()=>musTrykk('toggle'),musneste:()=>musTrykk('next'),musforrige:()=>musTrykk('previous')};
const musTrykk=k=>desk.fs.writeFile('musikk:',k).then(()=>setTimeout(musHent,700)).catch(()=>{});
