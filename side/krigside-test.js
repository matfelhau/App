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
  window.twTilbake=()=>{const nå=Date.now;try{const t=+from('2026-11-20');Date.now=()=>t;draw();return $('view').textContent}finally{Date.now=nå;draw()}};
  return krigVis.r.navn.length;
}
(async()=>{
  const b=await chromium.launch(),feil=[];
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
        a.ok(await p.evaluate(()=>{const el=document.querySelector('.twside'),c=document.getElementById('twoy');return el.scrollWidth<=el.clientWidth+1&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0}),String(w));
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
          a.equal(y.length,3);a.ok(Math.max(...y)-Math.min(...y)<1);
        }
        await bilde(w);console.log(tema,w,'OK');
      }
      await p.setViewportSize({width:1400,height:1590});
      await velg(1);await bilde('start');
      // Vinneren kåres når måneden er over, aldri mens den siste dagen teller
      a.match(await p.locator('.twv').innerText(),/^Game \d+ won November\n+\d+ of 612 tiles$/);await p.setViewportSize({width:430,height:1760});await bilde('start430');await p.setViewportSize({width:1400,height:1590});await velg(14);await p.locator('#twoy').hover();await bilde('midt');
      a.ok(await p.locator('.twb').isVisible());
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
      a.deepEqual(await p.evaluate(()=>window.twFørste()),['true','Play the month',true,3]);
      a.match(await p.evaluate(()=>window.twTilbake()),/The war is waiting\s*It goes on when the date/);
      // Alle krigene, ikke bare de tre siste
      await p.evaluate(()=>window.twMange(15));a.equal(await p.locator('.twf article').count(),3);await p.click('#twalle');a.equal(await p.locator('.twf article').count(),15);
      a.match(await p.locator('.twf article').nth(13).innerText(),/ 2025/);a.doesNotMatch(await p.locator('.twf article').first().innerText(),/20\d\d/);
      a.ok(await p.evaluate(()=>[...document.querySelectorAll('.twf canvas')].every(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0)));await bilde('alle');await p.click('#twalle');a.equal(await p.locator('.twf article').count(),3);
      a.deepEqual(await p.evaluate(()=>window.twSlett()),[true,true,true]);
      a.equal(await lag(7),0);a.match(await p.locator('#view').innerText(),/at least an hour played. You have 7 so far/);await bilde('tom');
      for(const k of [8,20,60,40])a.equal(await lag(k),Math.min(k,40));
      a.ok(await p.evaluate(()=>window.twStans()));console.log('40 spill, median ms (kart, dag, zoom)',await p.evaluate(()=>window.twMaal()));
      await p.close();
    }
    a.deepEqual(feil,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
