/* Timene fra før MAYA: fra Steam med din egen nøkkel, eller lagt inn for hånd. Settes inn foran start.js av build.py. */
// Nøkkelen sendes rett til hovedprogrammet og beholdes ikke her. Timene ligger i store.foer, og store.steam er spillene som kom fra Steam.
let harNokkel=null;
async function steamLes(v){
  const s=store;let ok=false;
  try{const o=JSON.parse(await desk.fs.readFile('steamtimer:'+v,'utf8'));ok=Array.isArray(o?.spill);return o}
  finally{dekLes(s,'s',ok)}
}
const sjekkNokkel=()=>{if(own&&harNokkel===null){const runde=prRunde;harNokkel=false;desk.fs.readFile('steamnokkel:','utf8').then(v=>{if(runde!==prRunde)return;harNokkel=v==='1';if(page==='innstillinger'||page==='spill')soft()}).catch(()=>{})}return harNokkel};
const STEAMFEIL={form:'That doesn’t look like a Steam key. It is 32 letters and numbers.',kryptering:'This PC can’t store the key safely, so it wasn’t saved.',nokkel:'Steam didn’t accept this key.',nett:'Couldn’t reach Steam. Try again.',privat:'Steam didn’t send any games for this account. Check that the key belongs to the same account.',lenke:'Couldn’t find that profile. Paste the whole link to your Steam profile.',svar:'Steam didn’t answer the way it should. Try again later.',mangler:'Paste your key first.'};
const steamFeil=e=>/BUSY: game/.test(e.message)?'Steam can’t be asked while a game is in front.':STEAMFEIL[/STEAM: (\w+)/.exec(e.message)?.[1]]||'Something went wrong: '+grunn(e);
// store.steamda={d: dagen timene ble hentet, m: {spill: det MAYA hadde målt før den dagen}}. Er det målte før den dagen siden blitt mer, fordi to spill er slått sammen, var det med i Steam-timene.
const maaltTil=(n,d='~')=>{let m=0;for(const k in store.days)if(k<d)m+=store.days[k].a[n]||0;return m},steamGulv=n=>{const D=store.steamda;return store.steam?.includes(n)&&has(D?.m||{},n)?Math.max(0,foer(n)-haand(n)-Math.max(0,Math.round(maaltTil(n,D.d)-D.m[n]))):0},steamRens=o=>loggObj(o)&&dekDato(o.d)&&loggObj(o.m)?{d:o.d,m:Object.fromEntries(Object.entries(o.m).filter(([,v])=>Number.isFinite(v)&&v>=0))}:undefined;
// Steam-tallet har også med tiden MAYA har målt. Bare resten legges til, og aldri dobbelt. Det som er lagt til før, går aldri ned: spiller du uten nett, måler MAYA mer enn Steam.
function steamRegn(spill){
  const B=bibliotek(),G=new Map;
  // To Steam-spill som er slått sammen, er ett spill her også: tallene fra Steam legges sammen, og den målte tiden trekkes fra én gang.
  for(const[id,sn,min]of spill){const navn=butNavn(sn);const x=B.find(x=>x.k.some(e=>e.b==='Steam'&&e.id===id))||B.find(x=>bidAv(x.m).includes('Steam:'+id))||B.find(x=>navnene(x).includes(likt(navn))),n=x?.m||sammeSom(navn),g=G.get(n);if(!g)G.set(n,{n,navn:x?.n||n,x:x||medNavn(n,B),min});else g.min+=min;
    // Eldre utgaver førte Steam-spillet på samme navn som nettspillet. Bare Steam-delen skal flytte.
    if(navn!==sn)G.get(n).fra=store.steam?.find(v=>v!==n&&v!==navn&&butNavn(v)===navn)
  }
  return[...G.values()].map(r=>{const maalt=maaltTil(r.n);return{...r,maalt,pluss:Math.max(0,Math.round(r.min-maalt),steamGulv(r.n),r.fra?steamGulv(r.fra):0)}}).filter(r=>r.pluss>=1&&catOf(r.n)!==HIDE).sort((a,b)=>b.pluss-a.pluss);
}
// store.haand={navn: minutter}: den delen av store.foer som du selv har skrevet inn, på et spill som også har timer fra Steam. Oppstår når to spill slås sammen.
const haand=n=>has(store.haand||{},n)?store.haand[n]:0,utenSteam=()=>{const F={...store.foer};for(const n of store.steam||[])if(haand(n))F[n]=haand(n);else delete F[n];return F};
const tt=m=>egenTid(Math.floor(m+.05))||(m<60?`${Math.floor(m+.05)} min`:heleTimer(m));
function steamVis(spill){
  const R=steamRegn(spill),sum=add(R.map(r=>r.pluss));if(!R.length){$('dlg').innerHTML='<div class="f"><h2>Nothing to add</h2><p class="m">MAYA already has all the hours Steam knows about.</p><div class="end"><button class="bt bk" data-do="close">Close</button></div></div>';return}
  $('dlg').innerHTML=`<div class="f"><h2>${tt(sum)} from before MAYA</h2><p class="m">Steam only gives a total, so these hours count in your totals and cards, not in your graphs.</p><div class="sc" tabindex="0">${R.map(r=>`<div class="hl">${spillIko(r.x)}<div><b class="el">${esc(r.navn)}</b><span class="m">${tt(r.min)} on Steam, ${r.maalt>=1?tt(r.maalt)+' in MAYA':'new to MAYA'}</span></div><b>+ ${tt(r.pluss)}</b></div>`).join('')}</div><div class="end"><button class="bt" data-do="close">Not now</button><button class="bt bk" id="sj">Add ${tt(sum)}</button></div></div>`;
  $('sj').onclick=()=>{const f=store.foer,s=store.steam,a=store.apps,da=store.steamda,h=store.haand,F={...f},d=key(Date.now()),S=new Set(s);store.apps={...a};
    for(const r of R){
      if(r.fra){
        S.delete(r.fra);if(haand(r.fra))F[r.fra]=haand(r.fra);else delete F[r.fra];
        const egen=!S.has(r.n)&&F[r.n];
        if(haand(r.fra)||egen){store.haand={...store.haand};delete store.haand[r.fra];if(egen)store.haand[r.n]=egen}
      }
      S.add(r.n);F[r.n]=r.pluss+haand(r.n);store.apps[r.n]||={c:'Spill'}
    }
    store.foer=F;store.steam=[...S];store.steamda={d,m:Object.fromEntries(store.steam.map(n=>[n,maaltTil(n,d)]))};undone=tilFør({foer:f,steam:s,steamda:da,haand:h},()=>{for(const r of R)if(!has(a,r.n)&&!Object.values(store.days).some(d=>has(d.a,r.n)))delete store.apps[r.n]});save();$('dlg').close();draw();say('Your Steam hours are in.',true)};
}
// Konto og skjema deler dialog. Bare siste spørsmål på samme skjema får vise svar.
let steamTur=0;
function steamVakt(){
  const nr=++steamTur,st=store,f=$('sfe');
  return ()=>nr===steamTur&&st===store&&loaded&&$('dlg').open&&f&&f===$('sfe')
}
async function steamHent(v=''){
  const aktiv=steamVakt(),f=$('sfe'),b=$('sg');if(f)f.hidden=true;if(b){b.disabled=true;b.textContent='Asking Steam…'}
  try{const S=await steamLes(v);if(!aktiv())return;if(S.velg){$('dlg').innerHTML=`<div class="f"><h2>Which account is yours?</h2><p class="m">Found on this PC.</p>${S.velg.map((n,i)=>`<button class="bt" data-do="steamkonto" data-id="${i}">${esc(n)}</button>`).join('')}<p class="fm" id="sfe" role="alert" hidden></p><div class="end"><button class="bt" data-do="close">Cancel</button></div></div>`;return}steamVis(S.spill)}
  catch(e){if(!aktiv())return;if(/STEAM: konto/.test(e.message)&&$('sl'))$('sl').hidden=false;const t=/STEAM: konto/.test(e.message)?'Couldn’t find a Steam account on this PC. Paste the link to your profile.':steamFeil(e);if($('sfe')){$('sfe').hidden=false;$('sfe').textContent=t}else say(t);if(b){b.disabled=false;b.textContent='Show my hours'}}
}
function steamSkjema(){
  if(demo||!own)return say('Available in the app on your PC.');const har=sjekkNokkel();
  $('dlg').innerHTML=`<form id="stf" class="stf"><h2>Bring in your Steam hours</h2><p class="m">Steam gives you a free key. MAYA uses it to ask for your hours when you press the button, and for your achievements and wishlist if you turn that on.</p><ol><li><div><b>Get your key</b><span class="m">Sign in on Steam’s own page and copy the key. If it asks for a domain name, write localhost.</span></div><button type="button" class="bt" data-do="steamapne">Open Steam page</button></li><li><div><b>Paste it here</b><span class="m">It is stored encrypted on this PC and is sent only to Steam.</span><input class="in" id="sn" type="password" autocomplete="off" spellcheck="false" maxlength="64" aria-label="Steam key" ${har?'placeholder="Saved. Paste a new one to change it"':'required'}></div></li><li id="sl" hidden><div><b>Your profile</b><span class="m">The link to your profile page on Steam.</span><input class="in" id="sp" autocomplete="off" maxlength="120" aria-label="Link to your Steam profile" placeholder="https://steamcommunity.com/id/…"></div></li></ol><p class="fm" id="sfe" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="sg">Show my hours</button></div></form>`;
  $('stf').onsubmit=async e=>{e.preventDefault();const aktiv=steamVakt(),i=$('sn'),k=i.value.trim(),l=$('sp').value.trim();if(k)try{await desk.fs.writeFile('steamnokkel:',k,'utf8');harNokkel=true;if(!aktiv())return;i.value='';i.required=false;i.placeholder='Saved. Paste a new one to change it'}catch(x){if(!aktiv())return;$('sfe').hidden=false;return $('sfe').textContent=steamFeil(x)}if(aktiv())steamHent(l)};
  if(!$('dlg').open)$('dlg').showModal();
}
// Spill utenfor Steam, som Genshin: timene skrives inn.
function handSkjema(){
  $('dlg').innerHTML=`<form id="hf"><h2>Add hours by hand</h2><p class="m">For what you played before MAYA. It counts in your totals and cards, not in your graphs. Write 0 to remove it.</p><label>Game<input class="in" id="hn" list="sv" required maxlength="80" autocomplete="off">${spillValg()}</label><label>Hours before MAYA<input class="in" id="ht" type="number" min="0" max="99999" step="1" required></label><p class="fm" id="hfe" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  let fylt='';$('hn').oninput=()=>{const v=$('hn').value.trim(),x=v&&medNavn(v),f=x?foer(x.m||x.n):0,t=f?String(Math.round(f/60)):'';$('hfe').hidden=true;if(t||$('ht').value===fylt)$('ht').value=fylt=t};$('ht').onfocus=()=>setTimeout(()=>$('ht')?.select());
  $('hf').onsubmit=e=>{e.preventDefault();const v=$('hn').value.trim(),t=Math.round(+$('ht').value);if(!v||!(t>=0))return;const app=Object.keys(store.apps).find(k=>likt(k)===likt(v)||likt(navnEkte(k))===likt(v));if(app&&catOf(app)!=='Spill'){$('hfe').hidden=false;$('hfe').textContent=`${vis(app)} ${catOf(app)===HIDE?'is hidden':'doesn’t count as a game'}. You can change that in Settings, under Games and programs.`;return}const x=medNavn(v),n=app||x.m||x.n,g=store.foer,s=store.steam,h=store.haand,F={...g};if(t)F[n]=t*60;else delete F[n];const ny=!has(store.apps,n);if(ny&&t)store.apps[n]={c:'Spill'};store.foer=F;store.steam=(s||[]).filter(y=>y!==n);if(haand(n)){store.haand={...h};delete store.haand[n]}undone=tilFør({foer:g,steam:s,haand:h},()=>{if(ny)delete store.apps[n]});save();$('dlg').close();draw();say(t?`${fl(t,"hour")} added to ${visX(x)}.`:`Removed the earlier hours from ${visX(x)}.`,true)};
  if(!$('dlg').open)$('dlg').showModal();
}
const steamRad=()=>own&&!store.steam&&!store.steamnei&&BIB.some(e=>e.b==='Steam')?`<section class="srad"><div><b>Played on Steam before MAYA?</b><span class="m">Bring in those hours, so your totals and cards are right.</span></div><button class="bt" data-do="steamnei">No thanks</button><button class="bt bk" data-do="steamtimer">Bring in Steam hours</button></section>`:'';
const foerRader=(row,btn)=>own?[row('From Steam',store.steam?.length?`${tt(add(store.steam.map(n=>foer(n)-haand(n))))} from ${fl(store.steam.length,'game')}`:'Uses your own key from Steam',btn(store.steam?'Update':'Bring in','steamtimer')+(store.steam?.length?btn('Remove hours','steamfjern'):'')),row('By hand','For games outside Steam',btn('Add','timerhand'))]:null;
const TDO={steamtimer:steamSkjema,steamkonto:i=>steamHent(i),steamapne:()=>launch({n:'Steam',u:'https://steamcommunity.com/dev/apikey'}),timerhand:handSkjema,steamnei:()=>{store.steamnei=true;undone=()=>delete store.steamnei;save();draw();say('You can still do it later in Settings.',true)},
  steamglem:async()=>{const st=store;try{await desk.fs.writeFile('steamnokkel:','','utf8');harNokkel=prPaa=false;eideGlem();if(st===store&&loaded){dekSteam(false);slFjern('o');slFjern('f');store.steamliste=undefined;save()}let n='';await prNullstill().catch(e=>{n=grunn(e)});draw();say(n?'The key is removed, but your achievements weren’t deleted yet: '+n+' MAYA keeps trying while it is open.':'The key and your achievements are removed from this PC. You can also cancel it on Steam’s page.')}catch(e){say('Couldn’t remove the key: '+grunn(e))}},
  steamfjern:()=>{const g=store.foer,s=store.steam,da=store.steamda;store.foer=utenSteam();store.steam=[];store.steamda=undefined;undone=tilFør({foer:g,steam:s,steamda:da});save();draw();say('The Steam hours are removed.',true)}};
