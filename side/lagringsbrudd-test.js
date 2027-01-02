// #294. Kjør etter build.py. Bare oppdiktede tall og filer i minnet.
const a=require('node:assert/strict'),{les,rolig,til}=require('./testhjelp.js'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const feil=[],sjekk=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){feil.push(n);console.error('FAIL',n,e.message)}};
async function synk(kode,nett=false){
  // Samme bytt som diskkopi bruker. Ingen ekstern disk eller mapper opprettes.
  const F=new Map([['kopi','før']]),P={
    realpath:async f=>nett?'//server/share/'+f:'C:/local/'+f,open:async f=>({writeFile:async t=>F.set(f,t),sync:async()=>{throw Object.assign(Error(kode),{code:kode})},close:async()=>{}}),
    readFile:async f=>F.get(f),rename:async(f,g)=>{F.set(g,F.get(f));F.delete(f)},rm:async f=>F.delete(f)
  };
  const s=les('../program/src/kopi.js'),bytt=new Function('P','win32','let forsok=0;'+s.slice(s.indexOf('const vent='),s.indexOf('// To bestillinger'))+';return bytt')(P,true);
  if(['ENOSPC','EDQUOT','EIO','EROFS'].includes(kode)){
    await a.rejects(bytt('kopi','etter',()=>{}),new RegExp(kode));a.equal(F.get('kopi'),'før')
  }else{await bytt('kopi','etter',()=>{});a.equal(F.get('kopi'),'etter')}
  a.ok(!F.has('kopi.tmp'))
}
(async()=>{
for(const k of ['ENOSPC','EDQUOT','EIO','EROFS','EISDIR','EINVAL','ENOTSUP','EPERM','EUKJENT'])await sjekk('#272 '+k,()=>synk(k));
await sjekk('#272 nettstasjon',()=>synk('EPERM',true));
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const T=Date.parse('2027-01-08T12:00:00+01:00'),fil='~/AppData/Local/AltMulig/app/data.json';
const data=m=>({v:1,imported:true,apps:{Test:{c:'Spill'}},days:{'2027-01-01':{a:{Test:m},h:[m,...Array(23).fill(0)],ai:[],t:{Test:{0:m}}}},sess:[]});
const b=await chromium.launch();
const p=await b.newPage({timezoneId:'Europe/Oslo'});
await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:JSON.stringify(data(20))})+')');
rolig(p);await p.clock.install({time:T});
await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nwindow.klar=()=>loaded;window.prove=('+rigg.toString()+');\n'+html.slice(sl)}):r.abort());
function rigg(){
  const F=window.__F,fs=desk.fs,original={...fs},undo=DIR+FOER,kopi=DIR+KOPIER[0],min=d=>d?.days?.['2027-01-01']?.a?.Test;
  const les=f=>min(JSON.parse(F[f])),rydd=()=>{for(const f in F)if(f.startsWith(DIR+'/data-'))delete F[f]};
  window.sak=async function(n,d){
    Object.assign(fs,original);await saving;rydd();
    if(n.startsWith?.('332 ')){
      const nå=Date.now,vent=window.setTimeout,god=JSON.stringify({...d,market:[[nå(),'Test',3,20]]}),skade=n.includes('skadet');
      let tid=nå(),klokke,låst=true,flyttet='',lest=0;
      F[FILE]=JSON.stringify({...d,market:skade?7:[]});F[kopi]=god;
      fs.readFile=async(f,...a)=>{if(f===kopi){lest++;if(låst)throw Error('EBUSY: kopi')}return original.readFile(f,...a)};
      fs.rename=async(f,g)=>{if(f===kopi){if(n==='332 navnefeil')throw Error('EBUSY: rename');flyttet=g;låst=false}return original.rename(f,g)};
      Date.now=()=>tid;
      window.setTimeout=(f,t,...a)=>t===36e5?(klokke=f,-1):vent(f,t,...a);
      const start=async()=>{loaded=false;lesFeil=6;kopiert='';klokke=null;await load();await saving};
      const time=async()=>{tid+=36e5;const f=klokke;klokke=null;if(!f)throw Error('ingen ny kontroll');await f();await saving};
      try{
        await start();if(!loaded||F[kopi]!==god)return false;
        if(n==='332 frisk'||n==='332 skadet'){
          store.days['2027-01-01'].a.Test=42;
          const før=lest;await time();if(lest===før||F[kopi]!==god)return false;
          låst=false;await time();
          return [store,JSON.parse(F[FILE]),JSON.parse(F[kopi])].every(x=>min(x)===42&&Array.isArray(x.market)&&x.market.length===+skade)
        }
        await start();if(F[kopi]!==god||flyttet)return false;
        if(n==='332 skadet ved ny start'){
          låst=false;await start();
          return [store,JSON.parse(F[FILE]),JSON.parse(F[kopi])].every(x=>x.market?.length===1)
        }
        if(n==='332 brutt'){
          låst=false;await start();const frisk=F[kopi];låst=true;await start();await start();
          return !flyttet&&frisk!==god&&F[kopi]===frisk
        }
        store.days['2027-01-01'].a.Test=42;await save();await start();
        if(n==='332 navnefeil'){await save();return F[kopi]===god&&kopier.venter}
        return !!flyttet&&F[flyttet]===god&&les(kopi)===42
      }finally{Date.now=nå;window.setTimeout=vent;Object.assign(fs,original)}
    }
    if(n==='felt kort lås'||n==='felt lang lås'){
      loaded=false;lesFeil=0;kopiert='';
      const lang=n==='felt lang lås',market=[[Date.now()-864e5,'Test',3,20]],god=JSON.stringify({...d,market}),skadet=JSON.stringify({...d,market:7});
      F[FILE]=skadet;F[kopi]=god;
      let låst=true,antall=0;
      fs.readFile=async(f,...a)=>{
        if(f===kopi&&låst){antall++;låst=lang;throw Error('EBUSY: kopi')}
        return original.readFile(f,...a)
      };
      for(;lesFeil<(lang?6:1);lesFeil++){
        try{await load();throw Error('startet før kopien var kontrollert, market='+JSON.stringify(JSON.parse(F[kopi]).market))}
        catch(e){if(!/EBUSY/.test(e.message))throw e}
        if(loaded||F[FILE]!==skadet||F[kopi]!==god)return false
      }
      await load();await saving;
      if(!loaded||min(store)!==20||les(kopi)!==20)return false;
      if(!lang)return antall===1&&[store,JSON.parse(F[kopi])].every(x=>JSON.stringify(x.market)===JSON.stringify(market));
      if(F[kopi]!==god)return false;
      låst=false;await save();await kopier(store,true);
      return F[kopi]===god||JSON.stringify(JSON.parse(F[kopi]).market)===JSON.stringify(market)
    }
    if(n==='skadet fil'||n==='skadet dag'){
      loaded=false;lesFeil=0;
      const skadet=n==='skadet fil'?'{"days":':JSON.stringify({...d,days:{'2027-01-01':null}});
      F[FILE]=skadet;F[kopi]='!EBUSY';
      let antall=0;
      fs.copyFile=async(f,g)=>{if(g.startsWith(DIR+'/data-skadet-'))antall++;return original.copyFile(f,g)};
      for(;lesFeil<3;lesFeil++){
        try{await load();return false}catch(e){if(!/EBUSY/.test(e.message))throw e}
        if(loaded||F[FILE]!==skadet)return false
      }
      F[kopi]=JSON.stringify(d);await load();await saving;
      const filer=Object.keys(F).filter(f=>f.startsWith(DIR+'/data-skadet-'));
      if(antall!==1)throw Error(antall+' skadekopier, ventet én');
      return loaded&&min(store)===20&&filer.length===1&&F[filer[0]]===skadet
    }
    if(['A','B','C','låst','ingen','angre'].includes(n)){
      loaded=false;lesFeil=0;
      const frisk=JSON.stringify(d),skadet='{"days":',feil='!EIO: i/o error, read';
      F[FILE]=n==='A'||n==='angre'?frisk:n==='B'?feil:skadet;
      F[kopi]=n==='A'||n==='ingen'?feil:n==='låst'?'!EBUSY':frisk;
      if(n==='B'||n==='C')F[DIR+KOPIER[4]]=feil;
      if(n==='B'){await lesHjelp();const ok=$('dlg').open&&!!$('lsk');$('dlg').close();return ok}
      if(n==='angre'){F[DIR+foerNy]='!EBUSY';F[FILE]=JSON.stringify({...d,tilbakeNr:1})}
      if(n==='A'||n==='C'||n==='låst'||n==='ingen'){
        for(;lesFeil<(n==='låst'?2:6);lesFeil++){
          try{await load();return false}catch(e){if(!/EIO|EBUSY/.test(e.message))throw e}
          if(loaded||F[FILE]!==(n==='A'?frisk:skadet))return false
        }
        if(n==='låst')F[kopi]=frisk;
        if(n==='ingen')try{await load();return false}catch(e){return !loaded&&F[FILE]===skadet&&F[kopi]===feil}
      }
      await load();await saving;
      if(n==='angre'){F[DIR+foerNy]=frisk;await save();return loaded&&F[undo]===frisk}
      return loaded&&min(store)===20&&(n!=='A'||F[kopi]===feil)
    }
    if([269,'EPERM','EACCES',273].includes(n)){
      const f='data-for-skall-1.0.0.json';
      fs.readFile=async(navn,...a)=>navn==='kopiutgaver:'?JSON.stringify([f]):original.readFile(navn,...a);
      F[FILE]='{"days":';F[n===273?DIR+'/'+f:kopi]=n===273?JSON.stringify(d):'!'+(n===269?'EBUSY':n);loaded=false;
      try{await load()}catch(e){if(!/EBUSY|EPERM|EACCES/.test(e.message))throw e}
      await saving;if(n===273)return min(store);
      if(loaded||F[FILE]!=='{"days":')return false;
      F[kopi]=JSON.stringify(d);await load();await saving;return les(FILE)===20
    }
    F[FILE]=JSON.stringify(store=d);loaded=true;kopiert='';
    if(n===271||n==='avkortet kopi'){
      const dag=DIR+KOPIER[1+new Date().getDay()];
      fs.rename=async(f,g)=>{
        if(g===dag&&n===271)throw Error('ENOSPC');
        await original.rename(f,g);if(g===dag)F[g]=F[g].slice(0,5)
      };
      await kopier(d);if(kopiert)return false;
      fs.rename=original.rename;await kopier(d);return !!kopiert&&les(dag)===20
    }
    const gaa=m=>gaaTilbake({f:'valgt',dag:'2027-01-01',d:{...d,days:{'2027-01-01':{...d.days['2027-01-01'],a:{Test:m}}}}});
    if(n==='brudd'){
      // Ta vare på diskbildet etter hvert trinn. Start lesingen på nytt fra hvert bilde uten resten av transaksjonen.
      const bilder=[];
      F[undo]=JSON.stringify({...d,days:{}});let start=false,slutt=false;
      for(const navn of ['writeFile','copyFile','rename','readFile'])fs[navn]=async(...a)=>{
        const v=await original[navn](...a);
        if(navn==='writeFile'&&a[0]===FILE+'.tmp'&&JSON.parse(a[1]).tilbake)start=true;
        if(start&&!slutt)bilder.push({...F});
        if(navn==='rename'&&a[1]===undo)slutt=true;
        return v
      };
      await gaa(10);await saving;Object.assign(fs,original);
      if(!slutt||bilder.length<4)throw Error('Prøven traff ikke hele tilbakeføringen');
      for(const [i,bilde] of bilder.entries()){
        rydd();Object.assign(F,bilde);loaded=false;
        const etter=les(FILE)===10;
        await load();await saving;
        if(les(FILE)!==(etter?10:20)||les(undo)!==(etter?20:undefined))throw Error('Feil innhold etter trinn '+(i+1))
      }
      return true
    }
    if(n==='halv'){
      F[undo]=JSON.stringify({...d,days:{}});const før=F[undo];
      let traff=false;
      fs.writeFile=async(f,t,...a)=>{
        if(f===FILE+'.tmp'&&JSON.parse(t).tilbake){t=t.slice(0,t.length>>1);traff=true}
        return original.writeFile(f,t,...a)
      };
      await gaa(10);await saving;return traff&&F[undo]===før&&les(FILE)===20
    }
    if(n==='eldre'){
      F[kopi]=JSON.stringify({...d,tilbake:2});F[DIR+KOPIER[1]]=JSON.stringify({...d,tilbake:1});
      return (await finnKopi())?.d.tilbake
    }
    if(n===268){
      F[undo]=JSON.stringify({...d,days:{}});const før=F[undo];
      fs.writeFile=async(f,t,...a)=>{if(f===FILE+'.tmp'&&JSON.parse(t).tilbake)throw Error('ENOSPC');await original.writeFile(f,t,...a)};
      await gaa(10);await saving;return F[undo]===før&&les(FILE)===20
    }
    if(n===270){
      const nå=Date.now;try{
        await gaa(15);await saving;const en=F[FILE];
        Date.now=()=>nå()-864e5;await gaa(10);await saving;const to=F[FILE];
        rydd();F[kopi]=en;F[DIR+KOPIER[1]]=to;return min((await finnKopi())?.d)
      }finally{Date.now=nå}
    }
  }
}
try{
  await p.goto('https://maya.invalid/');a.ok(await til(p,()=>p.evaluate(()=>window.klar?.())));await p.evaluate(()=>window.prove());
  for(const n of ['A','B','C','låst','ingen','angre','skadet fil','skadet dag','felt kort lås','felt lang lås'])await sjekk('#297 '+n,async()=>a.equal(await p.evaluate(x=>window.sak(...x),[n,data(20)]),true));
  for(const [n,v] of [[269,true],['EPERM',true],['EACCES',true],[268,true],[270,10],[271,true],['avkortet kopi',true],[273,20],['eldre',2],['halv',true],['brudd',true]])await sjekk('#'+n,async()=>a.equal(await p.evaluate(x=>window.sak(...x),[n,data(20)]),v))
  for(const n of ['frisk','skadet','tre','brutt','navnefeil','skadet ved ny start'])await sjekk('#332 '+n,async()=>a.equal(await p.evaluate(x=>window.sak(...x),['332 '+n,data(20)]),true));
}finally{await b.close()}
if(feil.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
