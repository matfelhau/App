/* Across Norway: globusen. Tegnet på canvas med d3-geo og kartet i klode.js. Settes inn foran start.js av build.py. */
// Den snur seg aldri selv, tegnes bare når noe endres, og står stille når et spill er foran. Grovt kart mens du drar, fint kart når du slipper.
const KLT={Lindesnes:[7.041,57.999],Kristiansand:[8,58.15],Arendal:[8.77,58.46],Oslo:[10.75,59.91],Hamar:[11.07,60.79],Lillehammer:[10.47,61.11],Dombås:[9.12,62.07],Oppdal:[9.69,62.59],Trondheim:[10.4,63.43],Steinkjer:[11.5,64.01],Grong:[12.31,64.46],Mosjøen:[13.19,65.84],'Mo i Rana':[14.14,66.31],'Arctic Circle':[15.3,66.56],Fauske:[15.39,67.26],Narvik:[17.48,68.448],Tromsø:[19.018,69.65],Alta:[23.27,69.97],'North Cape':[25.773,71.15]};
const KLMAX=40,KLSTOR=/^(Lindesnes|Oslo|Trondheim|Tromsø|North Cape)$/;
let klode=null;
// Stedet på globusen for en kilometer på veien, på rett linje mellom stoppene.
function klSted(km){const T=KART.T.filter(t=>KLT[t.n]),i=Math.max(0,Math.min(T.length-2,T.findLastIndex(t=>t.km<=km))),a=T[i],b=T[i+1],f=Math.max(0,Math.min(1,(km-a.km)/(b.km-a.km))),A=KLT[a.n],B=KLT[b.n];return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]}
function lagKlode(){
  const G=KLODELIB(),D=JSON.parse(KLODEDATA),c=document.createElement('canvas'),x=c.getContext('2d'),lag=k=>G.feature(D[k],D[k].objects.l),N=k=>{const F=lag(k);return{ute:{type:'FeatureCollection',features:F.features.filter(f=>!f.properties.n)},no:F.features.find(f=>f.properties.n)}};
  const V=lag('v'),gr=N('g');let fi=null,sj=null,W=0,H=0,s={lon:14,lat:58,z:2.4},mål=null,rq=0,sist=0,fin=0,F={},rolig=true;
  c.tabIndex=0;c.setAttribute('role','application');
  const css=(f,def)=>{c.style.color='';c.style.color=f;return getComputedStyle(c).color||def},farger=()=>{const m=matchMedia('(prefers-color-scheme:dark)').matches;F={kort:css('var(--card)'),blekk:css('var(--ink)'),svak:css('var(--mut)'),blaa:css('var(--acc)'),hav1:css('light-dark(#f1f7ff,#26344d)'),hav2:css('light-dark(#d5e4fb,#1b273d)'),hav3:css('light-dark(#a9c4ee,#111a2b)'),hav:css('light-dark(#dfeafb,#1a2539)'),land:css('light-dark(#fbfcfe,#3b3f49)'),ute:css('light-dark(#f0f3f8,#31353e)'),kant:css('light-dark(#b9c6da,#565e6e)'),norge:css('light-dark(#fff,#4a5061)'),norgel:css('light-dark(#cfe0ff,#3f5b96)'),nkant:css('light-dark(#7ea6f2,#7ea6f2)'),nett:css('light-dark(rgb(255 255 255/.6),rgb(255 255 255/.07))'),vei:css('light-dark(#6f7a92,#a9b1c4)')};c.style.color=''};
  const base=()=>Math.min(W,H)*.46,klem=()=>{s.z=Math.max(.9,Math.min(KLMAX,s.z));s.lat=Math.max(-85,Math.min(85,s.lat));s.lon=((s.lon+540)%360)-180};
  const pr=()=>{const p=G.geoOrthographic().rotate([-s.lon,-s.lat]).scale(base()*s.z).clipAngle(90).translate([W/2,H/2]).precision(.4);if(s.z>1.4)p.clipExtent([[-20,-20],[W+20,H+20]]);return p};
  const sol=()=>{const d=new Date(),h=d.getUTCHours()+d.getUTCMinutes()/60,n=(d-new Date(d.getUTCFullYear(),0,0))/864e5;return[-(h-12)*15,-23.44*Math.cos((n+10)/365.25*2*Math.PI)]};
  // Navn og farger hentes når siden tegnes, ikke for hvert bilde.
  let T=[],her=[0,0],km=0,vei=null,gaatt=[],merke='';
  function tegn(){
    rq=0;if(!c.isConnected||document.hidden||!W)return;
    if(mål){let f=1;for(const k of['lon','lat','z']){const d=k==='z'?Math.log(mål.z/s.z):mål[k]-s[k];if(Math.abs(d)>.002){f=0;if(rolig){Object.assign(s,mål);f=1;break}if(k==='z')s.z*=Math.exp(d*.16);else s[k]+=d*.16}}if(f){Object.assign(s,mål);mål=null}else be()}
    const r=devicePixelRatio||1,p=pr(),P=G.geoPath(p,x),nær=s.z>3,k=base()*s.z,fint=nær&&Date.now()-sist>=110;if(fint&&!fi){fi=N('f');sj=lag('s')}
    x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);
    if(k<Math.hypot(W,H)/1.9){const g=x.createRadialGradient(W/2-k*.3,H/2-k*.4,k*.1,W/2,H/2,k);g.addColorStop(0,F.hav1);g.addColorStop(.65,F.hav2);g.addColorStop(1,F.hav3);x.fillStyle=g;x.beginPath();x.arc(W/2,H/2,k,0,7);x.fill()}else{x.fillStyle=F.hav;x.fillRect(0,0,W,H)}
    const st=(o,f,l,w)=>{x.beginPath();P(o);if(f){x.fillStyle=f;x.fill()}if(l){x.strokeStyle=l;x.lineWidth=w;x.stroke()}},L=fint?fi:gr;
    if(!nær)st(G.geoGraticule10(),0,F.nett,1);st(V,nær?F.ute:F.land,nær?0:F.kant,.7);if(s.z>1.6||nær)st(L.ute,F.land,F.kant,.7);st(L.no,nær?F.norge:F.norgel,F.nkant,nær?1.2:1);if(fint)st(sj,F.hav,F.kant,.5);
    if(!nær){const[a,b]=sol();for(const q of[90,84,78]){x.beginPath();P(G.geoCircle().center([a+180,-b]).radius(q)());x.fillStyle=`rgb(12 20 45/${s.z<1.5?.09:.035})`;x.fill()}}
    const v=Math.min(1,s.z/6);x.lineCap=x.lineJoin='round';x.setLineDash([2,6+3*v]);st(vei,0,F.vei,2+v*1.2);x.setLineDash([]);for(const[o,f]of gaatt)st(o,0,f,3+v*3);
    const syn=q=>G.geoDistance(q,[s.lon,s.lat])<1.5,pkt=syn(her)&&p(her),B=[];x.font='500 14px Geist,system-ui,sans-serif';x.textBaseline='middle';const mb=x.measureText(merke).width+22;if(pkt)B.push([pkt[0]-mb-26,pkt[1]-18,mb+44,36]);
    if(s.z>=1.6)for(const t of T){if(!syn(t.p))continue;const q=p(t.p);if(!q||q[0]<0||q[0]>W||q[1]<0||q[1]>H)continue;const b=[q[0]-7,q[1]-12,x.measureText(t.n).width+26,24],kr=B.some(u=>b[0]<u[0]+u[2]&&b[0]+b[2]>u[0]&&b[1]<u[1]+u[3]&&b[1]+b[3]>u[1]);if(kr&&s.z<14)continue;B.push(b);
      x.beginPath();x.arc(q[0],q[1],4+v*1.5,0,7);x.fillStyle=F.kort;x.fill();x.lineWidth=2.6;x.strokeStyle=t.eg?'#e08a24':t.ja?F.blaa:F.svak;x.stroke();if(kr)continue;x.lineWidth=4;x.strokeStyle=F.kort;x.strokeText(t.n,q[0]+12,q[1]);x.fillStyle=F.blekk;x.fillText(t.n,q[0]+12,q[1])}
    if(pkt){const[a,b]=pkt;x.globalAlpha=.22;x.beginPath();x.arc(a,b,15,0,7);x.fillStyle=F.blaa;x.fill();x.globalAlpha=1;x.beginPath();x.arc(a,b,7,0,7);x.fill();x.lineWidth=2.4;x.strokeStyle='#fff';x.stroke();x.fillStyle=F.blekk;x.beginPath();x.roundRect(a-mb-22,b-15,mb,30,6);x.fill();x.fillStyle=F.kort;x.textAlign='center';x.fillText(merke,a-22-mb/2,b+1);x.textAlign='left'}
    c.dataset.z=s.z.toFixed(2);c.dataset.sted=s.lon.toFixed(2)+','+s.lat.toFixed(2);c.dataset.fint=fint?1:0;c.dataset.tegnet=(+c.dataset.tegnet||0)+1;
  }
  const be=()=>{rq||=requestAnimationFrame(tegn)},rører=()=>{sist=Date.now();clearTimeout(fin);fin=setTimeout(be,130);be()};
  const til=o=>{rolig=matchMedia('(prefers-reduced-motion:reduce)').matches;mål={lon:s.lon,lat:s.lat,z:s.z,...o};mål.z=Math.max(.9,Math.min(KLMAX,mål.z));rører()};
  const flytt=(dx,dy)=>{const k=180/Math.PI/(base()*s.z);s.lon-=dx*k/Math.max(.25,Math.cos(s.lat*Math.PI/180));s.lat+=dy*k;klem();rører()};
  const zoom=(f,a,b)=>{mål=null;const q=[a??W/2,b??H/2],g=pr().invert(q);s.z*=f;klem();if(g&&isFinite(g[0])){const n=pr()(g);if(n)flytt(q[0]-n[0],q[1]-n[1])}rører()};
  const FN=new Map;let av=0;c.onpointerdown=e=>{if(e.button)return;c.setPointerCapture(e.pointerId);FN.set(e.pointerId,[e.offsetX,e.offsetY]);mål=null;c.classList.add('drar')};
  c.onpointermove=e=>{const o=FN.get(e.pointerId);if(!o)return;const n=[e.offsetX,e.offsetY];if(FN.size===1)flytt(n[0]-o[0],n[1]-o[1]);FN.set(e.pointerId,n);if(FN.size===2){const[a,b]=[...FN.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(av)zoom(d/av,(a[0]+b[0])/2,(a[1]+b[1])/2);av=d}};
  c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{FN.delete(e.pointerId);av=0;if(!FN.size)c.classList.remove('drar')};
  c.addEventListener('wheel',e=>{if(!nKartPaa)return;e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*.0022),e.offsetX,e.offsetY)},{passive:false});c.ondblclick=e=>zoom(2,e.offsetX,e.offsetY);
  c.onkeydown=e=>{const k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(k)flytt(...k);else if('+='.includes(e.key))til({z:s.z*1.6});else if(e.key==='-')til({z:s.z/1.6});else return;e.preventDefault();e.stopPropagation()};
  const maal=()=>{const h=c.parentElement;if(!h)return;const w=h.clientWidth,q=h.clientHeight,r=devicePixelRatio||1;if(w!==W||q!==H||c.width!==Math.round(w*r)){W=w;H=q;c.width=Math.round(W*r);c.height=Math.round(H*r)}be()},ro=new ResizeObserver(maal);
  document.addEventListener('visibilitychange',be);addEventListener('resize',maal);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{farger();be()});
  return{c,drar:()=>FN.size>0,zoom:f=>til({z:(mål||s).z*f}),her:()=>til({lon:her[0],lat:her[1],z:12}),
    sett(t){const{s:q}=t,pos=q.nord?q.km:REISE-q.km,rek=(a,b)=>({type:'LineString',coordinates:[klSted(a),...KART.T.filter(p=>KLT[p.n]&&p.km>a&&p.km<b).map(p=>KLT[p.n]),klSted(b)]}),fra=q.nord?0:pos,to=q.nord?pos:REISE;farger();her=klSted(pos);km=q.km;merke=ned0(km)+' km';vei=rek(0,REISE);
      const U=nUker&&km?nUkene(t):null;gaatt=!km?[]:U?U.map((o,i)=>{const a=q.nord?o.fra:REISE-o.til,b=q.nord?o.til:REISE-o.fra;return[rek(a,b),css(NUF[Math.min(i,NUF.length-1)])]}):[[rek(fra,to),F.blaa]];c.style.color='';
      T=nStopper().map(p=>({n:p.n,p:KLT[p.n]||klSted(p.km),ja:km&&(q.nord?p.km<=pos:p.km>=pos),eg:p.egen})).sort((a,b)=>KLSTOR.test(b.n)-KLSTOR.test(a.n));c.setAttribute('aria-label',`Globe. ${merke} of ${nf(REISE)} km. Drag to turn it, or use the arrow keys, plus and minus`);maal()},
    fest(h){ro.disconnect();h.append(c);ro.observe(h)}};
}
// Etter hver tegning av siden settes den samme globusen inn igjen, så utsnittet og bildet blir stående.
function settKlode(){const h=$('nklode');if(!h)return;const paa=klode&&h.dataset.fokus;if(!klode){klode=lagKlode()}if(klode.c.parentElement!==h)klode.fest(h);if(paa)klode.c.focus({preventScroll:true});klode.sett(nTall())}
const klodeZoom=f=>klode?.zoom(f);
