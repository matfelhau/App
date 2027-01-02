// node side/felt-test.js. Les de samme radkontrollene og samme del av load som i appen.
const fs=require('node:fs'),a=require('node:assert/strict');
const les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
const rad=(f,k)=>require('./testhjelp.js').setning(les(f),'const '+k+'=');
const f=les('reddlogg-test'),kode=f.slice(0,f.indexOf('const dag=')).replace('const helMus=',[
  "const key=t=>new Date(t).toISOString().slice(0,10),from=d=>new Date(d+'T12:00:00Z');",
  rad('penger','pzNy'),rad('programlogg','plOk'),rad('skjermkort','stmOkNaa'),rad('ytlogg','YTBOLK'),rad('ytlogg','ytOk'),'const helMus='
].join('\n').replaceAll('\\','\\\\'));
const lag=new Function('require','__dirname',kode+';return lag')(require,__dirname);
const k='2026-12-28',ny=()=>({days:{[k]:{a:{},h:Array(24).fill(0),hs:{0:4,1:2}}},lytt:[['A','B'],['A','B',1,'','TIDAL']],installert:[['A','2026-12-21','2026-12-24'],['B','']],gpue:[[100,2,200,3,'D',575],[300,4,400,5,'D',575]]});
async function test(){
  async function rett(d,K=ny(),skade=true){
    const spor=[],r=lag(K,spor);a.equal(r.helFil(d),!skade);await r.les(d);
    a.ok(r.helFil(d));a.deepEqual(spor,[skade?'skadet':'kopiert']);
  }
  for(const v of [null,7,'feil']){
    const d=ny();d.days[k].hs=d.installert=d.gpue=v;await rett(d);a.deepEqual(d,ny());
  }
  const d=ny();d.lytt.reverse();d.days[k].hs={0:7,1:null};d.installert[0][1]='2026-02-30';d.installert[1][1]=k;d.gpue[0][3]=-1;d.gpue[1][5]=800;
  await rett(d);a.deepEqual(d.days[k].hs,{0:7,1:4});a.deepEqual(d.installert,[ny().installert[0],['B',k]]);a.deepEqual(d.gpue[0],ny().gpue[0]);a.equal(d.gpue[1][5],800);
  for(const L of [[],[['A','B'],['A','B']],[['A','C']]]){
    const x=ny();x.lytt=L;x.days[k].hs=null;await rett(x);a.ok(!x.days[k].hs);
  }
  const x=ny();delete x.installert;delete x.gpue;delete x.days[k].hs;const før=structuredClone(x);await rett(x,ny(),false);a.deepEqual(x,før);
  const y=ny();y.days[k].hs={0:null};y.installert=[['C',null]];y.gpue=[[900,null]];
  await rett(y);a.deepEqual(y.days[k].hs,{0:4});a.ok(!y.gpue&&!y.installert);
  // Belastningen gjennom dagen: en skadd bolk hentes fra kopien, resten står
  const K2=ny();K2.days[k].yt={120:[20,14,46,50],121:[20,15,-1,51]};const z=structuredClone(K2);z.days[k].yt={120:[20,140,46,50],121:[20,15,-1,51],122:[3,9,8,7],999:[1,1,1,1]};await rett(z,K2);
  a.deepEqual(z.days[k].yt,{120:[20,14,46,50],121:[20,15,-1,51],122:[3,9,8,7]});const u=structuredClone(K2);delete u.days[k].yt;await rett(u,K2,false);a.equal(u.days[k].yt,undefined);
  const K3=structuredClone(K2);K3.days[k].yt[120].push(6);await rett(structuredClone(K3),K3,false);
  for(const v of [[20,14,46,50,21],[20,14,46,50,0],[20,14,-1,50,2],[20,14,46,50,2.5]]){
    const d=structuredClone(K3);d.days[k].yt[120]=v;await rett(d,K3);a.deepEqual(d.days[k].yt,K3.days[k].yt)
  }
  console.log('OK: skadde felt, flytting, tvetydige treff, nyere rader og sletting');
}
test().catch(e=>{console.error(e);process.exitCode=1});

