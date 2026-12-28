/* ---------- Ikoner. Windows gir ikonet til programfilen, og det blir bare liggende i minnet. ---------- */
const ICO=new Map,GLYPH={Minecraft:['pickaxe','#4c9a3f'],'Counter-Strike 2':['crosshair','#e08a1e'],Valheim:['axe','#3f6fb5'],'Rocket League':['car-front','#2b7de0'],'Stardew Valley':['sprout','#7a5cc4'],'Hades II':['skull','#b8413a'],YouTube:['play','#d8392f'],Claude:['sparkles','#c96f4a'],ChatGPT:['sparkles','#2c9a7a'],Discord:['message-circle','#5865d8'],Spotify:['music','#2fa95a'],Steam:['gamepad-2','#34506e'],Filutforsker:['folder','#d99a2b']};
const TONE=['#4c7fd0','#8a63c8','#c7772c','#3f9a6c','#bd5277','#4d8f9d','#7d7d88'];
const farge=n=>TONE[[...n].reduce((a,x)=>(a*31+x.codePointAt())%9973,7)%TONE.length];
const spillfarge=n=>sFarge(n)||(has(GLYPH,n)&&GLYPH[n][1])||farge(n);
// Minecraft Java kjører i javaw.exe, som bare har ikonet til Java. Det ekte ikonet tas fra Minecraft-programmet på PC-en, der det finnes.
const MCSTIER=['C:\\XboxGames\\Minecraft Launcher\\Content\\Minecraft.exe','C:\\Program Files (x86)\\Minecraft Launcher\\MinecraftLauncher.exe','C:\\Program Files (x86)\\Minecraft\\MinecraftLauncher.exe'];let mcFant=['',[]];
function mcStier(){const k=Object.keys(store.apps).length+'|'+STIER.length;if(mcFant[0]!==k)mcFant=[k,[...new Set([...Object.values(store.apps).map(a=>a?.p||''),...STIER].filter(p=>/\\minecraft( ?launcher|\.windows)?\.exe$/i.test(p)).concat(MCSTIER))]];return mcFant[1]}
const ikonStier=(n,p)=>n==='Minecraft'&&(!p||/\\javaw?\.exe$/i.test(p))?mcStier():p?[p]:[];
// Ikonet du har valgt selv til et spill: store.spillik={spill: bilde}.
const spillIk=n=>{const o=store.spillik,k=o&&n&&likt(n);return k&&has(o,k)?o[k]:''};
function ico(n,c='',p=has(store.apps,n)?store.apps[n].p:'',spill=catOf(n)==='Spill',vanlig=false){
  const d=spill?` data-spill="${esc(n)}"`:has(store.apps,n)&&catOf(n)!==HIDE?` data-prog="${esc(n)}"`:'';
  // MAYA og Codex har alltid sitt eget merke. Ikonet Windows gir for dem, er det vanlige for programmer.
  if(!spill&&(vis(n)==='MAYA'||n==='Codex'))return`<img${d} class="app ${c}" src="${merkeBilde(vis(n)==='MAYA'?'MAYA':n)}" alt="">`;
  const eget=!vanlig&&(spill?spillIk(n):has(store.apps,n)&&store.apps[n].ik);if(eget)return`<img${d} class="app ${c}" src="${eget}" alt="">`;
  if(own)for(const p2 of ikonStier(n,p)){if(!ICO.has(p2)){ICO.set(p2,null);desk.fs.readFile('ikon:'+p2,'utf8').then(u=>{if(/^data:image\/png;base64,[\w+/=]+$/.test(u)){ICO.set(p2,u);clearTimeout(ico.t);ico.t=setTimeout(soft,150)}else throw 0}).catch(()=>{ICO.set(p2,'');if(spill){clearTimeout(ico.t);ico.t=setTimeout(soft,150)}})}const u=ICO.get(p2);if(u)return`<img${d} class="app ${c}" src="${u}" alt="">`}
  if(own&&!(p&&ICO.get(p)===null)&&(spill||!merkeBilde(n))){const u=ikFra(n,spill);if(u)return`<img${d} class="app ${c}" src="${u}" alt="">`}
  const m=!spill&&merkeBilde(n);if(m)return`<img${d} class="app ${c}" src="${m}" alt="">`;
  const g=has(GLYPH,n)?GLYPH[n]:spill&&['gamepad-2','#59626f'],t=spill&&sFarge(n)||(g?g[1]:farge(n));
  return`<i${d} class="app ${c}" style="--t:${t}" aria-hidden="true">${g?ic(g[0]):esc([...n][0]?.toUpperCase())}</i>`;
}

