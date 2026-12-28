/* Sanger og lister startet fra MAYA: oppslaget, køen og reglene, uten Spotify. Kjør: node program/sangko-test.js */
const fs=require('fs'),path=require('path'),os=require('os');let ok=0,feil=0;const t=(n,x,m='')=>{x?ok++:feil++;console.log((x?'ok   ':'FAIL ')+n+(x?'':' '+JSON.stringify(m)))};
// Klokka er prøvens egen, så svaret er det samme på en travel maskin. Den går bare i vent, og mens prøven venter på et svar fra sangko.
let nå=Date.now(),tnr=0;const TIM=new Map,ro=async()=>{for(let i=0;i<4;i++)await new Promise(r=>setImmediate(r))};Date.now=()=>nå;let frø=7;Math.random=()=>(frø=frø*16807%2147483647)/2147483647;
globalThis.setTimeout=(f,ms=0,...a)=>{TIM.set(++tnr,{t:nå+Math.max(1,+ms||0),f,a});return tnr};globalThis.setInterval=(f,ms,...a)=>{TIM.set(++tnr,{t:nå+Math.max(1,ms),f,a,hver:Math.max(1,ms)});return tnr};globalThis.clearTimeout=globalThis.clearInterval=i=>{TIM.delete(i)};
const steg=async til=>{let n=null;for(const x of TIM)if(x[1].t<=til&&(!n||x[1].t<n[1].t))n=x;if(!n)return false;const[i,x]=n;nå=Math.max(nå,x.t);if(x.hver)x.t+=x.hver;else TIM.delete(i);x.f(...x.a);await ro();return true};
const vent=async ms=>{await ro();const til=nå+ms;while(await steg(til));nå=Math.max(nå,til)};
// Et svar som tar tid, driver klokka når det ventes på.
const driv=f=>(...a)=>{const v=f(...a);if(typeof v?.then!=='function')return v;const p=Promise.resolve(v);let ferdig=false;p.then(()=>{ferdig=true},()=>{ferdig=true});return{then(ja,nei){(async()=>{await ro();for(let i=0;!ferdig&&i<1e5;i++)if(!await steg(1/0))await ro()})();return p.then(ja,nei)}}},sangko=o=>{const S=require('./src/sangko.js')(o);for(const n of['LES','SKRIV'])for(const k in S[n])S[n][k]=driv(S[n][k]);return S};
const ID=c=>c.repeat(22);
(async()=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'sk-')),K=[],A=[],P=[],V=[],R=[];let sta=false;let spiller=false,M={s:'ingen'},svar={},nede=false,sok={},rel={},mbK=[],mbNede=false;
  let TID={takt:1,tikk:10,vent:400,rolig:5,stille:60,vekk:20,venter:80,titt:2,klar:1};const lag=()=>sangko({fs,path,ARTDIR:path.join(DIR,'artister'),ADRESSE:' ( adresse )',tekst:(x,n=120)=>String(x??'').slice(0,n),spiller:()=>spiller,mus:()=>M,apne:async u=>{A.push(u)},trykk:k=>{if(k==='seek 0')M={...M,p:0,at:Date.now()};if(k==='husk'||k==='minimer'||k==='vis')return V.push(k);if(k==='pause'){R.push(k);if(!sta){M={...M,s:'pause'}}return}P.push(k)},tid:TID,
    nettJson:async(v,u,ua)=>{const q=new URLSearchParams(u.split('?')[1]);K.push([v,q.get('artist_name'),q.get('release_name'),q.get('track_name'),ua]);if(nede)throw Error('NETT: nett');if(u.startsWith('/recording-search/'))return sok[q.get('query')]||[];return[{spotify_track_ids:svar[q.get('artist_name')+'|'+q.get('track_name')]||[]}]},
    mb:async v=>{mbK.push(v);if(mbNede)throw Object.assign(Error('NETT: svar'),{kode:503});return{relations:(rel[v.slice(10,46)]||[]).map(u=>({type:'free streaming',url:{resource:u}}))}}});
  let S=lag();const st=()=>JSON.parse(S.LES['sangko:']()),lenke=x=>S.LES['sanglenke:'](JSON.stringify(x)),gaa=(L,i=0)=>S.SKRIV['sangko:'](JSON.stringify({L,i,id:'l1'})),spill=(t,a,p=0,d=200)=>{M={s:'spiller',t,a,p,d,at:Date.now()}};
  // Oppslaget
  svar={'A|En':[ID('1'),'for kort',ID('2')],'Daft Punk, Pharrell Williams, Nile Rodgers|Get Lucky (feat. Pharrell Williams and Nile Rodgers)':[ID('3')],'Q|Sang':[ID('4')],'A|To':[ID('5')],'A|Tre':[ID('6')]};
  t('finner lenken',await lenke(['En','A','Plata'])===ID('1'));t('adressen sendes med',K[0][4]===' ( adresse )'&&K[0][0]==='labs.api.listenbrainz.org',K[0]);t('albumet sendes først',K[0][2]==='Plata');
  const n=K.length;await lenke(['En','A','Plata']);t('huskes',K.length===n);t('gjestene fra parentesen',await lenke(['Get Lucky (feat. Pharrell Williams and Nile Rodgers)','Daft Punk',''])===ID('3'));
  t('uten Remastered',await lenke(['Sang - Remastered 2011','Q','X'])===ID('4'));t('finnes ikke',await lenke(['Ukjent','A',''])==='');t('kjente lenker',S.LES['sanglenker:'](JSON.stringify([['En','A'],['Ukjent','A'],['Ny','A']]))===JSON.stringify([ID('1'),'',null]));
  // Chill av LISA manglet hos ListenBrainz, og ble hoppet over som «not found on Spotify» (Mathias, 28.12.2026).
  {const U=c=>`${c.repeat(8)}-aaaa-aaaa-aaaa-aaaaaaaaaaaa`,O=c=>'https://open.spotify.com/track/'+ID(c),x=(m,n,a,al)=>({recording_mbid:U(m),recording_name:n,artist_credit_name:a,release_name:al});
   sok['LISA Chill']=[x('1','Chill','Lisa Hilton','Jazz'),x('2','Chill (remix)','LISA','Alter Ego'),x('3','Chill','LISA','Alter Ego')];rel[U('1')]=[O('x')];rel[U('2')]=[O('y')];rel[U('3')]=['https://www.deezer.com/track/1',O('c')];const m0=mbK.length;
   t('sangen ListenBrainz mangler, finnes hos MusicBrainz',await lenke(['Chill','LISA','Alter Ego'])===ID('c')&&mbK.length===m0+1&&mbK.at(-1)===`recording/${U('3')}?inc=url-rels&fmt=json`,mbK);
   sok['LISA Elastigirl']=[x('4','Elastigirl','LISA','Alter Ego'),x('5','Elastigirl','LISA feat. Tyla','Alter Ego')];rel[U('4')]=[O('s')];rel[U('5')]=[O('g')];t('innspillingen med gjesten går først',await lenke(['Elastigirl (feat. Tyla)','LISA','Alter Ego'])===ID('g'));t('og den uten når det er den',await lenke(['Elastigirl','LISA','Alter Ego'])===ID('s'));
   sok['Eminem Lie']=[x('6','Lie','Eminem feat. Rihanna','Recovery')];svar['Eminem, Rihanna|Lie']=[ID('r')];t('med alle artistene',await lenke(['Lie','Eminem','Recovery'])===ID('r')&&!mbK.some(v=>v.includes(U('6'))));
   sok['LISA Travel']=[x('7','Travel','LISA','Alter Ego')];rel[U('7')]=[O('t')];mbNede=true;t('travel tjeneste er ikke «finnes ikke»',await lenke(['Travel','LISA','Alter Ego']).then(()=>false,()=>true)&&S.LES['sanglenker:']('[["Travel","LISA"]]')==='[null]');mbNede=false;t('og finnes neste gang',await lenke(['Travel','LISA','Alter Ego'])===ID('t'));
   // Gamle svar fra før MusicBrainz ble spurt, teller ikke som «finnes ikke».
   const f=path.join(DIR,'artister','lenker.json'),H=JSON.parse(fs.readFileSync(f));H['lisa|rockstar']={i:[],d:Date.now()};fs.writeFileSync(f,JSON.stringify(H));svar['LISA|Rockstar']=[ID('k')];S=lag();t('et gammelt nei spørres det om igjen',S.LES['sanglenker:']('[["Rockstar","LISA"],["Ukjent","A"]]')==='[null,""]'&&await lenke(['Rockstar','LISA'])===ID('k'))}
  nede=true;t('feil på nettet er ikke «finnes ikke»',await lenke(['To','A']).then(()=>false,()=>true)&&S.LES['sanglenker:'](JSON.stringify([['To','A']]))==='[null]');nede=false;
  const m=K.length;S=lag();t('huskes etter omstart',await lenke(['En','A'])===ID('1')&&K.length===m);
  spiller=true;t('ingen oppslag i spill',await lenke(['To','A']).then(()=>false,e=>e.message==='SPILL')&&K.length===m);t('starter ikke i spill',gaa([['En','A']])===false&&st().s==='spill'&&!A.length);t('heller ikke en hel liste',await S.SKRIV['spotifyliste:'](ID('x'))===false&&!A.length);spiller=false;
  // Én sang
  spill('Gammel','X',50);gaa([['En','A']]);await vent(40);t('åpner sangen',A.join()===`spotify:track:${ID('1')}`&&st().s==='aapnet',[A,st()]);spill('En (feat. B)','A, B');await vent(40);t('ser at den spiller',st().s==='spiller'&&!S.paa(),st());
  // Spotify må stå stille før lenken åpnes, ellers fortsetter den gamle sangen
  {A.length=R.length=V.length=0;spill('Gammel','X',50);const ved=[];const før=A.push;A.push=function(u){ved.push(M.s);return før.call(this,u)};gaa([['En','A']]);await vent(40);t('pauser den gamle sangen før lenken',R.length===1&&ved[0]==='pause'&&A.length===1,[R,ved,A]);t('vinduet er ikke rørt ennå',V.join()==='husk',V);spill('En','A');await vent(40);t('vinduet legges ned når sangen spiller',V.join()==='husk,minimer',V);
   A.length=R.length=0;M={s:'ingen'};gaa([['En','A']]);await vent(40);t('lukket: ingen pause',!R.length&&A.length===1);spill('En','A');await vent(40);
   A.length=R.length=0;sta=true;spill('Gammel','X',50);gaa([['En','A']]);await vent(30);t('venter på at den stopper',R.length===1&&!A.length,[R,A]);await vent(60);t('åpner likevel hvis pausen ikke tas imot',A.length===1,A);sta=false;S.SKRIV['sangko:']('');
   A.length=R.length=0;M={s:'venter'};gaa([['En','A']]);await vent(30);t('venter på første svar fra Windows',!A.length);spill('Gammel','X',50);await vent(30);t('og pauser så',R.length===1&&A.length===1,[R,A]);S.SKRIV['sangko:']('');
   A.length=R.length=0;sta=true;spill('Gammel','X',50);gaa([['En','A']]);await vent(20);spiller=true;await vent(80);t('et spill som starter imens, stopper det',!A.length&&st().s==='spill',[A,st()]);spiller=false;sta=false;A.push=før}
  // Åpner bare siden
  A.length=0;spill('Gammel','X',50);gaa([['En','A']]);await vent(600);t('sier fra når du må trykke Play selv',st().s==='trykk'&&A.length===1&&!S.paa(),[A,st()]);
  // Spotify svarer ikke på den første lenken, eller stiller sangen klar uten å spille
  {const før=TID;TID={...TID,igjen:60,vent:600,kald:900};const S0=S;S=lag();A.length=0;spill('Gammel','X',50);M={...M,s:'pause'};gaa([['En','A']]);await vent(50);t('Spotify vekkes med ett Play',P.join()==='play',P);await vent(80);t('åpner lenken en gang til',A.length===2,A);t('men aldri mer enn ett på feil sang',P.join()==='play',P);
   spill('En','A');M={...M,s:'pause'};await vent(60);t('riktig sang står stille: Play',P[0]==='play',P);spill('En','A');await vent(40);t('og så spiller den',st().s==='spiller'&&A.length===2,[A,st()]);
   S.SKRIV['sangko:']('');A.length=0;P.length=0;spill('Gammel','X',50);M={...M,s:'pause'};const S1=S,T1=TID;TID={...TID,vekk:300,stille:300};S=lag();gaa([['En','A']]);for(let i=0;i<50&&!P.length;i++)await vent(2);M={...M,s:'spiller'};await vent(25);t('den gamle sangen pauses igjen før lenken',P.join()==='play'&&R.at(-1)==='pause'&&M.s==='pause',[P,R,A]);M={...M,s:'pause'};await vent(30);t('så åpnes lenken',A.length===1,A);S.SKRIV['sangko:']('');S=S1;TID=T1;spill('En','A');await vent(40);
   A.length=0;P.length=0;M={s:'ingen'};gaa([['En','A']]);await vent(30);t('Spotify er lukket',st().kald===true&&A.length===1,st());spill('Sist i går','X',50);M={...M,s:'pause'};await vent(80);t('når Spotify er klar, åpnes lenken igjen',A.length===2&&!P.length,[A,P]);await vent(250);t('aldri mer enn tre ganger',A.length===3,A);spill('En','A');await vent(40);t('spiller etter oppstart',st().s==='spiller',st());TID=før;S=S0;spill('Gammel','X',50)}
  // På forhånd
  {svar['A|Fire']=[ID('7')];svar['A|Fem']=[ID('8')];const n=K.length;t('slår opp på forhånd',S.SKRIV['sangforhand:'](JSON.stringify([['En','A'],['Fire','A'],['Fem','A']])));await vent(80);t('bare de som mangler',K.length===n+2&&S.LES['sanglenker:'](JSON.stringify([['Fire','A'],['Fem','A']]))===JSON.stringify([ID('7'),ID('8')]),K.slice(n));spiller=true;t('ikke i spill',S.SKRIV['sangforhand:']('[["Seks","A"]]')===false&&K.length===n+2);spiller=false}
  // Ett oppslag som feiler, stopper ikke resten av siden
  {svar['A|Syv']=[ID('0')];const ekte=sok;nede=true;S.SKRIV['sangforhand:'](JSON.stringify([['Åtte','A'],['Syv','A']]));await vent(4);nede=false;await vent(80);t('resten slås opp etter en feil',S.LES['sanglenker:']('[["Syv","A"]]')===JSON.stringify([ID('0')]),S.LES['sanglenker:']('[["Syv","A"]]'));sok=ekte}
  // Feil sang først
  A.length=0;gaa([['En','A']]);await vent(100);spill('Coveren','Kopiband');await vent(60);t('prøver den neste lenken',A[1]===`spotify:track:${ID('2')}`,A);spill('En','A');await vent(40);t('og husker den som var riktig',await lenke(['En','A'])===ID('2'));
  // En liste
  const L=[['En','A'],['Ukjent','A'],['To','A'],['Tre','A']];A.length=0;spill('Gammel','X');gaa(L);await vent(40);spill('En','A',10);await vent(40);t('første i gang',st().s==='spiller'&&st().i===0&&S.paa(),st());
  M={...M,p:199.3,at:Date.now()};await vent(60);t('neste rett før slutten, og den som mangler hoppes over',A.at(-1)===`spotify:track:${ID('5')}`&&st().i===2&&st().hopp===1,[A,st()]);spill('To','A',195);await vent(30);spill('Noe Spotify valgte','Y');await vent(40);t('Spotify gikk videre selv: neste fra lista',A.at(-1)===`spotify:track:${ID('6')}`,A);
  spill('Tre','A',100);await vent(40);M={...M,s:'pause'};await vent(60);t('pause midt i er bare pause',S.paa()&&st().i===3);spill('Tre','A',100);await vent(30);const a=A.length;spill('Valgt selv','Z');await vent(40);t('velger du noe annet, slipper MAYA lista',!S.paa()&&st().s==='byttet'&&A.length===a,st());
  gaa([['To','A'],['Tre','A']]);await vent(30);spill('To','A',198);await vent(30);M={...M,s:'pause',p:199.5};await vent(120);t('stoppet på slutten: neste',A.at(-1)===`spotify:track:${ID('6')}`&&st().i===1);spill('Tre','A',5);await vent(30);spiller=true;await vent(40);t('et spill stopper lista',!S.paa()&&st().s==='spill');spiller=false;
  gaa([['To','A'],['Tre','A']],1);await vent(30);t('kan begynne midt i',A.at(-1)===`spotify:track:${ID('6')}`);t('stopp',S.SKRIV['sangko:']('')&&!S.paa());
  gaa([['Ukjent','A']]);await vent(30);t('ukjent sang',st().s==='ukjent');
  {const l='Studie for to klaver og strykere, '.repeat(4);svar['A|'+l.slice(0,120)]=[ID('9')];gaa([[l.slice(0,120),'A']]);await vent(40);spill(l+'del to','A');await vent(40);t('et navn som er kuttet i lista, kjennes igjen',st().s==='spiller',st())}
  A.length=0;t('hel liste i Spotify',await S.SKRIV['spotifyliste:'](ID('Z'))&&A[0]==='spotify:playlist:'+ID('Z'));t('bare gyldig id',await S.SKRIV['spotifyliste:']('x&calc').then(()=>false,()=>true)&&A.length===1);
  let f=0;for(const x of['{}','{"L":[["",""]]}','[]'])try{S.SKRIV['sangko:'](x)}catch{f++}t('avviser rot',f===3);
  // Slett mens første svar er på vei, en annen sang står i kø og en tredje venter på å starte.
  for(const hent of [true,false]){
    let slipp,begynt,ant=0,åpnet=0;
    const startet=new Promise(r=>begynt=r),svar=new Promise(r=>slipp=r),ARTDIR=path.join(DIR,'prøve'+hent),s=['Eksempel','Artist','Album'];
    const q=sangko({fs,path,ARTDIR,tekst:String,tid:{takt:1,rolig:1},spiller:()=>false,mus:()=>null,apne:async()=>åpnet++,
      nettJson:async()=>{ant++;begynt();return ant===1?svar:[]}});
    if(hent)q.SKRIV['sangforhand:'](JSON.stringify([s,['Vent','Artist']]));
    else q.SKRIV['sangko:'](JSON.stringify({L:[s]}));
    await startet;
    const ventende=q.LES['sanglenke:'](JSON.stringify(['Sen','Artist']));
    if(hent)q.SKRIV['sangko:'](JSON.stringify({L:[['Neste','Artist']]}));
    q.glem();slipp(hent?[]:[{spotify_track_ids:[ID('X')]}]);await ventende;await vent(15);
    t('ingen nye oppslag eller filer etter sletting '+hent,ant===1&&!fs.existsSync(ARTDIR)&&!åpnet&&!q.paa()&&!q.LES['sangko:']().includes('Artist'));
    await q.LES['sanglenke:'](JSON.stringify(['Ny','Artist']));
    t('nye oppslag kan lagres etterpå',ant===3&&Object.keys(JSON.parse(fs.readFileSync(path.join(ARTDIR,'lenker.json')))).join()==='artist|ny')
  }
  // Vinduet: får du beskjed om å trykke Play selv, vises Spotify. Ellers legges det ned igjen, også når du velger noe nytt underveis.
  {const T1=TID,S1=S;await vent(450);TID={...TID,vent:60,kald:60,igjen:20};S=lag();M={s:'ingen'};V.length=0;gaa([['En','A']]);await vent(400);t('kom den ikke i gang, vises Spotify',st().s==='trykk'&&V.join()==='husk,vis',[st().s,V]);
   V.length=0;gaa([['En','A']]);await vent(20);S.SKRIV['sangko:']('');t('stopper du, legges det ned',V.join()==='husk,minimer',V);V.length=0;gaa([['En','A']]);await vent(20);gaa([['Finnes ikke','A']]);await vent(60);t('et nytt trykk som ikke fører fram, slipper det også',V[0]==='husk'&&V.at(-1)==='minimer',V);
   V.length=0;spill('Gammel','X');S.SKRIV['spotifyliste:'](ID('Z'));await vent(20);spill('Ny','Y');await vent(30);t('en hel liste: ned når den spiller',V.join()==='husk,minimer',V);V.length=0;S.SKRIV['spotifyliste:'](ID('Z'));await vent(120);t('en hel liste som ikke begynner: vises',V.join()==='husk,vis',V);TID=T1;S=S1}
  // Shuffle, repeat, neste og forrige, og sanger du liker når lista er slutt
  {const sp=(o,m)=>S.SKRIV['sangko:'](JSON.stringify({id:'l1',...o})),sty=c=>S.SKRIV['sangkostyr:'](c),L=[['En','A'],['To','A'],['Tre','A']],u=i=>`spotify:track:${i}`,lid=async x=>(await lenke([x,'A'])),E=await lid('En'),T2=await lid('To'),T3=await lid('Tre'),F=await lid('Fire'),slutten=async t=>{spill(t,'A',50);await vent(30);M={...M,p:199.4,at:Date.now()};await vent(50)};let K0=[];const S2=S;S=lag();
   spill('Gammel','X');sp({L,i:0});await vent(30);spill('En','A',10);await vent(30);t('status sier at MAYA har lista',st().paa===true&&st().sh===false&&st().re==='None',st());
   A.length=0;t('neste',sty('neste')===true);await vent(40);t('går til neste i lista',A.at(-1)===u(T2)&&st().i===1,[A,st()]);spill('To','A',10);await vent(30);sty('forrige');await vent(20);t('forrige midt i sangen begynner den på nytt',P.at(-1)==='seek 0'||st().i===1,st());M={...M,p:1,at:Date.now()};await vent(30);A.length=0;sty('forrige');await vent(40);t('forrige i starten går til sangen før',A.at(-1)===u(E)&&st().i===0,[A,st()]);
   spill('En','A',10);await vent(30);A.length=0;sty('neste');sty('neste');await vent(60);t('to raske trykk går to sanger fram',A.at(-1)===u(T3)&&st().i===2,[A,st()]);
   spill('Tre','A',10);await vent(30);A.length=0;t('neste på slutten uten mer: Spotify tar over',sty('neste')===false&&!S.paa());
   sp({L,i:2,re:'List'});await vent(30);A.length=0;await slutten('Tre');t('repeat: fra toppen igjen',A.at(-1)===u(E)&&st().i===0,[A,st()]);
   sty('re Track');t('valget vises med en gang',st().re==='Track');P.length=0;A.length=0;await slutten('En');t('gjenta én: spoles til starten, uten ny lenke',P.includes('seek 0')&&!A.length&&S.paa(),[P,A]);M={...M,p:2,at:Date.now()};await vent(40);P.length=0;M={...M,p:199.4,at:Date.now()};await vent(50);t('og igjen neste gang',P.includes('seek 0')&&!A.length,[P,A]);
   sty('neste');await vent(40);t('neste går videre også da',A.at(-1)===u(T2),A);sty('re None');
   sp({L,i:0,etter:[['Fire','A'],['Fem','A']]});await vent(30);await slutten('En');await slutten('To');A.length=0;await slutten('Tre');t('når lista er slutt, kommer en sang du liker',A.at(-1)===u(F)&&st().id===''&&S.paa(),[A,st()]);await slutten('Fire');await slutten('Fem');t('og så er det slutt',st().s==='ferdig'&&st().paa===false,st());
   sp({L:[['En','A']],etter:[['Fire','A']]});await vent(30);A.length=0;await slutten('En');t('én sang fortsetter også',A.at(-1)===u(F),A);spill('Fire','A',50);await vent(30);spill('Valgt selv','Z');await vent(40);t('velger du noe i Spotify, tar ikke MAYA over',!S.paa()&&st().s==='byttet');
   A.length=0;sp({L:[['Ukjent','A']],etter:[['Fire','A']]});await vent(50);t('en sang som ikke finnes, erstattes ikke av en annen',st().s==='ukjent'&&!A.length,[st(),A]);
   sp({L:[['Ukjent','A'],['Ukjent','A']],re:'List',sh:true});await vent(80);t('bare ukjente sanger på repeat stopper',st().s==='ukjent'&&!S.paa(),st());
   {const start=new Set,rekke=new Set;for(let g=0;g<40;g++){sp({L,i:0,sh:true,fritt:true});start.add(st().i)}t('Play med shuffle begynner hvor som helst',start.size===3,[...start]);for(let g=0;g<12&&rekke.size<2;g++){spill('Gammel','X');sp({L,i:1,sh:true});await vent(30);spill('To','A',10);await vent(30);const sett=[st().i];for(let j=0;j<2;j++){sty('neste');await vent(30);sett.push(st().i);spill(L[st().i][0],'A',10);await vent(25)}rekke.add(sett.join());if(new Set(sett).size!==3||sett[0]!==1)t('shuffle spiller hver sang én gang, og den du trykket på først',false,sett)}t('shuffle spiller hver sang én gang, i ulik rekkefølge',rekke.size>1,[...rekke])}
   sp({L,i:0,sh:true});await vent(30);spill('En','A',10);await vent(30);sty('sh 0');A.length=0;sty('neste');await vent(40);t('shuffle av: videre i listens egen rekkefølge',st().i===1&&st().sh===false,st());
   t('ukjent valg avvises',(()=>{try{sty('tull');return false}catch{return true}})());spiller=true;t('ikke i spill',sty('neste')===false);await vent(30);spiller=false;S=S2}
  // Søk etter sanger som ikke er hørt før
  {sok['ny sang']=[{recording_name:'Ny Sang',artist_credit_name:'B',release_name:'Plate'},{recording_name:'Ny sang',artist_credit_name:'b',release_name:'Samling'},{recording_name:'',artist_credit_name:'B'},null,{recording_name:'x'.repeat(500),artist_credit_name:'C'},...Array.from({length:40},(_,i)=>({recording_name:'N'+i,artist_credit_name:'D'}))];
   const f=()=>JSON.stringify(fs.readdirSync(DIR,{recursive:true}).map(n=>[n,fs.statSync(path.join(DIR,n)).size])),før=f(),k0=K.length,R=JSON.parse(await S.LES['sangsok:'](' ny\n sang '));t('søket gir navn, artist og album, hver sang én gang',R.length===20&&R[0].join()==='Ny Sang,B,Plate'&&R[1][0].length===200&&R[2][0]==='N0',R.slice(0,3));t('bare adressen til lageret følger med',K.length===k0+1&&K.at(-1)[4]===' ( adresse )',K.at(-1));t('ingenting lagres',f()===før);
   t('én bokstav sendes ikke',await S.LES['sangsok:']('n')==='[]'&&K.length===k0+1);spiller=true;t('ingen søk i spill',await S.LES['sangsok:']('ny sang').then(()=>false,e=>e.message==='SPILL')&&K.length===k0+1);spiller=false;nede=true;t('feil på nettet er en feil, ikke et tomt svar',await S.LES['sangsok:']('ny sang').then(()=>false,()=>true));nede=false}
  S.glem();fs.rmSync(path.join(DIR,'artister'),{recursive:true});t('glemt',S.LES['sanglenker:'](JSON.stringify([['En','A']]))==='[null]');fs.rmSync(DIR,{recursive:true});console.log(`${ok} ok ${feil} feil`);process.exit(feil?1:0)
})();
