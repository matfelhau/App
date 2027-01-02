/* Bildet på raden i bjella: spillet, karakteren eller det gratis spillet varselet handler om, og prisen på et tilbud. Settes inn foran start.js av build.py. */
// Bildene er de samme som på siden raden åpner. Er det ikke noe bilde, står ikonet som før, på en flate like stor, så tekstene står under hverandre.
const vbGratis=v=>/^gratis(epic|steam):/.test(v.id)?v.id.slice(6).split('+').slice(0,2):[],vbOnske=v=>v.t==='onske'?/^onske(?:ute)?(\d{1,10})$/.exec(v.id)?.[1]||'':'';
function vbBilde(v){
  const boks=(h,c='')=>`<span class="vbb ${c}" aria-hidden="true">${h}</span>`;
  if(own&&!demo){
    const G=vbGratis(v).filter(id=>bilde('gratis:'+id,()=>desk.fs.readFile('gratisbilde:'+id),1)),o=vbOnske(v);
    if(G.length)return boks(G.map(id=>`<i data-gratis="${esc(id)}"></i>`).join(''));
    if(o&&bilde('vare:'+o,()=>desk.fs.readFile('varebilde:'+o),1))return boks(`<i data-olnb="${esc(o)}"></i>`);
    if(v.t==='event'){const x=evlFinn(v.id.replace(/^event(?:v:)?/,'')),a=x&&evlAnsikt(x).find(a=>a.id&&svB[a.id]);if(a)return boks(svImg(a.id,x.g),'vbf')}
    if(v.n&&catOf(v.n)==='Spill'||v.n&&/^(slipp|event|oppd|energi|daglig)$/.test(v.t)){const x=medNavn(v.n);if(spillBilde(x)){VIST.set(x.id,x);return boks(`<i class="bi" data-pic="${esc(x.id)}"></i>`)}}
  }
  return boks(vIkon(v),'vbf');
}
// Et tilbud: den nye prisen i grønt, og den vanlige strøket under. Bare når prisen varselet gjaldt, fortsatt gjelder.
function vbPris(v){
  const s=/^onske\d/.test(v.id)&&vbOnske(v),x=s&&olnX(s),p=x?olnPris(x):null;if(p===null||!(x.f>p)||x.sa!==p)return null;
  return{T:p?`${x.n} is cheaper`:v.T,h:`<span class="vbp"><b><span class="vis0">Now </span>${olnKr(p)}</b><s class="m"><span class="vis0">Was </span>${olnKr(x.f)}</s></span>`};
}
// Kjøres når listen er tegnet.
function vbSett(){const P=$('vp');if(P.hidden)return;settBilder(P);olnBilder(P);for(const e of P.querySelectorAll('[data-gratis]'))olnBildeI(e,bilde('gratis:'+e.dataset.gratis,()=>desk.fs.readFile('gratisbilde:'+e.dataset.gratis),1))}
