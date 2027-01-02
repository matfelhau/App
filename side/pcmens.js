/* Mens AI-ene jobbet: AI-ene øverst og du under, gjennom dagen, på PC time, Through the day (Mathias valgte A 2.1.2027, natt-100: he-mens). Settes inn foran start.js av build.py.
   AI-ene kommer fra akt i dagen (ailogg.js), og du fra stykkene per program (days[dato].f). Ingenting nytt måles eller lagres. */
// pmnUke: du ser de siste sju dagene i stedet for én. En plass er fem minutter.
let pmnUke=false,pmnB=[];const PMNP=300,PMNIK={Video:'play',Nett:'globe',AI:'sparkles',Prat:'message-circle',Musikk:'music',Lage:'pencil'},PMNORD={Spill:'you played',Video:'watching',Nett:'on the web',AI:'in AI apps',Prat:'in chat',Musikk:'with music',Lage:'you created',Annet:'in other programs'};
const pmnDagen=()=>{if(pdU>=0)return pdDager(pdU).find(k=>mins(k)>=1)??-1;return Math.min(pB(),Math.max(0,age()))};
function pmnLes(k){
  const d=store.days[key(dayAt(k))],A=[],U=[],SK=skjulteNavn();for(const[id,L]of Object.entries(aiDag(k)?.akt||{}))for(let i=0;i+1<L.length;i+=2)if(L[i+1]>L[i])A.push([L[i],L[i+1],id]);A.sort((a,b)=>a[0]-b[0]);
  for(const n in d?.f||{}){const c=catOf(n);if(c===HIDE)continue;const skj=SK.has(likt(n))||skjultSpill(n),q=c==='Spill'&&!skj?'s:'+n:'c:'+c;for(let i=0;i+1<d.f[n].length;i+=2)if(d.f[n][i+1]>d.f[n][i])U.push([d.f[n][i],d.f[n][i+1],q,skj?'':n])}
  return{k,A,T:loggSlaaI(A.flatMap(x=>x.slice(0,2)),1),U,f:!!d?.f};
}
// AI-blokkene: et opphold på høyst ti minutter deler dem ikke.
function pmnAi(A){const B=[];for(const[a,b,id]of A){const s=B.at(-1);if(s&&a-s.b<=600){s.b=Math.max(s.b,b);s.ids.add(id)}else B.push({a,b,ids:new Set([id])})}return B}
// Dine blokker: det du brukte mest i hver plass. Et kort hopp innom noe annet deler ikke en blokk.
function pmnDu(U){
  const P=[];for(const[a,b,q,n]of U)for(let t=a;t<b;){const i=Math.floor(t/PMNP),e=Math.min(b,(i+1)*PMNP),M=P[i]||=new Map,x=M.get(q)||[0,new Map];x[0]+=e-t;x[1].set(n,(x[1].get(n)||0)+e-t);M.set(q,x);t=e}
  const V=Array.from({length:P.length},(_,i)=>{const T=[...(P[i]||[])].sort((a,b)=>b[1][0]-a[1][0])[0];return T&&T[1][0]>=75?T[0]:''});for(let i=1;i+1<V.length;i++)if(V[i]!==V[i-1]&&V[i-1]&&V[i-1]===V[i+1])V[i]=V[i-1];
  const B=[];V.forEach((q,i)=>{if(!q)return;const s=B.at(-1);let b=s?.q===q&&s.til===i?s:null;if(!b)B.push(b={q,fra:i,til:i,N:new Map});b.til=i+1;for(const[n,m]of P[i]?.get(q)?.[1]||[])b.N.set(n,(b.N.get(n)||0)+m)});
  return B.map(b=>({q:b.q,a:b.fra*PMNP,b:b.til*PMNP,n:rank(b.N)[0]?.[0]||''}));
}
// Tiden AI-ene jobbet, delt på det du gjorde da. Resten var du borte fra PC-en.
function pmnSum(D){
  const S=new Map;let tot=0,alt=0;for(const{T,U,f}of D){let jobb=0,du=0;for(let i=0;i<T.length;i+=2){jobb+=T[i+1]-T[i];for(const[a,b,q]of U){const m=Math.min(b,T[i+1])-Math.max(a,T[i]);if(m>0){const c=q[0]==='s'?'Spill':q.slice(2);S.set(c,(S.get(c)||0)+m);du+=m}}}tot+=jobb;if(f)alt+=Math.max(0,jobb-du)}
  return{tot:tot/60,L:[...S].map(([c,s])=>[c,s/60]).filter(x=>x[1]>=1).sort((a,b)=>(b[0]==='Spill')-(a[0]==='Spill')||b[1]-a[1]),borte:alt/60};
}
const pmnKl=(k,s)=>klok(+dayAt(k)+s*1e3),pmnNavn=q=>q[0]==='s'?vis(q.slice(2)):visT(q.slice(2));
function pmnRad(D,X,lite){
  const pl=(a,b)=>`left:${X(a).toFixed(2)}%;--w:${Math.max(.35,X(b)-X(a)).toFixed(2)}%`,nr=o=>pmnB.push(o)-1,tid=(a,b)=>`${pmnKl(D.k,a)} to ${pmnKl(D.k,Math.min(b,D.k?1/0:(Date.now()-+dayAt(0))/1e3))}`;
  const ai=pmnAi(D.A).map(b=>{const t=fl(b.ids.size,'chat');return`<button class="pmb pmai" data-do="pmn" data-id="${nr({ids:[...b.ids]})}" style="${pl(b.a,b.b)}" data-tip="${t}\n${tid(b.a,b.b)}">${lite?'':`${ic('sparkles')}<span>${t}</span>`}</button>`}).join('');
  const du=pmnDu(D.U).map(b=>{const c=b.q[0]==='s'?'Spill':b.q.slice(2),t=esc(pmnNavn(b.q));return`<button class="pmb pcr ${ringF(c)}" data-do="pmn" data-id="${nr({q:b.q,n:b.n,a:+dayAt(D.k)+b.a*1e3,b:+dayAt(D.k)+b.b*1e3})}" style="${pl(b.a,b.b)}" data-tip="${t}\n${tid(b.a,b.b)}">${lite?'':`${b.q[0]==='s'?ico(b.n):ic(PMNIK[c]||'layout-grid')}<span>${t}</span>`}</button>`}).join('');return[ai,du];
}
function pmnVis(){
  if(!own)return'';const k=pmnDagen();if(k<0)return'';const uke=pmnUke&&pdU<0,siste=Math.min(Math.max(0,age()),k+6),K=Array.from({length:siste-k+1},(_,i)=>k+i);if(!K.some(k=>Object.keys(aiDag(k)?.akt||{}).length))return'';
  pmnB=[];const D=(uke?K:[k]).map(pmnLes),velg=pdU<0?`<div class="ss" role="group" aria-label="Show">${[['',near(k)],['u','7 days']].map(([v,t])=>`<button data-do="pmnvis" data-id="${v}" aria-pressed="${uke===!!v}">${t}</button>`).join('')}</div>`:'',hode=hdr('While your AIs worked',pdU<0?'':near(k),velg),alle=D.flatMap(d=>[...d.A,...d.U]);
  if(!D.some(d=>d.A.length))return`<section class="pmn">${hode}<p class="m">No AI chats worked ${k?'that day':'today yet'}</p></section>`;
  let a=Math.floor(Math.min(...alle.map(x=>x[0]))/3600),b=Math.ceil(Math.max(...alle.map(x=>x[1]))/3600);if(b-a<4){b=Math.min(24,a+4);a=Math.max(0,b-4)}const X=s=>(Math.min(b*3600,s)/3600-a)/(b-a)*100,st=[1,2,3,4,6].find(q=>(b-a)/q<=6)||6,T=[];for(let i=a;i<=b;i+=st)T.push(i);const akse=`<div class="pmx" aria-hidden="true">${T.map(i=>`<span class="${X(i*3600)<4?'pmv':X(i*3600)>96?'pmh':''}" style="left:${X(i*3600)}%">${p2(i%24)}:00</span>`).join('')}</div>`;
  const S=pmnSum(D),vist=S.L.slice(0,3),rest=add(S.L.slice(3).map(x=>x[1])),tall=[[S.tot,'AI at work'],...vist.map(([c,m])=>[m,PMNORD[c]||`in ${visT(c)}`]),...(rest>=1?[[rest,'on other things']]:[]),...(S.borte>=1?[[S.borte,'away']]:[])];
  const innhold=uke?D.map(d=>{const[x,y]=pmnRad(d,X,true);return`<div class="pml pmu"><b>${d.k?fmt(dayAt(d.k),{weekday:'short'}):'Today'}</b><div><div>${x}</div><div>${y}</div></div></div>`}).join(''):(([x,y])=>`<div class="pml"><b>AI at work</b><div>${x}</div></div><div class="pml"><b>You</b><div>${y||(D[0].f?'':'<p class="m">Not saved for this day</p>')}</div></div>`)(pmnRad(D[0],X,false));
  return`<section class="pmn">${hode}${innhold}${akse}<div class="pms">${tall.map(([m,t])=>`<div><strong>${dur(m)}</strong><span>${esc(t)}</span></div>`).join('')}</div></section>`;
}
const pmnTit=id=>{const r=AINAA?.L.find(r=>r.id===id),o=r?null:aiAlleOkter().find(o=>o.id===id);return r?aiTitR(r):AUN.get(id)||(o?.s?`Chat from ${lav0(`${nearT(o.s)}, ${klok(o.s)}`)}`:'Chat')};
const PMNDO={pmnvis:v=>{pmnUke=!!v;draw()},pmn:async i=>{
  const o=pmnB[+i];if(!o)return;if(o.ids){if(o.ids.length===1){location.hash='ai/'+o.ids[0];return}const r=trykket?.getBoundingClientRect(),uten=o.ids.filter(id=>!AUN.has(id)&&!AINAA?.L.some(r=>r.id===id));if(uten.length)await auNavn(uten);if(r&&page==='pc-tid')meny(o.ids.slice(0,14).map(id=>[id[0]==='x'?'logo-codex':'logo-claude',pmnTit(id),()=>{location.hash='ai/'+id}]),r.left,r.bottom+6);return}
  const x=o.q[0]==='s'&&store.sess.filter(x=>x.n===o.q.slice(2)&&x.s<o.b&&x.e>o.a).sort((p,q)=>Math.min(q.e,o.b)-Math.max(q.s,o.a)-Math.min(p.e,o.b)+Math.max(p.s,o.a))[0];if(x)eoGaa(x);else if(o.n)location.hash=progAdr(o.n).replace(/^#/,'')}};
