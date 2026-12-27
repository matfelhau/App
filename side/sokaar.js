/* Mer i svarene i søket: vinneren av hver måned under et år, og bildene fra ett spill, fire om gangen. Settes inn etter soksvar.js av build.py. */
const TOPPSOK=/^(?:my )?(?:top(?: \d+)? games?|most played(?: games?)?)$/;
// Tolv ruter. En måned før målingen startet, eller som ikke er kommet, er tom.
function sqvAar(å){
  const idag=key(Date.now()),først=key(dayAt(Math.max(0,age())));
  return`<div class="sqva">${SVM.map((_,i)=>{const a=`${å}-${p2(i+1)}-01`,b=key(new Date(+å,i+1,0)),navn=fmt(from(a),{month:'long'}),ute=a>idag||b<først;
    const v=ute?null:rank(group(dagerSiden(a<først?først:a),dagerSiden(b>idag?idag:b),'c:Spill','a')).find(g=>g[1]>=1&&svSpill(g[0]));
    return`<div class="${v?'':'tom'}" data-tip="${esc(`${navn}\t${v?`${vis(v[0])}, ${dur(v[1])}`:a>idag?'Not yet':ute?'Not tracked':'No games'}`)}"><span class="m">${navn.slice(0,3)}</span>${v?ico(v[0]):'<i></i>'}</div>`}).join('')}</div>`;
}
// «valheim pictures» viser de nyeste først. sqvFra er det første bildet som vises, og begynner på nytt når ordet endres.
let sqvFra=0,sqvOrd='';const SQVN=4;
function sqvBilder(q){
  const o=/^(.+?)\s+(?:pictures?|screenshots?|photos?)$/.exec(q);if(!own||!o)return null;if(sqvOrd!==q){sqvOrd=q;sqvFra=0}const s=o[1];
  if(!SB){const n=svNavn(s);if(!n)return null;if(!playing())hentSkjerm().then(()=>SB&&q0()===q&&find());return{h:`Pictures from ${esc(vis(n))}`,stor:playing()?'Not while you play':'Looking',ved:playing()?'MAYA looks for new pictures when the game is closed':'Finding your pictures',fig:'',H:[]}}
  const L=sbListe().L.filter(x=>!['Other','Steam'].includes(x.n)),N=[...new Set(L.map(x=>x.n))],k=s.replace(/\s+/g,''),kjent=svNavn(s),n=N.find(n=>n.toLowerCase()===s)||kjent&&N.find(n=>likt(n)===likt(vis(kjent)))||N.find(n=>n.toLowerCase().startsWith(s))||N.find(n=>s.length>2&&n.toLowerCase().includes(s))||N.find(n=>k.length>1&&forbokst(n).startsWith(k));
  if(!n)return kjent?{h:`Pictures from ${esc(vis(kjent))}`,stor:'None yet',ved:'They show up here when you take one in the game',fig:'',H:[]}:null;
  const P=L.filter(x=>x.n===n);sqvFra=Math.max(0,Math.min(sqvFra,Math.floor((P.length-1)/SQVN)*SQVN));const V=P.slice(sqvFra,sqvFra+SQVN),bla=d=>()=>{sqvFra+=d*SQVN;sokI=0;find();$('q').focus()};
  const B=V.map(x=>[`<span class="sbk" data-sb="${x.id}"><i>${ic(x.sky?'globe':'image')}</i></span>`,x.navn||fmt(x.t,{day:'numeric',month:'short',year:'numeric'}),'',()=>sbAapne(x.id)]);
  const R=[...(sqvFra+SQVN<P.length?[[`<span class="sy">${ic('chevron-right')}</span>`,'Older pictures','',bla(1),{bli:true}]]:[]),...(sqvFra?[[`<span class="sy">${ic('chevron-left')}</span>`,'Newer pictures','',bla(-1),{bli:true}]]:[]),svRad('image','See all in Screenshots',()=>{sfane='bilder';sbBare='';sbSpill=n;location.hash==='#spill'?draw():location.hash='spill'})];
  return{h:`Pictures from ${esc(n)}`,stor:fl(P.length,'picture'),ved:P.length>SQVN?`${sqvFra+1} to ${sqvFra+V.length}`:'',fig:'',H:[...B,...R],G:[['',B,'sqvb'],['',R]]};
}
// Småbildene hentes slik som på Screenshots, og aldri mens et spill er foran.
function sqvHent(){const E=$('hits').querySelectorAll('[data-sb]');if(!E.length)return;for(const e of E){e.synes=true;sbHent(e)}sbKjor()}
