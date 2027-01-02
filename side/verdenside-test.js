// node side/verdenside-test.js [bildemappe]. Bare oppdiktede spill og dager.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const mappe=process.argv[2],html=fs.readFileSync(__dirname+'/index.html','utf8');
function veRammer(){
  const feil=[];
  for(const s of document.querySelectorAll('.vews svg')){
    const ram=s.querySelector('g').lastElementChild,navn=s.querySelector('text').textContent;
    let y=0;
    for(const e of s.querySelectorAll('text,g[transform]')){
      if(e.tagName==="text"&&+e.getAttribute("font-size")<11.5)feil.push([navn,"skrift"]);
      const b=e.getBBox(),m=e.transform.baseVal.consolidate()?.matrix||new DOMMatrix;
      const p=new DOMPoint(b.x,b.y).matrixTransform(m),q=new DOMPoint(b.x+b.width,b.y+b.height).matrixTransform(m);
      if(p.y<y+1||q.y<=p.y)feil.push([navn,'høyde',p.y,y]);
      for(const x of [p.x-1.6,q.x+1.6])for(const h of [p.y-1.6,q.y+1.6])if(!ram.isPointInFill(new DOMPoint(x,h)))feil.push([navn,'kant',x,h]);
      y=q.y;
    }
  }
  return feil;
}
function vePrøve(n){
  veLukk();cur=null;demo=false;store=fresh();velgFane('norge');
  const i=VERDENBYER.findIndex(x=>x.n===(n==='velkommen'?'Luxor':n)),km=n==='tom'?0:n==='start'?25:n==='ferdig'?59894:1901+add(VERDENBYER.slice(0,i+1).map(x=>x.km))+188;
  store.apps={'Game one':{c:'Spill'},'Game two':{c:'Spill'}};
  for(let j=n==='start'?1:99;j>0&&km;j--)store.days[key(dayAt(j))]={a:{[j%2?'Game one':'Game two']:40},h:Array(24).fill(0),mus:km*10/(n==='start'?1:99)};
  const ny=n==='velkommen';
  if(ny)cur={n:'Game one'};
  else{verdenStart(key(Date.now()));store.norge.verden.vist=59}
  draw();
  if(ny){
    const før=[!!document.querySelector('.vebrev'),store.norge?.verden?.vist||0];
    cur=null;
    const åpent=aapentSpill;
    try{aapentSpill=()=>({n:'Game one'});draw();før.push(!!document.querySelector('.vebrev'),store.norge.verden.vist||0)}
    finally{aapentSpill=åpent}
    draw();return [...før,store.norge.verden.vist];
  }
  const g=veHent(),t=verdenTall(g),p=verdenPass(g,t);{/* Regnet på nytt her: veien gjennom Norge, og så til den første byen i Finland. */const i=t.r.P.findIndex(([n])=>n===VERDENBYER.find(x=>x.land==='Finland').n);window.veTilFinland=Math.ceil(t.r.P[i][1]-t.r.km-1e-6).toLocaleString('en-GB')}
  return [t.r.P[t.r.i][0],p.length,document.querySelectorAll('.vews figure').length,Math.abs(KLODELIB().geoInterpolate([141,43],[-150,61])(.5)[0])];
}
const veFold=async()=>{
  const m=faRuller(),h=e=>document.querySelector(e).offsetHeight,ferdig=()=>Promise.allSettled(document.getAnimations().map(a=>a.finished)),trykk=k=>document.querySelector('[data-do='+k+']').click(),ut=[];
  for(let i=0;i<2;i++){const f=h('.vews');trykk('vepass');ut.push(Math.abs(h('.vews')-f));await ferdig();ut.push(h('.vews')!==f)}
  trykk('venorge');m.scrollTop=1e6;const y=m.scrollTop;trykk('venorge');ut.push(Math.abs(m.scrollTop-y));await ferdig();ut.push(m.scrollTop<y,!document.querySelector('.veien'));return ut};
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{
    for(const tema of ['light','dark']){
      const p=await b.newPage({colorScheme:tema,timezoneId:'Europe/Oslo',viewport:{width:1400,height:1410}});
      p.on('pageerror',e=>{console.error(e.stack);feil.push(e.message)});
      await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html.replace('</script></body>',()=>';window.vePrøve='+vePrøve+';window.veIgjen=()=>{veLukk();store=structuredClone(store);renskNorge(store);draw();return store.norge.verden.vist};'+';window.veFold='+veFold+';</script></body>')}));
      await p.clock.install({time:+new Date('2026-12-30T22:00:00+01:00')});
      p.setDefaultTimeout(90000);await p.goto('file://'+__dirname+'/index.html#challenges');await p.clock.runFor(300);
      const vis=n=>p.evaluate(n=>window.vePrøve(n),n);
      const [by,ant,k,l]=await vis('Luxor');a.equal(by,'Luxor');a.equal(ant,23);a.equal(k,14);
      // Elleve stempler, og de tre neste landene med veien som er igjen: fra der du er, til den første byen i landet.
      const neste=await p.evaluate(()=>[...document.querySelectorAll('.vews .tom')].map(e=>[e.querySelector('b').textContent,+e.querySelector('span').textContent.replace(/\D/g,'')]));a.equal(neste.length,3);a.ok(neste.every(([,km],i)=>km>0&&(!i||km>neste[i-1][1])),String(neste));
      for(const w of [1400,1000,900,640,420]){
        await p.setViewportSize({width:w,height:w<=640?1610:1410});await p.clock.runFor(400);await vis('Luxor');
        if(mappe)await p.screenshot({path:mappe+'/'+tema+w+'.jpg',quality:90});
        a.ok(await p.evaluate(()=>{const c=document.querySelector('#vekart'),x=c.getContext('2d');return c.width>100&&x.getImageData(c.width/2,c.height/2,1,1).data[3]>0&&document.querySelector('.vefelt').scrollWidth<=document.querySelector('.vefelt').clientWidth+1}),String(w));
        console.log(tema,w,'ok');
      }
      await p.setViewportSize({width:1400,height:1410});await vis('start');a.deepEqual(await p.evaluate(()=>[document.querySelectorAll('.vews figure:not(.tom)').length,document.querySelector('.vews .tom').innerText.replace(/\s+/g,' '),document.querySelectorAll('.vews .tom').length]),[1,'Finland '+await p.evaluate(()=>window.veTilFinland)+' km left',6]);if(mappe)await p.screenshot({path:mappe+'/'+tema+'-start.jpg',quality:90});await vis('Luxor');
      await p.click('[data-do=vepass]');a.equal(await p.locator('.vews figure:not(.tom)').count(),23);a.equal(await p.locator('.vews .tom').count(),36);
      await p.locator('#velinje').evaluate(i=>{i.value=0;i.dispatchEvent(new Event('change'))});
      a.equal(await p.locator('.vews figure:not(.tom)').count(),1);a.equal(await p.locator('.vews .tom').count(),58);
      await p.click('[data-do=veidag]');a.equal(await p.locator('.vews figure:not(.tom)').count(),23);a.equal(await p.locator('.vews .tom').count(),36);
      await p.setViewportSize({width:1400,height:1450});
      const bilde=async n=>{if(!mappe)return;await p.clock.runFor(250);await p.screenshot({path:mappe+'/'+tema+'-'+n+'.jpg',quality:89})};
      // Passet og Norway folder seg fra høyden de hadde, siden hopper ikke når du lukker nederst, og zoom glir til målet
      await p.setViewportSize({width:1000,height:700});await vis('Luxor');
      const fold=await p.evaluate(()=>window.veFold());
      a.ok(fold[0]<3&&fold[2]<3&&fold[4]<3,String(fold));a.deepEqual([fold[1],fold[3],fold[5],fold[6]],[true,true,true,true]);
      // Siden teller bildene selv, for på en treg maskin kan glidningen være ferdig før prøven rekker å se.
      await p.evaluate(()=>{const Z=window.veZ=new Set;let n=0;const g=()=>{Z.add(document.getElementById('vekart').toDataURL());if(++n<12)requestAnimationFrame(g)};document.querySelector('[data-do=vezoom]').click();g()});await p.clock.runFor(1500);const Z=await p.evaluate(()=>window.veZ.size);a.ok(Z>4,'zoom '+Z);
      await p.setViewportSize({width:1400,height:1450});
      await vis('Luxor');await p.click('[data-do=vezoom]');await bilde('zoom');
      await vis('start');await bilde('start');
      for(const [n,fil] of [['start','nord'],['Luxor','norge']]){
        await vis(n);await p.click('[data-do=venorge]');await p.clock.runFor(250);
        const tekst=await p.locator('.kp').first().innerText();
        if(n==='start')a.ok(tekst.includes(await p.locator('.vewx b').innerText()),tekst);
        else{a.match(tekst,/Journey complete/);a.doesNotMatch(tekst,/Trips done|Next stop/)}
        await bilde(fil);
      }
      await p.evaluate(()=>document.getElementById('main').scrollTop=0);
      a.equal((await vis('Sapporo'))[0],'Sapporo');a.equal((await vis('North Cape'))[0],'North Cape');
      a.equal((await vis('ferdig'))[1],59);a.doesNotMatch(await p.locator('.vewh').innerText(),/km left/);await bilde('oslo');
      await p.click('[data-do=vepass]');a.equal(await p.locator('.vews figure').count(),59);
      a.deepEqual(await p.evaluate(veRammer),[]);
      if(mappe){await p.setViewportSize({width:1400,height:2900});await bilde('pass')}
      a.equal((await vis('tom'))[1],0);
      await p.click('[data-do=venorge]');a.equal(await p.locator('#nkart').count(),1);
      for(const w of [1400,420]){
        await p.setViewportSize({width:w,height:1410});
        const opp=()=>p.evaluate(()=>document.getElementById('main').scrollTop=0);
        await opp();a.deepEqual(await vis('velkommen'),[false,0,false,0,23]);
        a.equal(await p.locator('#vehei').textContent(),'Welcome to Egypt');
        await bilde('hei'+w);await p.click('[data-do=vehele]');
        a.equal(await p.locator('.vews .tom').count(),36);
        a.equal(await p.locator('.vebrev:not([inert])').count(),0);
        if(mappe){
          const høyde=await p.locator('.vewpas').evaluate(e=>e.offsetHeight+240);
          await p.setViewportSize({width:w,height:høyde});await p.clock.runFor(250);
          await p.locator('.vewpas').screenshot({path:mappe+'/'+tema+'-hele'+w+'.jpg'});
          await p.setViewportSize({width:w,height:1410});
        }
        a.equal(await p.evaluate(()=>window.veIgjen()),23);a.equal(await p.locator('.vebrev:not([inert])').count(),0);
        await opp();await vis('velkommen');await p.click('#vehei');a.equal(await p.locator('.vebrev').count(),1);
        // Esc virker også når fanen har fokus, og ✕ lukker
        await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press('Escape');a.equal(await p.locator('.vebrev:not([inert])').count(),0);
        await opp();await vis('velkommen');await p.click('.vebrev .lx');a.equal(await p.locator('.vebrev:not([inert])').count(),0);await opp();await vis('velkommen');
        await p.locator('.vebrev').click({position:{x:4,y:4}});a.equal(await p.locator('.vebrev:not([inert])').count(),0);
        a.equal(await p.locator('.vews.alle').count(),0);a.equal(await p.evaluate(()=>window.veIgjen()),23);
        a.equal(await p.locator('.vebrev:not([inert])').count(),0);
        await opp();await vis('start');await p.click('[data-do=vepass]');a.equal(await p.locator('.vews .tom').count(),58);
        await opp();await vis('tom');await p.click('[data-do=vepass]');a.equal(await p.locator('.vews .tom').count(),59);
      }
      await p.close();
    }
    a.deepEqual(feil,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
