/* «Delete everything». Bare det som står her, blir igjen: valgene dine, og det du har laget selv. Alt annet i store går, også felt som kommer senere. Settes inn foran start.js av build.py.
   side/kveldsvakt-test.js feiler når et felt i koden verken står her eller i listen over det som skal slettes, så ingen glemmer å velge. */
const SLETTIKKE=[
  // Utseendet, sidene og menyene
  /^(theme|lagvis|farge|ramme|hjorne|storetall|looks|tekst|tidsform|tidstor|meny|menyrekke|faner|rad|oppsett|oktrute|oktpc|utf|fold|hide|linje|linjetall|topptall|egettall|graf|topp|mestkol|kmnd|dagfest|samle|kosort|kortsort|sbkol|sbuten|bibdeler|bibmeny|lyrside|morkt|morktTil|morktV|aisyn|aivis|brikke)$/,
  // Hvordan MAYA måler, varsler og lagrer
  /^(off|avT|avSagt|away|borte|typer|tfarge|grp|nettsted|varsel|varselav|strom|tast|tastspill|gjem|opptak|musikk|spklar|lyttav|lstetter|moslutt|npregler|aipro|sakrep|idepanel|ringmaya|ringav|skyteam|aistille|steamnei|prnei|naaNei|diskkopi|diskkopiT|diskforr|diskmer|kopidisk|slettdisk|valg|vanlige)$/,
  // Spillene i biblioteket slik du har satt dem opp, og det du har laget selv
  /^(links|snarny|hyller|egne|festet|skjulte|butikk|butikkerAv|medspill|settnei|voksen|bilder|musbild|bildeform|bildetype|sfarge|spillik|sgtall|ktall|lister|ko|koer|koi|kosett|alltid|lengde|slipp|slippT|onsker|evdato|hentet|gratisnei|gratissett|gaa|plan|planlengde|plannei|kalskjul|kalvanlig|spilldag|spilltid|planfl|fastuke|spillkl|vgb|steamtype|sptype|sbsett)$/,
  // Hvor langt MAYA er kommet med noe som ellers ville hentet det gamle på nytt, og regelen for prisene i Game Market
  /^(aiforav|ailogg2|ailogg3|ailogg4|ailogg5|ailogg6|ailogg7|ailogg8|ailoggT|hvile|nykurs|mynt|imported|oktfra)$/];
// Ligger i vinduet og ikke i filen, men forteller hva du har spilt og når: spillene som er sett her, og det du har lukket.
const SLETTVALG=new Set(['altmulig-sett','altmulig-okt','altmulig-runddag','altmulig-igar','altmulig-aiborte','altmulig-prosjektfarge','altmulig-mayamappe','altmulig-sist','maya-aivent']);
function tomVinduet(){
  lySist=lyStum=null;lyApp={};try{localStorage.removeItem('altmulig-lysist')}catch{}
  // Ventende målinger skal ikke dukke opp i Windows etter sletting. Driftsmeldinger blir stående.
  oktNytt.clear();
  for(const [id,v] of vVent)if(['kort','okt','utfordring','ai','aispor','aigrense','torn'].includes(v.t))vVent.delete(id);
  OGV=[];OGST=null;sistTom();SKB.clear();sgKursM={};sgPrisT=0;bilSvar.clear();BIL.clear();BVENT.clear();bilTom();aprF={};aprMappe='';SETT=null;bossSist=null;rdSett='';igarSett='';abSett=0;try{for(const k of SLETTVALG)localStorage.removeItem(k);if(!pauset)localStorage.removeItem('altmulig-pausespill')}catch{}}
const beholdes=k=>SLETTIKKE.some(r=>r.test(k));
function tomStore(s,nå=Date.now()){
  const ny={};for(const k in s)if(beholdes(k)&&s[k]!==undefined)ny[k]=s[k];
  if(Array.isArray(ny.topptall))ny.topptall=ny.topptall.filter(x=>!String(x).startsWith('g:'));if(ny.valg)ny.valg=Object.fromEntries(Object.entries(ny.valg).filter(([k])=>!SLETTVALG.has(k)));if(ny.mynt)ny.mynt={...ny.mynt,u:{},ug:undefined};if(ny.nykurs){ny.nykurs={...ny.nykurs};delete ny.nykurs.n;delete ny.nykurs.vl}if(ny.avT)ny.avT=nå;
  const bild=bareSkjult(s.bild);if(bild)ny.bild=bild;
  return{...ny,days:{},sess:[],apps:{},market:[],league:null,fantasy:null,pass:[],jakt:null,jaktmer:undefined,merker:{},ikkespor:[],serier:{},mnd:{},mester:{},mesterSett:[],foer:{},fullfort:[],imported:true,tilbake:nå,/* Ellers gikk en gammel kopi med et høyere nummer foran det som er slettet. */...(tilbakeNr(s)?{tilbakeNr:tilbakeNr(s)}:{}),fra:nå};
}
// Siste spørsmål før alt går. Den røde knappen virker først når du har haket av, og kopier utenfor PC-en slettes bare når du slår det på.
function slettAltSkjema(){
  const ute=own&&kopidisker().length;
  $('dlg').innerHTML=`<div class="f"><h2>Delete everything tracked?</h2><p><b>This can’t be undone.</b></p><p class="m">All game time, PC time, AI time, performance, sessions, music history, finished games, Gacha, Spending, Torn and Arcade will be gone, including your keys, the Twitch sign-in, names and stars on pictures. Your settings, wishlist and playlists stay. Pictures you have hidden stay hidden, and clips, recordings and screenshots stay on the disk.</p>${own?`<p class="m"><b>The backups MAYA keeps on this PC are deleted too</b>, also the daily ones.${ute?'':' MAYA has no copies anywhere else, so nothing can be brought back.'} Copies you have saved yourself, and files from the old versions in Claude, are left alone.</p>`:''}<label class="wdk" for="wok"><span>I understand that everything will be gone</span><input type="checkbox" id="wok"></label><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt red" data-do="wipeyes" id="wslett" disabled>Delete all</button></div></div>`;
  slettDiskValg();$('wok').onchange=e=>$('wslett').disabled=!e.target.checked;if(!$('dlg').open)$('dlg').showModal();
}
