// Game Market: tiden et spill bare er åpent, flytter prisen litt. Kjør etter build.py: node side/borsapen-test.js
const fs=require('fs'),K0=fs.readFileSync(__dirname+'/borskurs-test.js','utf8'),i=K0.indexOf('\nawait Promise.all([\n')+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
// Hjelpen og slutten er de samme som i borskurs-test.js, med en egen kopi av siden.
const tekst=K0.slice(0,i).replaceAll('borskurs-side.html','borsapen-side.html').replace('window.__b={','window.__b={ut:f=>eval(f),')+String.raw`
const T=3600,ap=(D,k,g,L)=>{((D[k]||={}).aap||={})[g]=L;return D},priser=p=>p.evaluate(()=>Object.fromEntries([...__b.kurser()].map(([g,P])=>[g,[...P]]))),ut=(p,f)=>p.evaluate(f=>__b.ut(f),f);
// data() lager dagene av minutter, så stykkene legges på etterpå.
const med=(d,A,F={})=>{for(const k in A){d.days[k]||={a:{},h:Array(24).fill(0),ai:[]};d.days[k].aap=A[k]}for(const k in F)d.days[k].f=F[k];return d},lik=(a,b,e=1e-9)=>a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<e);
await Promise.all([
async()=>{ // Regnestykket: ti minutter åpent er ett minutt spilt, uten tak
  const n=50,D=D0(n,k=>({Alfa:k%3?60:0,Beta:30})),N=Array.from({length:20},(_,k)=>k+1),A=Object.fromEntries(N.map(k=>[dag(k),{Alfa:[0,8*T],Beta:[0,24*T]}])),o={apps:sp('Alfa','Beta'),hvile:dag(49),nykurs:{d:dag(40),f:'q'}};
  const E=D0(n,k=>({Alfa:(k%3?60:0)+(N.includes(k)?48:0),Beta:30+(N.includes(k)?144:0)}));
  const[p,q,r]=await Promise.all([side(med(data(D,{...o,nykurs:{...o.nykurs,o:dag(21)}}),A)),side(data(E,o)),side(data(D,o))]),[a,b,c]=await Promise.all([p,q,r].map(priser));
  ok('åpen tid teller en tidel, også hele døgnet',lik(a.Alfa.slice(0,-1),b.Alfa.slice(0,-1))&&lik(a.Beta.slice(0,-1),b.Beta.slice(0,-1)),[a.Alfa.slice(-4),b.Alfa.slice(-4)]);ok('prisen blir høyere enn uten',a.Beta.at(-2)>c.Beta.at(-2),[a.Beta.at(-2),c.Beta.at(-2)]);
  const s=await side(med(data(D,{...o,nykurs:{...o.nykurs,o:dag(0)}}),A));ok('dagene før regelen kom, står som de var',['Alfa','Beta'].every(g=>c[g].slice(0,-1).length&&true)&&lik((await priser(s)).Alfa.slice(0,-1),c.Alfa.slice(0,-1))&&lik((await priser(s)).Beta.slice(0,-1),c.Beta.slice(0,-1)));
  ok('coins for å spille er de samme',await ut(p,'myMin("'+dag(1)+'")')===await ut(r,'myMin("'+dag(1)+'")'));for(const x of[p,q,r,s])await x.context().close()},
async()=>{ // Det som ligger foran, trekkes fra. Skadede data gir ingenting.
  const D=D0(30,()=>({Alfa:60,Beta:20})),k=dag(1),o={apps:sp('Alfa','Beta'),hvile:dag(29),nykurs:{d:dag(20),f:'q',o:dag(5)}},m=async(A,F)=>{const p=await side(med(data(D,o),{[k]:{Alfa:A}},F?{[k]:{Alfa:F}}:{})),v=await ut(p,'[bkApenMin("Alfa","'+k+'"),bkApenMin("Alfa","'+k+'",3600),naa(kurser(),"Alfa")]');await p.context().close();return v};
  const[a,b,c,d,e]=await Promise.all([m([0,7200]),m([0,7200],[600,1200,3000,9000]),m([0,3600,1800,7200]),m(['x',4]),m('tull')]);ok('bare åpen: to timer',a[0]===120&&a[1]===60,a);ok('uten det som lå foran',b[0]===40&&b[1]===40,b);ok('stykker som går over hverandre, telles én gang',c[0]===120,c);ok('skadet gir null, og prisen står',d[0]===0&&e[0]===0&&Number.isFinite(d[2])&&Number.isFinite(e[2]),[d,e])},
async()=>{ // Midnatt: handlene til de andre og prisene fra i går står når dagen er ferdig og natten kommer til
  const D=D0(60,k=>({Alfa:k%2?80:30,Beta:k%3?40:0,Gamma:k%5?0:120})),A=(f)=>Object.fromEntries(Array.from({length:12},(_,k)=>[dag(k),{Alfa:k?[0,20000,60000,86400]:[0,20000,60000,f],Beta:[30000,k?50000:Math.min(f,50000)]}]));
  const o={apps:sp('Alfa','Beta','Gamma'),hvile:dag(59),nykurs:{d:dag(40),f:'q',m:dag(30),o:dag(13)},ldr:{t:dag(25),p:0,m:dag(0).slice(0,7),r:kl(dag(12),'12:00')},mynt:{d:dag(20),u:{}}};
  const les=p=>ut(p,'(()=>{const K=kurser();return{L:K.ldr.map(x=>x.N),P:Object.fromEntries([...K].map(([g,P])=>[g,[...P]])),D:'+JSON.stringify(dag(0))+',B:[...K.keys()].filter(g=>catOf(g)==="Spill").map(g=>Array.from({length:20},(_,j)=>prisBane(K,g,"'+dag(0)+'")(+dayAt(0)-(key(Date.now())==="'+dag(0)+'"?0:864e5)+j*36e5)))}})()');
  const nåSek=Math.round((NU-new Date(dag(0)+'T00:00:00'))/1e3),p=await side(med(data(D,o),A(nåSek))),a=await les(p);await p.context().close();const h=Math.floor(nåSek/3600);
  const q=await side(med(data(D,o),A(86400)),NU+10*36e5),b=await les(q);
  ok('handlene som er gjort, står over midnatt',a.L.every((N,i)=>N.length&&N.every((x,j)=>JSON.stringify(x)===JSON.stringify(b.L[i][j]))),a.L.map((N,i)=>[N.length,N.findIndex((x,j)=>JSON.stringify(x)!==JSON.stringify(b.L[i][j])),b.L[i].length]));ok('prisene fra dagene før står',Object.keys(a.P).every(g=>lik(a.P[g].slice(0,-1),b.P[g].slice(0,a.P[g].length-1),1e-6)));ok('og prisen gjennom dagen til nå',a.B.every((R,i)=>lik(R.slice(0,h),b.B[i].slice(0,h),1e-6)),[a.B[0].slice(0,4),b.B[0].slice(0,4)]);
  ok('siste pris i går er den første i dag',await ut(q,'(()=>{const K=kurser(),g="Alfa",k="'+dag(0)+'";return Math.abs(prisBane(K,g,k)(+from(pluss(k,1)))-K.get(g).at(-2))<.05})()'));await q.context().close()},
async()=>{ // Settes av seg selv én gang, tåler en skadet verdi, og vises når du peker
  const D=D0(30,()=>({Alfa:60})),o={apps:sp('Alfa'),hvile:dag(29)},p=await side(data(D,{...o,nykurs:{d:dag(20),f:'q',m:dag(15)}}));await fort(p);ok('regelen begynner i natt',await ut(p,'store.nykurs.o')===dag(0),await ut(p,'store.nykurs'));await p.context().close();
  const q=await side(data(D,{...o,nykurs:{d:dag(20),f:'q',m:dag(15),o:7}}));ok('skadet verdi tas bort',await ut(q,'store.nykurs.o!==7'));await q.context().close();
  const D2={...D};D2[dag(1)]={};const r=await side(med(data(D2,{...o,nykurs:{d:dag(20),f:'q',m:dag(15),o:dag(9)}}),{[dag(1)]:{Alfa:[0,7200]},[dag(0)]:{Alfa:[0,7200]}}));ok('kortet sier hvor lenge det var åpent',/Not played.*Open in the background\\t2 h/s.test(await ut(r,'prisHvorfor(kurser(),"Alfa","'+dag(1)+'")')),await ut(r,'prisHvorfor(kurser(),"Alfa","'+dag(1)+'")'));await r.context().close()},
`+K0.slice(K0.indexOf('].map(f=>f().catch(',i));
new AsyncF('require','__dirname','process',tekst)(require,__dirname,process);
