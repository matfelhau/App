// #265. Kjør etter build.py med node side/kopibytte265-test.js. To steder på en minnedisk og en fersk side etter hvert bytte.
const {les,rolig,til}=require('./testhjelp.js'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),a=require('node:assert/strict');
const path=require('node:path'),crypto=require('node:crypto');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const T=Date.parse('2027-01-08T12:00:00+01:00'),fil='~/AppData/Local/AltMulig/app/data.json';
function minnedisk(){
  const rot=path.resolve('eksempel'),DIR=path.join(rot,'Maya'),DATA=path.join(DIR,'app'),A=path.join(rot,'A'),B=path.join(rot,'B');
  let borte=false,valgt;
  const F=new Map,lesFil=async f=>{if(!F.has(f))throw Object.assign(Error('ENOENT'),{code:'ENOENT'});return F.get(f)};
  const P={
    readFile:lesFil,stat:async f=>({size:(await lesFil(f)).length}),mkdir:async()=>{},access:async()=>{},
    readdir:async m=>[...F.keys()].filter(f=>path.dirname(f)===m).map(f=>path.basename(f)),
    open:async f=>({writeFile:async t=>{
      if(borte&&path.dirname(f)===A){F.set(f,t.slice(0,t.length>>1));throw Error('ENODEV')}
      F.set(f,t)
    },sync:async()=>{},close:async()=>{}}),
    rename:async(f,g)=>{F.set(g,await lesFil(f));F.delete(f)},rm:async f=>{if(borte&&path.dirname(f)===A)throw Object.assign(Error('ENODEV'),{code:'ENODEV'});F.delete(f)}
  };
  const Dato=class extends Date{constructor(...L){super(...(L.length?L:[T]))}static now(){return T}};
  const K=new Function('module','require','Date',les('../program/src/kopi.js')+';return module.exports')({},require,Dato)({
    fs:{promises:P},path,crypto,DIR,DATA,HOME:rot,env:{},dev:true,win32:false,
    state:{inst:'abcdef',kopimapper:[A,B]},saveState(){},velgFil:async()=>valgt
  });
  const lag=K.SKRIV['diskkopi:'],hent=async f=>{valgt=f;return JSON.parse(await K.LES['kopifil:'](''))};
  const sett=d=>F.set(path.join(DATA,'data.json'),JSON.stringify(d));
  return async(før,etter)=>{
    sett(før);await Promise.all([lag(A),lag(B)]);
    const plukk=async m=>path.join(m,(await P.readdir(m)).find(f=>f.endsWith('.json')));
    const x=await plukk(A),y=await plukk(B);
    a.deepEqual((await hent(x)).d,før);a.deepEqual((await hent(y)).d,før);
    sett(etter);borte=true;await Promise.all([a.rejects(lag(A),/ENODEV/),lag(B)]);borte=false;
    a.deepEqual((await hent(x)).d,før);a.deepEqual((await hent(y)).d,etter);
    const halv=[...F.keys()].filter(f=>path.dirname(f)===A&&f!==x);a.equal(halv.length,1);/* Hver kopi har sin egen arbeidsfil. */await a.rejects(hent(halv[0]),/KOPI: (skadet|ukjent)/);
    // Sted A kommer tilbake. Forrige hele kopi skal fortsatt kunne leses.
    const gammel=await hent(x);await lag(A);a.ok(!F.has(halv[0]));a.deepEqual((await hent(x)).d,etter);
    F.set(x,JSON.stringify({...før,utg:'0.001.0'}));const eldre=await hent(x);
    F.set(x,JSON.stringify({...før,utg:'99.999.0'}));const nyere=await hent(x);
    return {gammel,eldre,nyere}
  }
}
function data(n,k,m){
  const s=Date.parse(k+'T16:00:00+01:00');
  return {v:1,imported:true,apps:{[n]:{c:'Spill'}},sess:[{n,s,e:s+m*60000,m,b:[]}],
    days:{[k]:{a:{[n]:m},h:Array.from({length:24},(_,i)=>i===16?m:0),ai:[],t:{[n]:{16:m}}}},
    lytt:[['Song '+n,'Example',180]],foer:{[n]:m},haand:{[n]:m},egne:[n],ko:[n],theme:n==='Fjell'?'light':'dark'}
}
(async()=>{
  const b=await chromium.launch(),feil=[];
  async function åpne(filer){
    const p=await b.newPage({timezoneId:'Europe/Oslo',reducedMotion:'reduce'});
    p.on('pageerror',e=>feil.push(e.message));
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,...filer})+')');
    rolig(p);await p.clock.install({time:T});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nwindow.klar=()=>loaded;window.lagre=()=>save();window.vis=async x=>{if(x){const les=desk.fs.readFile;desk.fs.readFile=async(f,...A)=>f.startsWith("kopifil:")?JSON.stringify(x):les(f,...A);try{await kopiFil()}finally{desk.fs.readFile=les}}else await kopiSkjema(true);return $("kpg").disabled};\n'+html.slice(sl)}):r.request().url()==='https://maya.invalid/program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.goto('https://maya.invalid/');a.ok(await til(p,()=>p.evaluate(()=>window.klar?.())));
    return p
  }
  async function lagret(p){
    a.ok(await p.evaluate(()=>window.lagre()));const f=await p.evaluate(()=>({...__F}));await p.close();return f
  }
  const lag=d=>åpne({[fil]:JSON.stringify(d)}).then(lagret),inn=f=>JSON.parse(f[fil]);
  const tilbake=async(f,x)=>{
    const p=await åpne(f);a.equal(await p.evaluate(x=>window.vis(x),x),false);
    a.equal(await p.textContent('#kpg'),x?'Go back':'Undo');
    await p.evaluate(()=>document.getElementById('kpg').onclick());
    return lagret(p)
  };
  // Dato og mengde knyttet til selve tilbakeføringen er nye. Resten skal være likt, også etter omstart.
  const innhold=f=>{const {tilbake,tilbakeM,tilbakeT,tilbakeNr,...d}=inn(f);return d};
  try{
    const A=await lag(data('Fjell','2026-12-30',20)),B=await lag(data('Havet','2027-01-05',45));
    for(const k of ['apps','days','sess','haand','foer','egne','ko','theme'])a.notDeepEqual(inn(A)[k],inn(B)[k],k);
    const {gammel,eldre,nyere}=await minnedisk()(inn(A),inn(B));
    const p=await åpne(B);a.equal(await p.evaluate(x=>window.vis(x),nyere),true);a.deepEqual(inn(await lagret(p)),inn(B));
    for(const x of [gammel,eldre]){
      const g=await tilbake(B,x),h=await lagret(await åpne(g));a.equal(inn(h).tilbakeNr,(inn(B).tilbakeNr||0)+1);
      a.deepEqual(innhold(h),{...innhold(A),theme:inn(B).theme});
      const angret=await tilbake(h);a.equal(inn(angret).tilbakeNr,inn(h).tilbakeNr+1);a.deepEqual(innhold(await lagret(await åpne(angret))),innhold(B));
    }
    a.deepEqual(feil,[]);console.log('OK: to steder, avbrutt skriving, halv fil, eldre og nyere utgave, tilbakeføring og Angre')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
