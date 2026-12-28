// Kjør node side/fart.js med samme Python og Playwright som i sidetestene.
// Ingen endring i den bygde siden. Testskallet holder filer i minnet, uten nett eller disk-I/O.
const fs=require('node:fs'),os=require('node:os'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),historikk=require('../program/ytelse-data');
const les=f=>fs.readFileSync(__dirname+'/'+f,'utf8').replaceAll('\r\n','\n');
const median=L=>L.toSorted((a,b)=>a-b)[Math.floor(L.length/2)];
const adr='http://maya.invalid/',fil='~/AppData/Local/AltMulig/app/data.json';
const skall=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const vent=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));

// Kjøres i samme modul som MAYA, bare i testen.
function maalere(){
  const lang=[],obs=new PerformanceObserver(l=>lang.push(...l.getEntries()));
  obs.observe({type:'longtask',buffered:true});
  const sider=()=>Object.keys(V).map(n=>n==='okt'?eoAdr(store.sess.at(-1)):n);
  const gaa=n=>{
    sfane=n==='klipp'?'klipp':'tid';
    history.replaceState(null,'','#'+(n==='klipp'?'spill':n));route();
  };
  const maal=async(navn,jobb,start=performance.now())=>{
    await jobb();void document.body.offsetHeight;
    const tid=performance.now()-start;
    await window.vent();
    // CDP rapporterer ikke alltid evalueringer som lange oppgaver. Ta også med sammenhengende arbeid frem til layout (uten rullingens rammeventing).
    const blokk=Math.max(navn==='Start'||navn.startsWith('Rull ')?0:tid,...lang.concat(obs.takeRecords()).filter(e=>e.startTime+e.duration>start).map(e=>e.duration));
    return {navn,tid,blokk};
  };
  const rull=async()=>{
    const e=[$('main'),document.scrollingElement,...document.querySelectorAll('#view *')].filter(x=>x.clientHeight>100&&
      (x===document.scrollingElement||/auto|scroll/.test(getComputedStyle(x).overflowY)))
      .sort((a,b)=>(b.scrollHeight-b.clientHeight)-(a.scrollHeight-a.clientHeight))[0];
    if(!e||e.scrollHeight<=e.clientHeight)return null;
    const maks=e.scrollHeight-e.clientHeight;
    return maal('Rull '+(page==='spill'?'klipp':page),async()=>{
      for(const f of [.25,.5,.75,1,0]){e.scrollTop=maks*f;await new Promise(requestAnimationFrame)}
    });
  };
  const sokEtter=()=>{const q=$('q');q.focus();q.value='mine';q.dispatchEvent(new Event('input'));};
  const spill=()=>window.__send({k:'t',n:'valheim',d:'Valheim',t:'',p:'',u:1,i:0});
  window.fart={maal,gaa,rull,sokEtter,spill,sider,draw,save,spiller:()=>playing()?.n,klar:()=>loaded&&child&&!starting&&!demo,
    antall:()=>[Object.keys(store.days).filter(k=>k!==key(Date.now())).length,store.sess.length,store.lytt?.length,store.market?.length,store.mcokt?.length]};
}
function bygg(){
  execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),[__dirname+'/build.py']);
  const html=les('index.html'),start=html.indexOf('const NYBILDER='),filer=[];
  let pos=start;
  for(const navn of les('build.py').match(/FILER='([^']+)'/)[1].split(' ')){
    const js=les(navn+'.js');pos=html.indexOf(js,pos);
    if(pos<0)throw Error(navn);
    filer.push({navn,pos,linje:html.slice(0,pos).split('\n').length});pos+=js.length;
  }
  const inn='\nwindow.vent='+vent+';('+maalere+')();\n';
  return {html:html.replaceAll("location.protocol==='app:'","location.protocol=='http:'").replace('</script></body>',()=>inn+'</script></body>'),filer,start,linjer:html.split('\n')};
}

