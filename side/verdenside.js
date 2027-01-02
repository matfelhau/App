/* World: reisen ut i rommet, avstandene du har passert, og hvor langt hvert spill har tatt deg. Settes inn foran start.js av build.py. */
// veDag er dagen du har dratt til, og veAlle sier om alle spillene vises. veSist er kilometerne prikken sto på sist, så den kan gli dit den er nå.
let veDag='',veAlle=false,veSide=null,veSist=null;
const veDato=k=>fmt(from(k),{day:'numeric',month:'short',year:'numeric'});
function veLukk(){veDag='';veAlle=false;veSist=null}
// Bildene siden trenger nå, i den rekkefølgen de tegnes første gang.
function veBilder(){const R=verdenReise(),n=vePassert(verdenKm(R.m)),s=Math.max(0,...R.spill.values());return['taake','stjerner','jord','maal-'+Math.min(n,VESTEG.length-1),...(n>1?['mane']:[]),...VESTEG.slice(0,n+2).map((_,i)=>'kort-'+i),...(s?[veStrek(verdenKm(s))[1]]:[])]}
// Hva som flyttet deg: de fjorten dagene fram til den du ser på, delt på spillene. De fem du spilte mest, har hver sin farge.
function veKilder(til){
  const er=veTeller(),G=new Map,D=Array.from({length:14},(_,i)=>pluss(til,i-13)).map(k=>{const M=new Map;for(const[n,m]of Object.entries(store.days[k]?.a||{})){const s=m>0&&er(n);if(s){M.set(s,(M.get(s)||0)+verdenKm(m));G.set(s,(G.get(s)||0)+verdenKm(m))}}return[k,M]});
  const N=rank(G).map(x=>x[0]),V=N.length>6?N.slice(0,5):N,F=ulikeFarger(V),andre=N.length>V.length,R=[...V.map((n,i)=>[esc(vis(n)),F[i]]),...(andre?[['Other games','var(--ga)']]:[])];
  const L=D.map(([k,M])=>{const s=add([...M.values()]),T=V.map(n=>M.get(n)||0);return[k,andre?[...T,s-add(T)]:T,s]}),mest=Math.max(1e4,...L.map(x=>x[2])),ti=10**Math.floor(Math.log10(mest)),Y=[1,2,4,6,8,10].find(q=>q*ti>=mest-1e-6)*ti;
  return`<div class="vefl"><header><h2>What moved you</h2><div class="gsol">${R.map(([n,f])=>`<span><i style="background:${f}"></i><b class="el">${n}</b></span>`).join('')}</div></header>${gmSoyler(L.map(([k,T,s])=>({l:until(k)===0?'Today':fmt(from(k),SH),tip:nLang(k)+(s>0?T.map((v,i)=>v>=.5?`\n${i<V.length?vis(V[i]):'Other games'}\t${nf(v)} km`:'').join(''):'\n0 km'),D:T.map((v,i)=>[v,R[i][1]])})),Y,Y/2,' km')}</div>`;
}
function norgeside(){
  const R=verdenReise(),V=R.V;if(veDag&&(!V.length||veDag>=V.at(-1).k||veDag<V[0].k))veDag='';
  const km=verdenKm(verdenTil(R,veDag)),n=vePassert(km),maal=VESTEG[n]||VESTEG.at(-1),framme=!VESTEG[n],under=veTurer(km,'2 times'),i=veDag?V.findLastIndex(v=>v.k<=veDag):V.length-1,til=veDag||R.idag;
  const h=`<div class="vefelt"><div class="verom" id="verom"><div class="vehim" aria-hidden="true"><i data-rom="taake"></i><i data-rom="stjerner"></i></div><svg aria-hidden="true"></svg><i class="vepl vejo" data-rom="jord" aria-hidden="true"></i>${n>1?'<i class="vepl vema" data-rom="mane" aria-hidden="true"></i>':''}<i class="vepl vemg" data-rom="maal-${Math.min(n,VESTEG.length-1)}" aria-hidden="true"></i>
    <div class="veher" aria-hidden="true"><i></i><b>You are here</b></div><div class="vekm"><b>${nf(km)}<small>km</small></b>${under?`<span>${under}</span>`:''}</div>${n>1?`<div class="vemn"><b>The Moon</b>${nf(VEMAANE)} km</div>`:''}
    <div class="veny">${framme?'':'<small>Next</small>'}<b>${maal[0]}</b>${framme?`<small>${nf(maal[1])} km</small>`:`<span>${veIgjen(maal[1]-km)} left</span>`}</div></div>
    <div class="vepas"><header><h2>Passed</h2>${n?`<span>${fl(n,'distance')}</span>`:''}</header><div class="vekort">${VESTEG.slice(0,n+2).map((s,i)=>veKort(R,km,s,i)).join('')}</div>
    ${V.length>1?`<div class="velinje"><label>Day <input type="range" class="skyv" id="velinje" style="${skyvP(i,0,V.length-1)}" min="0" max="${V.length-1}" value="${i}" aria-valuetext="${nLang(til)}"></label><span>${veDato(til)}</span><button class="bt" data-do="veidag" ${veDag?'':'inert style="visibility:hidden"'}>Today</button></div>`:''}${V.length?veKilder(til):''}</div></div>${veSpillene(R)}`;
  veSide={km,n,maal:maal[1]};return['',h];
}
function veKort(R,km,[navn,m],i){
  const t=km+VEKLAR>=m?verdenNaar(R,m):null,x=Math.floor((km+VEKLAR)/VETUR);
  return`<article><div class="vebi"><i data-rom="kort-${i}" aria-hidden="true"></i>${m===VETUR&&x>1?`<span>${nf(x)} times</span>`:''}</div><div class="vetx"><b>${navn}</b><span>${nf(m)} km</span>${!t?`<div class="vest"><u><i style="width:${km/m*100}%"></i></u>${veIgjen(m-km)} left</div>`:t.k?`<div class="veda">${ico(t.n)}<div><span class="el">${esc(vis(t.n))}</span><small>${veDato(t.k)}</small></div></div>`:'<div class="veda">Before MAYA</div>'}</div></article>`;
}
// Strekene bak radene følger det lengste spillet: [km, bildet, teksten].
const veStrek=km=>km>=VEMAANE?[VETUR,'likmane','Moon and back']:km>=15e4?[VEMAANE,'likmane','The Moon']:[VERUNDT,'likjord','Around the Earth'];
function veSpillene(R){
  const L=[...R.spill].map(([n,m])=>[n,verdenKm(m)]).sort((a,b)=>b[1]-a[1]);if(!L.length)return'';
  const[t,bilde,navn]=veStrek(L[0][1]),Y=Math.max(L[0][1]*1.03,t*1.12),n=Math.floor(Y/t),st=Math.ceil(n/3)||1,S=[1,2,3].map(x=>x*st).filter(x=>x<=n),pst=v=>nf2(v/Y*100)+'%';
  return`<section class="vespl">${hdr('How far each game has taken you','',L.length>10?`<button class="bt" data-do="vealle" aria-expanded="${veAlle}">${veAlle?'Show fewer':'See all'}</button>`:'')}<div class="verad"><div class="vehd" aria-hidden="true">${S.map(x=>`<div style="left:${pst(x*t)}"><i data-rom="${bilde}"></i>${x===1?navn:nf(x)+' times'}</div>`).join('')}</div><div class="velj" aria-hidden="true">${S.map(x=>`<i style="left:${pst(x*t)}"></i>`).join('')}</div>${L.slice(0,veAlle?1e4:10).map(([g,k])=>`<div class="vesp">${ico(g)}<div><b class="el">${esc(vis(g))}</b>${(u=>u?`<small class="el">${u}</small>`:'')(veTurer(k))}</div><u><i style="width:${pst(k)}"></i></u><em>${nf(k)} km</em></div>`).join('')}</div></section>`;
}
/* ---------- Reisen øverst ---------- */
// Alt står på faste steder i feltet, og regnes ut av bredden. Under 800 punkter er feltet lavere og planetene mindre.
function veTegn(){
  const e=$('verom');if(!e||!veSide)return;const W=e.clientWidth;if(!W)return;e.dataset.w=W;
  const{km,n,maal}=veSide,smal=W<800,H=smal?440:600,k=smal?.62*Math.min(1,W/600):1,J=[W*.152,H*.867],M=[W*.432,H*.62],U=[W*.835,H*.387],S=ROMMAAL*k,q=s=>e.querySelector(s),sett=(s,x,y,b)=>{const o=q(s)?.style;if(o){o.left=nf2(x)+'px';o.top=nf2(y)+'px';if(b)o.width=nf2(b)+'px'}};
  e.classList.toggle('vesm',smal);e.classList.toggle('vetr',W<720);sett('.vejo',...J,470*k*1.36);sett('.vema',...M,84*k*1.36);sett('.vemg',...U,ROMSTORE[Math.min(n,VESTEG.length-1)][1]*k);sett('.vemn',M[0]+56*k,M[1]-10);const ny=q('.veny').style;if(W<720)ny.top='';else ny.top=nf2(U[1]+S/2+24)+'px';
  const a=[J[0]+164.5*k,J[1]-166.9*k],b=[U[0]-S*.5,U[1]-S*.05],F=([x,y])=>nf2(x)+' '+nf2(y),D=`M${F(a)}C${F([W*.362,H*.5])} ${F([W*.402,H*.5])} ${F([W*.448,H*.51])}C${F([W*.553,H*.533])} ${F([W*.637,H*.437])} ${F(b)}`,svg=q('svg');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=`<defs><linearGradient id="vegr" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="0" x2="${a[0]+W*.3}" y2="0"><stop stop-color="#ffd24a" stop-opacity=".25"/><stop offset=".5" stop-color="#ffd24a"/></linearGradient><filter id="vebl" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs><path class="h" d="${D}"/><path class="gl" d="${D}"/><path class="g" d="${D}"/>`;
  const h=svg.querySelector('.h'),L=h.getTotalLength();
  // Fra jorda til det første målet, og fra månen til det neste når månen er nådd. Over 95 % stopper prikken ved kanten.
  let fra=0;if(n>1)for(let i=0;i<=L;i++)if(h.getPointAtLength(i).x<=M[0]+4)fra=i;
  const sted=v=>{const f=n>1?VEMAANE:0;return Math.max(3,fra+(L-fra)*Math.min(.95,Math.max(0,(v-f)/(maal-f))))};
  const her=q('.veher'),gul=svg.querySelectorAll('.gl,.g');
  const vis=l=>{
    const p=h.getPointAtLength(l);for(const g of gul)g.setAttribute('stroke-dasharray',nf2(l)+' 9999');her.style.transform=`translate(${nf2(p.x)}px,${nf2(p.y)}px)`;
    // Merket står midt over prikken, og skyves til siden når det ellers hadde dekket jorda eller målet.
    const bu=p.y-18,to=bu-32,b=her.lastElementChild.offsetWidth/2+4,kant=(c,r)=>{const y=Math.max(to,Math.min(bu,c[1]))-c[1];return Math.abs(y)<r?Math.sqrt(r*r-y*y):0},rj=kant(J,235*k),ru=kant(U,S/2),x=Math.max(rj?J[0]+rj+b-p.x:-99,Math.min(ru?U[0]-ru-b-p.x:99,0));
    her.style.setProperty('--x',nf2(Math.max(12-b,Math.min(b-12,x)))+'px');
  };
  cancelAnimationFrame(veTegn.r);const til=sted(km),f=veSist;veSist=km;
  // Har du spilt siden sist, glir prikken til den nye plassen én gang.
  if(!f||f>=km||veDag||vePassert(f)!==n||glRolig()||til-sted(f)<1)return vis(til);
  const f0=sted(f),t0=performance.now(),steg=()=>{const t=Math.min(1,(performance.now()-t0)/700);vis(f0+(til-f0)*(1-(1-t)**3));if(t<1&&e.isConnected)veTegn.r=requestAnimationFrame(steg)};steg();
}
const veMaal=new ResizeObserver(()=>{const e=$('verom');if(e&&+e.dataset.w!==e.clientWidth)veTegn()});
function veEtter(){
  const e=$('verom');if(!e)return;const V=verdenReise().V,i=$('velinje');veTegn();veMaal.disconnect();veMaal.observe(e);romSett();
  if(!i)return;
  // Datoen følger med mens du drar. Resten venter til du slipper.
  i.oninput=()=>{const k=V[+i.value].k;i.style=skyvP(+i.value,0,V.length-1);i.setAttribute('aria-valuetext',nLang(k));i.parentElement.nextElementSibling.textContent=veDato(k)};
  i.onchange=()=>{const k=V[+i.value].k;veDag=k===V.at(-1).k?'':k;draw();$('velinje')?.focus({preventScroll:true})};
}
const VEDO={veidag:()=>{veDag='';draw();$('velinje')?.focus({preventScroll:true})},vealle:()=>{veAlle=!veAlle;draw()}};
