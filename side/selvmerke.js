/* Sessions: merkene kommer på øktene av seg selv når opptaket er lest sikkert, og Tag i Group by (ti-selvmerke B, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// x.ka=[når, merket MAYA leste] ligger på en økt MAYA har merket selv. Når er 0 etter at du har endret merket, og -1 etter Undo. Da røres økta aldri igjen. Økter du har merket selv, har ikke x.ka.
// store.kasett er den siste lesingen du har fått beskjed om. Beskjeden med Undo kommer når du er på Sessions, All.
// Et merke er sikkert når alt av økta som ble tatt opp, er lest ferdig, opptaket dekker minst halve økta, og det ikke ble lest et annet like viktig merke. Et sted må være lest i minst to kamper, for en kamp underveis sier ikke hva økta gikk til.
const SMKPAUSE=6e4;let smkFerdig=new Map,smkHenter=false,smkSist=0;
const smkOpptak=x=>{const k=khlSpill(x.n);return(OQL||[]).filter(o=>o.type==='okt'&&o.s<x.e&&o.s+o.l*1e3>x.s&&khlSpill(o.n)===k)};
const smkDekket=(x,O)=>{let sum=0,til=x.s;for(const o of[...O].sort((a,b)=>a.s-b.s)){const a=Math.max(til,o.s),b=Math.min(x.e,o.s+o.l*1e3);if(b>a){sum+=b-a;til=b}}return sum>=(x.e-x.s-add((x.b||[]).map(([a,b])=>b-a)))/2};
// Det sikre merket til en økt, eller ''. Merket er det første forslaget etter regelen i oktforslag.js.
function smkLest(x){
  const T=oforM.T?.get(x);if(!T)return'';const L=[...T].sort((a,b)=>a[1].r-b[1].r||b[1].ant-a[1].ant),[t,q]=L[0];
  return L[1]?.[1].r===q.r||q.r===OFORANG.sted&&q.ant<2?'':t;
}
// Har du rettet det samme merket til det samme to ganger på rad i spillet, brukes ditt med en gang. Tok du det bort begge gangene, settes det ikke av seg selv.
function smkHusket(n,t){const R=store.sess.filter(x=>x.n===n&&Array.isArray(x.ka)&&x.ka[0]===0&&x.ka[1]===t).slice(-2).map(x=>x.k||'');return R.length>1&&R[0]===R[1]?R[0]:t}
const smkVenter=()=>{oforAlle();return[...oforM.T?.keys()||[]].filter(x=>!x.k&&!x.ka&&!x.mnei&&!pagar(x)&&store.sess.includes(x)&&smkLest(x))};
// Kalles når tallene fra opptakene er lest (statvideo.js) og når All tegnes. Listen over hvilke opptak som er lest ferdig, hentes bare når en økt venter på et merke, høyst én gang i minuttet.
async function smkSe(){
  if(!own||demo||!loaded||smkHenter||playing())return;smkHenter=true;
  try{
    if(!OQL)await oqLes();const V=OQL?smkVenter():[];if(!V.length)return;
    if(V.some(x=>smkOpptak(x).some(o=>!smkFerdig.get(o.id)))&&Math.abs(Date.now()-smkSist)>SMKPAUSE){smkSist=Date.now();const st=store,L=JSON.parse(await desk.fs.readFile('lestkontroll:','utf8'));if(st!==store)return;if(Array.isArray(L))smkFerdig=new Map(L.filter(erObj).map(x=>[x.id,['ferdig','sjekk','tomt'].includes(x.st)]))}
    smkSett();
  }catch(e){if(!gone(e))console.warn(e)}finally{smkHenter=false}
}
// Alt som settes i samme runde, er én lesing og har samme tid.
function smkSett(){
  const nå=Math.max(Date.now(),(store.kasett||0)+1);let n=0;
  for(const x of smkVenter()){const O=smkOpptak(x);if(!O.length||!O.every(o=>smkFerdig.get(o.id))||!smkDekket(x,O))continue;const t=smkLest(x),m=smkHusket(x.n,t);if(!m)continue;x.k=merkerFor(x.n).find(y=>y.toLowerCase()===m.toLowerCase())||m;x.ka=[nå,t];n++}
  if(!n)return;save();if(page==='okter')soft();
}
const smkNye=()=>store.sess.filter(x=>Array.isArray(x.ka)&&x.ka[0]>(store.kasett||0));
// Står det alt en beskjed med Undo, venter denne til den er borte, så du ikke mister den.
function smkSi(){
  if(page!=='okter'||oktV!=='alle'||demo||undone||!$('msg').hidden||$('dlg').open)return;const N=smkNye();if(!N.length)return;const T=new Set(N.map(x=>x.ka[0])),e=N[0];store.kasett=Math.max(...T);dirty=true;
  undone=()=>{for(const x of store.sess)if(Array.isArray(x.ka)&&T.has(x.ka[0])){delete x.k;x.ka=[-1,x.ka[1]]}};save();endrHusk();say(N.length>1?`${nf(N.length)} sessions tagged`:`${vis(e.n)}, ${oaDagTekst(e)}, tagged ${e.k}`,true);
}
// Merket du velger selv, går foran for alltid.
const smkRettet=x=>{if(x?.ka)x.ka=[0,x.ka[1]]};
const smkTegnet=()=>setTimeout(()=>{smkSi();smkSe()});
setInterval(()=>{if(page==='okter'&&oktV==='alle'&&loaded&&!demo&&smkNye().length)smkSi()},3e3);
/* ---------- Tag i Group by ---------- */
// De uten merke står sist. To skrivemåter av det samme merket er én gruppe.
const SMKUTEN=' ',SMKIKON=8,smkNokkel=x=>x.k?x.k.toLowerCase():SMKUTEN,smkRekke=(a,b)=>(a[0]===SMKUTEN)-(b[0]===SMKUTEN)||delSum(b[1])-delSum(a[1]);
const smkGruppe=(g,Q)=>`<b class="el">${g===SMKUTEN?'No tag':esc(Q[0].k)}</b>`,smkIkoner=Q=>`<span class="smki" aria-hidden="true">${perSpill(Q).slice(0,SMKIKON).map(([n])=>ico(n)).join('')}</span>`;
// Merket i tabellen er en knapp, så det endres der det står.
const smkRute=x=>`<td class="m el smktd">${x.k?`<button class="el" data-do="merkvelg" data-id="${mid(x)}" title="${esc(x.k)}" aria-label="Change tag, ${esc(x.k)}, ${esc(vis(x.n))}, ${oaDagTekst(x)}">${esc(x.k)}</button>`:''}</td>`;
