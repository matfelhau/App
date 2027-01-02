/* Tall som samles til årsoppsummeringen for 2027. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py. Plan: byggeark/aaret-2027.md.
   store.merke[år] = {st: [når, {appid: minutter}], pr: [når, {appid: prestasjoner}], tall: [når, {appid: {tall: verdi}}], mc: [når, {verden: tallene}], inn: [når, [installerte spill]], my: [når, mynter, verdi, {spill: andeler}]}
     er totalene slik de var da året begynte. Hver del tas én gang, og prøves igjen til den er her.
     «når» er da merket ble tatt. st er totalen akkurat da, så tiden MAYA har målt fra nyttår til «når», skal trekkes fra. pr, tall og mc er alt regnet tilbake til nyttår. mc er medregnet det som er rettet for kopier (v.j i verdener.js).
   days[dato].kl = {spill: [klipp, hele økter, sekunder, skjermbilder, [når på dagen hvert klipp begynte, i sekunder]]}, også for dem som slettes etterpå. store.klsett er id-ene som alt er talt.
   days[dato].px.t er minutter med skjermkortet over 90 %, og px.r = [program, MB] det som brukte mest minne.
   sess[].mi er minutter Discord brukte mikrofonen mens økta gikk.
   store.formue[dato] = [mynter, verdien av alt], ved siste måling den dagen.
   days[dato].my = {a: ganger åpnet, s: {side: ganger}, n: snarveier, q: søk, k: klipp spilt av}. store.klspilt = {klippet: ganger}. Aldri det du søkte etter, og aldri navn på filer. */
