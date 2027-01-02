// Felles hjelp til prøvene i nettleseren, så de gir det samme svaret på en travel maskin som på en rolig. Er ikke med på siden.
// To ting gjør ellers at en prøve feiler av og til:
//  1. Klokka i Playwright går videre av seg selv mellom stegene når den bare er installert. Med rolig() går den bare når prøven sier runFor.
//  2. hashchange, resize, scroll og ResizeObserver kommer fra nettleseren selv, ikke fra klokka. Med rolig() er de ferdige før prøven leser.
// Bruk: require('./testhjelp.js').rolig(p) rett før p.clock.install.

// IntersectionObserver svarer først når nettleseren har tegnet et bilde, og da er hendelsene i punkt 2 sendt. Klokka i prøven styrer den ikke. To bilder, for en ny størrelse kan gi en runde til.
const ro=p=>p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>{const o=new IntersectionObserver(()=>{o.disconnect();++n<2?f():r()});o.observe(document.documentElement)};f()}));
// Setter begge delene på siden. Skal stå rett før p.clock.install.
// Bevegelsene i bevegelse.js er ferdige med en gang, så prøven måler siden slik den blir stående. De har sin egen prøve, bevegelse-test.js.
const utenGlid=p=>p.addInitScript(()=>{const a=Element.prototype.animate;Element.prototype.animate=function(...x){const r=a.apply(this,x);if(r.id==='glid')r.finish();return r};document.startViewTransition=undefined});
// Klokka til Playwright venter på en ny oppgave mellom hvert par av hendelser.
// Chrome legger til 4 ms etter fem nøstede tidtakere. Start en ny kjede når
// klokka ber om neste tur uten en angitt tid. runFor kjører fortsatt hver hendelse.
// Bare for lange prøver som selv ber om det, før Playwright lagrer den ekte klokka.
async function kortKjede(p){
  await p.context().addInitScript(()=>{
    if(!window.scheduler?.yield)return;
    const vent=window.setTimeout;
    window.setTimeout=(f,ms,...a)=>ms===undefined&&typeof f==='function'
      ?vent(()=>scheduler.yield().then(()=>f.apply(window,a)),0):vent(f,ms,...a);
  });
}
let kort=false;
// Flere prøver låner starten på en annen prøve. Bare den som kjøres selv, velger rask klokke.
function raskKlokke(fil){
  if(require.main?.filename!==require('node:path').join(__dirname,fil))return false;
  kort=true;
  return true;
}
function rolig(p){
  p.setDefaultNavigationTimeout?.(9e4); // En travel maskin kan bruke over et halvt minutt på å åpne siden.
  // Med klokka stoppet viser også performance.now() det samme hele tiden. Prøver som måler fart, må bruke __ekteTid().
  const inst=p.clock.install.bind(p.clock);p.clock.install=async o=>{const t=+new Date(o.time);if(kort)await kortKjede(p);await utenGlid(p);await p.addInitScript(()=>{window.__ekteTid=performance.now.bind(performance)});await inst({time:t-6e4});await p.clock.pauseAt(t)}; // Den kan bare stoppes fram i tid, og klokka rekker å gå litt før den stoppes.
  for(const n of['click','hover','setViewportSize']){const f=p[n].bind(p);p[n]=async(...a)=>{const v=await f(...a);await ro(p);return v}}
  // Det som nettopp ble skrevet i localStorage, er av og til borte når siden lastes på nytt med en gang.
  const om=p.reload.bind(p);// Et merke skrives sist. Mangler det etterpå, mistet nettleseren skrivingen, ikke siden, og da legges alt tilbake og siden lastes en gang til.
  p.reload=async(...a)=>{const M='prove-merke',lagret0=await p.evaluate(m=>{try{const L=Object.entries(localStorage);localStorage.setItem(m,'1');return L}catch{return null}},M).catch(()=>null);await new Promise(r=>setTimeout(r,150));let v=await om(...a);
    for(let i=0;lagret0&&i<3&&!await p.evaluate(m=>localStorage.getItem(m),M);i++){await p.evaluate(([L,m])=>{localStorage.clear();for(const[k,x]of[...L,[m,'1']])localStorage.setItem(k,x)},[lagret0,M]);await new Promise(r=>setTimeout(r,1500));v=await om(...a)}
    if(lagret0)await p.evaluate(m=>localStorage.removeItem(m),M);await ro(p);return v};
  // Venter prøven selv på en klokke inne på siden, må den gå imens.
  const e=p.evaluate.bind(p);p.evaluate=async(...a)=>{let v=e(...a);if(/setTimeout|requestAnimationFrame/.test(String(a[0]))){let ferdig=false;v.catch(()=>{}).then(()=>ferdig=true);while(await new Promise(r=>setTimeout(r,5)),!ferdig)await p.clock.runFor(10)}v=await v;if(/location\.hash=(?!=)|\.scroll|history\./.test(String(a[0])))await ro(p);return v};return p;
}
// Venter til f gir noe sant, og lar klokka gå steg ms om gangen. For det som er ferdig når siden har hentet eller regnet ut noe, og ikke etter en fast tid.
const til=async(p,f,{steg=50,ganger=100}={})=>{for(let i=0;i<ganger;i++){const v=await f();if(v)return v;await p.clock.runFor(steg);await ro(p)}return f()};
// Drar med musa. Nettleseren sier først fra om hvor det slippes etter to bevegelser over målet, og på en travel maskin rakk ikke dragTo alltid det.
const dra=async(p,fra,til)=>{await fra.hover();await p.mouse.down();await til.hover();await ro(p);await til.hover({position:{x:12,y:12}});await ro(p);await til.hover();await ro(p);await p.mouse.up();await ro(p)};
// Venter på noe siden holder på med, og lar klokka gå imens. Venter siden selv på en klokke (en låst fil prøves på nytt), blir den ellers aldri ferdig når klokka står.
const gaa=async(p,lofte,steg=250)=>{let ferdig=false;lofte.catch(()=>{}).then(()=>ferdig=true);while(await new Promise(r=>setTimeout(r,5)),!ferdig)await p.clock.runFor(steg);return lofte};
// Måler fart igjen til det er raskt nok, høyst åtte ganger med en pause imellom. Er koden for treg, er alle åtte for trege. Er maskinen opptatt et øyeblikk, er en av dem rask nok.
const raskt=async(mal,godt,{ganger=8,pause=700}={})=>{let v;for(let i=0;i<ganger;i++){if(i)await new Promise(r=>setTimeout(r,pause));v=await mal();if(godt(v))break}return v};
// Your coins i Game Market ligger bak lommeboken øverst.
const mynter=async p=>{if(!await p.locator('.gmsx').count())await p.click('.gmsv');await p.clock.runFor(100);await p.click('.gmsx [data-do=mvis][data-id=c]');await p.clock.runFor(100)};
// Chromium bremser lange kjeder av tidsstyrte kall. Del opp tiden og behold alle hendelsene.
const bolker=async(p,ms)=>{while(ms>1000){await p.clock.runFor(1000);ms-=1000}await p.clock.runFor(ms)};
// For prøver uten falsk klokke: venter ms på klokken til siden selv, og til den har tegnet. Alt siden skulle gjøre innen den tiden, er da gjort, også når maskinen er treg. Bruk den i stedet for waitForTimeout.
const sidetid=async(p,ms)=>{await p.evaluate(ms=>new Promise(r=>setTimeout(r,ms)),ms);await ro(p)};
// Kjører delene av en prøve tre om gangen, i stedet for å åpne alle sidene på en gang. En travel maskin rekker da å svare, og prøven blir ikke tregere av det.
const itur=async(L,n=3)=>{const K=[...L];await Promise.all(Array.from({length:n},async()=>{for(let f;f=K.shift();)await f()}))};
// En lang prøve sier fra for hvert steg den er ferdig med, høyst én gang i minuttet. alle.js stopper en prøve som er stille i seks minutter.
let sistFramme=Date.now();const framme=t=>{if(Date.now()-sistFramme>6e4){sistFramme=Date.now();console.log('     underveis: '+t)}};
// Spending: 0 er måneden som går (fra søylen), 1 er perioden med summen over grafen, 2 er det som kommer de neste 30 dagene. Og Delete i vinduet til et kjøp.
const pengetall=async(p,i)=>(await p.evaluate(i=>{const q=s=>document.querySelector('#view '+s);return i===0?(q('.pzso.na')?.dataset.tip||'').replace(/[\t\n]/g,''):i===1?(q('.pzg')?.ariaLabel.replace(/^Money per month in (the last )?/,'')||document.querySelector('[data-do=pzaar][aria-pressed=true]')?.textContent||'')+q('.pzsm').lastChild.textContent:q('.pzro>section:nth-child(2) .t').innerText},i)).replace(/\u00a0/g,' ');
const pengeslett=async(p,id,vent=async()=>p.clock.runFor(200))=>{await p.click('[data-do=pzendre]'+(id?`[data-id="${id}"]`:''));await vent();await p.click('[data-do=kjfrett]');await vent();await p.click('#pzs');await vent(600)};
module.exports={pengetall,pengeslett,kortKjede,raskKlokke,framme,itur,sidetid,bolker,ro,rolig,utenGlid,til,dra,gaa,raskt,mynter};

