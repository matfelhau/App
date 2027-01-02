/* Settings: tjenestene MAYA er koblet til. Settes inn foran start.js av build.py. */
// Her står bare om noe er koblet til, hva det leser, og knappen for å koble til eller fra. Hva du gjør med tallene, står i delen for tjenesten. Nøkler vises aldri igjen.
const kobMerke=(paa,feil)=>feil?tag('Needs you','or'):paa?tag('Connected','gr'):'';
// Feil som bare du kan rette. Er nettet borte, går det over av seg selv.
const kobFeil=()=>!!own&&(stFeil==='igjen'||['nokkel','nivaa'].includes(tnFeil));
const kobMc=()=>mcPaa||!!medNavn('Minecraft').m;
// Radene for tjenestene. innst.js legger dem i Games, AI og Data. steamMer er det som kan velges når Steam er koblet til.
function kobRader(row,btn){
  const steam=sjekkNokkel(),tw=!!stInfo?.paa,twF=stFeil==='igjen',tnF=['nokkel','nivaa'].includes(tnFeil),niva=esc((tnInfo.niva||'').replace(' Access','').toLowerCase()),sw=(id,on)=>`<input type="checkbox" class="sw" role="switch" id="${id}" ${on?'checked':''}>`;
  return{
    steam:!own?'':row('Steam',steam?'':'For your hours, achievements and wishlist',kobMerke(steam)+(steam?'<button class="bt" data-do="idel" data-id="Steam" aria-label="Change, Steam">Change</button>':btn('Connect','steamtimer'))),
    steamMer:own&&steam?[prValg(row,sw),...slValg(row,sw),row('Your key','Encrypted on this PC',btn('Remove key','steamglem'))]:null,
    twitch:row('Twitch',twF?STFEIL.igjen:tw?'Reads who is live of the streamers you picked. It can’t see who you follow or your chat':'For the streamers you pick, and when they go live',kobMerke(tw,twF)+btn('What it reads','stlesmer')+(tw?btn('Your streamers','stvis')+btn('Disconnect','stfra'):btn('Connect','stkoble'))),
    torn:TNKLAR?row('Torn',tnF?TNFEIL[tnFeil]:tnHar?`Reads your numbers${niva?` with a ${niva} key`:''}${tnD&&!(tnD.p&&tnD.bs)?`. The key doesn’t give ${ogListe([...(tnD.p?[]:['money','points']),...(tnD.bs?[]:['battle stats'])])}`:''}`:'For energy, cooldowns and travel. MAYA only reads, and never plays for you',kobMerke(tnHar,tnF)+(tnHar===null&&tnFeil!=='laast'&&own&&!demo?'':(tnHar&&!tnF?'':btn('Connect','tnkoble'))+(tnHar?btn('Remove key','tnglem'):''))):'',
    mc:kobMc()?row('Minecraft worlds',mcPaa?'Reads the numbers in your world files when the game is closed':'For what you mined, built and beat. Turn it on from the page for Minecraft',mcPaa?kobMerke(true)+btn('Turn off','mcav'):'<a class="bt" href="#spill/Minecraft">Open Minecraft</a>'):'',
    ai:own&&!demo?nyInnst(row):[],hva:row('What is sent','When MAYA looks up pictures, lyrics, release dates and free games',btn('Read','kobhva'))};
}
const KOBAPNE=[['Steam','The names and numbers of games, for pictures, release dates, prices and wishlists'],['Epic Games and HoYoverse','Nothing about you. MAYA reads the list of free games, and the icons and event dates of HoYoverse games'],['App Store','The names of games that aren’t on Steam or Epic, for their pictures'],['MusicBrainz, ListenBrainz and Cover Art Archive','The names of artists, albums and songs, for genres, covers and similar artists'],['LRCLIB','The song and the artist, for lyrics. Also for songs you have heard twice, so you can search for a line'],['Wikipedia, Wikidata and Wikimedia Commons','The names of artists, for photos and a short text'],['GitHub','Nothing about you. MAYA looks for new versions and reads its own issues there'],['Downloads','Nothing about you. MAYA gets FFmpeg, the speech model and the reader for recordings when you turn them on']];
const KOBDO={kobhva:()=>box('What is sent without signing in',`<div class="stpv">${KOBAPNE.map(([a,b])=>`<div><b>${a}</b><span class="m">${b}</span></div>`).join('')}</div>`)};
