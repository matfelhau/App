// Territory War, stor bane: alle spillene starter med hvert sitt land, og de du spiller, sluker resten. Tallene er oppdiktede.
const{ran,dag,vekt,pct}=require('./felles.js');
const PER=17,nabo=(x,y)=>{const o=y%2;return[[x-1,y],[x+1,y],[x-1+o,y-1],[x+o,y-1],[x-1+o,y+1],[x+o,y+1]]};
function oy(fro,K){const LAND=PER*K,H=Math.round(Math.sqrt(LAND/.66/1.2)),W=Math.round(H*1.2);
  const r=ran(fro),f=Array.from({length:16},()=>[r()*W,r()*H,W*(.06+r()*.07),r()*2-1.05]),P=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5*(y%2)-W/2+.25)/(W/2),v=(y-H/2+.5)/(H/2);let h=1.15-(u*u*1.05+v*v*.95);for(const[a,b,s,k]of f)h+=k*.8*Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));P.push({x,y,h})}
  const at=new Map(P.map(p=>[p.x+','+p.y,p])),ta=new Set,rand=[at.get((W>>1)+','+(H>>1))],sett=new Set(rand);
  while(ta.size<LAND){let m=0;for(let i=1;i<rand.length;i++)if(rand[i].h>rand[m].h)m=i;const p=rand.splice(m,1)[0];ta.add(p);for(const[a,b]of nabo(p.x,p.y)){const q=at.get(a+','+b);if(q&&!sett.has(q)){sett.add(q);rand.push(q)}}}
  const L=[...ta],nr=new Map(L.map((p,i)=>[p.x+','+p.y,i]));return{L,W,H,NB:L.map(p=>nabo(p.x,p.y).map(k=>nr.get(k.join())).filter(i=>i!==undefined))}}
// Hovedstedene spres, og landene vokser like fort til øya er full.
function start(r,L,NB,K){const N=L.length,S=[];for(let k=0;k<K;k++){let b=0,bd=-1;for(let i=0;i<N;i++){if(NB[i].length<5)continue;let d=1e9;for(const s of S)d=Math.min(d,Math.hypot(L[s].x+.5*(L[s].y%2)-L[i].x-.5*(L[i].y%2),(L[s].y-L[i].y)*.87));d=Math.min(d,99)*(.75+r()*.25);if(d>bd){bd=d;b=i}}S.push(b)}
  for(let i=K-1;i>0;i--){const j=r()*(i+1)|0;[S[i],S[j]]=[S[j],S[i]]}
  const E=Array(N).fill(-1),A=Array(K).fill(1);S.forEach((s,k)=>E[s]=k);for(let n=K;n<N;){const o=[...Array(K).keys()].sort((a,b)=>A[a]-A[b]);let gikk=0;for(const k of o){const c=[];E.forEach((e,i)=>{if(e===k)for(const q of NB[i])if(E[q]<0)c.push(q)});if(!c.length)continue;const s=L[S[k]];c.sort((a,b)=>Math.hypot(L[a].x-s.x,L[a].y-s.y)-Math.hypot(L[b].x-s.x,L[b].y-s.y));E[c[0]]=k;A[k]++;n++;gikk=1;break}if(!gikk)break}return{S,E}}
