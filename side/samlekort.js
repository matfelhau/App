/* ---------- Samlekort. Timene avgjør rammen, og samme tegning brukes på skjermen og i bildefilen. ---------- */
const RANG=[['Obsidian',1000,'#1b1b22',['#5a5a68','#17171d','#4b4b5a','#0b0b10']],['Diamond',750,'#1f7fa6',['#e4fbff','#6fd0ee','#f3feff','#46a9d6']],['Ruby',500,'#b01e45',['#ffc2d0','#d42a55','#ff9db3','#94143a']],['Holo',250,'#6d5cf0',['#ffd1f0','#c9d6ff','#b8fff0','#fff6b8','#ffc6d9','#cdbdff']],['Gold',100,'#a8740c',['#fff0b8','#e2b23c','#fff3c4','#c98f1c']],['Silver',50,'#5d6470',['#fff','#b4bbc6','#f6f8fa','#959ca8']],['Bronze',10,'#94542a',['#ffe0c8','#c07a48','#f6cdae','#9c5a2e']]];
const TOM=['In progress',0,'#85858e',['#e9e9ed','#d9d9df','#f1f1f4','#d3d3da']],rang=m=>RANG.find(r=>Math.round(m)>=r[1]*60)||TOM,over=m=>RANG.findLast(r=>Math.round(m)<r[1]*60);
const samling=(y='')=>{if(!bibBuf)return samlingLag(y);const T=bibBuf.K||=new Map;if(!T.has(y))T.set(y,samlingLag(y));return T.get(y).map(x=>({...x}))};
// Datoene i rekkefølge, sortert én gang per tegning. Med y bare de som begynner på y.
const datoRekke=(y='')=>{const F=()=>maalteDager().slice().sort(),D=bibBuf?bibBuf.KN||=F():F();if(!y)return D;const plass=v=>{let a=0,b=D.length;while(a<b){const m=a+b>>1;if(D[m]<v)a=m+1;else b=m}return a};return D.slice(plass(y),plass(y+'\uffff'))};
// Året eller måneden fra og til, og minuttene av en økt som ligger der. En økt over nyttår deles ved midnatt.
const kPeriode=y=>{const[Å,M]=y.split('-');return y?[+new Date(+Å,M?M-1:0,1),+new Date(M?+Å:+Å+1,M?+M:0,1)]:[0,1/0]},kDel=(s,fra,til)=>s.s>=fra&&s.e<=til?s.m:Math.max(0,Math.min(s.e,til)-Math.max(s.s,fra))/Math.max(1,s.e-s.s)*s.m;
// Øktene til et spill slik kortet teller dem: bare det som ble spilt i perioden, minst ett minutt.
const kOkter=(n,y='')=>{const[fra,til]=kPeriode(y);return gameSess().flatMap(s=>{if(s.n!==n||s.e<=fra||s.s>=til)return[];const m=kDel(s,fra,til);return m<1?[]:s.s>=fra&&s.e<=til?[s]:[{...s,s:Math.max(s.s,fra),e:Math.min(s.e,til),m}]})};
function samlingLag(y){ // y er et år, en måned («2027-01»), eller tomt for alt som er målt
  // Typen slås opp én gang per navn, og bare dagene i perioden leses.
  const T=Object.create(null),C=new Map,nytt=n=>({n,m:0,run:0,best:0,at:null,long:0,dg:0,ok:0,os:0}),spill=n=>{let c=C.get(n);if(c===undefined)C.set(n,c=catOf(n)==='Spill');return c};
  for(const k of datoRekke(y)){const a=store.days[k].a;let d;for(const n in a){const m=a[n];if(!(m>0)||!spill(n))continue;const x=T[n]||=nytt(n);x.m+=m;if(m>=1){d??=until(k);x.dg++;x.run=x.at===d-1?x.run+1:1;x.at=d;x.best=Math.max(x.best,x.run)}}}
  if(!y)for(const n in store.foer||{})if(spill(n))(T[n]||=nytt(n)).m+=store.foer[n] // timer fra før MAYA har ingen dato, og teller bare her
  const[fra,til]=kPeriode(y);
  for(const s of maalteOkter())if(s.e>=fra&&s.s<=til&&has(T,s.n)){const x=T[s.n],m=kDel(s,fra,til);x.long=Math.max(x.long,m);if(m>=1){x.ok++;x.os+=m}}
  if(!y)for(const n in T)T[n].st=mestret(n);
  return Object.values(T).sort((a,b)=>b.m-a.m);
}
// Årets kort. Hvert spill begynner på null 1. januar, og spill fra før er med uten timer til de spilles igjen. alt er timene i alle år.
function aarets(){const alt=samling(),Å=new Map(samling(iAar()).map(x=>[x.n,x]));return alt.map(x=>({...x,...(Å.get(x.n)||{m:0,run:0,best:0,long:0,dg:0,ok:0,os:0,at:null}),alt:x.m})).sort((a,b)=>b.m-a.m)}
// Bilder lastes én gang og blir liggende i minnet. Siden tegnes på nytt når de er klare.
// Bilder fra nettet (nett) venter til spillet er lukket, og et som ikke kom, prøves igjen etter en halv time.
// Et bilde MAYA hadde sist, står der med en gang, og byttes bare hvis det er endret. BVENT er de som hentes for første gang.
const bilSvar=new Map,BIL=new Map,BVENT=new Set,bilde=(k,hent,nett)=>{
  bilForst(k);if(BIL.has(k))return BIL.get(k);if(BILK.has(k)){bilUlest++;BILN2.add(k);BVENT.add(k);return null}const fersk=bilFersk(k),før=bilFra(k);if(nett&&playing())return før;BIL.set(k,før);if(før&&fersk)return før;if(!før)BVENT.add(k);
  // Sletting tømmer kartet. En ny henting for samme bilde erstatter bare sin egen nøkkel.
  const svar={},gjelder=()=>bilSvar.get(k)===svar;bilSvar.set(k,svar);
  const borte=()=>{
    if(!gjelder())return;
    if(BVENT.delete(k)){clearTimeout(ico.t);ico.t=setTimeout(soft,150)}
    if(nett)setTimeout(()=>{if(gjelder()){BIL.delete(k);bilSvar.delete(k)}},18e5);
    else bilSvar.delete(k)
  };
  Promise.resolve(hent()).then(u=>{
    if(!gjelder())return;
    if(!/^data:image\/(png|jpeg|x-icon|svg\+xml)[;,]/.test(u))return borte();
    if(før&&bilLikt(k,u)){bilSvar.delete(k);return}
    const i=new Image;i.onerror=borte;i.onload=()=>{
      if(!gjelder())return;
      bilSvar.delete(k);BVENT.delete(k);BIL.set(k,i);bilGjem(k,u);bhNytt();clearTimeout(ico.t);ico.t=setTimeout(soft,150)
    };i.src=u
  }).catch(borte);return før};
