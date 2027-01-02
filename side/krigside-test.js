// node side/krigside-test.js [bildemappe]. Bare oppdiktede spill og minutter.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict'),mappe=process.argv[2];
function krigPrøve(K){
  cur=null;demo=false;store=fresh();velgFane('krig');
  const spill=Array.from({length:K},(_,i)=>'Game '+(i+1)),r=krig.ran(39);
  spill.forEach(n=>store.apps[n]={c:'Spill'});
  for(let i=-160;i<=30;i++){
    const k=pluss('2026-12-01',i),d=store.days[k]={a:{},h:Array(24).fill(0),ai:[]};
    if(!i)continue;
    if(i===-160)for(const n of spill)d.a[n]=80;
    if(r()<.13)continue;
    for(let j=0;j<3;j++){const n=spill[Math.floor(r()*Math.min(7,K))];d.a[n]=(d.a[n]||0)+Math.floor(r()*87+20)}
  }
  for(const m of ['09','10','11'])krigSjekk(+from('2026-'+m+'-28'));
  draw();
  if(!krigVis)return 0;
  window.twFra=()=>{
    const {L,d,r}=krigVis,les=h=>{const e=document.createElement('div');e.innerHTML=h;return[...e.querySelectorAll('p')].map(x=>x.textContent)};let bytte=0,rett=true,uten=0,utenRett=true,i0=-1;
    d.E.forEach((j,i)=>{
      let sist=0;for(let k=1;k<=d.i;k++)if(L[k].E[i]!==L[k-1].E[i])sist=k;
      const P=les(krigTips(j,i));
      if(!sist){uten++;utenRett&&=P.length===2;return}
      bytte++;i0=i;const k=krigDag(r.m,sist);
      rett&&=P.length===5&&P[2]==='Taken from '+r.navn[L[sist-1].E[i]]&&P[3]==='On '+fmt(from(k),{day:'numeric',month:'long'})&&P[4]==='Played that day '+dur(store.days[k].a[r.navn[j]]||0);
    });
    // Er spillet den ble tatt fra skjult, får det aldri navn eller ikon.
    let s=d.i;while(L[s].E[i0]===L[s-1].E[i0])s--;const f=L[s-1].E[i0],n=r.navn[f];r.navn[f]=null;const h=krigTips(d.E[i0],i0);r.navn[f]=n;
    return[bytte>0&&rett,utenRett,uten>0||bytte===d.E.length,/Taken from <b>Hidden game/.test(h)&&!h.includes(n+'<')&&/eye-off/.test(h)];
  };
  window.twVelg=i=>{krigVis.i=i;krigOppdater()};
  window.twSlett=()=>{
    const før=structuredClone(store),n=spill[0],j=store.krig.navn.indexOf(n);
    slettMaalt(store,[n]);const etter=structuredClone(store);
    draw();
    const borte=!JSON.stringify(store.krig).includes('"'+n+'"')&&krigVis.r.navn[j]===null&&krigVis.d.F[j]==='#989da7'&&
      !$('twside').querySelector('[data-land="'+j+'"]')&&!/Game 1(?![0-9])/.test($('twside').textContent);
    store=medNytt(før,etter,store);draw();
    return [borte,krigVis.r.navn[j]===n,store.krig.hist.every((b,i)=>b.navn.includes(n)&&b.kart===før.krig.hist[i].kart)];
  };
  window.twMange=n=>{const x=store.krig.hist.at(-1);store.krig.hist=Array.from({length:n},(_,i)=>({...x,m:key(new Date(2026,11-n+i,1)).slice(0,7)}));krig.slett(store,new Set);draw()};
  window.twStans=()=>{
    const c=$('twoy'),før=c.toDataURL();
    cur={n:spill[0]};krigUtsnitt.k=2;krigTegn();
    const lik=før===c.toDataURL();cur=null;krigUtsnitt.k=1;return lik;
  };
  window.twMaal=()=>{
    const mål=f=>{const tider=[];for(let i=0;i<9;i++){const t=performance.now();f(i);tider.push(performance.now()-t)}return tider.sort((a,b)=>a-b)[4]};
    return [mål(()=>krigTegn()),mål(i=>twVelg(i+12)),mål(i=>$('twoy').parentElement.querySelectorAll('[data-zoom]')[i%2].click())];
  };
  // Et spill kommer foran og lukkes igjen. Kartet skal stå, også etter et besøk på en annen fane, og aldri tegnes imens.
  window.twForan=()=>{
    krigVis.i=krigVis.L.length-1;draw();krigTegn();const c=$('twoy'),før=c.toDataURL(),ut=[];cur={n:spill[0]};draw();ut.push($('twoy')===c,$('twoy')?.toDataURL()===før);
    velgFane('alt');draw();ut.push(!/No war yet/.test($('view').textContent));velgFane('krig');draw();ut.push($('twoy')===c);
    krigVis.el=null;draw();ut.push(/The war is waiting/.test($('view').textContent)&&!$('twoy'));cur=null;draw();ut.push(!!$('twoy')&&$('twoy')!==c);return ut;
  };
  // Siden tegnes på nytt hvert femte sekund. Øya står når ingenting er nytt.
  window.twRo=async()=>{
    const q=s=>document.querySelector(s),ferdig=()=>Promise.allSettled(document.getAnimations().map(a=>a.finished)),ut=[];krigVis.i=krigVis.L.length-1;draw();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const c=q('#twoy'),f=q('.twt').offsetHeight;q('.twr').click();ut.push(Math.abs(q('.twt').offsetHeight-f)<3);await ferdig();ut.push(q('.twt').offsetHeight!==f,q('#twoy')===c);
    q('.tws').scrollIntoView({block:'center'});const Y=new Set;for(let i=krigVis.L.length-1;i>0;i--){twVelg(i);Y.add(Math.round(q('.tws').getBoundingClientRect().top))}ut.push(Y.size);
    const k=q('.twf canvas');draw();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));ut.push(q('.twf canvas')===k);return ut};
  window.twStille=async()=>{
    const bilde=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));draw();await bilde();const c=$('twoy'),d=c.vist,x=c.getContext('2d');let n=0;const tegn=x.drawImage;x.drawImage=function(...a){n++;return tegn.apply(this,a)};
    for(let i=0;i<3;i++){soft();await bilde()}return [$('twoy')===c,n];
  };
  // Første dag i neste måned, før noe er spilt: spillet som vant, skjules. Og klokka stilles tilbake.
  window.twSkift=()=>{
    const t=+from('2027-01-01')+36e5,r=krigSjekk(t),x=r.hist.at(-1);
    // To på delt førsteplass, og vinneren får dagens siste soldater.
    store.skjulte=[x.navn[x.vinner]];const y=krigSjekk(t).hist.at(-1);store.skjulte=[];const z=krigSjekk(t).hist.at(-1);
    return [[y.vinner,y.kart===x.kart,y.navn[y.vinner]],[x.vinner,true,null],z.navn[z.vinner]===x.navn[x.vinner]];
  };
  window.twFørste=()=>{const nå=Date.now;try{const t=+from('2027-01-01')+36e5;Date.now=()=>t;draw();const b=$('twspill'),m=document.querySelector('.twk .m');b.click();
    return [b.getAttribute('aria-disabled'),$('twspill').textContent,m.offsetHeight<30,document.querySelectorAll('.twf article').length]}finally{Date.now=nå}};
  window.twFyll=()=>{
    const før=structuredClone(store),H=før.krig.hist.map(x=>x.m);store.krig.hist=store.krig.hist.slice(-1);krig.slett(store,new Set);let n=0;while(krig.fyll()&&n++<50);
    const ny=store.krig.hist.map(x=>x.m),lik=JSON.stringify(store.krig.hist.slice(-3))===JSON.stringify(før.krig.hist.slice(-3)),k=JSON.stringify(store.krig);krig.fyll();const ro=JSON.stringify(store.krig)===k;renskKrig(store);const ren=(q=>q(store.krig.hist)===q(JSON.parse(k).hist))(L=>JSON.stringify(L.map(x=>[x.m,x.fro,x.navn,x.kart,x.land,x.vinner])))&&!!store.krig.navn,f=store.krig.fylt;
    draw();return[H.every(m=>ny.includes(m)),lik,ro,ren,f];
  };
  window.twRettet=()=>{const før=structuredClone(store),x=store.krig.hist.at(-1);for(const k in store.days)if(k.startsWith(x.m))store.days[k].a={};document.querySelector('.twa').click();const ut=[krigVis.r.bare,$('twspill').getAttribute('aria-disabled')];store=før;krigGml='';krig.slett(store,new Set);draw();return ut};
  window.twTilbake=()=>{const nå=Date.now;try{const t=+from('2026-11-20');Date.now=()=>t;draw();return $('view').textContent}finally{Date.now=nå;draw()}};
  return krigVis.r.navn.length;
}
// Bevegelsene på kartet, med klokka i gang: zoomen glir, fargen brer seg, og tegningen stopper når den er framme.
const TID='2026-12-31T12:00:00+01:00',kunBev=process.argv[2]==='bevegelse';
async function bevegelser(b,feil){
  for(const w of [1400,1000,760]){
    const p=await(await b.newContext({timezoneId:'Europe/Oslo',viewport:{width:w,height:1000},reducedMotion:'no-preference'})).newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>feil.push(e.message));
    const html=fs.readFileSync(__dirname+'/index.html','utf8').replace('</script></body>',()=>';window.krigPrøve='+krigPrøve+';window.__e=f=>eval(f);</script></body>');
    await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));await p.clock.setFixedTime(new Date(TID));await p.goto('file://'+__dirname+'/index.html#challenges');
    a.equal(await p.evaluate(()=>window.krigPrøve(36)),36);await p.evaluate(()=>window.twVelg(20));await p.waitForTimeout(900);
    // Utsnittet i hvert bilde, hvor mange ganger øya er tegnet i det, og hvor lenge det varte.
    await p.evaluate(()=>{window.twFølg=async(f,ms)=>{const c=()=>document.getElementById('twoy'),H=[],P=CanvasRenderingContext2D.prototype,tegn=P.drawImage;let n=0;P.drawImage=function(...a){if(this.canvas===c())n++;return tegn.apply(this,a)};const les=()=>__e('[krigUtsnitt.k,krigUtsnitt.x,krigUtsnitt.y]');H.push({u:les(),n:0,t:0,d:0});const t0=performance.now();let sist=t0;await f();for(let t=t0;t-t0<ms;){await new Promise(requestAnimationFrame);t=performance.now();H.push({u:les(),n,t:t-t0,d:t-sist});n=0;sist=t}P.drawImage=tegn;return H};window.twTrykk=i=>document.querySelectorAll('[data-zoom]')[i].click()});
    const navn='zoom ved '+w,nær=(x,y,d=.01)=>Math.abs(x-y)<d,bredde=await p.evaluate(()=>document.getElementById('twoy').clientWidth);
    let H=await p.evaluate(()=>twFølg(()=>twTrykk(0),900)),K=H.map(h=>h.u[0]);
    a.ok(K[1]<1.2&&nær(K.at(-1),1.35)&&K.every((k,i)=>!i||k>=K[i-1])&&K.filter(k=>k>1.01&&k<1.34).length>4,navn+': glir '+K.slice(0,24).map(k=>k.toFixed(2)));
    a.ok(H.every(h=>nær(h.u[1],bredde/2*(1-h.u[0]),1)),navn+': midten står');
    a.ok(H.slice(-6).every(h=>!h.n)&&H.filter(h=>h.t<250).every(h=>h.n<=2),navn+': ett bilde om gangen, og stille når den er framme '+H.map(h=>h.n));
    // To trykk fort: målet er begge, og det andre begynner der kartet er.
    H=await p.evaluate(()=>twFølg(async()=>{twTrykk(0);await new Promise(r=>setTimeout(r,120));window.før=__e('krigUtsnitt.k');twTrykk(0);window.etter=__e('krigUtsnitt.k')},700));const[før,etter]=await p.evaluate(()=>[window.før,window.etter]);
    a.ok(før>1.36&&før<1.82&&nær(før,etter,.03)&&nær(H.at(-1).u[0],1.35**3,.01),navn+': to trykk '+[før,etter,H.at(-1).u[0]]);
    // Siden tegnes på nytt midt i, og dagen byttes midt i: kartet er et nytt, og zoomen går videre.
    for(const f of ["draw()","krigVis.i++;krigOppdater()"]){
      H=await p.evaluate(f=>twFølg(async()=>{twTrykk(1);await new Promise(r=>setTimeout(r,110));const k=__e('krigUtsnitt.k');__e(f);window.hopp=__e('krigUtsnitt.k')-k},1300),f);K=H.map(h=>h.u[0]);
      a.ok(K.every((k,i)=>!i||k<=K[i-1]+1e-9)&&K.at(-1)<K[0]-.2&&Math.abs(await p.evaluate(()=>window.hopp))<.2&&H.slice(-6).every(h=>!h.n),navn+': '+f+' '+K.slice(0,30).map(k=>k.toFixed(2)));
    }
    // Piltasten midt i flytter målet.
    await p.evaluate(()=>{__e('krigUtsnitt.k=1;krigUtsnitt.x=krigUtsnitt.y=0;krigTegn()');twTrykk(0);document.getElementById('twoy').focus()});await p.keyboard.press('ArrowRight');await p.waitForTimeout(500);const P=await p.evaluate(()=>__e('[krigUtsnitt.k,krigUtsnitt.x]'));
    a.ok(nær(P[0],1.35)&&nær(P[1],-bredde*.175-bredde/10,1),navn+': piltast '+P);
    await p.evaluate(()=>__e('krigUtsnitt.k=4;krigTegn()'));H=await p.evaluate(()=>twFølg(()=>twTrykk(0),200));a.ok(H.every(h=>!h.n),navn+': helt inne skjer ingenting');
    // Et område skifter eier: fargen brer seg. Klokka stilles for hånd, så hvert bilde er det samme hver gang. Tallene er hvor mange piksler som skiller kartet fra det ferdige.
    const L=await p.evaluate(async()=>{
      __e('krigUtsnitt.k=1;krigUtsnitt.x=krigUtsnitt.y=0;krigVis.i=19;krigOppdater()');await new Promise(r=>setTimeout(r,700));
      const n=performance.now.bind(performance);let vt=null;performance.now=()=>vt??n();const ro=async()=>{for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)};
      const c=()=>document.getElementById('twoy'),m=document.createElement('canvas'),g=m.getContext('2d',{willReadFrequently:true}),les=()=>{m.width=c().width;m.height=c().height;g.drawImage(c(),0,0);return g.getImageData(0,0,m.width,m.height).data},ulik=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++;return n};
      const til=async i=>{vt=null;__e('krigVis.i='+i+';krigOppdater()');await new Promise(r=>setTimeout(r,650));return les()},ved=async t=>{vt=t;await ro();return les()},ut={};
      const A=await til(19),C=await til(21),B=await til(20);await til(19);ut.dager=[ulik(A,B),ulik(B,C)];
      vt=1e6;__e('krigVis.i=20;krigOppdater()');ut.brer=[];for(const t of[0,80,160,240,320,400,441])ut.brer.push(ulik(await ved(1e6+t),B));
      // Siden tegnes på nytt midt i.
      await til(19);vt=1e6;__e('krigVis.i=20;krigOppdater()');let x=await ved(1e6+150);__e('draw()');ut.ny=[ulik(x,B),ulik(await ved(1e6+151),x),ulik(await ved(1e6+441),B)];
      // Dagen byttes midt i: det som er halvveis, står der det er og går videre.
      await til(19);vt=1e6;__e('krigVis.i=20;krigOppdater()');x=await ved(1e6+150);__e('krigVis.i=21;krigOppdater()');ut.neste=[ulik(x,C),ulik(les(),x)];for(const t of[300,441,591])ut.neste.push(ulik(await ved(1e6+t),C));
      // Et spill kommer foran midt i: kartet gjøres ferdig og står.
      await til(19);vt=1e6;__e('krigVis.i=20;krigOppdater()');await ved(1e6+100);__e("cur={n:'Game 1'}");ut.spill=ulik(await ved(1e6+110),B);__e('cur=null');
      // Hele måneden tilbake.
      const F=await til(1);await til(30);vt=1e6;__e('krigVis.i=1;krigOppdater()');ut.alt=[ulik(await ved(1e6),F),ulik(await ved(1e6+220),F),ulik(await ved(1e6+441),F)];
      vt=null;performance.now=n;await til(20);return ut});
    const omr='område ved '+w+' '+JSON.stringify(L),synker=(L,d=0)=>L.every((x,i)=>!i||x<=L[i-1]+d);
    a.ok(L.brer[0]>L.dager[0]*.6&&L.brer.slice(1,6).every((x,i)=>x<L.brer[i])&&L.brer.at(-1)===0&&L.brer[2]>L.brer[0]*.2,'brer seg, '+omr);a.ok(L.brer[5]<L.brer[0]*.05,'og er ferdig uten et hopp, '+omr);
    a.ok(L.ny[0]>0&&L.ny[1]<L.ny[0]*.1&&!L.ny[2],'tegnet på nytt midt i, '+omr);a.ok(L.neste[1]<L.neste[0]*.4&&synker(L.neste.slice(2))&&!L.neste.at(-1),'ny dag midt i, '+omr);a.equal(L.spill,0,'spill foran midt i, '+omr);a.ok(L.alt[0]>L.alt[1]&&L.alt[1]>0&&!L.alt[2],'hele måneden, '+omr);
    H=await p.evaluate(()=>twFølg(()=>__e('krigVis.i++;krigOppdater()'),1300));a.ok(H.filter(h=>h.n).length>8&&H.slice(-6).every(h=>!h.n),'stille når fargen er framme ved '+w+' '+H.map(h=>h.n));
    H=await p.evaluate(()=>twFølg(()=>__e('soft();draw();krigTegn()'),300));a.ok(H.slice(2).every(h=>!h.n),'samme dag: ingenting ved '+w+' '+H.map(h=>h.n));
    await p.waitForTimeout(500);await p.emulateMedia({reducedMotion:'reduce'});H=await p.evaluate(()=>twFølg(()=>__e('krigVis.i++;krigOppdater()'),300));a.ok(H.slice(2).every(h=>!h.n),'mindre bevegelse: dagen bytter med en gang ved '+w);
    await p.evaluate(()=>__e('krigUtsnitt.k=1;krigTegn()'));H=await p.evaluate(()=>twFølg(()=>twTrykk(0),200));a.ok(H.slice(1).every(h=>nær(h.u[0],1.35))&&H.slice(2).every(h=>!h.n),navn+': mindre bevegelse');
    await p.context().close();console.log('bevegelse',w,'OK');
  }
}
(async()=>{
  const b=await chromium.launch(),feil=[];if(kunBev){try{await bevegelser(b,feil);a.deepEqual(feil,[])}finally{await b.close()}return}
  try{
    for(const tema of ['light','dark']){
      const p=await b.newPage({colorScheme:tema,timezoneId:'Europe/Oslo',viewport:{width:1400,height:1590}});
      p.setDefaultTimeout(120000);p.on('pageerror',e=>{console.error(e.stack);feil.push(e.message)});
      const html=fs.readFileSync(__dirname+'/index.html','utf8').replace('</script></body>',()=>';window.krigPrøve='+krigPrøve+';</script></body>');
      await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
      await p.clock.setFixedTime(new Date('2026-12-31T12:00:00+01:00'));await p.goto('file://'+__dirname+'/index.html#challenges');
      const lag=k=>p.evaluate(n=>window.krigPrøve(n),k),velg=i=>p.evaluate(i=>window.twVelg(i),i);
      const bilde=async n=>{if(mappe)await p.screenshot({path:mappe+'/'+tema+n+'.jpg',quality:90})};
      a.equal(await lag(36),36);await velg(27);
      for(const w of [1400,1000,900,640,420]){
        await p.setViewportSize({width:w,height:w<700?1760:1590});await velg(27);
        // Lerretet tegnes litt etter at siden står, så en treg maskin får vente på det.
        a.ok(await p.waitForFunction(()=>{const el=document.querySelector('.twside'),c=document.getElementById('twoy');return!!c?.width&&el.scrollWidth<=el.clientWidth+1&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0},null,{timeout:1e4}).then(()=>true,()=>false),String(w));
        a.match(await p.locator('.twt .tned').first().innerText(),/^−[0-9]+$/);
        if(w===420){
          const mål=await p.evaluate(()=>{
            const kort=[...document.querySelectorAll('.twland')],rad=document.querySelector('.twk>div');
            const ikoner=[...rad.querySelectorAll('.twmat>span')].filter(e=>e.offsetWidth);
            return [ikoner.length,ikoner[0].getBoundingClientRect().left-rad.querySelector('b').getBoundingClientRect().right,
              kort.every(e=>e.getBoundingClientRect().top>e.parentElement.getBoundingClientRect().top&&e.scrollWidth<=e.clientWidth+1)];
          });
          a.deepEqual(mål,[4,10,true]);
          const y=await p.locator('.twf article>div .el').evaluateAll(L=>L.map(e=>e.getBoundingClientRect().y));
          a.equal(y.length,3);a.ok(Math.abs(y[0]-y[1])<1);
        }
        await bilde(w);console.log(tema,w,'OK');
      }
      await p.setViewportSize({width:1400,height:1590});
      await velg(1);await bilde('start');
      // Vinneren kåres når måneden er over, aldri mens den siste dagen teller
      a.match(await p.locator('.twv').innerText(),/^Game \d+ won November\n+\d+ of 612 tiles$/);await p.setViewportSize({width:430,height:1760});await bilde('start430');await p.setViewportSize({width:1400,height:1590});await velg(14);await p.locator('#twoy').hover();await bilde('midt');
      a.ok(await p.locator('.twb').isVisible());
      // Hvem ruta ble tatt fra, regnet på nytt fra kartene
      a.deepEqual(await p.evaluate(()=>window.twFra()),[true,true,true,true]);
      await p.mouse.move(8,8);await p.emulateMedia({reducedMotion:'reduce'});await velg(31);await bilde('slutt');a.equal(await p.locator('.twv').count(),0);a.match(await p.locator('.twn').innerText(),/of 36 left, last day/);
      await p.click('.twr');a.equal(await p.locator('.twr').getAttribute('aria-expanded'),'true');
      for(const w of [1400,1300,1000,900,640,420]){ // dagen skal kunne leses på alle spillene
        await p.setViewportSize({width:w,height:1760});const D=await p.locator('.twt small:last-child').evaluateAll(L=>L.map(e=>[e.textContent,e.scrollWidth<=e.clientWidth]));
        a.ok(D.length>5&&D.every(([t,x])=>x&&/^(Played \d+ [A-Z][a-z]+|Not played)$/.test(t)),w+' '+JSON.stringify(D.filter(d=>!d[1]).slice(0,3)));if(w===1300||w===420)await bilde('dager'+w);
      }
      await p.setViewportSize({width:1400,height:1590});
      await p.click('#twspill');await p.waitForFunction(()=>+document.querySelector('.twg input').value>=2);a.ok(+await p.locator('.twg input').inputValue()>=2);await p.click('#twspill');
      // Listen folder seg og øya står, linjen du drar i flytter seg ikke fra dag til dag, og de ferdige kartene tegnes ikke om igjen
      await p.emulateMedia({reducedMotion:'no-preference'});await p.setViewportSize({width:1000,height:700});
      const ro=await p.evaluate(()=>window.twRo());
      a.deepEqual(ro,[true,true,true,1,true]);await p.emulateMedia({reducedMotion:'reduce'});await p.setViewportSize({width:1400,height:1590});
      a.deepEqual(await p.evaluate(()=>window.twStille()),[true,0]);
      a.deepEqual(await p.evaluate(()=>window.twForan()),[true,true,true,true,true,true]);
      {const [y,x,z]=await p.evaluate(()=>window.twSkift());a.deepEqual(y,x);a.ok(z)}
      a.deepEqual(await p.evaluate(()=>window.twFørste()),['true','Play the month',true,4]);
      a.match(await p.evaluate(()=>window.twTilbake()),/The war is waiting\s*It goes on when the date/);
      // Krigene fra før War kom, regnes én gang, og et kart kan åpnes og spilles av
      a.deepEqual(await p.evaluate(()=>window.twFyll()),[true,true,true,true,1]);
      await p.locator('.twa').first().click();a.match(await p.innerText('.twkart h2'),/^November war$/);a.match(await p.innerText('.twv'),/won November/);a.equal(await p.locator('.twf article.valgt').count(),1);a.equal(await p.inputValue('.twg input'),'30');
      await p.click('#twspill');await p.waitForFunction(()=>+document.querySelector('.twg input').value>=3);await p.click('#twspill');await bilde('gammel');await p.click('#twnaa');a.match(await p.innerText('.twkart h2'),/^December war$/);a.equal(await p.locator('#twnaa').count(),0);
      // Passer ikke dagene med kartet lenger, står bare kartet
      a.deepEqual(await p.evaluate(()=>window.twRettet()),[true,'true']);
      // Alle krigene, ikke bare de tolv siste
      await p.evaluate(()=>window.twMange(15));a.equal(await p.locator('.twf article').count(),12);await p.click('#twalle');a.equal(await p.locator('.twf article').count(),15);
      a.match(await p.locator('.twf article').nth(13).innerText(),/ 2025/);a.doesNotMatch(await p.locator('.twf article').first().innerText(),/20\d\d/);
      a.ok(await p.evaluate(()=>[...document.querySelectorAll('.twf canvas')].every(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0)));await bilde('alle');await p.click('#twalle');a.equal(await p.locator('.twf article').count(),12);
      a.deepEqual(await p.evaluate(()=>window.twSlett()),[true,true,true]);
      a.equal(await lag(7),0);a.match(await p.locator('#view').innerText(),/at least an hour played. You have 7 so far/);await bilde('tom');
      for(const k of [8,20,60,40])a.equal(await lag(k),Math.min(k,40));
      a.ok(await p.evaluate(()=>window.twStans()));console.log('40 spill, median ms (kart, dag, zoom)',await p.evaluate(()=>window.twMaal()));
      await p.close();
    }
    await bevegelser(b,feil);
    a.deepEqual(feil,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
