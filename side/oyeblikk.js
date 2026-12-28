/* Game Market: utbyttet på mandag og et nytt nivå, som et lite øyeblikk. Settes inn etter spillere.js og utbytte.js av build.py. Bildene er i oyebilder.js. */
// store.mynt.sett={u: mandagen du sist fikk se, n: det høyeste nivået du har fått se}. Vises bare inne på Game Market, og hver ting bare én gang.
{const S=document.createElement('style');S.textContent=OYMERKE.map((b,i)=>`.oym.oym${i}.oym${i}{background-image:url(${b})}`).join('')+OYMYNT.map((b,i)=>`.oyc${i}{background-image:url(${b})}`).join('')+`.oys{background-image:url(${OYSCENE})}`;document.head.append(S)}
const oyMerke=(i,k='')=>`<i class="oym oym${i} ${k}" role="img" aria-label="${CNIVA[i][0]}"></i>`,oyNivaFor=v=>Math.max(0,CNIVA.findLastIndex(n=>v>=n[1]-1e-6));
const oyRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Det som er kommet siden sist, samlet for hver ting du eier.
function oyUtbytte(){
  const sist=store.mynt?.sett?.u||'',R=handler().filter(h=>utbRad(h)&&h[4].slice(1)>sist),G=new Map;for(const h of R){const x=G.get(h[1])||{g:h[1],n:0,c:0};x.n+=h[2];x.c+=h[5]??h[3];G.set(h[1],x)}
  const F=fiSiden(sist),M=[...new Set([...R.map(h=>h[4].slice(1)),...F.uker])].sort(),L=[...G.values(),...F.L.filter(x=>!x.lonn)].sort((a,b)=>b.c-a.c),lonn=F.L.find(x=>x.lonn);return{uker:M.length,siste:M.at(-1)||'',L,lonn,firma:F.L.length>0,sum:utbVist([...L,...(lonn?[lonn]:[])].map(x=>x.c))};
}
const oyKlar=()=>loaded&&!demo&&store.mynt&&page==='challenges'&&fane==='market'&&!document.hidden&&!playing()&&!$('dlg').open&&!document.querySelector('dialog[open]')&&!fnRed&&!inRed&&!$('smeny');
const oyTall=c=>(c<0?'−':'+')+utbTall(Math.abs(c));
let oyVent=false;
function oySjekk(){
  oyVent=false;if(!oyKlar())return;const s=store.mynt.sett,n=cnNiva(kurser());
  // Nivået du alt har når dette kommer, feires ikke.
  if(!s){store.mynt.sett={u:'',n};dirty=true}
  const m=store.mynt.sett,U=oyUtbytte();if(U.siste){m.u=U.siste;save();if(U.L.length&&utbVist(U.L.map(x=>x.c))>=.05)return oyVis(oyMandag(U),U.sum)}
  if(n>m.n){m.n=n;save();oyVis(oyNiva(n),0)}
}
const oyBe=()=>{if(!oyVent){oyVent=true;setTimeout(oySjekk,0)}};
function oyVis(h,sum){
  const D=$('dlg');D.innerHTML=h;D.showModal();D.querySelector('.oyk').focus({preventScroll:true});D.addEventListener('close',oyBe,{once:true});
  const e=D.querySelector('[data-oytall]');if(!e||oyRolig())return;const t0=performance.now(),steg=()=>{if(!e.isConnected)return;const f=Math.min(1,(performance.now()-t0)/1400),v=1-(1-f)**3;e.textContent=oyTall(f<1?sum*v:sum);if(f<1)requestAnimationFrame(steg)};steg();
}
function oyMandag(U){
  const T=[[12,.9,64,0],[30,.15,52,1],[43,.55,72,0],[54,0,50,1],[66,.35,66,0],[78,.75,54,1],[88,.2,60,0],[21,1.1,48,1],[60,1,46,0]],vis=U.L.slice(0,5);
  return`<div class="oyb" aria-labelledby="oyt"><div class="oytopp oys">${T.map(([x,t,b,k])=>`<i class="oyc oyc${k}" style="left:${x}%;width:${b}px;--t:${t}s;--v:${k?-300:260}deg" aria-hidden="true"></i>`).join('')}<div class="oyt" id="oyt"><span>${U.uker>1?`${U.sum<0?'In':U.firma?'Earned in':'Dividends,'} ${fl(U.uker,'week')}`:U.sum<0?'This week':U.firma?'Earned this week':'Dividends this week'}</span><b data-oytall aria-label="${oyTall(U.sum)} coins">${oyTall(U.sum)}</b></div></div>
  <div class="oyi">${vis.map(x=>`<div class="oyr">${x.b?mkIko(x.b.g):cnIko(x.g)}<b class="el">${esc(x.b?fiNavn(x.b):cnNavn(x.g))}</b><span>${x.n>0?`${utbAnt(x.n)} more`:''}</span><strong>+${utbTall(x.c)}</strong></div>`).join('')}${U.L.length>5?`<div class="oyr"><i></i><b>${U.L.length-5} more</b><span></span><strong>+${utbTall(utbVist(U.L.slice(5).map(x=>x.c)))}</strong></div>`:''}${U.lonn?`<div class="oyr"><span class="app oylo">${ic('users')}</span><b>Pay to your team</b><span></span><strong class="ned">−${utbTall(-U.lonn.c)}</strong></div>`:''}<button class="bt bk stor oyk" data-do="close">Done</button></div></div>`;
}
// Bitene er like hver gang, og står der de skal når bevegelse er slått av.
function oyNiva(n){
  const F=['#ffd36b','#ff7fae','#7fe0ff','#8dffb0','#ffffff'],r=i=>bkKast('oy'+i),B=Array.from({length:46},(_,i)=>{const v=r(i)*Math.PI*2,d=.55+r(i+99)*.6;return`<i class="oyf" style="--x:${nf2(Math.cos(v)*d*46)};--y:${nf2(Math.sin(v)*d*44)};--r:${Math.round(r(i+199)*720-360)}deg;--f:${F[i%5]};--t:${nf2(r(i+299)*.25)}s"></i>`}).join('');
  return`<div class="oyb" aria-labelledby="oyt"><div class="oytopp oyn" style="--n:${CNIVA[n][4]}"><u></u>${B}${oyMerke(n,'stor')}</div><div class="oyi oym0m"><h2 id="oyt">${CNIVA[n][0]}</h2><p>${nf(CNIVA[n][1])} coins</p><div class="oyl">${CNIVA.map((x,i)=>`<div class="${i===n?'na':i>n?'igjen':''}">${oyMerke(i)}<s>${x[0]}</s></div>`).join('')}</div><button class="bt bk stor oyk" data-do="close">Done</button></div></div>`;
}
