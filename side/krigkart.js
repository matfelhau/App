/* Øya i War. Flatene tegnes én gang ved ny dag eller størrelse. Ved zoom flyttes bare bildet og merkene. */
function krigKart(c,r,d,F,lite=false){
  const {L}=r.kart,{E,S}=d,rot=c.parentElement,w=rot.clientWidth,h=lite?Math.round(w*.71):rot.clientHeight;
  if(!w||!h||document.hidden||!demo&&playing())return;
  const P=L.map(({x,y})=>[(x+(y%2)/2)*Math.sqrt(3),1.5*y]),X=P.map(a=>a[0]),Y=P.map(a=>a[1]);
  const a=Math.min(...X),b=Math.max(...X),t=Math.min(...Y),u=Math.max(...Y),smal=w<600;
  const hav=lite?3:smal?12:24,topp=lite?5:smal?88:102,bunn=lite?6:smal?28:44;
  const sx=Math.min((w-2*hav)/(b-a+2),(h-topp-bunn)/(u-t+2)/.62),sy=Math.min(sx*.88,(h-topp-bunn)/(u-t+2)),mx=w/2,my=(h+topp-bunn)/2;
  const p=P.map(([x,y])=>[mx+(x-(a+b)/2)*sx,my+(y-(t+u)/2)*sy]);
  const B=document.createElement('canvas'),f=lite?1:Math.min(2,devicePixelRatio),g=B.getContext('2d');
  B.width=Math.ceil(w*f);B.height=Math.ceil(h*f);g.scale(f,f);g.lineJoin='round';g.lineCap='round';
  const hj=Array.from({length:6},(_,i)=>[Math.sin(i*Math.PI/3),-Math.cos(i*Math.PI/3)]);
  const seks=(i,dy=0)=>{const [x,y]=p[i];g.moveTo(x,y-sy+dy);for(const [l,m]of hj)g.lineTo(x+l*sx,y+m*sy+dy);g.closePath()};
  const orden=L.map((_,i)=>i).sort((i,j)=>Y[i]-Y[j]);
  for(const [dy,farge,bredde]of [[.42,'#ffffff1b',1.05],[.27,'#73bcdf45',.5],[.24,'#062544',.2]]){
    g.fillStyle=g.strokeStyle=farge;g.lineWidth=sx*bredde;
    g.beginPath();for(const i of orden)seks(i,dy*sy);g.stroke();g.fill()
  }
  // Felles stier for alle rutene i samme land. Sidene ligger under hele øya.
  const land=F.map(()=>[]);
  for(const i of orden)land[E[i]].push(i);
  for(const dy of [.28*sy,0]){
    land.forEach((felt,j)=>{
      if(!felt.length)return;
      g.beginPath();for(const i of felt)seks(i,dy);
      g.fillStyle=F[j];g.fill();
    });
    g.beginPath();for(const i of orden)seks(i,dy);
    if(dy){g.fillStyle='#0006';g.fill()}
    else{g.strokeStyle='#06152766';g.lineWidth=Math.max(.5,sx*.065);g.stroke()}
  }
  const kanter=new Map;
  for(const i of orden){
    const [x,y]=p[i];
    for(let j=0;j<6;j++){
      const l=hj[j],m=hj[(j+1)%6],k=Math.round((2*X[i]+l[0]+m[0])*10)+','+Math.round((2*Y[i]+l[1]+m[1])*10);
      if(kanter.get(k)?.e===E[i])kanter.delete(k);else kanter.set(k,{e:E[i],x,y,l,m});
    }
  }
  g.beginPath();for(const {x,y,l,m}of kanter.values()){g.moveTo(x+l[0]*sx,y+l[1]*sy);g.lineTo(x+m[0]*sx,y+m[1]*sy)}
  g.strokeStyle='#ffffffeb';g.lineWidth=lite?.6:Math.max(1.1,sx*.115);g.stroke();
  if(!lite){
    const tilfeldig=krig.ran(11);
    for(const i of orden){
      const [x,y]=p[i],borg=S[E[i]]===i&&r.navn[E[i]];
      if(!borg&&tilfeldig()>.28)continue;
      g.save();g.translate(x,y);g.scale(1.3*sx,1.3*sx);
      const trekant=(x,y,s)=>{g.fillStyle='#0004';g.fillRect(x,y,s*.9,.09);g.beginPath();g.moveTo(x-s/2,y);g.lineTo(x,y-s);g.lineTo(x+s/2,y);g.closePath();g.fillStyle='#10223985';g.fill();g.lineTo(x,y-s);g.lineTo(x+.1*s,y);g.fillStyle='#ffffff32';g.fill()};
      if(borg){
        g.fillStyle='#0005';g.beginPath();g.ellipse(.19,.12,.7,.32,0,0,7);g.fill();
        g.fillStyle='#c1c0c7';g.fillRect(-.45,-.3,.9,.5);
        for(const [x,y]of [[-.38,0],[0,-.24],[.38,0]]){
          g.fillStyle='#83869a';g.fillRect(x-.18,y-.5,.36,.7);g.fillStyle='#ece7df';g.fillRect(x-.18,y-.5,.2,.7);
          g.fillStyle='#202e56';g.beginPath();g.moveTo(x-.27,y-.47);g.lineTo(x,y-1);g.lineTo(x+.27,y-.47);g.fill();
        }
      }else if(tilfeldig()>.6)trekant(0,.16,.56);
      else for(const x of [-.32,0,.32])trekant(x,tilfeldig()*.24,.23+tilfeldig()*.18);
      g.restore();
    }
  }
  c.width=w*f;c.height=h*f;
  const x=c.getContext('2d');x.scale(f,f);
  if(lite){x.drawImage(B,0,0,w,h);return}
  const z=krigUtsnitt,tip=rot.querySelector('.twb'),ikoner=[...rot.querySelectorAll('.twp')];
  const vis=()=>{
    if(!c.isConnected||document.hidden||!demo&&playing())return;
    z.x=Math.max(-w*(z.k-1),Math.min(0,z.x));z.y=Math.max(-h*(z.k-1),Math.min(0,z.y));
    x.clearRect(0,0,w,h);x.drawImage(B,z.x,z.y,w*z.k,h*z.k);
    for(const el of ikoner){const [a,b]=p[S[+el.dataset.land]];el.style.left=a*z.k+z.x+'px';el.style.top=b*z.k+z.y-sx*1.24+'px'}
  };
  vis();
  function zoom(k,a=w/2,b=h/2){
    const ny=Math.max(1,Math.min(4,z.k*k));z.x=a+(z.x-a)*ny/z.k;z.y=b+(z.y-b)*ny/z.k;z.k=ny;tip.hidden=true;vis();
  }
  for(const el of rot.querySelectorAll('[data-zoom]'))el.onclick=()=>zoom(+el.dataset.zoom);
  c.onwheel=e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.offsetX,e.offsetY)}};
  let fra;
  c.onpointerdown=e=>{if(e.button===0){fra=[e.clientX-z.x,e.clientY-z.y];c.setPointerCapture(e.pointerId)}};
  c.onlostpointercapture=()=>fra=null;
  c.onpointerleave=()=>tip.hidden=true;
  c.onpointermove=e=>{
    if(!demo&&playing())return;
    if(fra&&z.k>1){z.x=e.clientX-fra[0];z.y=e.clientY-fra[1];tip.hidden=true;vis();return}
    const a=e.offsetX,b=e.offsetY,l=(a-z.x)/z.k,m=(b-z.y)/z.k;
    const i=p.findIndex(([x,y])=>{const dx=Math.abs(x-l)/sx,dy=Math.abs(y-m)/sy;return dx<=.8661&&dy+dx/Math.sqrt(3)<=1});
    tip.hidden=true;if(i<0||!r.navn[E[i]])return;
    tip.innerHTML=krigTips(E[i]);tip.hidden=false;
    tip.style.left=Math.max(126,Math.min(w-126,a+(a<w/2?142:-142)))+'px';tip.style.top=Math.max(6,Math.min(h-tip.offsetHeight-6,b-55))+'px';
  };
}
