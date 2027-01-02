/* Library: de stående bildene, størrelsen på dem, toppen som glir mellom spillene, og veggen der størrelsen er tida. Settes inn foran start.js av build.py. */
// 'week' var uka di i bilder. Den vises ikke lenger, så da begynner Library med spillene.
// Valgene ligger i nettleserlageret, som de andre valgene i Library: hvor mange i bredden, hva toppen starter på, og hva veggen viser.
let osAnt=4,osRegel='week',osVegg='tid';try{const n=+localStorage.getItem('altmulig-bibbredde');if(n>=3&&n<=8)osAnt=Math.round(n);osRegel=localStorage.getItem('altmulig-bibtopp')||'week';if(localStorage.getItem('altmulig-bibvegg')==='gb')osVegg='gb'}catch{}
const osHusk=(k,v)=>{try{localStorage.setItem('altmulig-'+k,v)}catch{}};
// Mens MAYA spør etter det stående bildet, vises det liggende som er lagret fra før. Det stående kan mangle helt på Steam, og mens du spiller hentes ingenting.
// Ligger et av dem i lageret uten å være lest ennå (BILK), ventes det på det, så det liggende aldri blinker forbi.
const staaLagret=id=>{const k='steam:'+id;if(BILI.has('staa:'+id)||BILK.has('staa:'+id))return null;bilForst(k);if(BILK.has(k)){BILN2.add(k);BVENT.add(k);return null}return bilFra(k)};
// Det stående bildet: ditt eget, så tegningen til et spill i nettleseren, så Steam sitt omslag, så det liggende.
function staaBilde(x){
  if(!own||skjultX(x))return null;const nb=!egetBilde(x)&&nettBilde(x,'','s');if(nb!==false&&nb!==undefined)return nb;const s=!x.sa&&!egetBilde(x)&&!valgtFor(store.bildetype,x)&&bildeSteam(x),k=s&&'staa:'+s.id;return s&&steamBildet(k,s.id,'/staa')||(!s||BTOM.has(k)?own&&!s&&!x.sa&&!egetBilde(x)&&(epicBilde(x,'/staa')||butikkBilde(x,true)||!hoyoBilde(x)&&!epicBilde(x)&&!bhSkjerm(x)&&appBilde(x,'|staa'))||spillBilde(x):staaLagret(s.id)||null);
}
const osBilde=(x,staa=true)=>(staa?staaBilde(x):spillBilde(x))?`<span class="bi" ${staa?'data-stp':'data-pic'}="${esc(x.id)}"></span>`:`<span class="bi uten" style="--t:${spillTone(x)}">${storIko(x)}</span>`;
// Rammen du har på samlekortet. Bare gull og bedre vises. Regnes ut én gang for hver tegning av siden.
let osRamme=new Map;const osRammer=()=>osRamme=new Map([...bfRamme].filter(([,r])=>r[1]>=100));
const osKort=x=>{const r=osRamme.get(x.m);return r?`<button class="osk" data-do="tilkort" data-id="${esc(x.m)}" style="background:linear-gradient(135deg,${r[3].join()})" data-tip="${r[0]} card, ${heleTimer(x.min)}"></button>`:''};
const osNy=x=>nyttInn(x)?`<em class="nym" data-tip="${opTekst(x)}">Update</em>`:erNy(x)?'<em class="nym">New</em>':'';
// Ett spill. Play ligger på bildet og vises når du peker på kortet eller går til det med tastaturet. En egen knapp (som «Show again») får sin egen linje under.
function omslag(x,o={}){
  const tall=bsort==='mest'&&x.min>=1&&!o.lite,under=kortStand(x).replace('Not installed','')||(tall?sistTekst(x):spillTid(x)),dempet=x.min<1&&!x.sist&&!kjorer(x)&&o.spilt,live=!o.lite&&osLive(x);
  return`<article class="spk os${bpan===x.id?' valgt':''}${dempet?' usp':''}${live?' live':''}" draggable="true" data-fest="${esc(fastNavn(x))}" data-spill="${esc(x.id)}"><div class="osb">${osBilde(x,!live)}<button class="osv" data-do="bpan" data-id="${esc(x.id)}" aria-label="Look at ${esc(visX(x))}" aria-pressed="${bpan===x.id}"></button>${osNy(x)}${vokMerke(x)}${live?osLiTekst(x):tall?`<span class="ost">${spillTid(x)}</span>`:''}${osKort(x)}${o.knapp?'':kortKnapp(x).replace('spb rund','spb rund osplay')}</div><div><div><b class="el" title="${esc(visX(x))}">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m el">${under}</span></div></div>${o.knapp?`<div class="osk2">${o.knapp}</div>`:''}${stSteg(x)}</article>`;
}
const osRute=(L,o={})=>`<div class="lg3 osl${o.lite&&!(o.lik&&osAnt===4)?' osm':osN>4?' oss':''}" style="--n:${osN}">${L.map(x=>omslag(x,{...o,knapp:o.knapp?.(x)})).join('')}</div>`;
// Med den vanlige størrelsen velger MAYA selv 4, 5 eller 6 i bredden: det som gir færrest hull på siste rad i alle delene til sammen. Er det likt, blir det 4. En del med færre enn fire spill fyller aldri en rad og teller ikke med.
// Da har også ferdige og avinstallerte spill samme størrelse. Har du valgt en annen størrelse selv, er alt som før.
// Regnes ikke mens du søker eller filtrerer, så bildene ikke skifter størrelse for hver bokstav.
let osN=osAnt;const osGange=()=>innerWidth>=4600?2.6:innerWidth>=3600?2:innerWidth>=2700?1.6:1;
function osTell(L){
  if(osAnt!==4)return osN=osAnt;if(!L)return osN>=4&&osN<=6?osN:osN=4;
  const g=osGange(),T=L.filter(n=>n>=4),hull=n=>{const k=Math.max(1,Math.floor(n*g+.01));return add(T.map(a=>(k-a%k)%k))};return osN=[4,5,6].reduce((b,n)=>hull(n)<hull(b)?n:b)}