const motiv=(n,sti=has(store.apps,n)?store.apps[n].p:'')=>{
  if(kaEr(n))return kaBokstaver(n);
  // Ligger det riktige bildet i lageret uten å være lest ennå, er flaten tom så lenge. Ellers ville et dårligere bilde blinke først.
  const ulest=bilUlest;  const eg=spillIk(n),e=eg&&bilde('valgt:'+eg,()=>eg);if(e)return[e,2];if(bilUlest>ulest)return[null,0,1];const S=own?ikonStier(n,sti):[];for(const p of S){const i=bilde('stor:'+p,()=>desk.fs.readFile('storikon:'+p));if(i)return[i,1];if(bilUlest>ulest)return[null,0,1]}
  for(const p of S){const l=bilde('liten:'+p,()=>desk.fs.readFile('ikon:'+p));if(l)return[l,2];if(bilUlest>ulest)return[null,0,1]}
  const fra=own&&ikFra(n,true),fb=fra&&bilde('kilde:'+fra,()=>fra);if(fb)return[fb,2];if(bilUlest>ulest)return[null,0,1];
  // Hentes det ekte bildet fortsatt, er flaten tom. Tegnet er for spill som ikke har noe bilde.
  if(own&&(S.some(p=>BVENT.has('stor:'+p)||BVENT.has('liten:'+p))||ikVenter(n,true)||fra))return[null,0,1];const g=has(GLYPH,n)?GLYPH[n][0]:erProgKort(n)?TIKON[catOf(n)]||'monitor':'gamepad-2';if(g){const s=bilde('tegn:'+g,()=>`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${$(g).innerHTML}</svg>`)}`);return[s,0]}
  return[null,0]};
const kdur=m=>{m=visMin(m);const e=egenTid(m);if(e)return e;const h=Math.floor(m/60);return h?`${h} h ${p2(m%60)}`:`${m} min`},rund=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
// naa: effekten på kortet med en gang, til bildefilen. Ellers kommer den når kortet synes (korteffekt.js).
function tegn(x,W,naa,e=document.createElement('canvas')){
  const fra=kxlVis(e,x,W);if(fra||fra===false&&!naa)return kxFest(e,x,W,false,fra);
  const H=Math.round(W*1.42),[r,,rc,F]=x.ramme||rang(x.m),c=e.getContext('2d'),k=W/250,p=W*.04,iw=W-2*p,top=38*k,ay=p+top,skj=skjultSpill(x.n),B=skj?null:kortMotiv(x.n),[img,ekte]=B||skj||kortVenter(x.n)?[null,0]:motiv(x.n),vei=r==='In progress',fullt=!!B&&RANG.findIndex(q=>q[0]===r)>-1&&rang(x.m)[1]>=100&&!x.ramme,tone=(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n);
  const grad=(g,L)=>{L.forEach((q,i)=>g.addColorStop(i/(L.length-1),q));return g},mix=(a,b='#fff')=>`color-mix(in srgb,${vei?'#8b8b98':tone} ${a}%,${b})`,txt=(s,X,Y,size,col,w=600,al='left',max=1e4)=>{c.font=`${w} ${size*k}px Geist,"Segoe UI",sans-serif`;c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';if(c.measureText(s).width>max){while(s&&c.measureText(s+'…').width>max)s=s.slice(0,-1);s=s.trimEnd()+'…'}c.fillText(s,X,Y)};
  e.width=W;e.height=H;c.letterSpacing=`${-.2*k}px`;rund(c,0,0,W,H,W*.07);c.fillStyle=grad(c.createLinearGradient(0,0,W,H),F);c.fill();c.save();rund(c,p,p,iw,H-2*p,W*.045);c.clip();c.fillStyle='#fff';c.fillRect(p,p,iw,H);
  c.save();c.beginPath();c.rect(p,fullt?p:ay,iw,fullt?H-2*p:iw);c.clip();const X=p+iw/2,Y=ay+iw/2,g=c.createRadialGradient(X,ay+iw*.46,0,X,ay+iw*.46,iw*.8);g.addColorStop(0,mix(35));g.addColorStop(.5,mix(92));g.addColorStop(1,mix(48,'#0c0c18'));c.fillStyle=g;c.fillRect(p,ay,iw,iw);
  if(B){c.globalAlpha=vei?.75:1;kortFyll(c,B,p,fullt?p:ay,iw,fullt?H-2*p:iw);c.globalAlpha=1}else{c.fillStyle='#ffffff21';for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/24;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*W*1.5,Y+Math.sin(a)*W*1.5);c.lineTo(X+Math.cos(b)*W*1.5,Y+Math.sin(b)*W*1.5);c.fill()}}
  if(r==='Holo'){c.globalAlpha=B?.3:.62;c.globalCompositeOperation='color-dodge';c.fillStyle=grad(c.createLinearGradient(p,ay,p+iw,ay+iw),['#ff7ad9','#7a9bff','#6bffe0','#fff27a','#ff8ab0']);c.fillRect(p,ay,iw,iw);c.globalCompositeOperation='source-over';c.fillStyle='#fff';for(let i=0;i<26;i++){const q=p+(i*.618%1)*iw,t=ay+(i*.7549%1)*iw,z=(1.5+i%4)*k;c.globalAlpha=.35+i%3*.25;c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,l=j%2?z*.7:z*2;c.lineTo(q+Math.cos(a)*l,t+Math.sin(a)*l)}c.fill()}c.globalAlpha=1}
  c.shadowColor='#00000055';c.shadowOffsetY=6*k;c.shadowBlur=ekte?14*k:0;if(fullt){c.shadowColor='#0000';const q=c.createLinearGradient(0,H*.56,0,H-p);q.addColorStop(0,'#08080c00');q.addColorStop(.3,'#08080cb0');q.addColorStop(.55,'#08080cdb');q.addColorStop(1,'#08080cf5');c.fillStyle=q;c.fillRect(p,H*.56,iw,H-p-H*.56)}if(img){const S=iw*[.62,.54,.34][ekte];c.globalAlpha=vei?.75:1;c.imageSmoothingQuality='high';c.drawImage(img,X-S/2,Y-S/2,S,S)}c.restore();
  if(x.st&&!vei){const sx=p+iw-24*k,sy=ay+24*k;c.save();c.shadowColor='#0006';c.shadowBlur=6*k;c.shadowOffsetY=2*k;c.fillStyle='#fff';c.beginPath();c.arc(sx,sy,15*k,0,7);c.fill();c.restore();c.fillStyle='#e6a100';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=(i%2?4.3:9.6)*k;c.lineTo(sx+Math.cos(a)*q,sy+Math.sin(a)*q)}c.fill()} // stjernen: alle fem oppgavene er klart
  const l=p+11*k,R=W-l;c.font=`600 ${11.5*k}px Geist,"Segoe UI",sans-serif`;const rw=fullt&&x.nr?54*k:c.measureText(r).width;const fy=ay+iw,ty=fullt?fy-9*k:p+top/2+k;if(!(fullt&&x.nr))txt(r,R,ty,11.5,fullt?F[0]:rc,600,'right');txt(kortNavn(x),l,ty,14.5,fullt?'#fff':'#1b1b1f',600,'left',R-l-rw-8*k);
  const fh=H-p-fy,D=kortTall(x);
  const w=D.map(([a,b])=>{c.font=`600 ${17*k}px Geist,"Segoe UI",sans-serif`;const q=c.measureText(a).width;c.font=`400 ${11*k}px Geist,"Segoe UI",sans-serif`;return Math.max(q,c.measureText(b).width)}),gap=(R-l-add(w))/2;let q=l;D.forEach(([a,b],i)=>{txt(a,q,fy+fh/2-7*k,17,fullt?'#fff':'#1b1b1f');txt(b,q,fy+fh/2+11*k,11,fullt?'#ffffffbf':'#74747d',400);q+=w[i]+gap});c.restore();
  return kxFest(e,x,W,naa);
}
function kortTekst(e,x){const r=(x.ramme||rang(x.m))[0];e.setAttribute('role','img');e.setAttribute('aria-label',r==='In progress'?`${kortNavn(x)}, on the way to bronze, ${dur(600-Math.round(x.m))} to go`:`${kortNavn(x)}, ${r}, ${Math.round(x.m)<600?dur(x.m):nf(Math.floor(Math.round(x.m)/60))+' hours'} ${x.prog?'used':'played'}, ${fl(x.best,'day')} in a row${x.prog||x.art?'':`, longest session ${x.long?dur(x.long):'unknown'}`}${x.st?', mastered':''}`)}
// Et kort tegnes bare på nytt når noe på det er endret. Kortene ligger ferdige i KORT og settes inn etter hver tegning av siden.
const KORT=new Map;let skrift=false,valgt='';
const kortSpor=x=>{const[i]=motiv(x.n);return[Math.floor(x.m),x.best,Math.round(x.long),i?i.src.length:'-',kortBildeNr(x.n),kortVenter(x.n),skjultSpill(x.n),x.nr||'',x.st||'',x.ramme?'':kValg().join()+x.dg+x.ok+Math.round(x.os||0)].join()};
const kort=(x,stor,v='',inni='')=>{const id=(stor?'S':'L')+v+x.n,spor=kortSpor(x),s=spor+skrift;const f=KORT.get(id),fx=f?.e.kx?.ferdig;if(f?.s!==s&&!(fx&&kxStopp())){const e=kortLag(x,stor?966:480,fx);e.kxl={id,s:spor};KORT.set(id,{s,e})};return`<span class="kort" data-kort="${esc(id)}">${inni}</span>`};
const settInn=()=>{settBilder();htKlar();settArtister();settAlbum();settGratis();settOnsker();settEvents();settSkjerm();settOpptak();settKlode();settSkift();prIkoner();pqSynlig();yTegn();kortInn(document);kxSnart()};
// Et lite kort tegnes først når det er på vei inn i bildet, og slippes når det er langt unna. Et ferdig kort er over 1 MB, så med noen hundre spill ble det mye minne.
const KORTNAER=1500;let kortSer=null,kortRot;
// Klassen kx settes før kortet er på siden. Stilen til hele siden regnes på nytt når den endres, så det må ikke skje mens du ruller.
// Et lite kort er halvannen gang så stort som ruta på skjermen. Det er skarpt nok, og mye lettere enn 480 punkter til en rute på 150.
const kortBredde=b=>Math.max(200,Math.min(480,Math.ceil(b*devicePixelRatio*1.5/20)*20));
function kortLag(x,W,naa){const e=document.createElement('canvas');e.width=W;e.height=Math.round(W*1.42);e.lite=W<600;if(e.lite&&kxKan(x))e.classList.add('kx');e.style.aspectRatio=`${W}/${e.height}`;e.tegnes=(b=0)=>{e.tegnet=true;tegn(x,e.lite&&b?kortBredde(b):W,naa,e)};kortTekst(e,x);return e}
const kortSlipp=e=>{if(!e.tegnet)return;e.tegnet=false;e.kx=undefined;const w=e.width,h=e.height;e.width=1;e.height=1;e.width=w;e.height=h};
// Å slippe et kort får siden til å males på nytt. Det gjøres derfor først når du ikke har rullet på en stund, noen få om gangen. Et kort som venter på å bli lagret, slippes etterpå. Ellers tegnes det på nytt neste gang.
const KORTUT=new Set;let kortUtT=0;
const kortRydd=(ms=400)=>{if(!kortUtT&&KORTUT.size)kortUtT=setTimeout(()=>{kortUtT=0;if(performance.now()-kxRull<300)return kortRydd();let n=0;for(const e of KORTUT){if(KXLKO.has(e))continue;KORTUT.delete(e);kortSlipp(e);if(++n>9)break}kortRydd(60)},ms)};
// Blir rutene større, tegnes kortene om, så de fortsatt er skarpe.
const kortLite=e=>e.lite&&e.tegnet&&e.isConnected&&e.width<480&&$('main').contains(e)&&kortBredde(e.clientWidth)>e.width;
addEventListener('resize',()=>{for(const{e}of KORT.values())if(kortLite(e)&&!KORTUT.has(e)){e.tegnet=false;KORTKO.add(e)}kortNeste()});
// Når du ruller, tegnes ett kort i hvert bilde, det nærmeste foran deg først, så rullingen ikke hakker. Er de snart framme, tas det flere, så ingen ruter er tomme når de synes.
const KORTKO=new Set;let kortT=0,kortTopp=0,kortNed=true;
const kortNeste=()=>{if(!kortT&&KORTKO.size)kortT=requestAnimationFrame(()=>{
  kortT=0;const y=kortRot?.scrollTop??scrollY,L=[];if(y!==kortTopp){kortNed=y>kortTopp;kortTopp=y}
  for(const e of KORTKO){if(e.tegnet||!e.isConnected){KORTKO.delete(e);continue}const r=e.getBoundingClientRect(),ned=r.top-innerHeight,opp=-r.bottom;L.push([Math.max(0,ned,opp)+((kortNed?opp:ned)>0?1e4:0),e,r.width])}
  L.sort((a,b)=>a[0]-b[0]);const n=!L.length?0:L[0][0]<=0?8:L[0][0]<500?2:1;
  if(n){medBuf(()=>{for(const[,e,b]of L.slice(0,n)){KORTKO.delete(e);e.tegnes(b)}});kxSnart()}kortNeste()})};
function kortInn(rot,alle=false){
  const m=$('main'),H=[...rot.querySelectorAll('[data-kort]')].map(q=>{const{e}=KORT.get(q.dataset.kort);q.prepend(e);return e}),fri=e=>alle||!e.lite||!m.contains(e),r0=document.body.classList.contains('own')?m:null;
  if(kortRot!==r0||!kortSer){kortSer?.disconnect();kortRot=r0;kortSer=new IntersectionObserver(L=>{for(const o of L){const e=o.target;if(!e.isConnected)kortSer.unobserve(e);if(!o.isIntersecting){KORTKO.delete(e);if(e.tegnet)KORTUT.add(e)}else{KORTUT.delete(e);if(kortLite(e))e.tegnet=false;if(!e.tegnet)KORTKO.add(e)}}kortNeste();kortRydd()},{root:r0,rootMargin:KORTNAER+'px'})}
  const T=H.filter(e=>!e.tegnet).map(e=>[e,fri(e)?null:e.getBoundingClientRect()]).filter(([,r])=>!r||r.width&&r.bottom>-KORTNAER&&r.top<innerHeight+KORTNAER);medBuf(()=>T.forEach(([e,r])=>e.tegnes(r?.width)));
  // Lerretet får størrelsen sin med en gang. Endres den mens du ruller, må siden males på nytt.
  const B=H.filter(e=>!fri(e)&&!e.tegnet).map(e=>[e,e.clientWidth]);for(const[e,b]of B)if(b&&e.width!==kortBredde(b)){e.width=kortBredde(b);e.height=Math.round(e.width*1.42)}
  for(const e of H)if(!fri(e))kortSer.observe(e);
}

