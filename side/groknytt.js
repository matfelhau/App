/* Det Grok har funnet, der det hører hjemme (Mathias valgte A, 1.1.2027, skisser/grok-ai-2): en blå prikk til du har sett det, ellers ingenting. Settes inn foran start.js av build.py.
   Filen ligger i det private lageret og leses av program/src/grokfunn.js. Alt i den er skrevet av andre og vises som ren tekst. Ingen varsler. */
// store.grok={s: {id på et funn: når du så det}, f: 1 når den første listen er lest}. GN er funnene, [{i, slag: 'event', 'price' eller 'issue', spill, n, y: 'b' banner, 'v' versjon, 'e' hendelse, a, b: dagene eller '', at, bt: tidspunktene eller 0, u: lenke, p, f: prisen nå og før, nr: saken, t: når det ble funnet}].
let GNAT=0;// når Grok skrev listen sist, 0 når det ikke er kjent
let GN=[],gnHenter=false,gnNettT=0,gnSakT=0;const GNDAGER=14*864e5,gnEr=x=>x&&typeof x.i==='string'&&/^[\w-]{2,120}$/.test(x.i)&&typeof x.n==='string'&&x.t>0;
// gnFunn(slag) gir alt som fortsatt gjelder. gnNy(funn) sier om det er nytt: ikke sett, og funnet de siste 14 dagene.
const gnErSett=i=>!!store.grok?.s?.[i],gnFersk=x=>Date.now()-x.t<GNDAGER,gnFunn=slag=>own&&!demo?GN.filter(x=>x.slag===slag):[],gnNy=x=>gnFersk(x)&&!gnErSett(x.i);
// Merker ett funn som sett. Svarer om det var nytt.
function gnSett(i){if(!i||gnErSett(i))return false;const G=store.grok=loggObj(store.grok)?store.grok:{};G.s=Object.fromEntries([...Object.entries(loggObj(G.s)?G.s:{}).filter(([,t])=>Date.now()-t<120*864e5),[i,Date.now()]].slice(-600));save();return true}
// Sakene i MAYA som Grok meldte: de som står i filen, og de som heter [Grok] på GitHub. Bare åpne saker som er i listen, så prikken alltid kan trykkes bort.
const gnSak=x=>{if(!x||x.lukket||x.pr||!own||demo||gnErSett('issue-'+x.nr))return false;return!!x.gx&&Date.now()-x.laget<GNDAGER||gnFunn('issue').some(f=>f.nr===x.nr&&gnFersk(f))};
const gnSaker=()=>own&&!demo&&aprMed()?(SKD.get(gnLager())?.L||[]).filter(gnSak).length:0,gnLager=()=>SKR?.find(x=>x[1].toLowerCase()===ATREP)?.[1]||ATREP,gnISak=x=>skVelg()?.r.toLowerCase()===ATREP&&gnSak(x);
const gnPrikk=(n,t='')=>n?`<i class="gnp"${t?` role="img" aria-label="${t}"`:' aria-hidden="true"'}></i>`:'';
// Det som ligger på PC-en fra sist, står klart så snart dataene er lest (regelen fra 31.12.2026).
// Et svar som kommer etter at alt er slettet, gjelder ikke lenger.
async function gnInn(){const s=store,o=JSON.parse(await desk.fs.readFile('grokfunn:'));if(s!==store)return;GN=(Array.isArray(o?.F)?o.F:[]).filter(gnEr);if(o?.at>0)GNAT=o.at;sistGjem('grok',{F:GN,at:GNAT});gnForste();kgvHent()}
// Den aller første listen er alt som gjelder akkurat nå, ikke nyheter. Den regnes som sett, så bare det Grok finner etterpå, får prikk. Saker er unntaket, for de er feil du ikke har hørt om.
function gnForste(){const L=GN.filter(x=>x.slag!=='issue');if(!L.length||store.grok?.f)return;const G=store.grok=loggObj(store.grok)?store.grok:{};G.f=1;G.s={...Object.fromEntries(L.map(x=>[x.i,Date.now()])),...(loggObj(G.s)?G.s:{})};save()}
setTimeout(function f(){if(!loaded)return void setTimeout(f,250);const før=JSON.stringify(GN);if(own&&!demo&&!playing())gnInn().then(()=>{if(GN.length||før!=='[]')soft()},()=>{})});
// Leser det som er hentet, og henter nytt i bakgrunnen én gang i timen. Aldri mens et spill er foran.
async function gnLes(){
  if(gnHenter||!own||demo||!loaded||playing())return;gnHenter=true;const før=JSON.stringify([GN,gnSaker()]);
  try{
    await gnInn();
    if(MI?.st==='ok'&&Date.now()-gnNettT>36e5){gnNettT=Date.now();if(Date.now()-miHentT>6e5)await miHent();await gnInn()}
    if(aprMed()&&!playing()){const r=gnLager();if(!SKD.has(r))await skLes(r,'');
      // En sak Grok nettopp meldte, kan mangle i listen. Da hentes den på nytt, høyst én gang i timen.
      const L=SKD.get(r)?.L;if(gnFunn('issue').some(f=>gnNy(f)&&!L?.some(x=>x.nr===f.nr))&&Date.now()-gnSakT>36e5){gnSakT=Date.now();await skLes(r,'|ny')}}
  }catch{}finally{gnHenter=false}
  if(før!==JSON.stringify([GN,gnSaker()]))soft();
}
setTimeout(gnLes,7e3);setInterval(gnLes,3e5);
