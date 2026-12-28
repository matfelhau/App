// Sanger og spillelister startet fra MAYA. Spotify brukes bare gjennom sine egne lenker (spotify:track: og spotify:playlist:), aldri gjennom innlogging eller API.
// Lenken til en sang finnes hos ListenBrainz ut fra artist, album og navn, og ellers hos MusicBrainz. Når du hørte på den, sendes aldri.
// MAYA åpner én sang om gangen og ser på det Windows sier om musikken for å vite når den neste skal i gang. Ingenting åpnes mens et spill er foran.
module.exports=d=>{
  const{fs,path,ARTDIR,nettJson,mb,tekst}=d,FIL=()=>path.join(ARTDIR,'lenker.json'),MND=30*864e5,T={takt:1e3,tikk:250,vent:12e3,kald:35e3,igjen:3e3,rolig:1500,lenge:3e4,stille:2500,vekk:2500,venter:4e3,titt:40,klar:150,...d.tid};
  const vask=s=>String(s||'').replace(/[\r\n]+/g,' ').trim(),lik=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')||String(s||'').toLowerCase().trim();
  const GJEST=/\s*[([](?:feat\.?|ft\.?|with)\s+([^)\]]+)[)\]]/i,ren=t=>t.replace(GJEST,'').trim(),kort=t=>ren(t).replace(/\s+[-–]\s+(?:\d{4}\s+)?(?:remaster(?:ed)?|single version|radio edit|original mix|deluxe).*$/i,'').trim();
  const nokkel=s=>lik(s.a)+'|'+lik(s.t);

  /* ---------- Fra navn til lenke ---------- */
  // Husk={nøkkel: {i:[id, …], d: når, m:1 når MusicBrainz også er spurt}}. En tom liste betyr at sangen ikke fantes noe sted, og da spørres det igjen etter en måned. Ligger sammen med artistbildene og slettes med dem.
  let runde=0,Husk=null,neste=0,kø=Promise.resolve();
  const husk=()=>{if(!Husk){try{Husk=JSON.parse(fs.readFileSync(FIL(),'utf8'))}catch{}if(!Husk||typeof Husk!=='object'||Array.isArray(Husk))Husk={}}return Husk};
  const lagre=()=>{try{fs.mkdirSync(ARTDIR,{recursive:true});fs.writeFileSync(FIL()+'.tmp',JSON.stringify(Husk));fs.renameSync(FIL()+'.tmp',FIL())}catch{}};
  const kjent=s=>{const x=husk()[nokkel(s)];return x&&Array.isArray(x.i)&&(x.i.length||x.m&&Date.now()-x.d<MND)?x.i:null};
  // Windows gir ofte bare den første artisten, mens tjenesten vil ha alle. Derfor prøves gjestene fra parentesen, og så navnet uten den.
  function former(s){
    const g=GJEST.exec(s.t),V=[[s.a,s.al,s.t]];if(g){const alle=[s.a,...g[1].split(/\s*(?:,|&|\sand\s)\s*/)].filter(Boolean).join(', ');V.push([alle,'',s.t],[alle,'',ren(s.t)],[s.a,'',ren(s.t)])}
    if(kort(s.t)!==ren(s.t))V.push([s.a,'',kort(s.t)]);if(s.al&&!g)V.push([s.a,'',s.t]);return V;
  }
  const idene=x=>(x?.[0]?.spotify_track_ids||[]).filter(i=>/^[A-Za-z0-9]{22}$/.test(i)).slice(0,4);
  // ListenBrainz kjenner ikke alle lenker: av Alter Ego av LISA har den bare singlene. MusicBrainz har lenken på selve innspillingen, så da finner vi den der.
  // Bare samme sang av samme artist godtas. Finnes den både med og uten gjest, går den som ligner mest, først.
  async function hosMusicBrainz(s,spor){
    const g=GJEST.exec(s.t),navn=lik(kort(s.t)),a=lik(s.a),gjest=g?lik(g[1].split(/\s*(?:,|&|\sand\s)\s*/)[0]):'';
    const R=await spor('/recording-search/json?'+new URLSearchParams({query:s.a+' '+kort(s.t)})),poeng=x=>{const c=lik(x.artist_credit_name);return(gjest?c.includes(gjest):c===a)*2+(!!s.al&&lik(x.release_name)===lik(s.al))};
    const V=(Array.isArray(R)?R:[]).filter(x=>/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x?.recording_mbid)&&lik(kort(String(x.recording_name)))===navn&&lik(x.artist_credit_name).includes(a)).sort((x,y)=>poeng(y)-poeng(x)).slice(0,3);
    // Windows gir ofte bare den første artisten. MusicBrainz vet hvem de andre er, så ListenBrainz spørres én gang til med alle.
    const alle=V.map(x=>[String(x.artist_credit_name).replace(/\s+(?:feat\.?|ft\.?|&|and|x)\s+/gi,', '),String(x.recording_name)]).find(x=>lik(x[0])!==a);if(alle){const x=await spor('/spotify-id-from-metadata/json?'+new URLSearchParams({artist_name:alle[0],release_name:'',track_name:alle[1]})),I=idene(x);if(I.length)return I}
    for(const x of V){const r=await mb(`recording/${x.recording_mbid}?inc=url-rels&fmt=json`).catch(e=>{if(e.kode===404)return null;throw e}),I=(r?.relations||[]).map(q=>/^https:\/\/open\.spotify\.com\/track\/([A-Za-z0-9]{22})$/.exec(q?.url?.resource)?.[1]).filter(Boolean);if(I.length)return[...new Set(I)].slice(0,4)}
    return [];
  }
  async function slaaOpp(s,nr){
    if(nr!==runde)return [];
    const før=kjent(s);if(før)return før;let I=[];
    const BORTE=Error('BORTE'),her=()=>{if(nr!==runde)throw BORTE;if(d.spiller())throw Error('SPILL')},spor=async vei=>{her();const v=neste-Date.now();neste=Math.max(Date.now(),neste)+T.takt;if(v>0)await new Promise(r=>setTimeout(r,v));her();const x=await nettJson('labs.api.listenbrainz.org',vei,d.ADRESSE);if(nr!==runde)throw BORTE;return x};
    try{for(const[a,r,t]of former(s)){
      const x=await spor('/spotify-id-from-metadata/json?'+new URLSearchParams({artist_name:a,release_name:r,track_name:t}));
      if(!Array.isArray(x))throw Error('NETT: svar');I=idene(x);if(I.length)break;
    }
    if(!I.length){I=await hosMusicBrainz(s,spor);if(nr!==runde)return []}}catch(e){if(e===BORTE)return [];if(d.spiller())throw Error('SPILL');throw e}
    husk()[nokkel(s)]={i:I,d:Date.now(),m:1};lagre();return I;
  }
  // Ett oppslag om gangen, også når mange sanger spørres om samtidig.
  const finn=s=>{const nr=runde,p=kø.then(()=>slaaOpp(s,nr));kø=p.catch(()=>{});return p};
  // Sangene på siden slås opp på forhånd, rolig og én om gangen, så et trykk går rett til Spotify. Et trykk går foran resten.
  let Vent=[],gaar=false,haster=0;const forhand=async L=>{Vent=L.filter(s=>!kjent(s));if(gaar)return;gaar=true;let nei=0;try{while(Vent.length&&!d.spiller()){if(haster||K){await new Promise(r=>setTimeout(r,T.rolig));continue}try{await finn(Vent.shift());nei=0}catch(e){if(e.message==='SPILL'||++nei>2)break}await new Promise(r=>setTimeout(r,T.rolig))}}catch{}gaar=false};
  const sang=x=>{const s=Array.isArray(x)?x:[],u={t:tekst(vask(s[0]),200),a:tekst(vask(s[1]),200),al:tekst(vask(s[2]),200)};return u.t&&u.a?u:null};

  /* ---------- Avspillingen ---------- */
  // Rekkefølgen er O (numre i L), og j er plassen i den. sh og re er shuffle og repeat for lista, og egne antallet du startet med. Bak dem kommer etter: sanger du liker, som siden har valgt, når lista er slutt og repeat er av.
  // K={L: sangene, i: den som er i gang, prøvd: lenker prøvd på den, til: frist for at den skal høres, hørt, rest: sekunder igjen sist}. Status til siden: {s:'finner'|'aapnet'|'spiller'|'ferdig'|'trykk'|'ukjent'|'spill'|'nett'|'byttet', i, n, t, a}.
  let K=null,lnr=0,klokke=null,status={s:''};
  const si=(s,o={})=>{const x=K?.L[K.i];status={s,i:K?.i??0,n:K?.L.length??0,id:K?.id||'',t:x?.t||'',a:x?.a||'',hopp:K?.hopp||0,paa:!!K,sh:!!K?.sh,re:K?.re||'None',egne:K?.egne??0,...(K&&K.i>=K.egne?{id:''}:{}),...o}};
  // Hjelperen kan være midt i noe annet, eller nettopp startet. Lenken venter til den har sagt at vinduet er tatt hånd om, ellers popper Spotify opp.
  const gjem=()=>{const p=d.klar?d.klar():new Promise(r=>setTimeout(r,T.klar));d.trykk?.('husk');return p};
  // Vinduet til Spotify slippes når sangen er i gang. Må du trykke Play selv, får du se det.
  const slipp=(k,s)=>{if(k?.gjemt){k.gjemt=false;d.trykk?.(s==='trykk'?'vis':'minimer')}},slutt=s=>{slipp(K,s);si(s,{paa:false});K=null;clearInterval(klokke);klokke=null};
  // Lange navn kan være kuttet i lista, så da holder begynnelsen.
  const samme=(m,s)=>{const a=lik(m.a),b=lik(s.a);const x=lik(kort(String(m.t||''))),y=lik(kort(s.t));return(x===y||s.t.length>=115&&x.startsWith(y))&&(!a||!b||a.includes(b)||b.includes(a))};
  async function start(k){
    const s=k.L[k.i];si('finner');let I;haster++;try{I=kjent(s)||await Promise.race([finn(s),new Promise((_,nei)=>setTimeout(nei,T.lenge,Error('NETT: nett')))])}catch(e){if(K===k)slutt(e.message==='SPILL'?'spill':'nett');return}finally{haster--}
    if(K!==k||k.L[k.i]!==s)return;if(d.spiller())return slutt('spill');
    // Finnes ingen av sangene, stopper det, også når lista gjentas. Trykket du på én sang som ikke finnes, kommer det ikke en annen i stedet.
    if(!I.length){k.hopp++;k.nei++;if(k.egne===1&&k.i===0&&!k.spilt||k.nei>=k.L.length||!frem(k))return slutt(k.egne===1||k.nei>=k.L.length?'ukjent':'ferdig');return start(k)}
    k.gjemt=true;await gjem();if(K!==k||k.L[k.i]!==s)return;k.I=I;k.prøvd=0;await aapne(k);
  }
  async function aapne(k){const m=d.mus();k.før=m?.t?`${m.t}\n${m.a}`:'';k.hørt=false;k.rest=1/0;k.trykt=0;k.gang=0;k.varI=false;k.vekket=!økt(m);k.kald=!økt(m);k.til=Date.now()+(k.kald?T.kald:T.vent);k.fra=Date.now();si('aapnet',{kald:k.kald});await lenken(k);if(K===k)k.til=Math.max(k.til,Date.now()+(k.kald?T.kald:T.vent)/2)}
  // Var Spotify lukket, åpner den ofte bare forsiden første gang. Da åpnes lenken en gang til når den er klar, høyst to ganger, og aldri etter at sangen er hørt.
  const økt=m=>!!m&&['spiller','pause'].includes(m.s);const til=async(ms,sant)=>{const s=Date.now()+ms;while(!sant()&&Date.now()<s)await new Promise(r=>setTimeout(r,T.titt))};
  // Spiller Spotify noe fra før, viser lenken bare siden til sangen, og den gamle sangen fortsetter. Derfor pauses den først. Prøvd mot ekte Spotify 28.12.2026: 0 av 4 uten pause, 7 av 7 med.
  async function lenken(k){
    if(k.åpner)return;k.åpner=true;k.gang++;const s=k.L[k.i],ute=()=>K!==k||d.spiller();
    try{await til(T.venter,()=>ute()||d.mus()?.s!=='venter');if(!ute()&&d.mus()?.s==='spiller'){k.varI=true;d.trykk?.('pause');await til(T.stille,()=>ute()||d.mus()?.s!=='spiller')}
      
      // Har Spotify stått på pause en stund, kan lenken gjøre ingenting. Et kort Play og Pause først vekker den. Prøvd mot ekte Spotify 28.12.2026: 0 av 10 uten, 3 av 3 med. Var Spotify lukket, trengs det ikke.
      if(!ute()&&!k.vekket&&!k.varI&&økt(d.mus())&&!samme(d.mus(),s)){k.vekket=true;d.trykk?.('play');await til(T.vekk,()=>ute()||d.mus()?.s==='spiller');if(!ute()&&d.mus()?.s==='spiller'){d.trykk?.('pause');await til(T.stille,()=>ute()||d.mus()?.s!=='spiller')}}
      if(ute()||k.L[k.i]!==s)return;k.kald=!økt(d.mus());await d.apne('spotify:track:'+k.I[k.prøvd],k.kald).catch(()=>{})}finally{k.sist=Date.now();k.åpner=false}
    // Gikk du videre mens den gamle sangen ble pauset, åpnes den nye med en gang.
    if(!ute()&&k.L[k.i]!==s&&k.I)return aapne(k);
  }
  const bland=L=>{for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},sett=(k,j)=>{k.j=j;k.i=k.O[j];return true};
  // Den neste i rekkefølgen. false når det ikke er flere.
  function frem(k){
    if(k.j+1<k.O.length)return sett(k,k.j+1);
    if(k.re!=='None'){if(k.sh)k.O=bland(k.O);return sett(k,0)}
    if(!k.etter.length)return false;k.O=[...k.O,...k.etter.map((_,i)=>k.L.length+i)];k.L=[...k.L,...k.etter];k.etter=[];return sett(k,k.j+1);
  }
  const bytt=k=>{k.I=null;k.hørt=false;k.spolt=0;start(k)},videre=()=>{const k=K;return frem(k)?bytt(k):slutt('ferdig')};
  // Den samme sangen om igjen spoles til begynnelsen, for Spotify åpner ikke en sang som alt er i gang.
  const forfra=k=>{k.spolt=Date.now();k.rest=1/0;d.trykk?.('seek 0')};
  // Er sangen ferdig av seg selv, gjelder også «gjenta denne».
  function ferdig(k,spiller){
    const samme=k.re==='Track'||k.re==='List'&&k.O.length===1;if(!samme)return videre();if(spiller&&!k.spolt)return forfra(k);bytt(k);
  }
  // Shuffle blander det som kommer etter sangen som spiller. Slås den av, går lista videre derfra i sin egen rekkefølge.
  function blandet(k,paa){k.sh=paa;const alle=k.L.map((_,i)=>i);if(paa){k.O=[k.i,...bland(alle.filter(i=>i!==k.i))];k.j=0}else{k.O=alle;k.j=k.i}}
  function styr(c){
    const k=K;if(!k||d.spiller())return false;const m=d.mus(),p=m?.t&&k.hørt?(m.p||0)+(m.s==='spiller'?(Date.now()-m.at)/1e3:0):0;
    if(c==='neste'){if(!frem(k)){slutt('byttet');return false}bytt(k)}else if(c==='forrige'){if(p>3||k.j<1&&k.re!=='List'){if(k.hørt)forfra(k)}else{sett(k,k.j<1?k.O.length-1:k.j-1);bytt(k)}}
    else if(/^sh [01]$/.test(c)){blandet(k,c==='sh 1');status={...status,sh:k.sh}}else if(/^re (None|List|Track)$/.test(c)){k.re=c.slice(3);status={...status,re:k.re}}else throw Error('EINVAL: queue');return true;
  }
  // Den neste slås opp mens denne spiller, så det ikke blir stille mellom dem.
  const neste1=k=>{const s=k.re==='Track'?null:k.L[k.O[k.j+1]]||(k.re==='None'?k.etter[0]:k.L[k.O[0]]);if(s&&!kjent(s))finn(s).catch(()=>{})};
  function tikk(){
    const k=K;if(!k)return;if(d.spiller())return slutt('spill');if(!k.I||k.åpner)return;const m=d.mus(),her=m&&['spiller','pause'].includes(m.s)&&m.t,s=k.L[k.i];
    if(her&&samme(m,s)&&(m.s==='spiller'||k.hørt)){
      const p=(m.p||0)+(m.s==='spiller'?(Date.now()-m.at)/1e3:0),rest=m.d>0?m.d-p:1/0;
      if(!k.hørt){k.hørt=true;slipp(k);if(k.prøvd){husk()[nokkel(s)]={i:[k.I[k.prøvd],...k.I.filter((_,i)=>i!==k.prøvd)],d:Date.now(),m:1};lagre()}k.nei=0;k.spilt=true;si('spiller');if(k.L.length===1&&!k.etter.length&&k.re==='None')return slutt('spiller');neste1(k)}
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
    else if(k.gang<3&&(!her||m.s!=='spiller'||`${m.t}\n${m.a}`===k.før)&&Date.now()-k.sist>(k.kald?T.igjen*3:T.igjen))return void lenken(k);
    // Feil sang ble åpnet: prøv den neste lenken. Er det fortsatt den gamle, venter vi til fristen.
    if(her&&m.s==='spiller'&&`${m.t}\n${m.a}`!==k.før&&Date.now()>k.fra+T.vent/6){if(k.prøvd+1<Math.min(3,k.I.length)){k.prøvd++;return void aapne(k)}return slutt('trykk')}
    if(Date.now()>k.til)slutt('trykk');
  }
  // {L:[[sang, artist, album], …], i: hvor den begynner, id: lista, sh, re, fritt: begynn hvor som helst når det er shuffle, etter: sanger du liker}. Et nytt trykk avløser det gamle.
  function spill(t){
    if(d.spiller()){status={s:'spill'};return false}const o=JSON.parse(t),L=(Array.isArray(o.L)?o.L:[]).slice(0,1000).map(sang),i=Number.isInteger(o.i)&&o.i>=0&&o.i<L.length?o.i:0;if(!L.length||L.some(x=>!x))throw Error('EINVAL: songs');const etter=(Array.isArray(o.etter)?o.etter:[]).slice(0,200).map(sang).filter(Boolean);
    K={L,i:o.sh===true&&o.fritt===true?Math.random()*L.length|0:i,j:0,egne:L.length,etter,re:['List','Track'].includes(o.re)?o.re:'None',nei:0,id:/^[a-z0-9]{1,20}$/.test(o.id)?o.id:'',hopp:0,I:null,gjemt:!!K?.gjemt};klokke||=setInterval(tikk,T.tikk);blandet(K,o.sh===true);start(K);return true;
  }
  // Sanger som ikke er hørt før. Teksten i søkefeltet sendes bare når raden «Find more songs» velges, og verken den eller svaret lagres.
  const sangsok=async v=>{const q=tekst(vask(v).replace(/\s+/g,' '),100);if(q.length<2)return'[]';if(d.spiller())throw Error('SPILL');const R=await nettJson('labs.api.listenbrainz.org','/recording-search/json?'+new URLSearchParams({query:q}),d.ADRESSE),S=new Set;
    return JSON.stringify((Array.isArray(R)?R:[]).map(x=>[x?.recording_name,x?.artist_credit_name,x?.release_name].map(n=>tekst(vask(n),200))).filter(([t,a])=>{const k=nokkel({t,a});return t&&a&&!S.has(k)&&S.add(k)}).slice(0,20))};
  return{
    paa:()=>!!K,
    LES:{'sangsok:':sangsok,
      'sangko:':()=>JSON.stringify(status),
      // En sang per linje som JSON. Svaret er lenkene som alt er kjent, null der det ikke er spurt ennå.
      'sanglenker:':t=>JSON.stringify(JSON.parse(t).slice(0,1000).map(x=>{const s=sang(x),I=s&&kjent(s);return I?I[0]||'':null})),
      'sanglenke:':async t=>{const s=sang(JSON.parse(t));if(!s)throw Error('EINVAL: song');return(await finn(s))[0]||''}},
    SKRIV:{
      'sangforhand:':t=>{if(d.spiller())return false;forhand(JSON.parse(t).slice(0,150).map(sang).filter(Boolean));return true},
      // Knappene i musikklinjen: neste, forrige, «sh 0|1» og «re None|List|Track».
      'sangkostyr:':styr,
      'sangko:':t=>t===''?(K&&slutt('stoppet'),true):spill(t),
      // En hel spilleliste som ligger i Spotify. Den går av seg selv, også mens du spiller.
      // Etter id-en kan sangene i lista komme på en egen linje. Begynner den ikke av seg selv, spiller MAYA dem én og én i stedet for å vise Spotify.
      'spotifyliste:':async t=>{const[id,...R]=t.split('\n'),L=R.join('\n');if(!/^[A-Za-z0-9]{22}$/.test(id))throw Error('EINVAL: playlist');if(d.spiller())return false;if(K)slutt('stoppet');const nr=++lnr,ute=()=>!!K||d.spiller()||nr!==lnr;await gjem();
        // Som for en sang: spiller Spotify noe, viser lenken bare siden til lista. Derfor pauses det først.
        if(!ute()&&d.mus()?.s==='spiller'){d.trykk?.('pause');await til(T.stille,()=>ute()||d.mus()?.s!=='spiller')}if(ute())return true;await d.apne('spotify:playlist:'+id);
        til(T.vent/2,()=>ute()||d.mus()?.s==='spiller').then(()=>{if(ute())return;if(d.mus()?.s==='spiller')d.trykk?.('minimer');else if(L)spill(L);else d.trykk?.('vis')}).catch(()=>{});return true}},
    // Navnene er borte når musikkhistorikken slettes.
    glem:()=>{
      // Oppslag kan vente i kø, på neste tillatte forespørsel eller på svar.
      runde++;Husk={};Vent=[];
      if(K)slutt('stoppet');
      status={s:''}
    }};
};
