/* Tidslinjen øverst på Overview mens Claude Code eller Codex jobber: en rad for hver av dem, og en for deg ved PC-en. Navnet og tiden står i blokkene. Settes inn foran start.js av build.py. */
/* ---------- Korte bytter blir færre blokker ---------- */
// L: {n, s, e, m} etter klokka. En blokk er {s, e, P: programmene med minutter}. Er du borte lenge nok, begynner en ny.
const TLDEL=12,TLMAKS=8*36e5,tlMest=x=>rank(x.P)[0][0];
function tlSamle(L,a,b){
  const min=(b-a)/TLDEL,hull=Math.max(6e5,min/3),B=L.map(x=>({s:x.s,e:x.e,P:new Map([[x.n,x.m]])})),
    slaa=i=>{const[x,y]=B.splice(i,2);for(const[n,m]of y.P)x.P.set(n,(x.P.get(n)||0)+m);B.splice(i,0,{s:x.s,e:Math.max(x.e,y.e),P:x.P})},naer=i=>B[i]&&B[i+1]&&B[i+1].s-B[i].e<=hull;
  // Den korteste først, inn i naboen med det samme programmet, ellers i den korteste av dem.
  for(;;){
    let k=-1;B.forEach((x,i)=>{if(x.e-x.s<min&&(naer(i-1)||naer(i))&&(k<0||x.e-x.s<B[k].e-B[k].s))k=i});if(k<0)break;
    const f=naer(k-1),n=naer(k),t=tlMest(B[k]),lik=i=>tlMest(B[i])===t,l=i=>B[i].e-B[i].s;slaa(!n||f&&(lik(k-1)||!lik(k+1)&&l(k-1)<=l(k+1))?k-1:k);
  }
  for(let i=0;i<B.length-1;)naer(i)&&tlMest(B[i])===tlMest(B[i+1])?slaa(i):i++;
  return B;
}
/* ---------- Stykkene ---------- */
const tlDager=a=>key(a)===key(Date.now())?[0]:[1,0];
// Verktøyene som jobbet etter a: {R: stykker [fra, til, prosjekter], n: økter}. Kjøringer under ett minutt er med vilje ikke med, de starter av seg selv.
function tlAi(a,b){
  const V=new Map;
  for(const k of tlDager(a)){const dn=key(dayAt(k)),d=store.days[dn],t0=+from(dn);for(const id in d?.akt||{}){const o=d.ak?.[id];if(!o||!Array.isArray(d.akt[id]))continue;const A=loggSlaaI(d.akt[id],300);for(let i=0;i+1<A.length;i+=2){const s=Math.max(a,t0+A[i]*1e3),e=Math.min(b,t0+A[i+1]*1e3);if(e-s<6e4)continue;if(!V.has(id[0]))V.set(id[0],{L:[],I:new Set});V.get(id[0]).L.push([s,e,aiS(o[1])||'No folder']);V.get(id[0]).I.add(id)}}}
  return[...V].map(([v,{L,I}])=>{const R=[];for(const[s,e,w]of L.sort((x,y)=>x[0]-y[0])){const q=R.at(-1);if(q&&s-q[1]<3e5){q[1]=Math.max(q[1],e);q[2].add(w)}else R.push([s,e,new Set([w])])}return{v,R,n:I.size,m:add(R.map(x=>x[1]-x[0]))/6e4}}).sort((x,y)=>x.R[0][0]-y.R[0][0]);
}
const tlPc=(a,b)=>tlDager(a).flatMap(k=>{const t0=+dayAt(k);return zbStykker(k).map(z=>({n:z.n,s:t0+z.a*1e3,e:t0+z.b*1e3,m:z.m}))}).filter(z=>z.e>a&&z.s<b).map(z=>z.s<a?{...z,m:z.m*(z.e-a)/(z.e-z.s),s:a}:z);
/* ---------- Feltet ---------- */
// Bare når du sitter ved PC-en, en AI har jobbet det siste kvarteret, og ingen spill er åpne.
function tidslinje(){
  if(!store.pc?.length||aapentSpill())return'';const b=Date.now(),B=store.pc.at(-1);if(b-B[1]>6e5||!ais.some(x=>b-x.t<6e5&&aiSiste(x.a+x.id,x.t)>=AIMINST))return'';
  let i=store.pc.length-1;while(i>0&&store.pc[i][0]-store.pc[i-1][1]<6e5)i--;
  const pc=Math.max(store.pc[i][0],b-TLMAKS),forst=tlAi(Math.max(pc-36e5,b-TLMAKS),b);if(!forst.length)return'';
  const a=Math.min(pc,forst[0].R[0][0]);if(b-a<6e5)return'';
  const S=[5,10,15,30,60,120].find(s=>(b-a)/6e4/s<=6)||120,X=t=>+((t-a)/(b-a)*100).toFixed(2),T=[];for(let t=new Date(a).setMinutes(0,0,0);t<=b;t+=S*6e4)if(t>=a)T.push(t);
  // Så brede blokker viser navnet og tiden selv. De smalere sier det ved peking.
  const bred=(s,e)=>(X(e)-X(s))/100*Math.max(200,$('view').clientWidth-330),mel=(s,e)=>`${klok(s)} to ${b-e<9e4?'now':klokE({s,e})}`;
  const linjer=T.map(t=>`<s style="left:${X(t)}%"></s>`).join(''),rad=(i,n,u,p,v)=>`<div class="tlrad">${i}<div><b>${n}</b><small>${u}</small></div><p>${linjer}${p}</p><b>${v}</b></div>`;
  const ai=forst.map(({v,R,n,m})=>rad(ayLogo(v),v==='c'?'Claude Code':'Codex',fl(n,'session'),R.map(([s,e,W],j)=>`<i class="tlai" style="left:${X(s)}%;width:${(X(e)-X(s)).toFixed(2)}%" data-tip="${esc([...W].slice(0,3).join(', '))}\n${mel(s,e)}\t${dur((e-s)/6e4)}"></i><span class="tltid" style="left:${X(e)}%;width:${((R[j+1]?X(R[j+1][0]):100)-X(e)).toFixed(2)}%"><u></u><em>${dur((e-s)/6e4)}</em></span>`).join(''),dur(m))).join('');
  // En blokk kan ha flere programmer i seg. Tiden ved navnet er bare det programmet sin, ellers står det mer enn i AI today.
  const P=tlSamle(tlPc(pc,b),pc,b),du=P.map(x=>{const n=tlMest(x),R=rank(x.P),t=(x.e-x.s)/6e4,synes=bred(x.s,x.e)>150;return`<i class="tlpc" style="left:${X(x.s)}%;width:${(X(x.e)-X(x.s)).toFixed(2)}%;--q:${dgFarge(n)}" data-tip="${esc(synes?'':vis(n)+'\n')}${mel(x.s,x.e)}${synes?'':`\t${dur(t)}`}${R.length>1?R.slice(0,4).map(([n,m])=>`\n${esc(vis(n))}\t${dur(m)}`).join(''):''}${R.length>4?`\nand ${R.length-4} more`:''}"><u></u>${ico(n)}<span>${esc(vis(n))}<em>${dur(R[0][1])}</em></span></i>`}).join('');
  return`<section class="tlin" aria-label="You and the AI, side by side">${ai}${rad(`<span class="ayb">${ic('monitor')}</span>`,'You at the PC',`Since ${klok(pc)}`,du,dur((b-pc)/6e4))}<div class="tlkl" aria-hidden="true">${T.filter(t=>X(t)<97).map(t=>`<span style="left:${X(t)}%">${klok(t)}</span>`).join('')}</div></section>`;
}
