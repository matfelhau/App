import * as T from 'three';import{RoomEnvironment}from'three/examples/jsm/environments/RoomEnvironment.js';import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
let re;
// d: {L:[{x,y,h}],NB,S,E}, F: farge per spill. Gir bildet og hvor hovedstedene havner på skjermen.
window.krig=(d,F,W,H,o={})=>{let s0=11;const R=()=>(s0=s0*16807%2147483647)/2147483647;
re??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setSize(W,H);re.toneMapping=T.NeutralToneMapping;re.toneMappingExposure=.92;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;document.body.replaceChildren(re.domElement);
const sc=new T.Scene(),hav=o.hav||'#123b66';sc.background=new T.Color(hav);
sc.environment=new T.PMREMGenerator(re).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.22;
const ca=new T.PerspectiveCamera(26,W/H,.1,200);const v=o.vink??.92,z=o.z||25;ca.position.set(0,Math.sin(v)*z,Math.cos(v)*z);ca.lookAt(0,0,o.dz||0);if(o.cx!==undefined)ca.setViewOffset(W,H,-(o.cx-.5)*W,0,W,H);
const sol=new T.DirectionalLight('#fff1dc',2.6);sol.position.set(-16,28,-10);sol.castShadow=true;sol.shadow.mapSize.set(4096,4096);Object.assign(sol.shadow.camera,{left:-24,right:24,top:22,bottom:-22,near:1,far:70});sol.shadow.radius=4;sol.shadow.bias=-.0004;sc.add(sol);const fyll=new T.DirectionalLight('#7fb4ff',.7);fyll.position.set(8,6,8);sc.add(fyll);
const RA=.6,dx=RA*Math.sqrt(3),dy=RA*1.5,xs=d.L.map(p=>(p.x+.5*(p.y%2))*dx),ys=d.L.map(p=>p.y*dy),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2,P=d.L.map((p,i)=>[xs[i]-mx,ys[i]-my]);
const hex=(r,h,b=.05)=>{const s=new T.Shape();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});g.rotateX(-Math.PI/2);return g};
// Havet: flatt, med lyse ringer rundt land
const sjo=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:hav,roughness:.95,metalness:0}));sjo.rotation.x=-Math.PI/2;sjo.receiveShadow=true;sc.add(sjo);
for(const[r,c,y]of[[RA*1.75,o.r1||'#1c5588',.012],[RA*1.32,o.r2||'#2a76ae',.02]]){const g=new T.CircleGeometry(r,48);g.rotateX(-Math.PI/2);const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:c,roughness:.4}),P.length);P.forEach((p,i)=>m.setMatrixAt(i,new T.Matrix4().makeTranslation(p[0],y+i*1e-6,p[1])));m.receiveShadow=true;sc.add(m)}
const hoyd=i=>{const e=d.E[i];return(.34+Math.max(0,Math.min(1,d.L[i].h))*.42)+(o.loft===e&&e>=0?.42:0)},topp=[];
const mat=new Map,M=c=>{if(!mat.has(c))mat.set(c,new T.MeshStandardMaterial({color:c,roughness:.8,metalness:0}));return mat.get(c)};
P.forEach((p,i)=>{const e=d.E[i],h=hoyd(i),g=new T.Mesh(hex(RA*.955-.05,h),M(e<0?'#8d9a86':'#'+new T.Color(F[e]).offsetHSL(0,0,(R()-.5)*.035).getHexString()));g.position.set(p[0],0,p[1]);g.castShadow=g.receiveShadow=true;sc.add(g);topp[i]=h+.05;
 const sokk=new T.Mesh(hex(RA*.965-.04,.1,.03),M(e<0?'#5f6a5c':'#'+new T.Color(F[e]).multiplyScalar(.42).getHexString()));sokk.position.set(p[0],0,p[1]);sc.add(sokk)});
