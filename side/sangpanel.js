/* Music, Songs: sangen åpnet ved siden av. Coveret åpner panelet, navnet går til siden, og raden spiller som før. Utseendet er det samme som i Library (.bpv i stil.css). Settes inn foran start.js av build.py. */
let spSang='',spListe=[],spRull=null;const spId=s=>JSON.stringify([s.t,s.a,s.al||'']),spSmal=()=>matchMedia('(max-width:760px)').matches;
// Coveret er en egen knapp på raden. Ikonet av et panel kommer når du peker på det.
const spBilde=s=>s.a?`<button class="spcv" data-do="spapne" data-id="${esc(spId(s))}" aria-label="Show details for ${esc(s.t)}" title="Show details" aria-expanded="${spSang===spId(s)}">${omsl(s.a,s.al)}<i>${ic('panel-right')}</i></button>`:omsl(s.a,s.al);
// Tallene gjelder alt du har hørt, som på siden for sangen, også når listen viser én måned.
function sangpanel(){
  const[t,a,al]=JSON.parse(spSang),ar=sjNokkel(a),lik=likN(t),I=msAlle().filter(x=>x.ar===ar&&likN(x.t)===lik);if(!I.length)return'';
  const x={t,a,al:al||I.findLast(q=>q.al)?.al||''},H=I.filter(q=>q.m>=MSFULL),D=new Map,U=Array(12).fill(0);for(const q of H){D.set(q.k,(D.get(q.k)||0)+1);const u=Math.floor(-until(q.k)/7);if(u>=0&&u<12)U[11-u]++}
  const mest=rank(D)[0]?.[1]||0,topp=Math.max(...U),spill=rank(msImens(I).G).filter(([,s])=>s>=60).slice(0,3),pil=(d,k,n)=>`<button class="bt ikon" data-do="spbla" data-id="${d}" aria-label="${n}" title="${n}" ${spListe.length<2?'disabled':''}>${ic(k)}</button>`;
  const T=[[H.length?nf(H.length):'None',H.length===1?'play':'plays'],[msTid(add(I.map(q=>q.m))),'listened'],[muDato(I[0].k),'first heard'],...(mest>1?[[nf(mest),'most in a day']]:[])];
  return`<aside class="bpn spn" aria-label="${esc(t)}"><button class="bt bptb" data-do="splukk">${ic('arrow-left')}Songs</button><div class="bpb">${omsl(a,x.al,'spst')}</div><div class="bpc"><div class="bph"><h2 class="el" title="${esc(t)}">${esc(t)}</h2>${pil(-1,'chevron-left','Previous song')}${pil(1,'chevron-right','Next song')}<button class="bt ikon" data-do="splukk" aria-label="Close" title="Close">${ic('x')}</button></div><p class="m el">${artLenke(a)}</p><div class="bpk">${lstKan()?`<button class="bt spb" data-do="lstsang" data-id="${lstData(x)}">${lstIk(x)}Play</button>`:''}<a class="bt" href="${sangAdr(a,t)}">Open</a></div><div class="bpt">${T.map(([v,n])=>`<div><b>${v}</b><span class="m">${n}</span></div>`).join('')}</div>${topp?`<div class="bpg"><h3>Last 12 weeks<span class="m">Top week: ${fl(topp,'play')}</span></h3>${spark(U,'var(--acc)')}</div>`:''}${spill.length?`<div class="spim"><h3>Heard most in</h3>${spill.map(([n,s])=>`<div>${ico(n)}<span class="el">${tilSpill(n)}</span><span class="m">${msTid(s)}</span></div>`).join('')}</div>`:''}</div></aside>`;
}
// Listen med panelet ved siden av. R er sangene i den rekkefølgen de står, og pilene følger den.
function spMed(liste,R){spListe=R.filter(s=>s.a).map(spId);const p=spSang?sangpanel():'';if(!p){spSang='';return liste}return`<div class="bpv spv"><div class="bpi">${liste}</div>${p}</div>`}
const spKnapp=id=>[...document.querySelectorAll('.spcv')].find(k=>k.dataset.id===id);
// I et smalt vindu ligger panelet over listen. Da starter det øverst, og listen står der den sto når du går tilbake.
const spApne=id=>{if(spSang===id)return spLukk();const m=faRuller();if(!spSang)spRull=spSmal()?m.scrollTop:null;spSang=id;draw();if(spSmal())m.scrollTo({top:0,behavior:'instant'})};
function spLukk(){const id=spSang;if(!id)return;spSang='';draw();if(spRull!==null&&spSmal())faRuller().scrollTo({top:spRull,behavior:'instant'});spRull=null;spKnapp(id)?.focus({preventScroll:true})}
const spBla=d=>{const n=spListe.length;if(n<2)return;const i=spListe.indexOf(spSang);spSang=spListe[i<0?0:(i+ +d+n)%n];draw();document.querySelector(`.spn [data-do=spbla][data-id="${d}"]`)?.focus({preventScroll:true});if(!spSmal())spKnapp(spSang)?.scrollIntoView({block:'nearest',behavior:'instant'})};
document.addEventListener('keydown',e=>{if(!spSang||!document.querySelector('.spn')||$('smeny')||$('dlg').open||vApen||e.target.closest?.('#top'))return;
  if(e.key==='Escape'){e.preventDefault();spLukk()}else if(e.target.closest?.('.spn')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();spBla(e.key==='ArrowLeft'?-1:1)}});
Object.assign(ARDO,{spapne:spApne,splukk:spLukk,spbla:spBla});
