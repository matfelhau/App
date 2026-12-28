// Ingen avspilling skal forsvinne eller telles to ganger, og Music skal tåle rare navn, dårlig nett og et spill i gang. Kjør etter build.py: node side/musfeil-test.js
process.env.TZ='Europe/Oslo';
const fs=require('fs'),les=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig}=require('./testhjelp');
const mock=les('test.js').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json',NU=+new Date('2026-12-26T21:20:00'),DAG='2026-12-26';
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))},errs=[];
const dager=(n=20)=>Object.fromEntries(Array.from({length:n},(_,i)=>{const d=new Date(NU);d.setDate(d.getDate()-i);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return[k,{a:{Spotify:60},h:Array(24).fill(0),ai:[]}]}));
const lag=(x={})=>({v:2,days:dager(),sess:[],apps:{Spotify:{c:'Underholdning',x:'spotify'},Alfa:{c:'Spill',x:'alfa'}},t:NU,...x});
(async()=>{
  const b=await chromium.launch();
  const apne=async(data,h='musikk',tid=NU,ekstra={})=>{const c=await b.newContext({viewport:{width:1280,height:900},timezoneId:'Europe/Oslo'}),p=await c.newPage();p.on('pageerror',e=>/network error/.test(e.message)||errs.push(e.message));
    await rolig(p);await p.clock.install({time:tid});await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[FIL]:JSON.stringify(data),...ekstra})+')');
    const html=les('index.html').replaceAll("location.protocol==='app:'","location.protocol==='http:'");await p.route('**/*',r=>r.request().url().startsWith('http://maya.invalid/')&&!/\.\w+$/.test(new URL(r.request().url()).pathname)?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
    await p.goto('http://maya.invalid/#'+h);await p.clock.runFor(1500);p.t=s=>p.locator(s).first().innerText().then(t=>t.replace(/\s+/g,' ')).catch(()=>'');return p};
  const T=x=>({t:'Northern Drive',a:'Velvet Harbour',l:240,al:'Coast',...x}),W=x=>({t:'Tin Planets',a:'Glass Orchard',l:200,al:'Orbit',ap:'TIDAL',...x});
  // R er [sekunder siden start, plassen i sangen, hvilken sang]. Svaret er [nummer, hørt] for hver avspilling.
  const kode=les('lytt.js'),unit=(R,start=NU,store={days:{},lytt:[]})=>{
    const p2=x=>String(x).padStart(2,'0'),key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},hopp=[],ny=[],LS={},localStorage={getItem:k=>LS[k]??null,setItem:(k,v)=>LS[k]=v},f=()=>new Function('localStorage','store','key','from','day','laHopp','ny','sjNokkel',"let pauset=false,dirty=false;const HIDE='-',catOf=()=>'M',laTilfeldig=()=>{},LYKAN=new WeakMap;"+les('lagrelite.js')+kode.slice(kode.indexOf('const LYMAKS'),kode.indexOf('function lyTom'))+';return(m,t)=>{lySett(m,t);ny.push(lyNy)}')(localStorage,store,key,k=>new Date(k+'T00:00:00'),t=>store.days[key(t)]||={},(...x)=>hopp.push(x),ny,s=>s.toLowerCase());
    let lySett=f();for(const r of R){if(r==='omstart')lySett=f();else lySett({...r[2]||T(),p:r[1]},start+r[0]*1e3)}
    const V=Object.keys(store.days).sort().flatMap(k=>{const L=store.days[k].ly||[],U=[];for(let i=0;i<L.length;i+=3)U.push([L[i],L[i+2]]);return U});return{V,hopp,ny,store}};
  const lik=(n,r,V)=>ok(n,JSON.stringify(r.V)===JSON.stringify(V),r.V);
  lik('hele sangen er én avspilling',unit([0,15,30,45,60].map(s=>[s,s])),[[0,60]]);
  lik('spoler du tilbake, er det samme avspilling',unit([[0,0],[15,15],[30,30],[45,45],[60,60],[75,22],[90,37]]),[[0,90]]);
  lik('på gjentakelse er det to',unit([[0,225],[15,240],[30,12],[45,27]]),[[0,30],[0,27]]);
  lik('startet på nytt fra begynnelsen er det to',unit([[0,60],[15,75],[30,3],[45,18]]),[[0,42],[0,18]]);
  lik('pause i to timer, og videre',unit([[0,60],[15,75],[7300,80],[7315,95]]),[[0,50]]);
  const byt=unit([[0,60],[15,75],[30,5,W()],[45,20,W()],[60,77],[75,92],[90,22,W()],[105,37,W()]]);ok('Spotify, TIDAL, Spotify og TIDAL igjen er to avspillinger, og ingen av dem er hoppet over',byt.V.length===2&&byt.V.map(x=>x[0]).join()==='0,1'&&!byt.hopp.length&&byt.V.every(x=>x[1]>=45&&x[1]<=75),[byt.V,byt.hopp]);
  const sum=byt.V.reduce((s,x)=>s+x[1],0);ok('tiden telles ikke dobbelt',sum<=121,sum);
  ok('en sang du bytter ut i samme app før halvveis, er hoppet over',unit([[0,10],[15,25],[30,5,T({t:'Lamplighter'})]]).hopp.length===1);
  lik('MAYA startet på nytt midt i sangen',unit([[0,15],[15,30],[30,45],'omstart',[75,90],[90,105]]),[[0,105]]);
  lik('MAYA startet på nytt rett etter midnatt',unit([[0,15],[15,30],[30,45],'omstart',[75,90],[90,105]],+new Date('2026-12-26T23:59:20')),[[0,105]]);
  lik('omstart etter en pause på et kvarter',unit([[0,15],[15,30],'omstart',[900,32],[915,47]]),[[0,47]]);
  lik('omstart etter spoling bakover',unit([[0,60],[15,75],[30,90],[45,40],'omstart',[75,65],[90,80]]),[[0,100]]);
  {const s={days:{},lytt:[]},r=unit([[0,60],[15,75]],NU,s);delete s.days[DAG];const n=unit([[0,60],[15,75]],NU,s);ok('en avspilling som ikke rakk å bli lagret, telles på nytt',n.V.length===1&&r.V.length===1,n.V)}
  lik('MAYA startet på nytt, og sangen er spilt på nytt',unit([[0,225],[15,240],'omstart',[45,20]]),[[0,30],[0,20]]);
  const lang=unit([[0,0],[15,15],[30,30]].map(x=>[...x,T({l:0})]).concat(Array.from({length:1500},(_,i)=>[45+i*30,45+i*30,T({l:0})])));ok('tolv timer med en sending uten lengde blir stående',lang.V.length===1&&lang.V[0][1]===35999,lang.V);
  lik('reklame i Spotify er ikke en sang',unit([[0,5,{t:'Advertisement',a:'Spotify',l:30}],[30,3]]),[[0,3]]);
  const L1='Symphonic Study in Four Parts for Small Orchestra and Two Pianos, recorded live at the Harbour Hall with the Winter Ensemble, Part One: Slow',L2=L1.replace('One: Slow','Two: Fast');
  const la=unit([[0,0,T({t:L1})],[15,15,T({t:L1})],[30,0,T({t:L2})],[45,15,T({t:L2})]]);ok('to lange navn med lik begynnelse er to sanger',la.V.length===2&&la.store.lytt.length===2,la.store.lytt);
  const gl=unit([[0,20,T({t:L1})]],NU,{days:{},lytt:[[L1.slice(0,120),'Velvet Harbour',240,'Coast']]});ok('et navn kuttet av en eldre utgave får resten, og er samme sang',gl.store.lytt.length===1&&gl.store.lytt[0][0]===L1,gl.store.lytt);
  const em=unit([[0,20,T({t:'a'.repeat(299)+'🎧🎧'})]]).store.lytt[0][0];ok('et navn kuttes ikke midt i et tegn',em.isWellFormed()&&em.length===299,em.slice(-3));
  ok('é er é uansett app',unit([[0,20,T({a:'Café Nord'.normalize('NFD')})],[15,35,T({a:'Café Nord'.normalize('NFC')})]]).store.lytt.length===1);

  // På siden
  const halv='Night 🎧'.slice(0,7),D=lag({lytt:[['Clear Fruit','Nora Vale',200,'Wood'],['Clear Fruit (feat. Marble Fox)','Nora Vale',200,'Wood','TIDAL'],[halv,'50% / Off?#&'+halv.slice(-1),200,'Al/bum #1'],['No Name','',0,''],['X'.repeat(290),'Y'.repeat(290),200,'Z'.repeat(290)]]});
  D.days[DAG].ly=[0,36000,200,1,36300,200,2,36600,200,3,36900,40000,4,60000,200];
  let p=await apne(D);const fane=async k=>{await p.click(`[data-do=msfane][data-id=${k}]`);await p.clock.runFor(300)};await fane('musang');let t=await p.t('#view');
  ok('to skrivemåter er én sang i lista',/Clear Fruit/.test(t)&&!/feat\. Marble/.test(t)&&/4 songs/.test(t),t.slice(0,300));ok('en avspilling på over ti timer er ikke borte',/No Name/.test(t)&&/10 h|9 h 59/.test(t),t.slice(0,400));
  ok('svært lange navn går ikke utenfor siden',await p.evaluate(()=>document.querySelector('#view').scrollWidth<=document.querySelector('#view').clientWidth+1));
  for(const h of await p.$$eval('#view .mql a',A=>[...new Set(A.map(a=>a.getAttribute('href')))])){await p.evaluate(h=>{location.hash=h},h);await p.clock.runFor(400);t=await p.t('#view');if(!t||/haven’t heard/.test(t)||!await p.evaluate(()=>document.querySelector('#view').scrollWidth<=document.querySelector('#view').clientWidth+1))ok('lenken '+h.slice(0,60),false,t.slice(0,200))}
  ok('alle lenkene i lista går til en side med tall',true);
  await p.evaluate(()=>{location.hash='musikk'});await p.clock.runFor(400);await fane('muhist');await p.fill('#hiq','marble fox');await p.clock.runFor(200);ok('søket finner sangen på den andre skrivemåten',/1 song for/.test(await p.t('#view')),(await p.t('#view')).slice(0,200));await p.context().close();

  // Økta og Music teller likt når du bytter app og spoler.
  const S=lag({sess:[]});p=await apne(S,'oversikt');const spill=()=>p.evaluate(()=>window.__send({k:'t',n:'Alfa',d:'',t:'',p:'C:\\\\s\\\\Alfa.exe',i:0}));
  for(let i=0;i<8;i++){await spill();await p.clock.runFor(5000)}
  for(const m of[T({p:60}),T({p:75}),T({p:40}),W({p:3}),W({p:18}),T({p:42}),T({p:57}),T({p:4})]){await spill();await p.evaluate(m=>window.__send({k:'mu',...m}),m);await p.clock.runFor(15000)}
  await spill();await p.clock.runFor(6e4);await spill();await p.clock.runFor(2000);const lagret=await p.evaluate(f=>JSON.parse(window.__F[f]),'~/AppData/Local/AltMulig/app/data.json'),mu=lagret.sess.at(-1)?.mu||[],ly=lagret.days[DAG].ly||[];
  ok('økta har tre avspillinger, og det har dagen',mu.length===6&&ly.length===9,[mu,ly]);await p.context().close();
  ok('ingen feil på siden',!errs.length,errs);
  await b.close();console.log(`${pass} ok, ${feil} feil`);process.exit(feil?1:0);
})();
