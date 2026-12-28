/* «Star Rail stats» på siden for et spill: tallene som er lest fra opptakene. Settes inn foran start.js av build.py. */
// statVideoKort(spill) i side/statvideo.js gir null, eller {navn (hele overskriften), til, kolonner:[{navn, rader:[{navn, verdi, sub, stjerne, til}], kort:[{navn, ikon, verdi, til}], mer:{navn, til}}]}. til er adressen på Stats.
// En rad med sub viser navnet først og verdien til høyre. En rad uten sub viser verdien først og navnet under, som en rekord.
const svdTil=t=>typeof t==='string'&&/^#?[\w%/.~!*'()+:-]{1,400}$/.test(t)&&!/^javascript:/i.test(t)?(t[0]==='#'?t:'#'+t):'',svdLenke=(t,kl,inn)=>{const h=svdTil(t);return h?`<a class="${kl}" href="${esc(h)}">${inn}</a>`:`<div class="${kl}">${inn}</div>`};
const svdRad=r=>svdLenke(r.til,'svrad'+(r.sub?'':' svrek'),r.sub?`<b>${esc(r.navn)}</b><span class="svv">${r.stjerne?ic('star'):''}${esc(r.verdi)}</span><span class="m">${esc(r.sub)}</span>`:`<b>${esc(r.verdi)}</b><span class="m">${esc(r.navn)}</span>`);
const svdKort=k=>svdLenke(k.til,'svkort',`<span class="svbi">${/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(k.ikon||'')?`<img src="${k.ikon}" alt="">`:esc([...String(k.navn)][0]||'')}</span><b>${esc(k.navn)}</b><span class="m">${esc(k.verdi)}</span>`);
function svdDel(x){
  if(typeof statVideoKort!=='function'||skjultX(x))return'';let D=null;try{D=statVideoKort(x.m||x.n)}catch(e){console.warn(e)}const K=(D?.kolonner||[]).filter(k=>k.rader?.length||k.kort?.length).slice(0,3);if(!K.length)return'';
  const alt=svdTil(D.til||'');return`<section class="svdel">${hdr(esc(D.navn),'',alt?`<a class="lnk" href="${esc(alt)}">Open all stats</a>`:'')}<div class="svkol">${K.map(k=>`<div><h3>${esc(k.navn)}</h3>${k.rader?.length?k.rader.slice(0,4).map(svdRad).join(''):''}${k.kort?.length?`<div class="svko">${k.kort.slice(0,3).map(svdKort).join('')}</div>`:''}${k.mer?svdLenke(k.mer.til,'lnk svmer',esc(k.mer.navn)):''}</div>`).join('')}</div></section>`;
}