{
// Etter python3 side/build.py. Kjør den virkelige beslutningen i load før første skriving, med to oppdiktede filer.
// En tabell uavhengig av kontrollen i lagring.js. En ny nøkkel må ha både eksempel og valgt behandling.
const fs=require('node:fs'),a=require('node:assert/strict'),les=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const dag='2026-12-01',sang=['Example','Artist','Album',120],rad={id:'test1',n:'Eksempel',u:'https://example.org',d:dag},tid=1796122800000;
const typer={
  tall:'kasett samle oktfra oppe v fra ailest ailogg2 ailogg3 ailogg4 ailogg5 ailogg6 ailogg7 ailogg8 ailoggT avT away diskkopiT hjorne lyrside morktTil sbkol sbsett slippT storetall tilbake tilbakeNr tilbakeM tilbakeT',
  ja:'avSagt brikke chatfast faner gjem imported kalvanlig linje lstetter lyttav moslutt musikk off oktpc prnei ringav sbuten skyteam spklar steamnei tastspill vanlige',
  tekst:'aisyn aivis dagfest diskkopi farge idepanel kmnd kortsort kosort lagvis meny mestkol morktV pcti ramme ringmaya tast tekst theme tidsform tidstor utg',
  navn:'ktall varselav linjetall topptall voksen mesterSett aistille alltid butikkerAv egne festet fold gratisnei gratissett hentet hide ikkespor kalskjul ko kopidisk korden kskjul menyrekke naaNei pausedag rekkepause settnei skjulte slettdisk slippnei spurt steam talord topp',
  liste:'aistopp diskforr diskmer egettall endret egnekom fullfort grafer hyller jaktmer koer links lister looks mcokt nettsted par pass slipp syv typer varsler',
  rader:'gpue installert koaar lytt pauser pc sanger soner',
  kart:'fastuke rpreise aipro aisakc aisam aibort aipause aivekk aisett aifor aigrense aislett aiunder bibdeler bibmeny bild bildeform bilder bildetype borte boss butikk cup dagrunde evdato fantasy foer gaa graf grok grp haand itide jakt klsett klspilt knr koder koi kopisjekk kosett krig ksett league ledig lengde ligpar mbytt medspill merke merker mestbort mester mnd mndvalg morkt musbild norge npregler nsdel nxt onsker oppsett opptak plan planfl planlengde plannei sakrep samme serier sfarge sgtall sider sjanger sjegen spilldag spillik spillkl spilltid steamda steamliste steamtype sptype strom tfarge torn utf valg varsel varselMinne vgb',
  andre:'aiforav apps days dekning gpunaa lestVenter oktrute rad sess',
  marked:'autologg autosist borstopp firma fond formue hvile indeks laan kjopregel kjopved ldr mandag market maya mayahist musbors mynt notert nykurs pris selgved utlogg vekst',
  eget:'penger gacha',
};
const K={};
for(const [type,L] of Object.entries(typer))for(const k of L.split(' ')){
  a.ok(!(k in K),k);K[k]=structuredClone(({tall:1,ja:true,tekst:'Test',navn:['Test'],liste:[rad],kart:{test:1},rader:[[1,2]]})[type])
}
const verdirader={
  tall:'aibort aipause aivekk aisett aislett foer haand klspilt lengde planlengde vgb',
  navn:'aisam aiunder bilder bildetype butikk sfarge sjegen spillik tfarge mndvalg',
  liste:'aisakc klsett knr ligpar mbytt medspill merker mester plannei serier sjanger spilldag rpreise',
  kart:'fastuke aipro aigrense bild gaa grp koi merke mnd musbild plan sider spillkl spilltid varsel bildeform sgtall'
};
for(const [t,L] of Object.entries(verdirader))for(const k of L.split(' '))K[k]={a:({tall:1,navn:'Test',liste:['A'],kart:{n:'A'}})[t]};
Object.assign(K,{soner:[[0,'Europe/Oslo']],aifor:{til:'2026-12-02',d:{[dag]:{ak:{x123456abcdef:['x','Test',tid,tid+60000]},akt:{x123456abcdef:[43200,43260]}}}},days:{[dag]:{a:{Test:30},h:Array(24).fill(0)}},apps:{Test:{c:'Spill'}},sess:[{n:'Test',s:tid,e:tid+60000,m:1,ap:{Editor:12}}],
 dekning:{[dag]:{t:[1,30]}},lister:[{id:'liste1',n:'Test',s:[sang]}],lytt:[sang],sanger:[sang],mcokt:[[tid,'a','A',{}]],koaar:[['Test',dag]],
 gpunaa:[tid,12,5,'abc'],gpue:[[tid,12,tid+60000,3600,'abc',12]],installert:[['Example',dag]],pc:[[1,2]],rad:[null,'Test'],oktrute:['Test'],lestVenter:['Test'],aiforav:1,
 penger:{kj:[],ab:[]},gacha:[],samle:30,pcti:dag,tilbake:0,imported:true,theme:'dark',off:false});

const brukt=new Set;
const marked=typer.marked.split(' ');
a.ok(marked.every(k=>Object.hasOwn(K,k)));
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')&&!/test\.js$/.test(f))){
 for(const m of les(f).replaceAll('store.steampowered.com','').matchAll(/\bstore(?:\?*\.([a-zA-Z_]\w*)|\[['"]([a-zA-Z_]\w*)['"]\])/g))brukt.add(m[1]||m[2])
}
a.deepEqual([...brukt].filter(k=>!Object.hasOwn(K,k)),[],'Nye felt uten prøve');
// Bruk den bygde siden, inkludert alle reparasjonsfunksjonene, men ingen tilkobling til app eller disk.
const html=les('index.html'),sl=html.lastIndexOf('</script>'),s=les('lagring.js');
const start=s.indexOf('  if(d)delete d._med'),slutt=s.indexOf('  const s={...fresh()',start);
a.ok(start>0&&slutt>start);
const prøve=`
Object.assign(globalThis,{lagreTekst,tomStore,feltHel,aiForRens,feltIdag:()=>key(Date.now())});
globalThis.feltStart=async(d,K)=>{
 let kopi=structuredClone(K),kopiT=0,k=null,filer=0,beskjed=0;
 const t=JSON.stringify(d),desk={fs:{copyFile:async()=>{filer++}}},lesFil=async()=>structuredClone(K),finnKopi=async()=>({d:structuredClone(K)}),say=()=>{beskjed++},kopier=async x=>{kopi=structuredClone(x)};
 d=tolk(t);
 ${s.slice(start,slutt)}
 return [d,kopi,filer,beskjed]
};`;
(async()=>{
 const b=await require(process.env.PLAYWRIGHT||'playwright').chromium.launch();
 try{
  for(const timezoneId of ['Europe/Oslo','UTC','America/New_York']){
  const p=await b.newPage({timezoneId});await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+prøve+html.slice(sl)}):r.abort());
  await p.goto('https://maya.invalid/',{timeout:90000});
  const feil=await p.evaluate(async({K,typer,verdirader})=>{
    const J=JSON.stringify,F=[],lik=(x,y)=>J(x)===J(y);
    const tom=JSON.parse(lagreTekst(tomStore({fantasy:{test:true},lister:K.lister},1796122800000)));
    if(!feltHel('fantasy',null))F.push('fantasy etter sletting');
    for(const [navn,x,y,ant] of [
      ['slett alt',tom,{days:{},fantasy:{test:true},lister:K.lister},2],
      ['frisk',{days:{},lister:K.lister},{days:{}},300],
      ['ukjent',{days:{},theme:4,foer:{A:'x'}},{days:{},foer:{}},300],
      ['lik verdi',{days:{},theme:4,foer:{A:'x'}},{days:{},theme:4,foer:{A:'x'}},2],
      ['samme null',{days:{},ko:null},{days:{},ko:null},2]
    ]){
      let d=structuredClone(x),b=y;
      for(let i=0;i<ant;i++){
        const [etter,kopi,f,m]=await feltStart(d,b);
        if(!lik(etter,x)||f||m){F.push([navn,i,f,m]);break}
        d=etter;b=kopi
      }
    }
    const sjekk=async(k,v,ventet,navn)=>{
      const frisk={days:{},apps:{},sess:[],[k]:K[k]},d={...structuredClone(frisk),[k]:v,prøve:'ny'};
      if(v===undefined)delete d[k];
      try{
        const [s,b]=await feltStart(d,frisk);
        const etter=k==='lestVenter'&&navn==='type'?undefined:ventet;
        if(!lik(s[k],etter)||!lik(b[k],ventet))F.push([k,navn,'felt',s[k],b[k]]);
        delete s[k];delete b[k];delete frisk[k];
        if(!lik(s,k==='days'&&navn!=='frisk'?frisk:{...frisk,prøve:'ny'})||!lik({...b,prøve:'ny'},{...frisk,prøve:'ny'}))F.push([k,navn,'nabo'])
      }catch(e){F.push([k,navn,e.message])}
    };
    for(const [k,v] of Object.entries(K)){
      if(typer.marked.split(' ').includes(k))continue;
      if(v===undefined)throw Error('Uten eksempel: '+k);
      await sjekk(k,v,v,'frisk');
      await sjekk(k,undefined,k==='days'?v:undefined,'mangler');
      await sjekk(k,typeof v==='string'?[]:'skadet',v,'type');
    }
    const radprøve=async(k,v,feil,ventet=v)=>{
      const frisk={days:{},[k]:v},d={days:{},[k]:feil,prøve:7};
      const [s,b]=await feltStart(d,frisk);
      if(!lik(b,frisk)||!lik(s,{days:{},[k]:ventet,prøve:7}))F.push([k,'rad',s[k],b[k]])
    };
    // Én skadet verdi skal ikke sette resten av et endret kort eller en lenke tilbake.
    // Rader inne i et kart. Prisene og rundene finnes bare her og i kopien.
    const spill={s:'777',n:'Example',e:1,p:19900,f:29900,til:0,u:150,h:[['2026-12-01',29900],['2026-12-20',19900]]},annet={s:'778',n:'Other',w:1,p:900,f:900,til:0,h:[['2026-12-01',900]]},O=(...l)=>({t:5,l});
    for(const x of [null,'?',{...spill,s:null},{...spill,n:7},{...spill,h:null},{...spill,h:[spill.h[0],['2026-12-20','?']]},{...spill,p:'?'},{...spill,u:-4}])await radprøve('onsker',O(spill,annet),O(x,annet),O(spill,annet));
    const nyPris=['2026-12-24',9900],inni=async(k,v,d,ventet)=>{const [s]=await feltStart({days:{},[k]:d},{days:{},[k]:v});if(!lik(s[k],ventet))F.push([k,'inni',s[k]])};
    await inni('onsker',O(spill),O({...spill,u:99,h:[...spill.h,nyPris,null]}),O({...spill,u:99,h:[...spill.h,nyPris]}));
    await inni('onsker',O(spill),{t:5,l:'?'},O(spill));await inni('onsker',O(spill,annet),O(null,null),O(null,null));
    const runde=[1766000000000,1766000900000,[['A',12],['B',-1]]],R2=[1766100000000,1766100900000,[['B',8]]],H=(...h)=>({h});
    for(const x of [null,[...runde.slice(0,2),null],[runde[0],'?',runde[2]],[runde[0],runde[1],[['A','?']]]])await inni('dagrunde',H(runde,R2),H(x,R2),H(runde,R2));
    const ev={i:'gi:b:test:1',k:'gi',y:'b',n:'Test',a:'2027-01-05T06:008',b:'',u:'1'},E=(...l)=>({t:{gi:1},l,f:{'gi:b:test:1':'a'}});await inni('evdato',E(ev),E({...ev,a:null}),E(ev));
    // Noe du har tatt bort selv, kommer ikke tilbake, og en hel liste melder ingenting.
    {const [s,b,f,m]=await feltStart({days:{},onsker:O(annet)},{days:{},onsker:O(spill,annet)});if(!lik(s.onsker,O(annet))||!lik(b.onsker,O(annet))||f||m)F.push(['onsker','tatt bort',f,m])}
    const kort={id:'k1',n:'A',d:'2026-11-02',k:6,m:40},endret={...kort,k:9,m:80};
    for(const f of ['d','n','k','m']){
      const ny={...endret,[f]:kort[f]};
      await radprøve('fullfort',[kort],[{...ny,[f]:{}}],[ny])
    }
    const lenke={id:'l1',n:'A',u:'https://example.org',g:'A'};
    await radprøve('links',[lenke],[{...lenke,n:'B',u:null,g:'B'}],[{...lenke,n:'B',g:'B'}]);
    const [l]=K.lister,ny=['Ny','Artist','',20],skadet=['Example',null],f=v=>[{...l,s:v}];
    await radprøve('lister',[l],f('skadet'));
    await radprøve('lister',[l],f([ny,skadet]),f([ny,...l.s]));
    await radprøve('lister',[l],f([['Example',null,'Ny utgave',180]]),f([['Example','Artist','Ny utgave',180]]));
    await radprøve('lister',[l],f([['Example','Artist',false,'?']]),[l]);
    const [valgt,kopi]=await feltStart({days:{},lister:f([ny])},{days:{},lister:[l]});
    if(!lik(valgt.lister,f([ny]))||!lik(kopi.lister,f([ny])))F.push(['lister','gyldig endring']);
    await radprøve('lister',f([...l.s,['Example','Annen']]),f([skadet]),f([skadet]));
    await radprøve('lister',[l,l],f('skadet'),f('skadet'));
    await radprøve('sess',K.sess,[{...K.sess[0],ap:{Editor:'?'}}]);
    await radprøve('days',K.days,{[Object.keys(K.days)[0]]:{...Object.values(K.days)[0],a:{Test:'?'}}});
    await radprøve('apps',K.apps,{Test:{c:1}});
    await radprøve('dekning',K.dekning,{[Object.keys(K.dekning)[0]]:{t:'?'}});
    for(const k of ['lytt','sanger'])await radprøve(k,K[k],[skadet]);
    for(const L of Object.values(verdirader))for(const k of L.split(' ')){
      const ny=structuredClone(K[k].a);
      await radprøve(k,K[k],{a:null,b:ny},{...K[k],b:ny})
    }
    // En ødelagt rad uten kjennetegn skal ikke gjette på første rad i kopien.
    for(const k of (typer.navn+' '+typer.liste+' '+typer.rader).split(' ')){
      const v=K[k],d={days:{},[k]:[...v,null]};
      const [s,b]=await feltStart(d,{days:{},[k]:v});
      if(!lik(b[k],v)||!lik(s[k]?.[0],v[0]))F.push([k,'ødelagt naborad'])
    }
    const id='x123456abcdef',dag=Object.keys(K.aifor.d)[0];
    // #213: Grensen kan være skadet selv om hovedfilen har flere friske økter enn kopien.
    const flere=structuredClone(K.aifor),nyId='x234567abcdef',start=flere.d[dag].ak[id][2]+120000;
    flere.d[dag].ak[nyId]=['x','Ny',start,start+60000];
    flere.d[dag].akt[nyId]=[43320,43380];
    const ødelagt={...flere,til:'2026-02-30'};
    await radprøve('aifor',K.aifor,ødelagt,flere);
    await radprøve('aifor',K.aifor,{til:'2026-12-04',d:null},{...K.aifor,til:'2026-12-04'});
    const egen={a:{},h:Array(24).fill(0),akt:{[id]:[43200,43260]}};
    const egne={'2027-01-01':egen,'2026-12-31':egen,'2026-12-30':{...egen,akt:{}}};
    for(const kopi of [null,{days:{},aifor:ødelagt},{days:{},aifor:K.aifor,aislett:{x:123}}]){
      const [s,b,f,m]=await feltStart({days:egne,aifor:ødelagt},kopi);
      if(!lik(s.aifor,{...flere,til:'2026-12-31'})||!lik(kopi,b)||f!==1||m!==1)F.push(['aifor','første egne dag',s.aifor?.til,f,m]);
    }
    const [uten]=await feltStart({days:{},aifor:ødelagt},null);
    if(!lik(uten.aifor,{...flere,til:feltIdag()}))F.push(['aifor','uten egne målinger']);
    for(const [t,v] of [['ak',{...K.aifor.d[dag].ak[id]}],['akt',[43260,43200]],['akt',[0,172800]],['akt',null]]){
      const x=structuredClone(K.aifor);x.d[dag][t][id]=v;
      await radprøve('aifor',K.aifor,x)
    }
    const flyttet=[1796122800000,'UTC'];
    await radprøve('soner',K.soner,[[0,null],flyttet],[...K.soner,flyttet]);
    await radprøve('soner',K.soner,[[0,'!'],flyttet],[...K.soner,flyttet]);
    const helHistorikk=async aifor=>{
      const d={days:{},aifor},[s,b]=await feltStart(structuredClone(d),structuredClone(d));
      aiForRens(s);if(!lik(s,d)||!lik(b,d))F.push(['aifor','tidssone',aifor.til])
    };
    for(const [n,sek] of [['2026-03-29',82800],['2026-10-25',90000]]){
      const x={til:'2026-12-02',d:{[n]:{ak:K.aifor.d[dag].ak,akt:{[id]:[0,sek]},ax:{}}}};
      await helHistorikk(x);
      const y=structuredClone(x);y.d[n].akt[id][1]=90001;
      await radprøve('aifor',x,y)
    }
    // Lagret i Oslo kl. 23:15–23:30 den dagen klokken ble stilt tilbake.
    const t=Date.parse('2026-10-25T23:15:00+01:00');
    const høst={til:'2026-11-01',d:{'2026-10-25':{ak:{[id]:['x','Test',t,t+900000]},akt:{[id]:[87300,88200]},ax:{[id]:[1,2,3,4,5,6]}}}};
    await helHistorikk(høst);
    const måling={a:{A:4},h:Array(24).fill(0),t:{A:{1:4}},ai:['x123456abcdef'],f:{A:[1,2]},akt:{A:[1,2]},mic:{A:1},cam:{A:1},v:{A:2},mt:{1:2},mp:{A:2},l:{A:Array(7).fill(1)},lo:{A:[2,90,1,40]},ak:{A:['x','Test',1,2]},kl:{A:[1,2,3,4,[1]]},my:{a:1},ax:{A:Array(6).fill(1)},aj:{A:[Array(8).fill(1),{},{}]},bt:{1:1},lh:{1:Array(5).fill(1)},sv:{'x|Test':[1,2,3]},px:{b:1},yt:{120:[20,14,46,50]},fs:{A:[1,2,0,1,1]},o:{A:{1:2}},mus:10,tf:[1,2]};
    for(const f of Object.keys(måling)){
      const hel={days:{[dag]:måling}};
      for(const feil of ['type','rad','mangler']){
        const d=structuredClone(hel),x=d.days[dag],v=x[f];
        if(feil==='type')x[f]='?';
        else if(feil==='mangler')delete x[f];
        else if(typeof v==='object')v[Object.keys(v)[0]]=null;else continue;
        const ventet=feil==='mangler'&&!['a','h'].includes(f)?structuredClone(d):hel;
        const [s,b]=await feltStart(d,hel);
        if(!lik(s.days[dag][f],ventet.days[dag][f])||!lik(b.days[dag][f],ventet.days[dag][f]))F.push(['days.'+f,feil]);
        for(const n of Object.keys(måling))if(n!==f&&!lik(s.days[dag][n],måling[n]))F.push(['days.'+f,'endret '+n])
      }
    }
    const [etter]=await feltStart({days:{},tilbake:1,lister:f('skadet')},{days:{},lister:[l]});
    if(Array.isArray(etter.lister?.[0]?.s))F.push(['lister','hentet inn slettet sang']);
    return F
  },{K,typer,verdirader});
  await p.close();if(feil.length)console.log(timezoneId,'Feil:',feil.length,feil.slice(0,12));
  a.equal(feil.length,0);console.log('OK:',timezoneId,Object.keys(K).length-marked.length,'felt med prøver,',marked.length,'marketfelt i oversikten')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
}
