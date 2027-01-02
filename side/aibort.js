/* Skjule et prosjekt i MAYA, eller legge mappen i papirkurven i Windows. Settes inn foran start.js av build.py. */
// store.aibort={prosjekt: når}. Det skjuler bare. Timene, øktene og mappen er der fortsatt, og en økt som jobber eller venter på deg, vises likevel.
const aiBorte=w=>has(store.aibort||{},w||''),aiSkjult=r=>aiBorte(aiW2(r.id))&&!['vent','jobb'].includes(aiKol(r));
function renskAibort(s){if(s.aibort===undefined)return;if(!loggObj(s.aibort)){delete s.aibort;return}for(const w in s.aibort)if(!Number.isFinite(s.aibort[w]))delete s.aibort[w]}
// MAYA og mappen er ett prosjekt, så de skjules og hentes tilbake sammen.
function aiTaBort(w,paa=true){const B={...store.aibort};for(const x of w!==APRMAYA&&aprErMaya(w)?[w,APRMAYA]:[w])if(paa)B[x]=Date.now();else delete B[x];if(Object.keys(B).length)store.aibort=B;else delete store.aibort;save()}
const apbFjern=w=>aprSkjul(w);
const apbStr=b=>b<1e6?`${nf(Math.max(1,Math.round(b/1e3)))} KB`:b<1e9?`${nf(Math.round(b/1e6))} MB`:`${(b/1e9).toFixed(1)} GB`;
const APBNEI={borte:'The folder isn’t there any more.',lenke:'This is a shortcut to another folder. MAYA only deletes the folder itself.',vern:'This folder belongs to Windows or MAYA, or has your own folders in it. MAYA never deletes it.',arbeidstre:'This is a work tree of another project. Git has to remove it.',flere:'There are more projects inside this folder.',koblet:'Another folder on this PC is a work tree of this project and stops working without it. Git has to remove that one first.',ulest:'MAYA couldn’t look through the whole folder, so it can’t tell if there are other projects inside. You can delete it in Windows.',bruk:'A chat is open here, or worked here in the last ten minutes. Close it and try again.',gammel:'Something changed in the folder. Look at it again before you delete it.',kurv:'Windows couldn’t move it to the Recycle Bin, so it is still there. A program may be using it.',feil:'MAYA couldn’t read the folder. Try again in a moment.'};
// Det som bare finnes i denne mappen. null er at git ikke svarte, og da sier vi det.
function apbGit(g){
  if(!g)return['help','This folder doesn’t use git, so MAYA can’t tell if there is a copy anywhere else.'];if(['upushet','endret','lagt','nsett'].some(k=>g[k]===null))return['triangle-alert','MAYA couldn’t ask git if everything is on GitHub. Check it before you delete.'];
  const L=[g.upushet?`${fl(g.upushet,'commit')} not pushed`:'',g.endret?`${fl(g.endret,'file')} with changes that are not committed`:'',g.lagt?`${fl(g.lagt,'stash','stashes')}`:'',g.nsett?`${fl(g.nsett,'file or folder','files or folders')} that git ignores (${g.sett.map(esc).join(', ')}${g.nsett>g.sett.length?' and more':''})`:''].filter(Boolean);if(!g.ute&&!L.length)return['triangle-alert','This project is only on this PC.'];return L.length?['triangle-alert',`Only in this folder: ${ramse(L)}.`]:['check','Everything is pushed, as far as git on this PC knows.'];
}
let apbNr=0;
async function apbSlett(p){
  const nr=++apbNr,id=aiProOkt(p),D=$('dlg'),vis=(h,knapp='')=>{D.innerHTML=`<div class="f apb"><h2>Delete ${esc(p.w)}?</h2>${h}${knapp?`<div class="end"><button type="button" class="bt" data-do="close" autofocus>Cancel</button>${knapp}</div>`:''}${kryss}</div>`;if(!D.open)D.showModal();D.querySelector('[data-do=close]').focus()},her=()=>nr===apbNr&&D.open&&D.querySelector('.apb');
  const nei=(k,sti)=>{vis(`${sti?`<p class="apbs">${esc(sti)}</p>`:''}<p role="alert">${APBNEI[has(APBNEI,k)?k:'feil']}</p>`,k==='borte'?`<button type="button" class="bt bk" id="apbf">Hide it</button>`:'');if($('apbf'))$('apbf').onclick=()=>{D.close();apbFjern(p.w)}};
  vis('<p class="m" role="status">Looking through the folder…</p>');let r;try{r=JSON.parse(await desk.fs.readFile('prosjektslett:'+id))}catch{r={nei:'feil'}}if(!her())return;if(r.nei)return nei(r.nei,r.sti);
  const[i,g]=apbGit(r.git);vis(`<p class="apbs">${esc(r.sti)}</p><p><b>${r.mer?'More than ':''}${fl(r.n,'file')}</b>, ${apbStr(r.b)}</p><p class="apbg ${i==='triangle-alert'?'obs':''}">${ic(i)}<span>${g}</span></p><p class="m">It goes to the Recycle Bin in Windows. The logs of Claude Code and Codex${r.git?.ute?', the project on GitHub':''} and your hours stay.</p>`,`<button type="button" class="bt red" id="apbs">${ic('trash-2')}Move to Recycle Bin</button>`);
  $('apbs').onclick=async()=>{if(venterPåFil())return;const b=$('apbs');b.disabled=true;b.textContent='Moving…';let s='feil';try{s=await desk.fs.writeFile('prosjektslett:',r.nr,'utf8')}catch{}if(s!=='ok')return her()?nei(s,r.sti):say(APBNEI[has(APBNEI,s)?s:'feil']);
    // Finnes det en annen mappe med samme navn, står prosjektet, og den brukes videre.
    let igjen='';try{const R=JSON.parse(await desk.fs.readFile('idemapper:'+aiMapOkter(p).join()));if(typeof R?.[0]==='string')igjen=R[0]}catch{}
    if(igjen){IDEMAPPE.set(p.w,igjen);IDEDOBLE.delete(p.w);IDX.delete(p.w);IDEANT.delete(p.w);PJSE.delete(p.w);ideMapT=0}else{aiTaBort(p.w);aiValgt=''}
    D.close();draw();say(`${p.w} is in the Recycle Bin.${igjen?' Your other folder with that name is still here.':''}`);if(igjen)ideMapper()};
}
const APBDO={apbtilbake:v=>{if(venterPåFil())return;const w=v==='?'?'':v;aiTaBort(w,false);draw();say(`${aprNavn(w)} is back.`)}};