// Grenser: lys kant der eieren skifter
const ver=i=>{const a=Math.PI/6+i*Math.PI/3;return[Math.cos(a),Math.sin(a)]},nr=new Map(d.L.map((p,i)=>[p.x+','+p.y,i]));
const pos=new Map;P.forEach((p,i)=>{for(const a of[-1,0,1])for(const b of[-1,0,1])pos.set((Math.round(p[0]*4)+a)+','+(Math.round(p[1]*4)+b),i)});const kant=[];P.forEach((p,i)=>{const e=d.E[i];if(e<0)return;for(let k=0;k<6;k++){const a=Math.PI/3*(k+1),nx=p[0]+Math.cos(a)*dx,ny=p[1]+Math.sin(a)*dx,j=pos.get(Math.round(nx*4)+','+Math.round(ny*4))??-1;if(j>=0&&d.E[j]===e)continue;const A=ver(k),B=ver(k+1),r=RA*.9,g=new T.BoxGeometry(r*1.04,.05,.085);g.rotateY(-(a+Math.PI/2));g.translate(p[0]+(A[0]+B[0])/2*r,topp[i]+.01,p[1]+(A[1]+B[1])/2*r);kant.push([e,g])}});
F.forEach((f,e)=>{const g=kant.filter(k=>k[0]===e).map(k=>k[1]);if(!g.length)return;const m=new T.Mesh(mergeGeometries(g),new T.MeshStandardMaterial({color:'#fff',emissive:new T.Color(f).lerp(new T.Color('#fff'),.72),emissiveIntensity:.5}));sc.add(m)});
// Fjell og trær på land, borg i hovedstaden
P.forEach((p,i)=>{const e=d.E[i],ho=d.S.indexOf(i)===e&&d.akt[e],q=R(),b=e<0?'#66735f':'#'+new T.Color(F[e]).multiplyScalar(.62).getHexString();const sett=(g,c,x,y,z)=>{const m=new T.Mesh(g,M(c));if(ho){m.scale.setScalar(1.55);x*=1.55;y*=1.55;z*=1.55}m.position.set(p[0]+x,topp[i]+y,p[1]+z);m.castShadow=m.receiveShadow=true;sc.add(m)};
 if(ho){const l='#ffffff',t='#'+new T.Color(F[e]).multiplyScalar(.7).getHexString();sett(new T.CylinderGeometry(.4,.44,.14,6),l,0,.07,0);for(const[x,z,h]of[[-.22,.1,.34],[.22,.1,.34],[0,-.2,.56]]){sett(new T.CylinderGeometry(.115,.13,h,8),l,x,.14+h/2,z);sett(new T.ConeGeometry(.17,.24,8),t,x,.14+h+.12,z)}return}
 if(d.L[i].h>o.fjell&&q<.4){const h=.42+R()*.3,a=(R()-.5)*.2;sett(new T.ConeGeometry(.32,h,5),b,a,h/2,0);sett(new T.ConeGeometry(.32*.4,h*.4,5),'#f7f8fb',a,h*.805,0);sett(new T.ConeGeometry(.2,h*.6,5),b,a+.24,h*.3,.16);return}
 if(q>.74){const n=1+(R()*3|0);for(let k=0;k<n;k++){const x=(R()-.5)*.55,z=(R()-.5)*.5,s=.8+R()*.5;sett(new T.ConeGeometry(.095*s,.26*s,7),b,x,.15*s,z)}}});
re.render(sc,ca);const pr=(i,h)=>{const q=new T.Vector3(P[i][0],topp[i]+h,P[i][1]).project(ca);return[(q.x+1)/2*W,(1-q.y)/2*H]};
const midt=e=>{const L=P.map((_,i)=>i).filter(i=>d.E[i]===e);return L.length?pr(L[0],0):null};
return{P:P.map((_,i)=>pr(i,0)),b:re.domElement.toDataURL('image/jpeg',.9),S:d.S.map(i=>pr(i,.95)),A:P.map((_,i)=>pr(i,0))}};
