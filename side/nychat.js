/* Når Codex ber om en ny chat: linjen på kortet og i samtalen, og bryteren i Settings. Tegnet av Team Idé, valgt av Mathias 29.12. (versjon A). Settes inn foran start.js av build.py.
   Kontrollen og åpningen ligger i program/src/aichat.js. Siden sender bare id-en til samtalen som ba, aldri saken eller mappen. */
let ncO=new Map,ncPaa=null;const ncGaar=new Set,ncHoy=new Map; // ncHoy: høyden på teksten da du trykket, så kortet ikke krymper når svaret er kortere
// Utfallene som vises: [tekst, knapp, hva den gjør, ikon]. Resten (barn, brukt, format, mappe) vises ikke.
const NCU={apnet:['Opened a new chat for #','See it','se','circle-check'],spill:['Not opened while you play','Open now','apne','gamepad-2'],kvote:['Not opened, your Codex limit is almost used','Open anyway','apne','gauge'],kvote_ukjent:['Not opened, couldn’t check the Codex limit','Try again','apne','gauge'],kvote_tom:['Not opened, your Codex limit is used up','','','gauge'],
 opptatt:['Not opened, two are already running','Open anyway','apne','hourglass'],dogn:['Not opened, six opened in a day','Open anyway','apne','clock'],tilgang:['Not opened, this chat has full access','','','lock'],tilgang_ukjent:['Not opened, couldn’t check its access','','','lock'],
 sak:['Not opened, # isn’t ready for Codex','See the issue','sak','git-branch'],feil:['Couldn’t open a new chat','Try again','apne','circle-x'],stopp:['Couldn’t open a new chat','Try again','apne','circle-x'],av:['Asked for a new chat for #','Open','apne','plus']};
