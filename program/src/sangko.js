// Sanger og spillelister startet fra MAYA. Spotify brukes bare gjennom sine egne lenker (spotify:track:), aldri gjennom innlogging eller API.
// Lenken til en sang finnes hos ListenBrainz ut fra artist, album og navn, og ellers hos MusicBrainz. Når du hørte på den, sendes aldri.
// MAYA åpner én sang om gangen og ser på det Windows sier om musikken for å vite når den neste skal i gang. Ingenting åpnes mens et spill er foran.
module.exports=d=>{
  const{fs,path,ARTDIR,nettJson,mb,tekst}=d,FIL=()=>path.join(ARTDIR,'lenker.json'),MND=30*864e5,T={takt:1e3,tikk:250,vent:12e3,sen:35e3,kald:35e3,igjen:3e3,rolig:1500,lenge:3e4,stille:2500,vekk:2500,venter:4e3,titt:40,klar:150,nett:2500,midt:600,sakte:8e3,artist:12e3,igang:1e4,navn:6e4,dvale:3e4,...d.tid};
  const vask=s=>String(s||'').replace(/[\r\n]+/g,' ').trim(),lik=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')||String(s||'').toLowerCase().trim();
  const GJEST=/\s*[([](?:feat\.?|ft\.?|featuring|with)\s+([^)\]]+)[)\]]|\s+(?:feat\.|ft\.|featuring)\s+(.+?)(?=\s+[-–]\s|\s*[([]|$)/i,gjestI=t=>{const g=GJEST.exec(t);return g?(g[1]||g[2]).split(/\s*(?:,|&|\sand\s)\s*/).filter(Boolean):[]},ren=t=>t.replace(GJEST,'').trim();
  // Spotify legger ofte til hvor sangen er fra, som «(From F1® The Movie)» og «- 2018 Remaster». Det er fortsatt samme innspilling, og oppslaget kjenner den oftest uten.
  const LAPP=/^(?:(?:(?:the|love|main|official|original|title)\s+)*(?:theme|music|song|songs)\s+)?from\b|soundtrack|motion picture|^(?:\d{4}\s+)?(?:digital(?:ly)?\s+)?remaster(?:ed)?(?:\s+\d{4})?(?:\s+version)?$|^(?:single|album|original)\s+(?:version|mix)$|^radio edit$|^(?:deluxe|bonus track|explicit|clean)\b/i,ANNEN=/\b(?:re-?mix(?:ed)?|mix|live|acoustic|version|edit|instrumental|karaoke|sped|slowed|demo|extended|cover|reprise|sessions?|vip|dub|unplugged|orchestral|piano|stripped|a ?cappella|pt|part|interlude|intro|outro|rework|bootleg|mashup|vol)\b/i,EKTE=/\b(?:re-?mix|live|acoustic|instrumental|karaoke)\b/i;
  // Hver parentes og alt etter en strek, bortsett fra det som skal bli stående. Et navn som bare er parentes, beholdes helt.
  const uten=(t,bort)=>{let u=t.replace(/\s*[([]((?:[^()[\]]|\([^()]*\))*)[)\]]/g,(h,x)=>bort(x.trim())?'':h);for(let m;m=/^(.+?)\s+[-–]\s+(.+)$/.exec(u);){if(!bort(m[2].trim()))break;u=m[1]}return u.trim()||t};
  const kort=t=>uten(ren(t),x=>LAPP.test(x)&&!EKTE.test(x)),naken=t=>uten(kort(t),x=>!ANNEN.test(x));
  // Samme sang, også når bare den ene har med noe i parentes. To forskjellige parenteser er to sanger.
  const sammeNavn=(x,y)=>{const a=lik(kort(x)),b=lik(kort(y));return a===b||a===lik(naken(y))||lik(naken(x))===b};
  // Artistene på en sang: LISA er med på «LISA feat. Tyla», men ikke på «Lisa Hilton».
  // The foran navnet er ofte med bare det ene stedet.
  const utenThe=a=>lik(String(a||'').trim().replace(/^the\s+(?=\S)/i,'')),medArtist=(alle,a)=>{const n=utenThe(a),G=String(alle||'').split(/\s*(?:,|;|\(|\bfeat\.?\s|\bft\.?\s|\bfeaturing\s|\bwith\s)\s*/i);return[alle,...G,...G.flatMap(x=>x.split(/\s+(?:&|and|x|\+|vs\.?)\s+|\s*\/\s*/i))].some(x=>x&&utenThe(String(x).replace(/\)$/,''))===n)};
  // Spotify og tjenesten nevner ofte ikke like mange artister. Da holder det at alle fra den korteste lista er med på den andre.
  const allMed=(alle,a)=>medArtist(alle,a)||(L=>L.length>1&&L.every(x=>medArtist(alle,x)))(String(a||'').split(/\s*(?:,|;|\s&\s|\bfeat\.?\s|\bft\.?\s|\bfeaturing\s|\bwith\s)\s*/i).map(x=>x.replace(/^\(|\)$/g,'')).filter(x=>lik(x)));
  const nokkel=s=>lik(s.a)+'|'+lik(s.t);

  /* ---------- Fra navn til lenke ---------- */
  // Husk={nøkkel: {i:[id, …], d: når, m: hvor grundig det ble lett, n: ganger uten treff, eg: 1 når du limte inn lenken selv}}. En lenke glemmes aldri. En tom liste betyr at sangen ikke fantes noe sted, og da letes det igjen etter én dag, så to, så fire. Ligger sammen med artistbildene og slettes med dem.
  let runde=0,Husk=null,laast=0,neste=0,kø=Promise.resolve();
  // Er filen låst av et annet program, sier laast når det ble prøvd. Da leses den på nytt før noe lagres, så lenkene i den ikke blir skrevet over.
  const husk=()=>{const n=Date.now();if(!Husk||laast&&Math.abs(n-laast)>=1e3)hentHusk(n);return Husk},hentHusk=n=>{let t='',o;try{t=fs.readFileSync(FIL(),'utf8');laast=0}catch(e){laast=e.code==='ENOENT'?0:n||1}try{o=JSON.parse(t)}catch{}Husk||={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k in o)if(!Object.hasOwn(Husk,k))Husk[k]=o[k]};
  const lagre=()=>{if(laast)hentHusk(Date.now());if(laast)return;try{fs.mkdirSync(ARTDIR,{recursive:true});fs.writeFileSync(FIL()+'.tmp',JSON.stringify(Husk));fs.renameSync(FIL()+'.tmp',FIL())}catch{}};
  // Et tomt svar fra før 0.142.0 teller ikke, for da ble det lett med feil navn. Trykker du på sangen, letes det på nytt etter noen minutter.
  // m:1 kunne gi treff på deler av et artistnavn. Sjekk disse lenkene igjen, men behold det du limte inn selv.
  const GRUNDIG=2,kjent=(s,trykk=false)=>{if(s.id)return[s.id];const x=husk()[nokkel(s)];return x&&Array.isArray(x.i)&&(x.i.length&&(x.eg||x.m!==1)||x.m===GRUNDIG&&x.d<=Date.now()&&Date.now()-x.d<(trykk?6e5:Math.min(MND,2**((x.n||1)-1)*864e5)))?x.i:null};
  // Windows gir ofte bare den første artisten, mens tjenesten vil ha alle. Derfor prøves gjestene fra navnet også, og så navnet uten det som er lagt til.
  function former(s){
    const G=gjestI(s.t),V=[[s.a,s.al,s.t]],k=kort(s.t),først=s.a.split(/\s*(?:,|;|\s&\s)\s*/)[0];if(k!==s.t)V.push([s.a,'',k]);if(G.length){const alle=[s.a,...G].join(', ');V.push([alle,'',s.t],[alle,'',ren(s.t)],[alle,'',k],[s.a,'',ren(s.t)])}
    if(s.al)V.push([s.a,'',s.t]);if(først&&først!==s.a)V.push([først,'',k]);const n=naken(s.t);V.push([s.a,'',n],[s.a,'',n.replace(/\s+[-–]\s+(.+)$/,' ($1)')]);const sett=new Set;return V.filter(x=>{const n=x.join('\n').toLowerCase();return!sett.has(n)&&sett.add(n)});
  }
  const idene=x=>(x?.[0]?.spotify_track_ids||[]).filter(i=>/^[A-Za-z0-9]{22}$/.test(i)).slice(0,4);
  // ListenBrainz kjenner ikke alle lenker: av Alter Ego av LISA har den bare singlene. MusicBrainz har lenken på selve innspillingen, så da finner vi den der.
  // Bare samme sang av samme artist godtas, og er lengden kjent, må den stemme. Finnes den både med og uten gjest, går den som ligner mest, først.
  const MBID=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,langt=(s,ms)=>s.d>0&&ms>0&&Math.abs(ms/1e3-s.d)>12;
  async function hosMusicBrainz(s,spor,mb){
    const [gjest]=gjestI(s.t),a=utenThe(s.a),sett=new Set,poeng=x=>(gjest?medArtist(x.artist_credit_name,gjest):utenThe(x.artist_credit_name)===a)*2+(!!s.al&&lik(x.release_name)===lik(s.al));
    const velg=(R,n)=>(Array.isArray(R)?R:[]).filter(x=>MBID.test(x?.recording_mbid)&&!sett.has(x.recording_mbid)&&sammeNavn(String(x.recording_name),s.t)&&medArtist(x.artist_credit_name,s.a)).sort((x,y)=>poeng(y)-poeng(x)).slice(0,n);
    const prøv=async V=>{
      // Windows gir ofte bare den første artisten. MusicBrainz vet hvem de andre er, så ListenBrainz spørres én gang til med alle.
      const alle=V.map(x=>[String(x.artist_credit_name).replace(/\s+(?:feat\.?|ft\.?|&|and|x)\s+/gi,', '),String(x.recording_name)]).find(x=>lik(x[0])!==lik(s.a));if(alle){const x=await spor('/spotify-id-from-metadata/json?'+new URLSearchParams({artist_name:alle[0],release_name:'',track_name:alle[1]})),I=idene(x);if(I.length)return I}
      for(const x of V){sett.add(x.recording_mbid);const r=await mb(`recording/${x.recording_mbid}?inc=url-rels&fmt=json`).catch(e=>{if(e.kode===404)return null;throw e});if(langt(s,r?.length))continue;const I=(r?.relations||[]).map(q=>/^https:\/\/open\.spotify\.com\/track\/([A-Za-z0-9]{22})$/.exec(q?.url?.resource)?.[1]).filter(Boolean);if(I.length)return[...new Set(I)].slice(0,4)}return[]};
    const I=await prøv(velg(await spor('/recording-search/json?'+new URLSearchParams({query:s.a+' '+kort(s.t)})),3));if(I.length)return I;
    // Søket over gir bare noen få treff. MusicBrainz sitt eget søk gir flere utgaver av den samme sangen, med lengde, og en av dem har oftest lenken.
    const q=x=>`"${x.replace(/[\\"]/g,'\\$&')}"`,r=await mb('recording?query='+encodeURIComponent(`recording:${q(naken(s.t))} AND artist:${q(s.a)}`)+'&limit=50&fmt=json'),V=velg((r?.recordings||[]).filter(x=>!langt(s,x?.length)).map(x=>({recording_mbid:x.id,recording_name:x.title,artist_credit_name:(x['artist-credit']||[]).map(c=>(c.name||'')+(c.joinphrase||'')).join(''),release_name:x.releases?.[0]?.title||''})),4);
    for(const x of V){const J=idene(await spor('/spotify-id-from-mbid/json?'+new URLSearchParams({recording_mbid:x.recording_mbid})));if(J.length)return J}return prøv(V);
  }
  async function slaaOpp(s,nr,trykk){ // trykk er false, eller en funksjon som sier om det fortsatt er denne sangen du venter på
    if(nr!==runde)return [];
    const før=kjent(s,!!trykk);if(før)return før;let I=[];
    const BORTE=Error('BORTE'),KLAR=Error('KLAR'),her=()=>{if(nr!==runde||trykk&&!trykk())throw BORTE;if(d.spiller())throw Error('SPILL')},spor=async vei=>{her();
      // Plassen tas først når det er din tur, så en sang du har gått fra, ikke holder av noen. Et trykk går foran, og bruker svaret hvis sangen alt ble slått opp imens.
      for(let v;(v=neste-Date.now())>0&&v<=6e4||!trykk&&haster();){await pust(v>0?Math.min(v,T.titt):T.titt);her();if(trykk&&kjent(s,true))throw KLAR}neste=Date.now()+T.takt;const x=await nettJson('labs.api.listenbrainz.org',vei,d.ADRESSE);if(nr!==runde)throw BORTE;return x};
    try{for(const[a,r,t]of former(s)){
      const x=await spor('/spotify-id-from-metadata/json?'+new URLSearchParams({artist_name:a,release_name:r,track_name:t}));
      if(!Array.isArray(x))throw Error('NETT: svar');I=idene(x);if(I.length)break;
    }
    if(!I.length){I=await hosMusicBrainz(s,spor,async v=>{her();const r=await mb(v);if(nr!==runde)throw BORTE;return r});if(nr!==runde)return []}}catch(e){if(e===BORTE)return [];if(e===KLAR)return kjent(s,true);if(d.spiller())throw Error('SPILL');throw e}
    const g=husk()[nokkel(s)];if(g?.eg)return g.i;Husk[nokkel(s)]={i:I,d:Date.now(),m:GRUNDIG,...(I.length?{}:{n:Math.min(9,(g?.m===GRUNDIG&&g.n||0)+1)})};lagre();if(trykk&&roligN){roligN=0;rolig()}return I;
  }
  // Ett oppslag om gangen, også når mange sanger spørres om samtidig. Et trykk går utenom køen, så det aldri venter på dem som slås opp på forhånd, eller på en sang du trykket på før og har gått fra.
  const finn=(s,trykk=false)=>{const nr=runde;if(trykk)return slaaOpp(s,nr,trykk);const p=kø.then(()=>slaaOpp(s,nr,false));kø=p.catch(()=>{});return p};
  // Sangene på siden slås opp på forhånd, rolig og én om gangen, så et trykk går rett til Spotify. Etter dem kommer sangene i spillelistene, enda roligere. Det som feilet, legges bakerst. Svarer ikke nettet, prøves det igjen etter ett minutt, så to, høyst ti, og etter et spill fortsetter det av seg selv.
  let Vent=[],Lister=[],gaar=false,roligT=0,roligN=0;const haster=()=>!!K&&status.s==='finner',mangler=L=>L.filter(s=>!kjent(s)),pust=ms=>new Promise(r=>setTimeout(r,ms));
  const rolig=async()=>{
    if(gaar)return;clearTimeout(roligT);gaar=true;const nr=runde;let nei=0;
    while((Vent.length||Lister.length)&&!d.spiller()){
      if(haster()){await pust(T.rolig);continue}const side=Vent.length>0,L=side?Vent:Lister,s=L.shift();if(kjent(s))continue;
      try{await finn(s);nei=roligN=0}catch(e){if(e.message==='SPILL'){L.unshift(s);break}L.push(s);if(++nei>2||roligN)break}for(let v=side?T.rolig:T.sakte;v>0&&(side||!Vent.length);v-=T.rolig)await pust(Math.min(v,T.rolig));
    }
    gaar=false;if(Vent.length||Lister.length)roligT=setTimeout(rolig,nr!==runde?T.rolig:d.spiller()?T.igang:Math.min(6e5,T.navn*2**Math.min(9,roligN++)));
  };
  const sang=x=>{const s=Array.isArray(x)?x:[],u={t:tekst(vask(s[0]),200),a:tekst(vask(s[1]),200),al:tekst(vask(s[2]),200),d:s[3]>0&&s[3]<36e3?+s[3]:0,id:/^[A-Za-z0-9]{22}$/.test(s[4])?s[4]:''};return u.t&&u.a||u.id&&!u.t&&!u.a?u:null};

  /* ---------- Fra lenke til navn ---------- */
  // Limer du inn sanger fra Spotify, er alt vi får, én lenke per sang. MusicBrainz kjenner en del av dem. Resten finnes oftest blant de mest hørte sangene til de samme artistene og de som ligner, for ListenBrainz vet hvilke lenker de har.
  // Nettsidene og oEmbed til Spotify brukes ikke: vilkårene deres sier at navnene ikke kan samles. Det som ikke finnes, får navnet av Windows når sangen spilles. Navnene ligger i Husk som «id <lenken>»: {v: [sang, artist, album, sekunder] eller null, d: når, n: ganger uten treff}.
  const SPID=/^[A-Za-z0-9]{22}$/,navnet=id=>husk()['id '+id]?.v||null,lett=id=>{const x=husk()['id '+id];return!!x&&(!!x.v||x.d<=Date.now()&&Date.now()-x.d<Math.min(MND,2**((x.n||1)-1)*864e5))};
  const giNavn=(id,t,a,al='',s=0)=>{const v=[t,a,al].map(x=>tekst(vask(x),200));if(!v[0]||!v[1])return false;husk()['id '+id]={v:[...v,s>0?Math.round(s):0],d:Date.now()};const k=nokkel({t:v[0],a:v[1]});if(!Husk[k]?.i?.length)Husk[k]={i:[id],d:Date.now(),m:GRUNDIG};return true};
  // MusicBrainz er ofte for travel til å svare. Da letes det likevel, ut fra artistene du alt har: først de i spillelistene, så de du hører mest på.
  // navnH er hvorfor det står stille: 'spill' mens et spill er foran, 'nett' når tjenesten ikke svarte. Begge deler fortsetter av seg selv.
  let Uten=new Set,Kjente=[],navner=false,navnH='',navnT=0,navnFeil=0;
  // Sanger du har hørt, har ofte lenken fra før. Da trengs ikke nettet.
  function navnHerfra(){if(!Uten.size||!Kjente.length)return;const M=new Map;for(const s of Kjente)for(const i of husk()[nokkel(s)]?.i||[])if(!M.has(i))M.set(i,s);let ny=false;for(const i of[...Uten]){const s=M.get(i);if(s&&giNavn(i,s.t,s.a,s.al,s.d)){Uten.delete(i);ny=true}}if(ny)lagre()}
  const navnSiden=(h,ms)=>{navnH=h;clearTimeout(navnT);navnT=setTimeout(()=>{if(d.spiller())return navnSiden('spill',T.igang);navngi()},ms)};
  async function navngi(){
    if(navner)return;clearTimeout(navnT);if(!Uten.size){navnH='';return}if(d.spiller())return navnSiden('spill',T.igang);navner=true;navnH='';let V=new Set;
    const nr=runde,her=()=>{if(nr!==runde)throw Error('BORTE');if(d.spiller())throw Error('SPILL')},mens=async()=>{while(haster()){await pust(T.rolig);her()}},kall=async(vert,vei,kropp)=>{for(let n=0;;n++){await mens();her();try{const x=await nettJson(vert,vei,d.ADRESSE,kropp);her();await pust(T.takt);her();return x}catch(e){her();if(e.kode===404||e.kode===400)return null;if(n>1)throw e;await pust(T.nett*(n+1))}}};
    try{while(Uten.size){
      V=new Set([...Uten].filter(i=>!lett(i)).slice(0,1000));const A=new Map,L=[...V];for(const i of[...Uten])if(V.has(i)||lett(i))Uten.delete(i);let feil=false;
      const art=(id,n,fro=0)=>{if(!MBID.test(id))return;const x=A.get(id)||A.set(id,{n:0,sett:0,fro}).get(id);x.n+=n},ta=(id,...v)=>{if(!V.has(id)||!giNavn(id,...v))return false;V.delete(id);return true},stans=e=>{if(['BORTE','SPILL'].includes(e.message))throw e;feil=true};
      const lenker=async()=>{for(let i=0;i<L.length;i+=40){await mens();const r=await mb('url?'+L.slice(i,i+40).map(x=>'resource='+encodeURIComponent('https://open.spotify.com/track/'+x)).join('&')+'&inc=recording-rels+artist-credits&fmt=json').catch(e=>{if(e.kode===404)return null;throw e});her();
        for(const u of r?.urls||(r?.resource?[r]:[])){const x=(u?.relations||[]).map(q=>q?.recording).find(q=>q?.title),C=x?.['artist-credit']||[],id=String(u.resource).slice(-22);if(!x)continue;ta(id,x.title,C.map(c=>(c.name||'')+(c.joinphrase||'')).join(''),'',x.length/1e3);for(const c of C)art(c.artist?.id,3)}lagre()}};
      // Én sang per artist er nok til å finne nummeret deres.
      const fro=async()=>{const S=new Map;for(const s of Kjente){const k=lik(s.a);if(k&&!S.has(k)&&S.size<50)S.set(k,s)}if(!S.size)return;const r=await kall('labs.api.listenbrainz.org','/acr-lookup/json',[...S.values()].map(s=>({artist_credit_name:s.a,recording_name:kort(s.t)})));for(const x of(Array.isArray(r)?r:[]).sort((p,q)=>p.index-q.index))for(const id of x.artist_mbids||[])art(id,1,1)};
      const sett=new Set,leter=async venter=>{for(let runder=0;V.size&&runder<90;runder++){
        // Artistene med flest treff først. De du alt har, letes det bare hos selv til det blir treff. Den som gir treff, letes det dypere hos.
        const n=[...A].filter(([,x])=>x.n>=1&&x.sett<(x.n>=2?2:1)+x.fro).sort((x,y)=>y[1].n/(1+2*y[1].sett)-x[1].n/(1+2*x[1].sett))[0];if(!n){if(venter()){await pust(T.rolig);her();continue}break}const[id,x]=n,bare=x.fro&&!x.sett,dypt=x.sett===1+x.fro;x.sett++;
        const r=await kall('api.listenbrainz.org',`/1/lb-radio/artist/${id}?mode=easy&max_similar_artists=${bare||dypt?0:6}&max_recordings_per_artist=${bare||dypt?400:100}&pop_begin=0&pop_end=100`),av=new Map;
        const M=Object.values(r||{}).flat().filter(q=>MBID.test(q?.recording_mbid)&&!sett.has(q.recording_mbid)&&sett.add(q.recording_mbid)).sort((p,q)=>(q.total_listen_count||0)-(p.total_listen_count||0)).slice(0,800);for(const q of M)av.set(q.recording_mbid,q.similar_artist_mbid);
        for(let i=0;i<M.length&&V.size;i+=400){const S=await kall('labs.api.listenbrainz.org','/spotify-id-from-mbid/json',M.slice(i,i+400).map(q=>({recording_mbid:q.recording_mbid})));let ny=false;for(const q of Array.isArray(S)?S:[])for(const s of q?.spotify_track_ids||[])if(ta(s,q.track_name,q.artist_name,q.release_name)){ny=true;art(av.get(q.recording_mbid),1)}if(ny)lagre()}
      }};
      let igjen=true,stopp=null;const m=lenker().catch(e=>{try{stans(e)}catch(q){stopp=q}}).finally(()=>igjen=false);
      try{await fro().catch(stans);await leter(()=>igjen)}catch(e){stans(e)}finally{await m}if(stopp)throw stopp;
      if(feil){for(const i of V)Uten.add(i);lagre();throw Error('NETT')}
      for(const i of V)husk()['id '+i]={v:null,d:Date.now(),n:Math.min(9,(husk()['id '+i]?.n||0)+1)};navnFeil=0;lagre();
    }}catch(e){if(nr===runde){for(const i of V)if(!lett(i))Uten.add(i);if(e.message==='SPILL')navnSiden('spill',T.igang);else if(e.message!=='BORTE'&&navnFeil<6)navnSiden('nett',T.navn*2**navnFeil++);else{navnFeil=0;Uten=new Set}}}finally{navner=false;if(nr!==runde&&Uten.size)navnSiden('',T.rolig)}
  }
  // Sangen hadde bare en lenke. Windows sier hva den heter når den spiller.
  function laer(s,m){giNavn(s.id,m.t,m.a,m.al||'',m.d);lagre();s.t=tekst(vask(m.t),200);s.a=tekst(vask(m.a),200);s.al=tekst(vask(m.al),200);s.d=m.d>0?m.d:0}

  /* ---------- Avspillingen ---------- */
  // Rekkefølgen er O (numre i L), og j er plassen i den. sh og re er shuffle og repeat for lista, og egne antallet du startet med. Bak dem kommer etter: sanger du liker, som siden har valgt, når lista er slutt og repeat er av.
  // K={L: sangene, i: den som er i gang, prøvd: lenker prøvd på den, til: frist for at den skal høres, hørt, rest: sekunder igjen sist}. Status til siden: {s:'finner'|'aapnet'|'spiller'|'ferdig'|'trykk'|'ukjent'|'spill'|'nett'|'byttet', i, n, t, a}.
  let K=null,klokke=null,sett0=0,status={s:''};
  const si=(s,o={})=>{const x=K?.L[K.i];status={s,i:K?.i??0,n:K?.L.length??0,id:K?.id||'',t:x?.t||'',a:x?.a||'',hopp:K?.hopp||0,nett:K?.nett||0,paa:!!K,sh:!!K?.sh,re:K?.re||'None',egne:K?.egne??0,...(K&&K.i>=K.egne&&!x.q?{id:''}:{}),...o}};
  // Hjelperen kan være midt i noe annet, eller nettopp startet. Lenken venter til den har sagt at vinduet er tatt hånd om, ellers popper Spotify opp.
  const gjem=()=>{const p=d.klar?d.klar():new Promise(r=>setTimeout(r,T.klar));d.trykk?.('husk');return p};
  // Vinduet til Spotify slippes når sangen er i gang. Må du trykke Play selv, får du se det.
  const slipp=(k,s)=>{if(k?.gjemt){k.gjemt=false;d.trykk?.(s==='trykk'?'vis':'minimer')}},slutt=s=>{slipp(K,s);si(s,{paa:false});K=null;clearInterval(klokke);klokke=null};
  // Lange navn kan være kuttet i lista, så da holder begynnelsen.
  const samme=(m,s)=>{const a=lik(m.a),b=lik(s.a),t=String(m.t||'');return(sammeNavn(t,s.t)||s.t.length>=115&&lik(kort(t)).startsWith(lik(kort(s.t))))&&(!a||!b||allMed(m.a,s.a)||allMed(s.a,m.a)||s.a.length>=115&&a.startsWith(b)||m.a.length>=115&&b.startsWith(a))};
  // Er sangen du trykket på, alt lastet i Spotify, trengs ingen lenke. Står den på pause, fortsetter den der den var. Spiller den, begynner den på nytt.
  async function lastet(k,s){
    const m=d.mus();if(!økt(m)||!samme(m,s))return false;const p=(m.p||0)+(m.s==='spiller'?(Date.now()-m.at)/1e3:0),slutten=m.d>0&&m.d-p<3;k.I=null;if(m.s==='spiller'||slutten)d.trykk?.('seek 0');
    const nr=k.nr;if(m.s==='pause'){d.trykk?.('play');await til(T.vekk,()=>K!==k||nr!==k.nr||d.spiller()||d.mus()?.s==='spiller')}if(K!==k||nr!==k.nr)return true;if(d.mus()?.s!=='spiller'||!samme(d.mus(),s))return false;
    k.I=[];k.prøvd=0;k.sist=k.fra=Date.now();k.til=Date.now()+T.vent;k.før='';k.spolt=m.s==='spiller'||slutten?Date.now():0;k.rest=1/0;k.gang=3;k.trykt=0;k.midt=-1;return true;
  }
  // Svarer ikke nettet, prøves det igjen. Først etter det går lista videre, og sangen er aldri «ikke funnet» av den grunn.
  async function lenkene(s,ute){for(let n=0;!ute();n++)try{return kjent(s,true)||await Promise.race([finn(s,()=>!ute()),new Promise((_,nei)=>setTimeout(nei,T.lenge,Error('SEIN')))])}catch(e){if(e.message==='SPILL'||e.message==='SEIN'||n>1||ute())throw e;await pust(T.nett*(n+1))}}
  async function start(k){
    // Neste og forrige kan ende på samme sang før det første oppslaget svarer.
    const nr=k.nr=(k.nr||0)+1,ute=()=>K!==k||nr!==k.nr;
    k.aapnet=false;const s=k.L[k.i],trykk=k.trykket;k.trykket=false;si('finner');if(trykk&&await lastet(k,s))return;if(ute())return;
    let I;try{I=await lenkene(s,ute)}catch(e){if(ute())return;if(e.message==='SPILL')return slutt('spill');k.nett++;k.strek++;if(k.L.length<2||k.strek>2||k.nett+k.nei>=k.L.length||!frem(k))return slutt('nett');return start(k)}
    if(ute())return;if(d.spiller())return slutt('spill');k.strek=0;
    // Finnes ingen av sangene, stopper det, også når lista gjentas. Trykket du på én sang som ikke finnes, kommer det ikke en annen i stedet.
    if(!I.length){k.hopp++;k.nei++;if(k.egne===1&&k.i===0&&!k.spilt||k.nei>=k.L.length||!frem(k))return slutt(k.egne===1||k.nei>=k.L.length?'ukjent':'ferdig');return start(k)}
    k.gjemt=true;await gjem();if(ute())return;k.I=I;k.prøvd=0;await aapne(k);
  }
  async function aapne(k,pauset=false){if(k.åpner)return;const nr=k.nr,m=d.mus();k.før=m?.t?`${m.t}\n${m.a}`:'';k.hørt=false;k.rest=1/0;k.trykt=0;k.gang=0;k.varI=pauset;k.vekket=!økt(m);k.midt=0;k.kald=!økt(m);k.til=Date.now()+(k.kald?T.kald:T.vent);k.fra=Date.now();si('aapnet',{kald:k.kald});await lenken(k);if(K===k&&nr===k.nr)k.til=Math.max(k.til,Date.now()+(k.kald?T.kald:T.vent)/2)}
  // Var Spotify lukket, åpner den ofte bare forsiden første gang. Da åpnes lenken en gang til når den er klar, høyst to ganger, og aldri etter at sangen er hørt.
  const økt=m=>!!m&&['spiller','pause'].includes(m.s);const til=async(ms,sant)=>{const s=Date.now()+ms;while(!sant()&&Date.now()<s)await new Promise(r=>setTimeout(r,T.titt))};
  // Spiller Spotify noe fra før, viser lenken bare siden til sangen, og den gamle sangen fortsetter. Derfor pauses den først. Prøvd mot ekte Spotify 28.12.2026: 0 av 4 uten pause, 7 av 7 med.
  // Lot den gamle sangen seg ikke pause, vet vi når den er ferdig. Det som begynner da, er bare den neste i Spotify.
  const gammel=(k,m)=>{if(m?.s==='spiller'&&[k.før,k.gml].includes(`${m.t}\n${m.a}`))k.ende=m.d>0?m.at+(m.d-(m.p||0))*1e3:1};
  async function lenken(k){
    if(k.åpner)return;k.åpner=true;k.gang++;const nr=k.nr,s=k.L[k.i],stopp=()=>K!==k||d.spiller(),ute=()=>stopp()||nr!==k.nr;
    const pause=()=>{k.varI=true;d.trykk?.('pause');return til(T.stille,()=>stopp()||d.mus()?.s!=='spiller')};
    try{await til(T.venter,()=>ute()||d.mus()?.s!=='venter');if(!ute()&&d.mus()?.s==='spiller')await pause();
      
      // Har Spotify stått på pause en stund, kan lenken gjøre ingenting. Et kort Play og Pause først vekker den. Prøvd mot ekte Spotify 28.12.2026: 0 av 10 uten, 3 av 3 med. Var Spotify lukket, trengs det ikke.
      if(!ute()&&!k.vekket&&!k.varI&&økt(d.mus())&&!samme(d.mus(),s)){k.vekket=true;d.trykk?.('play');await til(T.vekk,()=>ute()||d.mus()?.s==='spiller');if(!ute()&&d.mus()?.s==='spiller')await pause()}
      if(!ute()){k.kald=!økt(d.mus());{const g=d.mus();k.gml=g?.t?`${g.t}\n${g.a}`:'';k.ende=0;gammel(k,g)}k.nytt='';k.aapnet=true;await d.apne('spotify:track:'+k.I[k.prøvd],k.kald).catch(()=>{})}
    }finally{k.åpner=false}
    // Når Pause er bekreftet, trenger ikke den nye sangen å vekke Spotify igjen.
    if(K!==k)return;if(nr===k.nr)k.sist=Date.now();else if(k.I)return aapne(k,k.varI);
  }
  const bland=L=>{for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},sett=(k,j)=>{k.j=j;k.i=k.O[j];return true};
  // Den neste i rekkefølgen. false når det ikke er flere. Blandes lista på nytt, kommer ikke den som nettopp var, først.
  const utAv=k=>{if(k.L[k.i].ute){k.O.splice(k.j,1);return true}};
  function frem(k){
    if(utAv(k))k.j--;
    // Sanger du har lagt i kø, går først. De spilles én gang og er så ute, og lista fortsetter der den var.
    if(k.kø.length){const s=k.kø.shift();/* En sang du flyttet opp fra lista, er fortsatt den samme i lista. */if(s.fra!==undefined){k.O.splice(k.j+1,0,s.fra);return sett(k,k.j+1)}s.ute=true;k.L=[...k.L,s];k.O.splice(k.j+1,0,k.L.length-1);return sett(k,k.j+1)}
    if(k.j+1<k.O.length)return sett(k,k.j+1);
    if(k.re!=='None'&&k.O.length){if(k.sh){const sist=k.i;bland(k.O);if(k.O[0]===sist)k.O.push(k.O.shift())}return sett(k,0)}
    if(!k.etter.length)return false;k.O=[...k.O,...k.etter.map((_,i)=>k.L.length+i)];k.L=[...k.L,...k.etter];k.etter=[];return sett(k,k.j+1);
  }
  const bytt=k=>{k.I=null;k.hørt=false;k.spolt=0;start(k)},videre=()=>{const k=K;return frem(k)?bytt(k):slutt('ferdig')};
  // Den samme sangen om igjen spoles til begynnelsen, for Spotify åpner ikke en sang som alt er i gang.
  const forfra=k=>{k.spolt=k.null=Date.now();k.rest=1/0;d.trykk?.('seek 0')};
  // Er sangen ferdig av seg selv, gjelder også «gjenta denne».
  function ferdig(k,spiller){
    const samme=!k.L[k.i].ute&&!k.kø.length&&(k.re==='Track'||k.re==='List'&&k.O.length===1);if(!samme)return videre();if(spiller&&!k.spolt)return forfra(k);bytt(k);
  }
  // Shuffle blander det som kommer etter sangen som spiller. Slås den av, går lista videre derfra i sin egen rekkefølge.
  // Sangene etter lista (e) som ligger i rekkefølgen og ikke er spilt, tas ut igjen og legges fremst i etter.
  const etterUt=k=>{const U=[];k.O=k.O.filter((i,j)=>{const s=k.L[i];if(j<=k.j||!s.e||s.ute)return true;if(k.kø.some(q=>q.fra===i))return true;U.push({...s});s.ute=true;return false});k.etter=[...U,...k.etter]};
  // Kjenner vi lenken til nok av sangene, brukes bare de. Ellers følger resten med, og den som ikke finnes, hoppes over.
  const etterInn=L=>{const S=(Array.isArray(L)?L:[]).slice(0,200).map(sang).filter(Boolean).map(s=>({...s,e:1})),V=S.filter(s=>kjent(s)?.length);return V.length>=8?V:[...V,...S.filter(s=>!V.includes(s)&&!kjent(s))]};
  function blandet(k,paa){k.sh=paa;const alle=k.L.map((_,i)=>i).filter(i=>i===k.i||!k.L[i].ute&&!k.kø.some(s=>s.fra===i));if(paa){k.O=[k.i,...bland(alle.filter(i=>i!==k.i))];k.j=0}else{const før=k.O?.[k.j-1];k.O=alle;if(k.L[k.i].ute){alle.splice(alle.indexOf(k.i),1);alle.splice(alle.indexOf(før)+1,0,k.i)}k.j=alle.indexOf(k.i)}}
  // Lista ble endret mens den spiller. Sangen som er i gang, fortsetter, og resten følger den nye rekkefølgen. Er sangen tatt ut, kommer den som sto etter, og den utatte spilles ikke igjen (ute). Med shuffle beholdes rekkefølgen, og nye sanger kommer et tilfeldig sted etter denne.
  function nyListe(k,o){
    if(!o||!k.id||o.id!==k.id||!Array.isArray(o.L))return false;const N=o.L.slice(0,1000).map(sang).filter(Boolean),M=new Map,til=new Map,tatt=new Set,nk=s=>[s.id&&'i'+s.id,s.t&&'n'+nokkel(s)].filter(Boolean);
    N.forEach((s,i)=>nk(s).forEach(n=>M.has(n)?M.get(n).push(i):M.set(n,[i])));const L=[...N],legg=i=>{til.set(i,L.length);L.push(k.L[i])};
    k.L.forEach((s,i)=>{if(i>=k.egne&&!s.ute)return legg(i);if(!s.q&&(!s.ute||i===k.i))for(const n of nk(s)){const x=M.get(n)?.find(x=>!tatt.has(x));if(x!==undefined){tatt.add(x);til.set(i,x);return}}if(i===k.i){s.ute=true;legg(i)}});
    const i=til.get(k.i),egen=x=>x<N.length,resten=k.O.map(x=>til.get(x)).filter(x=>x!==undefined);let P;
    if(k.sh){P=resten;N.forEach((_,x)=>{if(!tatt.has(x)){const j=P.indexOf(i);P.splice(j+1+(Math.random()*(P.length-j)|0),0,x)}})}
    else{const ute=L[i].ute,før=resten.slice(0,resten.indexOf(i)).findLast(egen);P=[...N.keys(),...resten.filter(x=>!egen(x)&&!(ute&&x===i))];if(ute)P.splice(før===undefined?0:før+1,0,i)}
    k.kø=k.kø.filter(s=>s.fra===undefined||til.has(s.fra));for(const s of k.kø)if(s.fra!==undefined)s.fra=til.get(s.fra);P=P.filter(x=>x===i||!k.kø.some(s=>s.fra===x));
    k.L=L;k.O=P;k.i=i;k.j=P.indexOf(i);k.egne=N.length;status={...status,i,n:L.length,egne:k.egne,id:egen(i)||L[i].q?k.id:''};if(k.hørt)neste1(k);return true;
  }
  // Køen: {inn: [{q: id fra siden, s: sangen}], i: plassen, 0 er fremst, uten er bakerst} eller {ut: [q, …]}. Flytting: {flytt: id i køen eller plassen blant dem som kommer, n: navnet på den, til: plassen, ko: 1 når den skal i køen, q: id den får der}.
  const KØMAKS=200,køQ=q=>/^[a-z0-9]{1,24}$/.test(q)?q:'';
  const has1=(o,n)=>Object.prototype.hasOwnProperty.call(o,n),navn1=s=>s.t+'\n'+s.a;
  function køFlytt(k,o){
    const til=o.til;if(!Number.isInteger(til)||til<0)return false;
    if(typeof o.flytt==='string'){const i=k.kø.findIndex(s=>s.q===o.flytt);if(i<0)return false;const[s]=k.kø.splice(i,1);k.kø.splice(til,0,s);if(k.hørt)neste1(k);return true}
    // Har lista gått videre siden du så den, står en annen sang på plassen, og da gjøres ingenting.
    const n=o.flytt,q=køQ(o.q);if(!Number.isInteger(n)||!o.ko===!!q||q&&(k.kø.length>=KØMAKS||k.kø.some(s=>s.q===q)))return false;const s=kommer(k,1/0)[n];if(!s||navn1(s)!==o.n)return false;
    const hale=()=>k.O.slice(k.j+1).filter(i=>!k.L[i].ute);if(Math.max(n,q?0:til)>=hale().length){
      // Plassen er blant sangene etter lista, eller på neste runde av den. De settes inn bak, i samme rekkefølge som før.
      if(k.re==='None'){k.O=[...k.O,...k.etter.map((_,i)=>k.L.length+i)];k.L=[...k.L,...k.etter];k.etter=[]}else if(!k.sh){k.O=[...k.O.slice(k.j),...k.O.slice(0,k.j)];k.j=0}}
    const H=hale(),[i]=H.splice(n,1);if(i===undefined)return false;if(q)k.kø.splice(til,0,{...k.L[i],q,fra:i});else{H.splice(til,0,i);/* Sangen hører til der du slapp den: blant dem fra lista, eller blant dem som kommer etter den. */const før=k.L[H[til-1]],nest=k.L[H[til+1]];if(før?.e)k.L[i].e=1;else if(nest&&!nest.e)delete k.L[i].e}k.O=[...k.O.slice(0,k.j+1),...H];if(k.hørt)neste1(k);return true;
  }
  function køEndre(k,o){
    if(o&&has1(o,'flytt'))return køFlytt(k,o);
    // En sang fra lista som tas ut av køen, går tilbake og er den første som kommer derfra.
    if(Array.isArray(o?.ut)){const n=k.kø.length,B=k.kø.filter(s=>o.ut.includes(s.q));k.kø=k.kø.filter(s=>!o.ut.includes(s.q));k.O.splice(k.j+1,0,...B.map(s=>s.fra).filter(x=>x!==undefined));return k.kø.length<n}
    const N=(Array.isArray(o?.inn)?o.inn:[]).slice(0,KØMAKS-k.kø.length).map(x=>{const s=sang(x?.s),q=køQ(x?.q);return s&&q&&!k.kø.some(y=>y.q===q)?{...s,q}:null}).filter(Boolean);if(!N.length)return false;
    k.kø.splice(Number.isInteger(o.i)?Math.max(0,o.i):k.kø.length,0,...N);if(k.hørt)neste1(k);return true;
  }
  // Det som kommer etter køen, slik lista er nå. Blandes den på nytt når den er slutt, vet ingen hva som kommer da.
  // Er det mange igjen av lista, vises de første, og de fire første etter den. hopp er hvor mange som ikke vises mellom dem.
  const visNx=k=>{const A=kommer(k,1/0),E=k.re==='None'?A.findIndex(s=>s.e):-1;if(E<0)return{nx:A.slice(0,12),gjemt:0};const egne=Math.min(E,12),til=Math.max(egne+4,12);return{nx:[...A.slice(0,egne),...A.slice(E,E+til-egne)],gjemt:E-egne}};
  const kommer=(k,n=12)=>{if(k.re==='Track')return[];const R=k.O.slice(k.j+1).map(i=>k.L[i]);if(k.re==='None')R.push(...k.etter);else if(!k.sh)R.push(...k.O.slice(0,k.j).map(i=>k.L[i]));return R.filter(s=>!s.ute).slice(0,n)},visKø=()=>K?{...status,liste:K.id,ko:K.kø.map(s=>[s.q,s.t,s.a,s.al,...(s.fra!==undefined?[1]:s.id?[0,s.d,s.id]:[])]),...(({nx,gjemt})=>({nx:nx.map(s=>[s.t,s.a,s.al,...(s.e?[1]:[])]),...(gjemt?{gjemt}:{})}))(visNx(K))}:status;
  function styr(c){
    // Rett etter at sangen ble spolt til starten, svarer Windows med det gamle stedet en stund.
    const k=K;if(!k||d.spiller())return false;if(c.startsWith('liste ')){let o=null;try{o=JSON.parse(c.slice(6))}catch{}return nyListe(k,o)}if(c.startsWith('ko ')){let o=null;try{o=JSON.parse(c.slice(3))}catch{}return køEndre(k,o)}/* «Keep playing» i køen: nye sanger etter lista, eller ingen. */if(c.startsWith('etter ')){let o=null;try{o=JSON.parse(c.slice(6))}catch{}if(!Array.isArray(o))return false;etterUt(k);k.etter=etterInn(o);if(k.hørt)neste1(k);return true}const m=d.mus(),p=Date.now()-k.null<T.stille?0:m?.t&&k.hørt?(m.p||0)+(m.s==='spiller'?(Date.now()-m.at)/1e3:0):0;
    if(c==='neste'){if(!frem(k)){slutt('byttet');return false}bytt(k)}else if(c==='forrige'){if(p>3||k.j<1&&k.re!=='List'){if(k.hørt)forfra(k)}else{const j=k.j;if(k.O.length>1)utAv(k);sett(k,j<1?k.O.length-1:j-1);bytt(k)}}
    else if(/^sh [01]$/.test(c)){blandet(k,c==='sh 1');status={...status,sh:k.sh}}else if(/^re (None|List|Track)$/.test(c)){k.re=c.slice(3);if(k.re!=='None')etterUt(k);status={...status,re:k.re}}else throw Error('EINVAL: queue');if(/^[sr]/.test(c)&&k.hørt)neste1(k);return true;
  }
  // De fem neste slås opp mens denne spiller, så det ikke blir stille mellom dem, heller ikke når du trykker neste flere ganger.
  const neste1=async k=>{const nr=k.nr;for(const s of k.kø.slice(0,5))if(K===k&&nr===k.nr&&!kjent(s))try{await finn(s)}catch{return}for(let n=1;n<6&&K===k&&nr===k.nr&&k.re!=='Track';n++){const j=k.j+n,o=j-k.O.length,s=k.L[k.O[j]]||(k.re==='None'?k.etter[o]:k.L[k.O[o]]);if(s&&!kjent(s))try{await finn(s)}catch{return}}};
  // Reklamen i Spotify, likt lyReklame på siden.
  const reklame=m=>['Spotify','Advertisement'].includes(m.a)||m.t==='Advertisement'&&(!m.a||!m.al);
  function tikk(){
    const nå=Date.now(),sov=nå-sett0>T.dvale;sett0=nå;const k=K;if(!k)return;
    // Har PC-en sovet, står plassen i sangen langt etter slutten. Da slipper MAYA lista, så ingen sang begynner av seg selv når PC-en våkner.
    if(sov)return slutt('stoppet');
    // Går du til spillet etter at lenken er åpnet, ser vi bare til at sangen kommer i gang, og åpner ikke noe mer. Var den alt i gang, spiller den videre i Spotify.
    const foran=d.spiller();if(foran&&(k.hørt||!k.aapnet||Date.now()>k.til))return slutt(k.hørt?'stoppet':'spill');if(!k.I||k.åpner)return;const m=d.mus(),her=m&&['spiller','pause'].includes(m.s)&&m.t,s=k.L[k.i];
    // Under reklame venter lista. Den er ikke en sang du har valgt, og ikke feil sang.
    if(her&&m.s==='spiller'&&reklame(m)){k.til=Math.max(k.til,nå+T.vent);return}
    // En sang uten navn: det som begynner etter at lenken er åpnet, er den. Er det den samme som sto der fra før, må den ha stått stille og begynt på nytt. Er vi i tvil, får sangen ikke noe navn. Windows kan bytte navn og artist hver for seg, så det må stå slik en liten stund.
    if(!s.t&&her&&m.s==='spiller'&&m.a&&m.t!=='Advertisement'){
      const n=`${m.t}\n${m.a}`,p=(m.p||0)+(Date.now()-m.at)/1e3;if(n!==k.før&&n!==k.gml?!k.ende||Date.now()<k.ende-8e3&&k.ende>1:!k.ende&&p<(Date.now()-k.sist)/1e3+1){if(k.nytt!==n){k.nytt=n;k.nyttT=Date.now()}if(Date.now()-k.nyttT<T.midt)return;laer(s,m)}else gammel(k,m)
    }
    if(her&&samme(m,s)&&(m.s==='spiller'||k.hørt)){
      k.borte=0;
      const p=(m.p||0)+(m.s==='spiller'?(Date.now()-m.at)/1e3:0),rest=m.d>0?m.d-p:1/0;
      // Spotify husker noen ganger hvor du var i en sang, og fortsetter der (Mathias, 28.12.2026). Er den lenger fram enn det har gått tid til, begynner den på nytt. Windows kan henge litt etter, så det må stå slik en liten stund.
      if(!k.hørt&&m.s==='spiller'&&k.midt>=0&&p>(Date.now()-k.sist)/1e3+3){k.midt||=Date.now();if(Date.now()-k.midt<T.midt)return;k.midt=-1;forfra(k)}
      if(!k.hørt){k.hørt=true;slipp(k);if(k.prøvd){husk()[nokkel(s)]={...husk()[nokkel(s)],i:[k.I[k.prøvd],...k.I.filter((_,i)=>i!==k.prøvd)],d:Date.now(),m:GRUNDIG};lagre()}k.nei=k.nett=k.strek=0;k.spilt=true;si('spiller');if(k.L.length===1&&!k.etter.length&&!k.kø.length&&k.re==='None')return slutt('spiller');neste1(k)}
      // Rett før slutten, eller når Spotify har stoppet på slutten, er det neste sin tur. Står sangen på null etter å ha vært nær slutten, er den også ferdig.
      if(k.spolt){if(rest>8)k.spolt=0;else if(Date.now()-k.spolt<T.vekk)return}
      if(m.s==='spiller'?rest<=.9:rest<=3||k.rest<=4&&p<1)return ferdig(k,m.s==='spiller');if(m.s==='spiller')k.rest=rest;return;
    }
    if(k.hørt){
      // En annen sang er i gang. Var vi nær slutten, gikk Spotify videre av seg selv. Ellers valgte du noe annet, og da slipper MAYA lista.
      if(!her){k.borte||=Date.now();if(Date.now()-k.borte>T.vent)slutt('byttet');return}k.borte=0;return k.rest<=8||k.spolt?ferdig(k):slutt('byttet');
    }
    // Riktig sang ligger klar, men står stille: trykk Play gjennom Windows. Bare når det er den, så den forrige sangen aldri starter i stedet.
    if(her&&samme(m,s)&&m.s==='pause'){if(Date.now()-k.sist>T.igjen/3&&k.trykt<3&&Date.now()-(k.trykk||0)>T.igjen/2){k.trykt++;k.trykk=Date.now();d.trykk?.('play')}}
    else if(k.kald&&økt(m)){k.kald=false;k.sist=Date.now()-T.igjen/2}
    else if(!foran&&k.gang<3&&(!her||m.s!=='spiller'||`${m.t}\n${m.a}`===k.før)&&Date.now()-k.sist>(k.kald?T.igjen*3:T.igjen))return void lenken(k);
    // Feil sang ble åpnet: prøv den neste lenken. Er det fortsatt den gamle, venter vi til fristen.
    if(her&&m.s==='spiller'&&`${m.t}\n${m.a}`!==k.før&&Date.now()>k.fra+T.vent/6&&!foran){if(k.prøvd+1<Math.min(3,k.I.length)){k.prøvd++;return void aapne(k)}return slutt('trykk')}
    // Midt i en liste kan Spotify være treg. Da får sangen lengre tid, så musikken ikke stopper om den begynner litt sent.
    if(Date.now()>k.til+(k.spilt?T.sen:0))slutt('trykk');
  }
  // Hvor som helst i lista, men helst en sang der lenken er kjent, så den kommer med en gang. En som ikke finnes, begynner den ikke på.
  const hvor=L=>{const I=L.map(s=>kjent(s)),A=L.map((_,i)=>i),V=[A.filter(i=>I[i]?.length),A.filter(i=>!I[i]),A].find(x=>x.length);return V[Math.random()*V.length|0]};
  // {L:[[sang, artist, album], …], i: hvor den begynner, id: lista, sh, re, fritt: begynn hvor som helst når det er shuffle, etter: sanger du liker}. Et nytt trykk avløser det gamle.
  function spill(t){
    if(d.spiller()){status={s:'spill'};return false}const o=JSON.parse(t),L=(Array.isArray(o.L)?o.L:[]).slice(0,1000).map(sang),i=Number.isInteger(o.i)&&o.i>=0&&o.i<L.length?o.i:0;if(!L.length||L.some(x=>!x))throw Error('EINVAL: songs');const etter=etterInn(o.etter);
    K={L,i:o.sh===true&&o.fritt===true?hvor(L):i,j:0,egne:L.length,etter,kø:[],re:['List','Track'].includes(o.re)?o.re:'None',nei:0,nett:0,strek:0,trykket:true,id:/^[a-z0-9]{1,20}$/.test(o.id)?o.id:'',hopp:0,I:null,gjemt:!!K?.gjemt};sett0=Date.now();klokke||=setInterval(tikk,T.tikk);blandet(K,o.sh===true);start(K);return true;
  }
  // Sanger som ikke er hørt før. Teksten i søkefeltet sendes bare når raden «Find more songs» velges, og verken den eller svaret lagres.
  // Er det navnet på en artist, også bare begynnelsen, kommer sangene til artisten. ListenBrainz vet hvor mye noe er hørt i alt, så de mest kjente står først.
  const LB='api.listenbrainz.org',OB={ø:'o',æ:'ae',œ:'oe',ß:'ss',ł:'l',đ:'d',ð:'d',þ:'th',ı:'i'},ord=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\p{M}'’`´]+/gu,'').replace(/[øæœßłđðþı]/g,b=>OB[b]).split(/[^\p{L}\p{N}]+/u).filter(Boolean),vakt=()=>{if(d.spiller())throw Error('SPILL')};
  const igjen=async f=>{try{return await f()}catch(e){vakt();await pust(T.takt);vakt();return f()}};
  const labs=q=>igjen(()=>nettJson('labs.api.listenbrainz.org','/recording-search/json?'+new URLSearchParams({query:q}),d.ADRESSE)).then(R=>(Array.isArray(R)?R:[]).filter(Boolean).map(x=>({id:x.recording_mbid,t:x.recording_name,a:x.artist_credit_name,al:x.release_name})));
  const kjente=async(hva,I)=>{I=[...new Set(I)].filter(i=>MBID.test(i)).slice(0,250);if(!I.length)return new Map;const R=await igjen(()=>nettJson(LB,'/1/popularity/'+hva,d.ADRESSE,{[hva+'_mbids']:I}));return new Map((Array.isArray(R)?R:[]).map(x=>[x?.[hva+'_mbid'],+x?.total_listen_count||0]))};
  // MusicBrainz sier ofte «prøv igjen om et sekund». Når du venter på svaret, gjøres det, men alle kallene deler plassene med resten av MAYA, så det aldri blir mer enn ett i sekundet.
  const mbNaa=async(vei,til)=>{for(;;){vakt();if(!await d.mbPlass(til))throw Error('NETT: sein');vakt();try{return await nettJson('musicbrainz.org','/ws/2/'+vei,d.ADRESSE)}catch(e){if(e.kode!==503)throw e}}};
  // De mest kjente sangene til en artist.
  async function topp(id){
    const r=await igjen(()=>nettJson(LB,`/1/lb-radio/artist/${id}?mode=easy&max_similar_artists=0&max_recordings_per_artist=300&pop_begin=0&pop_end=100`,d.ADRESSE)),L=Object.values(r||{}).flat().filter(x=>MBID.test(x?.recording_mbid)).map(x=>[x.recording_mbid,+x.total_listen_count||0]).sort((a,b)=>b[1]-a[1]).slice(0,45);if(!L.length)return[];vakt();
    const M=await igjen(()=>nettJson(LB,'/1/metadata/recording/?recording_mbids='+L.map(x=>x[0]).join(',')+'&inc=artist+release',d.ADRESSE));return L.map(([i,n])=>{const x=M?.[i];return x&&{id:i,n,t:x.recording?.name,a:x.artist?.name,al:x.release?.name}}).filter(Boolean);
  }
  async function artister(q,til){
    const O=ord(q);if(!O.length)return[];const r=await mbNaa('artist?query='+encodeURIComponent(O.map(o=>`artist:${o}*`).join(' AND '))+'&limit=50&fmt=json',til);vakt();
    const A=(r?.artists||[]).filter(a=>{const W=ord(a?.name);return MBID.test(a?.id)&&O.every(o=>W.some(w=>w.startsWith(o)))});if(!A.length)return[];const P=await kjente('artist',A.map(a=>a.id)).catch(()=>new Map),hel=O.join(' '),n=a=>{const w=ord(a.name).join(' ');return((P.get(a.id)||0)+1)*(w===hel?20:w.startsWith(hel)?5:1)};A.sort((a,b)=>n(b)-n(a));return A.slice(0,2).filter((a,i)=>!i||n(a)*5>n(A[0])).map(a=>a.id);
  }
  // Etter en tabulator kan siden sende id-en til en artist du har hørt, som teksten passer på. Da trengs ikke oppslaget.
  // Passer alle ordene på sangen eller artisten? «ft.», «by» og «and» står ofte bare det ene stedet.
  const FYLL=/^(?:and|og|by|av|ft|feat|featuring|with)$/,ordene=q=>{const O=ord(q),V=O.filter(o=>!FYLL.test(o));return V.length?V:O},passer=(q,x)=>{const W=ord(`${x.t} ${x.a}`);return ordene(q).every(o=>W.some(w=>w.startsWith(o)))};
  const sangsok=async v=>{const[v0,id='']=v.split('\t'),q=tekst(vask(v0).replace(/\s+/g,' '),100);if(q.length<2)return'[]';vakt();let feil=null;const til=Date.now()+T.artist*.6,tom=()=>[],start=Date.now(),sist=labs(q).catch(e=>{feil=e;return[]});
    // Står både sangen og artisten i teksten, finner MusicBrainz den bare når ordene kan stå i hvert sitt felt.
    const O=ordene(q),hele=`recording:"${q.replace(/[\\"]/g,'\\$&')}"`,spør=O.length>1?`${hele} OR (${O.map(o=>`(recording:${o} OR artist:${o})`).join(' AND ')})`:hele;
    const[A,M]=await Promise.all([
      Promise.race([(async()=>{const I=MBID.test(id)?[id]:await artister(q,til);vakt();return(await Promise.all(I.map(i=>topp(i).catch(tom)))).flat()})().catch(tom),pust(T.artist).then(tom)]),
      Promise.race([mbNaa('recording?query='+encodeURIComponent(spør)+'&limit=100&fmt=json',til).then(r=>(r?.recordings||[]).map(x=>({id:x.id,t:x.title,a:(x['artist-credit']||[]).map(c=>(c.name||'')+(c.joinphrase||'')).join(''),al:x.releases?.[0]?.title||''}))).catch(tom),pust(T.artist).then(tom)])]);
    // Har de andre funnet noe, venter du ikke på en tjeneste som henger.
    const L=await(A.length||M.length?Promise.race([sist,pust(Math.max(0,start+T.artist-Date.now())).then(tom)]):sist);
    vakt();if(feil&&!A.length&&!M.length)throw feil;let R=[...A,...L,...M];
    if(A.length||M.length){const P=await Promise.race([kjente('recording',R.filter(x=>x.n===undefined).map(x=>x.id)).catch(()=>new Map),pust(T.artist/2).then(()=>new Map)]),hel=lik(q),n=x=>(x.n??P.get(x.id)??0)*(lik(kort(String(x.t||'')))===hel?20:1);R=R.map((x,i)=>[x,n(x),i,+passer(q,x)]).sort((a,b)=>b[3]-a[3]||b[1]-a[1]||a[2]-b[2]).map(x=>x[0])}
    const S=new Set;return JSON.stringify(R.map(x=>[x.t,x.a,x.al].map(n=>tekst(vask(n),200))).filter(([t,a])=>{const k=lik(a)+'|'+lik(kort(t));return t&&a&&!S.has(k)&&S.add(k)}).slice(0,40))};
  // Platene en sang er på, den som ligner mest på albumet først, så MAYA kan vise omslaget til en sang som aldri er spilt. Uten kjent album går album foran EP og singel, og samleplater sist.
  async function plater(s){
    const q=x=>`"${x.replace(/[\\"]/g,'\\$&')}"`,først=s.a.split(/\s*(?:,|;)\s*/)[0]||s.a,r=await mb('recording?query='+encodeURIComponent(`recording:${q(naken(s.t))} AND artist:${q(først)}`)+'&limit=50&fmt=json'),U=new Map,al=x=>lik(kort(String(x||'').replace(/\s*[([][^)\]]*(?:deluxe|edition|expanded)[^)\]]*[)\]]|\s[-–]\s(?:single|ep)$/gi,'')));
    const rang=g=>(s.al&&al(g.title)===al(s.al)?0:10)+(g['secondary-types']?.length?5:0)+({Album:0,EP:1,Single:2}[g['primary-type']]??3);
    for(const x of r?.recordings||[]){const hvem=(x['artist-credit']||[]).map(c=>(c.name||'')+(c.joinphrase||'')).join('');if(!sammeNavn(String(x.title),s.t)||!allMed(hvem,s.a))continue;for(const p of x.releases||[]){const g=p['release-group'];if(!MBID.test(g?.id))continue;const v=U.get(g.id)||{id:g.id,r:rang(g),n:0};v.n++;U.set(g.id,v)}}
    return[...U.values()].sort((x,y)=>x.r-y.r||y.n-x.n).slice(0,4).map(x=>x.id);
  }
  return{
    paa:()=>!!K,plater,
    LES:{'sangsok:':sangsok,
      // Navnene på sanger limt inn fra Spotify: {N: {lenke: [sang, artist, album, sekunder]}, M: lenkene ingen kjente, gaar: om det letes ennå eller fortsetter av seg selv, h: hvorfor det venter}.
      'sangnavn:':t=>{const N={},M=[];for(const i of JSON.parse(t).slice(0,5000)){const v=SPID.test(i)&&navnet(i);if(v)N[i]=v;else if(SPID.test(i)&&lett(i))M.push(i)}return JSON.stringify({N,M,gaar:navner||!!navnH,h:navnH})},
      'sangko:':()=>JSON.stringify(visKø()),
      // En sang per linje som JSON. Svaret er lenkene som alt er kjent, null der det ikke er spurt ennå.
      'sanglenker:':t=>JSON.stringify(JSON.parse(t).slice(0,1000).map(x=>{const s=sang(x),I=s&&kjent(s);return I?I[0]||'':null})),
      'sanglenke:':async t=>{const s=sang(JSON.parse(t));if(!s?.t)throw Error('EINVAL: song');return(await finn(s))[0]||''}},
    SKRIV:{
      // {I: lenkene, K: sangene du har fra før, spillelistene først}.
      'sangnavn:':t=>{if(d.spiller())return false;const x=JSON.parse(t),I=Array.isArray(x)?x:x.I;if(Array.isArray(x.K))Kjente=x.K.slice(0,8000).map(sang).filter(s=>s?.t);for(const i of I.slice(0,5000))if(SPID.test(i)&&!lett(i))Uten.add(i);navnHerfra();if(Uten.size){navnFeil=0;navngi()}return true},
      'sangforhand:':t=>{if(d.spiller())return false;roligN=0;Vent=mangler(JSON.parse(t).slice(0,150).map(sang).filter(Boolean));rolig();return true},
      // Sangene i alle spillelistene. Lenkene letes opp når sangen legges til, så den er klar når du vil høre den.
      'sanglister:':t=>{if(d.spiller())return false;Lister=mangler(JSON.parse(t).slice(0,5000).map(sang).filter(Boolean));rolig();return true},
      // Lenken du limte inn selv: [sang, artist, id]. Den gjelder foran alt som finnes ved oppslag. Uten id glemmes den, og sangen slås opp på nytt.
      'sanglenke:':t=>{const x=JSON.parse(t),s=sang(x);if(!s?.t||x[2]!==''&&!/^[A-Za-z0-9]{22}$/.test(x[2]))throw Error('EINVAL: link');if(x[2])husk()[nokkel(s)]={i:[x[2]],d:Date.now(),m:GRUNDIG,eg:1};else delete husk()[nokkel(s)];lagre();return true},
      // Knappene i musikklinjen: neste, forrige, «sh 0|1» og «re None|List|Track». «liste {…}» og «ko {…}» er endringer i lista som spiller og i køen.
      'sangkostyr:':styr,
      'sangko:':t=>t===''?(K&&slutt('stoppet'),true):spill(t)},
    // Navnene er borte når musikkhistorikken slettes.
    glem:()=>{
      // Oppslag kan vente i kø, på neste tillatte forespørsel eller på svar.
      runde++;clearTimeout(roligT);roligN=0;Husk={};laast=0;Vent=[];Lister=[];Uten=new Set;Kjente=[];navnH='';clearTimeout(navnT);
      if(K)slutt('stoppet');
      status={s:''}
    }};
};