const soldat=(m,u,s)=>3*Math.sqrt(m/60)*Math.min(3,(s/Math.max(.5,u))**.7);
const TROTT=+process.env.TROTT||2.1,VERN=4;
function spill(fro,o,M=31,holdt=()=>1){const K=o.spill,{L,NB,W,H}=oy(o.oy||fro,K),N=L.length,r=ran(fro*7+1),{S,E}=start(r,L,NB,K),vane=o.vane||o.v,U=vane.map(v=>v*o.min*(1-o.fri)*7/60),su=pct(U.filter(u=>u>=.5),.5)||1,q=ran(99),ov={...o,v:vane};
  let sum=0;for(let i=0;i<300;i++)dag(q,ov).G.forEach((m,k)=>{if(m>=10)sum+=soldat(m,U[k],su)});const F=TROTT*N/(sum/300*31);
  const sist=Array(K).fill(-99),rest=Array(K).fill(0),A=Array(K).fill(0);E.forEach(e=>A[e]++);const D=[[...E]],SD=[[...S]],HD=[[]];let spilt=0,bytte=0,leder=-1;const ut=[];
  for(let d=1;d<=M;d++){const G=dag(r,o).G,hd={};const slag=(a,b)=>hd[a+','+b]=(hd[a+','+b]||0)+1,tatt=[];
   if(holdt(d)&&G.some(x=>x>=10)){spilt++;G.forEach((m,k)=>{if(m>=10){sist[k]=spilt;rest[k]+=F*soldat(m,U[k],su);
      // Slukt, men spilt igjen: reiser seg ved den gamle hovedstaden
      if(!A[k]){for(const i of[S[k],...NB[S[k]]]){const e=E[i];if(S[e]===i&&e!==k)continue;A[e]--;E[i]=k;A[k]++}hd['opp'+k]=1}}});
    const vaken=k=>spilt-sist[k]<VERN,ord=[...Array(K).keys()].filter(k=>rest[k]>=1).sort(()=>r()-.5);
    for(const k of ord){let maal=-1;for(let v=0;v<400;v++){
      const C=new Map;E.forEach((e,i)=>{if(e===k)for(const n of NB[i])if(E[n]!==k)C.set(n,(C.get(n)||0)+1)});if(!C.size)break;
      const eg=[...new Set([...C.keys()].map(i=>E[i]))];if(!eg.includes(maal)){const sov=eg.filter(e=>!vaken(e));maal=sov.length?sov.sort((a,b)=>A[a]-A[b]+(r()-.5)*6)[0]:eg.sort((a,b)=>A[b]-A[a]+(r()-.5)*20)[0]}
      const e=maal,vk=vaken(e);let Q=[...C].filter(([i])=>E[i]===e&&(i!==S[e]||(!vk&&A[e]<=6)));if(!Q.length){const alt=[...C].filter(([i])=>E[i]!==e&&i!==S[E[i]]);if(!alt.length)break;maal=E[alt[r()*alt.length|0][0]];if(maal===e||v>390)break;Q=[...C].filter(([i])=>E[i]===maal&&i!==S[maal]);if(!Q.length)break}
      const b=maal,pris=(vaken(b)?2.2:1)*(1+Math.max(0,A[k]/N-.12)*3.5);if(rest[k]<pris)break;
      Q.sort((a,b)=>b[1]-a[1]+(r()-.5)*1.6);const i=Q[0][0];rest[k]-=pris;E[i]=k;A[k]++;A[b]--;slag(k,b);
      // Hovedstaden falt: resten av landet følger med
      if(i===S[b]){E.forEach((x,j)=>{if(x===b){E[j]=k;A[k]++;A[b]--;slag(k,b)}});tatt.push([k,b]);maal=-1}}}
    // Øyer av land som ikke henger sammen med noe eget, går til naboen som omringer dem
    E.forEach((e,i)=>{if(i!==S[e]&&!NB[i].some(n=>E[n]===e)){const c={};NB[i].forEach(n=>c[E[n]]=(c[E[n]]||0)+1);const b=+Object.keys(c).sort((x,y)=>c[y]-c[x])[0];A[e]--;E[i]=b;A[b]++}});
    // Er hovedstaden omringet, flytter spillet den dit landet er tykkest
    for(let k=0;k<K;k++)if(A[k]>6&&NB[S[k]].filter(n=>E[n]!==k).length>=3){let dyb=new Map,fr=[];E.forEach((e,i)=>{if(e===k&&(NB[i].length<6||NB[i].some(n=>E[n]!==k))){dyb.set(i,0);fr.push(i)}});let siste=fr[0];while(fr.length){const i=fr.shift();siste=i;for(const n of NB[i])if(E[n]===k&&!dyb.has(n)){dyb.set(n,dyb.get(i)+1);fr.push(n)}}if(siste!==undefined)S[k]=siste}
    let b=0;for(let k=1;k<K;k++)if(A[k]>A[b])b=k;if(b!==leder){if(leder>=0)bytte++;leder=b}}
   D.push([...E]);SD.push([...S]);HD.push({hd,tatt});ut.push(A.filter(a=>a>0).length)}
  return{L,NB,W,H,S,SD,D,HD,leder,bytte,T:A,ut,sist,spilt}}
// 36 spill: noen få faste, og en lang hale som nesten aldri spilles
const hale=(faste,K,h=.04)=>[...faste.map(x=>x*(1-h)),...Array(K-faste.length).fill(h/(K-faste.length))];
module.exports={oy,spill,hale,vekt,pct};
if(require.main===module){const o=(x={})=>({spill:36,v:hale(vekt(7,.9),36),min:180,fri:.15,ko:60,mus:250,...x}),n4=[.27,.16,.12,.27,.08,.06,.04],n=+process.env.N||60;
 for(const[navn,oo,p]of[['36 spill, 7 faste',o()],['20 spill',o({spill:20,v:hale(vekt(6,.9),20)})],['40 spill, 3 faste',o({spill:40,v:hale(vekt(3,.9),40)})],['Ett er 80 %',o({v:hale([.8,...vekt(6,.5).map(x=>x*.2)],36)})],['Bare helger',o({fri:5/7,min:400})],['En time',o({min:60})],['Sju timer',o({min:420})],['Borte en uke',o(),d=>d>=10&&d<17?0:1],['Nr. 4 dobbelt',o({v:hale(n4,36),vane:o().v})],['8 spill',o({spill:8,v:hale(vekt(4,.9),8)})]]){const t=Date.now(),R=Array.from({length:n},(_,s)=>spill(s+1,oo,31,p)),P=f=>Math.round(R.filter(f).length/n*100),m=i=>pct(R.map(x=>x.ut[i]),.5);console.log(navn.padEnd(20),'1:',P(x=>x.leder===0),'2+3:',P(x=>x.leder===1||x.leder===2),'4:',P(x=>x.leder===3),'| bytte',pct(R.map(x=>x.bytte),.5),'| igjen dag 1,8,15,22,31:',m(0),m(7),m(14),m(21),m(30),'| størst %',Math.round(pct(R.map(x=>Math.max(...x.T)/x.L.length*100),.5)),'ms',Math.round((Date.now()-t)/n))}}
