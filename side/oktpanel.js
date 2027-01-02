/* Sessions: innholdet i sidepanelet for én økt. Tallene, linjen med pausene, sangene, prestasjonene og bildene, høyst fem deler. Resten ligger på siden for økta. Settes inn foran start.js av build.py. */
// En del uten noe å vise, kommer ikke med. Pauser under ett minutt telles ikke, og de synes ikke på linjen.
const opnPauser=x=>(Array.isArray(x.b)?x.b:[]).filter(p=>p[1]-p[0]>=6e4),opnSlutt=x=>pagar(x)?Date.now():x.e;
function opnLinje(x){
  const a=x.s,b=Math.max(a+6e4,opnSlutt(x)),P=opnPauser(x),B=[];let fra=a;for(const[p,q]of P){if(p>fra)B.push([fra,p]);fra=Math.max(fra,q)}if(b>fra)B.push([fra,b]);
  return`<div class="opnl" role="img" aria-label="${P.length?fl(P.length,'break'):'No breaks'}">${B.map(([p,q])=>`<i style="left:${((p-a)/(b-a)*100).toFixed(2)}%;width:${((q-p)/(b-a)*100).toFixed(2)}%" data-tip="${klok(p)} to ${q===b&&pagar(x)?'now':klok(q)}\t${dur((q-p)/6e4)}"></i>`).join('')}</div>`;
}
// Den samme sangen flere ganger er én rad. Den du hørte flest ganger, står først.
function opnSanger(x){
  const G=new Map;for(const[i]of moPar(x))if(store.sanger?.[i])G.set(i,(G.get(i)||0)+1);
  return[...G].sort((a,b)=>b[1]-a[1]).map(([i,n])=>{const[t,a,,al]=store.sanger[i];return{t,a,al,n}});
}
// Hver rad er [tallet, det som står under, verdien og formen når panelet bytter økt og tallene teller].
function opnTall(x){
  const t=eoTall(x),P=opnPauser(x).length,m=foer(x.n)+add(Object.values(store.days).map(d=>has(d.a||{},x.n)?d.a[x.n]:0)),alt=fsT(m);
  return[[dur(x.m),'played',`tid|${x.m}|tid`],...(P?[[nf(P),P===1?'break':'breaks',`pauser|${P}|tall`]]:[]),...(t.E.length>1?[[plass(t.plassen),`longest of ${nf(t.E.length)}`]]:[]),...(alt===dur(x.m)?[]:[[alt,'all time',`alt|${m}|tid`]])];
}
function opnInnhold(x){
  const S=opnSanger(x),P=eoPrest(x),B=own?eoBilder(x):[],flere=(n,vist)=>n>vist?`<span class="m">${nf(n)} in all</span>`:'';
  return`<div class="bpt">${opnTall(x).map(([v,t,s])=>`<div><b${s?` data-siltall="${s}"`:''}>${v}</b><span class="m">${t}</span></div>`).join('')}</div><div class="bpg opnd"><h3>${pagar(x)?`${klok(x.s)} to now`:tidFelt(x,true)}</h3>${opnLinje(x)}</div>`
    +(S.length?`<div class="bpg opnd"><h3>Songs${flere(S.length,3)}</h3>${S.slice(0,3).map(s=>`<a class="opnr" href="${artAdr(s.a)}" data-artist="${esc(s.a)}">${s.al?omsl(s.a,s.al,'app'):artBolge(sjNokkel(s.a),'app')}<span class="el" title="${esc(s.t)}">${esc(s.t)}</span><span class="m">${fl(s.n,'play')}</span></a>`).join('')}</div>`:'')
    +(P.length?`<div class="bpg opnd"><h3>Achievements${flere(P.length,3)}</h3>${P.slice(0,3).map(o=>`<div class="opnr">${prIkon(o)}<span class="el" title="${esc(o.n)}">${esc(o.n)}</span><span class="m">${klok(o.t)}</span></div>`).join('')}</div>`:'')
    +(B.length?`<div class="bpg opnd"><h3>Screenshots${flere(B.length,4)}</h3><div class="opnb">${B.slice(0,4).map(b=>`<button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" aria-label="Open the picture from ${klok(b.t)}"><i>${ic('image')}</i></button>`).join('')}</div></div>`:'');
}
/* ---------- Panelet ---------- */
// opnId er økta som er åpen, og opnV visningen den ble åpnet i. Går økta ut av lista, eller bytter du visning, er panelet borte.
let opnId='',opnV='',opnRekke=[];
const OPNVIS=['','mnd','alle'],opnRader=()=>[...document.querySelectorAll('#view :is(.okx,.oat tr)[data-okt]')],opnVelger=id=>`#view :is(.okx,.oat tr)[data-okt="${CSS.escape(id)}"]`;
const opnSynes=()=>!!opnId&&opnV===oktV,opnApen=id=>opnId===id&&opnV===oktV;
const OPAN=sipLag({valgt:()=>opnV===oktV?opnId:'',sett:id=>{if(rettV!==id)rettV='';opnId=id;opnV=oktV},rekke:()=>oktV==='alle'?opnRekke:opnRader().map(r=>r.dataset.okt),sperret:e=>e.target.id==='rett',aapen:()=>page==='okter'&&OPNVIS.includes(oktV),
  rad:opnVelger,fokus:id=>`${opnVelger(id)}:is(.okx),${opnVelger(id)} button`,
  trykk:{rad:'#view .oat tr[data-okt]',id:s=>s.dataset.okt,unntatt:e=>!!e.target.closest('a'),dobbel:id=>eoGaa(merkOkt(id))}});
// Slutten rettes i panelet når det er åpent, og i All åpnes det. Da står lista der den sto. I Weeks og Month uten panel rettes den på raden.
function opnRett(x){
  const id=oktId(x);if(page!=='okter'||!opnApen(id)&&oktV!=='alle')return false;rettV=id;if(opnApen(id))draw();else OPAN.apne(id);$('rett')?.focus({preventScroll:true});$('rett')?.select();return true;
}
// liste er visningen som HTML, og L øktene som er med i den.
function opnMed(liste,L){
  const x=opnV===oktV&&OPNVIS.includes(oktV)&&opnId?merkOkt(opnId):null;if(!x||!L.includes(x)){opnId='';return liste}
  const g=medNavn(x.n);VIST.set(g.id,g);if(own){hentSkjerm(3e5);SBV=eoBilder(x);SBB=sbBunker(SBV)}prSe(g);
  return OPAN.skall(liste,{id:opnId,navn:vis(x.n),tilbake:'Sessions',hva:'session',attr:`data-okt="${mid(x)}"`,bilde:spillBilde(g)?`<span class="bi" data-pic="${esc(g.id)}"></span>`:`<span class="bi uten" style="--t:${spillTone(g)}">${storIko(g)}</span>`,
    under:`${eoDagNavn(x)}, ${klok(x.s)} to ${pagar(x)?'now':klokE(x)}`,innhold:`<div class="bpk"><a class="bt" href="#${esc(eoAdr(x))}">Open session</a><button class="bt ikon" data-do="opnmer" aria-label="More" title="More">${ic('ellipsis')}</button></div>`+opnInnhold(x)});
}
// Mellomrom åpner og lukker, på raden du står på eller peker på. Pil opp og ned går til neste rad, og panelet følger med.
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||page!=='okter'||$('dlg').open)return;const t=e.target,i=t.matches?.('.okx,.oat tr[data-okt] button')?t.closest('[data-okt]'):null;
  if(e.key===' '){const r=i||(t===document.body||t.id==='main')&&opnRader().find(r=>r.matches(':hover'));if(r){e.preventDefault();OPAN.veksle(r.dataset.okt)}}
  else if(i&&e.key==='Enter'&&i.matches('.okx')){e.preventDefault();eoGaa(merkOkt(i.dataset.okt))}
  else if(i&&(e.key==='ArrowDown'||e.key==='ArrowUp')){const R=opnRader(),n=R[R.indexOf(i)+(e.key==='ArrowDown'?1:-1)];if(!n)return;e.preventDefault();const id=n.dataset.okt;if(OPAN.o.valgt())OPAN.apne(id);const r=document.querySelector(opnVelger(id));(r?.matches('.okx')?r:r?.querySelector('button'))?.focus()}
});
addEventListener('hashchange',()=>{if(page!=='okter'&&page!=='okt')opnId=''});
const OPNDO={opnmer:()=>{const x=merkOkt(opnId),r=trykket?.getBoundingClientRect?.()||{x:200,bottom:120};if(x)meny(oktValg(x),r.x,r.bottom+6)}};
