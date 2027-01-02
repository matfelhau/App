{
// Bildet av en artist som var på vei da alt ble slettet, kommer ikke tilbake i minnet eller i køen (#383).
const a=require('node:assert/strict'),L=require('node:fs').readFileSync(__dirname+'/artbilde.js','utf8').split(/\r?\n/),
  ta=(fra,til)=>{const i=L.findIndex(l=>l.startsWith(fra)),j=til?L.findIndex((l,n)=>n>i&&l===til):i;a.ok(i>=0&&j>=i,fra);return L.slice(i,j+1).join('\n')};
(async()=>{
  for(const slett of [false,true]){
    let slipp;const desk={fs:{readFile:()=>new Promise(r=>slipp=()=>r('{"v":2,"n":"ArtistTest"}')),writeFile:async()=>{}}},M=()=>new Map;
    const A=new Function('desk','bildeSnart','artLeser','page','ARTB','ARTKO','ARTFEIL','ALBFEIL','OMSFEIL','ALBUM','ALBKO','FOTO','KOPI',
      ta('let artRunde=')+'\n'+ta('async function artLes(','}')+'\n'+ta('const artFra=')+'\n'+ta('const artGlem=')+'\nreturn{artFra,artGlem,ARTB,ARTKO}')(desk,()=>{},new Set,'',M(),[],M(),M(),M(),M(),[],M(),M());
    const p=A.artFra('id1');if(slett)A.artGlem();slipp();await p;
    a.deepEqual([A.ARTB.size,A.ARTKO],slett?[0,[]]:[1,['id1']],'slettet '+slett)
  }
  console.log('OK: artisten blir borte etter sletting')
})().catch(e=>{console.error(e);process.exitCode=1});
}
{
// Ikonet til et spill som var på vei da alt ble slettet: navnet på spillet skal ikke tilbake i lageret på PC-en.
const a=require('node:assert/strict'),kode=require('node:fs').readFileSync(__dirname+'/ikonlager.js','utf8');
(async()=>{
  for(const slett of [false,true])for(const svar of ['','data:image/png;base64,AAAA']){
    const L={},tid=[],lager={getItem:k=>L[k]??null,setItem:(k,v)=>L[k]=v},ICO=new Map;let slipp;
    const A=new Function('ICO','localStorage','setTimeout','clearTimeout','Image','playing','bilIkoner','medBuf','soft',kode+'\nreturn{ikKilde,ikTom}')(ICO,lager,f=>tid.push(f),()=>{},class{async decode(){}},()=>false,()=>{},()=>{},()=>{});
    A.ikKilde('startikon:GammeltSpill',()=>new Promise(r=>slipp=()=>r(svar)));if(slett)A.ikTom();slipp();await new Promise(r=>setTimeout(r,5));for(const f of tid.splice(0))f();
    a.equal(JSON.stringify(L).includes('GammeltSpill'),!slett,'ikonet, slettet '+slett+' svar '+svar);a.equal(ICO.get('startikon:GammeltSpill'),svar,'ikonet vises fortsatt i vinduet')
  }
  console.log('OK: ikonet kommer ikke tilbake i lageret etter sletting')
})().catch(e=>{console.error(e);process.exitCode=1});
}
{
// Gamle svar skal ikke endre filen som er hentet inn mens forespørselen ventet.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const fn=(n,f)=>{const s=les(n),i=s.indexOf('async function '+f+'(');return s.slice(i,s.indexOf('\n}',i)+2)};
const lag=new Function('bytt',`
 const ny=()=>({slipp:[{s:'123',d:'2029'}],slippnei:['123'],aigrense:{c:1},mcokt:[1]});
 let store=ny(),slippProvd=0,dirty=false,vareGaar=false,agHenter=false,agT=0,agTomt=0,mcLeser=false,mcFeil=false;
 const spill={s:'123',n:'Spill',d:'2030'},own=true,loaded=true,demo=false,DOGN=1,DATO=/^20/,mcPaa=true,MC={},AGN={c:1},agSt={},agH={};
 const desk={fs:{readFile:async k=>{if(bytt)store=ny();return JSON.stringify(k==='aigrense:'?{c:{st:'ut'}}:k.startsWith('steamvare:')?{gb:4}:k==='grokfunn:'?{F:[{slag:'event',i:'e-1'}]}:[spill])}}};
 const tom=()=>{},save=tom,soft=tom,sistGjem=tom,say=tom,venterPåFil=()=>false,bibliotek=()=>[],playing=venterPåFil,hentSteamliste=tom,erUte=venterPåFil,setTimeout=tom,has=Object.hasOwn,steamId=x=>x.id,agTegn=tom,agVarsle=tom,mcApent=venterPåFil;
 const leggSlipp=x=>{store.slipp.push(x);store.slippnei=[]},slippFlytt=(x,d)=>x.d=d,mcInn=()=>store.mcokt.push(2),gnEr=()=>true,loggObj=x=>!!x;let GN=[],GNAT=0;const kgvHent=tom;
 ${/^async function gnInn.*$/m.exec(les('groknytt'))[0]}
 ${/^function gnForste.*$/m.exec(les('groknytt'))[0]}
 ${/^const alderNaa=.*$/m.exec(les('feil'))[0]}
 ${les('slippdra').split('const sdBort')[0]}
 ${fn('slipp','hentSlipp')}
 ${fn('kolater','hentVare')}
 ${fn('aigrense','agHent')}
 ${fn('verdener','mcLes')}
 return {ny,les:()=>store,prøver:[()=>sdHent('https://store.steampowered.com/app/123'),hentSlipp,()=>hentVare([{id:'123'}]),()=>agHent(true),mcLes,()=>gnInn()]}
`);
(async()=>{
 for(const bytt of [false,true])for(let i=0;i<6;i++){
   const p=lag(bytt);await p.prøver[i]();a[bytt?'deepEqual':'notDeepEqual'](p.les(),p.ny(),'prøve '+i+' bytte '+bytt)
 }
 console.log('OK: Steam, størrelser, grenser og verdener med og uten filbytte')
})().catch(e=>{console.error(e);process.exitCode=1});
}
// Kjør etter build.py. Bruk bare test.js sitt filsystem, også etter omstart.
const {chromium}=require('playwright'),a=require('node:assert/strict'),les=n=>require('fs').readFileSync(__dirname+'/'+n,'utf8');
const mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),html=les('index.html'),i=html.lastIndexOf('</script>');
const url=require('url').pathToFileURL(__dirname+'/index.html').href,F='~/AppData/Local/AltMulig/app/data.json',P=F.replace('data.json','prestasjoner.json'),K='steam:123567';
const M=P.replace('prestasjoner','verdener');
const data={v:1,imported:true,theme:'dark',days:{'2026-12-30':{a:{GammeltSpill:15},h:[15,...Array(23).fill(0)],ai:[]}},apps:{GammeltSpill:{c:'Spill'}},sess:[]};
function heng(mål){
  const bruk=claude.use,før=window.fetch;
  window.kall=new Map;window.viser='';
  async function svar(k,f){
    if(!kall.has(k))kall.set(k,viser);
    const r=await f().then(v=>({v}),e=>({e}));
    if(k===mål&&!window.slipp)await new Promise(ja=>window.slipp=ja);
    if(r.e)throw r.e;return r.v
  }
  claude.use=async(...x)=>{
    const d=await bruk(...x);if(!d.fs)return d;
    const fs={...d.fs};
    // test.js registrerer bare kommandoen. Etterlign sletting av lokale kopier i core.js.
    fs.writeFile=async(k,...x)=>{
      const r=await d.fs.writeFile(k,...x);
      if(k==='steamnokkel:'&&!x[0])__F['steamauto:']=__F['steamnokkel:']='';
      if(k==='minecraft:'&&!x[0])__F['minecraft:paa']='';
      if(k==='slett-kopier:')for(const f of Object.keys(__F))if(/\/data-(for-|kopi|skadet-|ulest-).*\.json$/.test(f))delete __F[f];
      return r
    };
    for(const n of ['readFile','readdir','stat','lstat','access'])if(fs[n])fs[n]=(...v)=>svar(n+' '+v[0],()=>d.fs[n](...v));
    return{...d,fs}
  };
  window.fetch=(u,...x)=>svar('fetch '+u,()=>før(u,...x));
}
function bilder(){
  const png=w=>{const c=document.createElement('canvas');c.width=w;c.height=1;return c.toDataURL()};
  const k='steam:123567';
  window.holdBilde=()=>E('bilde')(k,()=>new Promise(r=>window.gammelt=()=>r(png(9))));
  window.nyttBilde=()=>{E('BIL').delete(k);E('bilde')(k,()=>png(5))};
  window.bredde=async()=>{await E('bilSkriv()');const d=await E('bilAapne()'),r=await E('bilSpor')(d.transaction('b').objectStore('b').get(k));return [E('BIL').get(k)?.width||0,!!r]}
}
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{
    async function prøve(mål='',modus='slett',side=''){
      const c=await b.newContext({timezoneId:'Europe/Oslo'}),p=await c.newPage(),e=s=>p.evaluate(s=>E(s),s);
      let filer={__own:true,[F]:JSON.stringify(data)},omstart=false;
      if(mål==='readFile '+P)filer[P]=JSON.stringify({spill:{123:{p:[['Badger',10]],t:1}}});
      if(mål==='readFile '+M)filer[M]='{"mapper":{"Badger":1},"t":25}';
      if(mål==='readFile minecraft:paa')filer['minecraft:paa']='1';
      if(mål==='readFile steamnokkel:')filer['steamnokkel:']='1';
      if(mål==='readFile steamauto:')filer['steamauto:']='1';
      p.on('pageerror',x=>{console.log('sidefeil',x.message);feil.push([mål,x.message])});p.setDefaultTimeout(30000);
      await p.route('**/*',r=>r.request().url()!==url?r.request().url().startsWith('file:')?r.continue():r.abort():r.fulfill({contentType:'text/html;charset=utf-8',body:'<!DOCTYPE html><script>('+mock+')('+JSON.stringify(filer)+');('+heng+')('+JSON.stringify(omstart?'':mål)+');('+bilder+')()</script>'+html.slice(0,i)+
        ';window.E=s=>eval(s);window.testTegning=0;const visTest=V.spill;V.spill=(...x)=>{if(new Error().stack.includes("prLes"))testTegning=new Error().stack;return visTest(...x)};'+html.slice(i)}));
      try{
        await p.goto(url+'#spill',{waitUntil:'domcontentloaded'});
        const vent=()=>p.waitForFunction(()=>window.E?.('loaded&&!starting'),null,{timeout:30000});
        await p.waitForFunction(()=>window.slipp||window.E?.('loaded&&!starting'));
        if(!await e('loaded&&!starting')){
          try{await p.waitForFunction(()=>E('loaded&&!starting'),null,{timeout:500})}
          catch{await e('slipp()');await vent();return 'oppstartsvent'}
        }
        const sider=mål?(side?[side]:[]):await e('Object.keys(V).filter(n=>!["oversikt","veien","okter","events","next","challenges"].includes(n))');
        for(const n of sider)await p.evaluate(n=>{window.viser=n;history.replaceState(null,'','#'+n);E('route()')},n);
        await e("window.viser=''");
        await e('void mcLast()');await e('void gnLes()');await p.waitForTimeout(100);
        if(!mål){if(await e('testTegning'))feil.push(['#372','ekstra tegning']);return await e('[...kall]')}
        if(mål==='bilde')await e('holdBilde()');
        else if(!await p.waitForFunction(()=>window.slipp,null,{timeout:20000}).then(()=>1,()=>0))throw Error('Kallet ble ikke gjentatt på '+side);
        await e('saving');
        if(modus==='omvendt'){
          if(mål==='bilde'){await e('nyttBilde()');await p.waitForFunction(()=>E('BIL').get('steam:123567')?.width===5)}
          else if(mål==='readFile '+M)await e('MC=null;mcLaster=false;__F[MCFIL()]=JSON.stringify({t:27});mcLast()');
          else await e('PR=null;prLeser=false;__F[PRFIL()]=JSON.stringify({spill:{123:{p:[["Ny",20]],t:2}}});prLes()')
        }else await e('DO.wipeyes()');
        await e(mål==='bilde'?'gammelt()':'slipp()');
        await p.waitForTimeout(220);
        const sjekk=async()=>{
          await e('Promise.all([saving,prFilKo,mcFilKo,bilKlar])');
          const sv=await e('JSON.stringify([PR,MC,store,{...localStorage},__F])');
          if(modus==='omvendt'){
            if(mål==='bilde')a.deepEqual(await e('bredde()'),[omstart?0:5,true]);
            else if(mål==='readFile '+M){if(omstart)await e('mcLast()');a.equal(await e('MC.t'),27)}
            else a.equal(await e('PR[123]?.p[0]?.[0]'),'Ny')
          }else{
            a.ok(!/GammeltSpill|Badger/.test(sv),'gammelt innhold tilbake '+sv.match(/.{0,30}(GammeltSpill|Badger).{0,10}/)?.[0]);
            a.equal(await e('store.theme'),data.theme);a.equal(await e('prPaa||mcPaa||!!harNokkel'),false);
            a.deepEqual(await e('bredde()'),[0,false])
          }
        };
        await sjekk();filer=await e('__F');omstart=true;await p.reload();await vent();await p.waitForTimeout(100);await sjekk();return 'prøvd'
      }finally{await c.close()}
    }
    const L=await prøve();console.log(L.length);
    const kø=[['bilde'],...L].map(([n,side])=>[n,'slett',side]);
    for(const n of ['bilde','readFile '+P,'readFile '+M])kø.push([n,'omvendt']);
    // Tre vinduer ved siden av hverandre. Ventingen er romslig, så en travel maskin ikke gir rødt.
    await Promise.all([0,1,2].map(async()=>{for(let q;q=kø.shift();){const [n,m,side]=q;
      try{console.log(n,m,await prøve(n,m,side))}catch(x){feil.push([n,m,x.message.slice(0,180)])}
    }}));
    console.log(feil);a.equal(feil.length,0)
  }finally{await b.close()}
})()
