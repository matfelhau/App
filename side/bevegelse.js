/* Bevegelse: alt som glir i MAYA, samlet her. Settes inn rett etter start.js av build.py. */
// Siden tegnes på nytt ved hvert trykk, så alt på den er nytt og har ingenting å gli fra. Derfor leses plass, størrelse og verdi rett før tegningen, og det som er blitt annerledes, spilles av fra det gamle til det nye.
// Er verdien lik, skjer det ingenting. Tegnes siden på nytt midt i en bevegelse, leses det som står på skjermen da, så den fortsetter derfra og begynner aldri forfra.
const GLK='cubic-bezier(.22,.8,.24,1)',GLSTOR='cubic-bezier(.32,.72,0,1)',GLID=220;
// Helt stille når Windows ber om mindre bevegelse, når vinduet ikke vises, og mens du er i et spill.
// Menyene på siden, og knappen de hører til. De tre feltene øverst på PC time har samme knapp, så der teller det hvilken.
const GLMENY='.kalw>:is(.kal,.tpm)',glKnapp=w=>{const d=w?.querySelector('[data-do]')?.dataset;return d?d.do==='toppapne'?d.do+d.id:d.do:''};
const glRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||roBorte()||document.body.classList.contains('lesinn')||!!playing()&&!document.hasFocus();
let glTid=-1e4,glPil=null,glKilde=null,glVar={h:'',b:null},glMin=0,glBja=0,glTopp=null;
const glNaa=()=>performance.now(),glFersk=()=>glNaa()-glTid<900,glSpill=(e,k,o={})=>e.animate(k,{id:'glid',duration:GLID,easing:GLK,...o});
const glAlle=(s,rot=document)=>[...rot.querySelectorAll(s)],glSynlig=r=>r.width>0&&r.bottom>0&&r.top<innerHeight;
// Tegnes siden på nytt midt i en bevegelse, går den samme bevegelsen videre på det nye elementet, akkurat der den var. Starttiden settes, for med currentTime står den stille i et par bilder mens nettleseren gjør den klar. Har den ikke rukket å starte ennå, venter den nye også på det første bildet, ellers var den ferdig før du så den når tegningen tok tid.
const glGaar=e=>e.getAnimations().filter(a=>a.id==='glid'&&a.playState==='running').map(a=>[a.effect.getKeyframes(),a.effect.getTiming(),a.startTime===null&&!a.currentTime?null:a.currentTime]),glVidere=(e,L)=>{for(const[k,t,n]of L){const a=glSpill(e,k,t);if(n!==null)a.startTime=document.timeline.currentTime-n}};
// Det siste du gjorde. Lister og sider glir bare når det var du som endret dem.
for(const t of['click','keydown','change','drop'])addEventListener(t,e=>{glTid=glNaa();if(t!=='click')return;
  const b=e.target.closest?.('button,a'),s=e.target.closest?.('[data-spill]');glPil=b&&glRetning(b);glKilde=s?.dataset.spill||e.target.closest?.('.bpn')?.dataset.spill||''},true);
addEventListener('popstate',()=>{glTid=glNaa();glPil=null});
// Pilene som blar i dager, uker, måneder og år.
// Bare piler på selve siden. Neste og forrige sang i musikklinjen bytter ikke side.
const glRetning=b=>{const m=/\b(before|previous|earlier)\b|\b(after|next|later)\b/i.exec(b.getAttribute('aria-label')||b.title||'');return m&&b.closest('#view,#head')&&!b.textContent.trim()?{d:m[1]?-1:1,s:b.closest('section')?0:1,gj:b.dataset.do}:null};
/* ---------- Det som leses før tegningen ---------- */
// Den valgte i en gruppe: plata i menyen og valgknappene, og streken under fanene.
const GLGR='#nav,.ss,.fnr',GLPAA='[aria-pressed=true],[aria-current=page],[aria-current=true],[aria-selected=true]';
const glGrId=g=>g.id||g.className.replace(/ ?(trang\d?)/g,'')+'|'+glAlle('button,a',g).slice(0,8).map(b=>(b.dataset.do||'')+(b.dataset.nk||b.dataset.id||b.textContent)).join();
function glGrupper(){
  const M=new Map;for(const g of glAlle(GLGR)){const p=g.querySelector(':scope>.glplate'),a=g.querySelector(GLPAA);if(!a)continue;const o=g.getBoundingClientRect(),r=(p||a).getBoundingClientRect();if(r.width)M.set(glGrId(g),{x:r.left-o.left+g.scrollLeft,y:r.top-o.top+g.scrollTop,w:r.width,h:r.height,b:a.dataset.nk||a.dataset.id||a.textContent,gaar:!!p})}
  return M;
}
// Radene og kortene som kan bytte plass: [hvor, nøkkelen].
const GLRAD=[['.mu>[data-mest]','mest'],['.bib .spk[data-spill]','spill'],['.bib .blr[data-spill]','spill'],['.uk[data-uke]','uke'],['.uk .urw[data-k]','k'],['.ud>.okx[data-okt]','okt'],['.aiov [data-okn]','okn'],['.ks>[data-id]','id'],['[data-folger]','folger'],['.spnx li[data-kq]','kq'],
  // Lister som bare glir når du har trykket, ikke når tiden løper og to rader bytter plass. ms er hvor lenge.
  ['#pgl tr[data-prog]','prog',{ms:360}],
  // Den som går opp, ligger øverst.
  ['.rl[data-do=ringtype]','id',{ms:400,stil:y=>({position:'relative',zIndex:y>0?2:1})}],
  // Kampene i Stats, når du sorterer fra overskriften (Mathias valgte A 2.1.2027, an-kamp).
  ['.stttb tr[data-kid]','kid',{ms:380,stil:y=>({position:'relative',zIndex:y>0?2:1})}]];
