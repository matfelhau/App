// Kjør etter build.py: node side/tilfeldig-test.js [frø]. Bare oppdiktede filer i minnet.
// Fasit i Node, handlinger i MAYA. En annen profil leser fila og kopien hver for seg, med tom disk.
process.env.TZ='Europe/Oslo';
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
const {les,rolig,til}=require('./testhjelp.js'),{pathToFileURL}=require('node:url');
const FIL='~/AppData/Local/AltMulig/app/data.json',KOPI=FIL.replace('data.json','data-kopi.json'),ID='abcde'.repeat(4);
const html=les('index.html'),slutt=html.lastIndexOf('</script>'),url=pathToFileURL(__dirname+'/index.html').href;
const mock=eval(les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''));
const spill=['Zyfira','Xanvil','Kozira','Femrik','Pulrae','Wirmax','Orreve','Askon'];
const FRØ=process.argv[2]===undefined?[11,37,74,96]:[Number(process.argv[2])];
const MIN=6e4,klokke=t=>new Date(t).toTimeString().slice(0,5);
function dag(t){const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')}
async function åpne(b,nå,filer,feil){
  const c=await b.newContext({locale:'en-GB',timezoneId:'Europe/Oslo'}),p=await c.newPage();
  p.on('pageerror',e=>feil.push(e.message));
  await p.route(url,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html.slice(0,slutt)+';globalThis.INNE=s=>eval(s);'+html.slice(slutt)}));
  await p.addInitScript(mock,{__own:1,'kopiutgaver:':'[]','bildehash:x':ID,...filer});
  rolig(p);await p.clock.install({time:nå});await p.goto(url+'#spill/bib');
  p.inne=(f,a)=>p.evaluate(([s,a])=>INNE('('+s+')')(a),[String(f),a]);
  assert(await til(p,()=>p.evaluate(()=>window.INNE?.('loaded&&!starting'))),'start');
  return p;
}
// Regn om fra hver av de spilte minuttene, uavhengig av hvordan appen fordeler dem.
function sjekk(s,f,hvor){
  const tall=x=>{assert(Number.isFinite(x)&&x>=0,hvor+' ugyldig tall '+x);return x};
  const timer={},døgn={},perSpill={};
  for(const {n,s,m,e} of f.sess){
    assert.equal(e-s,m*MIN);
    for(let t=s;t<e;t+=MIN){
      const k=dag(t),h=new Date(t).getHours(),a=døgn[k]??={},v=timer[k]??=Array(24).fill(0);
      a[n]=(a[n]||0)+1;v[h]++;
      ((perSpill[k]??={})[n]??=Array(24).fill(0))[h]++;
    }
  }
  for(const k of new Set([...Object.keys(s.days),...Object.keys(døgn)])){
    const d=s.days[k];assert(d,hvor+' mangler '+k);
    assert.deepEqual(d.a,døgn[k]||{},hvor+' minutter '+k);
    assert.deepEqual(d.h.map(tall),timer[k]||Array(24).fill(0),hvor+' timer '+k);
    for(const n of new Set([...Object.keys(d.a),...Object.keys(d.t||{})])){
      const målt=Array(24).fill(0);for(const [h,m] of Object.entries(d.t?.[n]||{}))målt[h]=tall(m);
      assert.deepEqual(målt,perSpill[k]?.[n],hvor+' '+k+' '+n);
    }
  }
  assert.deepEqual(s.sess.map(({n,s,e,m,b})=>({n,s,e,m:tall(m),b})),f.sess,hvor+' økter');
  for(const k of ['ko','skjulte','hyller','theme','samme','bild'])assert.deepEqual(s[k]??(Array.isArray(f[k])?[]:{}),f[k],hvor+' '+k);
  assert.deepEqual(Object.fromEntries(Object.entries(s.apps).map(([n,a])=>[n,[a.c,a.navn||'']])),f.apps,hvor+' spill');
  assert.deepEqual(s.onsker?.l||[],f.ønsker,hvor+' ønskeliste');
}
async function runde(b,frø){
  assert(Number.isSafeInteger(frø),'gi et heltall som frø');
  let r=frø,velg=L=>L[(r=(Math.imul(r,1664525)+1013904223)>>>0)%L.length];
  let nå=+new Date(['2026-12-31','2027-03-27','2027-10-30','2028-02-28'][Math.abs(frø)%4]+'T12:00');
  const data={v:1,imported:true,oktfra:1,apps:Object.fromEntries(spill.map(n=>[n,{c:'Spill'}])),days:{},sess:[],links:[],hide:[],theme:'dark'};
  let f={apps:Object.fromEntries(spill.map(n=>[n,['Spill','']])),sess:[],ønsker:[],ko:[],skjulte:[],hyller:[],theme:'dark',samme:{},bild:{}};
  const feil=[],logg=[];
  let p=await åpne(b,nå,{[FIL]:JSON.stringify(data)},feil),q;
  async function kontroller(){
    const {s,fil,kopi,tekst}=await p.inne(async()=>{
      draw();if(dirty&&!await save())throw Error('lagring');
      // Tegning kan legge varsler i den samme køen. La siste skriving fullføres før kopiering.
      let jobb;
      do{jobb=saving;if(!await jobb)throw Error('lagring i kø')}while(jobb!==saving);
      const fil=await __lagret();await kopier(JSON.parse(fil),false);
      if(kopiFeil)throw Error(kopiFeil);
      const tekst=[...document.body.querySelectorAll('*:not(script,style,template)')].filter(e=>!e.closest('#msg[hidden]')).flatMap(e=>[
        ...[...e.childNodes].filter(x=>x.nodeType===3).map(x=>x.data),
        ...['aria-label','title','data-tip','placeholder','alt'].map(k=>e.getAttribute(k))]).join('\n');
      return {s:store,fil,kopi:__F[DIR+KOPIER[0]],tekst}
    });
    sjekk(s,f,'i minnet');sjekk(JSON.parse(fil),f,'på disk');assert.equal(kopi,fil,'kopien');
    for(const n of f.skjulte)assert(!tekst.includes(n),'skjult navn på siden: '+tekst.split('\n').filter(t=>t.includes(n)).join('|'));
    if(!q)q=await åpne(b,nå,{[FIL]:fil},feil);
    await q.clock.setSystemTime(nå);
    for(const [sti,innhold] of [[FIL,fil],[KOPI,kopi]]){
      const lest=await q.inne(async ([sti,innhold])=>{
        await saving;localStorage.clear();for(const k of Object.keys(__F))delete __F[k];
        Object.assign(__F,{'kopiutgaver:':'[]',[sti]:innhold});
        await load();await saving;return store;
      },[sti,innhold]);
      sjekk(lest,f,sti===FIL?'lest på nytt':'gjenopprettet');
    }
    assert.deepEqual(feil,[]);return {fil,kopi};
  }
  async function spillNå(n,m,start=nå){
    nå=start+m*MIN;await p.clock.setSystemTime(nå);
    await p.inne(({n,m,start})=>{
      // Første prøve etter hvile og deretter en avlesning per minutt.
      last=0;for(let i=0;i<=m;i++)seen({n,u:true,i:0,b:1+i*60},start+i*60000);
      cur=null;
    },{n,m,start});
    f.sess.push({n,s:start,e:nå,m,b:[]});logg.push(n+' '+m+' min');nå+=15*MIN;
  }
  try{
    let sist;
    for(let tur=0;tur<3;tur++){
      const kort=['spill','spill','rett','slett','navn','slå sammen','skjul','vis','kø','ønske','liste','notat','tema','midnatt','omstart','kopi'];
      while(kort.length){
        const gyldig=x=>x==='vis'?f.skjulte.length:x==='rett'?f.sess.some(o=>o.m>=4):x==='slett'?f.sess.length:x==='omstart'||x==='kopi'?sist:true;
        const a=velg(kort.filter(gyldig));assert(a,'ingen gyldig handling');kort.splice(kort.indexOf(a),1);
        const før=structuredClone(f),nr=logg.length;logg.push(a);
        let angre=false;
        if(a==='spill')await spillNå(velg(Object.keys(f.apps)),velg([9,15,28,42]));
        if(a==='midnatt'){
          const d=new Date(nå);d.setHours(23,55,0,0);if(+d<nå)d.setDate(d.getDate()+1);
          await spillNå(velg(Object.keys(f.apps)),12,+d);
        }
        if(a==='rett'){
          const o=velg(f.sess.filter(x=>x.m>=4));o.m-=2;o.e-=2*MIN;
          assert.equal(await p.inne(([s,t])=>rettSlutt(store.sess.find(x=>x.s===s),t),[o.s,klokke(o.e)]),'');angre=true;
        }
        if(a==='slett'){
          const o=velg(f.sess);await p.inne(s=>slettOkt(store.sess.find(x=>x.s===s)),o.s);
          f.sess.splice(f.sess.indexOf(o),1);angre=true;
        }
        if(a==='navn'){
          const n=velg(spill.slice(0,2)),v='Tittel '+nr;
          await p.inne(([n,v])=>pcNavnSett(n,v),[n,v]);f.apps[n][1]=v;angre=true;
        }
        if(a==='slå sammen'){
          const g=spill[5+tur],n=spill[4];
          await p.inne(([g,n])=>slaaSammen(medNavn(g),medNavn(n)),[g,n]);
          delete f.apps[g];f.samme[g]=n;for(const x of f.sess)if(x.n===g)x.n=n;angre=true;
        }
        // Lukk bekreftelsen, som navngir spillet. Resten av siden skal aldri vise navnet.
        if(a==='skjul'){const n=spill[2];await p.inne(n=>{DO.bskjul(n);say('')},n);f.skjulte.push(n)}
        if(a==='vis'){const n=f.skjulte.pop();await p.inne(n=>DO.bvis(n),n)}
        if(a==='kø'){
          const n=spill[3];if(f.ko.length){await p.inne(n=>utAvKo(medNavn(n)),n);f.ko.pop()}
          else{await p.inne(n=>leggIKo(n),n);f.ko.push(n)}angre=true;
        }
        if(a==='ønske'){
          const x=f.ønsker.find(x=>x.e);
          if(x){await p.inne(s=>DO.olnbort(s),x.s);delete x.e;x.x=1;angre=true}
          else{const s=String(500+tur),n='Wish '+tur;await p.inne(x=>olnLegg(x),{s,n});f.ønsker.push({s,n,d:'',e:1,p:null,f:null,til:0,h:[]})}
        }
        if(a==='liste'){f.hyller.push({id:'h'+tur,n:'List '+tur,s:[spill[3].toLowerCase()]});await p.inne(L=>hyLagre(L,'Saved'),f.hyller);angre=true}
        if(a==='notat'){
          const n='Chapter '+nr;f.bild[ID]={i:'x',b:100,n};
          assert.equal(await p.inne(n=>{SB=[['x','Windows','',Date.now(),false,100]];return sbNoter(['x'],{n})},n),1);
        }
        if(a==='tema'){f.theme=f.theme==='dark'?'light':'dark';await p.inne(t=>velgTema(t),f.theme)}
        if(a==='omstart'||a==='kopi'){
          await p.context().close();p=await åpne(b,nå,a==='kopi'?{[KOPI]:sist.kopi}:{[FIL]:sist.fil},feil);
          sjekk(await p.inne(()=>store),f,a);
        }
        sist=await kontroller();
        if(angre&&velg([true,false,true])){
          // Ny måling mens Undo står. Både den og tidligere uavhengige valg skal overleve.
          await spillNå(spill[4],8);sist=await kontroller();
          const ny=f.sess.at(-1);logg.push('angre '+a);
          await p.inne(slett=>{if(slett)angreSlett();else{if(!undone)throw Error('Undo mangler');$('undo').click()}},a==='slett');
          f=før;f.sess.push(ny);sist=await kontroller();
        }
      }
    }
    console.log('ok frø',frø,logg.filter(x=>!['spill','midnatt'].includes(x)).length,'steg');
  }catch(e){console.error('Frø',frø,logg.join(' → '));throw e}finally{await p.context().close();await q?.context().close()}
}
(async()=>{const b=await chromium.launch();try{for(const frø of FRØ)await runde(b,frø)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
