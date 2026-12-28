/* Your PC now, More: hva som bruker minnet, og en knapp som lukker ett program om gangen. Settes inn foran start.js av build.py. */
// Programmet blir bedt om å lukke seg, slik krysset i vinduet gjør, og kan spørre om å lagre først. Det tvinges aldri.
const LUKKER=new Map; // programnavn med små bokstaver → når det ble bedt om å lukke seg
const ALDRI=/^(maya|alt ?mulig|electron|explorer|steam|steamwebhelper|epicgameslauncher|epicwebhelper|riotclient\w*|hyp|hoyoplay|ubisoftconnect|upc|eadesktop|battle\.net|galaxyclient|msedgewebview2|applicationframehost|textinputhost|shellexperiencehost|searchhost|startmenuexperiencehost|systemsettings|taskmgr|dwm|vgtray|vgc|faceit\w*|.*anticheat.*|be(service|client).*|windowsterminal|openconsole|conhost|cmd|powershell|powershell_ise|pwsh|bash|wsl\w*|ubuntu\w*|mintty|alacritty|wezterm\S*|putty|hyper|tabby|warp|msiexec|\w*(setup|install|unins)\w*|xboxpcapp|winstore\.app|itch|minecraftlauncher)$/i;
const filnavn=n=>(has(store.apps,n)?store.apps[n].p||store.apps[n].f||'':'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase();
const erSpillprosess=n=>{const l=n.toLowerCase();return has(GAMES,l)||Object.keys(store.apps).some(a=>catOf(a)==='Spill'&&(filnavn(a)===l||likt(a)===likt(n)))};
// Bare det vi vet ligger et vanlig sted på disken, kan lukkes. Alt i Windows-mappa, og alt vi ikke vet hvor ligger, får ingen knapp. Core sjekker det samme en gang til.
const topRad=n=>perf?.top?.find(x=>x[0].toLowerCase()===n.toLowerCase()),visProsess=n=>Object.keys(store.apps).find(a=>filnavn(a)===n.toLowerCase())||topRad(n)?.[2]?.d||n;
const prosessSti=n=>{const t=topRad(n)?.[2];if(t?.w)return'';if(t?.p)return t.p;const l=n.toLowerCase(),a=Object.keys(store.apps).find(a=>filnavn(a)===l);return a?store.apps[a].p||'':''};
const trygtSted=p=>/^[a-z]:\\[^\\]+\\/i.test(p)&&!/^[a-z]:\\(windows|programdata\\microsoft\\windows defender)\\/i.test(p);
const kanLukkes=n=>demo?['Google Chrome','Discord','Claude','Spotify'].includes(n):!!child&&/^[\w .+()&-]{1,60}$/.test(n)&&trygtSted(prosessSti(n))&&!ALDRI.test(n)&&!erSpillprosess(n)&&VINDU.has(n.toLowerCase());
let minneAlle=false;
function minneListe(){
  const T=perf?.top||[],M=T[0]?.[1]||1,L=minneAlle?T:T.slice(0,5);for(const[n,t]of LUKKER)if(Date.now()-t>6e4||!T.some(x=>x[0].toLowerCase()===n))LUKKER.delete(n);
  return`<div id="mliste">${L.map(([n,m,x])=>{const t=LUKKER.get(n.toLowerCase()),mb=m>=1024?nf(m/1024,1)+' GB':m+' MB',v=x?.w?'Windows and its services':visProsess(n);return`<div class="lkr"><div>${x?.w?`<i class="app" aria-hidden="true">${ic('monitor')}</i>`:ico(v,'',prosessSti(n)||undefined)}<b class="el">${esc(vis(v))}</b><span>${mb}</span>${t&&Date.now()-t<12e3?'<span class="m">Closing…</span>':kanLukkes(n)?`<button class="bt" data-do="lukkprog" data-id="${esc(n)}" aria-label="Close ${esc(vis(v))}">Close</button>`:'<span></span>'}</div>${t&&Date.now()-t>=12e3?`<p class="m">${VINDU.has(n.toLowerCase())?'Still open. It may be asking if you want to save.':'The window is closed, but it keeps running next to the clock.'}</p>`:''}${bar(m/M*100)}</div>`}).join('')||empty('Reading…')}${T.length>5?`<button class="bt liten" data-do="minnealle" aria-expanded="${minneAlle}">${minneAlle?'Show less':`${T.length-5} more`}</button>`:''}</div>`;
}
// «AMD Ryzen 9 9950X3D 16-Core Processor» er Ryzen 9 9950X3D. Skjermkortet i prosessoren sies bare når det er det eneste.
const kortCpu=s=>String(s||'').replace(/\((R|TM)\)/gi,'').replace(/^\s*(AMD|Intel)\s+|\bCPU\b.*$|\b\d+-Core Processor\b.*$|\bProcessor\b|\b\d+th Gen\b|\bIntel\b/gi,' ').replace(/\s+/g,' ').trim();
const kortGpu=s=>{const L=String(s||'').split(', ').filter(Boolean),E=L.filter(x=>!/radeon(\(tm\))? graphics|intel.*(uhd|hd graphics|iris)|basic|virtual|remote|parsec/i.test(x));return(E.length?E:L.slice(0,1)).map(x=>x.replace(/\((R|TM)\)/gi,'').replace(/^(NVIDIA )?GeForce |^NVIDIA |^AMD /i,'').trim()).join(' and ')};
// Målerne og kurvene er de samme som i boksen på Overview.
const pcMerMaal=()=>perf?`<div id="pcmaal" class="pcb">${pcTid()?`<p class="m">${pcTid()}</p>`:''}<div class="pb">${pcMaalere()}</div></div>`:'';
const pcMer=()=>{minneAlle=false;box('Your PC now',`<div class="pcm">${info?`<p class="m">${esc([kortCpu(info.cpu),kortGpu(info.gpu)].filter(Boolean).join(' · '))}</p>`:''}${pcMerMaal()}<h3>Memory</h3>${minneListe()}<h3>Storage</h3>${(info?.disks||[]).map(([n,f,s])=>diskLinje(n,f,s)).join('')||empty('Reading the disks…')}</div>`)};
// Listen følger med mens vinduet er åpent. Kalles hver gang nye tall kommer.
const minneNy=()=>{sqvNy();const k=$('pcmaal');if(k&&$('dlg').open)k.outerHTML=pcMerMaal();const e=$('mliste');if(!e||!$('dlg').open)return;const a=document.activeElement?.dataset||{},f=a.id;e.outerHTML=minneListe();document.querySelector(f?`#mliste [data-id="${CSS.escape(f)}"]`:a.do==='minnealle'?'[data-do=minnealle]':'#ingen')?.focus()};
// Et spill lukkes bare fra siden sin, etter et trykk. Det blir bedt pent først. Står det igjen etter ti sekunder, spør MAYA før det tvinges.
let spillLukkes='';
async function spillukk(x,tving=0){
  if(spillLukkes)return;spillLukkes=x.n;say(tving?`Forcing ${x.n} to close …`:`Asked ${x.n} to close …`);let s;try{s=await desk.fs.readFile('spillukk:'+JSON.stringify({sti:spillSti(x),tving}),'utf8')}catch(e){say(`Couldn’t close ${x.n}: ${grunn(e)}`);return}finally{spillLukkes=''}
  if(s==='borte')return say(`${x.n} is closed.`);if(s==='nekt'||tving)return say(`Windows didn’t let MAYA close ${x.n}. You can close it in Task Manager with Ctrl + Shift + Esc.`);
  const spør=()=>bekreft(`Force ${x.n} to close?`,'It hasn’t closed yet. It may be asking if you want to save. Anything you have not saved is lost if you force it.','Force it to close','sgtving',x.n);$('dlg').open||$('smeny')||playing()?sayFast(`${x.n} is still open.`,'Force it to close',spør):spør();
}
const LUKKDO={minnealle:()=>{minneAlle=!minneAlle;const e=$('mliste');if(e)e.outerHTML=minneListe();document.querySelector('[data-do=minnealle]')?.focus()},sgtving:n=>{$('dlg').close();const x=medNavn(n);if(x)spillukk(x,1)},pcmore:pcMer,lukkprog:async n=>{if(demo)return say(`In the app on your PC, ${n} would close now.`);if(!kanLukkes(n))return;LUKKER.set(n.toLowerCase(),Date.now());const e=$('mliste');if(e)e.outerHTML=minneListe();try{await desk.fs.writeFile('lukk:',n)}catch(f){LUKKER.delete(n.toLowerCase());say(`Couldn’t close ${n}: ${grunn(f)}`)}}};