async function runde(b,kilde,frø,modus){
  const c=await b.newContext({viewport:{width:1400,height:940},serviceWorkers:'block'});
  try{
    const p=await c.newPage(),cdp=await c.newCDPSession(p),feil=[];
    p.on('pageerror',e=>{feil.push(e.message);console.error(e.message)});
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:kilde.html}):
      r.request().url()===adr+'program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.addInitScript('('+skall+')('+JSON.stringify(frø)+');window.startTid=performance.now();');
    await cdp.send('Performance.enable');
    if(modus){
      await cdp.send('Profiler.enable');
      await cdp.send(modus==='tid'?'Profiler.start':'Profiler.startPreciseCoverage',modus==='tid'?{}:{callCount:true,detailed:false});
    }
    await p.goto(adr);
    await p.waitForFunction(()=>!!window.fart?.klar(),null,{timeout:60000});
    const rader=[];
    async function legg(rad){
      if(!rad)return;
      const m=(await cdp.send('Performance.getMetrics')).metrics;
      rader.push({...rad,mb:m.find(x=>x.name==='JSHeapUsedSize').value/1048576});
    }
    await legg(await p.evaluate(()=>fart.maal('Start',()=>{},startTid)));
    const antall=await p.evaluate(()=>fart.antall());
    if(antall.join()!==frø.__antall.join())throw Error('Feil datasett: '+antall+' forventet '+frø.__antall);
    const sider=await p.evaluate(()=>fart.sider());
    for(const n of [...sider,'spill/Minecraft','klipp']){
      const navn=n.split('/')[0]==='okt'?'okt':n;
      const rad=await p.evaluate(n=>fart.maal('åpne',()=>fart.gaa(n)),n);
      const ny=await p.evaluate(()=>fart.maal('tegn',fart.draw));
      await legg({navn,tid:rad.tid,ny:ny.tid,blokk:Math.max(rad.blokk,ny.blokk)});
      if(['okter','musikk','klipp','ai','pc-tid'].includes(n))await legg(await p.evaluate(()=>fart.rull()));
    }
    await p.evaluate(()=>fart.gaa('oversikt'));
    await legg(await p.evaluate(()=>fart.maal('Søk',fart.sokEtter)));
    await p.keyboard.press('Escape');
    await legg(await p.evaluate(()=>fart.maal('Lagre',async()=>{if(!await fart.save())throw Error('Lagring feilet')})));
    // Electron har backgroundThrottling av. Skallet sier at vinduet er lukket, document.hidden forblir false.
    await p.evaluate(()=>{window.__F['synlig:']='0';window.dispatchEvent(new Event('blur'));fart.spill()});
    if(await p.evaluate(()=>fart.spiller())!=='Valheim')throw Error('Spillet er ikke foran');
    await legg(await p.evaluate(()=>fart.maal('Skjult, spill foran × 5',()=>{for(let i=0;i<5;i++)fart.spill()})));
    for(const n of [...sider,'spill/Minecraft','klipp']){
      await p.evaluate(n=>fart.gaa(n),n);
      await p.evaluate(()=>vent());
      const navn=n.startsWith('okt/')?'okt':n;
      await legg(await p.evaluate(n=>fart.maal('Skjult '+n,fart.spill),navn));
    }
    if(feil.length)throw Error(feil.join('\n'));
    if(modus==='tid')return (await cdp.send('Profiler.stop')).profile;
    if(modus)return (await cdp.send('Profiler.takePreciseCoverage')).result.find(x=>x.url===adr).functions;
    return rader;
  }finally{await c.close()}
}

function lag(aar){
  const {data,klipp}=historikk(aar);
  return {__own:1,[fil]:JSON.stringify(data),'minecraft:paa':'1','opptakliste:':JSON.stringify({l:klipp,ledig:1e11,mappe:''}),
    __antall:[Object.keys(data.days).length,data.sess.length,data.lytt.length,data.market.length,data.mcokt.length]};
}


function profil(kilde,prover,telling){
  const {filer,linjer,start}=kilde,tider=new Map,kall=new Map;
  const nr=[0];for(const l of linjer)nr.push(nr.at(-1)+l.length+1);
  const sted=(i,n)=>{
    if(i>=linjer.length-2)return null;
    const f=filer.findLast(x=>x.linje<=i+1);
    return f&&f.navn+'.js:'+(i+2-f.linje)+' '+(n||'(anonym)');
  };
  for(const x of telling){
    const pos=start-1+x.ranges[0].startOffset,i=nr.findLastIndex(n=>n<=pos);
    const k=sted(i,x.functionName);
    if(k)kall.set(k,(kall.get(k)||0)+x.ranges[0].count);
  }
  for(const {nodes} of prover){
    const sum=new Map;
    for(const {callFrame:f,hitCount:h} of nodes){
      if(f.url!==adr||!h||!f.functionName)continue;
      const k=sted(f.lineNumber,f.functionName);
      if(k)sum.set(k,(sum.get(k)||0)+h);
    }
    for(const k of [...sum.keys(),...kall.keys()])if(!tider.has(k))tider.set(k,[]);
    for(const k of tider.keys())tider.get(k).push(sum.get(k)||0);
  }
  return new Map([...tider].map(([k,l])=>[k,[median([...l,...Array(prover.length-l.length).fill(0)]),kall.get(k)||0]]));
}

async function hoved(){
  const kilde=bygg(),b=await chromium.launch(),alle=[],profiler=[];
  try{
    console.log(os.platform(),os.arch(),os.cpus()[0].model,Math.round(os.totalmem()/1073741824)+' GiB',b.version(),process.version);
    for(const aar of [1,3,5]){
      const frø=lag(aar),runder=[],prover=[];
      console.error(aar,'år',frø.__antall,Buffer.byteLength(frø[fil]),'byte');
      for(let i=0;i<3;i++)runder.push(await runde(b,kilde,frø));
      for(let i=0;i<3;i++)prover.push(await runde(b,kilde,frø,'tid'));
      profiler.push(profil(kilde,prover,await runde(b,kilde,frø,'kall')));
      alle.push(runder[0].map(({navn},i)=>{
        if(!runder.every(r=>r[i]?.navn===navn))throw Error('Ulike rader: '+navn);
        const verdi=k=>median(runder.map(r=>r[i][k]))?.toFixed(1)??'–';
        return [navn,['tid','ny','blokk','mb'].map(verdi).join(' / ')];
      }));
    }
    console.log('Median × 3. Åpne/utføre (ms) / tegn om (ms) / blokkering inkl. lange oppgaver (ms) / JS-heap MiB');
    console.log('|Side|1 år|3 år|5 år|\n|---|---|---|---|');
    for(const [navn] of alle[0])console.log('|'+navn+'|'+alle.map(l=>l.find(x=>x[0]===navn)?.[1]??'–').join('|')+'|');
    console.log('Median egen CPU (antall treff, ca. 1 ms per treff) / kall i separat runde. Navngitte funksjoner.');
    console.log('|Sted|1 år|3 år|5 år|\n|---|---|---|---|');
    for(const [k] of [...profiler[2]].sort((a,b)=>b[1][0]-a[1][0]).slice(0,20))
      console.log('|'+k+'|'+profiler.map(p=>p.get(k)?.join(' / ')??'–').join('|')+'|');
  }finally{await b.close()}
}
hoved().catch(e=>{console.error(e);process.exitCode=1});
