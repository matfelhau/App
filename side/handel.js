/* Game Market: Trade, det samme feltet på spill, programmer og fond. I coins kan du kjøpe deler av en andel. Settes inn foran start.js av build.py. */
// hnC er coins og hnS er andeler. hnDelv er knappen som er trykket (25 %, 50 % eller alt), og hnG det som er til salgs på siden nå.
let hnVis='c',hnC=50,antall=1,hnDelv=0,hnG='';
try{if(localStorage.getItem('altmulig-handel')==='s')hnVis='s'}catch{}
const hnNull=()=>{hnC=50;antall=1;hnDelv=0};
// Når du bytter spill, blir beløpet du skrev, stående.
const hnBytt=()=>{const c=hnDelv?50:hnC;hnNull();hnC=c};
// Stegene følger beløpet, så det går like fort med hundre som med hundre tusen.
const hnSteg=v=>v<200?10:v<1000?50:10**Math.floor(Math.log10(v)-1)*5;
const hnCoins=()=>hnDelv?Math.floor(ubrukt()*hnDelv*100)/100:hnC,hnAndeler=(p,c=hnCoins())=>Math.floor(c/p*1e6)/1e6;
// Hvor mange andeler et salg blir. Er beløpet større enn det du har, selges alt, så det aldri ligger igjen en liten bit.
function hnSalg(g,p){const har=eier(g);if(!har)return 0;if(hnVis==='c'){const c=hnCoins();return c>=har*p-.05?har:hnAndeler(p,c)}return antall<har-1e-9?antall:antall-har<1?har:0}
function hnDel(K,g){
  hnG=g;const p=naa(K,g),U=ubrukt(),har=eier(g),c=hnVis==='c',b=c?hnCoins():antall*p,dyr=b>U+1e-6||!(b>0),maks=Math.floor(U/p+1e-9),sel=gmsSalg(g,p),tjent=har?har*p-kostnad(g):0,rad=(a,x)=>`<div class="tr"><span>${a}</span><b>${x}</b></div>`,ord=c?['Fewer coins','More coins','Ten coins is the least you can trade']:['Fewer shares','More shares','One share is the least you can trade'],minst=c?b<=10:antall<2;
  const del=[[.25,'25%'],[.5,'50%'],[1,'Max']].map(([d,t])=>{const n=Math.floor(U*d/p+1e-9),ok=har>0||(c?U*d>=.01:n>0);return`<button class="bt" data-do="mdel" data-id="${d}" aria-pressed="${ok&&hnDelv===d}" ${ok?'':'disabled'}>${t}</button>`}).join('');
  return`${hdr('Trade','',`<div class="ss" role="group" aria-label="Trade in">${[['c','Coins'],['s','Shares']].map(([k,t])=>`<button data-do="hnvis" data-id="${k}" aria-pressed="${hnVis===k}">${t}</button>`).join('')}</div>`)}<div class="stk"><button data-do="mant" data-id="-1" aria-label="${ord[0]}" ${minst?sperret(ord[0],ord[2]):''}>−</button><b role="status">${c?b<1e4&&b%1>.004?`${ett(b)} coins`:mtFl(b):fl(antall,'share')}</b><button data-do="mant" data-id="1" aria-label="${ord[1]}">+</button></div><div class="kjdel vk" role="group" aria-label="Part of your coins">${del}</div>`+
    `${c?rad('You get',krAnt(hnAndeler(p,b))):rad('Total',ett(b)+' coins')}${rad('You own',har?`${krAnt(har)}, worth ${ettStor(har*p)}`:'None')}${rad('Left after',dyr?`<span class="ned">${!c&&maks?`You can afford ${nf(maks)}`:'Not enough coins'}</span>`:`${ettStor(U-b)} coins`)}`+
    `<div class="kjs"><button class="bt kjop" data-do="mkjop" ${dyr?sperret('Buy',!c&&maks?`You can afford ${nf(maks)}`:'You don’t have that many coins'):''}>Buy</button><button class="bt selg" data-do="mselg" ${sel?'':sperret('Sell',har?`You only have ${c?`${ettStor(har*p)} coins of it`:krAnt(har)}`:'You don’t own any shares in this one yet')}>${har&&sel===har?'Sell all':sel&&hnDelv?`Sell ${inTall(sel)}`:'Sell'}</button></div>${har?rad('Since you bought',`<span class="${tjent>=.05?'opp':tjent<=-.05?'ned':''}">${tjent>=.05?'+':tjent<=-.05?'−':''}${ettStor(Math.abs(tjent))} coins</span>`):''}`;
}
const ettStor=v=>Math.abs(v)<1e4?ett(v):mtal(v),hnPris=()=>nf(store.market.at(-1)[3],2);
// Det andre trykket i et dobbelttrykk er ikke en handel til.
const dobbelt=()=>globalThis.event?.detail>1;
// Holdes Enter inne, trykkes knappen igjen og igjen. Bare det første trykket er en handel.
document.addEventListener('keydown',e=>{if(e.repeat&&e.target.closest?.('[data-do=mkjop],[data-do=mselg],[data-do=fikjop],[data-do=fiopp],[data-do=fihk],[data-do=fiselg],[data-do=fiansett],[data-do=fislutt],[data-do=bnkta],[data-do=bnkbetal]'))e.preventDefault()},true);
const HNDO={hnvis:k=>{hnVis=k;hnDelv=0;bsHusk('handel',k);draw()},mdel:d=>{hnDelv=+d;if(hnVis==='s')antall=Math.max(1,Math.floor(ubrukt()*d/naa(kurser(),hnG)+1e-9));draw()},
  mant:d=>{if(hnVis==='s'){hnDelv=0;antall=Math.max(1,antall+ +d)}else{const c=hnCoins(),s=hnSteg(+d<0?c-.01:c);hnDelv=0;hnC=Math.max(10,+d<0?Math.ceil(c/s-1-1e-9)*s:Math.floor(c/s+1+1e-9)*s)}draw()},
  mkjop:()=>{if(dobbelt()||klStopp())return;const g=hnG,K=kurser(),p=bsPris(K,g),n=hnVis==='c'?Math.min(hnAndeler(p),Math.floor(ubrukt()/p*1e6)/1e6):antall;if(handle(g,n,K)){hnNull();say(`Bought ${krAnt(n)} of ${cnNavn(g)} at ${hnPris()} coins.`)}else say('You don’t have enough coins for that.');draw()},
  mselg:()=>{if(dobbelt()||klStopp())return;const g=hnG,K=kurser(),n=gmsSalg(g,bsPris(K,g));if(n&&handle(g,-n,K)){hnNull();say(`Sold ${krAnt(n)} of ${cnNavn(g)} at ${hnPris()} coins.`)}else say('You don’t own that many shares.');draw()}};
