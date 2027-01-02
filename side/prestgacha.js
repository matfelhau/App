/* Achievements fra gacha-spillene, som MAYA har lest i dine egne ferdige opptak (ar-gachafunn A, ja fra Mathias 2.1.2027). Vises på Newest og Wall. Settes inn foran start.js av build.py. */
// Listen kommer ferdig fra program/src/gachafunn.js. Bare navn som er avgjort er med, de andre spørres det om på «Is everything read right?». Den ligger ved siden av PR, så ingen av tallene fra Steam endres, og ingenting sier hvor mange som mangler.
let pgL=[],pgNr=0;const pgGyldig=x=>erObj(x)&&typeof x.n==='string'&&typeof x.navn==='string'&&!!x.navn&&Number.isFinite(x.kl);
async function pgLes(){
  if(!own||demo)return;const nr=++pgNr,st=store;let L;try{L=JSON.parse(await desk.fs.readFile('gachafunn:','utf8'))}catch{return}if(nr!==pgNr||st!==store||!Array.isArray(L))return;
  const før=JSON.stringify(pgL);pgL=L.filter(pgGyldig);if(page==='prest'&&JSON.stringify(pgL)!==før)soft();
}
// I den samme formen som pqData(), så kortene, veggen og boksen er de samme. Id-en er gf og spillet. Et spill som har prestasjoner fra Steam, bruker dem, ellers sto de samme to ganger.
function pgData(){
  const S=nSkjult(),M=new Map,G=[],L=[];if(!own||demo)return{G,L};
  for(const a of pgL){if(laVenter(a.n)||laVenter(a.spill))continue;const x=medNavn(a.n);if(S(x.n)||S(x.m||x.n)||S(a.n)||prHar(PR?.[prId(x)]))continue;M.has(x.id)?M.get(x.id)[1].push(a):M.set(x.id,[x,[a]])}
  for(const[i,[x,A]]of M){const g={gacha:1,t:0,p:A.map(a=>[a.navn,a.kl/1e3]),s:A.map(a=>[a.navn,a.navn,typeof a.besk==='string'?a.besk:'',0,'']),n:[],tall:[],h:[]},id='gf'+i;G.push({x,g,id,n:A.length,av:A.length});for(const o of prFaatt(g))L.push({x,o,id,k:key(o.t),gacha:1})}
  return{G,L:L.sort((a,b)=>b.o.t-a.o.t)};
}
const pgHar=()=>pgL.length>0&&pgData().G.length>0;
// Newest viser alle etter tid.
const pgMed=Q=>{const P=pgData();return P.G.length?{G:[...Q.G,...P.G],L:[...Q.L,...P.L].sort((a,b)=>b.o.t-a.o.t)}:Q};
// Spillet og prestasjonene bak en id, enten de er fra Steam eller fra opptakene.
const pqEn=(id,B)=>{if(id.startsWith('gf'))return pgData().G.find(q=>q.id===id)||null;const x=(B||prSpill(bibliotek())).get(id),g=PR?.[id];return x&&g?{x,g,id}:null};
// Prestasjonen har ikke noe eget ikon, så spillets står der.
const pgIkon=x=>`<i class="pri pgik">${spillIko(x)}</i>`,pviIkon=q=>q.gacha?pgIkon(q.x):prIkon(q.o);
addEventListener('hashchange',()=>{if(location.hash==='#prest')pgLes()});
