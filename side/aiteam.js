/* Teamene som jobber på MAYA i skyen, under Now på AI-siden. De ligger ikke på PC-en, så dette er bare det de selv har skrevet i en åpen fil på GitHub. Settes inn foran start.js av build.py. */
// Vises bare når lageret til MAYA er et av prosjektene på PC-en. Et team som ikke har skrevet på halvannen time, vises aldri som i arbeid.
const ATREP='matfelhau/app',ATGML=54e5,ATST={working:['ay-jobb','Working'],waiting:['ay-vent','Waiting'],idle:['ay-stopp','Finished']};let ATL=null,atHenter=false,atT=0;
const atMed=()=>own&&!demo&&(SKR||[]).some(x=>x[1].toLowerCase()===ATREP);
async function atHent(){
  if(atHenter||page!=='ai'||aiFane!=='ainaa'||document.hidden||playing()||Date.now()-atT<3e5||!own||demo)return;atHenter=true;atT=Date.now();
  try{if(!SKR)await skRep();if(!atMed())return;const o=JSON.parse(await desk.fs.readFile('aiteam:'));if(Array.isArray(o?.L)){ATL=o.L.filter(x=>Array.isArray(x)&&has(ATST,x[1])&&x[3]>0);if(page==='ai')soft()}}catch{}finally{atHenter=false}
}
function atDel(){
  if(!own||demo)return'';setTimeout(atHent);if(!ATL?.length||!atMed())return'';const gml=x=>x[1]!=='idle'&&Date.now()-x[3]>ATGML,R=x=>gml(x)?1.5:['working','waiting','idle'].indexOf(x[1]);
  const L=[...ATL].sort((a,b)=>R(a)-R(b)),n=ATL.filter(x=>x[1]==='working'&&!gml(x)).length;
  return`<section class="aitm">${hdr('MAYA teams in the cloud',n?`${n} working now`:'')}<ul>${L.map(x=>{const g=gml(x),[k,t]=ATST[x[1]];return`<li><b>${esc(x[0])}</b><span class="el" title="${esc(x[2])}">${esc(x[2])}</span>${g?`<span class="m">Last seen ${aySiden(x[3])}</span>`:`<span class="ayp ${k}">${x[1]==='working'?aySpinn:x[1]==='idle'?ic('check'):''}${t}</span>`}</li>`}).join('')}</ul></section>`;
}
