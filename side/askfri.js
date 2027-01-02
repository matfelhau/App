/* Ask Maya: når du har fri, på norsk og engelsk. Regnes ut fra vaktene og avtalene på PC-en, uten Claude. Settes inn etter askmaya.js av build.py. */
// askFri(tekst) gir svaret i samme form som mayaSvar, eller null når det ikke er et spørsmål om fritid. Hele setningen må passe, som i resten av Ask Maya.
const ASKFRI=(()=>{
  const SP=`(?: (?:to play|to game|for gaming|for games|til å spille|til spilling|å spille))?`,KV=`(?:evenings?|nights?|days?)`,KN=`(?:kvelder|kveldene|dager|dagene|kveld|dag)`;
  return[`(?:when|which ${KV}|what ${KV}) (?:am i|i am|im|will i be) (?:free|off|off work)`,`(?:am i|will i be) (?:free|off|off work)`,`(?:when )?(?:do|will) i have (?:any |some )?(?:free time|time off|time|a free evening|free evenings|an evening off|evenings off)`,`how many (?:free evenings|evenings off) do i have`,`(?:my )?free evenings`,
    `når (?:har jeg|jeg har) (?:fri|tid|fritid|ledig tid|ledig)(?: fra jobb| fra jobben)?`,`når (?:er jeg|jeg er) (?:ledig|fri)`,`hvilke ${KN} (?:har jeg fri|er jeg ledig|er jeg fri|er ledige)`,`(?:har jeg fri|er jeg ledig|er jeg fri)(?: fra jobb| fra jobben)?`,`har jeg (?:noen )?(?:ledige|frie) ${KN}`,`hvor mange (?:ledige |frie )?${KN} har jeg(?: fri)?`].map(s=>new RegExp(`^${s}${SP}$`,'u'));
})();
// Tiden etter at den er tatt ut av setningen. d er dagene, kveld er sann når det bare spørres om kvelden.
const ASKFRITID=(()=>{
  const man=()=>mandag(Date.now()),idag=()=>key(Date.now()),uke=n=>upDager(pluss(man(),7*n)).filter(k=>k>=idag()),UD=[...ASKUD,...ASKUE].join('|');
  const ukedag=(o,n)=>{const i=ASKUD.indexOf(o)<0?ASKUE.indexOf(o):ASKUD.indexOf(o);let k=pluss(man(),i+7*n);if(k<idag())k=pluss(k,7);return[k]};
  return[['tonight|this evening|i kveld',()=>({d:[idag()],kveld:true,naar:'tonight'})],['tomorrow (?:night|evening)|i ?morgen kveld',()=>({d:[pluss(idag(),1)],kveld:true,naar:'tomorrow evening'})],['today|i ?dag',()=>({d:[idag()],naar:'today'})],['tomorrow|i ?morgen',()=>({d:[pluss(idag(),1)],naar:'tomorrow'})],
    ['(?:the )?next weekend|(?:i )?neste helg',()=>({d:uke(1).slice(5),naar:'next weekend'})],['(?:this |the |in the |on the )weekend|i helg(?:a|en)?|denne helg(?:a|en)',()=>({d:uke(0).slice(-2).filter(k=>from(k).getDay()%6===0),naar:'this weekend'})],
    ['(?:in )?(?:the )?next week|(?:i )?neste uk(?:a|e|en)',()=>({d:uke(1),naar:'next week'})],['(?:the rest of )?this week|(?:resten av )?(?:denne )?uk(?:a|en)|i uk(?:a|en)',()=>({d:uke(0),naar:'this week'})],
    [`(?:on |på )?(?:next |neste )(${UD})(?: night| evening| kveld)?`,m=>({d:ukedag(m[1],1)})],[`(?:on |på |this )?(${UD})( night| evening| kveld)?`,m=>({d:ukedag(m[1],0),kveld:!!m[2]})]].map(([s,f])=>[askRe(s),f]);
})();
const askOpptatt=k=>avRorer(k,avT(k,18)),askFriKveld=k=>!avBorte(k)&&!askOpptatt(k).length;
// Søylen er dagen fra åtte til midnatt. Dagene du har fri om kvelden, er sterke.
function askFriSoyler(D){
  return`<div class="amfr">${D.map(k=>{const a=avT(k,8),b=avT(k,24),fri=askFriKveld(k),T=avRorer(k,a,b),o=fri?null:askOpptatt(k)[0]||avPaa(k).find(x=>x.d&&x.s!=='fri'),l=avKjent(k)?fri?'Free':avNavn(o):'Not known';
    return`<div data-tip="${esc(`${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}\t${T.length?T.map(x=>`${avNavn(x)} ${avTid(x)}`).join(', '):l}`)}"><u class="${!avKjent(k)?'ukj':fri?'fri':''}">${T.map(x=>`<i class="${x.s==='jobb'?'amfj':''}" style="top:${((Math.max(a,x.a)-a)/(b-a)*100).toFixed(1)}%;height:${((Math.min(b,x.b)-Math.max(a,x.a))/(b-a)*100).toFixed(1)}%"></i>`).join('')}</u><span>${WD[(from(k).getDay()+6)%7]}</span><small>${esc(l)}</small></div>`}).join('')}</div>`;
}
function askFri(tekst){
  let t=askRen(tekst).replace(ASKFORAN,'').replace(ASKBAK,'');t=askNol(t);if(!/fri|free|off|ledig|tid|time/.test(t))return null;let v=null;
  for(const[re,f]of ASKFRITID){const m=re.exec(t);if(!m)continue;v=f(m);t=(t.slice(0,m.index)+' '+t.slice(m.index+m[0].length)).replace(/ +/g,' ').trim();break}
  if(!ASKFRI.some(re=>re.test(t)))return null;const idag=key(Date.now());avPaa(idag);
  if(!AV.E.length)return{stor:'No calendar yet',p:'Add your Google calendar or your work shifts in Settings, under General.',vet:true,knapp:['Open Settings',()=>{velgDel('Calendars');gaaTil('innstillinger')()}]};
  // Uten en tid i spørsmålet er det de neste sju dagene.
  v||={d:Array.from({length:7},(_,i)=>pluss(idag,i)),naar:'the next 7 days'};const D=v.d.filter(avKjent),uke=k=>['Open Your week',()=>UDO.uke(mandag(+from(k))),'calendar-days'],til=AV.K.find(x=>x.til)?.til;
  if(!D.length)return v.d.length?{stor:'Not known yet',p:til?`Your shifts in MAYA end on ${askDato(key(til))}.`:'MAYA has no shifts or appointments then.',knapp:null}:{stor:'It’s over',p:'Ask about next week instead.',knapp:null};
  const liste=k=>avPaa(k).filter(x=>x.s!=='fri').map(x=>`${avNavn(x)}${x.d?'':' '+avTid(x,' to ')}`);
  if(v.d.length===1){
    const k=D[0],L=v.kveld?[...askOpptatt(k).map(x=>`${avNavn(x)} ${avTid(x,' to ')}`),...(avBorte(k)?avPaa(k).filter(x=>x.d&&x.s!=='fri').map(avNavn):[])]:liste(k),naar=v.naar||`on ${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}`,fri=v.kveld?askFriKveld(k):!L.length;
    return{stor:fri?'You’re free':!v.kveld&&avLedig(k)||'You’re busy',p:L.length?`${askStor(naar)}: ${evlOg(L)}.`:`Nothing in your calendar ${naar}.`,knapp:uke(k)};
  }
  const F=D.filter(askFriKveld),n=F.length,navn=F.filter(k=>k!==idag).map(k=>fmt(from(k),{weekday:'long'})),iKveld=F.includes(idag),rest=D.length<v.d.length&&til?` Your shifts in MAYA end on ${askDato(key(til))}.`:'';
  const p=!n?'Something is in your calendar every evening.':n===D.length?'You are free every evening.':iKveld?`You are free tonight${navn.length?`, and on ${evlOg(navn)}`:''}.`:`You are free on ${evlOg(navn)}.`;
  return{stor:n?fl(n,'evening'):'No evenings',h:`Free evenings, ${v.naar}`,p:p+rest,side:askFriSoyler(v.d),knapp:uke(F[0]||D[0])};
}