// Clips, Screenshots, Wishlist, Codes og Spending: rutene og radene gjør bare plass når siden ber om det med glBort, ikke når du velger noe annet å se på.
const GLBORT=[[':is(.oqgr,.oqgru)>[data-oqt]','oqt'],['.oqgr>[data-clb]','clb'],['.sbg>.sbt[data-rute]','rute'],['.sbg.sbfa .sbo[data-bunke]','bunke'],['.sbpg>.sbo[data-bunke]','bunke'],['.olns .oln[data-s]','s'],['.olns .olnhd','g'],['.kdrr[data-kdr]','kdr'],['.kdrspill>[data-kdrg]','kdrg'],['.pzl>li[data-pz]','pz']];
let glBortTil=0;const glBort=()=>{glTid=glNaa();glBortTil=glTid+900},glRadene=()=>glNaa()<glBortTil?[...GLRAD,...GLBORT]:GLRAD;
// Hvor langt ned en rute er skjøvet akkurat nå, mens den glir på plass.
const glSkyv=e=>{const t=e.closest('[data-rute]')||e;return parseFloat(getComputedStyle(t).translate.split(' ')[1])||0};
function glRader(){
  return glKart(glRadene().flatMap(([s,d])=>glAlle('#view '+s).map(e=>{const r=e.getBoundingClientRect();return[s+e.dataset[d],{x:r.left,y:r.top,syn:glSynlig(r)}]})));
}
// Lister du kan samle i grupper: radene gjør plass, og overskriftene kommer fram i mellomrommet (Mathias valgte A 2.1.2027, an-allgr). [lista, nøkkelen til en rad, hva den er samlet på].
const GLSAM=[['.oat','okt',()=>document.querySelector('[data-do=oasam][aria-pressed=true]')?.dataset.id],
  // PC time: programmer som skal lenger enn 110 piksler, toner inn, så de ikke krysser de andre (an-pcgr).
  ['#pgl','prog',()=>document.querySelector('[data-do=pcgrp]')?.ariaPressed,110]];
