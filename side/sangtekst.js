/* Sangteksten til sangen som spilles. Settes inn foran start.js av build.py. */
// Hentes bare når teksten er åpen, og lagres aldri. SANGT er {t, a, L: [[sekund, linje], ...] når den følger sangen, ellers R: [linje, ...], instr} eller null. teksth er 'henter', 'klar', 'ingen' eller 'feil'.
let SANGT=null,teksth='',tekstFor='',tekstD=0,tekstT=0,tekstNr=0;
// «Finding the lyrics» vises først når det har tatt tid, og «No lyrics» når artisten og lengden også har rukket å komme. tekstT er når hentingen begynte.
const TEKSTVENT=300,tekstSen=(t,ms=TEKSTVENT)=>Date.now()-t>=ms,tekstTom=()=>teksth==='henter'?!tekstSen(tekstT):teksth==='ingen'&&!tekstSen(tekstT,800);
// Ny sang, eller lengden kom etter navnet. Lengden avgjør hvilken utgave av sangen teksten er til.
const tekstNy=()=>tekstFor!==MUS.t+'\n'+MUS.a||MUS.d>0&&Math.abs(MUS.d-tekstD)>1;
// «[01:02.50][02:10.00] linje» gir en rad for hver tid. Tomme linjer er pauser i sangen, og beholdes.
function lesLrc(s){
  const L=[];let skyv=0;for(const r of String(s||'').split(/\r?\n/)){const o=/^\[offset:\s*([+-]?\d+)\]/i.exec(r);if(o){skyv=+o[1]/1e3;continue}
    const T=[...r.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)];if(!T.length)continue;const t=r.replace(/^(\s*\[[^\]]*\])+/,'').replace(/<\d+:\d+(\.\d+)?>/g,'').trim();for(const[,m,s]of T)L.push([Math.max(0,+m*60+ +s.replace(':','.')-skyv),t])}
  return L.sort((a,b)=>a[0]-b[0]);
}
// Linjen som synges nå, eller -1 før den første.
const linjeNaa=(L,s)=>{let a=0,b=L.length;while(a<b){const m=(a+b)>>1;if(L[m][0]<=s)a=m+1;else b=m}return a-1};
async function tekstHent(){
  if(!MUS||!own)return;const k=MUS.t+'\n'+MUS.a;if(!tekstNy()&&teksth!=='feil')return;// Et svar på et eldre spørsmål om den samme sangen, fra før lengden kom, gjelder ikke.
  const nr=++tekstNr;tekstFor=k;tekstD=MUS.d;tekstT=Date.now();SANGT=null;if(!MUS.a){teksth='ingen';return}teksth='henter';
  try{const v=await desk.fs.readFile('sangtekst:','utf8'),o=v?JSON.parse(v):null;if(tekstFor!==k||nr!==tekstNr)return;if(!o||o.t+'\n'+o.a!==k){tekstFor='';teksth='';return}
    const L=lesLrc(o.synk),R=L.length?[]:String(o.tekst||'').split(/\r?\n/).map(x=>x.trim());SANGT={t:o.t,a:o.a,L,R:R.some(Boolean)?R:[],instr:!!o.instr};teksth=L.length||SANGT.R.length||SANGT.instr?'klar':'ingen'}
  catch{if(tekstFor===k&&nr===tekstNr)teksth='feil'}
}
