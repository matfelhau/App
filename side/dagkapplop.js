/* Your day som kappløp: programmene passerer hverandre time for time. Bevegelsen er den samme som i kapplop.js. */
// Steg 0 er da dagen begynte, og det siste er nå, eller slutten på den siste timen som ble brukt.
// Uten T er det programmene i Your day. T er [[navn, minuttene i hver time]], og id skiller løpene fra hverandre.
const dagLopProg=k=>{const SK=skjulteNavn();return progTimer(k).filter(([n])=>!SK.has(likt(n)))};
function dagLopData(k,T=dagLopProg(k).filter(([n])=>!filt||catOf(n)===filt),id=filt){
  const nå=new Date(),A=Array.from({length:24},(_,i)=>add(T.map(x=>x[1][i]||0))),f=A.findIndex(m=>m>0);if(f<0)return null;
  const sist=k?A.findLastIndex(m=>m>0):Math.max(f,nå.getHours()),n=sist-f+2,del=k||nå.getHours()>sist?1:Math.max(.02,nå.getMinutes()/60),kl=p=>{const t=p<=n-2?f+p:f+n-2+(p-n+2)*del,m=Math.min(1440,Math.round(t*60));return p2(Math.floor(m/60)%24)+':'+p2(m%60)};
  // Natten klokka stilles tilbake, finnes en time to ganger. Da kan den ha 120 minutter.
  const tak=+dayAt(k-1)-+dayAt(k)>864e5?120:60,L=T.map(([navn,o])=>{let s=0;return[navn,[0,...Array.from({length:n-1},(_,i)=>s+=Math.min(tak,o[f+i]||0))]]}).filter(x=>x[1].at(-1)>=1).sort((a,b)=>b[1].at(-1)-a[1].at(-1));if(L.length<2)return null;
  // Bare de som er blant de seks første en gang i løpet av dagen, er med.
  const med=new Set;for(let s=1;s<n;s++)for(const x of [...L].sort((a,b)=>b[1][s]-a[1][s]).slice(0,6))if(x[1][s]>0)med.add(x);const M=L.filter(x=>med.has(x)),h=Math.max(1,Math.ceil((n-1)/8)),merker=[];
  for(let s=0;s<n-1-(h>1?h/2:0);s+=h)merker.push([s,p2((f+s)%24),p2((f+s)%24)]);merker.push([n-1,k?kl(n-1).slice(0,2):'Now',k?kl(n-1).slice(0,2):'Now']);
  return{nr:key(dayAt(k))+'|'+id,N:M.map(x=>x[0]),V:M.map(x=>x[1]),n,maks:6,sek:Math.min(16,4+(n-1)*.9),vis:dur,aria:'Go to a time',tittel:p=>!k&&p>=n-1?'Now':kl(p),midt:()=>'',dato:p=>'at '+kl(p),merker};
}
function dagLop(k){
  const tom=(b,t)=>`<div class="lopf"><i>${ic('flag')}</i><div><b>${b}</b><span class="m">${t}</span></div></div>`;if(!kjentTime(k))return tom('No race for this day','The hours for each program weren’t tracked back then.');
  const D=dagLopData(k);if(!D)return tom('No race here yet','It takes at least two programs.');
  // Sto løpet på slutten, følger det med når klokka går. En ny dag begynner på slutten, så den spilles ikke av uten at du ber om det.
  const S=LOP.dag;if(S&&!S.kj&&S.D.nr===D.nr&&S.p>=S.D.n-1)S.p=D.n-1;
  return lopFelt('dag',D,{fart:false});
}
