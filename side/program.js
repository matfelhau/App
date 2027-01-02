/* ---------- Hvilket program er dette? ---------- */
const GAMES={'fortniteclient-win64-shipping':'Fortnite',cs2:'Counter-Strike 2','marvel-win64-shipping':'Marvel Rivals',rocketleague:'Rocket League','valorant-win64-shipping':'VALORANT','league of legends':'League of Legends','minecraft.windows':'Minecraft',robloxplayerbeta:'Roblox',gta5:'Grand Theft Auto V',gta5_enhanced:'Grand Theft Auto V',r5apex:'Apex Legends',r5apex_dx12:'Apex Legends',overwatch:'Overwatch 2',wow:'World of Warcraft',cod:'Call of Duty',dota2:'Dota 2',genshinimpact:'Genshin Impact','osu!':'osu!',starrail:'Honkai: Star Rail',zenlesszonezero:'Zenless Zone Zero',bh3:'Honkai Impact 3rd',yuanshen:'Genshin Impact','diablo iv':'Diablo IV',hearthstone:'Hearthstone',sc2:'StarCraft II',sc2_x64:'StarCraft II',wowclassic:'World of Warcraft',escapefromtarkov:'Escape from Tarkov',rdr2:'Red Dead Redemption 2','wuthering waves':'Wuthering Waves','browndust ii':'Brown Dust 2',browndust2:'Brown Dust 2',nikke:'NIKKE',starsavior:'StarSavior',bluearchive:'Blue Archive',endfield:'Arknights: Endfield',stellasora:'Stella Sora',reverse1999:'Reverse: 1999',pgr:'Punishing: Gray Raven',htgame:'Neverness to Everness','silverpalaceclient-win64-shipping':'Silver Palace',silverpalace:'Silver Palace','x6game-win64-shipping':'Infinity Nikki',limbuscompany:'Limbus Company','marvel-win64-shipping':'Marvel Rivals','deltaforceclient-win64-shipping':'Delta Force',epicseven:'Epic Seven',epicseven_steam:'Epic Seven','sevendeadlysins_origin-win64-shipping':'The Seven Deadly Sins: Origin','ssr-stove-shield':'Chaos Zero Nightmare',arknights:'Arknights'};
const NAVN={'Star Rail Games':'Honkai: Star Rail','ZenlessZoneZero Game':'Zenless Zone Zero','BrownDust II':'Brown Dust 2','BrownDust2':'Brown Dust 2','BrownDust 2':'Brown Dust 2',MarvelRivals:'Marvel Rivals'}; // navn eldre utgaver brukte
const KIND={Nett:/^(chrome|msedge|firefox|brave|opera|opera_gx|vivaldi|arc|zen)$/,Prat:/^(discord|teams|ms-teams|slack|telegram|whatsapp.*|signal|zoom|skype|ts3client.*|teamspeak)$/,Musikk:/^(spotify|applemusic|tidal|itunes)$/,AI:/^(claude|chatgpt.*|codex|ollama.*|lm studio|cursor)$/,Video:/^(vlc|mpc-hc.*|netflix|plex.*|mpv)$/,Lage:/^(code|devenv|rider(?:64)?|idea64|blender|unity|unrealeditor|photoshop|gimp.*|figma|obs64|openshot.*|godot.*|windowsterminal|powershell|pwsh|audacity|resolve|winword|excel|powerpnt|notepad.*)$/};
const TAGS={YouTube:'Video',Twitch:'Video',Netflix:'Video',ChatGPT:'AI',Claude:'AI',Gemini:'AI',Reddit:'Nett',Minecraft:'Spill',Torn:'Spill'};
const NOT=/^((?:minecraft )?launcher|directxredist|epic online services|riot client|steamworks shared|steamvr|wallpaper_engine|aseprite|soundpad|blender|obs studio|krita|voicemod|lossless scaling|3dmark.*|rpg maker.*|godot engine|unrealengine|ue_[\d.]+)$/i,FOLD=/\\(?:steamapps\\common|epic games|xboxgames|riot games|gog galaxy\\games|gog games|ubisoft game launcher\\games|ea games|origin games|hoyoplay\\games|amazon games\\library|battlestategames|wegame\\apps)\\([^\\]+)\\/i;
const SKIP=/^(|idle|lockapp|logonui|searchhost|startmenuexperiencehost|shellexperiencehost|textinputhost|screenclippinghost)$/;
const HJELP=/easyanticheat|battleye|beservice|crash(report|pad|handler|sender|dump)|unins|setup|redist|^vc_|dxsetup/; // hjelpeprogrammer som ligger i spillmappene
const NTEVINDU=/^nte(?:global)?launcher$|^nteglobal/; // launcheren til Neverness to Everness. Selve spillet er htgame
const FORAN=/^launcher|launcher(64|_?x(?:64|86)|_main)?$|^dowser$|^platformprocess$/; // spillets eget startvindu: tiden der er ikke spilletid
// League of Legends kjennes også på mappen og på beskrivelsen i programfilen, så timene føres på samme spill om Riot gir klienten eller spillet et nytt filnavn.
const LOLMAPPE=/\\league of legends\\(?:game\\)?[^\\]+\.exe$/i,LOLNAVN=/^league of legends(?: ?(?:\(tm\)|™))?(?: client)?$/i;
// Spill i nettleseren. De har tid, økter og kort som andre spill, men er aldri «et spill er åpent»: kall, varsler og kopier går som før. Tiden gir ingen varsler og er ikke med i Game Market (samordning/torn-regler.md).
const NETTSPILL={Torn:'https://www.torn.com/'},NETTFORM=new RegExp(`^\\s*(?:${Object.keys(NETTSPILL).join('|')})[\\s™®©]*$`,'i'),nettSp=n=>NETTFORM.test(n),nettNavn=n=>nettSp(n)?Object.keys(NETTSPILL).find(k=>likt(k)===likt(n)):n;
// Et spill i en butikk kan hete det samme som et spill i nettleseren, men er et annet spill (Torn fra 2018 på Steam). Det får butikken bak navnet, så de aldri blandes.
const butNavn=(n,b='Steam')=>nettSp(n)?`${nettNavn(n)} (${b})`:n;
const KJENT=new Set; // programfiler som Windows selv har registrert som spill
function who(m){
  if(SKIP.test((m.n||'').toLowerCase()))return null;if(m.t&&(has(TAGS,m.t)||nsHar(m.t)||ktNett.includes(m.t)))return[m.t,TAGS[m.t]||ktType(m.t)||'Nett'];
  // Bare nettleseren kan gi tid til et spill i nettleseren. Et program med samme navn er det andre spillet, og heter det samme som i Library.
  const w=whoProg(m);if(nettSp(w[0])){const e=BIB.find(e=>iMappen(m.p,e.d));w[0]=e?e.n:butNavn(w[0],/\\steamapps\\/i.test(m.p||'')?'Steam':'PC')}if(w[1]==='Spill'){const g=spsSti(w[0],m.p);w[0]=spsMaalt(g);if(w[0]!==g)spsSkjul(g,w[0])}return w;
}
function whoProg(m){
  const k=(m.n||'').toLowerCase();if(NTEVINDU.test(k))return['NTE launcher','Annet'];if(has(GAMES,k))return[GAMES[k],'Spill'];
  if(k==='gameue_cpp-win64-shipping'&&/etheria/i.test(m.p||''))return['Etheria: Restart','Spill']; // et vanlig navn hos spill laget med Unreal, så mappen må stemme
  const kj=Object.keys(KIND).find(c=>KIND[c].test(k)),p=m.p||'',f=FOLD.exec(p);if(f&&!kj&&FORAN.test(k))return[m.n,'Annet'];if(f&&!kj&&(VERKTOY.has(likt(f[1]))||/ dedicated server$/i.test(f[1])||erVerktoyMappe(p)))return[f[1],'Annet'];if(f&&!kj&&!NOT.test(f[1])&&!HJELP.test(k))return[has(NAVN,f[1])?NAVN[f[1]]:f[1],'Spill'];
  const i=/\\itch\\apps\\([^\\]+)\\/i.exec(p);if(i&&!HJELP.test(k)&&!FORAN.test(k))return[i[1].replace(/-/g,' ').replace(/(^| )\S/g,x=>x.toUpperCase()),'Spill'];
  const u=/\\([^\\]+?)(?: games?)?\\([^\\]+)\\binaries\\win(?:64|gdk)\\[^\\]+-shipping\.exe$/i.exec(p);if(u&&!kj){const d=spsMappe(u[1],u[2]);return[has(NAVN,d)?NAVN[d]:d,'Spill']} // spill laget med Unreal
  if(!f&&!kj&&!HJELP.test(k)&&!FORAN.test(k)&&(LOLMAPPE.test(p)||LOLNAVN.test((m.d||'').trim())))return['League of Legends','Spill'];
  if(k==='explorer')return['Filutforsker','Annet'];if(k==='applicationframehost')return['Windows-app','Annet'];
  const d=(m.d||'').trim(),n=d&&d.length<50?d:m.n;if(kj)return[n,kj];if(FORAN.test(k))return[n,'Annet'];
  // Butikken vet hvilken mappe spillet ligger i, også når det er lagt i en egen mappe. Er det målt før, beholder det navnet sitt.
  if(!f&&erVerktoyMappe(p))return[n,'Annet'];
  const e=!f&&!HJELP.test(k)&&p&&BIB.find(e=>iMappen(p,e.d));if(e)return[has(store.apps,n)?n:e.n,'Spill'];
  return[n,m.u&&!NOT.test(k)&&!HJELP.test(k)&&!VERKTOY.has(likt(m.d||m.n))||KJENT.has(p.toLowerCase())?'Spill':'Annet'];
}
// En type som er borte, teller som «Annet».
// Mens siden tegnes, slås hvert navn opp én gang (bibBuf i ko.js). Med fem år spørres det over hundre tusen ganger i én tegning.
const catOf=n=>{if(!bibBuf)return catLag(n);const M=bibBuf.C||=new Map;let c=M.get(n);if(c===undefined)M.set(n,c=catLag(n));return c},catLag=n=>{const c=has(store.apps,n)?store.apps[n].c:ntHar(n)?ktType(n)||'Spill':'Annet';return c===HIDE||CATS.includes(c)||store.typer?.some?.(t=>t.n===c)?c:'Annet'};
const day=(t=Date.now())=>{const k=key(t);litenDag(k);return store.days[k]||={a:{},h:Array(24).fill(0),ai:[]}};
const GAP=6e5; // er du borte fra spillet lenger enn dette, blir det en ny økt
const AWAY=(n,k)=>borteEtter(n,k); // så mange sekunder uten mus og tastatur før vi regner deg som borte
// Et program som tar hele prosessoren, kan holde målingen tilbake i minutter. Er det samme foran før og etter, telles hele tiden PC-en var våken (m.b, sekunder uten dvale), ellers høyst 12 sekunder.
// Hvert stykke PC-en er i bruk, som [start, slutt]. Et opphold på under 30 minutter er samme stykke. Rettes klokka bakover, begynner et nytt.
// En pause på ti minutter deler bitene, som for økter. store.pcti er dagen det begynte. Før det måtte pausen være en halvtime.
const brukt=(a,b,bak)=>{store.pcti||=key(Date.now());const P=store.pc||=[],x=P.at(-1);if(x&&!bak&&a>=x[0]&&a-x[1]<GAP)x[1]=Math.max(x[1],Math.round(b));else P.push([Math.round(a),Math.round(b)])};
const HULL=300;let forrige=null;
function seen(m,now=Date.now()){
  const bak=now<last,f=last&&!bak?forrige:null,vent=last&&!bak?now-last:0;last=now;forrige=null;const w=who(m);if(!w){cur=null;return}if(w[1]==='Spill'&&m.p&&!m.t&&!has(store.apps,w[0])&&!has(store.samme||{},w[0])&&!has(GAMES,String(m.n).toLowerCase()))bibSamme(w[0],m.p);
  const n=sammeSom(w[0]),c=n===w[0]?w[1]:'Spill';if(!has(store.apps,n))store.apps[n]={c};else if(c==='Spill'&&store.apps[n].c==='Annet'&&!store.apps[n].u){store.apps[n].c=c;oktFraFoer(n);dirty=true}if(m.p&&!m.t&&store.apps[n].p!==m.p&&(n===w[0]||!store.apps[n].p))store.apps[n].p=m.p;const k=catOf(n);if(k==='Spill'&&m.n&&!m.t&&!store.apps[n].p&&store.apps[n].f!==String(m.n).toLowerCase())store.apps[n].f=String(m.n).toLowerCase();if(k===HIDE){cur=null;return}if(pauset){if(k!=='Spill'||nettSp(n)||pauseSpill===n){cur=null;return}const f=store.sess.findLast(x=>x.n===n&&x.s<=now);pauseSlutt={n,s:now,f:f&&{s:f.s,e:f.e,m:f.m}};settPause(false,true)}
  if(m.i>=(k==='Spill'&&!nettSp(n)?1e9:k==='Video'?7200:AWAY(n,k))){cur=null;return}
  forrige={n,b:+m.b||0};const v=f?.n===n&&f.b&&forrige.b>f.b?forrige.b-f.b:0,dt=(v>0&&v<=HULL?v*1e3:Math.min(vent,12e3))/6e4;
  if(cur?.n!==n)cur={n,s:now};if(!dt)return;
  for(let t=now,igjen=dt;igjen>1e-9;){const h=new Date(t).setMinutes(0,0,0),del=Math.min(igjen,(t-h)/6e4||60),d=day(t-1);d.a[n]=(has(d.a,n)?d.a[n]:0)+del;const i=new Date(t-1).getHours(),e=(d.t||={})[n]||={};d.h[i]+=del;e[i]=(e[i]||0)+del;igjen-=del;t-=del*6e4}dirty=true;if(m.kj&&!m.t)ntiTell(n,m.kj,dt,now);brukt(now-dt*6e4,now,bak);loggForan(n,now-dt*6e4,now);if(k==='Spill')loggAapent(n,now-dt*6e4,now);
  // En økt i framtiden er fra en gang klokken var feil. Den er ikke økten som er i gang.
  if(k==='Spill'){const o=store.sess.findLast(x=>x.n===n&&x.s<=now);if(o&&now-o.e>(now>=o.s?-6e4:0)&&now-o.e<GAP){if(o.b&&now-dt*6e4-o.e>1e3)o.b.length<200?o.b.push([o.e,now-dt*6e4]):o.b[199][1]=now-dt*6e4;o.e=Math.max(o.e,now);o.m+=dt}else{const y={n,s:now-dt*6e4,e:now,m:dt,b:[]};if(!osmNy(o,y))store.sess.push(y);if(!nettSp(n))medStart(n)}} // b er pausene i økten, så et bilde tatt i en annen app aldri regnes som et bilde av spillet
}
// Ledig plass på hver disk, det siste tallet for hver dag. Kurven kan ikke lages for dagene før vi begynte.
const ledig=D=>{const d={};for(const[n,f]of D)if(/^[A-Z]:$/i.test(n)&&f>=0)d[n]=Math.round(f*10)/10;if(Object.keys(d).length){(store.ledig||={})[key(Date.now())]=d;dirty=true}};
