/* Settings, Connections: tjenestene MAYA er koblet til, på ett sted. Settes inn foran start.js av build.py. */
// Her står bare om noe er koblet til, hva det leser, og knappen for å koble til eller fra. Hva du gjør med tallene, står i delen for tjenesten. Nøkler vises aldri igjen.
const kobMerke=(paa,feil)=>feil?tag('Needs you','or'):paa?tag('Connected','gr'):'';
// Feil som bare du kan rette. Er nettet borte, går det over av seg selv.
const kobFeil=()=>!!own&&(stFeil==='igjen'||tnFeil==='nokkel');
const kobMc=()=>mcPaa||!!medNavn('Minecraft').m;
function kobDel(P,row,sw,btn){
  const steam=sjekkNokkel(),tw=!!stInfo?.paa,twF=stFeil==='igjen',tnF=tnFeil==='nokkel',niva=esc((tnInfo.niva||'').replace(' Access','').toLowerCase());
  return P('Connections','Keys and sign-ins are encrypted on this PC',[
    row('Steam',steam?'Reads your hours, and achievements and wishlist if you turn them on':'For your hours from before MAYA, achievements and your wishlist',kobMerke(steam)+(steam?btn('Remove key','steamglem'):btn('Connect','steamtimer'))),
    row('Twitch',twF?STFEIL.igjen:tw?'Reads who is live of the streamers you picked. It can’t see who you follow or your chat':'For the streamers you pick, and when they go live',kobMerke(tw,twF)+btn('What it reads','stlesmer')+(tw?btn('Your streamers','stvis')+btn('Disconnect','stfra'):btn('Connect','stkoble'))),
    ...(TNKLAR?[row('Torn',tnF?TNFEIL.nokkel:tnHar?`Reads your numbers${niva?` with a ${niva} key`:''}${tnD&&!(tnD.p&&tnD.bs)?`. The key doesn’t give ${ogListe([...(tnD.p?[]:['money','points']),...(tnD.bs?[]:['battle stats'])])}`:''}`:'For energy, cooldowns and travel. MAYA only reads, and never plays for you',kobMerke(tnHar,tnF)+(tnHar===null&&tnFeil!=='laast'&&own&&!demo?'':tnHar?btn('Remove key','tnglem'):btn('Connect','tnkoble')))]:[]),
    ...(kobMc()?[row('Minecraft worlds',mcPaa?'Reads the numbers in your world files when the game is closed':'For what you mined, built and beat. Turn it on from the page for Minecraft',mcPaa?kobMerke(true)+btn('Turn off','mcav'):'<a class="bt" href="#spill/Minecraft">Open Minecraft</a>')]:[]),
    row('Music','Spotify, Apple Music, TIDAL and YouTube Music. MAYA sees the song through Windows, so there is nothing to sign in to',''),
    ...(own&&!demo?nyInnst(row):[]),
    row('Without signing in','Pictures, lyrics, release dates and free games are looked up on open pages',btn('What is sent','kobhva'))]);
}
const KOBAPNE=[['Steam','The names and numbers of games, for pictures, release dates, prices and wishlists'],['Epic Games and HoYoverse','Nothing about you. MAYA reads the list of free games and the icons of HoYoverse games'],['MusicBrainz, ListenBrainz and Cover Art Archive','The names of artists, albums and songs, for genres, covers and similar artists'],['LRCLIB','The song, artist, album and length, for lyrics'],['Wikipedia, Wikidata and Wikimedia Commons','The names of artists, for photos and a short text'],['GitHub','Nothing about you. MAYA looks for new versions and reads its own issues there'],['Downloads','Nothing about you. MAYA gets FFmpeg, the speech model and the reader for recordings when you turn them on']];
const KOBDO={kobhva:()=>box('What is sent without signing in',`<div class="stpv">${KOBAPNE.map(([a,b])=>`<div><b>${a}</b><span class="m">${b}</span></div>`).join('')}</div>`)};