// Flere prøver låner første del av windows-test.js. Les likt på Windows og Linux.
const les=f=>require('node:fs').readFileSync(__dirname+'/'+f,'utf8').replace(/\r/g,'');
function mellom(s,f,fra,til){
  const a=s.indexOf(fra),b=s.indexOf(til);
  if(a<0||b<a+fra.length)throw Error(f+': finner ikke prøvedelen mellom '+JSON.stringify(fra)+' og '+JSON.stringify(til));
  return s.slice(a+fra.length,b)
}
const hode=()=>mellom(les('windows-test.js'),'windows-test.js','+`\n','\n{const p=await apne();');
const start=()=>mellom(les('test.js'),'test.js','','\n // utseende, alle sider').replace('(async()=>{const b','const b');
Object.assign(module.exports,{les,hode,start});
// Bytter underside slik du gjør det: fanen øverst når siden har faner, ellers linjen i menyen. I et smalt vindu ligger menyen bak knappen øverst, så trykket går rett til linjen.
const HJEMME={alt:'challenges',pcover:'pc-tid',muover:'musikk',samlekort:'samlekort'};
const fane=(p,gjor,id)=>p.evaluate(([d,k,h])=>{const q=`[data-do=${d}][data-id="${k}"]`,e=document.querySelector('#head .fnr '+q)||document.querySelector('#nav '+q)||h&&document.querySelector(`#nav a[data-nk="${h}"]`);if(!e)throw Error('finner ikke undersiden '+d+' '+k);e.click()},[gjor,id,HJEMME[id]||'']);
Object.assign(module.exports,{fane});
// Et valg som er tatt bort fra Settings, vises bare for den som har brukt det før. Prøven gjør det samme som bryteren, knappen eller listen gjorde, så valget er satt når siden åpnes.
const gammeltValg=(p,m)=>p.evaluate(m=>{const v=m.verdi!==undefined,e=document.createElement(m.gjor?'button':v?'select':'input');if(m.id)e.id=m.id;for(const[k,x]of Object.entries(m.data||{}))e.dataset[k]=x;if(m.gjor){e.dataset.do=m.gjor;document.body.append(e);e.click()}else{if(v){e.append(new Option(m.verdi,m.verdi));e.value=m.verdi}else{e.type='checkbox';e.checked=!!m.paa}document.body.append(e);e.dispatchEvent(new Event('change',{bubbles:true}))}e.remove()},m);
Object.assign(module.exports,{gammeltValg});
// Åpner et kort på Cards, og en av knappene under det (sti, tall, mnd eller mot). Er et annet kort åpent, lukkes det først. Uten navn åpnes det første.
const kortet=async(p,n='',fane='')=>{
  for(const[k,x]of[['.kv [data-do=kstlukk]',1],[n?'.ks [data-do=kort][data-id="'+n+'"]':'.ks [data-do=kort]',0],...(fane?[['.kv [data-do=kvfane][data-id='+fane+']',0]]:[])]){
    if(!await p.evaluate(k=>{const e=document.querySelector(k);e?.click();return!!e},k)&&!x)throw Error('finner ikke '+k);await p.clock.runFor(150)}
};
Object.assign(module.exports,{kortet});
// Ideas, Issues og Your year på AI-siden har ingen egen linje i menyen. Lenker, varsler og søket dit bruker fortsatt aifane, så prøven gjør det samme.
const aiTil=async(p,k)=>{await p.evaluate(k=>{const e=document.querySelector(`[data-do=aifane][data-id=${k}]`)||Object.assign(document.createElement('button'),{hidden:true});if(!e.isConnected){e.dataset.do='aifane';e.dataset.id=k;document.body.append(e);e.click();e.remove()}else e.click()},k);await p.clock.runFor(500);await ro(p)};
// Visningen på Now velges i menyen bak de tre prikkene. k er teksten i menyen: Simple, For you, Board, Tree eller Timeline.
const aiVis=async(p,k)=>{for(const t of['','Change view',k]){if(!await p.evaluate(t=>{const e=t?[...document.querySelectorAll('#smeny button')].filter(b=>b.offsetWidth&&b.textContent.trim().startsWith(t)).at(-1):document.getElementById('aprmer');e?.click();return!!e},t))throw Error('finner ikke '+(t||'de tre prikkene'));await p.clock.runFor(200)}await ro(p)};
Object.assign(module.exports,{aiTil,aiVis});
// Et prosjekt på AI-siden, fra kortet eller Other folders, og en av fanene i det (naa, ideer, saker eller tid). MAYA uten egen mappe heter *maya.
const aiPro=async(p,w,f='')=>{await aiTil(p,'aipro');for(const s of[`:is(.aprk,.apro [data-do=aipros])[data-id="${w}"]`,...(f?[`.aprfn [data-id=${f}]`]:[])]){if(!await p.evaluate(s=>{const e=document.querySelector(s);e?.click();return!!e},s))throw Error('finner ikke '+s);await p.clock.runFor(400);await ro(p)}};
// Et valg i menyen bak de tre prikkene på AI-siden.
const aiMeny=async(p,k)=>{for(const t of['',k]){if(!await p.evaluate(t=>{const e=t?[...document.querySelectorAll('#smeny button')].find(b=>b.textContent.trim().startsWith(t)):document.getElementById('aprmer');e?.click();return!!e},t))throw Error('finner ikke '+(t||'de tre prikkene'));await p.clock.runFor(300)}await ro(p)};
Object.assign(module.exports,{aiPro,aiMeny});
// Kode fra siden til en prøve som kjører den alene. Tåler at en const blir en function, og at den går over flere linjer. Er den borte, stopper prøven med navnet.
// setning(s,'const NEI=') eller setning(s,'NEI') gir hele linjene den står på, og en annen start gir bare linjen. utsnitt(s,fra,til) gir koden fra og med fra, til til.
const setning=(s,start)=>{s=s.replace(/\r/g,'');const navn=start.match(/^(?:(?:async )?function |const |let )?([\wæøåÆØÅ$]+)[=() ]*$/)?.[1],L=s.split('\n'),i=L.findIndex(l=>{if(!navn)return l.startsWith(start);const m=l.match(/^(?:(?:async )?function\*? |const |let )([\wæøåÆØÅ$]+)/);return m&&m[1]===navn});
  if(i<0)throw Error('Fant ikke «'+start+'» i koden');if(!navn)return L[i];for(let j=i+1;j<=L.length;j++){const k=L.slice(i,j).join('\n');try{new Function(k);return k}catch{}}throw Error('Fant ikke slutten på «'+start+'»')};