// Hvor store bildene er, velges i Settings under Look. Smalner vinduet, blir det færre i bredden, men valget ditt står.
const OSBREDDE=[[3,'Largest, 3 in a row'],[4,'Large, 4 to 6 in full rows'],[5,'Medium, 5 in a row'],[6,'Medium, 6 in a row'],[7,'Small, 7 in a row'],[8,'Smallest, 8 in a row']],osSett=n=>{osAnt=Math.max(3,Math.min(8,+n||4));osHusk('bibbredde',osAnt)};
document.addEventListener('change',e=>{if(e.target.id==='osbredde'){osSett(e.target.value);draw()}});
/* Toppen. Spillet du har valgt en regel for, står først, og du blar videre derfra. Den glir bare når du blar. */
const OSREGLER=[['sist','Last played'],['uke','Most played this week'],['ko','First in your queue'],['valgt','One you pick']];
const osUke=x=>x.m?add(Array.from({length:7},(_,d)=>mins(d,'a:'+x.m))):0;
function osToppen(I){
  const S=[...I].sort(BIBSORT.sist);let f=null;if(osRegel==='uke')f=[...S].sort((a,b)=>osUke(b)-osUke(a)).find(x=>osUke(x)>=1);else if(osRegel==='ko')f=S.filter(x=>iKo(x)>=0).sort((a,b)=>iKo(a)-iKo(b))[0];else if(osRegel.startsWith('v:'))f=S.find(x=>navnene(x).includes(osRegel.slice(2)));
  return(f?[f,...S.filter(x=>x!==f)]:S).slice(0,5);
}
const osPlass=(i,n)=>n<2?'':`transform:translateX(calc(${i}*(-88% - 12px)${i===n-1?' + 12%':''}))`;
const osRegelKnapp=()=>`<button class="bt gl2 osrg" data-do="osregel" aria-haspopup="menu">${OSREGLER.find(r=>r[0]===(osRegel.startsWith('v:')?'valgt':osRegel))?.[1]||'Last played'}${ic('chevron-down')}</button>`;
function osTopp(T){
  const i=Math.max(0,T.findIndex(x=>x.id===btopp)),n=T.length,regel=osRegelKnapp();if(!n)return'';
  return`<section class="hs"><div class="hvi"><div class="hbn" data-i="${i}" style="${osPlass(i,n)}">${T.map((h,j)=>spillHe(h,h.min>=1?`<a class="bt gl2" href="${sideAdr(sideFor(h))}">See stats</a>`:' ',n>1?`<div class="hbl"><span class="hpr" role="group" aria-label="${j+1} of ${n}">${T.map((q,k)=>`<button data-do="bbla" data-id="${k-j}" aria-label="${esc(visX(q))}" title="${esc(visX(q))}" ${k===j?'aria-current="true"':''}></button>`).join('')}</span><button class="bt gl2" data-do="osstopp" aria-label="${osRull?'Stop':'Start'} changing by itself" title="${osRull?'Stop':'Start'} changing by itself">${ic(osRull?'pause':'play')}</button>${[[-1,'chevron-left','Previous game'],[1,'chevron-right','Next game']].map(([d,k,t])=>`<button class="bt gl2" data-do="bbla" data-id="${d}" aria-label="${t}">${ic(k)}</button>`).join('')}</div>`:'',regel).replace('<div class="he',`<div ${j===i?'':'inert '}class="${n>1?'':'ene '}he`)).join('')}</div>${n>1?'<button class="hkant" data-do="bbla" data-id="1" tabindex="-1" aria-hidden="true"></button>':''}</div></section>`;
}
// Toppen går videre av seg selv, sju sekunder på hvert spill. Den står når du peker på den, bruker tastaturet i den, har en meny åpen, spiller, eller nettopp har bladd selv.
let osRull=true,osSelv=0;try{osRull=localStorage.getItem('altmulig-bibrull')!=='0'}catch{}
const osGaar=()=>{if(roBorte())return false;const h=document.querySelector('.hvi');return osRull&&!!h?.querySelector('.hbn')&&!h.matches(':hover')&&!h.querySelector(':focus-visible')&&!$('smeny')&&!$('dlg').open&&!playing()&&Date.now()-osSelv>2e4&&!matchMedia('(prefers-reduced-motion:reduce)').matches};
setInterval(()=>{if(osGaar())osBla(1)},7e3);
function osBla(d){
  const T=osToppen(synlige().filter(x=>x.s==='ok')),n=T.length,b=document.querySelector('.hbn');if(n<2)return;const i=(Math.max(0,T.findIndex(x=>x.id===btopp))+ +d+n)%n,fok=document.activeElement?.closest?.('.hbl');btopp=T[i].id;if(!b||b.children.length!==n)return draw();
  b.dataset.i=i;b.setAttribute('style',osPlass(i,n));[...b.children].forEach((h,j)=>h.toggleAttribute('inert',j!==i));if(fok)b.children[i].querySelector(`.hbl [data-id="${d}"]`)?.focus({preventScroll:true});
}
function osRegelMeny(){
  const r=document.querySelector('.hbn>:not([inert]) .osrg,.hud .osrg')?.getBoundingClientRect();if(!r)return;const T=osToppen(synlige().filter(x=>x.s==='ok')),h=T.find(x=>x.id===btopp)||T[0],sett=v=>{osRegel=v;osHusk('bibtopp',v);btopp='';draw()};
  meny([...OSREGLER.slice(0,3).map(([k,t])=>['',t,()=>sett(k),{valgt:osRegel===k}]),...(h?[['',`Always ${h.n}`,()=>sett('v:'+fastNavn(h)),{valgt:osRegel.startsWith('v:')&&navnene(h).includes(osRegel.slice(2))}]]:[]),null,['','Hide this',()=>{const f=osRegel;sett('week');undone=()=>{osRegel=f;osHusk('bibtopp',f)};say('Your games come first now.',true)}]],r.right-230,r.bottom+6);
}
/* Veggen. Deler en flate så arealet følger tallet, og rutene blir så nær firkanter som mulig. Gir [x, y, bredde, høyde] i prosent, i samme rekkefølge som tallene. */
function veggDel(V,forhold=1.75){
  const sum=add(V)||1,W=forhold*100,H=100,A=V.map(v=>v/sum*W*H),ut=[];let x=0,y=0,w=W,h=H,i=0;
  const verst=(R,s)=>{const t=add(R)/s;return Math.max(...R.map(a=>Math.max(t/(a/t),a/t/t)))};
  while(i<A.length){const s=Math.min(w,h),R=[A[i++]];while(i<A.length&&verst([...R,A[i]],s)<=verst(R,s))R.push(A[i++]);const t=add(R)/s;let p=0;for(const a of R){const l=a/t;ut.push(w>=h?[x,y+p,t,l]:[x+p,y,l,t]);p+=l}if(w>=h){x+=t;w-=t}else{y+=t;h-=t}}
  return ut.map(([a,b,c,d])=>[a/forhold,b,c/forhold,d]);
}
function osVeggen(A,alt=true){
  const gb=osVegg==='gb',I=gb?A.filter(x=>x.s==='ok'):A,tall=x=>gb?x.gb||0:x.min,S=I.filter(x=>tall(x)>=1).sort((a,b)=>tall(b)-tall(a)),sum=add(S.map(tall)),uten=I.filter(x=>tall(x)<1),vis=t=>gb?gbTekst(Math.round(t)):t<600?dur(t):heleTimer(t),vk=t=>{const a=vis(t),k=!gb&&t>=60?heleTimer(t):a;return a===k?a:`<span class="vkl">${a}</span><span class="vkk">${k}</span>`};
  // Én flate for et utvalg av spillene. Med opptak og ledig plass (bibmer.js) tar de sin del av bredden.
  const flate=(S,e=0)=>{const sum=add(S.map(tall)),stor=S.filter((x,i)=>i<80&&tall(x)>=sum*.0035),V=S.length-stor.length>1?stor:S.slice(0,stor.length+1),R=S.slice(V.length),F=1.75*(1-e);
  // Resten får sin egen kolonne til høyre, så den aldri klemmer et spill, og aldri blir større enn det største.
  const del=R.length?Math.max(.05,Math.min(.14,add(R.map(tall))/sum)):0,M=[...veggDel(V.map(t=>Math.max(tall(t),sum*.0035)),F*(1-del)),[100,0,0,100]],st=([x,y,w,h],i)=>`left:calc((100% - var(--r))*${(x/100).toFixed(5)});top:${y.toFixed(3)}%;width:${i===V.length?'var(--r)':`calc((100% - var(--r))*${(w/100).toFixed(5)})`};height:${h.toFixed(3)}%`;
  const ruter=V.map((x,i)=>{const p=Math.round(tall(x)/sum*100),u=gb?x.min>=1?`${x.min<600?dur(x.min):heleTimer(x.min)} played`:'No time yet':`${p<1?'Under 1':p}% of your time`;const staa=M[i][2]*(1-del)*F<M[i][3]*1.25,bi=staa?staaBilde(x):spillBilde(x),logo=bi&&!egetBilde(x)&&valgtFor(store.bildetype,x)!=='scene';return`<a href="${sideAdr(sideFor(x))}" data-spill="${esc(x.id)}" class="${logo?'logo':bi?'':'bar'}" data-tip="${esc(x.n)}	${vis(tall(x))}" style="${st(M[i],i)}">${osBilde(x,staa)}<span><span class="el">${esc(visX(x))}</span><b>${vk(tall(x))}</b><small class="el">${u}</small></span></a>`}).join('')+(R.length?`<button class="vgr" data-do="osresten" style="${st(M[V.length],V.length)}" data-tip="${esc(R.slice(0,12).map(x=>`${visX(x)}\t${vis(tall(x))}`).join('\n')+(R.length>12?`\nand ${R.length-12} more`:''))}"><span><span class="el">${fl(R.length,'other')}</span><b>${vk(add(R.map(tall)))}</b></span></button>`:'');
  return`<div class="vgg" style="--r:${R.length?`max(${(del*100).toFixed(3)}%,62px)`:'0px'}">${ruter}</div>`};
  const o=gb&&alt?bmrOpptak():null,D=gb&&alt&&S.length?bmrDisker(S,tall,o):[],side=D.some(d=>d.r||d.l),mest=Math.max(...D.map(d=>d.g+d.r+bmrFri(d)),1);
  const vegg=side?D.map(d=>{const e=bmrDel(d);return`${D.length>1?`<h3 class="bmrd">${d.d?`<b>${d.d}</b> `:''}<span class="m">${d.L.length?`${vis(d.g)} in ${fl(d.L.length,'game')}`:''}</span></h3>`:''}<div class="bmrw${d.g?'':' bmrt1'}" style="--e:${(e*100).toFixed(2)};--h:${Math.min(5,1.75*mest/(d.g+d.r+bmrFri(d))).toFixed(3)}">${d.g?flate(d.L,e):''}${d.r||d.l?bmrSide(d,o):''}</div>`}).join(''):S.length?flate(S):'';
  return[gb?'Size on disk':'Time played',S.length?`${vis(sum)} in ${fl(S.length,'game')}${o&&side?`, ${oqGB(o.b)} of recordings`:''}`:'',`<div class="ss" role="group" aria-label="What the size shows">${[['tid','Time played'],['gb','Size on disk']].map(([k,t])=>`<button data-do="osvegg" data-id="${k}" aria-pressed="${osVegg===k}">${t}</button>`).join('')}</div>`,
    (S.length?vegg:uten.length||henterSpill()?empty(gb?'No sizes yet. MAYA finds them where your games are installed.':'No time yet. The wall fills up as you play.'):tomSide('layers','No sizes yet','MAYA finds them where your games are installed.'))+(uten.length?`<div class="vgu"><h3>${gb?'Size not known':'Not started yet'}</h3><p class="m">${fl(uten.length,'game')}${!gb&&uten.every(x=>x.s==='ok')?', ready to play':''}</p><div>${uten.slice(0,14).map(x=>`<a href="${sideAdr(sideFor(x))}" data-spill="${esc(x.id)}">${osBilde(x)}<b class="el">${esc(visX(x))}</b><span class="m el">${[x.v?.b||'',x.gb?gbTekst(x.gb):''].filter(Boolean).join(', ')||'&nbsp;'}</span></a>`).join('')}</div>${uten.length>14?`<span class="m">and ${nf(uten.length-14)} more</span>`:''}</div>`:'')];
}
const OSDO={bbla:d=>{osSelv=Date.now();if(+d)osBla(d)},osstopp:()=>{osRull=!osRull;osSelv=0;osHusk('bibrull',osRull?1:0);draw();document.querySelector('.hbn>:not([inert]) [data-do=osstopp]')?.focus({preventScroll:true})},osregel:osRegelMeny,osvegg:k=>{osVegg=k;osHusk('bibvegg',k);draw()},osresten:()=>{/* Resten er de minst spilte, og de står nederst i listen, så alle vises med en gang. */alleBib=true;bibHusk('bsort','mest');BVDO.bform('liste')}};
