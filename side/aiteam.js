/* Teamene som jobber på MAYA i skyen, under Now på AI-siden. De ligger ikke på PC-en, så dette er bare det de selv har skrevet i en åpen fil på GitHub. Settes inn foran start.js av build.py. */
// store.skyteam er bryteren i Settings. Uten valg er den på hos den som hadde MAYA før den kom, eller har lageret til MAYA på PC-en, og av for alle andre. Et team som ikke har skrevet på halvannen time, vises aldri som i arbeid.
const ATREP='matfelhau/app',ATGML=54e5,ATST={working:['ay-jobb','Working'],waiting:['ay-vent','Waiting'],idle:['ay-stopp','Finished']};let ATL=null,atHenter=false,atT=0,atFeil='',atValg='',atOpp=0,atJobb=[],atJobbT=0;
const ATFRA='2026-12-28',atPaa=()=>typeof store.skyteam==='boolean'?store.skyteam:Object.keys(store.days).some(k=>k<ATFRA)||(SKR||[]).some(x=>x[1].toLowerCase()===ATREP),atMed=()=>own&&!demo&&atPaa();
const atInnst=(row,sw)=>row('Cloud teams','Show them on the AI page',sw('skyteam',atPaa()),'skyteam');
// Når klokken stilles tilbake, er oppslag fra fremtiden ikke lenger ferske.
const atFersk=(nå,t,grense)=>t>0&&t<=nå&&nå-t<grense;
// Om et team venter på svaret ditt, og hva det spør om: det samme på For you, Team, Chats og prosjektkortet. Noe du kan prøve, stopper ikke teamet, så det teller ikke.
const atVenter=(x,nå=Date.now())=>{const S=(x[4]?.sp||[]).filter(s=>s[3]>0&&nå-s[3]<FDGML&&s[3]-nå<36e5),s=S.filter(s=>s[0]!=='try').sort((a,b)=>b[3]-a[3])[0];return s?{t:s[1],naar:s[3],s:s[2]}:!S.length&&atFersk(nå,x[4]?.du,ATGML)?{t:x[2],naar:x[4].du}:null};
async function atHent(){
  if(atHenter||page!=='ai'||roBorte()||playing()&&!document.hasFocus()||atFersk(Date.now(),atT,atFeil?6e4:3e5)||!own||demo)return;atHenter=true;atT=Date.now();
  try{if(store.skyteam===undefined&&!atPaa()&&!SKR)await skRep();if(!atMed())return;const o=JSON.parse(await desk.fs.readFile('aiteam:'));atFeil=o?'':'spill';if(Array.isArray(o?.L)){atTa(o);sistGjem('teamene',{L:o.L,opp:o.opp,J:o.J,jopp:o.jopp})}}catch{atFeil='nett'}finally{atHenter=false;if(page==='ai'&&atMed())soft()}
}
function atTa(o){ATL=o.L.filter(x=>Array.isArray(x)&&has(ATST,x[1])&&x[3]>0);atOpp=o.opp||0;atJobb=(Array.isArray(o.J)?o.J:[]).filter(x=>Array.isArray(x)&&typeof x[0]==='string');atJobbT=+o.jopp||0}
// Oppgavene som går av seg selv i skyen, under Scheduled. Neste gang regnes ut herfra når listen er fersk nok til at det stemmer.
roNaar(atHent);
const atJobber=()=>{if(!own||demo)return[];setTimeout(atHent);return atMed()?atJobb:[]},atOfte=m=>!m?'':m%10080===0?m===10080?'Every week':`Every ${m/10080} weeks`:m%1440===0?m===1440?'Every day':`Every ${m/1440} days`:m%60===0?m===60?'Every hour':`Every ${m/60} hours`:`Every ${m} min`;
function atSkyliste(){
  const nå=Date.now(),J=atJobber();if(!J.length)return'';const fersk=atFersk(nå,atJobbT,108e5),neste=([,m,,n,paa])=>{if(!paa||!n||!fersk)return 0;while(m&&n<=nå)n+=m*6e4;return n>nå?n:0};
  return`<h3 class="ayzs">${ic('cloud')}In the cloud</h3><ul>${[...J].sort((a,b)=>b[4]-a[4]||(neste(a)||1/0)-(neste(b)||1/0)).map(j=>{const n=neste(j);return`<li>${ayLogo('c')}<div><b class="el">${esc(j[0])}</b><small class="el">${[atOfte(j[1]),n?`next ${dag2(n)}${klok(n)}`:''].filter(Boolean).join(', ')}</small></div><time>${j[2]?aySiden(j[2]):'Not run yet'}</time>${j[4]?'':ayPil('lagt','Off')}</li>`}).join('')}</ul>`;
}
function atDel(){
  if(!own||demo)return'';setTimeout(atHent);if(!atMed())return'';if(!ATL?.length)return`<section class="aitm">${hdr('MAYA teams in the cloud','')}<p class="m" role="status">${atFeil==='nett'?'MAYA couldn’t reach the list. It tries again in a minute.':atFeil?'The list comes when your game is in the background.':ATL?'No team has written anything yet.':'Finding the teams…'}</p></section>`;const nå=Date.now(),gml=x=>x[1]!=='idle'&&(x[3]>nå||nå-x[3]>ATGML),du=x=>atVenter(x,nå),R=x=>du(x)?0:gml(x)?2:x[1]==='working'?1:x[1]==='waiting'?3:4;
  const L=[...ATL].sort((a,b)=>R(a)-R(b)),n=ATL.filter(x=>x[1]==='working'&&!gml(x)).length,V=L.find(x=>x[0]===atValg)||L[0],kl=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),når=t=>(key(t)===key(nå)?'':new Date(t).toLocaleDateString('en-GB',{weekday:'short'})+' ')+kl(t);
  const tegn=x=>gml(x)?`<i style="--k:var(--mut)" role="img" aria-label="Last seen">${ic('clock')}</i>`:`<i class="${ATST[x[1]][0]}" role="img" aria-label="${ATST[x[1]][1]}">${x[1]==='working'?aySpinn:ic(x[1]==='waiting'?'clock':'check')}</i>`;
  const rad=x=>`<button data-do="atvelg" data-id="${esc(x[0])}" aria-pressed="${x===V}">${tegn(x)}<b>${esc(x[0])}</b><span class="el">${esc(du(x)?.t||x[2])}</span>${du(x)?'<span class="ztu">Waiting for you</span>':gml(x)?`<span class="m">Last seen ${aySiden(x[3])}</span>`:''}</button>`;
  // So far er det som er levert, én rad for hver oppgave. At en oppgave ble startet, er ikke en egen rad, for den så ut som noe som ikke ble ferdig. Det som pågår nå, står øverst.
  const mer=x=>{const{neste='',v='',L:F=[]}=x[4]||{},[k,t]=ATST[x[1]],T=F.filter(r=>r[0]!=='working').map(r=>`<li class="atok"><i role="img" aria-label="Delivered">${ic('check')}</i><span>${esc(r[1])}</span><time>${når(r[2])}</time></li>`).join('');
    return`<div class="ztd"><div class="zth"><h3>${esc(x[0])}</h3>${gml(x)?'':`<span class="ayp ${k}">${x[1]==='working'?aySpinn:x[1]==='idle'?ic('check'):''}${t}</span>`}${v?`<span class="ztv">For ${esc(v)}</span>`:''}</div><p class="ztn">${esc(x[2])}</p><p class="zts">${gml(x)?'Last seen ':''}${aySiden(x[3])}</p>${du(x)?`<p class="zty">${ic('message-circle')}Waiting for your answer<span>${aySiden(du(x).naar)}</span></p>${du(x).t===x[2]?'':`<p>${esc(du(x).t)}</p>`}`:''}${neste?`<h4>Next</h4><p>${esc(neste)}</p>`:''}${T?`<h4>So far</h4><ul class="atl">${T}</ul>`:''}</div>`};
  return`<section class="aitm">${hdr('MAYA teams in the cloud',[n?`${n} working now`:'',atOpp?`${n?'u':'U'}pdated ${når(atOpp)}`:''].filter(Boolean).join(', '))}<div class="ztm" style="--n:${L.length}">${L.map(x=>rad(x)+(x===V?mer(x):'')).join('')}</div></section>`;
}
const ATDO={atvelg:n=>{atValg=n;draw();document.querySelector('.ztm button[aria-pressed=true]')?.focus({preventScroll:true})}};
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.ztm>button'),r={ArrowDown:1,ArrowUp:-1}[e.key];if(!b||!r)return;e.preventDefault();const L=[...document.querySelectorAll('.ztm>button')],n=L[L.indexOf(b)+r];if(n){n.click();document.querySelector('.ztm button[aria-pressed=true]')?.scrollIntoView({block:'nearest'})}});
