// Leser maalt-*.csv fra doegn.ps1 og sammenligner første og siste time. Bruk: node doegn-les.js FIL
const fs=require('fs'),R=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(';')).map(x=>({m:+x[0],p:x[1],cpu:+x[2],ws:+x[3].replace(',','.'),pr:+x[4].replace(',','.'),h:+x[5],t:+x[6],s:+x[7]})),M=Math.max(...R.map(x=>x.m));
const med=L=>L.length?L.toSorted((a,b)=>a-b)[L.length>>1]:NaN,snitt=L=>L.reduce((a,b)=>a+b,0)/L.length,ut=[],time=Math.min(60,Math.floor(M/3)),fra=Math.min(10,time>>1);
// De første ti minuttene er oppstart og er ikke med.
for(const p of[...new Set(R.map(x=>x.p))]){const L=R.filter(x=>x.p===p),A=L.filter(x=>x.m>fra&&x.m<=fra+time),Z=L.filter(x=>x.m>M-time),S=L.filter(x=>x.s&&x.m>fra),U=L.filter(x=>!x.s&&x.m>fra),pst=X=>X.length?+(snitt(X.map(x=>x.cpu))/600).toFixed(2):null;
  // Stigning i privat minne per time, minste kvadrat.
  const G=L.filter(x=>x.m>fra),mx=snitt(G.map(x=>x.m)),my=snitt(G.map(x=>x.pr)),b=G.reduce((s,x)=>s+(x.m-mx)*(x.pr-my),0)/G.reduce((s,x)=>s+(x.m-mx)**2,0);
  ut.push({prosess:p,'% kjerne, spill':pst(S),'% kjerne, uten':pst(U),'% først':pst(A),'% sist':pst(Z),'minne MB':Math.round(med(L.map(x=>x.ws))),'privat først':+med(A.map(x=>x.pr)).toFixed(1),'privat sist':+med(Z.map(x=>x.pr)).toFixed(1),'MB per time':+(b*60).toFixed(2),'håndtak':med(A.map(x=>x.h))+' til '+med(Z.map(x=>x.h)),'tråder':med(A.map(x=>x.t))+' til '+med(Z.map(x=>x.t))})}
console.log(M+' minutter');console.table(ut);for(const x of ut)console.log('::notice title='+x.prosess+'::'+Object.entries(x).slice(1).map(([k,v])=>k+' '+v).join(', '));
