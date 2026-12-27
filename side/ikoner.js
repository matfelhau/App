/* ---------- Ikoner. Windows gir ikonet til programfilen, og det blir bare liggende i minnet. ---------- */
const ICO=new Map,GLYPH={Minecraft:['pickaxe','#4c9a3f'],'Counter-Strike 2':['crosshair','#e08a1e'],Valheim:['axe','#3f6fb5'],'Rocket League':['car-front','#2b7de0'],'Stardew Valley':['sprout','#7a5cc4'],'Hades II':['skull','#b8413a'],YouTube:['play','#d8392f'],Claude:['sparkles','#c96f4a'],ChatGPT:['sparkles','#2c9a7a'],Discord:['message-circle','#5865d8'],Spotify:['music','#2fa95a'],Steam:['gamepad-2','#34506e'],Filutforsker:['folder','#d99a2b']};
const TONE=['#4c7fd0','#8a63c8','#c7772c','#3f9a6c','#bd5277','#4d8f9d','#7d7d88'];
const farge=n=>TONE[[...n].reduce((a,x)=>(a*31+x.codePointAt())%9973,7)%TONE.length];
const spillfarge=n=>sFarge(n)||(has(GLYPH,n)&&GLYPH[n][1])||farge(n);
function ico(n,c='',p=has(store.apps,n)?store.apps[n].p:'',spill=catOf(n)==='Spill'){
  const d=spill?` data-spill="${esc(n)}"`:has(store.apps,n)&&catOf(n)!==HIDE?` data-prog="${esc(n)}"`:'';
  if(p&&own){if(!ICO.has(p)){ICO.set(p,'');desk.fs.readFile('ikon:'+p,'utf8').then(u=>{if(/^data:image\/png;base64,[\w+/=]+$/.test(u)){ICO.set(p,u);clearTimeout(ico.t);ico.t=setTimeout(soft,150)}}).catch(()=>{})}const u=ICO.get(p);if(u)return`<img${d} class="app ${c}" src="${u}" alt="">`}
  const m=!spill&&merkeBilde(n);if(m)return`<img${d} class="app ${c}" src="${m}" alt="">`;
  const g=has(GLYPH,n)?GLYPH[n]:spill&&['gamepad-2','#59626f'],t=spill&&sFarge(n)||(g?g[1]:farge(n));
  return`<i${d} class="app ${c}" style="--t:${t}" aria-hidden="true">${g?ic(g[0]):esc([...n][0]?.toUpperCase())}</i>`;
}

