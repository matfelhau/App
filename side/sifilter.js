/* Si hva siden skal vise: «Vis Star Rail i november» (Mathias valgte A 2.1.2027, natt-300: he-sifilter). Settes inn etter talekom.js av build.py.
   Sessions, Clips, Songs og Time and stats. Det endrer bare hva som vises, og bruker de samme ordene for spill og tid som Ask Maya. */
// Tiden på Sessions og på Clips: {a, b, n}, første og siste dag og navnet på den.
let sifO=null,sifK=null;
const sifMed=S=>S?x=>{const k=tidDato(x.s);return k>=S.a&&k<=S.b}:()=>true;
addEventListener('hashchange',()=>{if(location.hash!=='#okter')sifO=null;if(!location.hash.startsWith('#clips'))sifK=null});
const SIFVERB=/^(?:(?:hei|hey|hi|ok|okay) )?(?:maya )?(?:kan du |can you |please )?(?:vis|viser|show|filtrer|filter)(?: meg| me)?(?= )/u;
let sifMnd=null;const sifMndRe=()=>sifMnd||=new RegExp(`(?<= |^)(${ASKMA})(?: (20\\d\\d))?(?= |$)`,'u');
const SIFSIDE=[['okter',/(?<= |^)(?:økter|øktene|øktene mine|spilløkter|spilløktene|sessions)(?= |$)/u],['clips',/(?<= |^)(?:klipp|klippene|opptak|opptakene|clips|recordings)(?= |$)/u],['musikk',/(?<= |^)(?:sanger|sangene|låter|låtene|musikk|musikken|songs|music|tracks)(?= |$)/u],['spill',/(?<= |^)(?:time and stats|statistikk|statistikken|stats|statistics)(?= |$)/u]];
const SIFFYLL=new Set('bare kun only just alle alt all min mine mitt my the de det den fra from for i in on på of av til to og and med with that som jeg i’ve ive spilte spilt har have played playing hadde had while mens when da by game spill spillet'.split(' '));
// Svaret er {side, n: spillet, t: tiden}, {velg} når navnet kan være flere spill, og null når setningen er noe annet. Hele setningen må passe.
function sifLes(tekst){
  const L=askLes1(askRen(tekst));if(!L||!SIFVERB.test(L.s))return null;let s=L.s.replace(SIFVERB,'').replace(/[§¤]/g,' '),side='',t=L.t&&L.t.slag!=='alt'?L.t:null;
  // «Vis bare oktober» er også en tid.
  if(!L.t){const m=sifMndRe().exec(s);if(m&&(t=svTid(askMnd(m[1])+(m[2]?' '+m[2]:''))))s=s.replace(m[0],' ')}
  for(const[k,re]of SIFSIDE)if(!side&&re.test(s)){side=k;s=s.replace(re,' ')}
  s=s.split(' ').filter(o=>o&&!SIFFYLL.has(o)).join(' ');let n=L.n,V=null;if(s){if(n)return null;const A=askLikt(s,L.N);if(!A.L.length)return null;if(A.sikker)n=A.L[0];else V=A.L.slice(0,3)}
  const her=page==='spill'&&sfane!=='tid'?'':['okter','clips','musikk','spill'].includes(page)?page:'',spill=!!(n||V);if(!spill&&!t||!side&&!t||!side&&!spill&&!her)return null;
  // Sanger hører ikke til et spill. Nevner du et spill der, er det øktene du vil se.
  const til=side||(her==='musikk'&&spill?'':her)||'okter';if(til==='musikk'&&spill)return null;
  return V?{velg:V.map(x=>({b:vis(x),ik:ico(x),gjor:()=>sifVis({side:til,n:x,t},tekst)}))}:{side:til,n,t};
}
const sifTid=t=>{const s=askNaar(t);return s.replace(/^in (?!the )/,'')};
async function sifVis({side,n,t},tekst){
  // Klippene må være lest før MAYA vet om spillet har noen.
  if(side==='clips'&&!OQL)await oqLes();
  const nå=key(Date.now()),P=t&&{a:t.a,b:t.b>nå?nå:t.b,n:stor1(sifTid(t))},naar=t?askNaar(t):'';if(t&&t.a>nå)return tlkFeil('That hasn’t come yet',`“${tekst}”`);let hash=side,alt,hva=n?vis(n):'';
  if(side==='spill'){
    const y=t?.a.slice(0,4);if(n&&t&&['mnd','aar'].includes(t.slag)&&haAarene().includes(y)){sfane='tid';haAar=y;haV={...(t.slag==='mnd'?{mnd:t.m}:{}),spill:n};haRek='';alt=()=>{haV=null}}
    else if(n)side=hash='okter';else{const f=key(dayAt(Math.max(0,age())));if(P.b<f)return tlkFeil('MAYA has nothing from then',`“${tekst}”`);sfane='tid';haAar='';haV=null;zoom=null;peri={fra:P.a<f?f:P.a,til:P.b,...(t.slag==='mnd'?{m:t.m}:{})};alt=()=>{peri=null;per=0}}
  }
  if(side==='musikk'){
    const d=new Date(),bak={mnd:()=>(d.getFullYear()-t.a.slice(0,4))*12+d.getMonth()+1-t.a.slice(5,7),aar:()=>d.getFullYear()-t.a.slice(0,4),kuke:()=>Math.round((dagerSiden(t.a)-dagerSiden(mandag(+d)))/7)}[t.slag];if(!bak)return tlkFeil('Songs can be shown by week, month or year',`“${tekst}”`);
    muFane='musang';msAntall=1;abPeriode();msPer={kuke:'uke',mnd:'mnd',aar:'aar'}[t.slag];msBak=bak();hva='Songs';alt=()=>{msPer='alt';msBak=0};
  }
  if(side==='okter'){svUt=null;velgSpill(n);mnd='';oktV='alle';oaSam='';oaSort={k:'dag',ned:true};oaAnt=50;delV='';apen='';oktMrk='';asUt=null;sifO=P||null;hva||='Sessions';alt=()=>{sifO=null;valgteS=[]}}
  if(side==='clips'&&n&&OQL&&!clAlt().some(x=>clNavn(x.n)===clNavn(n)&&sifMed(P)(x)))return tlkFeil(`No clips of ${vis(n)}${t?' '+naar:''}`,`“${tekst}”`);
  if(side==='clips'){sifK=P||null;oqType='';oqSok='';oqMer=0;oqValgt.clear();oqSpill=n?clNavn(n):'';hva=n?`Clips of ${vis(n)}`:'Clips';alt=()=>{sifK=null;oqSpill=''}}
  if(location.hash==='#'+hash){draw();faRuller().scrollTo({top:0,behavior:'instant'})}else location.hash=hash;
  tlkFerdig(hva+(t?' '+naar.replace(/^in all$/,''):''),{u:`“${tekst}”`,ang:()=>{if(location.hash!=='#'+hash)return;alt();draw()},angT:'Show all'});tlkLukkOm(2e4);
}
// Kalles før de andre kommandoene. Norsk og engelsk er den samme setningen hørt på to språk.
function sifTa(r,tekst){for(const t of[r.no,r.en]){const s=t&&t.replace(/[.!?…]+$/,''),v=s&&sifLes(s);if(!v)continue;if(v.velg)tlkTil('uklar',{velg:v.velg,h:'Which game?',u:`“${tekst}”`});else sifVis(v,s);return true}return false}
// Knappen øverst med tiden som vises. Et trykk viser alt igjen.
const sifKnapp=(S,hvor)=>S?`<button class="bt" data-do="sifalt" data-id="${hvor}" title="Show all dates" aria-label="${esc(S.n)}. Show all dates">${ic('calendar')}${esc(S.n)}</button>`:'';
const sifOkter=L=>{
  if(!L.length)return'';const l=L.reduce((a,x)=>delMin(x)>delMin(a)?x:a),t=typiskM(L),over=L.filter(x=>delMin(x)>=120).length,dt=x=>fmt(x.s,{day:'numeric',month:'long',year:'numeric'}),n=sifO.a.endsWith('-01')&&helMnd({fra:sifO.a,til:pluss(mndFlytt(sifO.a.slice(0,7),1)+'-01',-1)})&&sifO.b.slice(0,7)===sifO.a.slice(0,7)?`In ${fmt(from(sifO.a),{month:'long',year:'numeric'})}`:sifO.n;
  return kpi([['history','bl','Sessions',nf(L.length),'',n],['timer','or','The longest',dur(delMin(l)),'',dt(l)],['clock','li','Usual length',t?dur(t):'–','','The one in the middle'],['trending-up','gr','Over two hours',nf(over),'',over?`${Math.round(over/L.length*100)}% of the sessions`:'None of them']]);
};
const SIFDO={sifalt:h=>{if(h==='clips'){sifK=null;oqMer=0}else sifO=null;draw()}};