const NCID=/^x[0-9a-f]{12}$/;
function ncTa(o){
  ncO=new Map(Object.entries(o.nyOkt&&typeof o.nyOkt==='object'?o.nyOkt:{}).filter(([id,x])=>NCID.test(id)&&x&&has(NCU,x.st)&&Number.isSafeInteger(x.nr)&&x.nr>0));if(typeof o.nyPaa==='boolean')ncPaa=o.nyPaa;
  // Den nye chatten ligger i samme prosjekt. Det vet vi før loggen er lest.
  for(const[id,x]of ncO)if(x.st==='apnet'&&NCID.test(x.id||'')&&!aiW2r(x.id)&&aiW2r(id))nyW.set(x.id,aiW2(id));
}
// Har du skrevet i samtalen etterpå, hører linjen til noe som er forbi.
const ncHer=(id,r=AINAA?.L.find(x=>x.id===id))=>{const x=ncO.get(id);return x&&!((r?.skrev||0)>x.t)?x:null};
function ncLinje(id,x,k){
  const[t,kn,gjor,i]=NCU[x.st],gaar=ncGaar.has(id),vis=gjor==='se'?NCID.test(x.id||''):gjor==='sak'||gjor==='apne'&&(x.kan||gaar),spill=gjor==='apne'&&ncSpill(),D={se:['acapne',x.id],sak:['acsak','matfelhau/app#'+x.nr],apne:['ncapne',id]}[gjor];
  return`<div class="ncl nc-${x.st}${k}">${ic(i)}<span>${t.replace('#','#'+x.nr)}</span>${kn&&vis?`<button data-do="${D[0]}" data-id="${esc(D[1])}"${gaar||spill?' disabled':''}${spill&&!gaar?' title="Close the game first"':''}>${gaar?`${aySpinn}Opening`:kn}</button>`:''}</div>`;
}
const ncKort=r=>{const x=ncHer(r.id,r),h=ncHoy.get(r.id);return x&&x.st!=='av'?ncLinje(r.id,x,'').replace('<span>',h?`<span style="min-height:${h}px">`:'<span>'):''};
// I samtalen står linjen rett under svaret som ba om det, i stedet for den tekniske linjen.
function ncBobler(S){
  const x=ncHer(acId);if(!x)return acBobler(S);
  const ER=new RegExp(`(^|\\n)MAYA new chat: #${x.nr} [^\\n]*$`);let i=S.findLastIndex(m=>m[0]==='c'&&ER.test(m[1]));const T=[...S];if(i>=0){const t=T[i][1].replace(ER,'').trimEnd();if(t)T[i]=[T[i][0],t,...T[i].slice(2)];else T.splice(i--,1)}else i=T.findLastIndex(m=>!(m[2]>x.t));
  return acBobler(T.slice(0,i+1))+ncLinje(acId,x,' ncs')+acBobler(T.slice(i+1));
}
const ncMor=id=>[...ncO].find(([,x])=>x.st==='apnet'&&x.id===id);
const ncFra=id=>{const m=ncMor(id),r=m&&AINAA?.L.find(x=>x.id===m[0]);return m?`<div class="ncl ncs">${ic('corner-down-right')}<span>From</span><button data-do="acapne" data-id="${m[0]}">${r?aiTit(r):'the chat that asked'}</button></div>`:''};
// Den nye chatten heter det Codex kalte jobben. Etter en omstart er det bare nummeret på saken som er kjent.
const ncTit=r=>{if(r.id[0]!=='x')return'';const m=ncMor(r.id);if(m?.[1].tittel)return String(m[1].tittel);const n=/^Read issue #1 and AGENTS\.md, then take issue #(\d+)\./.exec(r.hel||r.tit||'');return n?`Issue #${n[1]}`:''};
// Et spill bak et annet vindu teller også.
const ncSpill=()=>!!playing()||synlige().some(spillApent),ncTegn=()=>{acTegn();if(page==='ai')soft()};
async function ncApne(id){
  const x=ncO.get(id);if(!x||ncGaar.has(id)||ncSpill())return;{const e=[...document.querySelectorAll(':is(.ayk,.aprc) .ncl [data-do=ncapne]')].find(b=>b.dataset.id===id)?.closest('.ncl').querySelector('span');if(e)ncHoy.set(id,e.offsetHeight)}const videre=fmNeste(),sted=document.activeElement?.closest('#aich')?'#aich .ncl button':`:is(.ayk,.aprc)[data-ay="${id}"] .ncl button`;ncGaar.add(id);ncTegn();let s='feil';try{s=await desk.fs.writeFile('ainyapne:',id)}catch{}
  // Et svar som ble hentet før trykket, skal ikke legge seg over det nye.
  acSporK=++acKall;acHenter=false;acSist=0;await acHent();ncGaar.delete(id);ncTegn();videre(document.querySelector(sted));
  if(s==='brukt')say(`#${x.nr} already has a chat.`);else if(s==='spill')say('MAYA doesn’t open anything while a game is open.');else if(!has(NCU,s)&&s!=='opptatt')say('This can’t be opened from here any more.');
}
/* ---------- Settings ---------- */
let ncT=0;
async function ncHent(){if(Date.now()-ncT<3e3)return;ncT=Date.now();const f=ncPaa;try{const o=await acLes('aispor');if(typeof o.nyPaa==='boolean')ncPaa=o.nyPaa}catch{}if(f!==ncPaa&&page==='innstillinger'){const e=$('ncpaa');if(e){e.checked=!!ncPaa;e.disabled=ncPaa===null}}}
function ncInnst(row,sw){setTimeout(()=>{if(document.getElementById('ncpaa'))ncHent()},0);return row('Let Codex open new chats','When it finds a separate job. Never while you play, at most six a day',ncPaa===null?sw('ncpaa',false).replace('>',' disabled>'):sw('ncpaa',ncPaa),'ncpaa')}
document.addEventListener('change',async e=>{if(e.target.id!=='ncpaa')return;const v=e.target.checked;let s='feil';try{s=await desk.fs.writeFile('ainyvalg:',v?'1':'0')}catch{}if(s==='ok')ncPaa=v;else{say('That wasn’t saved. Try again.');const n=$('ncpaa');if(n)n.checked=!!ncPaa}});
const NCDO={ncapne:ncApne};
