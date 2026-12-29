// #255. Etter build.py: node side/nyttaar2027-test.js. Kun eksempeltall og filer i minnet.
const {les,rolig,til}=require('./testhjelp.js'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json',min=60000;
function prøve(){
  const id='c123456789abc',n='Fjell',min=60000;
  function mål(s,a,b){
    // Ett minutt mellom målingene av spillet og sangen. Samme økt og samme sang på begge sider.
    const D={};
    for(let i=a;i<=b;i++){
      const t=s+i*min;
      seen({n,u:1,b:1+60*i},t);lySett({t:'Morning',a:'Example',l:9000,p:60*i},t);
      if(!i)continue;
      const k=key(t-1),d=day(t-1),start=Math.max(s,+from(k)),sek=(start-from(k))/1000;
      d.ai=[id];d.ak={[id]:['c','Example',start,t]};
      D[k]=[[sek,(t-from(k))/1000],[(t-start)/min*100,0,0],0,0,0,start,t]
    }
    aiTaTelling({L:[{id,w:'Example',D}]});
    store.sjanger={[msAlle()[0].ar]:[Date.now(),['rock']]};
  }
  function tall(){
    const dager={};let sang=0,ai=0,tokens=0;
    for(const[k,d]of Object.entries(store.days)){
      if(d.a[n])dager[k]=[d.a[n],add(d.h),mins(dagerSiden(k),'c:Spill')];
      for(let i=2;i<d.ly?.length;i+=3)sang+=d.ly[i];
      const L=d.akt?.[id]||[];for(let i=0;i<L.length;i+=2)ai+=L[i+1]-L[i];
      tokens+=d.ax?.[id]?.[0]||0
    }
    const aar=['2026','2027'].map(y=>{const o=yData(y);return [o.sum,Math.round(add(o.S.map(x=>x.m))),add(yUker(o).map(x=>x[1]))]});
    return{aar,dager,sang,ai,tokens,m:gameSess().map(x=>x.m),år:iAar(),mandag:mandag(Date.now()),dato:key(Date.now()),timer:dagSek(0,24)/3600}
  }
  async function lagre(){
    if(!await save())throw Error('Kunne ikke lagre');
    await kopier(store,true);
    const f=DIR+KOPIER[1+new Date().getDay()];
    if(__F[f]!==__F[FILE]||!__F[f])throw Error('Feil dagskopi');
    return {filer:__F,lokalt:{...localStorage}}
  }
  function sider(){
    const feil=[],sett=[];
    function les(k){
      const t=$('head').querySelector('h1')?.textContent?.trim(),v=$('view').innerText.trim();
      if(!t||!v||/\b(NaN|Invalid Date|Infinity|undefined)\b/.test(t+v))feil.push([k,t,v.slice(0,90)]);
      sett.push(k)
    }
    for(const p of new Set([...PAGES.map(r=>r[0]),...Object.keys(V),'spill/Fjell',eoAdr(store.sess[0]),'kveld/'+key(store.sess[0].s)])){
      try{
        history.replaceState(null,'','#'+p);route();les(p);
        for(const [k]of undListe(p)){
          if(p==='challenges'&&k==='market')continue;
          DO[UNDER[p].gjor](k);route();les(p+'/'+k)
        }
      }catch(e){feil.push([p,e.message])}
    }
    history.replaceState(null,'','#oversikt');route();
    return {feil,ant:sett.length}
  }
  return {mål,tall,sider,lagre}
}
async function runde(b,sone,start,natt,ukestart,timer){
  const feil=[],kontroll=(t,v,f)=>{if(JSON.stringify(v)!==JSON.stringify(f))feil.push([t,v,f])},s=Date.parse(start),dato=start.slice(0,10);
  let p,ant=0;
  async function åpne(t,{filer,lokalt}={filer:{__own:1,[fil]:JSON.stringify({v:1,apps:{Fjell:{c:'Spill'}},days:{},sess:[],imported:true})},lokalt:{}}){
    p=await b.newPage({timezoneId:sone,reducedMotion:'reduce'});
    p.on('pageerror',e=>feil.push(['side',e.message]));
    await p.addInitScript('('+mock+')('+JSON.stringify(filer)+');Object.assign(localStorage,'+JSON.stringify(lokalt)+')');
    rolig(p);await p.clock.install({time:t});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nwindow.klar=()=>loaded;window.prøve=('+prøve.toString()+')();\n'+html.slice(sl)}):r.request().url()==='https://maya.invalid/program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.goto('https://maya.invalid/');
    if(!await til(p,()=>p.evaluate(()=>window.klar?.())))throw Error('Start');
  }
  async function sjekk(i,k,uke,vis=true){
    const T=await p.evaluate(()=>window.prøve.tall());
    const ventet={},rad=x=>[x,x,x];
    if(i)ventet[dato]=rad(natt?Math.min(30,i):i);
    if(natt&&i>30)ventet['2027-01-01']=rad(i-30);
    kontroll(k+' '+i,T,{aar:[rad(natt?Math.min(i,30):0),rad(natt?Math.max(0,i-30):i)],dager:ventet,sang:i*60,ai:i*60,tokens:i*100,m:i?[i]:[],år:k.slice(0,4),mandag:uke,dato:k,timer});
    if(vis){const S=await p.evaluate(()=>window.prøve.sider());ant+=S.ant;kontroll(k+' sider',S.feil,[])}
  }
  try{
    await åpne(s);
    let a=0,før;
    for(const i of [1,29,30,31,60]){
      const t=s+i*min,k=natt&&i>=30?'2027-01-01':dato;
      await p.clock.setSystemTime(t);await p.evaluate(x=>window.prøve.mål(...x),[s,a,i]);a=i+1;
      await sjekk(i,k,ukestart,i!==31);
      if(i===29&&natt)før=(await p.evaluate(()=>window.prøve.lagre())).filer;
      if(i===31){
        const kopi=await p.evaluate(()=>window.prøve.lagre());
        if(natt){
          // Torsdagens kopi skal ikke endres når fredag begynner.
          const f=fil.replace('data.json','data-kopi-4.json');
          if(!før[f]||før[f]!==kopi.filer[f])feil.push(['torsdagens kopi']);
        }
        await p.close();
        await åpne(t,kopi);await sjekk(i,k,ukestart,false);a=i
      }
    }
    if(natt){
      await p.evaluate(()=>window.prøve.lagre());
      await p.clock.setSystemTime(s+73*60*min);await sjekk(60,'2027-01-04','2027-01-04')
    }
    console.log(sone,dato,ant,'visninger',feil.length,'feil');if(feil.length)console.log(JSON.stringify(feil.slice(0,5)).slice(0,1600));
    return feil.length
  }finally{await p?.close()}
}
(async()=>{
  const b=await chromium.launch();
  try{
    // I ISO-uke 53 er mandagen 28. desember, også på nyttårsdagen. New York stiller klokka andre datoer.
    const R=[['Europe/Oslo','2026-12-31T23:30:00+01:00',true,'2026-12-28',24],['America/New_York','2026-12-31T23:30:00-05:00',true,'2026-12-28',24],['Asia/Kolkata','2026-12-31T23:30:00+05:30',true,'2026-12-28',24],
      ['Europe/Oslo','2027-03-28T01:30:00+01:00',false,'2027-03-22',23],['Europe/Oslo','2027-10-31T02:30:00+02:00',false,'2027-10-25',25],
      ['America/New_York','2027-03-14T01:30:00-05:00',false,'2027-03-08',23],['America/New_York','2027-11-07T01:30:00-04:00',false,'2027-11-01',25]];
    let feil=0;for(let i=0;i<R.length;i+=3)feil+=(await Promise.all(R.slice(i,i+3).map(r=>runde(b,...r)))).reduce((a,b)=>a+b);
    if(feil)process.exitCode=1
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
