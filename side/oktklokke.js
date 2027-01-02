/* Hver økt på klokkeslettet du spilte: hele perioden på ett lerret, med zoom inn til én uke. Øktene har fargen til spillet, og bildet bare der blokken er høy nok til at det kan sees. Brukes av Timeline på Sessions, og kan brukes på siden for et spill. Settes inn foran start.js av build.py. */
// Slik brukes den: legg dklDel({id, S, fra, til, del, visFra}) i siden. Med visFra står den første dagen under tittelen når alt vises. S er øktene (n, s, e, m), fra og til er første og siste dag, og del er [fra, til] i minutter når bare en del av døgnet vises.
// id er navnet på stedet. Utsnittet huskes per id til perioden er en annen. Er S bare ett spill, vises ikke navnene.
const DKLNAER=14,DKLUKE=7,DKLSYN=new Map;let dklN=null,dklDrar=null,dklRull=0,dklVakt=null;
// Regnes ut av datoen alene, for det gjøres flere ganger for hver økt.
const dklTall=k=>Date.UTC(k.slice(0,4),k.slice(5,7)-1,k.slice(8))/864e5,dklNr=(fra,k)=>dklTall(k)-dklTall(fra),dklDag=i=>pluss(dklN.fra,i),dklKl=t=>{const d=new Date(t);return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600};
// Stykkene som tegnes: en økt over midnatt blir ett på hver dag. Tiden telles bare på dagen økta begynte, som ellers på Sessions.
function dklStykker(S,fra,N){
  const B=[];for(const x of S){let i=dklNr(fra,key(x.s)),a=dklKl(x.s);const j=dklNr(fra,key(x.e));let z=dklKl(x.e);if(i===j&&z<=a&&x.e>x.s)z=Math.min(24,a+(x.e-x.s)/36e5); // klokka ble stilt tilbake underveis
    for(;i<=j;i++,a=0){const e=i===j?z:24;if(i>=0&&i<N&&e>a)B.push({x:heleOkt(x),i,a,e})}}return B.sort((p,q)=>p.i-q.i||p.a-q.a);
}
// Klokka langs siden: fra den tidligste til den seneste timen, på hele partall, og minst åtte timer.
function dklTimer(B,del){
  if(del)return[del[0]/60,del[1]/60];if(!B.length)return[8,24];let a=24,b=0;for(const s of B){a=Math.min(a,s.a);b=Math.max(b,s.e)}a=Math.floor(a/2)*2;b=Math.ceil(b/2)*2;while(b-a<8){if(b<24)b+=2;if(b-a<8&&a>0)a-=2}return[a,b];
}
const dklMin=()=>Math.min(DKLUKE,dklN.N),dklNaer=()=>dklN.b-dklN.a<=DKLNAER,dklHele=()=>dklN.a<=0&&dklN.b>=dklN.N;
// Utsnittet holdes innenfor perioden. Helt inne ligger det på hele dager, så hver dag får sin egen kolonne.
function dklSett(a,b){
  const N=dklN.N;let w=Math.max(dklMin(),Math.min(N,b-a));if(w<=DKLNAER){w=Math.round(w);a=Math.round(a)}a=Math.max(0,Math.min(N-w,a));dklN.a=a;dklN.b=a+w;DKLSYN.set(dklN.id,{fra:dklN.fra,til:dklN.til,a,b:a+w});
}
// Midten er dagen som skal bli stående der den er.
const dklZoom=(f,midt=(dklN.a+dklN.b)/2)=>{const w=dklN.b-dklN.a,ny=Math.max(dklMin(),Math.min(dklN.N,w*f)),nw=ny<=DKLNAER?Math.round(ny):ny;dklSett(midt-(midt-dklN.a)*nw/w,midt-(midt-dklN.a)*nw/w+nw)};
/* Zoomer du med knappene, tastene eller et trykk, glir øktene og månedene fra hverandre (Mathias valgte A 2.1.2027, an-tlzoom). Hjulet og musa følger hånda og glir ikke. */
// dklN.a og b er alltid der du skal. dklGl er der du kom fra, og k er en bevegelse uten innhold som bare er klokka, så alt går likt på en rask og en treg maskin.
let dklGl=null,dklBilde=0;
// Det som skal tegnes nå. Bredden endres like mye i forhold hele veien, og det du zoomer mot, står i ro.
function dklSynes(f=$('dklf')){
  const{a:A,b:B}=dklN,g=dklGl;if(!g)return[A,B];if(g.id!==dklN.id||g.fra!==dklN.fra||g.A!==A||g.B!==B||!f){dklGl=null;return[A,B]}
  // Ble siden tegnet på nytt imens, går klokka videre på det nye elementet.
  if(g.k.effect.target!==f&&g.k.playState!=='finished'){glVidere(f,[[[],g.k.effect.getTiming(),g.k.currentTime||null]]);g.k=f.getAnimations().find(a=>a.id==='glid')}
  const p=g.k&&g.k.playState!=='finished'&&g.k.playState!=='idle'?Math.min(1,(g.k.currentTime||0)/DKLTID):1;if(p===1){dklGl=null;return[A,B]}
  const e=1-(1-p)**3,w0=g.b-g.a,w1=B-A,w=w0*(w1/w0)**e,q=Math.abs(w0-w1)<1e-9?e:(w0-w)/(w0-w1),a=g.a+(A-g.a)*q;return[a,a+w];
}
const DKLTID=360,dklSteg=()=>{dklBilde=0;if(dklGl&&dklN)dklVis();if(dklGl)dklBilde=requestAnimationFrame(dklSteg)};
function dklGli(sett){
  const[a,b]=dklSynes();sett();dklGl=null;const f=$('dklf');if(f&&!glRolig()&&(a!==dklN.a||b!==dklN.b)){for(const x of f.getAnimations())if(x.id==='glid')x.cancel();dklGl={id:dklN.id,fra:dklN.fra,a,b,A:dklN.a,B:dklN.b,k:glSpill(f,[],{duration:DKLTID,easing:'linear'})}}
  dklVis();if(dklGl)dklBilde||=requestAnimationFrame(dklSteg);
}
function dklTittel(){
  const a=dklDag(Math.floor(dklN.a+1e-6)),b=dklDag(Math.min(dklN.N,Math.ceil(dklN.b-1e-6))-1);if(dklHele())return'Every session';const år=b.startsWith(iAar())&&a.slice(0,4)===b.slice(0,4)?{}:{year:'numeric'};
  if(a.endsWith('-01')&&a.slice(0,7)===b.slice(0,7)&&pluss(b,1).slice(0,7)!==b.slice(0,7))return mnavn(a.slice(0,7),{month:'long',...år});
  return a===b?fmt(from(a),{day:'numeric',month:'long',...år}):`${fmt(from(a),a.slice(0,7)===b.slice(0,7)?{day:'numeric'}:{...SH,...(a.slice(0,4)===b.slice(0,4)?{}:{year:'numeric'})})} to ${fmt(from(b),{day:'numeric',month:a.slice(0,7)===b.slice(0,7)?'long':'short',...år})}`;
}
const dklSum=()=>{const V=dklHele()?dklN.S:dklN.S.filter(x=>{const i=dklNr(dklN.fra,key(x.s));return i+1>dklN.a+1e-6&&i<dklN.b-1e-6});return V.length?`${dur(add(V.map(x=>dklN.min(x))))} in ${fl(antOkter(V),'session')}`:'No sessions here'};
function dklDel({id,S,fra,til,del=null,min=x=>x.m,visFra=false}){
  const N=Math.max(1,dklNr(fra,til)+1),B=dklStykker(S,fra,N),h=DKLSYN.get(id),[t0,t1]=dklTimer(B,del),T=perSpill(S);dklN={visFra,id,S,fra,til,N,B,t0,t1,min,a:0,b:N};
  if(h&&h.fra===fra){const helt=h.a<=0&&h.b>=dklNr(fra,h.til)+1;if(!helt)dklSett(h.a,h.b)}else DKLSYN.delete(id);
  return`<div class="dkl" style="--h:${t1-t0}"><div class="t"><div><h2 id="dklt"></h2><p class="m" id="dkls"></p></div><div class="ctl">${T.length>1?`<span class="dkln">${T.slice(0,4).map(([n])=>`<span><i style="background:${spillfarge(n)}"></i><span class="el">${esc(vis(n))}</span></span>`).join('')}${T.length>4?`<span>+${T.length-4}</span>`:''}</span>`:''}<button class="bt ikon" data-do="dklzoom" data-id="1" aria-label="Zoom out">${ic('minus')}</button><button class="bt ikon" data-do="dklzoom" data-id="-1" aria-label="Zoom in">${ic('plus')}</button><button class="bt" data-do="dklalt">Show all</button></div></div>
  <div class="dklf" id="dklf" tabindex="0" role="group" aria-label="Sessions by time of day. Plus and minus zoom, and the arrow keys move"><div class="dklr" aria-hidden="true">${Array.from({length:Math.floor((t1-t0)/2)+1},(_,i)=>t0+i*2).map(t=>`<u style="top:${(t-t0)/(t1-t0)*100}%"><s>${p2(t)}</s></u>`).join('')}</div><canvas></canvas><div class="dklb"></div><i class="dklu" hidden></i></div><div class="dklx"></div>${N>DKLNAER?`<div class="dklk" aria-hidden="true"><canvas></canvas><i></i></div>`:''}</div>`;
}
/* ---------- Tegningen ---------- */
// Lerretet kan ikke lese farger som er ulike i lyst og mørkt, så de slås opp én gang.
const dklFarger=()=>{const M=new Map,e=document.createElement('i');e.hidden=true;$('dklf').append(e);for(const n of new Set(dklN.B.map(s=>s.x.n))){e.style.color='';e.style.color=spillfarge(n);M.set(n,getComputedStyle(e).color)}e.remove();return M};
// Om hvit tekst kan leses på fargen.
const dklMork=c=>{const v=(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(q=>{q/=255;return q<=.03928?q/12.92:((q+.055)/1.055)**2.4});return 1.05/(v[0]*.2126+v[1]*.7152+v[2]*.0722+.05)>=4.5};
function dklFlate(c){const r=c.parentElement.getBoundingClientRect(),q=devicePixelRatio||1,w=Math.round(r.width),h=Math.round(r.height);if(c.width!==Math.round(w*q))c.width=Math.round(w*q);if(c.height!==Math.round(h*q))c.height=Math.round(h*q);const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
// Etter at siden er tegnet, og når utsnittet endres.
function dklEtter(){
  dklVakt?.disconnect();const f=$('dklf');if(!f)return dklN=dklGl=null,dklDrar=null;dklN.F=null;dklVis();dklVakt=new ResizeObserver(()=>{if(dklN&&f.isConnected&&Math.round(f.clientWidth)!==dklN.w)dklVis()});dklVakt.observe(f);
}
function dklVis(){
  const pu=document.querySelector('.dklu');if(pu){pu.hidden=true;pu.closest('.dklf').removeAttribute('data-tip')} // utsnittet er et annet nå
  const f=$('dklf');if(!f||!dklN)return;const[a,b]=dklSynes(f),{t0,t1,B}=dklN,F=dklN.F||=dklFarger(),[g,W,H]=dklFlate(f.querySelector('canvas')),dag=W/(b-a),y=t=>(Math.max(t0,Math.min(t1,t))-t0)/(t1-t0)*H,naer=b-a<=DKLNAER;dklN.w=W;f.parentElement.classList.toggle('dklgl',!!dklGl);
  $('dklt').textContent=dklTittel();$('dkls').textContent=(dklN.visFra&&dklHele()?`From ${fmt(from(dklN.fra),{day:'numeric',month:'long',...(dklN.fra.startsWith(iAar())?{}:{year:'numeric'})})}, `:'')+dklSum();const hele=dklHele(),D=document.querySelector('.dkl'),trang=dklN.b-dklN.a<=dklMin(); // teksten og knappene er de nye med en gang
  D.querySelector('[data-do=dklzoom][data-id="1"]').setAttribute('aria-disabled',hele);D.querySelector('[data-do=dklzoom][data-id="-1"]').setAttribute('aria-disabled',trang);D.querySelector('[data-do=dklalt]').setAttribute('aria-disabled',hele);f.classList.toggle('kan',!hele);
  // Et stykke er aldri tynnere enn at det synes, og aldri så kort at det blir borte.
  if(!naer){const bw=Math.max(1.6,Math.min(26,dag*.68));for(const s of B){if(s.i+1<a||s.i>b)continue;const x=(s.i+.5-a)*dag-bw/2,p=y(s.a),h=Math.max(2,y(s.e)-p);if(s.e<=t0||s.a>=t1)continue;g.fillStyle=F.get(s.x.n);if(bw>5&&h>5&&g.roundRect){g.beginPath();g.roundRect(x,p,bw,h,2);g.fill()}else g.fillRect(x,p,bw,h)}}
  const T1=new Set(dklN.S.map(x=>x.n)).size,bl=f.querySelector('.dklb');bl.innerHTML=naer?B.filter(s=>s.i+1>a&&s.i<b&&s.e>t0&&s.a<t1).map(s=>{const x=medNavn(s.x.n),p=y(s.a),h=Math.max(6,y(s.e)-p);VIST.set(x.id,x);const bi=T1>1&&h>=64&&dag/h<=3&&spillBilde(x),t=F.get(s.x.n),v=`${fmt(s.x.s,{weekday:'long',day:'numeric',month:'long'})}`;return`<button data-do="eogaa" data-id="${mid(s.x)}" data-okt="${mid(s.x)}" style="left:${(s.i-a)/(b-a)*100}%;width:${100/(b-a)}%;top:${p.toFixed(1)}px;height:${h.toFixed(1)}px" data-tip="${esc(vis(s.x.n))}\t${dur(s.x.m)}\n${v}\t${klok(s.x.s)} to ${klokE(s.x)}" aria-label="${esc(vis(s.x.n))}, ${v}, ${klok(s.x.s)} to ${klokE(s.x)}, ${dur(s.x.m)}"><span class="${bi?'':'flat'}${h<34?' lav':''}${dklMork(t)?'':' lys'}" style="--t:${t}">${bi?spillPynt(x):''}${h>=20&&dag>54?`<b>${dur(s.x.m)}</b>`:''}</span></button>`}).join(''):'';if(naer)settBilder(bl);
  D.querySelector('.dklx').innerHTML=dklMerker(dag,naer,a,b);const k=D.querySelector('.dklk');if(k)dklKart(k,F,a,b);
}
// Under: dagene når du er helt inne, ellers mandagene eller månedene. En måned er en knapp som går inn i den.
function dklMerker(dag,naer,a,b){
  const{S,fra,min}=dklN,ut=[];if(naer){const M=new Map;for(const x of S){const k=key(x.s);M.set(k,(M.get(k)||0)+min(x))}for(let i=Math.floor(a);i<b;i++){const k=dklDag(i);ut.push(`<span class="d ${dag<58?'sm':''}" style="left:${(i-a)/(b-a)*100}%;width:${100/(b-a)}%"><b>${fmt(from(k),{weekday:'short'}).slice(0,3)} ${+k.slice(8)}</b>${M.has(k)?dur(M.get(k)):''}</span>`)}return ut.join('')}
  if(b-a<=70){for(let k=pluss(mandag(+from(dklDag(Math.ceil(a)))),0);;k=pluss(k,7)){const i=dklNr(fra,k);if(i>=b)break;if(i>=a&&(i-a)*dag<=dklN.w-46)ut.push(`<span style="left:${((i-a)/(b-a)*100).toFixed(2)}%">${fmt(from(k),SH)}</span>`)}return ut.join('')}
  let sist=-99;for(let k=dklDag(Math.max(0,Math.floor(a))).slice(0,7);;k=mndFlytt(k,1)){const i=dklNr(fra,k+'-01');if(i>=b)break;const x=Math.max(0,(i-a)*dag);if(x-sist<44||x>dklN.w-30)continue;const aar=k.endsWith('-01')&&x>0;sist=x+(aar?28:0);ut.push(`<button data-do="dklmnd" data-id="${k}" style="left:${(x/dklN.w*100).toFixed(2)}%" aria-label="Zoom in to ${mnavn(k,{month:'long',year:'numeric'})}">${mnavn(k,{month:'short'}).slice(0,3)}${aar?' '+k.slice(0,4):''}</button>`)}return ut.join('');
}
// Hele perioden i det små, én søyle per dag. Rammen er det du ser over, og kan dras.
function dklKart(k,F,a,b){
  const[g,W,H]=dklFlate(k.querySelector('canvas')),{S,fra,N,min}=dklN;if(!dklN.D){const D=dklN.D=new Map;for(const x of S){const i=dklNr(fra,key(x.s));D.has(i)||D.set(i,new Map);D.get(i).set(x.n,(D.get(i).get(x.n)||0)+min(x))}dklN.topp=Math.max(1,...[...D.values()].map(M=>add([...M.values()])))}
  const w=W/N;for(const[i,M]of dklN.D){const h=Math.max(2,add([...M.values()])/dklN.topp*(H-4));g.fillStyle=F.get(rank(M)[0][0]);g.globalAlpha=.6;g.fillRect(i*w+w*.12,H-h,Math.max(1.4,w*.76),h)}g.globalAlpha=1;
  const r=k.querySelector('i');r.style.left=a/N*100+'%';r.style.width=(b-a)/N*100+'%';
}
/* ---------- Mus og tastatur ---------- */
const dklVed=(e,f=$('dklf'))=>{const r=f.getBoundingClientRect();return[dklN.a+(e.clientX-r.left)/r.width*(dklN.b-dklN.a),dklN.t0+(e.clientY-r.top)/r.height*(dklN.t1-dklN.t0),r]};
// Økta under musa, med litt slingring så de tynne strekene kan treffes. Ligger to oppå hverandre, gjelder den øverste.
function dklTreff(e){const[d,t,r]=dklVed(e),px=r.width/(dklN.b-dklN.a),py=r.height/(dklN.t1-dklN.t0);let best=null,n=7;for(const s of dklN.B){const x=Math.max(0,Math.abs(s.i+.5-d)*px-Math.min(13,px*.34)),y=Math.max(0,(s.a-t)*py,(t-s.e)*py),q=Math.hypot(x,y);if(q<=n){n=q;best=s.x}}return best}
const dklUkeVed=e=>{const i=Math.max(0,Math.min(dklN.N-1,Math.floor(dklVed(e)[0]))),m=dklNr(dklN.fra,mandag(+from(dklDag(i))));return[Math.max(0,m),Math.min(dklN.N,m+7)]};
// Uka eller økta under musa. Kalles også når utsnittet flytter seg og musa står stille.
function dklPek(e){
  const f=e.target.closest?.('.dklf');if(!f||!dklN||e.target.closest('.dklb button'))return;const u=f.querySelector('.dklu');
  u.hidden=true;if(dklNaer())return void f.removeAttribute('data-tip');
  if(dklN.b-dklN.a>70){const[a,b]=dklUkeVed(e),V=dklN.S.filter(x=>{const i=dklNr(dklN.fra,key(x.s));return i>=a&&i<b}),w=dklN.b-dklN.a;u.hidden=false;u.style.left=(a-dklN.a)/w*100+'%';u.style.width=(b-a)/w*100+'%';f.dataset.tip=`${fmt(from(dklDag(a)),SH)} to ${fmt(from(dklDag(b-1)),SH)}\t${V.length?dur(add(V.map(dklN.min))):'No sessions'}${V.length?`\nSessions\t${V.length}`:''}`;return}
  u.hidden=true;const x=dklTreff(e);f.style.cursor=x?'pointer':'';if(x)f.dataset.tip=`${vis(x.n)}\t${dur(x.m)}\n${fmt(x.s,{weekday:'short',...SH})}\t${klok(x.s)} to ${klokE(x)}`;else f.removeAttribute('data-tip');
}
addEventListener('pointermove',e=>{
  if(dklDrar&&dklN){
    const dx=e.clientX-dklDrar.x;if(!dklDrar.paa&&Math.abs(dx)<4)return;dklDrar.paa=true;tip.hidden=true;const w=dklDrar.b-dklDrar.a,s=dklDrar.kart?dx/dklDrar.w*dklN.N:-dx/dklDrar.w*w;dklSett(dklDrar.a+s,dklDrar.a+s+w);dklVis();return;
  }
  dklPek(e);
},true);
addEventListener('pointerdown',e=>{
  if(e.button||!dklN)return;const k=e.target.closest?.('.dklk'),f=e.target.closest?.('.dklf');if(!k&&!f)return;const r=(k||f).getBoundingClientRect();
  if(k&&!e.target.closest('i')){const w=dklN.b-dklN.a,m=(e.clientX-r.left)/r.width*dklN.N;dklSett(m-w/2,m+w/2);dklVis()}
  dklDrar={x:e.clientX,a:dklN.a,b:dklN.b,w:r.width,kart:!!k,f:!!f};
});
let dklNett=0;addEventListener('pointerup',e=>{
  const d=dklDrar;dklDrar=null;if(!d||!dklN)return;if(d.paa){dklNett=Date.now();return}if(!d.f||dklNaer()||!e.target.closest?.('.dklf'))return;tip.hidden=true;
  if(dklN.b-dklN.a>70)dklGli(()=>dklSett(...dklUkeVed(e)));else{const x=dklTreff(e);eoGaa(x)}
});
for(const t of['pointercancel','blur'])addEventListener(t,()=>dklDrar=null);
// Et drag skal ikke også åpne økta musa slippes over.
addEventListener('click',e=>{if(Date.now()-dklNett<250&&e.target.closest?.('.dklf')){e.stopPropagation();e.preventDefault()}},true);
addEventListener('pointerout',e=>{const f=e.target.closest?.('.dklf');if(f&&!f.contains(e.relatedTarget)){const u=f.querySelector('.dklu');if(u)u.hidden=true}});
// Hjulet zoomer mot musa. Ruller du siden og musa tilfeldigvis havner over, ruller siden videre, og helt ute gjør den det også.
addEventListener('scroll',()=>dklRull=Date.now(),{capture:true,passive:true});
document.addEventListener('wheel',e=>{
  if(!dklN||!e.target.closest?.('.dklf')||!e.deltaY||Date.now()-dklRull<350)return;const ut=e.deltaY>0;if(ut&&dklHele())return;e.preventDefault();if(!ut&&dklN.b-dklN.a<=dklMin())return;
  const f=Math.exp(Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*.0025);dklN.hj=(dklN.hj||1)*f;const w=dklN.b-dklN.a;if(dklNaer()&&Math.abs(w*dklN.hj-w)<1)return;const s=dklN.hj;dklN.hj=1;dklZoom(s,dklVed(e)[0]);dklVis();dklPek({target:document.elementFromPoint(e.clientX,e.clientY)||e.target,clientX:e.clientX,clientY:e.clientY});atMouse();
},{passive:false});
document.addEventListener('keydown',e=>{
  if(!dklN||e.target.id!=='dklf'||e.ctrlKey||e.altKey||e.metaKey)return;const w=dklN.b-dklN.a,s=Math.max(1,Math.round(w/8));
  if(e.key==='+'||e.key==='=')dklGli(()=>dklZoom(.6));else if(e.key==='-')dklGli(()=>dklZoom(1/.6));else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const d=e.key==='ArrowLeft'?-s:s;dklSett(dklN.a+d,dklN.b+d);dklVis()}else if(e.key==='Home')dklGli(()=>dklSett(0,dklN.N));else return;e.preventDefault();e.stopPropagation();
});
const DKLDO={dklzoom:d=>dklN&&dklGli(()=>dklZoom(+d>0?1/.6:.6)),dklalt:()=>{if(dklN)dklGli(()=>dklSett(0,dklN.N))},dklmnd:k=>{if(!dklN)return;const i=dklNr(dklN.fra,k+'-01');dklGli(()=>dklSett(Math.max(0,i),Math.min(dklN.N,dklNr(dklN.fra,mndFlytt(k,1)+'-01'))));$('dklf').focus({preventScroll:true})}};
