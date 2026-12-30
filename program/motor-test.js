// node program/motor-test.js. Ingen nettverk eller kjørbare filer. Bruk samme modulinnlasting som core.js.
const a=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),os=require('node:os'),{EventEmitter}=require('node:events');
const m={exports:{}},kilde=fs.readFileSync(__dirname+'/src/skall.js','utf8');
new Function('module','require','process',kilde)(m,require,process);
const motor=m.exports,adresse='https://example.invalid/releases/',data=Buffer.from('Et oppdiktet installasjonsprogram');
const felt=(v='45.8.2')=>({electron:v,fil:'skall-'+v+'/Alt-mulig-installer.exe',byte:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')});
let ant=0;
async function prøve(n,f){
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'motor-')),PROG=path.join(DIR,'program'),fil=path.join(PROG,'motor.exe');
  fs.mkdirSync(PROG);
  const x={fri:true,plass:2**30,ok:true,kall:0,utført:[],state:{},tid:2e12,vis:[],exit:0,lagret:0,kopier:0,slutt:0};
  const lag=()=>motor({
    fs:{...fs,promises:{...fs.promises,statfs:async()=>({bavail:x.plass,bsize:1})}},path,crypto,DIR,PROG,adresse,
    versjonNå:'44.1.0',nyere:require('./src/lib').newer,state:x.state,saveState(){x.lagretTilstand=structuredClone(x.state)},put:fs.writeFileSync,
    tid:()=>x.tid,fri:()=>x.fri,kanBytte:vis=>vis||!x.åpnet,lagre:async()=>{x.lagret++;return x.ok},taKopi(){x.kopier++;if(x.kopiFeil)throw Error()},
    avslutt(){x.slutt++},vis:t=>x.vis.push(t),frist:3000,
    hent:async(u,{signal})=>{
      x.kall++;x.url=u;
      if(x.heng)return new Promise((_,nei)=>signal.addEventListener('abort',()=>nei(Error())));
      return {ok:true,body:(async function*(){
        yield data.subarray(0,7);
        if(x.spill){x.fri=false;x.M.avbryt()}
        if(x.brudd)throw Error();
        yield data.subarray(7);
      })()};
    },
    spawn:(f,A,o)=>{
      if(A[1]==='/BYTT')a.equal(x.lagretTilstand.skallBytte.t,x.tid);
      const p=new EventEmitter;p.unref=()=>x.friKoblet=true;x.utført.push(A);x.fil=f;x.valg=o;
      setImmediate(()=>{p.emit('spawn');p.emit('exit',A[1]==='/SJEKK'&&(x.mangler||x.plass<data.length+16777216)?1:x.exit)});return p;
    }
  });
  x.M=lag();x.lag=lag;x.filnavn=fil;x.DIR=DIR;
  try{await f(x);a.ok(!fs.existsSync(fil+'.tmp'));console.log('ok',n);ant++}
  finally{fs.rmSync(DIR,{recursive:true,force:true})}
}
(async()=>{
  // Den vanlige oppdateringen tåler en side som er taus tre ganger. Motoren krever alltid et positivt svar.
  const core=fs.readFileSync(__dirname+'/src/core.js','utf8'),ipc=new EventEmitter;
  // Kjør de virkelige portene i core, også når siden melder klar før første måling.
  const feltSjekk=core.slice(core.indexOf('let motorBytter='),core.indexOf('const api={',core.indexOf('let motorBytter=')));
  const meld=core.split('\n').find(l=>l.includes("if(p==='spiller:')"));
  const måling=fs.readFileSync(__dirname+'/../side/maling.js','utf8');
  const vindu=fs.readFileSync(__dirname+'/../side/windows.js','utf8');
  const første=new Function('pauset','store',`
    const sendt=[],skall=(k,v)=>sendt.push(v),own=true,loaded=true,demo=false,synlige=()=>[bak],bibliotek=synlige,spillApent=x=>x,playing=()=>foran,linje=()=>{};
    let foran=null,bak=false,spillerSendt='',sistSpill=null,sistStartet=null,venterKopi=null,kopiT=0;
    ${vindu.slice(vindu.indexOf('function spillVakt('),vindu.indexOf('// Programmene i en gruppe'))}
    ${måling.slice(måling.indexOf('let spillSjekket='),måling.indexOf('// Hvert steg for seg'))}
    if(store.off)maalSpill({});
    return {sendt,senere(){sistSpill.t-=600001},t(n='Test',g=null){foran=g;maalSpill({k:'t',n})},f(b){bak=b;maalSpill({k:'f'})},pause(){pauset=true}}
  `);
  const fri=første(false,{});fri.t();fri.t();a.deepEqual(fri.sendt,[]);fri.f(false);fri.f(false);a.deepEqual(fri.sendt,['']);
  const omvendt=første(false,{});omvendt.f(false);omvendt.t('');a.deepEqual(omvendt.sendt,[]);omvendt.t();a.deepEqual(omvendt.sendt,['']);
  const vent=første(true,{});vent.t();a.deepEqual(vent.sendt,[]);vent.f(false);a.deepEqual(vent.sendt,['']);
  // Pause rett etter et spill: de ti minuttene går, og så slippes varsler og oppdatering til.
  const etterPause=første(false,{});etterPause.t('Spill',{n:'Spill'});etterPause.f(true);etterPause.pause();etterPause.t();etterPause.f(false);a.deepEqual(etterPause.sendt,['1','2']);etterPause.senere();etterPause.t();a.deepEqual(etterPause.sendt,['1','2','']);
  const apentPause=første(true,{});apentPause.t();apentPause.f(true);a.deepEqual(apentPause.sendt,['3']);apentPause.f(false);a.deepEqual(apentPause.sendt,['3','']);
  a.deepEqual(første(false,{off:true}).sendt,['']);
  const aktiv=første(false,{});aktiv.t('Spill',{n:'Spill'});aktiv.f(true);a.deepEqual(aktiv.sendt,['1']);aktiv.t();a.deepEqual(aktiv.sendt,['1','2']);aktiv.senere();aktiv.t();a.deepEqual(aktiv.sendt,['1','2','3']);
  const bak=første(false,{});bak.t();bak.f(true);bak.t();bak.f(true);a.deepEqual(bak.sendt,['3']);
  const nySide=første(false,{});nySide.f(true);nySide.t();a.deepEqual(nySide.sendt,['3']);
  nySide.f(false);nySide.t();a.deepEqual(nySide.sendt,['3','']);
  console.log('ok spill bak vindu, begge rekkefølger, ny side, pause og måling av');ant++;
  const lagVakt=new Function(`
    let spiller=false,spillApent=false,pause='0',quitting=false,asked=0,side,ant=0,bytter=0;
    const win32=true,dev=false,bundle={files:{'skall.js':1}},PROG='',state={},saveState=null,put=null,lib={},next=null,busy=false,opptak=null,aichat=null,utkast=null,jobber=null,MIN=60000;
    const tom=()=>{},quiet=tom,sjekk=tom,varselBort=tom,musSlutt=tom,tastReg=tom,menu=tom,win={isVisible:()=>true};
    const last=(n,o)=>{side=o;return{prøv:async()=>ant++,klar:()=>true,bytt:async()=>bytter++,avbryt:tom}};
    ${feltSjekk}
    sideKlar=true;
    return {svar(d){const p='spiller:';${meld}},pause:v=>pause=v,fri:side.fri,async prøv(){await motorSjekk();await byttMotor(true);return [ant,bytter]}}
  `);
  for(const [navn,pause,svar] of [['åpent spill','0','1'],['spillet nettopp lukket','0','2'],['bakgrunn','0','3'],['sent svar','0',''],['pause fra sist','1',null],['avslått','',null],['ingen måling','0',null]]){
    const x=lagVakt();x.pause(pause);
    a.equal(x.fri(),false,navn);a.deepEqual(await x.prøv(),[0,0],navn);
    if(svar!==null)x.svar(svar);
    a.equal(x.fri(),svar==='',navn);a.deepEqual(await x.prøv(),svar===''?[1,1]:[0,0],navn);
    if(svar==='1'){x.svar('2');a.ok(!x.fri());x.svar('');a.ok(x.fri())}
    console.log('ok',navn);ant++
  }
  const svar=new Function('ipcMain','send','setTimeout','clearTimeout',
    core.slice(core.indexOf('let flushed='),core.indexOf('const restart='))+';return {flush,sett:v=>lagret=v}')(
      ipc,()=>{},f=>setImmediate(f),clearImmediate);
  for(let i=0;i<4;i++)a.equal(await svar.flush(true),false);
  for(const v of [undefined,false,true]){
    const ferdig=svar.flush(true);if(v!==undefined)svar.sett(v);ipc.emit('avsluttet');a.equal(await ferdig,v===true);
  }
  a.equal(ipc.listenerCount('avsluttet'),0);
  const vanlig=svar.flush();ipc.emit('avsluttet');a.ok(await vanlig);
  console.log('ok bekreftelse før motorbytte');ant++;
  await prøve('ingen eller feil felt, samme og eldre versjon',async x=>{
    for(const v of [undefined,null,felt('44.1.0'),felt('44.0.9'),felt('045.9.2'),felt('45.8.2/..'),felt('45.0'),felt('45.8.2\n')])await x.M.prøv(v);
    for(const v of [{fil:'https://example.invalid/'},{fil:'skall-45.8.1/Alt-mulig-installer.exe'},{byte:-5},{byte:2.5},{byte:'1'},{byte:2**33},{sha256:'a'.repeat(63)},{sha256:'z'.repeat(64)},{ekstra:true}])await x.M.prøv({...felt(),...v});
    a.equal(x.kall,0);a.deepEqual(x.utført,[]);a.deepEqual(x.state,{});
  });
  for(const [n,q] of Object.entries({'feil sum':{sha256:'0'.repeat(64)},'avbrutt':{byte:data.length*2},'for stor':{byte:12},brudd:{},heng:{}})){
    await prøve(n,async x=>{
      x[n]=true;await x.M.prøv({...felt(),...q});x.fri=true;
      await x.lag().prøv(felt());a.equal(x.kall,1);a.equal(fs.existsSync(x.filnavn),false);a.deepEqual(x.utført,[]);
    });
  }
  await prøve('spill under henting bruker ikke opp dagen',async x=>{
    x.spill=true;await x.M.prøv(felt());a.equal(x.kall,1);a.equal(x.state.skallForsøk,undefined);
    a.ok(!fs.existsSync(x.filnavn));a.deepEqual(x.utført,[]);
    x.spill=false;x.fri=true;await x.lag().prøv(felt());a.equal(x.kall,2);a.equal(x.utført[0][1],'/PAKKUT')
  });
  await prøve('disken fylles etter utpakking',async x=>{
    await x.M.prøv(felt());x.plass=0;a.ok(!await x.M.bytt(true));
    a.equal(x.slutt,0);a.equal(x.kopier,0);a.equal(x.state.skallVenter,undefined);
    a.deepEqual(x.utført.at(-1),['/S','/SJEKK','/PAKKUT'])
  });
  await prøve('mangel oppdaget før lukking',async x=>{
    await x.M.prøv(felt());x.mangler=true;a.ok(!await x.M.bytt(false));
    a.equal(x.slutt,0);a.equal(x.lagret,0);a.equal(x.kopier,0);a.ok(!x.M.klar());
    a.deepEqual(x.utført.map(y=>y[1]),['/PAKKUT','/SJEKK']);
    x.mangler=false;await x.M.prøv(felt());a.ok(await x.M.bytt(true))
  });
  for(const retning of ['fram','bak','manuell'])await prøve('omstart med låst mappe: '+retning,async x=>{
    await x.M.prøv(felt());a.ok(await x.M.bytt(false));
    if(retning==='bak')x.tid-=30*86400000;
    const M=x.lag();await M.prøv(felt());
    for(let i=0;i<18;i++){a.ok(!await M.bytt(false));x.tid+=20000}
    a.equal(x.slutt,1);a.equal(x.lagret,1);
    if(retning==='manuell')a.ok(await M.bytt(true));
    else{
      x.tid+=86400000-18*20000-1;a.ok(!await M.bytt(false));x.tid++;a.ok(await M.bytt(false))
    }
    a.equal(x.slutt,2);a.equal(x.kall,1)
  });
  await prøve('opptatt, auto av, for lite plass',async x=>{
    x.fri=false;await x.M.prøv(felt());x.fri=true;x.state.auto=false;await x.M.prøv(felt());x.state.auto=true;
    x.plass--;await x.M.prøv(felt());a.equal(x.kall,0);
  });
  await prøve('feilet tidligere, ett varsel utenfor spillet, også etter omstart',async x=>{
    fs.writeFileSync(path.join(x.DIR,'skall-feil.txt'),'45.8.2');x.fri=false;await x.M.prøv(felt());a.equal(x.vis.length,0);
    x.fri=true;await x.M.prøv(felt());fs.unlinkSync(path.join(x.DIR,'skall-feil.txt'));await x.lag().prøv(felt());a.equal(x.vis.length,1);a.equal(x.kall,0);
  });
  await prøve('vinduet åpnet igjen, vent med å bytte',async x=>{
    await x.M.prøv(felt());x.åpnet=true;a.ok(!await x.M.bytt(false));a.equal(x.slutt,0);a.equal(x.lagret,0);
  });
  await prøve('uten felt skrives ingen markør, ny motor bekrefter også uten felt',async x=>{
    const f=path.join(x.DIR,'skall-ok.txt');x.M.startet();a.ok(!fs.existsSync(f));
    x.state.skallVenter='44.1.0';x.M.startet();a.equal(fs.readFileSync(f,'utf8'),'44.1.0');
  });
  await prøve('klokka rettet etter forsøk i fremtiden',async x=>{
    x.tid+=30*86400000;x.brudd=true;await x.M.prøv(felt());a.equal(x.kall,1);
    x.tid-=30*86400000;x.brudd=false;await x.lag().prøv(felt());a.equal(x.kall,2);
    await x.lag().prøv(felt());a.equal(x.kall,2);
  });
  await prøve('nytt forsøk dagen etter',async x=>{
    x.brudd=true;await x.M.prøv(felt());x.brudd=false;x.tid+=86400000;await x.M.prøv(felt());a.equal(x.kall,2);a.ok(x.M.klar());
  });
  await prøve('utpakking feiler',async x=>{x.exit=1;await x.M.prøv(felt());a.equal(x.utført.length,1);a.ok(!x.M.klar());a.ok(!await x.M.bytt(true))});
  await prøve('endret fil etter utpakking',async x=>{
    await x.M.prøv(felt());a.equal(x.M.klar(),'45.8.2');fs.writeFileSync(x.filnavn,Buffer.alloc(data.length));
    a.ok(!await x.M.bytt(true));a.equal(x.utført.length,1);a.ok(!fs.existsSync(x.filnavn));a.equal(x.slutt,0);
  });
  for(const åpen of [false,true])await prøve('avvist lagring, kopifeil, nytt forsøk, synlig '+åpen,async x=>{
    await Promise.all([x.M.prøv(felt()),x.M.prøv(felt())]);a.equal(x.kall,1);a.equal(x.url,adresse+felt().fil);
    x.fri=false;a.ok(!await x.M.bytt(åpen));x.fri=true;x.ok=false;a.ok(!await x.M.bytt(åpen));a.equal(x.kopier,0);
    x.ok=true;x.kopiFeil=true;a.ok(!await x.M.bytt(åpen));a.equal(x.slutt,0);a.deepEqual(x.utført.map(y=>y[1]),['/PAKKUT','/SJEKK','/SJEKK']);
    x.kopiFeil=false;a.ok(await x.M.bytt(åpen));a.equal(x.slutt,1);a.equal(x.fil,x.filnavn);a.ok(x.friKoblet);a.ok(x.valg.detached);
    a.deepEqual(x.utført,[['/S','/PAKKUT'],['/S','/SJEKK','/PAKKUT'],['/S','/SJEKK','/PAKKUT'],['/S','/SJEKK','/PAKKUT'],['/S','/BYTT',...åpen?[]:['--skjult']]]);
    x.M.startet(felt());a.equal(fs.readFileSync(path.join(x.DIR,'skall-ok.txt'),'utf8'),'44.1.0');
  });
  console.log(ant,'ok');
})().catch(e=>{console.error(e);process.exitCode=1});
