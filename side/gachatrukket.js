/* Gacha: de nyeste karakterene du har trukket (ga-trukket A, valgt av Mathias 2.1.2027). En egen del under kortene, som ikke vet noe om dem. Settes inn foran start.js av build.py. */
// Bare trekk MAYA har sett på trekkskjermen: spillets egen liste over trekk, med navnet og dagen. Har spillet vist at du hadde karakteren før det, er den ikke ny.
const GTRMAKS=5;
function gtrL(){
  const S=new Map,M=new Map,mitt=s=>{if(!S.has(s))S.set(s,gqSpill().find(n=>gsSamme(n,s))||'');return S.get(s)};
  // Femstjernene i listen over trekk, også i spill der hver rad ikke leses for seg.
  const K=[...geL.filter(e=>e.type==='kast'),...gtbAlle().filter(x=>x.slag==='karakter'&&x.dag).map(x=>({id:x.e.id,t:x.e.t,kl:x.e.kl,spill:x.spill,type:'kast',k:x.navn,d:{slag:'karakter',dag:x.dag,kl:x.kl}}))];
  for(const e of K){const k=e.spill+'|'+gkLik(e.k),x=M.get(k),t=e.d.dag+(e.d.kl||'');if(!x||t<x.naar||t===x.naar&&e.kl<x.e.kl)M.set(k,{k,naar:t,e})}
  for(const e of geL){if(e.type==='kast'||e.type==='samling'||e.type==='trekkside')continue;const k=e.spill+'|'+geHvem(e),x=M.get(k);if(x&&(e.type==='fikk'&&pzErDag(e.d.dag)?e.d.dag<x.e.d.dag:key(e.kl)<x.e.d.dag))M.delete(k)}
  return[...M.values()].map(x=>({...x,g:mitt(x.e.spill)})).filter(x=>x.g).sort((a,b)=>b.naar.localeCompare(a.naar)||a.k.localeCompare(b.k)).slice(0,GTRMAKS);
}
// Antallet er for akkurat det trekket som står der.
const gtrAntall=({e})=>gtbAlle().find(x=>x.spill===e.spill&&gkLik(x.navn)===gkLik(e.k)&&x.dag===e.d.dag&&x.kl===e.d.kl)?.antall??null;
const gtrPerson=(g,k)=>(gkData(g)?.P||[]).find(p=>gkLik(p.navn)===gkLik(k))||{id:'',navn:k,element:''},gtrVideo=e=>typeof e.id==='string'&&Number.isFinite(e.t)&&OQL?.some(o=>o.id===e.id)?`${esc(e.id)}|${Math.round(e.t*10)/10}`:'';
const gtrDag=d=>{const u=until(d);return u>=0?'Today':u===-1?'Yesterday':fmt(from(d),{...SH,...(u>-300?{}:{year:'numeric'})})};
function gtrDel(){
  if(!own||demo)return'';const L=gtrL();if(!L.length)return'';if(!OQL&&L.some(x=>typeof x.e.id==='string'))setTimeout(oqLes);
  const sul=gtbDel(L.map(x=>({...x,antall:gtrAntall(x)})));if(sul)return sul;
  return`<section class="gtr" aria-label="New characters">${hdr('New characters','')}<ul>${L.map(({g,e})=>{
    const x=gtrPerson(g,e.k),v=gtrVideo(e);
    return`<li>${gkBilde(x,48)}<div><b class="el">${esc(x.navn)}</b><span class="m">${gtrDag(e.d.dag)}</span></div>${v?`<button class="bt ikon" data-do="oqfra" data-id="${v}" aria-label="Watch ${esc(x.navn)} in the recording">${ic('play')}</button>`:''}</li>`}).join('')}</ul></section>`;
}
