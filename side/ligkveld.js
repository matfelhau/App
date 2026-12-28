/* League: de lengste spillkveldene, nederst i Own record. En kveld er den samme som på siden for en økt, etter kveldFor(). Settes inn foran start.js av build.py. */
let lkvMinne={n:'',L:[]};
// Alle kveldene, lengst først: {k: dagen den begynte, m: minutter, G: spillene, mest først}. Kvelder som er over, regnes ikke ut igjen før en økt er endret.
function lgKvelder(){
  const ok=lgOk(false),nå=key(Date.now()-5*36e5),S=gameSess(),n=[store.sess.length,S.length,Math.round(add(S.filter(x=>key(x.s)<nå).map(x=>x.m))),nå,[...skjulteNavn()].join()].join('|'),lag=k=>{const E=kveldFor(k).filter(x=>ok(x.n));return E.length?{k,m:Math.floor(add(E.map(x=>x.m))+1e-6),G:perSpill(E).map(g=>g[0])}:null};
  if(lkvMinne.n!==n||lkvMinne.s!==store)lkvMinne={n,s:store,L:[...new Set(S.map(x=>key(x.s)))].filter(k=>k<nå).map(lag).filter(Boolean)};
  const i=lag(nå);return[...lkvMinne.L,...(i?[{...i,na:true}]:[])].sort((a,b)=>b.m-a.m||a.k.localeCompare(b.k));
}
const lkvDato=(k,kort)=>fmt(from(k),{weekday:kort?'short':'long',day:'numeric',month:kort?'short':'long',...(k.startsWith(iAar())?{}:{year:'numeric'})}).replace(',','');
function lgKveldDel(){
  const L=lgKvelder();if(!L.length)return'';const l={app:false},nr=L.findIndex(x=>x.na),i=L[nr],topp=L[0].m||1,na=i&&!!(playing()||aapentSpill()),R=L.slice(3,10).map((x,j)=>[x,j+4]);if(nr>=10)R.push([i,nr+1]);
  const under=nr>0&&nr<30?`${dur(L[nr-1].m-i.m+1)} more tonight takes number ${nf(nr)}`:nr===0&&L.length>1?'Tonight is the longest so far':'';
  return`<section>${hdr(L.length>=10?'Longest game nights':'Longest nights',under,na?tag('Playing now','gr'):'')}<div class="lnp">${L.slice(0,3).map((x,j)=>`<button data-do="kveldgaa" data-id="${x.k}" style="--k:${spillfarge(x.G[0])}">${lgBilde(l,x.G[0])}<em>${j+1}</em><span><b>${dur(x.m)}</b><span>${x.na?'Tonight':lkvDato(x.k)}</span><span class="el">${x.G.length>1?'Mostly ':''}${esc(vis(x.G[0]))}</span></span></button>`).join('')}</div>${R.length?`<div class="lnr">${R.map(([x,j])=>`<button data-do="kveldgaa" data-id="${x.k}"${x.na?' class="na"':''}><em>${nf(j)}</em><span>${x.na?'Tonight':lkvDato(x.k,1)}</span><i><u style="width:${Math.max(1,x.m/topp*100)}%"></u></i><span class="sg">${x.G.slice(0,4).map(g=>ico(g)).join('')}</span><b>${dur(x.m)}</b></button>`).join('')}</div>`:''}</section>`;
}
