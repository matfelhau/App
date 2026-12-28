// node side/aarsbrudd-test.js etter build.py. Hele året i én fane, med filene i minnet.
const fs=require('node:fs'),les=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
async function runde(){
  const D=Date,min=60000,tid=(i,h,m=0)=>+new D(2026,11,20+i,h,m);
  let nå=tid(0,12),frø=117,dag=0,brudd='',av=false,små=0,hele=0,start=0,navn='Dal',timer=0;
  globalThis.Date=class extends D{constructor(...a){super(...(a.length?a:[nå]))}static now(){return nå}};
  const velg=n=>(frø=(Math.imul(frø,1664525)+1013904223)>>>8)%n;
  const lik=(t,v,f)=>{if(v!==f)throw Error('Dag '+dag+' '+t+': '+v+', ventet '+f)};
  const skriv=desk.fs.writeFile,bytt=desk.fs.rename;
  // Etter første avbrudd er også reserveveien og alle navnebytter blokkert.
  desk.fs.writeFile=async(f,t,...a)=>{
    if(av)throw Error('Strømbrudd');
    if(f==='slett-kopier:')for(const k of KOPIER)delete __F[DIR+k];
    if(brudd&&f===brudd+'.tmp'&&t){
      await skriv(f,t.slice(0,1+velg(t.length-1)),...a);
      av=true;throw Error('Strømbrudd')
    }
    return skriv(f,t,...a)
  };
  desk.fs.rename=async(...a)=>{if(av)throw Error('Strømbrudd');return bytt(...a)};
  async function omstart(){
    loaded=false;store=fresh();forrige=lySist=null;lyApp={};last=0;
    await load();await saving;lik('lastet',loaded,true)
  }
  async function lagre(s){lik('lagret',await save(s),true)}
  const spill=new Map;
  function sjekk(t){
    let sek=0,tokens=0,ai=0;
    const sum=new Map;
    for(const d of Object.values(store.days)){
      for(const [n,m] of Object.entries(d.a))sum.set(n,(sum.get(n)||0)+m);
      for(let i=2;i<d.ly?.length;i+=3)sek+=d.ly[i];
      for(const x of Object.values(d.ax||{}))tokens+=x[0];
      for(const x of Object.values(d.akt||{}))for(let i=0;i<x.length;i+=2)ai+=x[i+1]-x[i]
    }
    lik(t+' sangliste',store.lytt?.length||0,dag-start+1);
    lik(t+' spill',sum.size,spill.size);
    for(const [n,m] of spill)lik(t+' '+n,sum.get(n),m);
    lik(t+' økter',add(store.sess.map(x=>x.m)),add([...spill.values()]));
    lik(t+' manuelt',add(Object.values(store.foer||{})),timer);
    const dager=dag-start+1;
    lik(t+' musikk',sek,180*dager);lik(t+' tokens',tokens,300*dager);lik(t+' AI',ai,180*dager)
  }
  for(;dag<400;dag++){
    nå=tid(dag,12);last=0;
    const n=dag%2?'Fjell':navn,k=key(nå),id='c'+(dag+1).toString(16).padStart(12,'0'),s=nå,b=(s-from(k))/1000;
    const logg=(m,kuttet=false)=>({id,kuttet,w:'Eksempel',D:{[k]:[[b,b+m*60],[m*100,0,0],0,0,0,s,s+m*min]}});
    const sang=p=>lySett({t:'Melodi '+dag,a:'Artist',l:300,p});
    let v=1;const mål=()=>seen({n,u:1,b:v});
    store.apps[n]={c:'Spill'};mål();sang(0);
    const d=day(s);d.ak={[id]:['c','Eksempel',s,s+3*min]};d.ai=[id];
    await lagre();
    for(let i=1;i<=3;i++){
      nå+=min;v+=60;mål();sang(i*60);
      if(i===3){
        const L=[logg(3),logg(1,true),logg(2),logg(3,true)];
        while(L.length)aiTaTelling({L:L.splice(velg(L.length),1)})
      }
      await lagre('minutt')
    }
    // Flytt klokka uten at det går målt tid. Mål så ett minutt på hvert sted.
    if(dag%9===1){
      for(const h of [1,-1,24,-24]){
        nå+=h*60*min;if(h<0)mål();nå+=min;v+=60;mål();await lagre('minutt')
      }
      await lagre()
    }
    spill.set(n,(spill.get(n)||0)+(dag%9===1?7:3));
    const gammel=dag-start>7&&dag%5===0,ny='Dal '+dag;
    function endre(){
      if(dag%3===0)mkSplitt(()=>flyttSpill(store,navn,ny));
      else if(dag%3===1){mkSplitt(()=>slettMaalt(store,[navn]));store.tilbake=nå}
      else store.foer={...store.foer,Fjell:dag}
    }
    // Den gamle redigeringen skal enten være helt med eller helt borte.
    if(gammel)endre();
    nå+=min;v+=60;mål();
    brudd=gammel||dag%2?FILE:litenFil();
    if(brudd===FILE){kopiT=0;hele++}else små++;
    lik('avbrutt '+brudd,await save('minutt'),false);lik('strømmen gikk',av,true);
    av=false;brudd='';await omstart();sjekk('etter brudd');
    if(gammel){
      endre();
      if(dag%3===0){spill.set(ny,spill.get(navn));spill.delete(navn);navn=ny}
      else if(dag%3===1)spill.delete(navn);
      else timer=dag
    }
    await lagre();await kopier(store,true);
    const f=DIR+KOPIER[1+new Date().getDay()];
    lik('dagskopi',__F[f]===__F[FILE],true);__F[FILE]=__F[f];
    await omstart();sjekk('fra kopi');
    if(dag===199){
      await lagre();nå+=min;await lagre('minutt');lik('før sletting',!!__F[litenFil()],true);await DO.wipeyes();
      spill.clear();timer=0;start=dag+1;navn='Kyst';
      await omstart();aiTaTelling({L:[logg(3)]});sjekk('slettet');
      lik('minuttfil',!!__F[litenFil()],false);lik('eldre AI',!!store.aifor,false)
    }
  }
  return {små,hele}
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

    console.log('400 dager, '+(Date.now()-start)/1000+' s',ant)
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
