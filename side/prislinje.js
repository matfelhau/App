/* Prishistorien på Wishlist med din egen linje (Mathias valgte bi-prislinje A 2.1.2027). Grafen folder seg ut på raden, og linjen dras dit du vil ha beskjed. Settes inn foran onskeliste.js sin side av build.py. */
// x.u er linjen i kroner, som før. prlDra er linjen mens den flyttes, og lagres først når du slipper.
let prlApen='',prlDra=null,prlT=0;
const prlMaks=x=>Math.max(1,Math.floor((x.f||olnPris(x)||100)/100)),prlSteg=x=>prlMaks(x)>100?5:1,prlHold=(x,v)=>Math.min(prlMaks(x),Math.max(1,Math.round(v)));
// Før du har valgt, ligger linjen på syv tideler av full pris, og alltid under prisen nå.
const prlForslag=x=>{const p=olnPris(x)/100,f=(x.f||olnPris(x))/100;return prlHold(x,[.7,.5,.3].map(k=>Math.round(f*k/10)*10).find(v=>v>0&&v<p)||Math.floor(p)-1)},prlNaa=x=>prlDra?.s===x.s?prlDra.v:x.u>0?prlHold(x,x.u):prlForslag(x),prlSatt=x=>x.u>0||prlDra?.s===x.s;
const prlKan=x=>!x.g&&olnPris(x)>0;
// Trappen: [dag, øre], den første dagen MAYA så prisen, høyst et år tilbake. Den siste er i dag.
function prlTrapp(x){const i=key(Date.now()),fra=key(dayAt(365)),alle=x.h.filter(r=>r[0]<=i),før=alle.findLast(r=>r[0]<fra),H=[...(før?[[fra,før[1]]]:[]),...alle.filter(r=>r[0]>=fra)],p=olnPris(x);if(!H.length)H.push([i,p]);if(H.at(-1)[1]!==p)H.push([i,p]);return H}
// Hva som skjer med en tekst under en pris når linjen står på y (prosent av høyden på 222 px): under knappen er den borte, og der bare streken går gjennom, ligger den over streken.
const prlLuft=()=>innerWidth<=600?45:innerWidth<1300?27:18,prlTekst=(m,t,y,h)=>{const d=(t-y)*2.22;return d>-41&&d<9&&Math.abs(m-h)<prlLuft()?' prlbv':d>-27&&d<-5?' prlov':''},prlOpp=(naa,y)=>y>naa&&y-naa<15;
function prlHtml(x){
  const H=prlTrapp(x),i=key(Date.now()),a=H[0][0]<i?H[0][0]:key(dayAt(1)),T=+from(a),dl=Math.max(1,+from(i)-T),X=d=>Math.min(100,Math.max(0,(+from(d)-T)/dl*100)),top=Math.max(...H.map(r=>r[1]),x.f||0)/100,st=[1,2,5,10,20,25,50,100,200,250,500,1e3,2e3,5e3,1e4].find(s=>top/s<=4)||Math.ceil(top/4),tak=Math.ceil(top/st)*st,Y=v=>100-v/100/tak*100,n=esc(visX(x));
  let d=`M0 ${Y(H[0][1]).toFixed(2)}`;for(const[k,v]of H.slice(1))d+=`H${X(k).toFixed(2)}V${Y(v).toFixed(2)}`;d+='H100';
  // Tallene under de laveste stedene. De som ville ligget oppå hverandre eller prisen nå, står ikke.
  const lav=Math.min(...H.map(r=>r[1])),B=H.map((r,j)=>({d:r[0],v:r[1],m:(X(r[0])+X(H[j+1]?.[0]||i))/2,ned:j>0&&H[j-1][1]>r[1]&&H[j+1]?.[1]>r[1]})).filter(b=>b.ned).sort((a,b)=>a.v-b.v||(a.d<b.d?1:-1)),V=[];for(const b of B)if(b.m>7&&b.m<84&&!(b.m>74&&Math.abs(Y(b.v)-Y(olnPris(x)))<14)&&V.length<3&&V.every(c=>Math.abs(c.m-b.m)>17))V.push(b);
  // Månedene langs bunnen, høyst seks. Er det gått under to måneder, står den første dagen.
  const F=from(a),s=(from(i).getFullYear()-F.getFullYear())*12+from(i).getMonth()-F.getMonth(),M=[];if(dl<60*864e5)M.push([0,fmt(F,{day:'numeric',month:'long'})]);else{const hopp=Math.ceil((s+1)/6);M.push([0,fmt(F,{month:'long'})]);for(let k=hopp;k<=s;k+=hopp){const p=X(key(new Date(F.getFullYear(),F.getMonth()+k,1)));if(p>9&&p<(innerWidth<=600?72:91))M.push([p,fmt(new Date(F.getFullYear(),F.getMonth()+k,1),{month:'long'})])}}
  // Falt prisen nylig, står «now» til venstre for streken ned. Knappen står der det er lengst til en pris, lengst mot høyre når flere er like gode.
  const sist=H.length>1?100-X(H.at(-1)[0]):100,skyv=sist<15?sist:0,fra0=b=>Math.min(prlLuft(),...V.map(c=>Math.abs(c.m-b))),hx=[72,66,60,54,48,42,36,30,24,18,14].filter(h=>h<=72-skyv).reduce((a,h)=>fra0(h)>fra0(a)+.01?h:a),u=prlNaa(x),naaY=Y(olnPris(x)),maks=prlMaks(x);
  return`<div class="prlb" data-prl="${x.s}"><div class="prlg" style="--y:${Y(u*100).toFixed(2)}%;--h:${hx}%"><div class="prla" aria-hidden="true">${Array.from({length:Math.round(tak/st)+1},(_,k)=>`<span style="top:${100-k*st/tak*100}%">${nf(k*st)} kr</span>`).join('')}</div>
    <div class="prlf${olnRab(x)?' ned':''}"><div class="prlu"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Price of ${n} since ${fmt(F,{day:'numeric',month:'long',...medAar(+F)})}. Lowest ${olnKr(lav)}"><path d="${d}"/></svg><i class="prlp" style="top:${naaY}%"></i>${V.map(b=>`<span class="prln${b.v===lav?' lav':''}${prlTekst(b.m,Y(b.v),Y(u*100),hx)}" style="left:${b.m.toFixed(1)}%;top:${Y(b.v).toFixed(1)}%">${olnKr(b.v)}, ${fmt(from(b.d),{day:'numeric',month:'long'})}</span>`).join('')}<span class="prln prlnn${prlOpp(naaY,Y(u*100))?' opp':''}" style="top:${naaY}%${sist<15?`;right:calc(${skyv.toFixed(1)}% + 9px)`:''}">${olnKr(olnPris(x))} now</span>
    <div class="prll"></div><button type="button" class="prlh${prlSatt(x)?' satt':''}" role="slider" aria-label="Tell me when ${n} is this price or less" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="${maks}" aria-valuenow="${u}" aria-valuetext="${nf(u)} kr${prlSatt(x)?'':', not set'}">Tell me at ${nf(u)} kr</button></div>
    <div class="prlm m" aria-hidden="true">${M.map(([p,t])=>`<span style="left:${p.toFixed(1)}%">${t}</span>`).join('')}<span class="prlmi">Today</span></div></div></div>`;
}
// Bare linjen flyttes mens du drar. Resten av siden står.
function prlFlytt(x,v){
  prlDra={s:x.s,v:prlHold(x,v)};const e=document.querySelector(`[data-prl="${x.s}"]`),h=e?.querySelector('.prlh');if(!h)return;
  const t=parseFloat(e.querySelector('.prla>:last-child').textContent.replace(/[^\d]/g,''));const g=e.querySelector('.prlg'),y=100-prlDra.v/t*100,hx=parseFloat(g.style.getPropertyValue('--h'));g.style.setProperty('--y',y+'%');for(const s of e.querySelectorAll('.prln')){const o=parseFloat(s.style.top);if(s.matches('.prlnn'))s.classList.toggle('opp',prlOpp(o,y));else{const k=prlTekst(parseFloat(s.style.left),o,y,hx);s.classList.toggle('prlbv',k===' prlbv');s.classList.toggle('prlov',k===' prlov')}};h.classList.add('satt');h.textContent=`Tell me at ${nf(prlDra.v)} kr`;h.setAttribute('aria-valuenow',prlDra.v);h.setAttribute('aria-valuetext',nf(prlDra.v)+' kr');
}
function prlLagre(){
  clearTimeout(prlT);prlT=0;const d=prlDra,x=d&&olnX(d.s);prlDra=null;if(!x){if(d)draw();if(demo)say('Works in the app on your PC.');return}if(venterPåFil())return draw();
  const før=[x.u,x.sa],p=olnPris(x);if(x.u===d.v)return draw();x.u=d.v;if(p!==null&&p<=d.v*100)x.sa=p;else delete x.sa;varselBorte(i=>i==='onske'+x.s);undone=()=>prlSett(x,...før);save();draw();say(p!==null&&p<=d.v*100?`${visX(x)} is already ${nf(d.v)} kr or less.`:`MAYA tells you when ${visX(x)} is ${nf(d.v)} kr or less.`,true);
}
const prlSett=(x,u,sa)=>{if(u===undefined)delete x.u;else x.u=u;if(sa===undefined)delete x.sa;else x.sa=sa};
const prlFinn=e=>{const b=e.target.closest?.('[data-prl]');return b&&(demo?OLNPROVE():olnL()).find(x=>x.s===b.dataset.prl)};
// Folder raden ut og sammen. Fokus blir på raden, og linjen er neste stopp med Tab.
function prlAapne(s){
  const lukk=prlApen===s,ro=glRolig(),f=()=>document.querySelector(`.oln[data-s="${s}"] .olnmer`);if(prlDra)prlLagre();
  const ferdig=()=>{const inni=lukk&&f()?.contains(document.activeElement);prlApen=lukk?'':s;OLNH.delete(s);glBort();draw();if(inni)document.querySelector(`.oln[data-s="${s}"] .olnb`)?.focus({preventScroll:true});if(lukk)return;const e=f();if(!e)return;if(!ro)e.animate([{height:0,opacity:0},{height:e.offsetHeight+'px',opacity:1}],{duration:260,easing:'cubic-bezier(.22,.8,.24,1)'});setTimeout(()=>f()?.scrollIntoView({block:'nearest',behavior:ro?'auto':'smooth'}),ro?0:270)};
  const e=lukk&&!ro&&f();if(e)e.animate([{height:e.offsetHeight+'px',opacity:1},{height:0,opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).finished.then(ferdig,ferdig);else ferdig();
}
function prlAv(s){const x=olnX(s);if(!x||venterPåFil())return;const før=[x.u,x.sa];prlDra=null;prlSett(x);varselBorte(i=>i==='onske'+s);undone=()=>prlSett(x,...før);save();draw();document.querySelector('.prlh')?.focus({preventScroll:true});say(`MAYA doesn’t follow the price of ${visX(x)}.`,true)}
document.addEventListener('pointerdown',e=>{
  const h=e.target.closest?.('.prlh,.prll'),x=h&&!e.button&&prlFinn(e);if(!x)return;e.preventDefault();document.querySelector('.prlh').focus({preventScroll:true});const r=h.closest('.prlf').getBoundingClientRect(),t=parseFloat(h.closest('.prlg').querySelector('.prla>:last-child').textContent.replace(/[^\d]/g,'')),v0=prlNaa(x),y0=e.clientY,st=prlSteg(x);let rørt=false;document.documentElement.classList.add('prldr');
  const flytt=e=>{const dy=e.clientY-y0;if(!rørt&&Math.abs(dy)<3)return;rørt=true;prlFlytt(x,Math.round((v0-dy/r.height*t)/st)*st)},slutt=e=>{document.removeEventListener('pointermove',flytt);document.removeEventListener('pointerup',slutt);document.removeEventListener('pointercancel',slutt);document.documentElement.classList.remove('prldr');if(e.type==='pointercancel'){prlDra=null;return draw()}if(!rørt&&!(x.u>0))prlFlytt(x,v0);if(prlDra)prlLagre()};
  document.addEventListener('pointermove',flytt);document.addEventListener('pointerup',slutt);document.addEventListener('pointercancel',slutt);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!prlDra&&prlApen&&!$('smeny')&&!$('dlg').open&&e.target.closest?.('.olnut')){e.preventDefault();e.stopPropagation();return prlAapne(prlApen)}
  const x=e.target.closest?.('[data-prl]')&&prlFinn(e);if(!x||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(prlDra){clearTimeout(prlT);prlDra=null;return draw()}return prlAapne(x.s)}
  if(!e.target.matches('.prlh'))return;if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!prlDra)prlFlytt(x,prlNaa(x));return prlLagre()}
  const st=e.shiftKey?1:prlSteg(x),d={ArrowUp:st,ArrowRight:st,ArrowDown:-st,ArrowLeft:-st,PageUp:st*10,PageDown:-st*10}[e.key],v=e.key==='Home'?1:e.key==='End'?prlMaks(x):d?prlNaa(x)+d:0;if(!v&&!d)return;e.preventDefault();prlFlytt(x,v);clearTimeout(prlT);prlT=setTimeout(prlLagre,900);
});
// Går du videre før det er lagret, lagres det da.
document.addEventListener('focusout',e=>{if(prlT&&e.target.matches?.('.prlh')&&e.target.isConnected)prlLagre()});addEventListener('hashchange',()=>{if(prlT)prlLagre();if(location.hash!=='#wishlist'){prlApen='';olnForlat()}});
