/* Sessions, Month: karakteren du brukte mest hver dag, og hvem du brukte mest i måneden, når ett gacha-spill er valgt (ti-folkmnd A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Bare kamper MAYA har lest i opptakene, og bare de i øktene som vises. En dag uten lest kamp beholder ikonet til spillet.
const OFMMAKS=6;
// Kampene i spillet: {s: når, F: karakterene som var med, [id, navn, bilde(punkter), siden]}. Star Rail har sin egen leser, de andre ligger i gkData.
function ofmKamper(n){
  if(!own||demo||skjultSpill(n))return[];const sr=svData(n),D=sr||gkData(n);if(!D?.K?.length)return[];
  const M=new Map,P=x=>{const id=sr?x:x.id;if(!M.has(id))M.set(id,{id,navn:sr?svFolk(id):x.navn,bilde:p=>sr?svBilde(id,p):gkBilde(x,p),gaa:svAdr(D.n,'characters',id)});return M.get(id)};
  return D.K.map(k=>({s:k.s,F:k.folk.map(P).filter(x=>x.navn)})).filter(k=>k.F.length);
}
// Mest først, og like mange etter navnet, så rekken aldri bytter av seg selv.
const ofmTell=K=>{const M=new Map;for(const k of K)for(const x of k.F)M.set(x,(M.get(x)||0)+1);return[...M].map(([x,c])=>({x,c})).sort((a,b)=>b.c-a.c||a.x.navn.localeCompare(b.x.navn))};
// V er øktene som vises. Svaret er {D: dag til karakterene, L: hele måneden}, eller null når det ikke er noe å vise.
function ofmMnd(V){
  const n=valgteS.length===1?valgteS[0]:'';if(!n||!V.length)return null;
  const T=delTid(),m=t=>{const d=new Date(t);return d.getHours()*60+d.getMinutes()},K=ofmKamper(n).filter(k=>V.some(x=>k.s>=x.s-6e4&&k.s<=x.e+6e4&&(!T||m(k.s)>=T[0]&&m(k.s)<T[1])));if(!K.length)return null;
  const D=new Map;for(const k of K){const d=tidDato(k.s);D.has(d)||D.set(d,[]);D.get(d).push(k)}return{D:new Map([...D].map(([d,K])=>[d,ofmTell(K)])),L:ofmTell(K)};
}
const ofmKA=c=>fl(c,'fight');
// Ansiktet på ruta. Det åpner karakteren, resten av ruta åpner dagen.
const ofmRute=T=>`<i class="okti ofmi" data-ofm="${esc(T[0].x.gaa)}">${T[0].x.bilde(36)}</i>`;
const ofmTips=T=>T.slice(0,5).map(({x,c})=>`\n${esc(x.navn)}\t${ofmKA(c)}`).join('');
const ofmListe=L=>`<div class="ofml">${L.slice(0,OFMMAKS).map(({x,c})=>`<a href="#${esc(x.gaa)}">${x.bilde(30)}<b class="el">${esc(x.navn)}</b><span class="m">${ofmKA(c)}</span></a>`).join('')}</div>`;
document.addEventListener('click',e=>{const k=!e.button&&!e.defaultPrevented&&e.target.closest?.('#view [data-ofm]');if(!k)return;e.preventDefault();e.stopImmediatePropagation();tittBort();location.hash=k.dataset.ofm},true);
