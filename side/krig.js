/* Territory War (#60). E = eier per rute, S = hovedsteder, A = antall ruter.
   Kart og regler fra skissen 0420d0dc. Alle indeksene følger månedens faste liste. */
const krig=(()=>{
const ran=s=>{const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r.fro=()=>s;return r};
function bland(r,L){
  for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
  return L;
}
const PER=17,nabo=(x,y)=>{const o=y%2;return[[x-1,y],[x+1,y],[x-1+o,y-1],[x+o,y-1],[x-1+o,y+1],[x+o,y+1]]};
function oy(fro,K){const LAND=PER*K,H=Math.round(Math.sqrt(LAND/.66/1.2)),W=Math.round(H*1.2);
  const r=ran(fro),f=Array.from({length:16},()=>[r()*W,r()*H,W*(.06+r()*.07),r()*2-1.05]),P=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5*(y%2)-W/2+.25)/(W/2),v=(y-H/2+.5)/(H/2);let h=1.15-(u*u*1.05+v*v*.95);for(const[a,b,s,k]of f)h+=k*.8*Math.exp(-((x-a)**2+(y-b)**2)/(2*s*s));P.push({x,y,h})}
  const at=new Map(P.map(p=>[p.x+','+p.y,p])),ta=new Set,rand=[at.get((W>>1)+','+(H>>1))],sett=new Set(rand);
  while(ta.size<LAND){let m=0;for(let i=1;i<rand.length;i++)if(rand[i].h>rand[m].h)m=i;const p=rand.splice(m,1)[0];ta.add(p);for(const[a,b]of nabo(p.x,p.y)){const q=at.get(a+','+b);if(q&&!sett.has(q)){sett.add(q);rand.push(q)}}}
  const L=[...ta],nr=new Map(L.map((p,i)=>[p.x+','+p.y,i]));return{L,W,H,NB:L.map(p=>nabo(p.x,p.y).map(k=>nr.get(k.join())).filter(i=>i!==undefined))}}
// Hovedstedene spres, og landene vokser like fort til øya er full.
function start(r,L,NB,K){const N=L.length,S=[];for(let k=0;k<K;k++){let b=0,bd=-1;for(let i=0;i<N;i++){if(NB[i].length<5)continue;let d=1e9;for(const s of S)d=Math.min(d,Math.hypot(L[s].x+.5*(L[s].y%2)-L[i].x-.5*(L[i].y%2),(L[s].y-L[i].y)*.87));d=Math.min(d,99)*(.75+r()*.25);if(d>bd){bd=d;b=i}}S.push(b)}
  bland(r,S);
  const E=Array(N).fill(-1),A=Array(K).fill(1);S.forEach((s,k)=>E[s]=k);for(let n=K;n<N;){const o=[...Array(K).keys()].sort((a,b)=>A[a]-A[b]);let gikk=0;for(const k of o){const c=[];E.forEach((e,i)=>{if(e===k)for(const q of NB[i])if(E[q]<0)c.push(q)});if(!c.length)continue;const s=L[S[k]];c.sort((a,b)=>Math.hypot(L[a].x-s.x,L[a].y-s.y)-Math.hypot(L[b].x-s.x,L[b].y-s.y));E[c[0]]=k;A[k]++;n++;gikk=1;break}if(!gikk)break}return{S,E}}
const soldat=(m,u,s)=>3*Math.sqrt(m/60)*Math.min(3,(s/Math.max(.5,u))**.7);

