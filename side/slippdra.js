/* Up next: dra adressen til et spill fra Steam inn på siden, eller lim den inn i Add a game. Er spillet ute, går det i køen, ellers følger du det. Settes inn foran start.js av build.py. */
let sdEgen=false; // det som dras, kommer fra MAYA selv
const sdHer=()=>page==='spill'&&!sideNavn&&spillFane()==='ko',sdFelt=()=>$('dlg').open?$('kn')||$('fos'):null;
// Id-en i adressen, '' når det er en annen side på Steam, og null når det ikke er Steam.
function sdId(t){let u;try{u=new URL(t)}catch{return null}return/^https?:$/.test(u.protocol)&&u.hostname==='store.steampowered.com'?/^\/(?:agecheck\/)?app\/(\d{1,10})(?:\/|$)/.exec(u.pathname)?.[1]||'':null}
async function sdHent(t,maal={}){
  const st=store,id=sdId(t);if(id===null)return say('Only addresses from store.steampowered.com work here.');if(!id)return say('That isn’t the page of a game.');if(venterPåFil())return;
  const har=bibliotek().find(x=>x.k.some(e=>e.b==='Steam'&&e.id===id));if(har)return leggIKo(har.n,maal);if(!own)return say('Available in the app on your PC.');
  say('Getting the game from Steam…');let r;try{r=JSON.parse(await desk.fs.readFile('slippsok:https://store.steampowered.com/app/'+id,'utf8'))[0]}catch{if(st!==store||!loaded)return;return say('Steam didn’t answer. Try again in a moment.')}
  if(st!==store||!loaded)return;if(!r?.n||!DATO.test(r.d))return say('That isn’t the page of a game.');if(venterPåFil())return;sdInn(r,id,maal);
}
// Er spillet ute, går det i køen. Ellers følger du det.
const sdInn=(r,id,maal)=>r.d.length===10&&until(r.d)<=0?leggIKo(r.n,{...maal,s:id}):leggSlipp({n:r.n,q:r.q||'',s:id,d:r.d});
const sdBort=()=>$('sdslipp')?.remove(),sdLenke=e=>!sdEgen&&!!e.dataTransfer?.types.includes('text/uri-list')&&!e.dataTransfer.types.includes('Files')&&sdHer();
document.addEventListener('dragstart',()=>sdEgen=true,true);document.addEventListener('dragend',()=>sdEgen=false,true);
document.addEventListener('dragover',e=>{
  if(!sdLenke(e))return;if($('dlg').open){if(sdFelt()&&e.target!==sdFelt())e.preventDefault();return}e.preventDefault();e.dataTransfer.dropEffect=/link/i.test(e.dataTransfer.effectAllowed)?'link':'copy';if($('sdslipp'))return;
  const r=document.getElementById('main').getBoundingClientRect(),d=document.createElement('div');d.id='sdslipp';d.style.cssText=`left:${r.left+12}px;top:${Math.max(0,r.top)+12}px;width:${r.width-24}px;height:${Math.min(innerHeight,r.bottom)-Math.max(0,r.top)-24}px`;d.innerHTML=`${ic('link')}<b>Drop it to add the game</b>`;document.body.append(d);
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)sdBort()});addEventListener('blur',sdBort);
document.addEventListener('drop',e=>{
  sdBort();if(!sdLenke(e))return;const f=sdFelt();if($('dlg').open&&(!f||e.target===f))return;e.preventDefault();const t=e.dataTransfer.getData('text/uri-list').split(/\r?\n/).find(l=>l&&l[0]!=='#')||'';
  if(f){f.value=t;f.dispatchEvent(new Event('input',{bubbles:true}));f.focus()}else sdHent(t);
});
