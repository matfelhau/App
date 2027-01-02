/* PC time: timene delt på type, jobbdager mot fridager, og forslag til typen på programmene i Other (Mathias valgte A 2.1.2027, natt-200: ti-helhver, ti-jobbfri og ti-sorter). Settes inn foran start.js av build.py. */
/* ---------- Hver time delt på type ---------- */
// pdTy er typen du har trykket på over grafen, eller tom for alle. Typene står alltid i samme rekkefølge, nederst først.
let pdTy='';const PDTYR=['Spill','AI','Lage','Musikk','Prat','Nett','Video'],pdTyper=P=>{const T=new Set;for(const M of P)for(const[n,m]of M)if(m>=1)T.add(catOf(n));const v=c=>c==='Annet'?99:(i=>i<0?50:i)(PDTYR.indexOf(c));return[...T].sort((a,b)=>v(a)-v(b)||a.localeCompare(b))};
const pdTyValg=T=>T.length<2?'':`<div class="aileg pdty" role="group" aria-label="Types to show">${T.map(c=>`<button data-do="pdtype" data-id="${esc(c)}" aria-pressed="${pdTy===c}"><i class="pcr ${ringF(c)}"></i>${esc(visT(c))}</button>`).join('')}</div>`;
const pdDelt=(M,T)=>T.map(c=>[c,add([...M].filter(x=>catOf(x[0])===c).map(x=>x[1]))]).filter(x=>x[1]>=.5).reverse().map(([c,m])=>`<i class="pcr ${ringF(c)}" style="flex-grow:${m.toFixed(1)}"></i>`).join('');
/* ---------- Jobbdager og fridager ---------- */
// Dager uten vakt er fridager bare der vaktene er kjent: fra den første til den siste i filen. Ellers er de ukjent, og telles ikke.
function pdJobb(){
  if(!kalVises('avtale'))return null;avPaa(key(Date.now()));const V=AV.E.filter(x=>x.s==='jobb'||x.s==='fri').map(x=>x.d?x.a:key(x.a)).sort();if(!V.length)return null;const til=AV.K.find(x=>x.id==='jobb')?.til,siste=til?key(til):V.at(-1);
  return k=>{const d=key(dayAt(k));return d<V[0]||d>siste?-1:avPaa(d).some(x=>x.s==='jobb')?0:1};
}
/* ---------- Forslag i Other ---------- */
// [mønster i navnet, det mest sannsynlige, det nest mest]. Bare programmer MAYA er sikker på hva er.
const SORKJ=[[/davinci|premiere|after effects|kdenlive|shotcut|vegas pro|final cut|capcut|handbrake|clipchamp/,'Lage','Video'],[/photoshop|illustrator|lightroom|indesign|figma|gimp|krita|blender|inkscape|paint|affinity|canva|aseprite|unity|unreal|godot|photos|bilder/,'Lage','Nett'],[/notion|obsidian|onenote|evernote|\bword\b|excel|powerpoint|libreoffice|google docs|notepad|notisblokk|todoist|trello/,'Lage','Nett'],[/visual studio|\bcode\b|cursor|intellij|pycharm|webstorm|android studio|sublime|neovim|\bgit|terminal|powershell|docker|postman|arduino|fusion 360|autocad|sketchup|cura\b|slicer/,'Lage','AI'],
[/vlc|mpc-hc|media player|netflix|prime video|disney|hbo|plex|jellyfin|kodi|movies|filmer|stremio|twitch|youtube/,'Video','Musikk'],[/obs studio|\bobs\b|streamlabs|xsplit/,'Video','Lage'],[/hoyoplay|steam|epic games|battle\.net|riot client|ubisoft|\bea\b.*(app|desktop)|gog galaxy|xbox|playnite|rockstar|launcher|curseforge|modrinth|overwolf|nexus|vortex|parsec|ds4windows|itch/,'Spill','Annet'],
[/spotify|itunes|apple music|foobar|musicbee|winamp|tidal|deezer|audacity|ableton|fl studio|reaper|cubase/,'Musikk','Lage'],[/discord|teams|slack|zoom|skype|telegram|whatsapp|signal|messenger|teamspeak|mumble|outlook|thunderbird|\bmail\b|e-post/,'Prat','Nett'],[/chrome|firefox|\bedge\b|opera|brave|vivaldi|arc\b|safari|browser|nettleser/,'Nett','Video'],[/claude|chatgpt|codex|gemini|copilot|perplexity|ollama|lm studio|midjourney|grok/,'AI','Lage']];
// Det du har valgt for et program fra samme sted, som «Adobe …», går foran listen.
function sorForslag(n){
  if(store.apps[n]?.u)return null;const k=vis(n).toLowerCase(),f=k.split(/\s+/)[0],lik=f.length>=4?Object.keys(store.apps).filter(x=>x!==n&&store.apps[x].u&&![HIDE,'Annet'].includes(catOf(x))&&vis(x).toLowerCase().split(/\s+/)[0]===f).map(catOf):[],L=SORKJ.find(x=>x[0].test(k)),V=[...new Set([...(lik.length?[lik.at(-1)]:[]),...(L?L.slice(1):[])])];if(!V.length)return null;if(V.length<2)V.push('Annet');return V.slice(0,2);
}
const sorRad=(n,m)=>{const F=sorForslag(n),v=esc(vis(n)),velg=`<button class="bt ikon" data-do="sormeny" data-id="${esc(n)}" aria-haspopup="menu" aria-label="Choose a type for ${v}" title="Choose a type">${ic('chevron-down')}</button>`;return`<div class="sorr"><div>${ico(n)}<b class="el">${v}</b><span>${dur(m)}</span>${F?'':velg}</div>${F?`<div>${F.map((c,i)=>`<button class="bt ${i?'':'sorf'}" data-do="sorsett" data-id="${esc(c+'|'+n)}" aria-label="${i?'Put':'Suggested: put'} ${v} in ${esc(visT(c))}">${i?'':ic('check')}${esc(visT(c))}</button>`).join('')}${velg}</div>`:''}</div>`};
let sorAlle=false;const sorVis=P=>{const L=P.filter(x=>x[1]>=1).sort((a,b)=>!!sorForslag(b[0])-!!sorForslag(a[0])||b[1]-a[1]),V=sorAlle?L:L.slice(0,6);return`<div class="sorl">${V.map(x=>sorRad(...x)).join('')}</div>${L.length>6?`<button class="bt" data-do="soralle">${sorAlle?'Show fewer':`Show ${L.length-6} more`}</button>`:''}`};
const sorFokus=()=>document.querySelector('.sorr button,[data-do=ringtype]')?.focus({preventScroll:true});
const PCDDO={pdtype:c=>{pdTy=pdTy===c?'':c;pdR=null;draw();[...document.querySelectorAll('.pdty button')].find(b=>b.dataset.id===c)?.focus({preventScroll:true})},soralle:()=>{sorAlle=!sorAlle;draw()},
  sorsett:v=>{
  const i=v.indexOf('|'),n=v.slice(i+1),c=v.slice(0,i),a=store.apps[n];if(c!=='Annet'||catOf(n)!=='Annet'){settType(n,c);return sorFokus()}
  // Skal det bli i Other, huskes bare at du har valgt det.
  if(!a||venterPåFil())return;a.u=1;undone=()=>{if(store.apps[n])delete store.apps[n].u;save();draw()};save();draw();say(`${vis(n)} stays in Other.`,true);sorFokus()},sormeny:n=>{const b=trykket?.closest?.('.sorr')&&trykket,r=b?.getBoundingClientRect();if(r)typeMeny(n,r.right-200,r.bottom+6)}};
