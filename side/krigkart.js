/* Øya i War. Flatene tegnes én gang ved ny dag eller størrelse. Ved zoom flyttes bare bildet og merkene. */
let krigLag=null; // Havet og rutenettet er like hele måneden, og tar mest tid. De tegnes bare ved ny øy eller størrelse.
function krigKart(c,r,d,F,lite=false){
  const {L}=r.kart,{E,S}=d,rot=c.parentElement,w=rot.clientWidth,h=lite?Math.round(w*.71):rot.clientHeight;
  if(!w||!h||document.hidden||!demo&&playing())return;
  const P=L.map(({x,y})=>[(x+(y%2)/2)*Math.sqrt(3),1.5*y]),X=P.map(a=>a[0]),Y=P.map(a=>a[1]);
  const a=Math.min(...X),b=Math.max(...X),t=Math.min(...Y),u=Math.max(...Y),smal=w<600;
  const hav=lite?3:smal?12:24,topp=lite?5:smal?88:102,bunn=lite?6:smal?28:44;
  const sx=Math.min((w-2*hav)/(b-a+2),(h-topp-bunn)/(u-t+2)/.62),sy=Math.min(sx*.88,(h-topp-bunn)/(u-t+2)),mx=w/2,my=(h+topp-bunn)/2;
  const p=P.map(([x,y])=>[mx+(x-(a+b)/2)*sx,my+(y-(t+u)/2)*sy]);
  const f=lite?1:Math.min(2,devicePixelRatio);
  const nyttLag=()=>{const B=document.createElement('canvas'),g=B.getContext('2d');B.width=Math.ceil(w*f);B.height=Math.ceil(h*f);g.scale(f,f);g.lineJoin='round';g.lineCap='round';return[B,g]};
  const id=[w,h,f].join(),gammel=!lite&&krigLag?.kart===r.kart&&krigLag.id===id&&krigLag;
  let[B,g]=nyttLag();
  // Tegner på et eget lag første gang, og henter laget etterpå.
  const lag={kart:r.kart,id,...gammel},fast=(navn,tegn)=>{
    if(lite)return tegn();
    if(!lag[navn]){const hoved=g;[lag[navn],g]=nyttLag();tegn();g=hoved}
    g.drawImage(lag[navn],0,0,w,h);
  };
  const hj=Array.from({length:6},(_,i)=>[Math.sin(i*Math.PI/3),-Math.cos(i*Math.PI/3)]);
  const seks=(i,dy=0)=>{const [x,y]=p[i];g.moveTo(x,y-sy+dy);for(const [l,m]of hj)g.lineTo(x+l*sx,y+m*sy+dy);g.closePath()};
  const orden=L.map((_,i)=>i).sort((i,j)=>Y[i]-Y[j]);
  // Mørkere utgaver av fargen til landet lages med multiply, så alt på øya holder seg i samme tone.
  const mork=(farge,tegn)=>{g.globalCompositeOperation='multiply';g.fillStyle=g.strokeStyle=farge;tegn();g.globalCompositeOperation='source-over'},bunnen=lite?.35:.65;
  fast('hav',()=>{for(const [dy,farge,bredde]of [[bunnen+.3,'#2f6f9f40',1.7],[bunnen+.22,'#3f8cc059',1],[bunnen+.12,'#04203a',.18]]){
    g.fillStyle=g.strokeStyle=farge;g.lineWidth=sx*bredde;
    g.beginPath();for(const i of orden)seks(i,dy*sy);g.stroke();g.fill()
  }});
  // Felles stier for alle rutene i samme land. Sidene ligger under hele øya.
  const land=F.map(()=>[]);
  for(const i of orden)land[E[i]].push(i);
  const alle=()=>{g.beginPath();for(const i of orden)seks(i)};
  for(const dy of [bunnen*sy,bunnen*sy/2,0]){
    land.forEach((felt,j)=>{
      if(!felt.length)return;
      g.beginPath();for(const i of felt)seks(i,dy);
      g.fillStyle=F[j];g.fill();
      if(dy)mork(dy>sy*bunnen*.7?'#a097b4':'#b4adc4',()=>g.fill());
    });
  }
  // Lys fra øverst til venstre, og en smal fas i hver rute.
  const lys=g.createLinearGradient(0,topp,w*.35,h);lys.addColorStop(0,'#ffffff24');lys.addColorStop(.5,'#ffffff00');
  g.fillStyle=lys;alle();g.fill();
  mork('#a9a4b8',()=>fast('nett',()=>{g.strokeStyle='#a9a4b8';g.lineWidth=Math.max(.6,sx*(lite?.09:.1));alle();g.stroke()}));
  if(!lite)fast('fas',()=>{
    g.beginPath();for(const i of orden){const [x,y]=p[i];g.moveTo(x-.74*sx,y+.4*sy);g.lineTo(x-.74*sx,y-.41*sy);g.lineTo(x,y-.84*sy);g.lineTo(x+.74*sx,y-.41*sy)}
    g.strokeStyle='#ffffff2e';g.lineWidth=Math.max(.5,sx*.06);g.stroke();
  });
  if(!lite)krigLag=lag;
  const kanter=new Map;
  for(const i of orden){
    const [x,y]=p[i];
    for(let j=0;j<6;j++){
      const l=hj[j],m=hj[(j+1)%6],k=Math.round((2*X[i]+l[0]+m[0])*10)+','+Math.round((2*Y[i]+l[1]+m[1])*10);
      if(kanter.get(k)?.e===E[i])kanter.delete(k);else kanter.set(k,{e:E[i],x,y,l,m});
    }
  }
  const grense=()=>{g.beginPath();for(const {x,y,l,m}of kanter.values()){g.moveTo(x+l[0]*sx,y+l[1]*sy);g.lineTo(x+m[0]*sx,y+m[1]*sy)}};
  if(!lite)mork('#8f8aa6',()=>{g.save();g.translate(0,sx*.09);grense();g.lineWidth=sx*.24;g.stroke();g.restore()});
  grense();g.strokeStyle='#fffffff2';g.lineWidth=lite?.8:Math.max(1.3,sx*.15);g.stroke();
  if(!lite){
    const tilfeldig=krig.ran(11),fjell=(x,y)=>Math.sin(x*.55+1.3)*Math.cos(y*.5+.4)+Math.sin((x+y)*.31);
    // Kjegle med lys og mørk side. Snø bare på de høye.
    const kjegle=(x,y,b,hh,snø,farge)=>{
      mork('#bdb8cc',()=>{g.beginPath();g.ellipse(x+b*.3,y+b*.04,b*.6,b*.2,0,0,7);g.fill()});
      const flate=(l,r,t=0)=>{const q=1-t;g.beginPath();g.moveTo(x,y-hh);g.lineTo(x+l*b*.5*q,y-hh*t);if(!t)g.quadraticCurveTo(x+(l+r)*b*.25,y+b*.16,x+r*b*.5,y);else g.lineTo(x+(l+r)*b*.25*q,y-hh*t+b*.1),g.lineTo(x+r*b*.5*q,y-hh*t);g.closePath();g.fill()};
      g.fillStyle=farge;flate(-1,.15);flate(.15,1);mork('#c4bfcd',()=>flate(-1,.15));mork('#8f88a4',()=>flate(.15,1));
      if(snø){g.fillStyle='#f1eeea';flate(-1,.15,.62);g.fillStyle='#b9b5c4';flate(.15,1,.62)}
    };
    const taarn=(x,y,b,hh,farge)=>{
      g.fillStyle='#f0eeec';g.fillRect(x-b/2,y-hh,b*.55,hh);g.fillStyle='#b5b3c0';g.fillRect(x+b*.05,y-hh,b*.45,hh);
      const tak=()=>{g.beginPath();g.moveTo(x-b*.68,y-hh);g.quadraticCurveTo(x-b*.5,y-hh-b*.75,x,y-hh-b*1.15);g.quadraticCurveTo(x+b*.5,y-hh-b*.75,x+b*.68,y-hh);g.quadraticCurveTo(x,y-hh+b*.25,x-b*.68,y-hh);g.closePath()};
      g.fillStyle=farge;tak();g.fill();mork('#8a84a0',()=>g.fill());
      g.save();tak();g.clip();mork('#8f8aa6',()=>g.fillRect(x+b*.08,y-hh-b*1.2,b,b*1.6));g.restore();
    };
    for(const i of orden){
      const [x,y]=p[i],borg=S[E[i]]===i&&r.navn[E[i]],høyt=fjell(L[i].x,L[i].y)>1.3,a=tilfeldig();
      if(!borg&&a>(høyt?.6:.2))continue;
      g.save();g.translate(x,y);g.scale(sx,sx);
      if(borg){
        const hk=(dy,k)=>{g.beginPath();hj.forEach(([l,m],j)=>g[j?'lineTo':'moveTo'](l*k,m*k*.8+dy));g.closePath()};
        mork('#a9a4bd',()=>{g.beginPath();g.ellipse(.5,.3,1,.5,0,0,7);g.fill()});
        g.fillStyle='#8d8b9c';hk(.2,.88);g.fill();g.fillStyle='#d9d7dc';hk(0,.88);g.fill();
        taarn(0,-.18,.62,.95,F[E[i]]);taarn(-.52,.12,.46,.5,F[E[i]]);taarn(.52,.12,.46,.5,F[E[i]]);
        g.fillStyle='#efedea';g.fillRect(-.36,-.12,.72,.42);g.fillStyle='#4a4860';g.beginPath();g.arc(0,.12,.13,Math.PI,0);g.lineTo(.13,.3);g.lineTo(-.13,.3);g.fill();
      }else if(høyt)kjegle(0,.3,1.15,.95+tilfeldig()*.35,a<.35,F[E[i]]);
      else for(let n=1+Math.floor(tilfeldig()*3),k=0;k<n;k++)kjegle((k-(n-1)/2)*.5,.1+tilfeldig()*.35,.38,.42+tilfeldig()*.2,false,F[E[i]]);
      g.restore();
    }
  }
  c.width=w*f;c.height=h*f;
  const x=c.getContext('2d');x.scale(f,f);
  if(lite){x.drawImage(B,0,0,w,h);return}
  const z=krigUtsnitt,tip=rot.querySelector('.twb'),ikoner=[...rot.querySelectorAll('.twp')];
  const vis=ferdig=>{
    if(!c.isConnected||!ferdig&&(document.hidden||!demo&&playing()))return;
    z.x=Math.max(-w*(z.k-1),Math.min(0,z.x));z.y=Math.max(-h*(z.k-1),Math.min(0,z.y));
    x.clearRect(0,0,w,h);x.drawImage(B,z.x,z.y,w*z.k,h*z.k);
    for(const el of ikoner){const [a,b]=p[S[+el.dataset.land]];el.style.left=a*z.k+z.x+'px';el.style.top=b*z.k+z.y-sx*1.5*z.k+'px'}
  };
  // Ved zoom glir kartet dit, like fort som globusen i World. Målet ligger i utsnittet, så et kart som tegnes på nytt midt i, går videre derfra. Ingenting tegnes når det er framme.
  const fremme=()=>{const{k,x,y}=z.gli.til;Object.assign(z,{k,x,y});z.gli=null};
  const steg=tid=>{
    c.bilde=0;if(!c.isConnected)return;const G=z.gli,stille=glRolig();
    if(G){const q=Math.min(1,(glNaa()-G.t)/320),e=1-(1-q)**3;if(q===1||stille||G.id!==id)fremme();else for(const n of['k','x','y'])z[n]=G.fra[n]+(G.til[n]-G.fra[n])*e}
    vis(stille&&tid>0);if(z.gli)c.bilde=requestAnimationFrame(steg);
  };
  cancelAnimationFrame(c.bilde);if(z.gli)steg();else vis();
  const gli=({k,x,y})=>{z.gli={id,t:glNaa(),fra:{k:z.k,x:z.x,y:z.y},til:{k,x:Math.max(-w*(k-1),Math.min(0,x)),y:Math.max(-h*(k-1),Math.min(0,y))}};cancelAnimationFrame(c.bilde);steg()};
  function zoom(k,a=w/2,b=h/2){
    const m=z.gli?.til||z,ny=Math.max(1,Math.min(4,m.k*k));tip.hidden=true;if(ny!==m.k)gli({k:ny,x:a+(m.x-a)*ny/m.k,y:b+(m.y-b)*ny/m.k});
  }
  for(const el of rot.querySelectorAll('[data-zoom]'))el.onclick=()=>zoom(+el.dataset.zoom);
  c.tabIndex=0;
  c.onkeydown=e=>{
    const m=z.gli?.til||z;if(m.k<=1||e.altKey||e.ctrlKey||e.metaKey||!krigFri())return;
    const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(!d)return;e.preventDefault();const x=m.x+d[0]*w/10,y=m.y+d[1]*h/10;tip.hidden=true;if(z.gli)gli({k:m.k,x,y});else{z.x=x;z.y=y;vis()}
  };
  c.onwheel=e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.offsetX,e.offsetY)}};
  let fra;
  c.onpointerdown=e=>{if(e.button===0){fra=[e.clientX-z.x,e.clientY-z.y];c.setPointerCapture(e.pointerId)}};
  c.onlostpointercapture=()=>fra=null;
  c.onpointerleave=()=>tip.hidden=true;
  c.onpointermove=e=>{
    if(!demo&&playing())return;
    if(fra&&z.k>1){if(z.gli){z.gli=null;fra=[e.clientX-z.x,e.clientY-z.y]}z.x=e.clientX-fra[0];z.y=e.clientY-fra[1];tip.hidden=true;vis();return}
    if(z.gli)return;const a=e.offsetX,b=e.offsetY,l=(a-z.x)/z.k,m=(b-z.y)/z.k;
    const i=p.findIndex(([x,y])=>{const dx=Math.abs(x-l)/sx,dy=Math.abs(y-m)/sy;return dx<=.8661&&dy+dx/Math.sqrt(3)<=1});
    tip.hidden=true;if(i<0||!r.navn[E[i]])return;
    tip.innerHTML=krigTips(E[i]);tip.hidden=false;
    tip.style.left=Math.max(126,Math.min(w-126,a+(a<w/2?142:-142)))+'px';tip.style.top=Math.max(6,Math.min(h-tip.offsetHeight-6,b-55))+'px';
  };
}
