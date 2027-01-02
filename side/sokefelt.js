/* ---------- Søk ---------- */
// hits er radene som kan velges, sokI den som er valgt, og sokVed er valgene for én av dem: {ikon, navn, H, sp}.
let hits=[],sokI=-1,sokVed=null,sokGml='';
const q0=()=>$('q').value.trim().toLowerCase();
// Det som vises: [overskrift, rader, form]. Et svar står alene, men et spill eller program som begynner på det du skrev, står over.
function sokDeler(q){
  if(sokVed)return{G:[['',sokVed.H.filter(h=>!q||(sokVed.alt?sosOrd(q)(sosTekst(h[1]+' '+h[4]?.to)):h[1].toLowerCase().includes(q)))]]};if(!q)return{G:tomtSok()};
  const M=toSok(q);if(M)return{kort:toSokKort(M),G:[['',[[sokSy('versus'),'See everything side by side','',toÅpne(M)]]]]};
  const K=skkTreff(q);if(K)return{G:[K,...nettOgSpor($('q').value.trim(),[])]};
  const KO=smkKoder(q),DG=!KO&&smkDaglig(q);if(DG)return{G:[DG,...nettOgSpor($('q').value.trim(),treff(q).map(([t,H])=>[t,t==='Songs'?H.slice(0,2):H]))]};const T=treff(q),A=KO||sokSvar(q),PL=planSok(q,A);if(PL&&!PL[4].etter)return{G:[['Plan',[PL]],...nettOgSpor($('q').value.trim(),T)]};const foran=q==='play'?'play':q;if(A){const F=T.filter(g=>['Your word','Games','Open'].includes(g[0])).map(([t,H])=>[t,H.filter(h=>t==='Your word'||!h[4]?.under&&begynner(foran,h[1])&&!(A.H.some(a=>a[1]===h[1]))).slice(0,3)]).filter(g=>g[1].length);return{A,F,G:[...(A.G||[[A.under||'',A.H]]),...(PL?[['Plan',[PL]]]:[]),...sosHeter(q,T,A.H)]}}
  const S=askSok($('q').value.trim(),T);if(S)return S;const V=smkTyper(q,T);return{valg:V.valg,G:V.G||nettOgSpor($('q').value.trim(),T)};
}
function sokRad(h,i,q){
  const[b,n,x,,o={}]=h,p=o.pluss;return`<button type="button" role="option" id="hit${i}" data-hit="${i}" aria-selected="${i===sokI}" class="${i===sokI?'on':''} ${o.mono?'mono':''} ${o.under?'undr':''} ${o.to?'to':''} ${o.hel?'hel':''} ${o.svar?'svr':''}">${b}<b class="el">${o.apne?`<span data-apne>${esc(n)}</span>`:esc(n)}${o.to?`<small class="m">${esc(o.to)}</small>`:''}</b>${x?`<span class="m s">${esc(x)}</span>`:''}${o.ekstra||''}${p?`<span class="svp" data-pluss="${i}" title="Pin to Shortcuts">${ic('plus')}</span>`:''}${i<9?`<span class="tall"><kbd>Alt</kbd><kbd>${i+1}</kbd></span>`:''}</button>`;
}
// Listene er de samme gjennom hele tegningen (bibBuf i ko.js).
function find(){medBuf(finnNaa)}let sokEnter='',sokHusket='';const sokNokkel=h=>h?h[1]+'\n'+(h[2]||'')+'\n'+(h[4]?.to||''):'';
// Tastene nederst gjelder raden som er valgt.
function sokTaster(){const v=hits[sokI];return v&&(q0()||sokVed)?`<p class="svt m">${sokVed?'<span><kbd>Esc</kbd>Back to the results</span>':`<span><kbd>Enter</kbd>${v[4]?.enter||sokEnter||'Open'}</span>${v[4]?.valg?'<span><kbd>Tab</kbd>More choices</span>':''}${hits.length>1?'<span><kbd>Alt</kbd>Show numbers</span>':''}`}</p>`:''}
// Det grå merket glir fra raden du var på til den du går til. Er det alt på vei, går det videre derfra. Plassen regnes i lista, så det følger med når den ruller.
const sokMerket=()=>{const H=$('hits'),e=H.querySelector('.sokpl')||H.querySelector('[data-hit].on');if(!e||H.hidden)return null;const r=e.getBoundingClientRect(),h=H.getBoundingClientRect();return r.width?{x:r.left-h.left+H.scrollLeft-H.clientLeft,y:r.top-h.top+H.scrollTop-H.clientTop,w:r.width,h:r.height}:null};
function sokGli(f){
  const H=$('hits');H.querySelector('.sokpl')?.remove();const n=f&&sokMerket();if(!n||Math.abs(f.x-n.x)+Math.abs(f.y-n.y)<1)return;const i=document.createElement('i');i.className='sokpl';i.setAttribute('aria-hidden','true');
  i.style.cssText=`left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;border-radius:${getComputedStyle(H.querySelector('[data-hit].on')).borderRadius}`;H.append(i);const bort=()=>i.remove();
  glSpill(i,[{translate:`${f.x-n.x}px ${f.y-n.y}px`,width:f.w+'px',height:f.h+'px'},{translate:'0 0',width:n.w+'px',height:n.h+'px'}],{duration:150}).finished.then(bort,bort);
}
// Flytter merket uten å lete på nytt.
function sokVelg(i){
  const fra=glRolig()?null:sokMerket();sokI=i;sokHusket=sokNokkel(hits[i]);for(const e of $('hits').querySelectorAll('[data-hit]')){const p=+e.dataset.hit===i;e.classList.toggle('on',p);e.setAttribute('aria-selected',p)}
  for(const e of $('hits').querySelectorAll('.amny'))e.classList.remove('amny');$('hits').querySelector('.svt')?.remove();$('hits').insertAdjacentHTML('beforeend',sokTaster());medBuf(soktVis);sokMerk();sokGli(fra);
}
function finnNaa(){
  if(askStaar())return;const q=q0(),D=sokDeler(q);hits=[...(D.F||[]),...D.G].flatMap(g=>g[1]);if(q!==sokGml){sokGml=q;sokHusket='';sokI=q&&!(D.A?.ingen&&!D.F.length)||sokVed?0:-1}
  // Kommer det nye rader til, følger merket raden du har gått til med tastene.
  else if(sokHusket&&sokI>=0&&sokNokkel(hits[sokI])!==sokHusket){const j=hits.findIndex(h=>sokNokkel(h)===sokHusket);if(j>=0)sokI=j}
  sokI=Math.min(sokI,hits.length-1);let i=0;
  const del=([t,H,f])=>H.length?(t?`<h6>${t}</h6>`:'')+(f?`<div class="${f}">`:'')+H.map(h=>sokRad(h,i++,q)).join('')+(f?'</div>':''):'',A=D.A;sokEnter=A?.enter&&!D.F?.length?A.enter:'';
  const ask=A?.ask;$('sf').classList.toggle('spm',!!ask);$('hits').hidden=!q&&document.activeElement!==$('q')&&!sokVed;$('hits').setAttribute('role','listbox');
  sokTegn((D.valg||'')+(D.kort||'')+(D.F||[]).map(del).join('')+(ask?askHtml(ask,del(D.G.shift())):A&&A.stor?`<div class="svar"><p class="m">${A.h}</p><p><b>${A.stor}</b><span class="m">${A.ved||''}</span></p>${A.fig}</div>`:'')+(D.G.map(del).join('')||(A?.stor?'':`<p class="m empty">${A?.tom||(!q||!sokVed?.H.length)&&sokVed?.tom||'No matches'}</p>`))+sokTaster(),q);
  askInn(ask);$('sfv').innerHTML=sokVed?`${sokVed.ikon}<b class="el">${esc(vis(sokVed.navn))}</b>`:'';$('sfv').hidden=!sokVed;sqvHent();soktVis();$('q').placeholder=sokVed?sokVed.sp||'What do you want to do?':'Search, or ask Maya';sokMerk();
}
// Bytter bare det som er nytt. En rad som sto der fra før, beholder ikonet sitt, så ingenting blinker mellom to bokstaver.
let sokSist0='';
function sokTegn(html,q){
  const H=$('hits'),ny=document.createElement('div');ny.innerHTML=html;const nokkel=e=>e.dataset.hit===undefined?'':e.innerHTML.replace(/<span class="tall">.*?<\/span>/,''),G=new Map;for(const e of H.querySelectorAll('[data-hit]'))if(e._k)G.set(e._k,e);
  for(const e of ny.querySelectorAll('[data-hit]')){const k=nokkel(e),g=G.get(k);if(!g){e._k=k;continue}G.delete(k);for(const a of ['id','data-hit','aria-selected','class'])g.setAttribute(a,e.getAttribute(a));const t=e.querySelector('.tall'),t0=g.querySelector('.tall');if(t&&t0)t0.replaceWith(t);else if(t)g.append(t);else t0?.remove();e.replaceWith(g)}
  H.replaceChildren(...ny.childNodes);if(q!==sokSist0){sokSist0=q;H.scrollTop=0}
}
const sokMerk=()=>{const o=$('q');document.activeElement===o&&hits[sokI]?o.setAttribute('aria-activedescendant','hit'+sokI):o.removeAttribute('aria-activedescendant')};
function sokFlytt(d){askNaa();if(!hits.length)return;sokI=(sokI+d+hits.length+(sokI<0&&d<0?1:0))%hits.length;sokVelg(sokI);$('hit'+sokI)?.scrollIntoView({block:'nearest'})}
// Valgene tar over listen. Esc går tilbake til treffene.
function sokInn(v){sokVed={...v,før:sokVed?.før??$('q').value,i:sokVed?.i??sokI};$('q').value='';sokGml='\0';$('q').focus();sokStort(true)}
function sokUt(){const{før,i}=sokVed;sokVed=null;$('q').value=før;sokGml=q0();sokI=i;sokHusket='';find();$('q').focus()}
// Det som bare regnes én gang, gjøres klart rett etter at søket er åpnet, litt om gangen, så den første bokstaven ikke må vente på det.
let sokVarmT=0;const SOKVARM=[()=>sosAlle(),()=>artTreff(()=>false),()=>SOKSIDER(),()=>sokInnst(),...salVarm],sokVarm=(i=0)=>{clearTimeout(sokVarmT);if(i<SOKVARM.length&&!playing())sokVarmT=setTimeout(()=>{if(!$('sf').classList.contains('stor'))return;medBuf(SOKVARM[i]);sokVarm(i+1)},i?15:60)};
/* Søket vokser ut av feltet du trykket på, og forslagene åpner seg under det. Det lukkes samme vei (Mathias valgte A 2.1.2027, an-sokk). */
// Når det lukkes, er feltet på plass i toppen med en gang, og en kopi av det store glir hjem dit. Kopien har de samme id-ene, for hele utseendet henger på dem, og den ligger etter det ekte feltet, så $ finner alltid det ekte.
// Uskarpheten bak synes først når laget er helt tett, men kostet over 100 ms per bilde uten skjermkort. Derfor er den av mens det glir.
let sogK=null;const SOGB={backdropFilter:'none'},SOGT={duration:340,easing:GLSTOR},sogStopp=()=>{for(const a of $('sf').getAnimations({subtree:true}))if(a.id==='glid')a.cancel()};
// Der feltet er på skjermen nå. I et smalt vindu er det bare en knapp i toppen, og da er det fra den.
const sogPlass=()=>{const s=$('sf'),kn=$('sokk'),e=sogK||s,l=e.querySelector('label'),q=e.querySelector('input'),knapp=!sogK&&!s.classList.contains('stor')&&kn?.offsetWidth?kn:null,r=(knapp||e).getBoundingClientRect(),h=knapp?r.height:l.getBoundingClientRect().height,P=sogK?[...sogK.children].slice(1).map(x=>getComputedStyle(x)).map(c=>({opacity:c.opacity,clipPath:c.clipPath})):null;return{x:r.left+r.width/2,y:r.top,w:r.width,h,s:getComputedStyle(q).fontSize,o:sogK?getComputedStyle(sogK).opacity:knapp?0:1,P,b:sogK?getComputedStyle(sogK,'::before').opacity:0}},sogRamme=r=>({left:r.x+'px',top:r.y+'px',width:r.w+'px'});
function sogInn(f){
  sogK?.remove();sogK=null;sogStopp();const s=$('sf'),l=s.querySelector('label'),q=$('q'),r=s.getBoundingClientRect(),til={x:r.left+r.width/2,y:r.top,w:r.width};
  const h=l.getBoundingClientRect().height,fs=getComputedStyle(q).fontSize,U=[$('hits'),$('sokt')].filter(e=>!e.hidden);glSpill(s,[{...sogRamme(f),opacity:f.o},{opacity:1,offset:.3},{...sogRamme(til),opacity:1}],SOGT);glSpill(l,[{height:f.h+'px'},{height:h+'px'}],SOGT);glSpill(q,[{fontSize:f.s},{fontSize:fs}],SOGT);
  glSpill(s,[{opacity:f.b,...SOGB},{opacity:1,...SOGB}],{duration:260,pseudoElement:'::before'});glSpill(s,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:340,pseudoElement:'::after'});
  U.forEach((e,i)=>glSpill(e,[f.P?.[i]?.clipPath.startsWith('inset')?f.P[i]:{opacity:0,clipPath:'inset(0 0 92% 0)'},{opacity:1,offset:.4},{opacity:1,clipPath:'inset(0 0 0 0)'}],SOGT));
}
// Kopien tas før noe i søket endres, med alt der det er akkurat nå.
function sogKopi(){
  const s=$('sf');if(!s.classList.contains('stor')||$('hits').hidden||glRolig())return null;const E=[$('hits'),$('sokt')],P=E.map(e=>{const c=getComputedStyle(e);return{opacity:c.opacity,clipPath:c.clipPath==='none'?'inset(0 0 0 0)':c.clipPath}}),f={...sogPlass(),P,o:getComputedStyle(s).opacity,b:getComputedStyle(s,'::before').opacity},k=s.cloneNode(true);
  k.inert=true;k.setAttribute('aria-hidden','true');k.classList.add('glut');for(const x of k.querySelectorAll('[data-do]'))x.removeAttribute('data-do');for(const x of k.querySelectorAll('.sokn'))x.style.animation='none';k.querySelector('input').value=$('q').value;return{k,f,rull:E.map(e=>e.scrollTop)};
}
function sogUt(K){
  sogK?.remove();sogK=null;sogStopp();const{k,f,rull}=K,t=sogPlass(),s=$('sf'),knapp=t.o===0;s.parentElement.append(k);sogK=k;const[l,h,a]=k.children;h.scrollTop=rull[0];a.scrollTop=rull[1];
  glSpill(l,[{height:f.h+'px'},{height:t.h+'px'}],{...SOGT,fill:'forwards'});glSpill(k.querySelector('input'),[{fontSize:f.s},{fontSize:t.s}],{...SOGT,fill:'forwards'});
  [h,a].forEach((e,i)=>glSpill(e,[f.P[i],{opacity:1,offset:.6},{opacity:0,clipPath:'inset(0 0 92% 0)'}],{...SOGT,fill:'forwards'}));glSpill(k,[{opacity:f.b,...SOGB},{opacity:0,...SOGB}],{duration:260,fill:'forwards',pseudoElement:'::before'});glSpill(k,[{opacity:1},{opacity:0}],{duration:120,fill:'forwards',pseudoElement:'::after'});
  if(!knapp)glSpill(s,[{opacity:0},{opacity:0}],{duration:340});
  glSpill(k,[{...sogRamme(f),opacity:f.o},{opacity:1,offset:.7},{...sogRamme(t),opacity:knapp?0:1}],{...SOGT,fill:'forwards'}).finished.finally(()=>{k.remove();if(sogK===k)sogK=null});
}
// Søket ligger øverst, og åpner seg stort midt på siden når du bruker det.
// Teksten i feltet er kort når feltet er smalt, så den aldri klippes.
const sokTom=()=>$('sf').offsetWidth<340?'Search':'Search, or ask Maya',sokStort=(p,K=p?null:sogKopi())=>{const f=p&&!$('sf').classList.contains('stor')&&!glRolig()&&sogPlass();$('sf').classList.toggle('stor',p);$('itk').classList.toggle('itvent',p);if(p){if(!sokVed)$('q').placeholder=sokTom();find();sokVarm()}else{sqbHusk();sokVed=null;smkType='';sokInnA=false;sokAlt(false);$('hits').hidden=true;soktVis();$('sfv').hidden=true;$('q').placeholder=sokTom()}if(f)sogInn(f);if(K)sogUt(K)},sokLukk=()=>{const K=sogKopi();sqbHusk();sokVed=null;sokGml='';sokI=-1;$('q').value='';$('q').blur();find();sokStort(false,K)},sokAlt=p=>$('sf').classList.toggle('alt',p);
const pick=i=>{const h=hits[i];if(!h)return;if(h[4]?.bli)return h[3]();sokLukk();h[3]()};
$('q').oninput=askSkriv;$('q').onfocus=()=>sokStort(true);$('sf').onsubmit=e=>{e.preventDefault();if(askNaa())return;if(q0()||sokVed||sokI>=0)pick(sokI)};
$('hits').onclick=e=>{if(sqbTrykk(e)||smkTrykk(e))return;const p=e.target.closest('[data-pluss]'),b=e.target.closest('[data-hit]');if(p)festFra(hits[+p.dataset.pluss][4].pluss);else if(b&&e.target.closest('[data-apne]')){const f=hits[+b.dataset.hit]?.[4]?.apne;if(f){sokLukk();f()}}else if(b)pick(+b.dataset.hit)};
addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!document.activeElement?.matches('input,textarea,select')&&!$('dlg').open){e.preventDefault();return $('q').focus()}
  if(!$('sf').contains(document.activeElement)||!$('sf').classList.contains('stor'))return;const iFelt=document.activeElement===$('q');
  if(e.key==='Escape'){e.preventDefault();if(sokVed)return sokUt();document.activeElement.blur();return sokLukk()}
  if(e.key==='Alt'){e.preventDefault();return sokAlt(true)}
  if(e.altKey&&!e.ctrlKey&&/^Digit[1-9]$/.test(e.code)){e.preventDefault();sokAlt(false);return pick(+e.code[5]-1)}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();$('q').focus();return sokFlytt(e.key==='ArrowDown'?1:-1)}
  if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&iFelt&&q0()&&!sokVed&&hits[sokI]?.[4]?.valg){e.preventDefault();const h=hits[sokI];sokInn({ikon:h[0],navn:h[1],H:h[4].valg()})}
});
addEventListener('keyup',e=>{if(e.key==='Alt'){if($('sf').classList.contains('alt'))e.preventDefault();sokAlt(false)}});addEventListener('blur',()=>sokAlt(false));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sf')||e.target===$('sf'))sokStort(false)});
// Går du til en rad med Tab, er det den som er merket, for det er den Enter åpner.
$('hits').addEventListener('focusin',e=>{const b=e.target.closest('[data-hit]');if(b&&+b.dataset.hit!==sokI&&b.matches(':focus-visible'))sokVelg(+b.dataset.hit)});
// Tab ut av feltet lukker lista. Treffene selv kan fortsatt nås med Tab.
$('sf').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('sf').contains(e.relatedTarget))sokStort(false)});
