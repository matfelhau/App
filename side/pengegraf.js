/* Spending: timene i spillet måned for måned, med kjøpene over måneden de ble gjort. Står under spillet du har valgt i «Where it went». Settes inn foran start.js av build.py. */
// Måneder før MAYA telte, og de som ikke er kommet, står uten søyle og tall, så de ikke leses som null.
const KGMAKS=3;
function kgGraf(L,n){
  const KJ=L.filter(x=>x.n===n&&x.t!=='abo');if(!KJ.length)return'';
  const R=pzMaaneder(),fra=pzDag1().slice(0,7),nå=key(Date.now()).slice(0,7),T=new Map(R.map(k=>[k,0]));for(const k in store.days)if(T.has(k.slice(0,7)))T.set(k.slice(0,7),T.get(k.slice(0,7))+(store.days[k].a[n]||0));
  const maks=Math.max(60,...T.values()),navn=k=>fmt(from(k+'-01'),{month:'short'}),t=m=>m>=60?nf(Math.floor(visMin(m)/60))+' h':dur(m);
  return`<div class="kgr" role="group" aria-label="Hours and purchases in ${esc(vis(n))} in ${pzPer()}" style="--q:${spillfarge(n)}"><div>${R.map(k=>{const V=KJ.filter(x=>x.d.startsWith(k)).sort((a,b)=>a.d<b.d?1:-1),m=T.get(k),vet=k>=fra&&k<=nå,vist=V.length>KGMAKS?V.slice(0,KGMAKS-1):V,r=V.length-vist.length;
    return`<div class="kgm">${r?`<button class="kgk" data-do="pzmnd" data-id="${k}" aria-label="${r} more in ${pzMnd(k)}"><b>+${r}</b></button>`:''}${vist.map(x=>`<button class="kgk" data-do="pzendre" data-id="${esc(x.id)}" aria-label="${esc(`${x.p}, ${pzNaar(x.d)}, `)}${pzKr(x.b)}" data-tip="${esc(x.p)}\t${pzKr(x.b)}\n${pzNaar(x.d)}">${ic(PZT[x.t][1])}<b>${pzKr(x.b)}</b></button>`).join('')}<span class="kgt">${vet&&visMin(m)>=1?t(m):''}</span>${vet&&m>0?`<i style="height:${Math.max(2,m/maks*130).toFixed(0)}px"></i>`:''}<span class="m">${navn(k)}</span></div>`}).join('')}</div></div>`;
}
