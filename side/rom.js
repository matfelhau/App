/* World: planetene, stjernene og kortene, tegnet uten bildefiler etter skissen fra Team Idé (natt-400/kilde/world/rom.js). Settes inn foran start.js av build.py. */
// Hvert bilde tegnes én gang, legges i bildelageret (bildelager.js) og står der med en gang neste gang siden åpnes.
// Jorda tar noen sekunder. Derfor tegnes noen få punkter om gangen, og alt står stille mens et spill er i gang. Programmet tillater ikke egne tråder (script-src), ellers hadde dette ligget i en.
// Endres en tegning, økes ROMV, så tegnes den på nytt.
const ROMV=1,ROMBIT=3000,ROMMS=8,romNk=n=>`rom:${ROMV}:${n}`;
const romP=(()=>{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647,a=[...Array(256).keys()];for(let i=255;i;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return Uint8Array.from([...a,...a,...a])})();
function romStoy(x,y,z){
  const P=romP,X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;
  const u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z),h=(i,j,k)=>P[P[P[(X+i)&255]+((Y+j)&255)]+((Z+k)&255)]/255,l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w);
}
const romFb=(x,y,z,n)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*romStoy(x,y,z);t+=a;a*=.5;x=x*2.03+11.3;y=y*2.03+4.7;z=z*2.03+7.1}return s/t};
const romMyk=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},romBland=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const romFlate=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Landene fra kartet i klode.js, som en maske. Den tar 8 MB og slippes når køen er tom.
let romLand=null;
function romLandet(){
  if(romLand)return romLand;const G=KLODELIB(),d=JSON.parse(KLODEDATA).v,o=G.feature(d,d.objects.l),W=4096,H=2048,x=romFlate(W,H).getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';
  const ring=R=>{let p=null,s=0;R.forEach(([a,b],i)=>{if(p!==null){if(a-p>180)s-=360;else if(p-a>180)s+=360}p=a;const X=(a+s+180)/360*W,Y=(90-b)/180*H;i?x.lineTo(X,Y):x.moveTo(X,Y)});if(Math.abs(s)>300){const e=s>0?W*2:-W;x.lineTo(e,H);x.lineTo(s>0?0:W,H)}x.closePath()};
  for(const f of o.features||[o]){const g=f.geometry||f;for(const P of g.type==='Polygon'?[g.coordinates]:g.coordinates)for(const k of[-W,0,W]){x.save();x.translate(k,0);x.beginPath();P.forEach(ring);x.fill('evenodd');x.restore()}}
  const D=x.getImageData(0,0,W,H).data,A=new Uint8Array(W*H);for(let i=0;i<A.length;i++)A[i]=D[i*4+3];return romLand={A,W,H};
}
const ROMKRATER=(()=>{let s=99;const r=()=>(s=s*16807%2147483647)/2147483647;return Array.from({length:230},(_,i)=>{const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z);return[q*Math.cos(a),q*Math.sin(a),z,i<12?.1+r()*.1:.02+r()*r()*.08]})})();
// Gløden rundt: rød, grønn, blå og hvor sterk.
const ROMGLOD={jord:[90,160,255,.55],mane:[200,210,230,.07],venus:[255,220,150,.28],mars:[255,140,90,.2],jupiter:[255,210,170,.12],sol:[255,170,50,1]},romPad=t=>t==='sol'?1.9:1.36;
// Fargen på overflaten i ett punkt. Svaret er [farge, blank, lyset].
const ROMTYPE={
  jord(px,py,pz,n,L,X,Y,Z){
    const T=romLandet(),fb=romFb,sm=romMyk,mx=romBland,lon=Math.atan2(px,pz),lat=Math.asin(Math.max(-1,Math.min(1,py))),u=((lon/6.28318+.5)*T.W%T.W+T.W)%T.W,v=Math.min(T.H-2,(.5-lat/3.14159)*T.H),ui=u|0,vi=v|0,fu=u-ui,fv=v-vi,u2=(ui+1)%T.W;
    const m=((T.A[vi*T.W+ui]*(1-fu)+T.A[vi*T.W+u2]*fu)*(1-fv)+(T.A[(vi+1)*T.W+ui]*(1-fu)+T.A[(vi+1)*T.W+u2]*fu)*fv)/255,al=Math.abs(lat)*57.3,h=fb(px*5,py*5,pz*5,6),h2=fb(px*14+3,py*14,pz*14,4);
    let l=mx([46,84,44],[108,112,62],sm(.38,.64,h));const lg=lon*57.3,lt=lat*57.3+(h-.5)*16;
    // Sahara, Arabia, og de andre tørre beltene.
    const sa=sm(1.12,.8,Math.hypot((lg-16)/40,(lt-22)/11.5)),ab=sm(1.15,.75,Math.hypot((lg-50+(h2-.5)*12)/22,(lt-25)/13)),or=Math.max(sa,ab,sm(.5,.68,h)*sm(40,25,al)*sm(8,17,al));
    l=mx(l,[200,168,114],or*.94);l=mx(l,[92,88,70],sm(50,62,al)*.6);l=mx(l,[236,242,248],sm(62,80,al+(h-.5)*34));l=l.map(v=>v*(.72+h2*.56));
    const hav=mx([8,36,86],[20,80,138],sm(.35,.7,fb(px*3,py*3,pz*3,3))),w=fb(px*2.2+5,py*2.2,pz*2.2,3),sky=sm(.52,.74,fb(px*3.2+w*2.4,py*5.5+w*1.6,pz*3.2+w*2,7))*.92;
    const hv=[L[0],L[1],L[2]+1],blank=Math.pow(Math.max(0,(X*hv[0]+Y*hv[1]+Z*hv[2])/Math.hypot(...hv)),38)*.42*(1-m)*(1-sky);
    return[mx(mx(hav,l,m),[246,249,253],sky),blank,n];
  },
  mane(px,py,pz,n,L,X,Y,Z,lo,la){
    let dx=0,dy=0,dz=0,al=0;
    for(const K of ROMKRATER){const dt=px*K[0]+py*K[1]+pz*K[2];if(dt<.9)continue;const a=Math.acos(Math.min(1,dt))/K[3];if(a>1.5)continue;const s=a<.72?a*.55:a<1?.99*(1-(a-.72)/.28):-(1.5-a)*.5,e=K[3]*Math.max(a,.02);dx+=(px-K[0]*dt)/e*s;dy+=(py-K[1]*dt)/e*s;dz+=(pz-K[2]*dt)/e*s;al+=a<.8?-.07:.05*(1.5-a)}
    const b=romFb(px*9,py*9,pz*9,5),hav=romMyk(.5,.62,romFb(px*1.7+9.4,py*1.7+2,pz*1.7,4)),lx=L[0]*Math.cos(lo)+(-L[1]*Math.sin(la)+L[2]*Math.cos(la))*Math.sin(lo),ly=L[1]*Math.cos(la)+L[2]*Math.sin(la),lz=-L[0]*Math.sin(lo)+(-L[1]*Math.sin(la)+L[2]*Math.cos(la))*Math.cos(lo);
    n-=(dx*lx+dy*ly+dz*lz)*.42*romMyk(-.1,.2,n);const v=(205-hav*72)*(.74+b*.5)*(1+al);return[[v,v*.985,v*.955],0,n];
  },
  venus(px,py,pz,n){const w=romFb(px*1.6,py*2.4,pz*1.6,4),b=romFb(px*1.8+w*2.6,py*5+w*3+Math.abs(px)*.6,pz*1.8+w,6);return[romBland(romBland([184,128,66],[252,232,190],romMyk(.3,.68,b)),[255,246,222],romMyk(.6,.8,b)*.6),0,n]},
  mars(px,py,pz,n){const h=romFb(px*2.6,py*2.6,pz*2.6,6),e=romFb(px*9,py*9,pz*9,5);return[romBland(romBland([112,52,34],[214,122,76],romMyk(.36,.6,h)).map(v=>v*(.72+e*.56)),[245,240,236],romMyk(.9,.95,py+e*.05)),0,n]},
  jupiter(px,py,pz,n){const w=romFb(px*4,py*9,pz*4,5)-.5,y=py+w*.05,b=Math.sin(y*19)*.5+Math.sin(y*43+1)*.25+.5,sx=(Math.atan2(px,pz)-.25)/.24,sy=(py+.36)/.1;return[romBland(romBland([158,104,70],[240,222,196],romMyk(.15,.85,b+w*.5)),[196,84,52],romMyk(1.15,.6,sx*sx+sy*sy)*.9),0,n]},
  sol(px,py,pz,n,L,X,Y,Z){const h=romFb(px*7,py*7,pz*7,5),e=romFb(px*22,py*22,pz*22,3),f=romBland([255,120,18],[255,214,90],romMyk(.3,.68,h*.7+e*.3)),m=.55+.45*Z;return[[255,f[1]*m+40*Z,f[2]*m+60*Z*Z],0,1]},
};
// En klode på d punkter, i dobbel oppløsning. lon og lat er hva som vender mot deg, og lys er hvor sola står.
function*romKropp(t,d,{lon=10,lat=25,lys=[-.62,.42,.66]}={}){
  const pad=romPad(t),N=Math.round(d*pad*2),c=romFlate(N),x=c.getContext('2d'),I=x.createImageData(N,N),D=I.data,R=d,C=N/2,ll=Math.hypot(...lys),L=lys.map(v=>v/ll),lo=lon*Math.PI/180,la=lat*Math.PI/180,g=ROMGLOD[t],farge=ROMTYPE[t],cl=Math.cos(la),sl=Math.sin(la),co=Math.cos(lo),so=Math.sin(lo);c.pad=pad;let nr=0;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const X=(i+.5-C)/R,Y=-(j+.5-C)/R,q=X*X+Y*Y,k=(j*N+i)*4,r=Math.sqrt(q);
    if(r>1+1/R){const u=(r-1)/(pad-1),a=u>=1?0:t==='sol'?Math.pow(1-u,3)*.8:Math.pow(1-u,5)*g[3]*romMyk(-.7,.9,(X*L[0]+Y*L[1])/r);D[k]=g[0];D[k+1]=g[1];D[k+2]=g[2];D[k+3]=a*255;continue}
    if(++nr%ROMBIT===0)yield;
    const Z=Math.sqrt(Math.max(0,1-q)),y1=Y*cl+Z*sl,z1=-Y*sl+Z*cl,[f,sp,n]=farge(X*co+z1*so,y1,-X*so+z1*co,X*L[0]+Y*L[1]+Z*L[2],L,X,Y,Z,lo,la),l=t==='sol'?1:.018+romMyk(-.12,1,n)*1.18;
    let F=f.map(v=>v*l+sp*255*Math.max(0,n));
    if(t!=='sol'&&t!=='mane')F=romBland(F,g,Math.pow(1-Z,3)*romMyk(-.25,.8,n)*(t==='jord'?.95:.32));
    D[k]=F[0];D[k+1]=F[1];D[k+2]=F[2];D[k+3]=255*(t==='sol'?1:Math.min(1,(1-r)*R+1));
  }
  x.putImageData(I,0,0);return c;
}
// Tåken er myk og kan strekkes. Stjernene ligger for seg, så de aldri blir ovale.
function*romTaake(w,h,fro){
  const c=romFlate(w,h),y=c.getContext('2d'),I=y.createImageData(w,h);
  for(let j=0;j<h;j++){if(j%12===11)yield;for(let i=0;i<w;i++){const u=i/w*5,v=j/w*5,a=romFb(u+fro,v,1.3,5),b=romFb(u*1.3+a*2,v*1.3,4+fro,5),e=Math.exp(-Math.pow((j/h-.72+i/w*.55)*2.6,2)),n=romMyk(.42,.8,b)*e,k=(j*w+i)*4;I.data[k]=6+n*34;I.data[k+1]=10+n*46+e*4;I.data[k+2]=22+n*92+e*12;I.data[k+3]=255}}
  y.putImageData(I,0,0);return c;
}
function romStjerner(x,W,H,fro){
  let s=fro*7919;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<W*H/900;i++){const a=r()*W,b=r()*H,m=r(),R=m>.985?1.25:m>.9?.8:.45;x.globalAlpha=m>.985?.95:.2+r()*.5;x.fillStyle=['#fff','#cfe0ff','#ffe9cf'][r()*3|0];x.beginPath();x.arc(a,b,R,0,7);x.fill()}x.globalAlpha=1;
}
// James Webb: speilet med 18 sekskanter i gull over solskjoldet.
function romWebb(d){
  const c=romFlate(d*2),x=c.getContext('2d');x.scale(d/50,d/50);x.translate(50,50);
  for(const[y,a]of[[34,.5],[31.5,.7],[29,1]]){const g=x.createLinearGradient(-46,y,46,y);g.addColorStop(0,'#5d5a86');g.addColorStop(.45,'#d9d2ea');g.addColorStop(1,'#77709c');x.fillStyle=g;x.globalAlpha=a;x.beginPath();x.moveTo(-46,y);x.lineTo(-14,y-9);x.lineTo(46,y-3);x.lineTo(16,y+10);x.closePath();x.fill()}
  x.globalAlpha=1;x.strokeStyle='#8d93a8';x.lineWidth=2.4;x.beginPath();x.moveTo(0,10);x.lineTo(0,29);x.stroke();
  const r=7.3,w=r*Math.sqrt(3),g=x.createLinearGradient(-26,-42,24,18);for(const[a,f]of[[0,'#fff0b8'],[.35,'#f2bd4a'],[.7,'#c98a1f'],[1,'#f7d27a']])g.addColorStop(a,f);
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){if(Math.abs(a+b)>2||(!a&&!b))continue;const X=r*1.5*a,Y=w*(b+a/2)-11;x.beginPath();for(let i=0;i<6;i++){const t=i*Math.PI/3;x[i?'lineTo':'moveTo'](X+Math.cos(t)*(r-.55),Y+Math.sin(t)*(r-.55))}x.closePath();x.fillStyle=g;x.fill();x.fillStyle=`rgba(255,255,255,${((a*3+b*5+20)%4)*.07})`;x.fill()}
  x.strokeStyle='#c9cede';x.lineWidth=.9;for(const[a,b]of[[-17,-29],[17,-29],[0,15]]){x.beginPath();x.moveTo(a,b);x.lineTo(0,-11);x.stroke()}x.fillStyle='#e9ecf5';x.beginPath();x.arc(0,-11,2.3,0,7);x.fill();return c;
}
const romLegg=(x,k,d,X,Y)=>{const q=d*k.pad;x.drawImage(k,X-q/2,Y-q/2,q,q)};
// En gul bane rundt kloden, halve bak.
function*romRunde(t,d,o){
  const k=yield*romKropp(t,d,o),B=d*1.72,e=romFlate(Math.round(B*2)),x=e.getContext('2d');x.scale(2,2);
  const b=f=>{x.save();x.translate(B/2,B/2);x.rotate(-.38);x.beginPath();x.ellipse(0,0,d*.72,d*.2,0,f?0:Math.PI,f?Math.PI:2*Math.PI);x.strokeStyle='#ffd24a';x.lineWidth=Math.max(1.6,d*.022);x.globalAlpha=f?1:.55;x.stroke();x.restore()};b(0);romLegg(x,k,d,B/2,B/2);b(1);return e;
}
function*romTilbake(d){
  const B=d*1.5,e=romFlate(B*2),x=e.getContext('2d'),A=[B*.27,B*.66],M=[B*.74,B*.34];x.scale(2,2);x.strokeStyle='#ffd24a';x.lineWidth=2;x.lineCap='round';
  for(const z of[-1,1]){x.beginPath();x.moveTo(...A);x.quadraticCurveTo((A[0]+M[0])/2+z*B*.17,(A[1]+M[1])/2+z*B*.24,...M);x.stroke()}
  romLegg(x,yield*romKropp('jord',d*.58,{lon:-30,lat:20}),d*.58,...A);romLegg(x,yield*romKropp('mane',d*.4,{lon:0}),d*.4,...M);return e;
}
/* ---------- Bildene på siden ---------- */
// Lyset på de store planetene øverst. Størrelsene er for et felt på 600 punkter.
const ROMLYS=[-.35,.75,.55],ROMMAAL=230;
// Målet til høyre, og kortet, i samme rekkefølge som VESTEG i verden.js. Det siste tallet er bredden på bildet.
const ROMSTORE=[[()=>romRunde('jord',142.6,{lon:12,lat:30}),142.6*1.72],[()=>romKropp('mane',230,{lon:-10,lat:5,lys:ROMLYS}),230*1.36],[()=>romRunde('jupiter',165.6,{lat:6,lon:0}),165.6*1.72],[()=>romKropp('jord',184,{lon:-60,lat:15,lys:ROMLYS}),184*1.36],[function*(){return romWebb(218.5)},218.5],[()=>romRunde('sol',138),138*1.72],[()=>romKropp('venus',230,{lon:30,lat:8,lys:ROMLYS}),230*1.36],[()=>romKropp('mars',230,{lat:20,lys:ROMLYS}),230*1.36],[()=>romKropp('sol',230),230*1.9]];
const ROMKORT=[[()=>romRunde('jord',84,{lon:12,lat:30}),84*1.72],[()=>romKropp('mane',92,{lon:-10}),92*1.36],[()=>romRunde('jupiter',88,{lat:6,lon:0}),88*1.72],[()=>romTilbake(106),159],[function*(){return romWebb(116)},116],[()=>romRunde('sol',74),74*1.72],[()=>romKropp('venus',100,{lon:30,lat:8}),136],[()=>romKropp('mars',92,{lat:20,lys:[-.4,.4,.8]}),92*1.36],[()=>romKropp('sol',74),74*1.9]];
// Et kort er høyst 440 bredt. Er det smalere, kuttes sidene, og planeten står i midten.
const ROMKB=440,ROMKH=136;
function*romKortet(i){const e=romFlate(ROMKB*2,ROMKH*2),x=e.getContext('2d'),[f,B]=ROMKORT[i];x.scale(2,2);x.imageSmoothingQuality='high';x.drawImage(yield*romTaake(ROMKB/4,ROMKH/4,i+2),0,0,ROMKB,ROMKH);romStjerner(x,ROMKB,ROMKH,i+2);x.drawImage(yield*f(),(ROMKB-B)/2,(ROMKH-B)/2,B,B);return e}
function romTegn(n){
  const[a,i]=n.split('-');
  return a==='maal'?ROMSTORE[i][0]():a==='kort'?romKortet(+i):({taake:()=>romTaake(271,150,3),stjerner:function*(){const c=romFlate(3200,1200),x=c.getContext('2d');x.scale(2,2);romStjerner(x,1600,600,3);return c},
    jord:()=>romKropp('jord',470,{lon:12,lat:34,lys:ROMLYS}),mane:()=>romKropp('mane',84,{lon:-10,lat:5,lys:ROMLYS}),likjord:()=>romKropp('jord',22,{lon:-10,lys:[-.4,.35,.85]}),likmane:()=>romKropp('mane',22,{lon:-10,lys:[-.4,.35,.85]})})[a]();
}
let romKo=[],romT=0,romGaar=null;
// Bildet fra lageret, eller null. Mangler det, tegnes det så snart det passer, og settes inn på plassen sin.
function romBilde(n){
  const k=romNk(n),i=bilFra(k);bilForst(k);if(i)return i;
  if(BILK.has(k)){BILN2.add(k);BVENT.add(k);return null}
  if(romGaar?.n!==n&&!romKo.includes(n))romKo.push(n);if(!romT&&!romGaar)romT=setTimeout(romNeste,60);return null;
}
// Plassene er satt av i siden fra før, så ingenting flytter seg når et bilde kommer.
function romSett(){
  const brukt=new Set;for(const e of document.querySelectorAll('[data-rom]')){if(e.firstChild)continue;const i=romBilde(e.dataset.rom);if(!i)continue;const q=brukt.has(i)||i.isConnected?i.cloneNode():i;brukt.add(i);q.alt='';q.decoding='sync';q.draggable=false;e.append(q)}
}
const romStille=()=>playing()||aapentSpill();
function romNeste(){
  romT=0;if(romStille()){romT=setTimeout(romNeste,15e3);return}if(!bilHel){romT=setTimeout(romNeste,300);return}
  let g=romGaar;const gang=bilGang;
  if(!g){let n;while((n=romKo.shift())&&(BILI.has(romNk(n))));if(!n){romLand=null;romSett();return}g=romGaar={n,f:romTegn(n)}}
  const t=performance.now();let r,b=0;do r=g.f.next();while(!r.done&&performance.now()-t<ROMMS&&++b<4);
  if(!r.done){romT=setTimeout(romNeste,6);return}
  const ferdig=()=>{romGaar=null;if(!romT)romT=setTimeout(romNeste,20)};
  r.value.toBlob(blob=>{if(!blob)return ferdig();const l=new FileReader;l.onerror=ferdig;l.onload=()=>{const i=new Image;i.onerror=ferdig;i.onload=()=>{if(gang===bilGang){BILI.set(romNk(g.n),i);bilForst(romNk(g.n));bilGjem(romNk(g.n),l.result);romSett()}ferdig()};i.src=l.result};l.readAsDataURL(blob)},'image/webp',.92);
}
// Det World trenger akkurat nå, gjøres klart i ro et par minutter etter oppstart, så planetene er der også første gang.
function romVarm(){if(!own||demo||!loaded||!bilHel||document.hidden||romStille())return void setTimeout(romVarm,6e4);for(const n of veBilder())romBilde(n)}
setTimeout(romVarm,15e4);
