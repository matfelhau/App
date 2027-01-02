/* Ønskelisten og spillene du følger på Steam, som valg i Settings. Spillene som ikke er ute, kommer i Coming soon. Settes inn foran start.js av build.py. */
// store.steamliste={o: ønskelisten er på, f: spill du følger er på, k: hvilken konto på PC-en, t: sist hentet}. Et spill som kom herfra, har w:'o' eller w:'f' i store.slipp. For spill i begge listene har w2 den andre bokstaven. Eldre utgaver leser fortsatt w.
// store.slippnei er Steam-id-ene til spill du har sluttet å følge. De kommer ikke tilbake av seg selv. MAYA endrer aldri noe på Steam.
const SLKALL={o:'steamonske:',f:'steamfulgt:'},SLMAKS=200;let slGang=false,slProvd=0;
const slPaa=k=>!!store.steamliste?.[k],slAntall=k=>(store.slipp||[]).filter(x=>(x.w===k||x.w2===k)&&!erUte(x)).length;
function renskSteamliste(s){
  if(s.steamliste!==undefined){const x=s.steamliste;if(!x||typeof x!=='object'||Array.isArray(x)||!x.o&&!x.f)delete s.steamliste;else s.steamliste={...(x.o?{o:1}:{}),...(x.f?{f:1}:{}),k:/^\d{1,2}$/.test(x.k)?x.k:'',t:Number.isFinite(x.t)?x.t:0}}
  for(const x of s.slipp||[])if(x.w2!==undefined&&(!x.w||!['o','f'].includes(x.w2)||x.w2===x.w||!s.steamliste?.[x.w2]))delete x.w2;
  if(s.slippnei!==undefined)s.slippnei=(Array.isArray(s.slippnei)?s.slippnei:[]).filter(x=>/^\d{1,10}$/.test(x)).slice(-500);
}
// Listen fra Steam inn i Coming soon. Det som ikke står der lenger, går ut igjen, så sant det kom derfra og du ikke har rettet datoen selv.
function slInn(w,liste,alle=0){
  const R=(Array.isArray(liste)?liste:[]).filter(r=>/^\d{1,10}$/.test(r?.[0])&&typeof r[1]==='string'&&r[1]&&DATO.test(r[2])),I=new Set(R.map(r=>r[0])),nei=new Set(store.slippnei||[]),har=new Set(bibliotek().filter(x=>x.k.length).flatMap(navnene));
  // Kjenner Steam bare igjen noen få av spillene, mangler det noe i svaret. Da blir det som står der, stående til neste gang.
  store.slipp??=[];if(Array.isArray(liste)&&!(I.size<alle/2))slFjern(w,I);
  let ny=0,n0=store.slipp.filter(x=>x.w&&!erUte(x)).length;for(const[s,n,d]of R){const f=store.slipp.find(x=>x.s===s||likt(x.n)===likt(n));if(f){if(f.w&&f.s===s){if(f.w!==w)f.w2=w;slippFlytt(f,d)}continue}if(nei.has(s)||har.has(likt(n))||d.length===10&&until(d)<=0||n0>=SLMAKS)continue;store.slipp.push({id:uid(),n:n.slice(0,120),q:'',s,d,f:'',w});ny++;n0++}
  return ny;
}
function slFjern(w,behold){
  store.slipp=(store.slipp||[]).filter(x=>{
    if(behold?.has(x.s))return true;
    if(x.w2===w)delete x.w2;
    if(x.w!==w)return true;
    if(x.w2){x.w=x.w2;delete x.w2;return true}
    return !!x.e
  })
}
async function hentSteamliste(naa=false){
  // Slås begge bryterne på rett etter hverandre, venter den siste på tur og henter begge.
  const st=store;while(naa&&slGang)await new Promise(r=>setTimeout(r,200));
  const S=store.steamliste;if(st!==store||!S||!own||demo||!loaded||slGang||!naa&&(playing()||!sjekkNokkel()||(store.onsker||!S.o)&&Date.now()-S.t<DOGN||Date.now()-slProvd<36e5))return;slGang=true;slProvd=Date.now();
  // Vent med begge listene til den siste har svart. Slår innloggingen feil, går bryteren tilbake.
  try{const svar=[];for(const k of['o','f'])if(S[k]){const r=JSON.parse(await desk.fs.readFile(SLKALL[k]+S.k,'utf8'));if(st!==store||!loaded||store.steamliste!==S)return;if(Array.isArray(r.velg)){if(naa)slVelg(r.velg.map(String));return}svar.push([k,r])}
    for(const [k,r]of svar){slInn(k,r.liste,r.alle);if(k==='o')olnInn(r.liste,r.alle)}S.t=Date.now();save();soft();return true}
  catch(e){if(naa&&(st!==store||!loaded||store.steamliste!==S))return;if(naa)throw e;console.warn(e)}finally{slGang=false}
}
const slVelg=N=>box('Which account is yours?',`<p class="m">Found on this PC.</p>${N.map((n,i)=>`<button class="bt" data-do="slkonto" data-id="${i}">${esc(n)}</button>`).join('')}`);
async function slBytt(k,paa){
  const f=store.steamliste;if(!paa){const S={...f};delete S[k];slFjern(k);store.steamliste=S.o||S.f?S:undefined;save();draw();return say(k==='o'?'Your wishlist is no longer in Coming soon.':'Games you follow on Steam are no longer in Coming soon.')}
  store.steamliste={k:'',...f,[k]:1,t:0};draw();await slHent(k,f);
}
async function slHent(k,f){
  try{if(!await hentSteamliste(true))return;const n=slAntall(k);say(n?`${fl(n,'game')} from Steam in Coming soon.`:'Nothing there that isn’t out yet.')}
  catch(e){store.steamliste=f;/* Nøkkelen er borte siden sist, og her finnes ikke noe felt å lime den inn i. */if(/STEAM: mangler/.test(e.message)&&page!=='innstillinger'){harNokkel=false;save();velgDel('Connections');location.hash='innstillinger';return say('Connect Steam first.',null,'',{slag:'info'})}say(/STEAM: privat/.test(e.message)?'Nothing found, or your Steam profile is private.':/STEAM: konto/.test(e.message)?'Couldn’t find a Steam account on this PC.':steamFeil(e))}save();draw();
}
const slValg=(row,sw)=>{const u=(k,av)=>slPaa(k)?`${fl(slAntall(k),'game')} not out yet${store.steamliste.t?'. Checked once a day':''}`:av;
  return[row('Your Steam wishlist',u('o','Games on it that aren’t out yet show up in Coming soon. MAYA never changes your wishlist'),sw('slo',slPaa('o')),'slo'),row('Games you follow on Steam',u('f','The ones that aren’t out yet show up in Coming soon'),sw('slf',slPaa('f')),'slf')]};
document.addEventListener('change',e=>{const k={slo:'o',slf:'f'}[e.target.id];if(k)slBytt(k,e.target.checked)});
setInterval(()=>hentSteamliste(),6e5);
// Avbrytes valget av konto, står bryteren på uten konto. Da spørres det igjen neste gang den slås på.
const ONSKEDO={slkonto:i=>{const S=store.steamliste;if(!S)return;S.k=String(i);$('dlg').close();slHent(S.o?'o':'f')}};
