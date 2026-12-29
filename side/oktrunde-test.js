// #265. Kjør etter build.py med node side/oktrunde-test.js [frø]. Alt ligger i minnet.
const {les,rolig,til}=require('./testhjelp.js'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),a=require('node:assert/strict');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const frø=Number(process.argv[2]||2652027)>>>0,navn=['Fjell','Skogen','Havet'],min=60000;
let tilstand=frø;
const trekk=m=>Math.floor((tilstand=(Math.imul(1664525,tilstand)+1013904223)>>>0)/4294967296*m);
function prøve(navn){
  function handling({type,n,s,e,t,i}){
    const x=store.sess[i],min=60000;
    if(type==='lag'){
      // Ny dag, to bolker med fire minutters opphold rundt midnatt.
      last=0;forrige=null;
      for(let j=s;j<=e;j+=min){if(j===t+4*min)last=0;if(j<=t||j>=t+4*min)seen({n,u:1,b:1+(j<=t?j-s:j-s-4*min)/1000},j)}
      cur=null;
    }else if(type==='del')eoDelOkt(x,t);
    else if(type==='samle')eoSlaaSammen(store.sess[i+1]);
    else if(type==='rett'){const f=rettSlutt(x,klok(t));if(f)throw Error(f)}
    else if(type==='slett')slettOkt(x);
    else if(type==='angre slett')angreSlett();
    else if(type==='angre')$('undo').click();
    return save()
  }
  function tall(){
    const dager={};
    for(const[k,d]of Object.entries(store.days))dager[k]=[mins(dagerSiden(k),'c:Spill'),add(d.h),...navn.map(n=>d.a[n]||0)];
    const alle=['',...navn].map(n=>stsTid(n,stsDager(n)).find(r=>r.id==='timer')?.v||0);
    return {dager,alle,økter:store.sess.map(x=>[x.n,x.s,x.e,x.m]),ant:gameSess().length}
  }
  return {handling,tall}
}
(async()=>{
  const b=await chromium.launch(),feil=[],teller={},spor=[];
  let p,L=[],dag=0;
  async function åpne(filer){
    p=await b.newPage({timezoneId:'Europe/Oslo',reducedMotion:'reduce'});
    p.on('pageerror',e=>feil.push(e.message));
    await p.addInitScript('('+mock+')('+JSON.stringify(filer)+')');
    rolig(p);await p.clock.install({time:Date.parse('2027-05-01T12:00:00+02:00')});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nwindow.klar=()=>loaded;window.prøve=('+prøve.toString()+')('+JSON.stringify(navn)+');\n'+html.slice(sl)}):r.request().url()==='https://maya.invalid/program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.goto('https://maya.invalid/');
    a.ok(await til(p,()=>p.evaluate(()=>window.klar?.())))
  }
  // Fasiten er en liste over hvert spilte minutt. Bruk ingen av MAYAs fordelingsfunksjoner.
  const dato=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo',dateStyle:'short'});
  async function sjekk(){
    const T=await p.evaluate(()=>window.prøve.tall()),dager={},alle=[0,0,0,0];
    const nuller=()=>[0,0,0,0,0];
    for(const x of L)for(const m of x.M){
      const d=dager[dato.format(m)]??=nuller(),i=navn.indexOf(x.n);
      d[0]++;d[1]++;d[2+i]++;alle[0]++;alle[1+i]++
    }
    const nær=(x,y)=>{a.equal(x.length,y.length);x.forEach((v,i)=>a.ok(Math.abs(v-y[i])<1e-6,JSON.stringify([x,y])))};
    for(const k of new Set([...Object.keys(T.dager),...Object.keys(dager)]))nær(T.dager[k]||nuller(),dager[k]||nuller());
    nær(T.alle,alle);a.equal(T.ant,L.length);a.equal(T.økter.length,L.length);
    L.forEach(({n,s,e,M},i)=>{a.equal(T.økter[i][0],n);nær(T.økter[i].slice(1),[s,e,M.length])});
    a.deepEqual(feil,[])
  }
  async function gjør(o){
    spor.push(o);teller[o.type]=(teller[o.type]||0)+1;
    a.ok(await p.evaluate(o=>window.prøve.handling(o),o));await sjekk()
  }
  try{
    const data={apps:Object.fromEntries(navn.map(n=>[n,{c:'Spill'}])),days:{},sess:[],imported:true,v:1};
    await åpne({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify(data)});await sjekk();
    for(let j=0;j<160;j++){
      const valg=['lag','lag'];
      if(L.length)valg.push('slett');
      const del=[],samle=[];
      L.forEach((x,i)=>{if(x.M.length>=4)del.push(i);if(x.e===L[i+1]?.s)samle.push(i)});
      if(del.length)valg.push('del','del','rett');
      if(samle.length)valg.push('samle','samle');
      const type=valg[trekk(valg.length)],før=structuredClone(L);
      if(type==='lag'){
        const s=Date.UTC(2026,11,20+dag++,22,35+trekk(12)),t=s+(9+trekk(8))*min,e=s+(35+trekk(28))*min,n=navn[trekk(navn.length)],M=[];
        for(let m=s;m<e;m+=min)if(m<t||m>=t+4*min)M.push(m);
        L.push({n,s,e,M});await gjør({type,n,s,e,t})
      }else{
        const i=type==='slett'?trekk(L.length):type==='samle'?samle[trekk(samle.length)]:del[trekk(del.length)],x=L[i];
        let t;
        if(type==='slett')L.splice(i,1);
        else if(type==='samle'){const y=L.splice(i+1,1)[0];x.e=y.e;x.M.push(...y.M)}
        else{
          const ant=2+trekk(x.M.length-3);t=x.M[ant];const M=x.M.splice(ant);
          if(type==='del')L.splice(i+1,0,{n:x.n,s:t,e:x.e,M});
          x.e=t
        }
        await gjør({type,i,t});
        if(trekk(3)===0){L=før;await gjør({type:type==='slett'?'angre slett':'angre'})}
      }
      if(j%20===19){
        const filer=await p.evaluate(()=>({...__F}));await p.close();await åpne(filer);await sjekk()
      }
    }
    for(const k of ['lag','del','samle','rett','slett','angre','angre slett'])a.ok(teller[k],k);
    console.log('OK',frø,teller,'8 gjenåpninger')
  }catch(e){console.error('Frø',frø,'handling',spor.length,spor.slice(-3));throw e}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
