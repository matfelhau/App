/* Teamene som jobber på MAYA i skyen, under Now på AI-siden. De ligger ikke på PC-en, så dette er bare det de selv har skrevet i en åpen fil på GitHub. Settes inn foran start.js av build.py. */
// store.skyteam er bryteren i Settings. Uten valg er den på hos den som hadde MAYA før den kom, eller har lageret til MAYA på PC-en, og av for alle andre. Et team som ikke har skrevet på halvannen time, vises aldri som i arbeid.
const ATREP='matfelhau/app',ATGML=54e5,ATST={working:['ay-jobb','Working'],waiting:['ay-vent','Waiting'],idle:['ay-stopp','Finished']};let ATL=null,atHenter=false,atT=0,atFeil='';
const ATFRA='2026-12-28',atPaa=()=>typeof store.skyteam==='boolean'?store.skyteam:Object.keys(store.days).some(k=>k<ATFRA)||(SKR||[]).some(x=>x[1].toLowerCase()===ATREP),atMed=()=>own&&!demo&&atPaa();
const atInnst=(row,sw)=>row('MAYA teams in the cloud','',sw('skyteam',atPaa()),'skyteam');
async function atHent(){
  if(atHenter||page!=='ai'||aiFane!=='ainaa'||document.hidden||playing()&&!document.hasFocus()||Date.now()-atT<(atFeil?6e4:3e5)||!own||demo)return;atHenter=true;atT=Date.now();
  try{if(store.skyteam===undefined&&!atPaa()&&!SKR)await skRep();if(!atMed())return;const o=JSON.parse(await desk.fs.readFile('aiteam:'));atFeil=o?'':'spill';if(Array.isArray(o?.L)){ATL=o.L.filter(x=>Array.isArray(x)&&has(ATST,x[1])&&x[3]>0);}}catch{atFeil='nett'}finally{atHenter=false;if(page==='ai'&&atMed())soft()}
}
function atDel(){
  if(!own||demo)return'';setTimeout(atHent);if(!atMed())return'';if(!ATL?.length)return`<section class="aitm">${hdr('MAYA teams in the cloud','')}<p class="m" role="status">${atFeil==='nett'?'MAYA couldn’t reach the list. It tries again in a minute.':atFeil?'The list comes when your game is in the background.':ATL?'No team has written anything yet.':'Finding the teams …'}</p></section>`;const gml=x=>x[1]!=='idle'&&Date.now()-x[3]>ATGML,R=x=>gml(x)?1.5:['working','waiting','idle'].indexOf(x[1]);
  const L=[...ATL].sort((a,b)=>R(a)-R(b)),n=ATL.filter(x=>x[1]==='working'&&!gml(x)).length;
  return`<section class="aitm">${hdr('MAYA teams in the cloud',n?`${n} working now`:'')}<ul>${L.map(x=>{const g=gml(x),[k,t]=ATST[x[1]];return`<li><b>${esc(x[0])}</b><span class="el" title="${esc(x[2])}">${esc(x[2])}</span>${g?`<span class="m">Last seen ${aySiden(x[3])}</span>`:`<span class="ayp ${k}">${x[1]==='working'?aySpinn:x[1]==='idle'?ic('check'):''}${t}</span>`}</li>`}).join('')}</ul></section>`;
}
