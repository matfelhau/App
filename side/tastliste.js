/* Settings, General, Keyboard: alle tastene på ett sted (he-taster, A). Settes inn foran start.js av build.py. */
// Valgene er de samme som står i General (TASTER) og i Recording settings (OQTAST, OQOKT og OQBILDE), og lagres på samme måte. De faste tastene har ingen knapp.
const TSLIST={
  tast:{n:()=>`Save the last ${oqSekN()}`,L:OQTAST,v:()=>oq().tast||OQTAST[0][0],paa:oqPaa,av:'Recording is off',sett:k=>oqSett({tast:k})},
  okttast:{n:()=>'Start and stop a session',L:OQOKT,v:()=>oq().okttast??OQOKT[0][0],paa:oqPaa,av:'Recording is off',sett:k=>oqSett({okttast:k})},
  bildetast:{n:()=>'Take a screenshot',L:OQBILDE,v:()=>oq().bildetast||OQBILDE[0][0],paa:()=>!!oq().bilde,av:'Screenshots are off',sett:k=>oqSett({bildetast:k})}};
const tslSettTast=o=>{if(venterPåFil())return draw();Object.assign(store,o);save();draw();settTast()};
// Eldre utgaver av programmet sier bare at en av tastene er tatt. Da står det på den første, som før.
const tslTatt=k=>{const f=OQ?.tastFeil;return Array.isArray(f)?f.includes(k):!!f&&k==='tast'};
const tslKbd=t=>{const D=t.split(/ \+ | (?=\S)/).filter(Boolean);return`<span class="tslk">${D.map(x=>`<kbd>${esc(x)}</kbd>`).join('')}</span>`};
const TSLUTEN='<span class="tslk m">No keys</span>';
function tslRad(n,s,taster,knapp=''){return`<div class="row tslr"><div><b>${esc(n)}</b>${s?`<p class="m">${esc(s)}</p>`:''}</div><div class="ctl">${taster}<span class="tslb">${knapp}</span></div></div>`}
const tslEndre=(k,n)=>`<button class="bt" data-do="tslendre" data-id="${k}" aria-haspopup="menu" aria-label="Change, ${esc(n)}">Change</button>`;
function tslRader(){
  const hode=t=>`<h3 class="tslh" data-alltid>${t}</h3>`,TATT='Taken by another program. Pick another one',t=tasten();
  const spill=Object.entries(TSLIST).map(([k,x])=>{const n=x.n(),v=x.v(),paa=x.paa();return tslRad(n,paa?v&&tslTatt(k)?TATT:'':x.av,v?tslKbd(oqTast(x.L,v)):TSLUTEN,paa?tslEndre(k,n):`<button class="bt" data-do="idel" data-id="Games" aria-label="Open Games, ${esc(n)}">Open</button>`)});
  const faner=store.faner!==false,sang=store.musikk!==false&&t!=='Control+Space',F=[['Search','/'],...(tlkKan()?[['Speak to Maya','Ctrl + M']]:[]),...(faner?[['New tab','Ctrl + T'],['Close the tab','Ctrl + W'],['Next tab','Ctrl + Tab']]:[]),['Back','Alt + Left'],['Forward','Alt + Right'],...(sang?[['Pause the song','Ctrl + Space']]:[]),...(store.musikk!==false?[['Previous song','Ctrl + Left'],['Next song','Ctrl + Right']]:[]),['Something looks wrong','Ctrl + Shift + B']];
  return[hode('While you play'),...spill,hode('Anywhere in Windows'),tslRad('Open the small window',t?tastFeil?TATT:store.tastspill?'Also while you play':'Not while you play':'',t?tslKbd(TASTER.find(x=>x[0]===t)?.[1]||t):TSLUTEN,tslEndre('vindu','Open the small window')),hode('In MAYA'),...F.map(([n,k])=>tslRad(n,'',tslKbd(k)))];
}
const TSLDO={tslendre:k=>{
  const b=document.querySelector(`[data-do=tslendre][data-id="${k}"]`),r=b?.getBoundingClientRect(),x=TSLIST[k];if(!r)return;const igjen=f=>()=>{f();document.querySelector(`[data-do=tslendre][data-id="${k}"]`)?.focus({preventScroll:true})};
  const V=x?x.L.map(([v,n])=>['',n,igjen(()=>x.sett(v)),{valgt:v===x.v()}]):[...TASTER.map(([v,n])=>['',n.replaceAll(' ',' + '),igjen(()=>tslSettTast({tast:v})),{valgt:v===tasten()}]),['','No keys',igjen(()=>tslSettTast({tast:''})),{valgt:!tasten()}],...(tasten()?[null,['','Also while I play',igjen(()=>tslSettTast({tastspill:!store.tastspill})),{paa:!!store.tastspill}]]:[])];
  meny(V,r.right-210,r.bottom+5)}};
