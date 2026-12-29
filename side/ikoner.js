/* ---------- Ikoner. Windows gir ikonet til programfilen, og det blir bare liggende i minnet. ---------- */
const ICO=new Map,GLYPH={Minecraft:['pickaxe','#4c9a3f'],'Counter-Strike 2':['crosshair','#e08a1e'],Valheim:['axe','#3f6fb5'],'Rocket League':['car-front','#2b7de0'],'Stardew Valley':['sprout','#7a5cc4'],'Hades II':['skull','#b8413a'],YouTube:['play','#d8392f'],Claude:['sparkles','#c96f4a'],ChatGPT:['sparkles','#2c9a7a'],Discord:['message-circle','#5865d8'],Spotify:['music','#2fa95a'],Steam:['gamepad-2','#34506e'],Filutforsker:['folder','#d99a2b'],Torn:['swords','#6b4a43']};
const TONE=['#4c7fd0','#8a63c8','#c7772c','#3f9a6c','#bd5277','#4d8f9d','#7d7d88'];
const farge=n=>TONE[[...n].reduce((a,x)=>(a*31+x.codePointAt())%9973,7)%TONE.length];
// Ett spill har én farge overalt. Den deles ut første gang spillet er spilt og lagres i store.apps[spill].sf, plassen i SPFARGE. Da beholder alle fargen sin når et annet spill kommer til, skjules eller slettes, og et spill som får nytt navn, tar den med seg. Den minst brukte fargen deles ut, så de første åtte er alle ulike. Hvit tekst kan leses på alle.
const SPFARGE=['#3f6fc4','#ad5a10','#1f8058','#b93a7c','#7d50c4','#687106','#0f7b98','#6a7380'];
let spfMinne={t:0};
function spillFargene(){
  if(bibBuf?.FA)return bibBuf.FA;const nå=Date.now();if(!bibBuf&&spfMinne.s===store&&nå-spfMinne.t>=0&&nå-spfMinne.t<1e3)return spfMinne.M;
  const F=new Map,M=new Map;for(const k in store.days)for(const n in store.days[k]?.a)if(store.days[k].a[n]>0&&(!F.has(n)||k<F.get(n))&&catOf(n)==='Spill')F.set(n,k);
  const har=n=>{const i=has(store.apps,n)?store.apps[n]?.sf:-1;return Number.isInteger(i)&&i>=0&&i<SPFARGE.length?i:-1},B=SPFARGE.map(()=>0);for(const n in store.apps)if(har(n)>=0)B[har(n)]++;
  [...F].sort((a,b)=>a[1].localeCompare(b[1])||a[0].localeCompare(b[0],'en')).forEach(([n])=>{let i=har(n);if(i<0){i=B.indexOf(Math.min(...B));B[i]++;if(loaded&&!demo&&has(store.apps,n)&&store.apps[n]){store.apps[n].sf=i;dirty=true}}M.set(n,SPFARGE[i])});
  spfMinne={t:nå,s:store,M};if(bibBuf)bibBuf.FA=M;return M;
}
const spillfarge=n=>sFarge(n)||(catOf(n)==='Spill'?spillFargene().get(n)||SPFARGE[[...n].reduce((a,x)=>(a*31+x.codePointAt())%9973,7)%SPFARGE.length]:has(GLYPH,n)?GLYPH[n][1]:farge(n));
// Minecraft Java kjører i javaw.exe, som bare har ikonet til Java. Det ekte ikonet tas fra Minecraft-programmet på PC-en, der det finnes.
const MCSTIER=['C:\\XboxGames\\Minecraft Launcher\\Content\\Minecraft.exe','C:\\Program Files (x86)\\Minecraft Launcher\\MinecraftLauncher.exe','C:\\Program Files (x86)\\Minecraft\\MinecraftLauncher.exe'];let mcFant=['',[]];
function mcStier(){const k=Object.keys(store.apps).length+'|'+STIER.length;if(mcFant[0]!==k)mcFant=[k,[...new Set([...Object.values(store.apps).map(a=>a?.p||''),...STIER].filter(p=>/\\minecraft( ?launcher|\.windows)?\.exe$/i.test(p)).concat(MCSTIER))]];return mcFant[1]}
const ikonStier=(n,p)=>n==='Minecraft'&&(!p||/\\javaw?\.exe$/i.test(p))?mcStier():p?[p]:[];
// Ikonet du har valgt selv til et spill: store.spillik={spill: bilde}.
const spillIk=n=>{const o=store.spillik,k=o&&n&&likt(n);return k&&has(o,k)?o[k]:''};
function ico(n,c='',p=has(store.apps,n)?store.apps[n].p:'',spill=catOf(n)==='Spill'||!!n&&!has(store.apps,n)&&bibNavn().has(likt(n)),vanlig=false){
  if(skjultSpill(n))return skjultIko(c);
  const d=spill?` data-spill="${esc(n)}"`:has(store.apps,n)&&catOf(n)!==HIDE?` data-prog="${esc(n)}"`:'';
  // MAYA og Codex har alltid sitt eget merke. Ikonet Windows gir for dem, er det vanlige for programmer.
  if(!spill&&(vis(n)==='MAYA'||n==='Codex'))return`<img${d} class="app ${c}" src="${merkeBilde(vis(n)==='MAYA'?'MAYA':n)}" alt="">`;
  const eget=!vanlig&&(spill?spillIk(n):has(store.apps,n)&&store.apps[n].ik);if(eget)return`<img${d} class="app ${c}" src="${eget}" alt="">`;
  if(own)for(const p2 of ikonStier(n,p)){const u=ikKilde('ikon:'+p2,()=>ikFil(n,p2));if(u)return`<img${d} class="app ${c}" src="${u}" alt="">`}
  if(own&&!(p&&ICO.get('ikon:'+p)===null)&&(spill||!merkeBilde(n))){const u=ikFra(n,spill);if(u)return`<img${d} class="app ${c}" src="${u}" alt="">`}
  const m=!spill&&merkeBilde(n);if(!m&&own&&(ikonStier(n,p).some(p=>ICO.get('ikon:'+p)===null)||ikVenter(n,spill)))return`<i${d} class="app ikvent ${c}" aria-hidden="true"></i>`;
  if(m)return`<img${d} class="app ${c}" src="${m}" alt="">`;
  const g=has(GLYPH,n)?GLYPH[n]:spill&&['gamepad-2','#59626f'],t=spill&&sFarge(n)||(g?g[1]:farge(n));
  return`<i${d} class="app ${c}" style="--t:${t}" aria-hidden="true">${g?ic(g[0]):esc([...n][0]?.toUpperCase())}</i>`;
}

