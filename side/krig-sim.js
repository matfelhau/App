// node side/krig-sim.js. Samme oppdiktede mønstre som i #60, med 60 ekstra dager før måneden.
const fs=require('node:fs'),krig=new Function(fs.readFileSync(__dirname+'/krig.js','utf8')+';return krig')();
const {ran,oy,dag,startDag,tell,leder,vaner}=krig;
const lagDag=(r,o)=>{const G=Array(o.spill).fill(0),d={G,mus:0,mu:0,ko:0};if(r()<o.fri)return d;
  let m=o.min*(.4+1.2*r());while(m>5){const del=Math.min(m,40+r()*110);let x=r(),i=0;while(i<o.spill-1&&(x-=o.v[i])>0)i++;G[i]+=del;m-=del}
  d.mu=60*r()*2;d.ko=o.ko*(.3+1.4*r());d.mus=o.mus*(.5+r());return d};
const vekt=(n,s)=>{const v=Array.from({length:n},(_,i)=>1/(i+1)**s),t=v.reduce((a,b)=>a+b);return v.map(x=>x/t)};
const pct=(L,p)=>[...L].sort((a,b)=>a-b)[Math.min(L.length-1,Math.floor(L.length*p))];

const hale=(faste,K,h=.04)=>[...faste.map(x=>x*(1-h)),...Array(K-faste.length).fill(h/(K-faste.length))];
function spill(fro,o,holdt=()=>true){
  const K=o.spill,kart=oy(fro,K),q=ran(10000+fro),v={...o,v:o.vane||o.v};
  const vanlig=process.argv.includes('--skisse')?skisse(v):vaner(Array.from({length:60},()=>lagDag(q,v).G),K);
  let d=startDag(fro,kart,K),bytte=0,b=-1;
  const ut=[];
  for(let i=1;i<=31;i++){
    // Skissen trekker først dagens minutter og fortsetter samme tallrekke i slaget.
    const r=ran(d.fro),G=lagDag(r,o).G;
    d.fro=r.fro();
    d=dag(kart,vanlig,d,holdt(i)?G:G.fill(0));
    const A=tell(d.E,K),ny=leder(A,d.rekkefolge);
    if(d.spilt&&ny!==b){if(b>=0)bytte++;b=ny}
    ut.push(A.filter(x=>x).length);
  }
  return{leder:b,bytte,ut};
}
// Til direkte sammenligning: skissens kjente timefordeling og 300 oppdiktede dager.
function skisse(o){
  const u=o.v.map(v=>v*o.min*(1-o.fri)*7/60),su=pct(u.filter(t=>t>=.5),.5)||1,r=ran(99);
  let sum=0;
  for(let i=0;i<300;i++)lagDag(r,o).G.forEach((m,k)=>{if(m>=10)sum+=krig.soldat(m,u[k],su)});
  return{u,su,F:2.1*17*o.spill/(sum/300*31)};
}
console.log('| Pattern | No. 1 | No. 2 and 3 | No. 4 | Lead changes | Games left on day 1, 8, 15, 22, 31 |\n|---|---|---|---|---|---|');
const o=(x={})=>({spill:36,v:hale(vekt(7,.9),36),min:180,fri:.15,ko:60,mus:250,...x}),n4=[.27,.16,.12,.27,.08,.06,.04],n=40;
 for(const[navn,oo,p]of[['36 games, 7 regulars',o()],['20 games',o({spill:20,v:hale(vekt(6,.9),20)})],['40 games, 3 regulars',o({spill:40,v:hale(vekt(3,.9),40)})],['One game is 80%',o({v:hale([.8,...vekt(6,.5).map(x=>x*.2)],36)})],['Weekends only',o({fri:5/7,min:400})],['One hour a day',o({min:60})],['Seven hours a day',o({min:420})],['Away for a week',o(),d=>d>=10&&d<17?0:1],['No. 4 gets twice its usual time',o({v:hale(n4,36),vane:o().v})],['8 games',o({spill:8,v:hale(vekt(4,.9),8)})]]){const R=Array.from({length:n},(_,s)=>spill(s+1,oo,p)),P=f=>Math.round(R.filter(f).length/n*100),m=i=>pct(R.map(x=>x.ut[i]),.5);
  console.log('| '+[navn,P(x=>x.leder===0)+'%',P(x=>x.leder===1||x.leder===2)+'%',P(x=>x.leder===3)+'%',pct(R.map(x=>x.bytte),.5),[0,7,14,21,30].map(m).join(', ')].join(' | ')+' |');
}
