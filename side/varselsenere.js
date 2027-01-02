/* «Remind me» i menyen på en beskjed i bjella: når du er ferdig å spille, i kveld eller i morgen (he-senere A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Beskjeden blir liggende i store.varsler med feltet til, og er bare skjult (vSynlig). Blir saken løst imens, tar varselBorte den som alle andre, og da kommer den aldri tilbake.
// til er 'spilt', eller dagen og klokkeslettet hos deg ('2027-01-02T22:00'), så 22:00 er 22:00 også når klokka er stilt. spilt er 1 når et spill har vært åpent siden du ba om det.
const VSEKVELD=22,VSEMORGEN=9,VSERO=9e4;let vseStore=null,vseFra=0;
const vseRens=v=>v.til==='spilt'||/^20\d\d-\d\d-\d\dT\d\d:00$/.test(v.til)&&Number.isFinite(+new Date(v.til))?{til:v.til,...(v.spilt?{spilt:1}:{})}:{};
// Det som venter på deg, kan ikke utsettes her, og en knapp som gjør noe, har plassen til menyen.
const vseKan=v=>!!v&&!vMaa(v)&&!['torn','ai'].includes(v.t)&&(!v.k||v.k[0]==='Show');
const vseValg=v=>{
  if(!vseKan(v))return[];const nå=new Date,kl=(d,t)=>`${d}T${p2(t)}:00`,g=(i,t,til)=>[i,t,()=>vseUtsett(v.id,til)];
  // Er du oppe om natten, er i morgen etter at du har sovet.
  return['Remind me',g('gamepad-2','When I’m done playing','spilt'),...(nå.getHours()<VSEKVELD?[g('moon',`Tonight at ${VSEKVELD}:00`,kl(key(+nå),VSEKVELD))]:[]),g('calendar','Tomorrow',kl(pluss(key(nå-5*36e5),1),VSEMORGEN)),null];
};
const vseGlem=v=>{delete v.til;delete v.spilt};
function vseUtsett(id,til){
  const v=store.varsler?.find(v=>v.id===id);if(!v||venterPåFil())return;v.til=til;delete v.spilt;
  // Den er borte overalt til den kommer tilbake, også fra Windows.
  vVent.delete(id);if(vUte.delete(id))skall('varselbort','m|'+id);itVenter=itVenter.filter(x=>x!==id);itSamlet=itSamlet.filter(x=>x[0]!==id);if(itKort.some(k=>k.id===id))itBort(id);
  bansNull();vsLagre();undone=()=>{const v=store.varsler?.find(v=>v.id===id);if(v)vseGlem(v)};const t=til!=='spilt'&&+new Date(til);say(t?`You’ll see it again ${until(til.slice(0,10))?'':'at '}${gqNaar(t)}.`:'You’ll see it again when you’re done playing.',true);
}
// Er klokka stilt tilbake, kan det se ut som det er lenge til. Mer enn to dager er aldri riktig, og da kommer den nå i stedet for aldri.
const vseKlar=(v,nå)=>{if(v.til==='spilt')return!!v.spilt;const t=new Date(v.til)-nå;return!(t>0&&t<2*864e5)};
// Om en direktesending fortsatt er i gang, vet bare Twitch.
const vseVet=v=>v.t!=='live'||!!stLive&&alderNaa(stLive.t)<12e5;
// Et event som er tatt bort eller er over, finnes ikke på Events lenger. vRydd lar raden stå et døgn, men «starts today» skal ikke komme tilbake dagen etter.
const vseOver=v=>v.id.startsWith('event')&&!evlFinn(v.id.slice(5))&&!(v.id.startsWith('eventg:')&&!GN.length&&key(v.at)===key(Date.now()));
function vseSjekk(){
  if(!own||demo||!loaded)return;const nå=Date.now();if(vseStore!==store){vseStore=store;vseFra=nå}const U=(store.varsler||[]).filter(v=>v.til);if(!U.length)return;
  // Aldri mens et spill er åpent. «While you played» kommer først.
  if(itSpill()){for(const v of U)if(v.til==='spilt'&&!v.spilt){v.spilt=1;dirty=true}return}
  // Rett etter en omstart vet ikke MAYA ennå hva som er løst.
  if(itSpilte||drnGaar()||Math.abs(nå-vseFra)<VSERO)return;const I=U.filter(v=>vseKlar(v,nå)&&vseVet(v)).map(v=>v.id);if(!I.length)return;
  itSjekk();vRydd();gratisRydd();for(const x of olnL())if(I.includes('onske'+x.s))olnSi(x);
  for(const id of I){
    const v=store.varsler.find(v=>v.id===id);if(!v?.til)continue;if(!vValg(v.t).m||vsAv(v.n)||vSkjult(v.t,v.k?.[1])||vseOver(v)){varselBorte(i=>i===id);continue}
    vseGlem(v);v.at=nå;v.l=false;store.varsler=[v,...store.varsler.filter(x=>x!==v)];if(!vNevnes(v))continue;
    if(vValg(v.t).w&&!(document.hasFocus()&&!document.hidden))vTilWindows(v.t,v);itNy(id,true);
  }
  dirty=true;save();tegnVarsler();
}
setInterval(vseSjekk,5e3);