const to=x=>Math.round(x*100)/100;
function vaner(dager,K){
  const U=Array(K).fill(0);
  for(const G of dager)G.forEach((m,k)=>U[k]+=m);
  const u=U.map(m=>to(m*7/60/Math.max(1,dager.length))),v=u.filter(x=>x>=.5).sort((a,b)=>a-b),su=v[v.length>>1]||1;
  let sum=0;
  for(const G of dager)G.forEach((m,k)=>{if(m>=10)sum+=soldat(m,u[k],su)});
  // Uten tellende dager antar vi en time per dag. Minst én aktiv time per uke ved tynt grunnlag.
  const snitt=sum?Math.max(sum/dager.length,3/7):3;
  return{u,su,F:to(2.1*PER*K/(snitt*31))};
}
const tell=(E,K)=>{const A=Array(K).fill(0);for(const e of E)A[e]++;return A};
function startDag(fro,kart,K){
  const r=ran(fro*7+1),{S,E}=start(r,kart.L,kart.NB,K);
  return{E,S,sist:Array(K).fill(-99),rest:Array(K).fill(0),rekkefolge:[],spilt:0,fro:r.fro(),tatt:[]};
}
function leder(A,rekkefolge){
  const m=Math.max(...A);
  return rekkefolge.find(k=>A[k]===m)??A.indexOf(m);
}
// Ett tilfeldig tillegg per kandidat før sortering. Ingen avhengighet av motorens sorteringsvalg.
function velg(r,L,vekt,spredning){
  return L.map(x=>[x,vekt(x)+r()*spredning]).sort((a,b)=>a[1]-b[1])[0][0];
}
function dag({NB},{u,su,F},forrige,G,skj=new Set){
  const K=G.length,N=NB.length,r=ran(forrige.fro),E=[...forrige.E],S=[...forrige.S],A=tell(E,K);
  const sist=[...forrige.sist],rest=[...forrige.rest],rekkefolge=[...forrige.rekkefolge],tatt=[];
  let spilt=forrige.spilt;
  function ta(i,k){
    const e=E[i];if(e===k)return;
    E[i]=k;A[k]++;A[e]--;
    const j=rekkefolge.indexOf(k);if(j>=0)rekkefolge.splice(j,1);
    rekkefolge.unshift(k);
  }
  if(G.some((m,k)=>m>=10&&!skj.has(k))){
    spilt++;
    G.forEach((m,k)=>{
      if(m<10||skj.has(k))return;
      sist[k]=spilt;rest[k]+=F*soldat(m,u[k],su);
      if(A[k])return;
      // En annen hovedstad kan ha flyttet til den gamle plassen. La den stå.
      for(const i of [S[k],...NB[S[k]]])if(S[E[i]]!==i)ta(i,k);
      if(E[S[k]]!==k&&A[k])S[k]=E.indexOf(k);
    });
    const vaken=k=>!skj.has(k)&&spilt-sist[k]<4;
    const ord=bland(r,G.map((_,k)=>k).filter(k=>rest[k]>=1&&!skj.has(k)&&A[k]));
    for(const k of ord){
      let maal=-1;
      for(let v=0;v<400&&rest[k]>=1;v++){
        const C=new Map;
        E.forEach((e,i)=>{if(e===k)for(const n of NB[i])if(E[n]!==k)C.set(n,(C.get(n)||0)+1)});
        if(!C.size)break;
        const eg=[...new Set([...C.keys()].map(i=>E[i]))];
        if(!eg.includes(maal)){
          const sov=eg.filter(e=>!vaken(e));
          maal=sov.length?velg(r,sov,e=>A[e],6):velg(r,eg,e=>-A[e],20);
        }
        let Q=[...C].filter(([i])=>E[i]===maal&&(i!==S[maal]||(!vaken(maal)&&A[maal]<=6)));
        if(!Q.length){
          const alt=[...C].filter(([i])=>E[i]!==maal&&i!==S[E[i]]);
          if(!alt.length)break;
          maal=E[alt[r()*alt.length|0][0]];Q=alt.filter(([i])=>E[i]===maal);
        }
        const pris=(vaken(maal)?2.2:1)*(1+Math.max(0,A[k]/N-.12)*3.5);
        if(rest[k]<pris)break;
        const [i]=velg(r,Q,x=>-x[1],1.6);
        rest[k]-=pris;ta(i,k);
        if(i===S[maal]){
          E.forEach((e,j)=>{if(e===maal)ta(j,k)});
          tatt.push([k,maal]);maal=-1;
        }
      }
    }
    // Enslige ruter og flytting av hovedsteder.
    E.forEach((e,i)=>{
      if(i===S[e]||NB[i].some(n=>E[n]===e))return;
      const ant=tell(NB[i].map(n=>E[n]),K);
      ta(i,ant.indexOf(Math.max(...ant)));
    });
    for(let k=0;k<K;k++)if(A[k]>6&&NB[S[k]].filter(n=>E[n]!==k).length>=3){
      const sett=new Set;
      E.forEach((e,i)=>{if(e===k&&(NB[i].length<6||NB[i].some(n=>E[n]!==k)))sett.add(i)});
      for(const i of sett){
        S[k]=i;
        for(const n of NB[i])if(E[n]===k)sett.add(n);
      }
    }
  }
  return{E,S,sist,rest:rest.map(to),rekkefolge,spilt,fro:r.fro(),tatt};
}
// Dagen fryses ved neste lokale dato. En bokstav per rute og to per hovedstad.
// Bare den nyeste ferdige dagen trenger soldater og tilfeldig tilstand.
const tegn='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function pakk({E,S,tatt}){
  return E.map(e=>tegn[e]).join('')+S.map(i=>tegn[i>>6]+tegn[i%64]).join('')+tatt.map(([a,b])=>tegn[a]+tegn[b]).join('');
}
function les(rad,K){
  const v=Array.from(rad,c=>tegn.indexOf(c)),N=K*PER,E=v.slice(0,N),S=[],tatt=[];
  for(let i=N;i<N+2*K;i+=2)S.push(v[i]*64+v[i+1]);
  for(let i=N+2*K;i<v.length;i+=2)tatt.push([v[i],v[i+1]]);
  return{E,S,tatt};
}
// Vis siste kjente kart ved et hull, uten å telle slagene igjen eller skrive noe til lagringen.
function visDager(r){
  const L=r.dager.map(s=>s?les(s,r.navn.length):null);
  L.push(r.idag);
  let sist=L.find(Boolean);
  return L.map(d=>d?(sist=d):{E:sist.E,S:sist.S,tatt:[]});
}
function frys(b,d){
  b.dager.push(pakk(d));b.sist=d.sist;b.rest=d.rest;b.rekkefolge=d.rekkefolge;b.spilt=d.spilt;b.neste=d.fro;
}
function gyldig(rad,K){
  const min=K*(PER+2);
  if(typeof rad!=='string'||rad.length<min||rad.length>min+2*K||(rad.length-min)%2||/[^A-Za-z0-9_-]/.test(rad))return false;
  const {E,S,tatt}=les(rad,K);
  return E.every(e=>e<K)&&S.every(i=>i<E.length)&&tatt.every(([a,b])=>a<K&&b<K&&a!==b);
}
const lengde=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();
function rensk(s){
  if(s.krig===undefined)return;
  const b=s.krig,ferdig=b?.fylt===1?{fylt:1}:{},maaned=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[012])$/.test(m);
  const liste=x=>Array.isArray(x)&&x.length>=8&&x.length<=40&&x.every(n=>n===null||typeof n==='string'&&n.trim());
  const gyldigSpill=x=>maaned(x?.m)&&Number.isSafeInteger(x.fro)&&liste(x.navn);
  const hist=[],sett=new Set;
  for(const x of Array.isArray(b?.hist)?b.hist:[]){
    if(!gyldigSpill(x)||sett.has(x.m)||!gyldig(x.kart,x.navn.length))continue;
    const land=tell(les(x.kart,x.navn.length).E,x.navn.length);
    if(!Number.isInteger(x.vinner)||land[x.vinner]!==Math.max(...land))continue;
    sett.add(x.m);hist.push({m:x.m,fro:x.fro,navn:x.navn,kart:x.kart,land,vinner:x.vinner});
  }
  hist.sort((a,b)=>a.m<b.m?-1:1);
  if(hist.length)s.krig={hist,...ferdig};else delete s.krig;
  if(!maaned(b?.m)||b.m<=hist.at(-1)?.m)return;
  if(Number.isInteger(b.ant)&&b.ant>=0&&b.ant<8){s.krig={hist,m:b.m,ant:b.ant,...ferdig};return}
  if(!gyldigSpill(b)||!Array.isArray(b.dager)||!b.dager.length||b.dager.length>lengde(b.m)+1)return;
  const K=b.navn.length,serie=(L,ok)=>Array.isArray(L)&&L.length===K&&L.every(ok);
  const tall=n=>Number.isFinite(n)&&n>=0;
  if(!serie(b.u,tall)||!tall(b.su)||!b.su||!tall(b.F)||!b.F||!serie(b.rest,tall)||!Number.isSafeInteger(b.neste)
    ||!Number.isInteger(b.spilt)||b.spilt<0||b.spilt>=b.dager.length||!serie(b.sist,n=>Number.isInteger(n)&&n<=b.spilt))return;
  const dager=b.dager.map(rad=>gyldig(rad,K)?rad:null);
  if(!dager.at(-1)){
    const siste=dager.findLast(Boolean);if(!siste)return;
    // Behold de gode dagene uten å spille dem på nytt eller føre et slag to ganger.
    dager[dager.length-1]=pakk({...les(siste,K),tatt:[]});
  }
  const rekkefolge=[...new Set(Array.isArray(b.rekkefolge)?b.rekkefolge:[])].filter(k=>Number.isInteger(k)&&k>=0&&k<K);
  s.krig={...b,hist,dager,rekkefolge};if(b.fylt!==1)delete s.krig.fylt;
}
// Behold kartene. Tomme plasser tegnes grått på samme måte som skjulte spill.
function slett(s,S){
  vent=null;sistSvar=null;sistVist=null;
  if(!s.krig)return;
  const H=Array.isArray(s.krig.hist)?s.krig.hist:[];
  for(const b of [...H,s.krig])if(Array.isArray(b?.navn))b.navn=b.navn.map(n=>S.has(n)?null:n);
}
// Ved sammenslåing beholder øya samme størrelse. Den ledige plassen har ingen eier eller målinger.
function flytt(s,fra,til){
  if(!s.krig||fra===til)return;
  vent=null;sistSvar=null;sistVist=null;
  for(const b of [...s.krig.hist,s.krig]){
    if(!b.navn)continue;
    const a=b.navn.indexOf(fra),k=b.navn.indexOf(til),K=b.navn.length;
    if(a<0)continue;
    if(k<0){b.navn[a]=til;continue}
    b.navn[a]=null;
    const ny=i=>i===a?k:i;
    function flyttRad(rad){
      if(!rad)return rad;
      const {E,S,tatt}=les(rad,K);
      if(!E.includes(k))S[k]=S[a];
      return pakk({E:E.map(ny),S,tatt:tatt.map(par=>par.map(ny)).filter(([x,y])=>x!==y)});
    }
    if(b.kart){
      b.kart=flyttRad(b.kart);b.land=tell(les(b.kart,K).E,K);
      b.vinner=ny(b.vinner);
      if(b.land[k]>b.land[b.vinner])b.vinner=k;
    }else{
      b.dager=b.dager.map(flyttRad);
      b.rest[k]=to(b.rest[k]+b.rest[a]);b.rest[a]=0;
      b.u[k]=to(b.u[k]+b.u[a]);b.u[a]=0;
      b.sist[k]=Math.max(b.sist[k],b.sist[a]);b.sist[a]=-99;
      b.rekkefolge=[...new Set(b.rekkefolge.map(ny))];
    }
  }
}
const minutter=(d,n)=>n&&Number.isFinite(d?.a?.[n])?to(Math.max(0,d.a[n])):0;
const synlig=(n,skj)=>n&&catOf(n)==='Spill'&&!skj.has(likt(n))&&!skj.has(likt(navnEkte(n)))?n:null;
function nyMaaned(m,hist,skj){
  const start=m+'-01',sum=new Map;
  // Kun dager før månedens start. Samme dato avgjøres med stabil navneorden.
  for(const k of Object.keys(store.days).filter(k=>k<start).sort().reverse()){
    const d=store.days[k];
    for(const n of Object.keys(d?.a||{}).sort()){
      const v=minutter(d,n);
      if(v>0)sum.set(n,(sum.get(n)||0)+Math.round(v*100));
    }
  }
  const navn=[...sum].filter(([n,t])=>t>=6000&&synlig(n,skj)).slice(0,40).map(([n])=>n),K=navn.length;
  if(K<8)return{m,hist,ant:K};
  const dager=[];
  for(let i=60;i>0;i--){
    const d=store.days[pluss(start,-i)];
    if(d||dager.length)dager.push(navn.map(n=>minutter(d,n)));
  }
  const fro=+m.replace('-',''),b={m,hist,navn,fro,dager:[],...vaner(dager,K)};
  frys(b,startDag(fro,kartet(b),K));
  return b;
}
let sistKart=null,sistSvar=null,vent=null,sistVist=null;
function kartet(b){
  const K=b.navn.length;
  if(sistKart?.fro!==b.fro||sistKart.K!==K)sistKart={fro:b.fro,K,kart:oy(b.fro,K)};
  return sistKart.kart;
}
function beregn(b,til,skj,lagre=true){
  const navn=b.navn.map(n=>synlig(n,skj)),K=navn.length,kart=kartet(b),ute=new Set;
  navn.forEach((n,k)=>{if(!n)ute.add(k)});
  let d={...les(b.dager.at(-1),K),sist:b.sist,rest:b.rest,spilt:b.spilt,fro:b.neste,rekkefolge:b.rekkefolge};
  for(let i=b.dager.length;i<=til;i++){
    const dato=b.m+'-'+String(i).padStart(2,'0'),G=navn.map(n=>minutter(store.days[dato],n));
    d=dag(kart,b,d,G,ute);
    if(i<til){frys(b,d);if(lagre)dirty=true}
  }
  const land=tell(d.E,K),vinner=leder(land,d.rekkefolge);
  return{m:b.m,kart,navn,land,vinner,dager:b.dager,idag:d,vaken:navn.map((n,k)=>!!n&&d.spilt-d.sist[k]<4)};
}
// Ved et klokkehopp kan vi vise den nye øya, men den gamle måneden
// må kunne fortsette. Bekreft skiftet først ved faktisk spilling.
function spiltIMaaneden(m,nr){
  for(let i=nr;i>0;i--){
    const d=store.days[m+'-'+String(i).padStart(2,'0')];
    if(d&&Object.keys(d.a||{}).some(n=>minutter(d,n)>0&&catOf(n)==='Spill'))return true;
  }
  return false;
}
// Kalles når spill lukkes og ved ny dato, aldri i tegnesløyfen.
function sjekk(naa=Date.now()){
  if(playing()&&!(typeof demo!=='undefined'&&demo)){sistSvar=null;return null}
  const dato=key(naa),m=dato.slice(0,7),nr=+dato.slice(-2),skj=skjulteNavn();
  let b=store.krig;
  if(m<=b?.hist.at(-1)?.m||b?.m>m||b?.m===m&&b.dager?.length>nr)return null;
  let lagre=true;
  if(b?.m!==m){
    const hist=[...(b?.hist||[])];
    if(b?.m){
      lagre=spiltIMaaneden(m,nr);
      if(b.navn){
        // Vinneren som er vist, står, også når et spill skjules før det første spillet i den nye måneden.
        if(vent?.fra===b&&vent.ny.m===m)hist.push(vent.ny.hist.at(-1));
        else{
          // Bare kopien får de resterende dagene. Ikke frys en framtidig dato i store.
          const kopi={...b,dager:[...b.dager]},r=beregn(kopi,lengde(b.m)+1,skj,false);
          hist.push({m:b.m,navn:b.navn,fro:b.fro,kart:kopi.dager.at(-1),land:r.land,vinner:r.vinner});
        }
      }
    }
    if(vent?.fra!==b||vent?.ny.m!==m)vent={fra:b,ny:nyMaaned(m,hist,skj)};
    b={...vent.ny,hist,...(b?.fylt&&{fylt:1})};
    if(b.navn)b.dager=[...b.dager];
    if(lagre){store.krig=b;dirty=true;vent=null}
  }else vent=null;
  const hist=b.hist;
  const id=JSON.stringify([dato,[...skj],b.navn?.map(n=>[synlig(n,skj),minutter(store.days[dato],n)])]);
  // Et spill kan ha fått nytt visningsnavn etter at det gikk ut av månedslisten.
  if(sistSvar?.b===b&&sistSvar.id===id&&hist.every((x,i)=>
    x.navn.every((n,k)=>synlig(n,skj)===sistSvar.r.hist[i].navn[k])))return sistSvar.r;
  const r=b.navn?beregn(b,nr,skj,lagre):{m,ant:b.ant};
  r.hist=hist.map(x=>({...x,navn:x.navn.map(n=>synlig(n,skj))}));
  sistSvar={b,id,r};sistVist={store,skjult:JSON.stringify([...skj]),r};return r;
}
const forrigeMaaned=m=>key(new Date(+m.slice(0,4),+m.slice(5)-1,0)).slice(0,7);
// Krigene fra før War kom, regnet med timene fra den gangen. Én måned om gangen bakover, og bare én gang. Svarer om det er mer å gjøre.
function fyll(){
  const b=store.krig;if(!b||b.fylt||!b.hist||playing())return false;
  const skj=skjulteNavn(),dager=Object.keys(store.days).filter(k=>store.days[k]?.a).sort(),forst=dager[0]?.slice(0,7)||'9999';
  let m=forrigeMaaned(b.hist[0]?.m||b.m);while(m>=forst&&!spiltIMaaneden(m,31))m=forrigeMaaned(m);
  const ny=m>=forst?nyMaaned(m,[],skj):null;
  // Har én måned for få spill, har alle før den det også.
  if(!ny?.navn)b.fylt=1;
  else{const r=beregn(ny,lengde(m)+1,skj,false);b.hist.unshift({m,navn:ny.navn,fro:ny.fro,kart:ny.dager.at(-1),land:r.land,vinner:r.vinner});vent=null;sistSvar=null}
  dirty=true;return!b.fylt;
}
// En måned som er over, dag for dag. Dagene lagres ikke, så de regnes ut på nytt. Passer de ikke med kartet som er lagret, står bare det.
function spol(x){
  const skj=skjulteNavn(),navn=x.navn.map(n=>synlig(n,skj)),K=navn.length,siste=les(x.kart,K),ny=nyMaaned(x.m,[],skj),n=lengde(x.m),kart=oy(x.fro,K);
  let dager=null;
  if(ny.navn&&ny.fro===x.fro&&JSON.stringify(ny.navn)===JSON.stringify(x.navn)){beregn(ny,n+1,skj,false);if(ny.dager[n]===x.kart)dager=ny.dager.slice(0,n)}
  return{m:x.m,kart,navn,land:x.land,vinner:x.vinner,dager:dager||Array(n).fill(pakk({...siste,tatt:[]})),bare:!dager,idag:dager?siste:{...siste,tatt:[]},hist:[],over:true};
}
// Siden mens et spill er foran: kartet slik det sto sist, hvis ingenting er skjult siden.
const forrige=()=>sistVist?.store===store&&sistVist.skjult===JSON.stringify([...skjulteNavn()])?sistVist.r:null;
return{fyll,spol,ran,oy,dag,startDag,tell,leder,vaner,soldat,sjekk,forrige,flytt,rensk,les,visDager,slett};
})();
const krigSjekk=krig.sjekk,krigFlytt=krig.flytt,renskKrig=krig.rensk;
