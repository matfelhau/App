/* Visningen av sangteksten: et lite felt over bunnlinjen, eller hele høyresiden. Settes inn foran start.js av build.py. */
// Skissene: alt-mulig/skisser/sangtekst. Teksten hentes i sangtekst.js, bare mens visningen er åpen, og lagres aldri. store.lyrside er satt når den skal stå på høyresiden.
let lyrApen=false,lyrFri=false,lyrNaa=-2,lyrT=0,lyrVist='';
const LYRB=368,lyrPlass=()=>innerWidth>=1200&&!document.body.classList.contains('medchat'),lyrSide=()=>!!store.lyrside&&lyrPlass();
// Så bred siden er å regne med. Med sangteksten ved siden av er den smalere enn vinduet.
let sideTatt=0;const sideB=()=>innerWidth-sideTatt;
// Reglene for smale vinduer måler vinduet, ikke siden. Når teksten tar plass til høyre, flyttes grensene like mye. Rammen rundt siden har fortsatt hele vinduet, og får beholde sine.
let lyrRegler=null;
const LYRRAMME=/#(slin|top|side|where|app|brk|nav|mpop|mobk|srull|inng|quick|track|sf|dlg|lyrics|frad|bj)\b|\.(brand|mz|ly|gb|sl[vhr])|\[data-meny|dialog|::backdrop|\.med(?:lyr|chat)|#aich|#npp|#nyo|#skp|#ltp/;
function lyrFinn(){
  lyrRegler=[];for(const ark of document.styleSheets){let R;try{R=ark.cssRules}catch{continue}
    for(let i=0;i<R.length;i++){const r=R[i];if(!(r instanceof CSSMediaRule)||!/width/.test(r.media.mediaText))continue;const alle=[...r.cssRules],ut=alle.filter(x=>LYRRAMME.test(x.selectorText||'')),inn=alle.filter(x=>!ut.includes(x));if(!inn.length)continue;
      const m=r.media.mediaText;if(ut.length){ark.deleteRule(i);ark.insertRule(`@media ${m}{${ut.map(x=>x.cssText).join('')}}`,i);ark.insertRule(`@media ${m}{${inn.map(x=>x.cssText).join('')}}`,++i)}lyrRegler.push([R[i],m])}}
}
function lyrBredde(paa){
  if(document.body.classList.contains('medlyr')===paa)return false;document.body.classList.toggle('medlyr',paa);sideSett();return true;
}
// Det som tar plass ved siden av, er teksten eller en chat som står fast (chatfast.js).
function sideSett(){
  const C=document.body.classList,ny=(C.contains('medlyr')?LYRB:0)+(C.contains('medchat')?chfTatt():0);if(ny===sideTatt)return false;sideTatt=ny;if(!lyrRegler)lyrFinn();
  for(const[r,m]of lyrRegler)r.media.mediaText=ny?m.replace(/([\d.]+)px/g,(_,n)=>+n+ny+'px'):m;return true;
}
const lyrKnapper=()=>`<span class="lyh">${lyrPlass()?`<button class="bt ikon" data-do="lyrbytt" aria-label="${store.lyrside?'Show in a small box':'Keep on the right side'}" title="${store.lyrside?'Show in a small box':'Keep on the right side'}">${ic(store.lyrside?'picture-in-picture-2':'panel-right')}</button>`:''}<button class="bt ikon" data-do="lyrlukk" aria-label="Close" title="Close">${ic('x')}</button></span>`;
const lyrTom=(i,h,t,k='')=>`<div class="lyt">${ic(i)}<b>${h}</b>${t?`<span class="m">${t}</span>`:''}${k}</div>`,lyrKan=()=>!!MUS?.k[3]&&MUS.d>0;
// Pauser i sangen er tre prikker, som fylles til det synges igjen.
const LYRPAUSE='<span class="lyp" role="img" aria-label="Music"><i></i><i></i><i></i></span>';
function lyrPause(e,fra,til,nå){const P=e?.querySelectorAll('.lyp i');if(P?.length)P.forEach((p,j)=>p.style.setProperty('--f',Math.max(0,Math.min(1,(nå-fra)/Math.max(.5,til-fra)*3-j)).toFixed(2)))}
// Linjen som synges er skarp, resten er svakere og mer uskarpt jo lenger unna. Brukes også av siden for en sang (album.js). Alle linjer har samme skrift og skaleres, så ingenting brytes om når linjen skifter.
function lyrFokus(l,i,straks,topp){
  const E=l.children,m=Math.max(0,i);if(straks)l.classList.add('hopp');
  for(let k=0;k<E.length;k++){const e=E[k],d=Math.abs(k-m);e.style.setProperty('--d',Math.min(6,d));e.classList.toggle('na',k===i);e.classList.toggle('for',k<i);e.classList.toggle('fk',d>0&&d<25);if(k===i)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')}
  if(topp)lyrGli(l,E[m],topp,straks);if(straks){void l.offsetWidth;l.classList.remove('hopp')}
}
// Siden rulles med en gang, og linjene glir etter på rad. Står stille når Windows har slått av bevegelser, og når et spill er åpent.
function lyrGli(l,e,topp,straks){
  if(!e)return;const fra=l.scrollTop,h=l.clientHeight;l.scrollTo({top:e.offsetTop-h*topp,behavior:'instant'});const ny=l.scrollTop,dy=Math.max(-h,Math.min(h,ny-fra));if(straks||Math.abs(dy)<1||playing()||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const E=[...l.children],m=E.indexOf(e),S=E.map((c,k)=>[c,k,c.offsetTop]).filter(x=>x[2]>ny-h&&x[2]<ny+h*2);for(const[c,k]of S)c.animate([{translate:`0 ${dy}px`},{translate:'0 0'}],{duration:800,delay:45*Math.max(0,Math.min(8,k-m+1)),easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards',composite:'add'});
}
const lyrVent=t=>`<div class="lyt" role="status"><span class="m">${tekstSen(t)?'Finding the lyrics':''}</span></div>`;
function lyrInnhold(){
  if(teksth==='feil')return[lyrTom('wifi-off','No contact right now','The song keeps playing.','<button class="bt" data-do="lyrigjen">Try again</button>'),''];
  if(tekstTom())return[lyrVent(Date.now()),''];
  if(teksth==='ingen')return[lyrTom('search','No lyrics for this song','They may show up later.',`<button class="bt" data-do="musapne">${ico('Spotify')}Open Spotify</button>`),''];
  if(teksth!=='klar'||!SANGT)return[lyrVent(tekstT),''];
  if(SANGT.L.length){const k=lyrKan();return[`<div class="lyl" tabindex="-1">${SANGT.L.map(([s,t],i)=>k?`<button data-do="lyrgaa" data-id="${i}" tabindex="-1" aria-description="Go to ${musKlokke(s)}"><span>${t?esc(t)+lysUnder(i):LYRPAUSE}</span></button>`:`<p>${t?`<span>${esc(t)}${lysUnder(i)}</span>`:LYRPAUSE}</p>`).join('')}</div><button class="bt bk lyb2" data-do="lyrfolg" hidden>Back to the song</button>`,k?'Press a line to go there':'']}
  if(SANGT.R.length)return[`<div class="lyl fri" tabindex="0">${SANGT.R.map((t,i)=>`<p>${esc(t)}${lysUnder(i)}</p>`).join('')}</div>`,'Scroll to read. This song has no timing'];
  return[lyrTom('music','Just music','This one has no words.'),''];
}
/* Boksen vokser opp fra spilleren når du åpner den, og går samme vei ned når du lukker (Mathias valgte A 2.1.2027, an-lyr). Bare når du trykker, ikke når musikken tar slutt eller begynner igjen. */
// Lukket står boksen selv til den er nede. Da er lyrNed satt, og ingenting i den kan trykkes på. Snur du midt i, går den videre derfra den er.
let lyrNed=null;const LYRT={duration:400,easing:'cubic-bezier(.32,.72,0,1)'},LYRKANT=[{clipPath:'inset(92% 0 0 0)',transform:'translateY(8px)',opacity:0},{clipPath:'inset(-40px)',transform:'none',opacity:1}];
const lyrGaar=()=>$('lyrics').getAnimations().find(a=>a.id==='glid'&&a.playState!=='finished');
function lyrGlid(opp){
  const e=$('lyrics'),f=lyrGaar(),c=f&&getComputedStyle(e),naa=c&&{clipPath:c.clipPath,transform:c.transform,opacity:+c.opacity};f?.cancel();lyrNed=null;e.inert=false;e.removeAttribute('style');if(e.hidden||glRolig())return;
  // Siden får plassen tilbake med en gang. Da må teksten ligge over den og ikke i rutenettet, ellers flytter den alt.
  if(!opp&&e.classList.contains('side')){const r=e.getBoundingClientRect();e.style.cssText=`position:fixed;inset:${r.top}px auto auto ${r.left}px;width:${r.width}px;height:${r.height}px;margin:0`}
  const[n,o]=LYRKANT,a=glSpill(e,opp?[naa||n,{opacity:1,offset:.2},o]:[naa||o,...(naa&&naa.opacity<1?[]:[{opacity:1,offset:.8}]),n],LYRT);a.finished.catch(()=>{});
  if(opp)return lyrFram();lyrNed=a;e.inert=true;a.finished.then(()=>{if(lyrNed===a){lyrNed=null;lyrTegn()}},()=>{});
}
// Teksten toner fram mens boksen vokser. Kommer den først midt i, eller tegnes den på nytt, følger den takten til boksen.
function lyrFram(){
  const a=lyrNed?null:lyrGaar(),l=$('lyrics').querySelector('.lyl');if(!a||!l||l.getAnimations().some(a=>a.id==='glid'))return;
  const t=glSpill(l,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:LYRT.duration});if(a.startTime!==null)t.startTime=a.startTime;
}
function lyrTegn(){
  const e=$('lyrics'),vis=lyrApen&&!!MUS;if(!vis){if(lyrBredde(false))draw();if(lyrNed)return;e.inert=false;e.removeAttribute('style');if(!e.hidden){e.hidden=true;e.replaceChildren();lyrVist=''}clearTimeout(lyrT);lyrT=0;return}
  const side=lyrSide(),nk=[MUS.t,MUS.a,MUS.nr,!!MUS.bilde?.naturalWidth,lyrKan(),teksth,tekstT,tekstTom(),side,!!store.lyrside,lyrPlass(),lysSe()].join('\n');e.className=side?'side':'';e.hidden=false;if(lyrBredde(side))draw();
  if(nk!==lyrVist){
    const f=e.contains(document.activeElement)&&(document.activeElement.dataset.do||'e'),fid=f==='lysvis'&&document.activeElement.dataset.id;lyrVist=nk;lyrNaa=-2;lyrFri=false;const[h,u]=lyrInnhold();
    e.innerHTML=`<header><span class="lyo">${MUS.bilde?.naturalWidth?'':ico('Spotify')}</span><div><b class="el" title="${esc(MUS.t)}">${esc(MUS.t)}</b>${MUS.a?`<button class="el mza" data-do="musartist" title="Open ${esc(MUS.a)}">${esc(MUS.a)}</button>`:''}</div>${lyrKnapper()}</header>${lysValg()}${h}<footer><span>${u}</span><span data-tip="MAYA sends the song and the artist to lrclib.net\nThe lyrics are never saved, only which words are in the songs you play, so you can search for a line">Lyrics from LRCLIB</span></footer>`;
    if(MUS.bilde?.naturalWidth){const i=new Image;i.src=MUS.bilde.src;i.alt='';e.querySelector('.lyo').append(i)}if(f)(f!=='e'&&e.querySelector(`[data-do="${f}"]${fid?`[data-id="${fid}"]`:''}:not([tabindex="-1"])`)||e).focus({preventScroll:true});
    lyrFram();
  }
  lyrTikk();
}
// Neste linje venter akkurat så lenge som den skal, men aldri over et halvt sekund, så spoling og pause merkes med en gang.
function lyrTikk(){
  clearTimeout(lyrT);lyrT=0;const l=$('lyrics').querySelector('.lyl');if(!lyrApen||!MUS||!l||!SANGT?.L.length)return;const nå=musTid(),i=linjeNaa(SANGT.L,nå);
  if(i!==lyrNaa){const E=l.children;if(lyrKan())for(let k=0;k<E.length;k++)E[k].tabIndex=k===Math.max(0,i)?0:-1;const første=lyrNaa===-2;lyrNaa=i;lyrFokus(l,i,første,lyrFri?0:LYRTOPP)}
  const n=SANGT.L[i+1]?.[0];if(i>=0)lyrPause(l.children[i],SANGT.L[i][0],n??MUS.d,nå);lyrT=setTimeout(lyrTikk,MUS.s==='spiller'&&n?Math.max(30,Math.min(500,(n-nå)*1e3+15)):500);
}
// Linjen som synges, holdes i øvre tredel.
const LYRTOPP=.3;function lyrRull(){const l=$('lyrics').querySelector('.lyl');if(l)lyrGli(l,l.children[Math.max(0,lyrNaa)],LYRTOPP)}
const lyrSlipp=()=>{if(lyrFri||!SANGT?.L.length)return;lyrFri=true;const l=$('lyrics').querySelector('.lyl');l?.toggleAttribute('data-fri',true);const b=$('lyrics').querySelector('.lyb2');if(b)b.hidden=false};
function lyrFolg(){lyrFri=false;$('lyrics').querySelector('.lyl')?.removeAttribute('data-fri');const b=$('lyrics').querySelector('.lyb2');if(b)b.hidden=true;lyrRull()}
// Kalles hver gang bunnlinjen tegnes. Ny sang henter ny tekst.
let lyrKo=false;const lyrHent=()=>{tekstHent().then(lyrTegn);for(const t of[TEKSTVENT,800])setTimeout(lyrTegn,t+1)};
function lyrSjekk(vis){
  if(!lyrApen){if(!$('lyrics').hidden)lyrTegn();return}if(!own||store.musikk===false){lyrApen=false;return lyrUtsatt()}
  if(vis&&tekstNy())lyrHent();lyrUtsatt();
}
// draw() kaller bunnlinjen, så visningen tegnes rett etterpå og ikke midt i.
const lyrUtsatt=()=>{if(lyrKo)return;lyrKo=true;queueMicrotask(()=>{lyrKo=false;lyrTegn()})};
function lyrLukk(){lysStopp();const inne=$('lyrics').contains(document.activeElement);lyrApen=false;lyrGlid(false);tegnStatus();lyrTegn();if(inne||document.activeElement===document.body)$('lyrk')?.focus({preventScroll:true})}
const lyrSett=side=>{if(side)store.lyrside=1;else delete store.lyrside;if(loaded)save()};
const LYRDO={lyr:()=>{if(lyrApen)return lyrLukk();if(!MUS)return;lyrApen=true;if(teksth==='feil')tekstFor='';tegnStatus();lyrTegn();lyrGlid(true);$('lyrics').focus({preventScroll:true})},lyrlukk:lyrLukk,lyrfolg:lyrFolg,lyrbytt:()=>{lyrSett(!store.lyrside);lyrTegn()},lyrvalg:k=>{lyrSett(k==='side');draw()},
  lyrigjen:()=>{lyrHent();lyrTegn()},lyrgaa:i=>{const r=SANGT?.L[i];if(!r||!lyrKan())return;musSpol(r[0]);lyrFolg();lyrTikk()}};
document.addEventListener('wheel',e=>{if(e.target.closest?.('.lyl'))lyrSlipp()},{passive:true});document.addEventListener('touchmove',e=>{if(e.target.closest?.('.lyl'))lyrSlipp()},{passive:true});document.addEventListener('pointerdown',e=>{if(e.target.matches?.('.lyl'))lyrSlipp()});
document.addEventListener('keydown',e=>{
  if(!lyrApen||$('dlg').open||$('smeny')||!e.target.closest?.('#lyrics,#lyrk'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return lyrLukk()}
  const l=$('lyrics').querySelector('.lyl');if(!l||l.classList.contains('fri'))return;if(['PageUp','PageDown'].includes(e.key))return lyrSlipp();const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d||!e.target.closest('#lyrics')||!lyrKan())return;e.preventDefault();const B=[...l.children],i=B.indexOf(document.activeElement);lyrSlipp();B[Math.max(0,Math.min(B.length-1,i<0?Math.max(0,lyrNaa):i+d))].focus();
},true);
addEventListener('resize',()=>{if(lyrApen)lyrTegn()});
// Er nettet tilbake, prøves det som feilet på nytt av seg selv. Teksten på sangsiden venter til du er ferdig å spille.
addEventListener('online',()=>{if(lyrApen&&MUS&&teksth==='feil')LYRDO.lyrigjen();if(SANGX?.h==='feil'&&!playing()&&page==='musikk'){SANGX=null;soft()}});
