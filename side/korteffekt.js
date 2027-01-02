/* Effektene på samlekortene: bronse i piksler, sølv med dybde, gravert gull, holo, slipte flater og obsidian som lever. Settes inn foran start.js av build.py. */
// Ett usynlig lerret tegner alle kortene, ett om gangen, og kortet får en kopi. Uten WebGL, og til kortet er klart, vises kortet slik tegn() lager det.
// Bare kortet under musa tegnes løpende, og det store obsidiankortet. Alt stopper når et spill er foran eller vinduet er skjult, og da slippes skjermkortet. Er MAYA vinduet du bruker, får kortene effekten én gang likevel (kxStille).
const KX={Bronze:0,Silver:1,Gold:2,Holo:3,Ruby:4,Diamond:4,Obsidian:5},KXHVILE=[-.35,-.45],KXFARGE={Ruby:['1.,.22,.36','1.,.78,.84','.40,.02,.10','1.,.55,.66','5.2','.7'],Diamond:['.36,.74,1.','.90,.98,1.','.10,.36,.52','.86,.98,1.','8.4','.4']};
const kxRolig=matchMedia('(prefers-reduced-motion:reduce)'),kxStopp=()=>document.hidden||!!playing(),kxStille=()=>document.hidden||!!playing()&&!document.hasFocus();
let kxG=null,kxFeil=0,kxMistet=0,kxRull=0,kxP={},kxTex=new Map,kxAf=0,kxSok=0,kxVent=0,kxTekstC=null;
const kxGitt=()=>{if(kxFeil===3&&Date.now()-kxMistet>3e5)kxFeil=0;return kxFeil>2};
// Lerretet lages når det første kortet trenger det. Mistes det tre ganger på kort tid, brukes kortene uten effekt i fem minutter.
function kxStart(){
  if(kxG)return kxG;if(kxGitt())return null;const l=document.createElement('canvas');l.width=480;l.height=682;
  const G=l.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!G){kxFeil=9;return null}
  l.addEventListener('webglcontextlost',()=>{if(kxG?.G===G){kxG=null;kxP={};kxTex.clear();kxFeil=Date.now()-kxMistet>3e5?1:kxFeil+1;kxMistet=Date.now();kxSnart()}});G.bindVertexArray(G.createVertexArray());
  return kxG={G,l,par:G.getExtension('KHR_parallel_shader_compile')};
}
function kxSlipp(){clearTimeout(kxVent);kxVent=0;if(!kxG)return;const{G}=kxG;kxG=null;kxP={};kxTex.clear();G.getExtension('WEBGL_lose_context')?.loseContext()}
// Skjermkortet slippes når ingen kort er på siden, eller MAYA ikke er vinduet du bruker, etter et minutt. Et skjult vindu i programmet melder seg ikke alltid som skjult, men det har aldri fokus.
const kxHold=()=>{clearTimeout(kxVent);kxVent=setTimeout(()=>!kxStopp()&&document.hasFocus()&&document.querySelector('canvas.kx')?kxHold():kxSlipp(),6e4)};
// Programmet til en ramme gjøres klart i bakgrunnen. naa venter på det, til bildefilen.
function kxProgram(r,naa){
  const S=kxStart();if(!S)return null;const{G,par}=S;let p=kxP[r];
  if(!p){const sh=(y,s)=>{const x=G.createShader(y);G.shaderSource(x,'#version 300 es\n'+s);G.compileShader(x);return x},F=KXFARGE[r],P=G.createProgram();
    G.attachShader(P,sh(G.VERTEX_SHADER,'out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}'));
    G.attachShader(P,sh(G.FRAGMENT_SHADER,`#define K ${KX[r]}\n#define A 1.42\n`+(F?`#define ST1 vec3(${F[0]})\n#define ST2 vec3(${F[1]})\n#define RA1 vec3(${F[2]})\n#define RA2 vec3(${F[3]})\n#define FL ${F[4]}\n#define BR ${F[5]}\n`:'')+KXFS));G.linkProgram(P);p=kxP[r]={P,ok:false,ny:true}}
  if(p.ok)return p;if(!naa&&(p.ny||par&&!G.getProgramParameter(p.P,par.COMPLETION_STATUS_KHR))){p.ny=false;return null}
  if(!G.getProgramParameter(p.P,G.LINK_STATUS)){if(!G.isContextLost())kxFeil=9;return null}p.ok=true;for(const n of['m','h','t','LI'])p[n]=G.getUniformLocation(p.P,n);return p;
}
// Omslag med navnet helt nederst flyttes opp, så tallene ikke havner oppå det. Svaret er andelen av høyden.
function kxLoft(i){
  if(i.kxl!==undefined)return i.kxl;const c=document.createElement('canvas');c.width=40;c.height=60;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(i,0,0,40,60);
  const d=x.getImageData(0,0,40,60).data,l=(a,b)=>{const q=(b*40+a)*4;return d[q]*.3+d[q+1]*.59+d[q+2]*.11},E=Array.from({length:60},(_,y)=>{let s=0;for(let q=1;q<40;q++)s+=Math.abs(l(q,y)-l(q-1,y));return s}); // hvor mye som skjer på hver linje
  const ro=E.findIndex(v=>v>330),bunn=E.slice(45,58);return i.kxl=Math.max(...bunn)>700&&add(bunn)/13>1.5*add(E.slice(0,9))/9?Math.max(0,Math.min(.12,ro/60-.06)):0;
}
// Bildet kortet er laget av: omslaget, eller ikonet på fargen til spillet.
function kxGrunn(x,b){
  const c=document.createElement('canvas'),w=b,h=Math.round(b*1.42),B=kortMotiv(x.n);c.width=w;c.height=h;const g=c.getContext('2d');
  if(B){const o=B.logo&&!B.u?kxLoft(B.i):0;kortFyll(g,B,0,0,w,h);if(o){g.fillStyle='#000';g.fillRect(0,0,w,h);g.save();g.translate(0,-o*h);kortFyll(g,B,0,0,w,h);g.restore();const q=g.createLinearGradient(0,h*(.93-o),0,h*(1-o));q.addColorStop(0,'#0000');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,h*(.93-o),w,h)}return c}
  const[i,ekte]=motiv(x.n),t=has(GLYPH,x.n)&&GLYPH[x.n][1]||farge(x.n),q=g.createRadialGradient(w/2,h*.4,0,w/2,h*.4,w);q.addColorStop(0,`color-mix(in srgb,${t} 55%,#fff)`);q.addColorStop(.5,t);q.addColorStop(1,`color-mix(in srgb,${t} 48%,#0c0c18)`);g.fillStyle=q;g.fillRect(0,0,w,h);
  if(!i)return null;const s=w*[.62,.5,.34][ekte];g.imageSmoothingQuality='high';g.shadowColor='#0006';g.shadowBlur=ekte?w*.05:0;g.drawImage(i,(w-s)/2,h*.4-s/2,s,s);return c;
}
function kxBilde(k){
  const{G}=kxG,b=k.W>600?720:512,id=k.bilde+b;let t=kxTex.get(id);if(t){kxTex.delete(id);kxTex.set(id,t);return t}
  const c=kxGrunn(k.x,b);if(!c)return null;t=G.createTexture();G.bindTexture(G.TEXTURE_2D,t);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,c);G.generateMipmap(G.TEXTURE_2D);
  for(const[a,v]of[[G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,a,v);
  kxTex.set(id,t);if(kxTex.size>4){const[g]=kxTex.keys();G.deleteTexture(kxTex.get(g));kxTex.delete(g)}return t;
}
// Navnet står bare når det ikke er på omslaget fra før. Tallene ligger der tallene på kortet alltid har ligget.
function kxSkriv(c,{x,W,r,logo}){
  const H=c.canvas.height,k=W/250,p=W*.04,l=p+11*k,R=W-l,fy=p+38*k+W-2*p,mid=fy+(H-p-fy)/2,skrift=(s,w)=>c.font=`${w} ${s*k}px Geist,"Segoe UI",sans-serif`,farge=r==='Gold'?'#ffe9ad':'#fff';c.save();c.textBaseline='middle';c.letterSpacing=`${-.2*k}px`;c.shadowColor='#000c';c.shadowBlur=5*k;c.shadowOffsetY=k;
  if(!x.nr){skrift(11.5,600);const w=c.measureText(r).width;c.save();c.shadowColor='#0000';c.fillStyle='#000000a6';rund(c,R-w-6*k,fy-18*k,w+12*k,18*k,2*k);c.fill();c.restore();c.fillStyle=farge;c.fillText(r,R-w,fy-8.5*k)}
  if(!logo){skrift(15.5,600);const m=R-l-66*k;let s=x.art||x.n;if(c.measureText(s).width>m){while(s&&c.measureText(s+'…').width>m)s=s.slice(0,-1);s=s.trimEnd()+'…'}c.fillStyle=farge;c.fillText(s,l,fy-8.5*k)}
  const D=kortTall(x),maal=z=>D.map(([a,b])=>{skrift(17*z,600);const q=c.measureText(a).width;skrift(11*z,400);return Math.max(q,c.measureText(b).width)}),z=Math.min(1,(R-l-9*k*(D.length-1))/add(maal(1))),w=maal(z),gap=(R-l-add(w))/Math.max(1,D.length-1);let q=l;D.forEach(([a,b],i)=>{c.fillStyle=farge;skrift(17*z,600);c.fillText(a,q,mid-7*k);c.fillStyle=r==='Gold'?'#ffe9add9':'#ffffffd9';skrift(11*z,400);c.fillText(b,q,mid+11*k);q+=w[i]+gap});
  if(x.st){const X=W-p-24*k,Y=p+24*k;c.fillStyle='#fff';c.beginPath();c.arc(X,Y,15*k,0,7);c.fill();c.shadowColor='#0000';c.fillStyle='#e6a100';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,s=(i%2?4.3:9.6)*k;c.lineTo(X+Math.cos(a)*s,Y+Math.sin(a)*s)}c.fill()}
  c.restore();
}
// Ett bilde av kortet. b er bredden det regnes ut i, og tekst er et ferdig lag med teksten når kortet beveger seg.
function kxTegn(e,{m=KXHVILE,h=0,t=4,b=0,tekst=null,naa=false}={}){
  const k=e.kx,p=kxProgram(k.r,naa);if(!p)return false;const T=kxBilde(k);if(!T)return false;const{G,l}=kxG,W=e.width,H=e.height,w=Math.min(W,b||W),v=Math.min(H,Math.round(w*1.42));if(l.width<w){l.width=w;l.height=Math.ceil(w*1.42)}
  G.viewport(0,0,w,v);G.useProgram(p.P);G.bindTexture(G.TEXTURE_2D,T);G.uniform2f(p.m,...m);G.uniform1f(p.h,KX[k.r]?.35+.65*h:h);G.uniform1f(p.t,t);G.uniform1f(p.LI,W>600?96:64);G.drawArrays(G.TRIANGLES,0,3);if(G.isContextLost())return false;
  const c=e.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.save();rund(c,0,0,W,H,W*.07);c.clip();c.imageSmoothingQuality='high';c.drawImage(l,0,l.height-v,w,v,0,0,W,H);c.restore();if(tekst)c.drawImage(tekst,m[0]*h*W*.006,m[1]*h*W*.006);else kxSkriv(c,k);kxVis(e);return k.ferdig=true;
}
// Til effekten er klar, står kortet som en rolig grå flate, så det aldri bytter fra ett utseende til et annet foran deg (Mathias, 29.12.2026). Kommer den ikke, vises kortet slik tegn() laget det.
const KXTOM='brightness(0) invert(.5) opacity(.16)';
function kxVis(e){if(e.kxt){clearTimeout(e.kxt);e.kxt=0;e.style.filter=''}}
function kxSkjul(e){if(e.kxt||kxStille()||kxGitt())return;e.style.filter=KXTOM;e.kxt=setTimeout(()=>kxVis(e),6e3)}
// Om kortet får effekten når det er tegnet.
const kxKan=x=>!x.ramme&&!skjultSpill(x.n)&&has(KX,rang(x.m)[0])&&kxFeil<9&&!!(kortMotiv(x.n)||motiv(x.n)[0]);
// Kalles av tegn(): husker hva kortet er laget av. naa gir effekten med en gang. lagret er satt når kortet fra sist vises (kortlager.js): true når det er likt det nye, false når det nye skal tegnes.
function kxFest(e,x,W,naa,lagret){
  const r=rang(x.m)[0];if(x.ramme||skjultSpill(x.n)||!has(KX,r)||kxFeil>8)return e;kxVis(e);const B=kortMotiv(x.n),q=B?null:motiv(x.n),i=B?B.i:q[0];if(!i||!B&&kortVenter(x.n)){if(!naa&&lagret===undefined&&(q?.[2]||kortVenter(x.n)))kxSkjul(e);return e}
  e.kx={x,W,r,logo:!!B?.logo,bilde:x.n+'|'+i.src.length+'|'+(B?.u||''),ferdig:lagret===true,fra:lagret!==undefined};e.classList.add('kx');if(lagret)return e;if(naa){if(kxTegn(e,{naa:true}))kxlGjem(e)}else if(lagret===undefined&&(!(W>600&&!kxStille()&&kxP[r]?.ok&&kxTegn(e))))kxSkjul(e);kxSnart();return e;
}
/* ---------- De stille kortene: de på skjermen først, noen få om gangen ---------- */
// Mens siden rulles, tegnes ingenting, så rullingen ikke hakker.
const kxSnart=(ms=0)=>{if(kxSok)return;kxSok=setTimeout(()=>requestAnimationFrame(()=>{kxSok=0;kxSe()}),ms)};
function kxSe(){
  if(kxStille())return;if(kxGitt()){for(const e of document.querySelectorAll('canvas.kx'))kxVis(e);if(kxFeil===3)kxSnart(6e4);return}if(performance.now()-kxRull<120)return kxSnart(60);const t0=performance.now();let mer=0;
  const L=[...document.querySelectorAll('canvas.kx')].filter(e=>e.kx&&!e.kx.ferdig).map(e=>[e,e.getBoundingClientRect()]).filter(([,r])=>r.width&&r.bottom>-1200&&r.top<innerHeight+1200).sort((a,b)=>Math.abs(a[1].top)-Math.abs(b[1].top));
  for(const[e]of L){if(performance.now()-t0>4){mer=1;break}if(kxTegn(e))kxlGjem(e);else mer=50}
  if(L.length)kxHold();if(mer&&!kxGitt())kxSnart(mer);kxLever();
}
/* ---------- Det levende kortet ---------- */
// kxN er kortet under musa eller med fokus, på vei inn eller ut. kxO er det store obsidiankortet.
const kxNytt=(e,o)=>({e,o,m:[...KXHVILE],mal:[...KXHVILE],h:0,hm:0,t:4,sist:0,q:1,treg:0,stille:0,tekst:null});
let kxN=null,kxO=null;
const kxVipp=(s,x=0,y=0)=>{const k=s.e.parentElement;if(!k||k.closest('.big'))return;k.style.transform=x||y?`perspective(900px) rotateX(${(-y*9).toFixed(2)}deg) rotateY(${(x*11).toFixed(2)}deg)`:''};
const kxLegg=s=>{if(s?.e.kx){kxVipp(s);s.tekst=null}};
const kxLop=()=>{if(!kxAf&&!kxStopp()&&(kxN||kxO))kxAf=requestAnimationFrame(kxRunde)};
// Obsidian går av seg selv når det er det store kortet, synes, og MAYA er vinduet du bruker.
function kxLever(){
  const e=[...document.querySelectorAll('.big .ksn:not(.snudd) canvas.kx')].find(e=>e.kx?.r==='Obsidian'),r=e?.getBoundingClientRect(),ja=e&&!kxRolig.matches&&document.hasFocus()&&!kxStopp()&&r.bottom>0&&r.top<innerHeight;
  if(!ja){kxO=null;return}if(kxN?.e===e){kxN.o=true;return}if(kxO?.e!==e)kxO=kxNytt(e,true);kxLop();
}
function kxRunde(ms){
  kxAf=0;if(kxStopp()){kxLegg(kxN);kxN=kxO=null;kxSlipp();return}
  if(kxO&&!document.hasFocus())kxO=null;
  for(const s of[kxN,kxO]){if(!s)continue;const e=s.e,r=e.isConnected&&e.kx&&e.getBoundingClientRect();if(!r||!r.width){if(s===kxN)kxN=null;else kxO=null;continue}
    if(e.closest('.snudd')||s===kxO&&(r.bottom<0||r.top>innerHeight)){if(s===kxN)kxN=null;else kxO=null;continue}
    if(s.sist&&ms-s.sist<(s.hm||!s.o?12:32))continue;const dt=s.sist?Math.min(.1,(ms-s.sist)/1e3):0,ro=kxRolig.matches,f=ro?1:1-Math.exp(-dt*9);s.sist=ms;
    if(dt>.045&&(s.hm||!s.o)){if(++s.treg>8){s.treg=0;s.q=Math.max(.35,s.q*.7)}}else if(s.treg)s.treg--; // henger det, tegnes kortet grovere, ikke saktere
    if(!ro)s.t+=dt;for(const j of[0,1])s.m[j]+=(s.mal[j]-s.m[j])*f;s.h+=(s.hm-s.h)*f;
    if(!s.tekst){s.tekst=kxTekstC?.width===e.width?kxTekstC:document.createElement('canvas');if(s===kxN&&e.width<600)kxTekstC=s.tekst;s.tekst.width=e.width;s.tekst.height=e.height;kxSkriv(s.tekst.getContext('2d'),e.kx)}
    if(!kxTegn(e,{m:s.m,h:s.h,t:s.t,b:Math.ceil(e.clientWidth*devicePixelRatio*s.q),tekst:s.tekst}))continue;if(!ro)kxVipp(s,s.m[0]*s.h,s.m[1]*s.h);
    if(s===kxN&&!s.hm&&(ro||s.h<.004)){kxTegn(e,{m:KXHVILE,t:s.t});kxLegg(s);kxN=null;if(s.o){kxLever()}}
    if(s===kxN&&s.hm&&ro&&s.m[0]===s.mal[0]&&s.m[1]===s.mal[1])s.ro=true;
    if(s===kxN&&s.hm&&!s.o&&(s.stille+=dt)>4)s.ro=true} // musa ligger stille: lyset blir stående til den rører seg
  kxHold();if(kxO||kxN&&!kxN.ro)kxLop();
}
function kxPaa(e,m){
  if(kxStopp()||!e?.kx?.ferdig)return kxAv();if(kxN?.e!==e){if(kxN){kxTegn(kxN.e,{t:kxN.t});kxLegg(kxN)}kxN=kxO?.e===e?kxO:kxNytt(e,false);if(kxO?.e===e)kxO=null}
  kxN.hm=1;kxN.mal=m;kxN.ro=false;kxN.stille=0;if(!kxAf)kxN.sist=0;kxLop();
}
function kxAv(){if(!kxN||!kxN.hm)return;kxN.hm=0;kxN.mal=[...KXHVILE];kxN.ro=false;if(!kxAf)kxN.sist=0;kxLop()}
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const k=e.target.closest?.('.kort'),c=k?.querySelector(':scope>canvas.kx');if(!c){if(kxN&&!kxN.fokus)kxAv();return}
  const r=(c.closest('.big')||c.closest('button')||k).getBoundingClientRect(),v=k.getBoundingClientRect(),b=c.closest('.big')?v:r,kl=q=>Math.max(-1,Math.min(1,q));kxPaa(c,[kl((e.clientX-b.left)/b.width*2-1),kl((e.clientY-b.top)/(b.width*1.42)*2-1)]);if(kxN)kxN.fokus=false},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>kxAv());
// Kortet med fokus får det samme lyset, midt på.
document.addEventListener('focusout',()=>{if(kxN?.fokus)kxAv()});
document.addEventListener('focusin',e=>{const c=e.target.matches?.(':focus-visible')&&(e.target.closest('.kort')||e.target).querySelector(':scope>canvas.kx,:scope>.kort>canvas.kx');if(c){kxPaa(c,[.1,-.2]);if(kxN)kxN.fokus=true}else if(kxN?.fokus)kxAv()});
document.addEventListener('scroll',()=>{kxRull=performance.now();kxSnart(60)},{capture:true,passive:true});addEventListener('resize',()=>kxSnart(100));addEventListener('focus',()=>kxSnart());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(kxN){kxLegg(kxN);kxN=null}kxO=null;cancelAnimationFrame(kxAf);kxAf=0;kxSlipp()}else kxSnart()});
kxRolig.addEventListener('change',()=>kxSnart());