const ADFRA=2027,adNr=v=>Number.isFinite(v)&&v>=0,adDato=k=>/^\d{4}-\d\d-\d\d$/.test(k),adMy=()=>{const d=day();return d.my||={}},adKan=()=>own&&!demo&&loaded&&!pauset&&!store.off;
/* ---------- Året begynner ---------- */
let adGang=false,adSteamT=0,adVent=18e5;
// Kontoen som ble valgt for prestasjoner. En PC med flere kontoer svarer ellers med et valg, og da ble timene aldri merket.
const adSteam=()=>steamLes('min').catch(e=>{if(/STEAM: (konto|lenke)/.test(e.message))return steamLes('');throw e});
// Tallene slik de var da året begynte, også når de hentes senere: h er verdiene før hver endring.
function adTallDa(g,start){const o=Object.fromEntries(g.tall);for(let i=g.h.length-1;i>=0&&g.h[i][0]>=start;i--)for(const k in g.h[i][1])if(Number.isFinite(g.h[i][1][k]))o[k]=g.h[i][1][k];return o}
// Spill med tid som aldri er spurt etter, hentes ett i sekundet. Gir hvor mange som fortsatt mangler.
async function adManglende(for_){
  const L=[...new Set(bibliotek().filter(x=>x.min>=1).map(prId).filter(id=>/^\d{1,10}$/.test(id)&&!PR[id]))];let nekt=0;
  for(const id of L){if(playing()||!prPaa||store!==for_||!adKan())break;if(alderNaa(PRTID.get(id)||0)<18e5)continue;await prHent(id);if(prFeil.id===id&&(prNokkel(prFeil.hva)||prFeil.hva==='konto'||prFeil.hva==='nett'))break;if(PR[id]?.nekt&&++nekt>2)break;await new Promise(r=>setTimeout(r,1e3))}
  return L.filter(id=>!PR[id]).length;
}
async function adMerke(nå=Date.now()){
  const y=new Date(nå).getFullYear();if(adGang||!adKan()||y<ADFRA||playing())return;adGang=true;const for_=store,start=+new Date(y,0,1),frist=nå>start+7*864e5,sett=(k,...v)=>{if(for_!==store)return;((store.merke||={})[y]||={})[k]=[nå,...v];dirty=true};
  // Et merke fra en dag som ikke er kommet, ble tatt mens klokken sto feil.
  const mangler=k=>{const m=store.merke?.[y]?.[k];return!m||m[0]>nå+864e5};
  try{
    if(mangler('my'))sett('my',Math.round(ubrukt()*100)/100,Math.round(verdi(kurser())*100)/100,Object.fromEntries([...new Set(handler().map(h=>h[1]))].map(g=>[g,eier(g)]).filter(x=>x[1]>0)));
    if(mangler('inn')&&BIB.length)sett('inn',[...new Set(bibliotek().filter(x=>x.k?.length).map(x=>x.n))]);
    if(mangler('mc')&&mcPaa&&MC?.t){
      // Er den siste økta ikke lest ennå, er tallene for gamle. Det økter i år har gitt, trekkes fra.
      const S=store.sess.findLast(s=>s.n==='Minecraft'),V=Object.entries(MC.v).filter(([,v])=>v.tall&&!v.bort);if(V.length&&(frist||!(S?.e>MC.t)))sett('mc',Object.fromEntries(V.map(([id,v])=>{const o={...mcJust(v).tall};for(const r of store.mcokt||[])if(r[1]===id&&r[0]>=start)for(const k in r[3])if(k in o)o[k]=Math.max(0,o[k]-r[3][k]);return[id,o]})))}
    if(!PR)prLes();else if(prPaa){
      if(mangler('st')&&nå-adSteamT>adVent){adSteamT=nå;adVent=18e5;try{const S=await adSteam();if(Array.isArray(S?.spill)&&S.spill.length)sett('st',Object.fromEntries(S.spill.filter(x=>/^\d+$/.test(x[0])&&x[2]>0).map(x=>[x[0],Math.round(x[2])])))}
        catch(e){console.warn(e);if(/STEAM: (nokkel|mangler|privat)/.test(e.message))adVent=216e5}}
      if(mangler('pr')||mangler('tall')){
        const B=bibliotek();if(!frist&&prSumT<start-3*864e5&&B.some(prId)){prSum(B)}
        if(await adManglende(for_)&&!frist||!frist&&prSumT<start-3*864e5&&B.some(prId)||!prPaa)return;
        const G=Object.entries(PR),T=Object.fromEntries(G.filter(([,g])=>g.tall?.length).map(([id,g])=>[id,adTallDa(g,start)])),P={...Object.fromEntries(Object.entries(prSumt).map(([id,v])=>[id,v[0]])),...Object.fromEntries(G.filter(([,g])=>g.p?.length).map(([id,g])=>[id,g.p.filter(q=>!(q[1]*1e3>=start)).length]))};
        if(mangler('tall')&&Object.keys(T).length)sett('tall',T);if(mangler('pr')&&Object.keys(P).length)sett('pr',P)}
    }
  }catch(e){console.warn(e)}finally{adGang=false}
}
/* ---------- Klipp og skjermbilder ---------- */
let adKlNr=-1,adKlGang=false;
const adKl=(t,n)=>{const d=store.days[key(t)];if(!d||catOf(n)===HIDE)return null;const K=d.kl||={};return K[n]||=[0,0,0,0,[]]};
// Navnet i listen er det som vises. Lagres det under navnet spillet har i tallene, følger det med når spill slås sammen eller får nytt navn.
const adNavn=n=>{const x=medNavn(n);return x?.m||x?.n||n};
// L er [id, spill, når, 'k'|'o'|'b', sekunder]. En id glemmes aldri, for en disk som var koblet fra, kan komme tilbake med de samme filene.
function adTell(slag,L){
  const S=store.klsett||={},gml=new Set(Array.isArray(S[slag])?S[slag]:[]);let nytt=false;for(const[id,n,t,hva,sek]of L)if(!gml.has(id)){nytt=true;gml.add(id);const r=n&&t>=(store.fra||0)&&adKl(t,adNavn(n));if(!r)continue;if(hva==='b')r[3]++;else{r[hva==='o'?1:0]++;r[2]+=Math.round(sek)||0;if(hva==='k'&&r[4].length<200)r[4].push(Math.round((t-+from(key(t)))/1e3))}}
  if(nytt){S[slag]=[...gml];dirty=true}
}
async function adKlipp(){
  if(adKlGang||!adKan()||playing())return;adKlGang=true;
  try{const nr=OQ?.nr??0;if(store.opptak&&nr!==adKlNr){const L=JSON.parse(await desk.fs.readFile('opptakliste:','utf8')).l;if(Array.isArray(L)){adTell('o',L.filter(x=>x?.id&&x.s>0).map(x=>[x.id,x.n,x.s,x.type==='okt'?'o':'k',x.l]));adKlNr=nr}}
    if(SB)adSkjerm()}catch(e){console.warn(e)}finally{adKlGang=false}
}
// Bilder uten et kjent spill telles ikke, men de prøves igjen når Windows-bildene slås på.
let adSb=-1;function adSkjerm(){if(adSb===sbNr)return;adSb=sbNr;const{L,H}=sbListe();adTell('b',[...L,...H].filter(x=>x.n!=='Other'&&x.n!=='Steam').map(x=>[x.id.slice(0,8),x.n,x.t,'b',0]))}
/* ---------- PC-en og praten ---------- */
// adTungR er det avrundingen tok eller la til, i minutter. Det blir med neste gang, så summen stemmer uten lange desimaltall i filen.
let adTungT=0,adTungR=0;
function adTungt(m,nå=Date.now()){
  const siden=nå-adTungT;adTungT=nå;if(+m.g>90&&m.g!==null&&siden>0&&siden<6e4){const x=pxDag(),sum=(x.t||0)+adTungR+siden/6e4;x.t=Math.round(sum*100)/100;adTungR=sum-x.t;dirty=true}
  const M=loggNavn(),topp=(Array.isArray(m.top)?m.top:m.top?[m.top]:[]).map(x=>[M.get(String(x.n).toLowerCase()+'.exe')||M.get(String(x.n).toLowerCase())||String(x.n).slice(0,80),+x.m]).filter(x=>x[1]>0&&catOf(x[0])!==HIDE&&!LOGGIKKE.test(x[0])).sort((a,b)=>b[1]-a[1])[0];
  if(topp){const x=pxDag();if(!(x.r?.[1]>=topp[1])){x.r=topp;dirty=true}}
}
// Kalles med hvert stykke mikrofonen var i bruk. Økta som går, er målt noen sekunder bakover.
function adPrat(fil,p,q){
  if(!/^discord/i.test(fil))return;const nå=Date.now();for(const s of store.sess.slice(-20)){if(catOf(s.n)!=='Spill')continue;const e=nå-s.e<3e4?nå:s.e,m=aktiv(s,Math.max(p,s.s),Math.min(q,e))/6e4;if(m>0){s.mi=Math.round(((s.mi||0)+m)*1e4)/1e4;dirty=true}}
}
/* ---------- Formuen og bruken av MAYA ---------- */
function adFormue(nå=Date.now()){if(!adKan()||playing())return;const k=key(nå),v=[Math.round(ubrukt()*100)/100,Math.round(verdi(kurser())*100)/100],F=store.formue||={};if(JSON.stringify(F[k])!==JSON.stringify(v)){F[k]=v;dirty=true}}
let adSide='',adSok=false,adVist=false;
function adBruk(){if(!adKan()||document.hidden)return;if(!adVist){adVist=true;loggPluss(adMy(),'a',1);dirty=true}const s=page+(page==='spill'&&sideNavn?'-ett':'');if(s!==adSide){adSide=s;loggPluss(adMy().s||={},s,1);dirty=true}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){adVist=false;adSide=''}else adBruk()});addEventListener('hashchange',()=>setTimeout(adBruk));
document.addEventListener('input',e=>{if(e.target.id!=='q')return;const v=!!e.target.value.trim();if(v&&!adSok&&adKan()){loggPluss(adMy(),'q',1);dirty=true}adSok=v});
const adSnarvei=()=>{if(adKan()){loggPluss(adMy(),'n',1);dirty=true}},adSpilt=id=>{if(!adKan())return;loggPluss(adMy(),'k',1);loggPluss(store.klspilt||={},id,1);dirty=true};
setTimeout(adBruk,2e3);setInterval(()=>hverFor(()=>adBruk(),()=>adMerke(),()=>adKlipp(),()=>adFormue()),6e4);
/* ---------- Rens, nytt navn og sletting ---------- */
function adRens(s){
  const tall=o=>{for(const k in o)if(!adNr(o[k]))delete o[k];return o};
  for(const d of Object.values(s.days)){if(!loggObj(d))continue;
    if(d.kl!==undefined){if(!loggObj(d.kl))delete d.kl;else for(const n in d.kl){const r=d.kl[n];if(!Array.isArray(r)||r.length!==5||!r.slice(0,4).every(adNr)||!Array.isArray(r[4]))delete d.kl[n];else r[4]=r[4].filter(adNr)}}
    if(d.my!==undefined){if(!loggObj(d.my))delete d.my;else for(const k in d.my)if(k==='s'?!loggObj(d.my.s):!/^[anqk]$/.test(k)||!adNr(d.my[k]))delete d.my[k];if(d.my?.s)tall(d.my.s)}}
  for(const x of s.sess||[])if(x?.mi!==undefined&&!adNr(x.mi))delete x.mi;
  for(const k of['merke','klsett','klspilt','formue'])if(s[k]!==undefined&&!loggObj(s[k]))delete s[k];tall(s.klspilt||{});for(const k in s.klsett||{})if(!Array.isArray(s.klsett[k]))delete s.klsett[k];
  for(const k in s.formue||{})if(!adDato(k)||!Array.isArray(s.formue[k])||s.formue[k].length!==2||!s.formue[k].every(Number.isFinite))delete s.formue[k];
  for(const y in s.merke||{}){const M=s.merke[y];if(!/^\d{4}$/.test(y)||!loggObj(M)){delete s.merke[y];continue}for(const k in M)if(!Array.isArray(M[k])||!adNr(M[k][0])||!(k==='inn'?Array.isArray(M[k][1]):k==='my'?Number.isFinite(M[k][1])&&loggObj(M[k][3]):['st','pr','tall','mc'].includes(k)&&loggObj(M[k][1])))delete M[k]}
}
function adFlytt(s,g,n){
  for(const d of Object.values(s.days)){if(!d)continue;if(loggObj(d.kl)&&has(d.kl,g)){const a=d.kl[g],b=d.kl[n];delete d.kl[g];d.kl[n]=b?[a[0]+b[0],a[1]+b[1],a[2]+b[2],a[3]+b[3],[...a[4],...b[4]]]:a}if(d.px?.r?.[0]===g)d.px.r[0]=n}
  for(const M of Object.values(s.merke||{})){const A=M.my?.[3];if(A&&has(A,g)){loggPluss(A,n,A[g]);delete A[g]}if(M.inn)M.inn[1]=[...new Set(M.inn[1].map(x=>x===g?n:x))]}
}
function adSlett(s,uten,N){const L=new Set(N.map(likt));for(const d of Object.values(s.days||{}))if(d){uten(d.kl);if(d.px?.r&&L.has(likt(d.px.r[0])))delete d.px.r}for(const M of Object.values(s.merke||{})){uten(M.my?.[3]);if(M.inn)M.inn[1]=M.inn[1].filter(n=>!L.has(likt(n)))}}
