/* Stats, Star Rail, Compare: Light Cone og relics til to karakterer ved siden av hverandre, under tallene (st-smlbygg, A). Settes inn foran start.js av build.py. */
// Tallene og ikonene er de samme som på siden til hver karakter (karbygg.js). Det som ikke er lest for noen av dem, har ingen rad.
const smgFinn=(n,id)=>n==='Honkai: Star Rail'?svData(n)?.P.find(x=>x.id===id)?.bygg||null:null;
const smgRute=(k,stor,linje)=>`<span role="cell" class="smgc">${kabgIkon(k)||'<span class="tkik"></span>'}<span><b>${esc(stor)}</b><span class="m">${esc(linje)}</span></span></span>`,smgTom='<span role="cell" class="smgc m">Not recorded</span>';
const smgLys=b=>b?.vaapen?.navn?smgRute('sr|lys|'+kabgBokst(b.vaapen.navn),b.vaapen.navn,`Level ${nf(b.vaapen.niva)}`):'';
const smgRelikk=(b,p)=>{const r=b?.relics?.[p];if(!r)return'';const[n,v]=kabgEgen(r.hoved);return smgRute('sr|relikk|'+kabgBokst(r.navn),v,`${n}, +${nf(r.niva)}`)};
function smgDel(n,a,b){
  const A=smgFinn(n,a),B=smgFinn(n,b),R=[['Light Cone',smgLys(A),smgLys(B)],...KABGPLASS.map(p=>[p,smgRelikk(A,p),smgRelikk(B,p)])].filter(r=>r[1]||r[2]);if(!R.length)return'';
  return`<section class="smgd"><div role="table" aria-label="Gear"><div role="row" class="smgh"><h2 role="columnheader">Gear</h2>${[a,b].map(id=>`<span role="columnheader">${svBilde(id)}<b>${esc(svFolk(id))}</b></span>`).join('')}</div>${R.map(([t,x,y])=>`<div role="row"><span role="rowheader">${esc(t)}</span>${x||smgTom}${y||smgTom}</div>`).join('')}</div></section>`;
}
