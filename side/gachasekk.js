/* Gacha: alt du har i sekken, når du trykker på et spill i Saved up (ga-sekken A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Tingene er e.type 'ting' fra sekken i spillet: {id, spill, k: navnet, d: {v}, kl}, og bare når navnet er lest. Det andre spillet kaller penger, som Credits og Mora, er e.type 'valuta' og er med her.
const GSKVIS=12;let gskL=new Map,gskAapen='',gskAlle=false;
function gskTa(L){
  const M=new Map;for(const e of Array.isArray(L)?L:[])if(erObj(e)&&(e.type==='ting'||e.type==='valuta'&&!(has(GBHVAL,e.spill)&&GBHVAL[e.spill][0]===e.k))&&erObj(e.d)&&typeof e.spill==='string'&&typeof e.k==='string'&&e.k.trim()&&Number.isInteger(e.d.v)&&e.d.v>=0&&Number.isFinite(e.kl)&&e.kl<=Date.now()+6e4){const k=e.spill+'|'+likt(e.k);(M.get(k)||M.set(k,[]).get(k)).push({id:String(e.id),spill:e.spill,navn:e.k,v:e.d.v,kl:e.kl,ting:e.type==='ting'})}
  for(const A of M.values())A.sort((a,b)=>a.kl-b.kl);const a=JSON.stringify([...M]);if(a===JSON.stringify([...gskL]))return;gskL=M;if(page==='gacha')setTimeout(soft);
}
// Det du har nå, og forskjellen fra den første lesingen de siste 30 dagene. Ble det bare lest én gang, er forskjellen ukjent.
function gskTing(n){
  const fra=+dayAt(GBHDAGER),ut=[];for(const A of gskL.values()){if(!gsSamme(A[0].spill,n)||laVenter(A[0].spill)||laVenter(n))continue;
    const S=[...new Map(A.map(e=>[e.id,e])).values()].sort((a,b)=>a.kl-b.kl),e=S.at(-1),f=S.find(x=>x.kl>=fra);ut.push({ting:e.ting,navn:e.navn,v:e.v,endret:f&&f!==e?e.v-f.v:null})}
  return ut.sort((a,b)=>a.navn.localeCompare(b.navn));
}
function gskDel(n){
  const T=gskTing(n);if(!T.length)return'';const sr=KGVS.test(n);if(sr){for(const x of T)tkTrengs.add(kgvNk(x.navn));setTimeout(tkHent)}
  return`<div class="gskx" id="gskx" role="group" aria-label="What you have in ${esc(vis(n))}"><ul>${(gskAlle?T:T.slice(0,GSKVIS)).map(x=>`<li>${sr?tkIkon(kgvNk(x.navn)):''}<div><b>${nf(x.v)}</b><span class="m">${esc(x.navn)}</span></div>${x.endret===null?'':`<span class="m">${gbhFortegn(x.endret)}</span>`}</li>`).join('')}</ul>${T.length>GSKVIS?`<button class="bt" data-do="gskalle">${gskAlle?'Show fewer':`Show all ${nf(T.length)}`}</button>`:''}</div>`;
}
const GSKDO={
  gskaapne:n=>{gskAapen=gskAapen===n?'':n;gskAlle=false;draw();[...document.querySelectorAll('.gskk')].find(e=>e.closest('li').dataset.gbh===n)?.focus({preventScroll:true});if(gskAapen)$('gskx')?.scrollIntoView({block:'nearest',behavior:glRolig()?'auto':'smooth'})},
  gskalle:()=>{gskAlle=!gskAlle;draw();document.querySelector('[data-do=gskalle]')?.focus({preventScroll:true})}};
