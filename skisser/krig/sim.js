// Territory War: øya, reglene fra krig.js, og hver dag lagret. Tallene er oppdiktede.
const{ran,dag,vekt,pct}=require('./felles.js');
const W=18,H=13,LAND=126;
const nabo=(x,y)=>{const o=y%2;return[[x-1,y],[x+1,y],[x-1+o,y-1],[x+o,y-1],[x-1+o,y+1],[x+o,y+1]]};
function oy(fro){const r=ran(fro),f=Array.from({length:7},()=>[r()*W,r()*H,1.5+r()*2.5,r()*1.6-.6]);const P=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5*(y%2)-W/2+.25)/(W/2),v=(y-H/2+.5)/(H/2);let h=1.15-(u*u*1.25+v*v*1.05);for(const[a,b,s,k]of f)h+=k*.6*Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));if(!x||!y||x===W-1||y===H-1)h-=.6;P.push({x,y,h})}
  // Det største sammenhengende landet på 126 ruter: voks fra midten, høyest først.
  const at=new Map(P.map(p=>[p.x+','+p.y,p])),ta=new Set,rand=[at.get((W>>1)+','+(H>>1))];const sett=new Set(rand);
  while(ta.size<LAND){rand.sort((a,b)=>b.h-a.h);const p=rand.shift();ta.add(p);for(const[a,b]of nabo(p.x,p.y)){const q=at.get(a+','+b);if(q&&!sett.has(q)){sett.add(q);rand.push(q)}}}
  const L=[...ta],nr=new Map(L.map((p,i)=>[p.x+','+p.y,i]));return{L,NB:L.map(p=>nabo(p.x,p.y).map(k=>nr.get(k.join())).filter(i=>i!==undefined))}}
const A=.7,soldat=(m,u,s)=>3*Math.sqrt(m/60)*Math.min(3,(s/Math.max(1,u))**A);
function spill(fro,o,M=30,holdt=()=>1){const{L,NB}=oy(o.oy||fro),N=L.length,r=ran(fro),K=o.spill,E=Array(N).fill(-1),sist=Array(K).fill(0),rest=Array(K).fill(0),U=(o.vane||o.v).map(v=>v*o.min*(1-o.fri)*7/60),su=pct(U,.5),q=ran(99),ov={...o,v:o.vane||o.v};
  let sum=0;for(let i=0;i<300;i++)dag(q,ov).G.forEach((m,k)=>{if(m>=10)sum+=soldat(m,U[k],su)});const F=190/(sum/10),S=[];
  for(let k=0;k<K;k++){let b=0,bd=-1;for(let t=0;t<40;t++){const c=r()*N|0,d=Math.min(99,...S.map(s=>Math.hypot(L[s].x-L[c].x,L[s].y-L[c].y)));if(NB[c].length>4&&d>bd){bd=d;b=c}}S.push(b);E[b]=k;let q=0;for(const n of NB[b])if(E[n]<0&&q<2){E[n]=k;q++}}
  const ant=k=>E.filter(x=>x===k).length,D=[[...E]],HD=[[]];let spilt=0,bytte=0,leder=-1;
  for(let d=0;d<M;d++){const Dg=dag(r,o),hd=[];if(holdt(d)&&Dg.G.some(x=>x>0)){spilt++;const ord=[...Array(K).keys()].sort(()=>r()-.5);
    for(const k of ord){const m=Dg.G[k];if(m>=10){sist[k]=spilt;rest[k]+=F*soldat(m,U[k],su)}let v=0;while(rest[k]>=1&&v++<60){const G=new Set;E.forEach((x,i)=>{if(x===k)for(const n of NB[i])if(E[n]!==k)G.add(n)});const Q=[...G],fri=Q.filter(i=>E[i]<0),fp=1+Math.floor(ant(k)/(N/K)/1.5);
      if(fri.length){if(rest[k]<fp)break;const i=fri[r()*fri.length|0];E[i]=k;rest[k]-=fp;hd.push([k,-1]);continue}
      const pris=2+Math.floor(ant(k)/(N/K));if(rest[k]<pris)break;const c=Q.filter(i=>!S.includes(i)&&ant(E[i])>3);if(!c.length)break;c.sort((a,b)=>ant(E[b])-ant(E[a])+(r()-.5)*8);hd.push([k,E[c[0]]]);E[c[0]]=k;rest[k]-=pris}}
    for(let k=0;k<K;k++)if(spilt-sist[k]>=5&&ant(k)>3){const ka=E.map((x,i)=>i).filter(i=>E[i]===k&&!S.includes(i)&&NB[i].some(n=>E[n]!==k));if(ka.length)E[ka[r()*ka.length|0]]=-1}
    let b=0;for(let k=1;k<K;k++)if(ant(k)>ant(b))b=k;if(b!==leder){if(leder>=0)bytte++;leder=b}}
    D.push([...E]);HD.push(hd)}
  return{L,NB,S,D,HD,leder,bytte,T:[...Array(K).keys()].map(ant),ledig:E.filter(x=>x<0).length}}
module.exports={oy,spill,vekt,pct};
if(require.main===module){const o=(x={})=>({spill:8,v:vekt(8,1),min:180,fri:.15,ko:60,mus:250,...x});
 for(const[n,oo,p]of[['Åtte spill',o()],['Ett er 80 %',o({v:[.8,...vekt(7,.5).map(x=>x*.2)]})],['Bare helger',o({fri:5/7,min:400})],['En time',o({min:60})],['Sju timer',o({min:420})],['Borte en uke',o(),d=>d>=10&&d<17?0:1],['Nr. 4 dobbelt',o({v:[.3,.17,.12,.24,.07,.05,.03,.02],vane:vekt(8,1)})],['Tre spill',o({spill:3,v:vekt(3,1)})]]){const R=Array.from({length:200},(_,s)=>spill(s+1,oo,30,p));const P=f=>Math.round(R.filter(f).length/2);console.log(n,'| 1:',P(x=>x.leder===0),'2+3:',P(x=>x.leder===1||x.leder===2),'4:',P(x=>x.leder===3),'bytte',pct(R.map(x=>x.bytte),.5),'ledig',pct(R.map(x=>x.ledig),.5))}
 // Fine frø til skissen: seks spill, tett, og lederen er ikke det mest spilte
 const six=o({spill:6,v:[.27,.2,.13,.23,.1,.07],vane:vekt(6,.8)});for(let s=1;s<200;s++){const m=spill(s,six,27),t=[...m.T].sort((a,b)=>b-a);if(m.leder===3&&m.bytte>=4&&t[0]-t[1]<=4&&t[0]<40&&m.ledig<8&&m.HD[27].length>3)console.log('frø',s,m.T.join(),m.bytte,m.ledig,JSON.stringify(m.HD[27]))}}