const utsnitt=(s,fra,til)=>{const i=s.indexOf(fra),j=i<0?-1:s.indexOf(til,i+fra.length);if(j<0)throw Error('Fant ikke «'+(i<0?fra:til)+'» i koden');return s.slice(i,j)};
Object.assign(module.exports,{setning,utsnitt});
// Your graphs: bytter et ord i setningen, slik et trykk gjør. v er «v:t», som i DO.gegen.
const egValg=async(p,v)=>{const[k,id]=v.split(':');await p.click('.ego[data-id="'+k+'"]');const i={v:['t','o','s'],p:['d','u','m'],l:['4','12','aar'],mk:['','1'],de:['','g','u','m']}[k].indexOf(id);await p.locator('#smeny>button').nth(i).click()};
Object.assign(module.exports,{egValg});
// Setter bevegelsene i bevegelse.js på vent, så en prøve kan måle dem uten at farten på maskinen teller. De går bare når prøven flytter dem. Alt kjøres inne på siden:
// __G(velger) er bevegelsene på det som passer, __til(ms) flytter alle dit, __gaa() lar dem gå, men så sakte at de nesten står, __tegn() tegner siden på nytt, og __slutt() gjør alle ferdige.
const paaVent=p=>p.evaluate(()=>{
  const A=Element.prototype.animate,fin=Animation.prototype.finish,S=Object.getOwnPropertyDescriptor(Animation.prototype,'startTime');Animation.prototype.finish=function(){};
  // glVidere setter starttiden. Da ville den nye gått i vanlig fart, så her blir det plassen den skal stå på.
  Element.prototype.animate=function(...x){const r=A.apply(this,x);if(r.id==='glid'){r.pause();Object.defineProperty(r,'startTime',{configurable:true,get(){return S.get.call(this)},set(v){this.currentTime=document.timeline.currentTime-v}})}return r};
  window.__G=(s='*')=>document.getAnimations().filter(a=>a.id==='glid'&&a.effect.target.matches(s));window.__til=ms=>{for(const a of __G()){a.pause();a.currentTime=ms}};
  window.__gaa=()=>{for(const a of __G()){const t=a.currentTime;S.set.call(a,document.timeline.currentTime-t);a.playbackRate=1e-4}};window.__tegn=()=>document.getElementById('undo').onclick();
  window.__slutt=async()=>{for(const a of __G())fin.call(a);await new Promise(r=>{const c=new MessageChannel;c.port1.onmessage=r;c.port2.postMessage(0)})};
});
Object.assign(module.exports,{paaVent});
// Menyene på PC time, Overview. pcGraf(p,'u') velger s, t, d, u eller m over grafen, og pcListe(p,'k') velger l, k eller g over listen. pcListe(p,'grp') slår Group by type av og på.
const pcValg=async(p,knapp,t)=>{if(!await p.evaluate(([knapp,t])=>{document.querySelector('[data-do='+knapp+']')?.click();const e=[...document.querySelectorAll('#smeny button')].find(b=>b.textContent.trim().startsWith(t));e?.click();return!!e},[knapp,t]))throw Error('finner ikke '+t+' i menyen '+knapp)};
const pcGraf=(p,k)=>pcValg(p,'pcgvelg',{s:'Period',t:'Hour',d:'Day',u:'Week',m:'Month'}[k]),pcListe=(p,k)=>pcValg(p,'pclvelg',{l:'List',k:'Map',g:'At a time',grp:'Group by type'}[k]);
Object.assign(module.exports,{pcGraf,pcListe});
