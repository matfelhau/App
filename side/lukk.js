/* Your PC now, More: hva som bruker minnet, og en knapp som lukker ett program om gangen. Settes inn foran start.js av build.py. */
// Programmet blir bedt om å lukke seg, slik krysset i vinduet gjør, og kan spørre om å lagre først. Det tvinges aldri.
const LUKKER=new Map; // programnavn med små bokstaver → når det ble bedt om å lukke seg
const ALDRI=/^(maya|alt ?mulig|electron|explorer|steam|steamwebhelper|epicgameslauncher|epicwebhelper|riotclient\w*|hyp|hoyoplay|ubisoftconnect|upc|eadesktop|battle\.net|galaxyclient|msedgewebview2|applicationframehost|textinputhost|shellexperiencehost|searchhost|startmenuexperiencehost|systemsettings|taskmgr|dwm|vgtray|vgc|faceit\w*|.*anticheat.*|be(service|client).*|windowsterminal|openconsole|conhost|cmd|powershell|powershell_ise|pwsh|bash|wsl\w*|ubuntu\w*|mintty|alacritty|wezterm\S*|putty|hyper|tabby|warp|msiexec|\w*(setup|install|unins)\w*|xboxpcapp|winstore\.app|itch|minecraftlauncher)$/i;
const filnavn=n=>(has(store.apps,n)?store.apps[n].p||'':'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase();
const erSpillprosess=n=>{const l=n.toLowerCase();return has(GAMES,l)||Object.keys(store.apps).some(a=>catOf(a)==='Spill'&&(filnavn(a)===l||likt(a)===likt(n)))};
const kanLukkes=n=>demo?['Google Chrome','Discord','Claude','Spotify'].includes(n):!!child&&/^[\w .+()&-]{1,60}$/.test(n)&&!ALDRI.test(n)&&!erSpillprosess(n)&&VINDU.has(n.toLowerCase());
const visProsess=n=>Object.keys(store.apps).find(a=>filnavn(a)===n.toLowerCase())||n;
function minneListe(){
  const T=perf?.top||[],M=T[0]?.[1]||1;for(const[n,t]of LUKKER)if(Date.now()-t>6e4||!T.some(x=>x[0].toLowerCase()===n))LUKKER.delete(n);
  return`<div id="mliste">${T.map(([n,m])=>{const t=LUKKER.get(n.toLowerCase()),mb=m>=1024?nf(m/1024,1)+' GB':m+' MB',v=visProsess(n);return`<div class="pr lkr"><div><b class="el">${esc(vis(v))}</b><b>${mb}</b>${t&&Date.now()-t<12e3?'<span class="m">Closing …</span>':kanLukkes(n)?`<button class="bt" data-do="lukkprog" data-id="${esc(n)}" aria-label="Close ${esc(vis(v))}">Close</button>`:'<span></span>'}</div>${t&&Date.now()-t>=12e3?`<div class="m"><span>${VINDU.has(n.toLowerCase())?'Still open. It may be asking if you want to save.':'The window is closed, but it keeps running next to the clock.'}</span></div>`:''}${bar(m/M*100)}</div>`}).join('')}</div>`;
}
const pcMer=()=>{box('Your PC now',`${info?`<p class="m s">${esc(info.cpu)}. ${esc(info.gpu)}. On for ${info.up<48?fl(info.up,'hour'):fl(Math.round(info.up/24),'day')}.</p>`:''}<h3>Using the most memory</h3>${minneListe()}<p class="m s">Programs are asked to close, so they can save first.</p><h3>Storage</h3>${(info?.disks||[]).map(([n,f,s])=>diskLinje(n,f,s)).join('')||empty('Reading the disks …')}`)};
// Listen følger med mens vinduet er åpent. Kalles hver gang nye tall kommer.
const minneNy=()=>{sqvNy();const e=$('mliste');if(!e||!$('dlg').open)return;const f=document.activeElement?.dataset?.id;e.outerHTML=minneListe();if(f)document.querySelector(`#mliste [data-id="${CSS.escape(f)}"]`)?.focus()};
// Et spill lukkes bare fra siden sin, etter et trykk. Det blir bedt pent først. Står det igjen etter ti sekunder, spør MAYA før det tvinges.
let spillLukkes='';
async function spillukk(x,tving=0){
  if(spillLukkes)return;spillLukkes=x.n;say(tving?`Forcing ${x.n} to close …`:`Asked ${x.n} to close …`);let s;try{s=await desk.fs.readFile('spillukk:'+JSON.stringify({sti:spillSti(x),tving}),'utf8')}catch(e){say(`Couldn’t close ${x.n}: ${grunn(e)}`);return}finally{spillLukkes=''}
  if(s==='borte')return say(`${x.n} is closed.`);if(s==='nekt'||tving)return say(`Windows didn’t let MAYA close ${x.n}. You can close it in Task Manager with Ctrl + Shift + Esc.`);
  const spør=()=>bekreft(`Force ${x.n} to close?`,'It hasn’t closed yet. It may be asking if you want to save. Anything you have not saved is lost if you force it.','Force it to close','sgtving',x.n);$('dlg').open||$('smeny')||playing()?sayFast(`${x.n} is still open.`,'Force it to close',spør):spør();
}
const LUKKDO={sgtving:n=>{$('dlg').close();const x=medNavn(n);if(x)spillukk(x,1)},pcmore:pcMer,lukkprog:async n=>{if(demo)return say(`In the app on your PC, ${n} would close now.`);if(!kanLukkes(n))return;LUKKER.set(n.toLowerCase(),Date.now());const e=$('mliste');if(e)e.outerHTML=minneListe();try{await desk.fs.writeFile('lukk:',n)}catch(f){LUKKER.delete(n.toLowerCase());say(`Couldn’t close ${n}: ${grunn(f)}`)}}};
