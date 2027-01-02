/* Spør videre fra et svar i Ask Maya: det samme for tiden før, for et annet spill og for alt, med tallet på raden. Valgt av Mathias 2.1.2027. Settes inn etter askfolk.js av build.py. */
// Hver rad er et spørsmål MAYA alt kan svare på, så tallet er alltid det samme som svaret du får når du trykker.
const ASKVT={spilt:n=>n?vis(n):'All games',mest:()=>'Most played game',pc:()=>'PC time',ai:()=>'AI time',musikk:()=>'Music',sang:()=>'Top song',artist:()=>'Top artist'},
  ASKVI={spilt:'gamepad-2',mest:'trophy',pc:'monitor',ai:'sparkles',musikk:'headphones',sang:'music-2',artist:'mic-vocal'};
// Den samme tiden, én gang før. Uten tid: denne måneden.
function avForrige(t){
  if(!t||t.slag==='alt')return svTid('this month');const før=pluss(t.a,-1);
  return t.slag==='dag'?{slag:'dag',a:før,b:før}:t.slag==='kuke'?(key(Date.now())<=t.b?askUke(-1):null):t.slag==='mnd'?svTid(fmt(from(før),{month:'long',year:'numeric'}).toLowerCase()):t.slag==='aar'?svTid(før.slice(0,4)):null;
}
function askVidere(q){
  const A=askAiMer(q);if(A)return A;
  const L=askLes(q),S=L&&askSlag(L);if(!S||L.t?.velg)return[];let n=L.n;if(S.navn){const A=askLikt(S.navn,S.k==='reset'?askGacha():L.N);if(!A.sikker)return[];n=A.L[0]}
  const k=S.k,t=L.t||{slag:'alt'},alt={slag:'alt'},uke=askUke(0),f=avForrige(t),U=[];
  const inn=(k,n,t,navn)=>{if(!t&&!['sist','reset','lengst'].includes(k))return;const naar=t?askNaar(t):'',sp=askSpm(k,n,naar==='in all'&&n?'':naar.replace(/^on \w+ /,'on '));if(askRen(sp)===askRen(q)||U.some(u=>u[2]===sp))return;const a=mayaSvar(sp);if(!a||a.valg||a.vet||/^(?:Not |No |Nothing|0 min$)/.test(a.stor))return;U.push([n?ico(n):sokSy(ASKVI[k]),navn||`${ASKVT[k](n)} ${naar}`,sp,a.kort||a.stor])};
  // Det andre spillet er det du spilte mest i den samme tiden.
  const andre=(t,nei)=>{const[a,b]=t.slag==='alt'?[Math.max(0,age()),0]:[Math.min(Math.max(0,age()),dagerSiden(t.a)),Math.max(0,dagerSiden(t.b))];return rank(group(a,b,'c:Spill','a')).map(g=>g[0]).find(x=>askMed(x)&&x!==nei&&!skjultSpill(x))};
  if(k==='spilt'){inn(k,n,f);const a=andre(t,n);if(a)inn(k,a,t);inn(k,'',t);if(!n)inn('mest','',t);if(n)inn(k,n,t.slag==='alt'?uke:alt)}
  else if(['sist','reset','lengst'].includes(k)){
    if(n){inn('spilt',n,uke);if(k==='reset'){const g=askGacha().find(x=>x!==n);if(g)inn(k,g,null,`${vis(g)} resets`)}else inn('spilt',n,svTid('this month'));if(k!=='sist')inn('sist',n,null,`${vis(n)}, last time`);inn('spilt',n,alt)}else{inn('spilt','',uke);inn('spilt','',svTid('this month'))}}
  else if(k==='mest'){inn(k,'',f);inn('spilt','',t)}
  else if(k==='pc'||k==='ai'){inn(k,'',f);inn(k==='pc'?'ai':'pc','',t);inn('spilt','',t)}
  else if(['musikk','sang','artist'].includes(k)){for(const x of['artist','sang','musikk'])if(x!==k)inn(x,'',t);inn(k,'',f)}
  const R=U.slice(0,3).map(([i,v,s,x])=>[i,v,x,()=>sqbSok(s),{bli:true,spm:s}]);return R.length?[['Ask more about this',R]]:[];
}