const glSamRader=(l,d)=>glAlle('tbody tr',l).map(e=>[e.dataset[d]||'g'+e.textContent,e]);
const glSamFor=()=>GLSAM.map(([s,d,paa])=>{const l=document.querySelector('#view '+s);if(!l)return null;const gaar=l.getAnimations({subtree:true}).some(a=>a.id==='glid'),R=glSamRader(l,d);return{v:paa(),n:R.map(r=>r[0]).join('\n'),gaar,M:glKart(R.map(([k,e])=>[k,{r:e.getBoundingClientRect(),G:gaar?glGaar(e):[]}]))}});
// Svarer med listene den har tatt seg av, så radene ikke også glir som i GLRAD.
function glSamGli(F){
  const tatt=new Set,P=[],m=innerHeight/2;GLSAM.forEach(([s,d,paa,fjern],i)=>{
    const f=F[i],l=document.querySelector('#view '+s);if(!f||!l)return;const ny=f.v!==paa();if(!ny&&!f.gaar)return;const R=glSamRader(l,d);
    if(!ny){if(R.map(r=>r[0]).join('\n')!==f.n)return;tatt.add(s);for(const[k,e]of R)P.push([e,f.M.get(k)?.G]);return}
    if(!glFersk())return;tatt.add(s);const b=(l.querySelector('table')||l).getBoundingClientRect();
    for(const[k,e]of R){
      const g=f.M.get(k),r=e.getBoundingClientRect(),y=g&&g.r.top-r.top;if(!glSynlig(r)&&!(g&&glSynlig(g.r)))continue;
      // Det som er nytt, eller skulle krysset mange andre på veien, toner inn når radene har gjort plass.
      if(!g||fjern&&Math.abs(y)>fjern){P.push([e,[[[{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:400,easing:'linear'},null]]]);continue}if(Math.abs(y)<1)continue;
      // Aldri utenfor lista, som i glFlytt.
      const z={background:'var(--card)',position:'relative',zIndex:y>0?3:1},y1=Math.max(b.top-r.top,Math.min(b.bottom-r.bottom,Math.max(-m,Math.min(m,y))));P.push([e,[[[{transform:`translateY(${y1}px)`,...z},{transform:'none',...z}],{duration:420,easing:GLSTOR},null]]]);
    }
  });
  for(const[e,G]of P)if(G)glVidere(e,G);return tatt;
}
// Et tall som bare går et hårstrå mens tiden løper, er ingen endring.
const glUlik=(a,b)=>{const A=a.match(/-?[\d.]+/g)||[],B=b.match(/-?[\d.]+/g)||[];return A.length!==B.length||A.some((v,i)=>Math.abs(v-B[i])>.15)};
const GLSOY='#plot.dsy .col[data-t]>p',GLBUE='.gqr circle.f,.hlv path[data-rt]',glBueId=e=>e.dataset.rt||'g'+(e.closest('article')?.querySelector('[data-spill]')?.dataset.spill||'');
// Nøkler som finnes to ganger, kan ikke skilles fra hverandre og glir ikke.
const glKart=P=>{const M=new Map;for(const[k,v]of P)M.set(k,k&&!M.has(k)?v:null);return M};
const glBryt=e=>e.id||e.getAttribute('aria-label')||[e.name,...Object.values(e.dataset),e.closest('label')?.textContent].filter(Boolean).join('|'),glStil=(e,p)=>{const c=getComputedStyle(e,p);return p?c.translate:c.backgroundColor};
const glTall=()=>glAlle('#view .kp .v b,#view .hlv>div>b').map(e=>e.querySelector('.lvs')?'':e.childElementCount?null:e.textContent);
const glCover=()=>{const e=document.querySelector('#slin .mzb');return e?{k:document.querySelector('#slin .mzt b')?.textContent||'',e:e.firstElementChild,r:e.getBoundingClientRect()}:null};
function glFor(){
  const F={side:glVar.h,form:glVar.f,bpan:glVar.b,hode:hbFor(),liga:lgtRader(),pall:lgpFor(),kdr:kdrFor(),oln:olnpFor(),stt:sttFor(),klv:kvReiseFor(),coins:cnFor(),mnd:mndbFor(),pzso:pzsoFor(),cmku:cmkuFor(),msku:mskuFor(),gmsg:gmsgFor(),drnp:drnpFor(),boss:bossFor(),str:stFor(),vei:veiFor(),snart:snartFor(),mm:mmFor(),kser:kserFor(),art:artReiseFor(),oar:oarFor(),pvk:pvkFor(),idl:idFor(),bibf:bibfFor(),sam:glSamFor(),gr:glGrupper(),rad:glRader(),kal:glAlle(GLMENY)};
  F.bryt=glKart(glAlle('#view .sw').map(e=>[glBryt(e),[e.checked,glStil(e,'::after'),glStil(e)]]));
  F.bar=glKart(glAlle('#view .mu>[data-mest]').map(e=>[e.dataset.mest,e.querySelector('.bar>i')?.getBoundingClientRect().width]));
  F.soy=glAlle(GLSOY).map(p=>[...p.children].map(i=>[i.style.background,i.getBoundingClientRect().height]));
  F.bue=glKart(glAlle(GLBUE).map(e=>{const c=getComputedStyle(e);return[glBueId(e),[c.strokeDasharray,c.strokeDashoffset]]}));
  F.kurve=glAlle('#plot:not(.dsy)>svg>path:not(.lys)').map(e=>e.getAttribute('d')||'');
  F.hake=new Map(glAlle('.gqh[data-id],.gqH[data-id]').map(e=>[e.dataset.id,e.getAttribute('aria-pressed')]));F.tall=glTall();
  F.okt=glOktFor();const h=$('head'),b=h.querySelector(':scope>.bi');F.topp=h.classList.contains('hbi')?{k:b?.dataset.pic||h.querySelector(':scope>.app,:scope>.stor')?.dataset.spill||'',e:b}:null;
  F.kort=glBildeFra(glKilde);F.he=glVar.h.startsWith('spill|')&&document.querySelector('.he[data-spill]');if(F.he)F.he={id:F.he.dataset.spill,r:F.he.getBoundingClientRect(),i:F.he.querySelector('.bi img')};
  return F;
}
const glForm=()=>menyForm()+undMeny();
// Hvor du er: siden, spillet og fanen.
const glHer=()=>[page,sideNavn,page==='okter'?'':faHer(),faSubNaa(),document.querySelector('#head .fnr '+GLPAA)?.dataset.id||''].join('|');
const glBildeFra=id=>{if(!id)return null;const e=glAlle(`#view [data-spill="${CSS.escape(id)}"]`).map(e=>e.querySelector('.bi img')).find(i=>i&&glSynlig(i.getBoundingClientRect()));return e?{id,i:e,r:e.parentElement.getBoundingClientRect()}:null};
/* ---------- Det som spilles av etterpå ---------- */
// Alt leses før noe endres. Hver veksling mellom de to får nettleseren til å regne ut hele siden på nytt.
function glPlater(G){
  const P=[],L=[];
  for(const g of glAlle(GLGR)){
    if('gli'in g.dataset)continue; // Undersidene folder seg ut, så plassen er ikke klar ennå.
    const f=G.get(glGrId(g)),a=g.querySelector(GLPAA);if(!f||!a||!f.gaar&&f.b===(a.dataset.nk||a.dataset.id||a.textContent))continue;
    // I sidemenyen flyttes plata bare med translate. Da går den i egen tråd hos nettleseren, og hakker ikke selv om siden er tung å tegne. Tegnes siden på nytt imens, får den gå ferdig.
    const meny=g.matches('#nav')&&menyForm()!=='topp',p0=g.querySelector(':scope>.glplate');if(meny&&p0&&p0.glTil===(a.dataset.nk||'')&&a.matches('.glvalgt'))continue;
    p0?.remove();for(const e of glAlle('.glvalgt',g))e.classList.remove('glvalgt');P.push([g,f,a,meny]);
  }
  for(const[g,f,a,meny]of P){
    const o=g.getBoundingClientRect(),r=a.getBoundingClientRect(),x=r.left-o.left+g.scrollLeft,y=r.top-o.top+g.scrollTop;if(!r.width||Math.abs(x-f.x)<1&&Math.abs(y-f.y)<1&&Math.abs(r.width-f.w)<1)continue;
    const c=getComputedStyle(a),p=document.createElement('i'),strek=g.matches('.fnr');p.className='glplate';p.setAttribute('aria-hidden','true');
    p.style.cssText=`left:${x-g.clientLeft}px;top:${y-g.clientTop}px;width:${r.width}px;height:${r.height}px;border-radius:${c.borderRadius};`+(strek?`border-bottom:2px solid ${c.borderBottomColor}`:`background:${c.backgroundColor};box-shadow:${c.boxShadow}`);
    p.glTil=a.dataset.nk||'';L.push([g,a,p,meny?[{translate:`${f.x-x}px ${f.y-y}px`},{translate:'0 0'}]:[{translate:`${f.x-x}px ${f.y-y}px`,width:f.w+'px',height:f.h+'px'},{translate:'0 0',width:r.width+'px',height:r.height+'px'}],meny?140:GLID]);
  }
  for(const[g,a,p,K,duration]of L){g.append(p);a.classList.add('glvalgt');glSpill(p,K,{duration}).finished.then(()=>{p.remove();a.classList.remove('glvalgt')},()=>{})}
}
function glFlytt(F){
  const nye=[],P=[],m=innerHeight/2;for(const[s,d,o]of glRadene()){
    if(o&&!glFersk()||F.tatt?.has(s.split(' ')[0]))continue;const inn=[],n0=P.length;
    for(const e of glAlle('#view '+s)){
      const f=F.rad.get(s+e.dataset[d]),r=e.getBoundingClientRect();if(!f){if(f===undefined&&glSynlig(r))inn.push(e);continue}
      let x=f.x-r.left,y=f.y-r.top;if(Math.abs(x)+Math.abs(y)<1||!f.syn&&!glSynlig(r))continue;
      // Aldri utenfor lista si, ellers får boksen den ruller i, et rullefelt mens raden glir.
      if(o){const l=e.parentElement.getBoundingClientRect();y=Math.max(l.top-r.top,Math.min(l.bottom-r.bottom,y))}
      // Langt unna: gli inn fra kanten av det du ser, ikke gjennom hele siden.
      const B=s[1]==='u'?{}:{background:'var(--card)',...o?.stil?.(y)};P.push([e,[{translate:`${x}px ${Math.max(-m,Math.min(m,y))}px`,...B},{translate:'0 0',...B}],o?.ms||300]);
    }
    // Står alle de andre stille, er det bare vist flere rader, og da toner ingenting inn.
    if(!o||P.length>n0)nye.push(...inn);
  }
  for(const[e,K,duration]of P)glSpill(e,K,{duration,easing:GLSTOR});return nye;
}
function glSoyler(S){
  glAlle(GLSOY).forEach((p,j)=>{const G=S[j]||[],B=new Map(G);[...p.children].forEach((i,n)=>{const h=i.getBoundingClientRect().height,f=B.get(i.style.background)??0;if(Math.abs(h-f)>=1)glSpill(i,[{height:f+'px',minHeight:0},{height:h+'px',minHeight:0}],{duration:320})})});
}
// En kurve som et likt antall punkter fra venstre til høyre, så to perioder med ulikt antall dager kan gli over i hverandre.
const GLN=96;
// Regnes ut av tallene i kurven. Å spørre nettleseren om hvert punkt (getPointAtLength) tok over 300 ms for to år med uker.
function glRegnPunkter(d){
  if(/[^MCLZz\d.\-+e\s,]/.test(d))return null;const bunn=/[Zz]\s*$/.test(d),S=[...d.matchAll(/([MCLZz])([^MCLZz]*)/g)].map(m=>[m[1],(m[2].match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g)||[]).map(Number)]),P=[],n=Math.max(8,Math.ceil(GLN*3/S.length));
  for(const[k,T]of S){
    if(/z/i.test(k))break;const q=k==='C'?6:2;if(!T.length||T.length%q)return null;
    for(let i=0;i<T.length;i+=q){if(!P.length){P.push([T[0],T[1]]);continue}const[x,y]=P.at(-1);
      if(q===2){if(T[i]<x+(bunn&&P.length>1?.01:-.01))return P;P.push([T[i],T[i+1]]);continue}
      const[a,b,c,e,f,g]=T.slice(i,i+6);for(let j=1;j<=n;j++){const t=j/n,u=1-t,A=u*u*u,B=3*u*u*t,C=3*u*t*t,E=t*t*t,X=A*x+B*a+C*c+E*f;if(X<P.at(-1)[0]-.01)return P;P.push([X,A*y+B*b+C*e+E*g])}}
  }
  return P;
}
function glMaalPunkter(d){
  const e=document.createElementNS('http://www.w3.org/2000/svg','path'),P=[];e.setAttribute('d',d);const L=e.getTotalLength();if(L>0)for(let i=0;i<=GLN*3;i++){const q=e.getPointAtLength(L*i/(GLN*3));if(P.length&&q.x<P.at(-1)[0]-.01)break;P.push([q.x,q.y])}return P;
}
function glPunkter(d){
  const D=d.split(/(?=M)/).filter(Boolean);if(D.length!==1)return null;const bunn=/[Zz]\s*$/.test(d),P=glRegnPunkter(d)||glMaalPunkter(d);
  if(P.length<4)return null;const a=P[0][0],b=P.at(-1)[0];if(!(b>a))return null;const Y=[];let j=0;for(let i=0;i<=GLN;i++){const x=a+(b-a)*i/GLN;while(j<P.length-2&&P[j+1][0]<x)j++;const[p,q]=[P[j],P[j+1]],t=q[0]>p[0]?Math.max(0,Math.min(1,(x-p[0])/(q[0]-p[0]))):0;Y.push([x,p[1]+(q[1]-p[1])*t])}
  return{Y,bunn};
}
const glSti=({Y,bunn})=>'M'+Y.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+(bunn?`L${Y.at(-1)[0].toFixed(2)} 100L${Y[0][0].toFixed(2)} 100Z`:'');
function glKurver(K){
  const N=glAlle('#plot:not(.dsy)>svg>path:not(.lys)');if(!K.length||K.length!==N.length||N.every((e,i)=>e.getAttribute('d')===K[i]))return;let gikk=false;
  N.forEach((e,i)=>{const d=e.getAttribute('d')||'';if(d===K[i])return;const a=glPunkter(K[i]),b=glPunkter(d);if(!a||!b||a.bunn!==b.bunn)return;gikk=true;glSpill(e,[{d:`path("${glSti(a)}")`},{d:`path("${glSti(b)}")`}],{duration:380})});
  if(gikk)for(const e of glAlle('#plot>:is(.pk,.tp,.lvp),#plot>svg>.lys'))glSpill(e,[{opacity:0},{opacity:0,offset:.6},{opacity:getComputedStyle(e).opacity}],{duration:480,easing:'linear'});
}
// Bare sifrene som endrer seg, ruller. Teksten i siden er den samme hele tiden, og tallene som ruller, er bare tegnet.
function glRull(e,fra,til){
  if(fra===til||!/\d/.test(fra)||!/\d/.test(til)||til.length>16)return false;const F=[...fra],T=[...til],n=F.length-T.length; // Sammenlignes bakfra, så enere står mot enere.
  e.replaceChildren(...T.map((c,i)=>{const g=F[i+n]||'';if(c===g||!/\d/.test(c))return document.createTextNode(c);const s=document.createElement('span');s.className='glrull';s.dataset.fra=/\d/.test(g)?g:'';s.dataset.til=c;s.textContent=c;return s}));
  // Begge sifrene blir stående der de endte til teksten settes tilbake. Ellers ligger det gamle oppå det nye et øyeblikk, og det blinker.
  // Først når sifrene står på siden, for en bevegelse på ::before ser ikke ut til å gjelde før det.
  for(const s of e.children)for(const[p,a,b]of[['::before','0','-100%'],['::after','100%','0']])glSpill(s,[{translate:'0 '+a},{translate:'0 '+b}],{duration:420,fill:'forwards',pseudoElement:p});
  setTimeout(()=>{if(e.isConnected&&e.querySelector('.glrull'))e.textContent=til},440);return true;
}
// Tallene som teller sekunder, bytter minutt av seg selv mellom tegningene. De ruller når minuttet er fullt.
function glMinutt(){
  clearTimeout(glMin);const e=document.querySelector('#view .kp .lvt');if(!e)return;const s=+getComputedStyle(e).getPropertyValue('--ls')||+e.style.getPropertyValue('--fra'),igjen=60-s%60;if(igjen>19)return;
  glMin=setTimeout(()=>{if(glRolig())return;for(const e of glAlle('#view .kp .lvt')){const m=Math.round((+getComputedStyle(e).getPropertyValue('--ls')||0)/60),ny=dur(m),r=document.createElement('span');r.className='gllive';r.setAttribute('aria-hidden','true');e.append(r);if(!glRull(r,dur(m-1),ny)){r.remove();continue}e.classList.add('glteller');setTimeout(()=>{r.remove();e.classList.remove('glteller')},430)}},igjen*1e3);
}
// Et bilde som reiser fra ett sted til et annet, over alt annet.
function glReise(i,fra,til,o={}){
  const k=i.cloneNode();k.removeAttribute('id');const b=document.createElement('div');b.className='glreise';b.setAttribute('aria-hidden','true');b.append(k);document.body.append(b);const R=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const T=o.tid||360;glSpill(b,[R(fra),R(til)],{duration:T,easing:GLSTOR,fill:'forwards'});glSpill(b,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:T+80,easing:'linear',fill:'forwards'}).finished.finally(()=>b.remove());
}
// Et bilde som vokser fra ruta si til hele bildet, og krymper tilbake dit. Ruta viser et utsnitt, så hele bildet legges der det ville ligget bak ruta, og resten klippes bort. Da strekkes det aldri.
// Kopien er så stor som det store bildet hele veien og flyttes bare med transform. Den er en popover, for ellers ville den ligget bak dialogen.
let glVokser=null;const glVoksSlutt=()=>{const v=glVokser;glVokser=null;if(!v)return;v.b.remove();v.slutt?.()};
// Hele bildet inni flaten S, og det ruta viser: u er det av den som synes på skjermen, når det som ruller bort er trukket fra.
const glHele=(S,a)=>{const w=Math.min(S.width,S.height*a),h=w/a;return{x:S.left+(S.width-w)/2,y:S.top+(S.height-h)/2,w,h,k:[0,0,0,0],r:Math.max(0,(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--d-hjorne'))||0)-Math.max(S.width-w,S.height-h))}};
function glUtsnitt(e){
  const i=e.querySelector('img');if(!i?.naturalWidth)return null;const r=i.getBoundingClientRect(),a=i.naturalWidth/i.naturalHeight,u=[r.top,r.right,r.bottom,r.left],kutt=q=>{u[0]=Math.max(u[0],q.top);u[1]=Math.min(u[1],q.right);u[2]=Math.min(u[2],q.bottom);u[3]=Math.max(u[3],q.left)};
  kutt({top:0,left:0,right:innerWidth,bottom:innerHeight});for(let p=i.parentElement;p&&p!==document.body;p=p.parentElement)if(getComputedStyle(p).overflow!=='visible')kutt(p.getBoundingClientRect());
  const B=u[1]-u[3],H=u[2]-u[0];if(!r.width||B<=0||H<=0||B*H<r.width*r.height*.25)return null;
  const w=Math.max(r.width,r.height*a),h=w/a,x=r.left+(r.width-w)/2,y=r.top+(r.height-h)/2;return{a,x,y,w,h,k:[u[0]-y,x+w-u[1],y+h-u[2],u[3]-x],r:parseFloat(getComputedStyle(e).borderRadius)||0};
}
function glVoks(i,S,rute,hjem,slutt){
  let v=glVokser;const C=glHele(S,rute?.a||i.naturalWidth/i.naturalHeight);
  // Midt i en bevegelse går den videre derfra den er.
  const c=v&&getComputedStyle(v.b),naa=v&&{transform:c.transform,clipPath:c.clipPath==='none'?'inset(0px round 0px)':c.clipPath};
  // Den gamle bevegelsen slippes, ellers ble kopien usynlig når den alt var på vei bort.
  if(v)for(const a of v.b.getAnimations())a.cancel();
  if(!v){const b=document.createElement('div');b.className='glreise glvoks';b.popover='manual';b.setAttribute('aria-hidden','true');b.style.cssText=`width:${C.w}px;height:${C.h}px;border-radius:${C.r}px`;b.append(i);document.body.append(b);b.showPopover();v={b,w:C.w}}
  glVokser=v={...v,slutt};const b=v.b,ut=()=>{if(glVokser===v)glVoksSlutt()};
  if(!rute)return void glSpill(b,[{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).finished.then(ut,()=>{});
  const K=q=>{const s=q.w/v.w;return{transform:`translate(${q.x}px,${q.y}px) scale(${s})`,clipPath:`inset(${q.k.map(n=>Math.max(0,n/s).toFixed(2)+'px').join(' ')} round ${(q.r/s).toFixed(2)}px)`}},F=[naa||K(hjem?C:rute),K(hjem?rute:C)];
  // Er ikke noe av bildet skjult i ruta, trengs ikke klippet, og nettleseren flytter bildet uten å tegne det på nytt.
  if(!naa&&rute.k.every(n=>n<.5))for(const f of F)delete f.clipPath;
  const A=glSpill(b,F,{duration:320,easing:GLSTOR,fill:'forwards'});
  // Hjemme toner kopien bort over ruta, så merkene på den ikke kommer brått. Åpnet blir den stående til det store bildet under er tegnet.
  A.finished.then(()=>{if(glVokser!==v)return;if(hjem)return glSpill(b,[{opacity:1},{opacity:0}],{duration:90,easing:'linear',fill:'forwards'}).finished.then(ut,()=>{});v.slutt?.();v.slutt=null;setTimeout(ut,50)},()=>{});
}
// Et lag som blir igjen et øyeblikk og toner ut, der det gamle sto.
function glUt(e,inni,o={}){
  if(!e)return;e=e.cloneNode(true);if(e.id)e.classList.add('gl-'+e.id);for(const x of[e,...e.querySelectorAll('[id],[data-do]')]){x.removeAttribute('id');x.removeAttribute('data-do')}e.inert=true;e.setAttribute('aria-hidden','true');e.classList.add('glut');inni.append(e);
  // En kopi som tar plass på siden, ville flyttet det andre. Da forsvinner boksen heller med en gang.
  if(inni===document.body&&getComputedStyle(e).position!=='fixed')return e.remove();glSpill(e,o.k||[{opacity:1},{opacity:0,scale:.97}],{duration:o.tid||130,easing:o.easing||'ease-in',fill:'forwards'}).finished.finally(()=>e.remove());
}
// Bruk transform her, ikke translate: plasserKal flytter boksen inn i vinduet med translate, og en animasjon av den ville slått av flyttingen.
// Boksen vokser fra hjørnet nærmest det du trykket på.
const glInn=(e,x=null)=>{const r=e.getBoundingClientRect();e.style.transformOrigin=x===null?'100% 0':`${Math.max(0,Math.min(r.width,x-r.left))}px 0`;glSpill(e,[{opacity:0,transform:'translateY(-5px) scale(.95)'},{opacity:1,transform:'none'}],{duration:170})};
function glInnSide(){glSpill($('view'),[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:190});const m=document.querySelector('#view .tms>i');if(m)glSpill(m,[{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'none'}],{duration:400,easing:'cubic-bezier(.22,.8,.24,1)'})}
function glEtter(F){
  const h=glHer();
  // Menyen byttet form fordi vinduet ble smalere eller bredere. Da er fanene øverst nye, men siden er den samme, og skal ikke tone inn på nytt.
  if(F.form&&F.form!==glForm()&&F.side.split('|',2).join()===h.split('|',2).join()){glMinutt();glPil=null;return}
  glPlater(F.gr);glMinutt();
  if(h!==F.side){
    kvReise(F.klv);if(!sttGli(F.stt)&&!mmGli(F.mm)&&!artReise(F.art))glInnSide();glOktInn();const he=page==='spill'&&sideNavn&&document.querySelector('.he[data-spill]');
    if(he&&F.kort?.id===he.dataset.spill)glReise(F.kort.i,F.kort.r,he.getBoundingClientRect());else if(F.he?.i&&!he){const k=glBildeFra(F.he.id);if(k)glReise(F.he.i,F.he.r,k.r)}
    // Bildene i Library kommer ett og ett. Det som reiser fra eller til, venter ikke.
    glAlle('#view .bib .spk .bi img').filter(i=>glSynlig(i.getBoundingClientRect())).slice(0,24).forEach((i,n)=>glSpill(i,[{opacity:0},{opacity:1}],{duration:220,delay:Math.min(n*18,260),fill:'backwards'}));
    glPil=null;return;
  }
  hbGli(F.hode); // Før radene måles, så de følger toppen og ikke glir en gang til.
  for(const e of glAlle('#view .sw')){const f=F.bryt.get(glBryt(e));if(!f)continue;const t=glStil(e,'::after'),b=glStil(e);if(f[1]!==t||f[2]!==b){glSpill(e,[{translate:f[1]},{translate:t}],{duration:180,pseudoElement:'::after'});glSpill(e,[{backgroundColor:f[2]},{backgroundColor:b}],{duration:180})}}
  const fersk=glFersk(),pil=fersk&&glPil;glPil=null;
  kserGli(F);F.tatt=glSamGli(F.sam);const nye=F.bpan===bpan&&!pil&&!drar?glFlytt(F):[];
  // Det som er nytt i en liste du nettopp endret, toner inn mens resten gjør plass. Er alt nytt, er det en annen liste.
  const bibf=bibfGli(F.bibf);glOkt(F.okt,nye);if(fersk&&nye.length&&nye.length<30&&F.rad.size)for(const e of nye)if(!e.closest('.aiov')&&!bibf.has(e))glSpill(e,[{opacity:0},{opacity:1}],{duration:240});
  if(fersk&&!pil)for(const e of glAlle('#view .uk .ud'))if(!F.ud?.has(glUd(e)))glSpill(e,[{clipPath:'inset(0 0 100% 0)',opacity:.3},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:280,easing:GLSTOR});
  lgtGli(F.liga);lgpGli(F.pall);kdrGli(F.kdr);olnpGli(F.oln);bossGli(F.boss);stGli(F.str);sttVidere(F.stt);kvVidere(F.klv);mndbGli(F.mnd);pzsoGli(F.pzso);cmkuGli(F.cmku);mskuGli(F.msku);gmsgGli(F.gmsg);drnpGli(F.drnp);veiGli(F.vei);snartGli(F.snart);mmVidere(F.mm);artVidere(F.art);oarGli(F.oar);pvkGli(F.pvk);idGli(F.idl);
  for(const e of glAlle('#view .mu>[data-mest]')){const i=e.querySelector('.bar>i'),f=F.bar.get(e.dataset.mest),w=i?.getBoundingClientRect().width;if(f!=null&&w&&Math.abs(f-w)>1)glSpill(i,[{width:f+'px'},{width:w+'px'}],{duration:320})}
  glSoyler(F.soy);glKurver(F.kurve);
  for(const e of glAlle(GLBUE)){const f=F.bue.get(glBueId(e));if(!f)continue;const c=getComputedStyle(e);if(glUlik(f[0],c.strokeDasharray)||glUlik(f[1],c.strokeDashoffset))glSpill(e,[{strokeDasharray:f[0],strokeDashoffset:f[1]},{strokeDasharray:c.strokeDasharray,strokeDashoffset:c.strokeDashoffset}],{duration:420})}
  for(const e of glAlle('.gqh[data-id],.gqH[data-id]'))if(F.hake.get(e.dataset.id)==='false'&&e.getAttribute('aria-pressed')==='true'){const i=e.querySelector('i'),p=e.querySelector('svg');if(i)glSpill(i,[{scale:1},{scale:1.14,offset:.4},{scale:1}],{duration:300});if(p)glSpill(p,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:260})}
  const coins=cnRull(F.coins);if(coins||!cnEgen())glAlle('#view .kp .v b,#view .hlv>div>b').forEach((e,i)=>{const f=F.tall[i];if(f&&!e.childElementCount)glRull(e,f,e.textContent)});
  // Bildet øverst på Overview: det gamle blir liggende oppå og toner ut.
  // Er det nye ikke hentet ennå, venter det gamle litt på det.
  const H=$('head'),b=H.querySelector(':scope>.bi'),T=F.topp?.e?.querySelector('img')?F.topp:glTopp&&glNaa()-glTopp.t<900?glTopp:null;glTopp=!b&&T&&H.classList.contains('hbi')?{...T,t:T.t||glNaa()}:null;
  if(T&&b&&b.dataset.pic!==T.k){const g=T.e;g.removeAttribute('data-pic');g.classList.add('glbak');b.after(g);glSpill(g,[{opacity:getComputedStyle(b).opacity},{opacity:0}],{duration:480,easing:'ease-out',fill:'forwards'}).finished.finally(()=>g.remove())}
  if(pil)glBla(pil);
  // Menyene som hører til en knapp på siden.
  const N=glAlle(GLMENY);if(fersk){const gjor=e=>glKnapp(e.parentElement);for(const e of N)if(!F.kal.some(k=>k.glGjor===gjor(e)))glInn(e,e.parentElement.getBoundingClientRect().left+20);
    for(const k of F.kal)if(!N.some(e=>gjor(e)===k.glGjor)&&k.glGjor){const w=glAlle('.kalw').find(w=>glKnapp(w)===k.glGjor);if(w)glUt(k,w)}}
}
// Neste kommer fra høyre og forrige fra venstre. Overskriften og pilene står stille.
function glBla({d,s,gj}){
  const b=document.querySelector(`#view [data-do="${gj}"],#head [data-do="${gj}"]`),sek=!s&&b?.closest('section'),E=sek?[...sek.children].filter(e=>!e.contains(b)&&!e.matches('.t,.mk,.kmrd,.kalpr')):[...$('view').children].filter(e=>!e.contains(b));
  for(const e of E.slice(0,8))if(glSynlig(e.getBoundingClientRect()))glSpill(e,[{transform:`translateX(${d*36}px)`,opacity:0},{transform:'none',opacity:1}],{duration:260});
}
/* Siden for én AI-økt */
const glOktFor=()=>{const v=document.querySelector('#view .aiov');return v&&{rad:new Map(glAlle('.aior[data-ferdig]',v).map(e=>[e.dataset.okn,e.dataset.ferdig])),fold:new Map(glAlle('.aiof[data-fold]',v).map(e=>[e.dataset.fold,e])),pil:new Map(glAlle('.aiog',v).map(e=>[e.dataset.id,e.ariaExpanded])),n:new Map(glAlle('.aiog',v).map(e=>[e.dataset.id,e.querySelector('s').textContent]))}};
// Når siden åpnes, kommer radene etter hverandre, og sifrene ruller fram fra null.
function glOktInn(){
  if(!document.querySelector('#view .aiov'))return;
  glAlle('#view .aiov [data-okn]').filter(e=>glSynlig(e.getBoundingClientRect())).slice(0,8).forEach((e,i)=>glSpill(e,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,delay:i*28,fill:'backwards'}));
  for(const e of glAlle('#view .kp .v b'))if(!e.childElementCount)glRull(e,e.textContent.replace(/\d/g,'0'),e.textContent);
}
// En ny agent toner inn også når du ikke har trykket, for den er en ekte endring. En agent som ble ferdig, har samme nøkkel som før, så raden glir ned av seg selv (GLRAD), og her tegnes haken.
function glOkt(F,nye){
  const v=document.querySelector('#view .aiov');if(!v)return;if(!F)return glOktInn();
  for(const e of glAlle('.aiog',v)){
    const k=e.dataset.id,ut=e.ariaExpanded,inni=e.nextElementSibling,s=e.querySelector('s');
    if(F.pil.has(k)&&F.pil.get(k)!==ut){const a=ut==='true';glSpill(e.lastElementChild,[{rotate:a?'0deg':'180deg'},{rotate:a?'180deg':'0deg'}]);
      if(a)glSpill(inni,[{clipPath:'inset(0 0 100% 0)',opacity:.3},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:280,easing:GLSTOR});
      else{const g=F.fold.get(k);if(g){for(const x of glAlle('[data-okn]',g))x.removeAttribute('data-okn');delete g.dataset.fold;glUt(g,e.parentElement,{k:[{clipPath:'inset(0 0 0 0)',opacity:1},{clipPath:'inset(0 0 100% 0)',opacity:.3}],tid:240,easing:GLSTOR})}}}
    else if(F.n.has(k))glRull(s,F.n.get(k),s.textContent);
  }
  for(const e of nye){const f=e.closest('.aiof');if(e.closest('.aiov')&&!(f&&F.pil.get(f.dataset.fold)==='false'))glSpill(e,[{opacity:0},{opacity:1}],{duration:240})}
  for(const e of glAlle('.aior[data-ferdig="1"]',v))if(F.rad.get(e.dataset.okn)==='0')glSpill(e.querySelector('i>svg'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:260});
}
const glUd=e=>(e.previousElementSibling?.dataset.k||'')+'|'+(e.closest('.uk')?.dataset.uke||'');
// Menyen, valgene på Compare og siden ruller på plass etter tegningen, når alt er byttet, og før noe leses. Da regnes siden ut én gang, ikke fire.
// glNed settes når du går til en ny adresse. Er det den samme siden, ruller den til slutt, så radene ikke ser ut til å ha flyttet seg.
let glTegner=false,glNed=false;const glOpp=()=>{glNed=false;if(tgMaal!==null)return tgNed();scrollTo(0,0);$('main').scrollTo(0,0)};
function glTegn(tegn){glTegner=true;try{return tegn()}finally{hbStopp();glTegner=false;if((glNed||tgMaal!==null)&&glHer()!==glVar.h)glOpp();alsStaa();undSyn()}}
const glSlutt=r=>{glVar={h:glHer(),b:bpan,f:glForm()};if(glNed)glOpp();tgNed();try{tgEtter()}catch{}return r};
// En feil her skal aldri stoppe siden.
function glid(tegn){
  if(glRolig()){const r=glTegn(tegn);return glSlutt(r)}let F=null;try{F=glFor();F.ud=new Set(glAlle('#view .uk .ud').map(glUd));for(const k of F.kal)k.glGjor=glKnapp(k.parentElement)}catch{F=null}
  const r=glTegn(tegn);if(F)try{glEtter(F)}catch{}return glSlutt(r);
}
/* ---------- Det som kommer og går uten at siden tegnes ---------- */
const GLBOKS='#smeny,#mpop,#bfil';
new MutationObserver(M=>{
  if(glRolig())return;const inn=M.flatMap(m=>[...m.addedNodes]).filter(e=>e.nodeType===1&&e.isConnected&&e.matches(GLBOKS)),ut=M.flatMap(m=>[...m.removedNodes]).filter(e=>e.nodeType===1&&!e.isConnected&&e.matches(GLBOKS));
  // Byttes en meny med en ny, står den nye der med en gang.
  if(inn.length&&ut.length)return;for(const e of inn)glInn(e,0);for(const e of ut)glUt(e,document.body);
}).observe(document.body,{childList:true});
let glVp=false;new MutationObserver(M=>{
  const v=$('vp'),sto=glVp;glVp=!v.hidden;if(glVp===sto||glRolig())return;if(glVp)return void glInn(v);
  const k=v.cloneNode();k.hidden=false;for(const m of M)for(const e of m.removedNodes)k.append(e.cloneNode(true));glUt(k,v.parentElement);
}).observe($('vp'),{childList:true,attributes:true,attributeFilter:['hidden']});
// Menyen bak navnet på siden i et smalt vindu. Den er display:none når den er lukket, så den holdes framme til den har tonet ut, uten å ta trykk.
let glSm=false;new MutationObserver(()=>{
  const s=$('side'),sto=glSm,paa={display:'flex',pointerEvents:'none'};glSm=s.classList.contains('aapen');if(glSm===sto||glRolig()||menyForm()!=='mob')return;for(const a of s.getAnimations())if(a.id==='glid')a.cancel();
  if(glSm)glInn(s,($('mobk')?.getBoundingClientRect().left||0)+20);else glSpill(s,[{...paa,opacity:1},{...paa,opacity:0,scale:.97}],{duration:130,easing:'ease-in'});
}).observe($('side'),{attributes:true,attributeFilter:['class']});
// Beskjeden nederst glir inn fra høyre, og en kopi av den glir ut igjen.
let glMsg=false;new MutationObserver(()=>{const m=$('msg'),sto=glMsg;glMsg=!m.hidden;if(glMsg===sto||glRolig())return;const K=[{opacity:0,transform:'translateX(40px)'},{opacity:1,transform:'none'}],easing='cubic-bezier(.32,.72,0,1)';if(glMsg)return void glSpill(m,K,{duration:340,easing});const k=m.cloneNode(true);k.hidden=false;glUt(k,m.parentElement,{k:K.reverse(),tid:240})}).observe($('msg'),{attributes:true,attributeFilter:['hidden']});
// Bjella nikker én gang når det kommer noe nytt.
new MutationObserver(()=>{const n=$('bja').hidden?0:parseInt($('bja').textContent)||0,f=glBja;glBja=n;if(n<=f||glRolig())return;glSpill($('bj').querySelector('svg'),[0,13,-10,6,-3,0].map(v=>({rotate:v+'deg'})),{duration:480,easing:'ease-out'});if(!f)glSpill($('bja'),[{scale:0},{scale:1}])}).observe($('bja'),{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']});
// Coveret nederst når sangen bytter: det gamle toner ut oppå det nye.
let glSang=null;function glNySang(){const n=glCover();if(!n)return void(glSang=null);const f=glSang;glSang=n;if(!f||f.k===n.k||!n.k||glRolig())return;const b=document.querySelector('#slin .mzb'),t=document.querySelector('#slin .mzt');if(f.e&&f.e!==b.firstElementChild&&!f.e.isConnected){f.e.classList.add('glcover');glUt(f.e,b,{k:[{opacity:1},{opacity:0}],tid:320})}glSpill(t,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:320})}
new MutationObserver(glNySang).observe($('slin'),{childList:true,characterData:true,subtree:true});
// Lyst og mørkt går over i hverandre. Uten bevegelse byttes det med en gang, som før.
// Knapper og felt toner ellers inn den nye fargen selv, og henger igjen etter resten av siden. Derfor er de overgangene av akkurat mens det byttes. Lerretene har fargene malt inn og må males på nytt.
function glTema(bytt){
  const gjor=()=>{const R=document.documentElement;R.classList.add('gltema');try{bytt();if($('nklode'))settKlode();if($('dklf'))dklEtter()}finally{void R.offsetHeight;R.classList.remove('gltema')}};
  if(glRolig()||!document.startViewTransition)return gjor();const v=document.startViewTransition(gjor);v.ready?.catch(()=>{});v.finished?.catch(()=>{})
}
// Når Windows bytter selv, får siden vite det ett bilde for sent, og da er det nye utseendet alt vist. Derfor står det i data-win hva siden skal følge, så den også da glir over. Det samme gjelder når du går fra Dark til Windows, for programmet svarer litt etter trykket.
{const M=matchMedia('(prefers-color-scheme:dark)'),R=document.documentElement,sett=()=>{R.dataset.win=M.matches?'dark':'light'};sett();M.addEventListener('change',()=>R.dataset.theme?sett():glTema(sett))}