addEventListener('hashchange',e=>{if(pcNy(e)){pdTy='';sorAlle=false}});
/* ---------- Opptaket i Calendar ---------- */
// Opptaket som dekker mest av blokka. En hel økt går foran et klipp. Øyeblikkene er de samme som ved videoen (kvOy i klippvis.js), og bare de som skjedde i blokka.
function pkOpptak(k,b){if(b.g||!own||catOf(b.n)!=='Spill'||skjultSpill(b.n))return null;oqLes();const{s,e}=pkHel(k,b),d=x=>Math.min(x.s+oqHel(x)*1e3,e)-Math.max(x.s,s);return(OQL||[]).filter(x=>(x.type==='okt'||x.type==='klipp')&&!x.u&&x.l>0&&x.n===b.n&&d(x)>0).sort((p,q)=>(q.type==='okt')-(p.type==='okt')||d(q)-d(p))[0]||null}
function pkVideo(k,b,x){
  const{s,e}=pkHel(k,b),O=typeof kvOy==='function'?kvOy(x,true).filter(o=>o.k!=='e'&&x.s+o.t*1e3>=s-6e4&&x.s+o.t*1e3<=e+6e4):[],L=O.length>4?O.filter((_,i)=>i%Math.ceil(O.length/4)===0).slice(0,4):O,fra=Math.max(0,(s-x.s)/1e3),start=fra>30?`oqfra" data-id="${x.id}|${Math.round(fra+3)}`:`oqvis" data-id="${x.id}`;
  return{bilde:`<button class="oqb pkvi" data-do="${start}" data-oq="${x.id}" aria-label="Watch ${esc(vis(b.n))}"><i>${ic('video')}</i><s class="pkvs">${ic('play')}</s></button>`,liste:L.length?`<ol class="pkvo">${L.map(o=>`<li><button data-do="oqfra" data-id="${x.id}|${o.t}"><time>${pkT(x.s+o.t*1e3)}</time><span class="el">${esc(o.n)}</span></button></li>`).join('')}</ol>`:'',knapp:`<button class="bt" data-do="${start}">Watch</button>`};
}
