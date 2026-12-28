// node side/aarsrunde-test.js etter build.py. Hele året i én fane, med filene i minnet.
const fs=require('node:fs'),les=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
async function runde(){
  const D=Date,min=60000,tid=(i,h,m=0)=>+new D(2026,11,20+i,h,m);
  let våken=1,nå=tid(0,0),frø=20261220,dag=0,handling='',natt='',navn=['Fjell','Dal','Hav','Sol'];
  globalThis.Date=class extends D{constructor(...a){super(...(a.length?a:[nå]))}static now(){return nå}};
  const velg=n=>((frø=(Math.imul(frø,1664525)+1013904223)>>>8)%n);
  // Fasiten kjenner bare antall spilte minutter, navn og type. Ingen lesing av lagrede tall.
  const iDag=new Map,tidbok=new Map,annet=new Set,ant={};
  function gjør(t){handling=t;ant[t]=(ant[t]||0)+1}
  function lik(t,v,f){if(!Number.isFinite(v)||Math.abs(v-f)>1e-5)throw Error(t+': '+v+' min, ventet '+f)}
  function sjekk(){
    const fra=dag+Number(nå>=tid(dag+1,0));let sum=0;
    for(const [n,m] of tidbok)if(!annet.has(n))sum+=m;
    let i=0;
    for(const [n,m] of iDag)if(!annet.has(n))i+=m;
    lik('Overview, dagen',mins(fra-dag,'c:Spill'),i);
    lik('PC time, dagen',group(fra-dag,fra-dag,'','c').get('Spill')||0,i);
    lik('Overview',span(fra,0,'c:Spill'),sum);
    lik('Sessions',add(gameSess().map(x=>x.m)),sum);
    lik('PC time',group(fra,0,'','c').get('Spill')||0,sum);
    lik('Library',add(bibLag().map(x=>x.min)),sum);
    lik('Cards',add(samling().map(x=>x.m)),sum)
  }
  function spill(n,start,m,fortsett=false){
    nå=start;
    if(!fortsett){seen({n:'idle'});last=0;seen({n,u:1,b:våken})}
    for(let i=0;i<m;){våken+=Math.min(m-i,5)*60;i=Math.min(m,i+5);nå=start+i*min;seen({n,u:1,b:våken})}
    iDag.set(n,(iDag.get(n)||0)+m);tidbok.set(n,(tidbok.get(n)||0)+m)
  }
  try{
    for(;dag<400;dag++){
      iDag.clear();
      if(natt){gjør('etter midnatt');spill(natt,tid(dag,0),5,true);natt='';sjekk()}
      const j=velg(navn.length),n=navn[j],skift=new D(tid(dag,0)).getTimezoneOffset()!==new D(tid(dag,8)).getTimezoneOffset();
      gjør(skift?'klokkestilling':'spill');
      spill(n,tid(dag,skift?1:9,skift?50:0),skift?90:5+velg(100));sjekk();
      nå=tid(dag,18);
      switch(velg(9)){
        case 0:{
          gjør('nytt navn');const nytt='Fjord '+dag;
          flyttSpill(store,n,nytt);navn[j]=nytt;iDag.set(nytt,iDag.get(n));iDag.delete(n);tidbok.set(nytt,tidbok.get(n));tidbok.delete(n);break
        }
        case 1:{
          gjør('sletting');const m=tidbok.get(n),i=iDag.get(n);await slettNoe([n]);iDag.delete(n);tidbok.delete(n);sjekk();
          gjør('Undo');await $('slu').onclick();iDag.set(n,i);tidbok.set(n,m);break
        }
        case 2:{
          gjør('bytte av type');settType(n,'Video');await saving;annet.add(n);sjekk();
          gjør('tilbake til spill');settType(n,'Spill');await saving;annet.delete(n);break
        }
        case 3:{
          gjør('låst fil');globalThis.__lås=true;
          try{if(await save())throw Error('lagret på låst fil')}finally{globalThis.__lås=false}
          sjekk();gjør('ny lagring');if(!await save())throw Error('lagret ikke etter låsing');break
        }
        case 4:{
          gjør('omstart');if(!await save())throw Error('lagret ikke før omstart');
          last=0;forrige=null;cur=null;loaded=false;await load();await saving;
          if(!loaded)throw Error('leste ikke filen');break
        }
        case 5:{
          gjør('dvale');spill(n,nå+3*36e5,10,true);break
        }
        case 6:if(dag<399){gjør('over midnatt');natt=n;spill(n,tid(dag,23,55),5)}break;
        default:gjør('ny økt');spill(navn[velg(navn.length)],nå,10+velg(40))
      }
      sjekk()
    }
    for(const t of ['omstart','låst fil','etter midnatt','dvale','nytt navn','sletting','Undo','bytte av type'])if(!ant[t])throw Error('Mangler '+t);
    if(ant.klokkestilling!==2)throw Error('Ventet to klokkeskift');
    return ant
  }catch(e){throw Error('Dag '+(dag+1)+' ('+new D(tid(dag,12)).toISOString().slice(0,10)+'), '+handling+': '+e.stack)}
}
(async()=>{
  const start=Date.now(),b=await require(process.env.PLAYWRIGHT||'playwright').chromium.launch();
  try{
    const p=await b.newPage({timezoneId:'Europe/Oslo'});
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/data.json':JSON.stringify({v:1,days:{},sess:[],apps:{},imported:true})})+')');
    await p.clock.install({time:new Date('2026-12-19T22:59:00Z')});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nglobalThis.klar=()=>loaded;globalThis.runde='+runde.toString()+';\n'+html.slice(sl)}):r.abort());
    await p.goto('https://maya.invalid/',{timeout:90000});await p.waitForFunction(()=>globalThis.klar?.());
    await p.clock.pauseAt(new Date('2026-12-19T23:00:00Z'));
    const ant=await p.evaluate(()=>globalThis.runde());
    if(Date.now()-start>=300000)throw Error('Årsrunden tok fem minutter eller mer');
    console.log('400 dager, '+(Date.now()-start)/1000+' s',ant)
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
