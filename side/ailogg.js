/* Tokens, agenter og filer per økt og dag, og øktene fra før MAYA kom på PC-en. Settes inn foran start.js av build.py.
   Claude Code og Codex sletter loggene sine etter omtrent en måned, så tallene lagres med en gang. core.js teller (ailogg:), og sender bare tall og navnet på mappen. */
// days[dato].ax[økt] = [tokens skrevet, lest første gang, lest på nytt, agenter, sekundene de jobbet, filer endret]. Bare for økter MAYA alt har på den dagen.
// days[dato].aj[økt] = [[meldinger, linjer lagt til, linjer fjernet, nye filer, lengste tur i sekunder, avbrutt, feil, avslag], {verktøy: antall}, {modell: [skrevet, lest første gang, lest på nytt]}]. Tallene kom i 0.89.0, og loggene leses én gang til for dem (store.ailogg2).
// aj kan ha en fjerde liste, det AI-en fikk gjort: [oppgaver besvart, commits, sekunder du ventet, sekunder den ventet på deg, hvor mange ganger det, issues lukket, pull requests åpnet]. Mangler den, var alt null, eller loggen var borte før tallene kom (store.ailogg7).
// store.aifor = {til: dato, d: {dato: {ak, akt, ax}}} er øktene fra før MAYA målte dem. De ligger for seg, så ingen andre tall endres, ingen dag telles to ganger, og de kan tas bort igjen.
// store.ailest er hvor langt i loggene vi har lest. store.aiforav = 1 når de gamle øktene er slått av.
const aiForDag=n=>{const F=store.aifor;return F&&!store.aiforav&&n<F.til&&F.d&&has(F.d,n)?F.d[n]:null},aiDag=k=>{const n=key(dayAt(k)),d=store.days[n],f=aiForDag(n);return aiSamDag(store.aiunder&&(f||d)?auDag(f?{...(d||{}),...f}:d):f?{...(d||{}),...f}:d)};
// Så mange dager tilbake det finnes noe om AI.
const aiAlder=()=>{const F=store.aiforav?null:store.aifor;let m=age();if(F?.d)for(const n in F.d)if(n<F.til)m=Math.max(m,-until(n));return m};
const AIVERKT=['les','endre','kjor','sok','nett','agent','spor','annet'];
// Bare tall slipper inn, og bare kjente slag verktøy og navn som ligner på en modell. Er alt null, lagres ingenting.
function aiMerRen(a){
  const nr=v=>Number.isFinite(v)&&v>=0;if(!Array.isArray(a)||!Array.isArray(a[0])||a[0].length!==8||!a[0].every(nr)||!loggObj(a[1])||!loggObj(a[2]))return null;
  const V={},M={};for(const k of AIVERKT)if(has(a[1],k)&&a[1][k]>0&&nr(a[1][k]))V[k]=a[1][k];for(const k of Object.keys(a[2]).slice(0,40)){const v=a[2][k];if(/^[a-z0-9][\w.:-]{0,59}$/i.test(k)&&Array.isArray(v)&&v.length===3&&v.every(nr)&&v.some(n=>n>0))M[k]=v}
  const G=Array.isArray(a[3])&&a[3].length===7&&a[3].every(nr)&&a[3].some(n=>n>0)?[a[3]]:[];return a[0].some(n=>n>0)||Object.keys(V).length||Object.keys(M).length||G.length?[a[0],V,M,...G]:null;
}
let aiTeller=false,aiTeltT=0,aiVentet=0,aiForValg=0;
// MAYA ser etter nye linjer hvert halve minutt, så korte runder ble nesten borte. Loggen har de riktige tidene, og de slås sammen med det MAYA alt har målt.
// Når øktene til Claude eller ChatGPT sist ble slettet. Loggene har dem fortsatt, men det som var før, skal ikke komme tilbake.
const aiSlettT=id=>Math.max(store.fra||0,store.aislett?.[id[0]]||0);
function aiFraLogg(d,id,L,n){
  const[y,m,dg]=n.split('-').map(Number),natt=+new Date(y,m-1,dg),f=Math.max(aiSlettT(id),store.ailoggT||0),N=[];for(let i=0;i<L.length;i+=2){const a=Math.max(f,natt+L[i]*1e3),b=natt+L[i+1]*1e3;if(b>a)for(const[p,q]of utenPause(a,b)){const x=Math.ceil((p-natt)/1e3),z=Math.floor((q-natt)/1e3);if(z>x)N.push(x,z)}}if(!N.length)return false;
  const g=d.akt?.[id]||[],ny=loggSlaaI([...g,...N],1);if(JSON.stringify(ny)===JSON.stringify(g))return false;(d.akt||={})[id]=ny;return true;
}
// Begynte økta mens MAYA var lukket, og gikk den over midnatt, kjenner MAYA den bare fra en senere dag, for Windows sier bare når den skrev sist. Dagen før får det loggen har.
// Bare økter MAYA kjenner, og aldri det som var før slettingen, før ailoggT eller i en pause. Var MAYA lukket hele dagen, lages dagen.
const aiKjentFra=(id,n)=>Object.keys(store.days).filter(m=>m>=n).sort().map(m=>store.days[m]?.ak?.[id]).find(Boolean);
function aiDagFor(x,n,r){
  const etter=aiKjentFra(x.id,pluss(n,1)),fra=Math.max(r[5],aiSlettT(x.id),store.ailoggT||0),slutt=Math.min(r[6],+from(pluss(n,1))-1);if(!etter||!(slutt>=fra)||!utenPause(fra,slutt+1).length)return null;
  const d=day(+from(n));(d.ak||={})[x.id]=[x.id[0],etter[1],fra,slutt];if(!(d.ai||=[]).includes(x.id))d.ai.push(x.id);return d;
}
// Nye historiske økter kommer også etter første oppslag. Køen tilhører bare denne filen.
const aiTilOppslag=new WeakMap;
function aiTaTelling(o){
  const nr=v=>Number.isFinite(v)&&v>=0,F=store.aifor,ny=!store.fra&&!store.aiforav&&store.ailogg2!==2;pauseMerk();let endret=false;
  // Grensen settes én gang: den første dagen MAYA selv målte når øktene jobbet. Dagene før den hentes, dagene etter er MAYA sine egne.
  const til=F?.til||Object.keys(store.days).filter(n=>Object.keys(store.days[n]?.akt||{}).length).sort()[0]||key(Date.now());
  for(const x of o.L||[]){if(!/^[cx][0-9a-f]{12}$/.test(x?.id)||!loggObj(x.D))continue;for(const n of Object.keys(x.D).sort().reverse()){const r=x.D[n];if(!/^\d{4}-\d\d-\d\d$/.test(n)||!Array.isArray(r)||!Array.isArray(r[0])||r[0].length%2||!r[0].every(nr)||!Array.isArray(r[1])||r[1].length!==3||![...r[1],...r.slice(2,7)].every(nr)||r.length<7||r.length>8)continue;
    const aj=aiMerRen(r[7]),ax=[...r[1],r[2],r[3],r[4]],slettD=store.aislett?.[x.id[0]];let d;if(slettD&&n<key(slettD))continue;const alene=!r[0].length&&ax.some(v=>v>0);
    const g=(n<til?store.aifor?.d?.[n]:store.days[n])?.ax?.[x.id];if(g&&(x.kuttet&&g[0]>=ax[0]||ax[0]<g[0]))continue; // en logg vokser bare, så et lavere tall betyr at noe av den er slettet
    if(n>=til){d=store.days[n];if(!d?.ak||!has(d.ak,x.id)){d=aiDagFor(x,n,r);if(d)endret=true;
      // Er økta så ny at målingen ikke har sett den ennå, leses loggen en gang til.
      else{if(r[6]>Math.max(aiSlettT(x.id),Date.now()-13*864e5)&&!aiKjentFra(x.id,n))o.vent=true;continue}}litenDag(n)}
    else if(!ny&&!(alene&&F?.d&&!store.aiforav&&Object.values(F.d).some(d=>has(d.ak||{},x.id)))){d=F?.d?.[n];if(!d?.ak||!has(d.ak,x.id))continue}
    // En dag med bare én melding har ingen tid, men tokens. Var den ikke hentet før, tas den med når økta er kjent fra en annen dag.
    else if(alene&&F?.d?.[n]?.ak&&has(F.d[n].ak,x.id))d=F.d[n]
    else{
      // Ved ny innlesing etter midnatt kan også selve slettedagen ha blitt en gammel dag.
      let L=r[0],start=r[5];
      if(slettD&&n===key(slettD)){
        const natt=new Date(slettD).setHours(0,0,0,0),fra=Math.ceil((slettD-natt)/1e3),etter=[];
        for(let i=0;i<L.length;i+=2)if(L[i+1]>fra)etter.push(Math.max(fra,L[i]),L[i+1]);
        if(r[6]<=slettD||!etter.length)continue;
        L=etter;start=Math.max(slettD,start);endret=true;
      }
      if(!L.length&&!alene)continue;const G=(store.aifor||={til,d:{}}).d;d=G[n]||={ak:{},akt:{},ax:{}};d.ak[x.id]=[x.id[0],String(x.w||'').slice(0,200),start,r[6]];d.akt[x.id]=L}
    if(x.id[0]==='x'){
      if(!aiTilOppslag.has(store))aiTilOppslag.set(store,new Set);
      aiTilOppslag.get(store).add(x.id)
    }
    if(JSON.stringify(g)!==JSON.stringify(ax)){if(!slettD||n!==key(slettD)){(d.ax||={})[x.id]=ax;endret=true}}
    if(aj&&(!slettD||n!==key(slettD))&&JSON.stringify(d.aj?.[x.id])!==JSON.stringify(aj)){(d.aj||={})[x.id]=aj;endret=true}if(n>=til&&aiFraLogg(d,x.id,r[0],n))endret=true}}
  return endret;
}
// Første gang leses alt som finnes, noen sekunder om gangen. Etterpå bare det som er nytt, hvert tiende minutt, eller hvert andre mens en økt jobber. core.js gir seg med en gang et spill er foran.
// store.soner=[[fra når, 'Europe/Oslo'], …], én rad hver gang PC-en får en ny tidssone. core.js bytter ikke selv før MAYA startes på nytt, og må dele dagene i loggene der midnatt var da linjene ble skrevet. Ligger bare på PC-en.
// Samme UTC-avvik i dag betyr ikke samme overgang til sommertid senere.
function soneSjekk(nå=Date.now()){
  if(demo||!loaded)return;const z=Intl.DateTimeFormat().resolvedOptions().timeZone,L=store.soner;
  if(!z||L?.at(-1)?.[1]===z)return;if(L)L.push([nå,z]);else store.soner=[[0,z]];if(store.soner.length>50)store.soner.shift();dirty=true;
}
const soneListe=()=>store.soner?.length>1?'|'+JSON.stringify(store.soner):'';
setInterval(soneSjekk,5e3);
async function aiTell(){
  if(aiTeller||!own||demo||!loaded||playing())return;aiTeller=true;aiTeltT=Date.now();soneSjekk();// Loggene leses én gang til for de nye tallene (2 mens det pågår). Økter fra før MAYA som er borte, kan være slettet, så da lages ingen nye.
  if(!store.ailogg2){store.ailogg2=store.ailest?2:1;store.ailoggT=Date.now();store.ailest=undefined;dirty=true}
  // Codex byttet måte å skrive meldinger på, og MAYA telte null. Loggene leses derfor én gang til (store.ailogg3), og bare økter som finnes fra før, rettes.
  if(!store.ailogg3){store.ailogg3=1;if(store.ailest){store.ailogg2=2;store.ailest=undefined}dirty=true}
  // Dagene før midnatt som manglet, hentes én gang fra loggene som finnes (store.ailogg4).
  if(!store.ailogg4){store.ailogg4=1;if(store.ailest){store.ailogg2=2;store.ailest=undefined}dirty=true}
  // Meldinger med bilder, logger over 120 MB og økter med flere enn 500 agenter ble telt for lavt. De leses én gang til (store.ailogg5).
  if(!store.ailogg5){store.ailogg5=1;if(store.ailest){store.ailogg2=2;store.ailest=undefined}dirty=true}
  // Dager der økta bare hadde én melding, manglet. De hentes én gang fra loggene som finnes (store.ailogg6).
  if(!store.ailogg6){store.ailogg6=1;if(store.ailest){store.ailogg2=2;store.ailest=undefined}dirty=true}
  // Oppgavene AI-en ble ferdig med, commits og ventetiden kom senere. De hentes én gang fra loggene som finnes (store.ailogg7).
  if(!store.ailogg7){store.ailogg7=1;if(store.ailest){store.ailogg2=2;store.ailest=undefined}dirty=true}
  // Fra 0.215.0 telles også meldingene du sender mens Claude Code jobber, så loggene leses på nytt én gang.
  if(!store.ailogg8){store.ailogg8=1;if(store.ailest){store.ailogg2=2;store.ailest=undefined}dirty=true}let mer=false,lest=false;const st=store,valgt=aiForValg;
  if(store.ailest>Date.now()){store.ailest=undefined;dirty=true}
  try{const o=JSON.parse(await desk.fs.readFile('ailogg:'+(store.ailest||'')+soneListe()));if(st===store&&valgt===aiForValg&&o.st==='ok'){lest=true;const e=aiTaTelling(o),vent=o.vent&&++aiVentet<4;if(!o.vent)aiVentet=0;if(!vent&&Number.isSafeInteger(o.til)&&o.til>(store.ailest||0)){store.ailest=Math.min(o.til,Date.now());dirty=true}if(e){dirty=true;if(page==='ai')soft()}mer=!vent&&o.mer===true&&(o.L||[]).length>0;if(vent)lest=false}}catch{}finally{aiTeller=false}
  // Et gammelt svar må ikke flytte leseposisjonen etter at bryteren nullstilte den.
  // Flere valg mens vi ventet trenger bare én lesing fra starten.
  if(st===store&&valgt!==aiForValg){if(!store.aiforav)return aiTell();return}
  if(typeof dekLes==='function')dekLes(st,'a',lest);
  if(mer)setTimeout(aiTell,3e3);else if(lest&&st===store&&store.ailogg2===2){store.ailogg2=1;dirty=true}
}
setTimeout(aiTell,45e3);setInterval(()=>{if(Date.now()-aiTeltT>=(ais.some(x=>x.t>aiTeltT)?115e3:6e5))aiTell()},6e4);
// Bryteren i Settings. Av sletter de gamle øktene, på henter dem på nytt så langt loggene finnes.
function aiForBryter(paa){aiForValg++;store.aifor=undefined;store.ailest=undefined;store.aiforav=paa?undefined:1;aiFargeM=null;save();draw();if(paa)aiTell()}
// Rydder felt som ikke er slik de skal, og tar bort øktene til et program du sletter.
function aiForRens(s){
  if(s.soner!==undefined&&!(Array.isArray(s.soner)&&s.soner.length&&s.soner.every((x,i)=>Array.isArray(x)&&x.length===2&&Number.isFinite(x[0])&&x[0]>=(s.soner[i-1]?.[0]??0)&&typeof x[1]==='string'&&/^[\w+/-]{1,60}$/.test(x[1]))))delete s.soner;
  auRens(s);  const ax=o=>{if(o!==undefined)for(const id in o)if(!Array.isArray(o[id])||o[id].length!==6||!o[id].every(v=>Number.isFinite(v)&&v>=0))delete o[id]};for(const d of Object.values(s.days||{}))if(loggObj(d)&&d.ax!==undefined){if(loggObj(d.ax))ax(d.ax);else delete d.ax}
  for(const D of[s.days,s.aifor?.d])for(const d of Object.values(loggObj(D)?D:{}))if(loggObj(d)&&d.aj!==undefined){if(!loggObj(d.aj)){delete d.aj;continue}for(const id in d.aj){const a=aiMerRen(d.aj[id]);if(a)d.aj[id]=a;else delete d.aj[id]}}
  if(s.aislett!==undefined&&!loggObj(s.aislett))delete s.aislett;else for(const k in s.aislett||{})if(!/^[cx]$/.test(k)||!(s.aislett[k]>0))delete s.aislett[k];if(s.ailoggT!==undefined&&!(s.ailoggT>0))delete s.ailoggT;
  if(s.ailest!==undefined&&!(Number.isSafeInteger(s.ailest)&&s.ailest>0))delete s.ailest;const F=s.aifor;if(F===undefined)return;if(!loggObj(F)||!dekDato(F.til)||!loggObj(F.d)){delete s.aifor;return}
  for(const n in F.d){const d=F.d[n];if(!/^\d{4}-\d\d-\d\d$/.test(n)||!loggObj(d)||!loggObj(d.ak)||!loggObj(d.akt)){delete F.d[n];continue}if(!loggObj(d.ax))d.ax={};ax(d.ax);for(const id in d.ak){const a=d.ak[id],t=d.akt[id];if(!Array.isArray(a)||!/^[cx]$/.test(a[0])||typeof a[1]!=='string'||!(a[2]>0)||!(a[3]>0)||!Array.isArray(t)||t.length%2||!t.every(v=>Number.isFinite(v)&&v>=0)){delete d.ak[id];delete d.akt[id];delete d.ax[id];if(d.aj)delete d.aj[id]}}}
}
const aiForSlett=(s,t)=>{if(t==='x')delete s.aiunder;s.aislett={...s.aislett,[t]:Date.now()};for(const D of[s.days,s.aifor?.d])for(const d of Object.values(D||{})){if(Array.isArray(d?.ai))d.ai=d.ai.filter(id=>id?.[0]!==t);for(const f of['ak','akt','ax','aj'])for(const id in d?.[f]||{})if(id[0]===t)delete d[f][id]}if(s===store)ais=ais.filter(x=>x.a!==t)};
