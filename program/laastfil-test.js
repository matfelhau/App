// En låst, halv eller full fil i programmet er aldri en tom fil: det som lå der, skal være der etterpå. Skrevet av Codex 2.1.2027, gått gjennom og kortet ned av Claude.
// Det som hentes på nytt av seg selv (bilder, tekst fra Steam, saker), er ikke med.
// Bare kildekoden leses fra PC-en. Hver prøve får en egen disk i minnet.
const test=require('node:test'),a=require('node:assert/strict'),path=require('node:path');
const kilde=n=>require('node:fs').readFileSync(path.join(__dirname,'src',n+'.js'),'utf8');
const DIR=path.resolve('liksom'),fil=n=>path.join(DIR,n),tid=864e5*10000;
const klokke=class extends Date{constructor(...v){super(...(v.length?v:[tid]))}static now(){return tid}};
function hent(k,d,ut){
  const m={},args={module:m,require,Date:klokke,Atomics:{wait(){}},setInterval:()=>({}),clearInterval(){},setTimeout:f=>queueMicrotask(f),...d};
  return Function(...Object.keys(args),k+'\nreturn '+ut)(...Object.values(args))
}
const modul=(n,d,ekstra='')=>hent(kilde(n).replace('return{LES,SKRIV,fil,','return{'+ekstra+'LES,SKRIV,fil,'),{},'module.exports')(d);
const core=kilde('core'),del=(fra,til)=>{const i=core.indexOf(fra),j=core.indexOf(til,i+1);a.ok(i>=0&&j>i,fra);return core.slice(i,j)+'\n'};
const egne=del('  const lesEgne=','  let aiFeilS=');
function disk(f){
  const D=new Map,feil=code=>{throw Object.assign(Error(code),{code})};
  const x={D,modus:'',truffet:0};
  function treff(p,m){if(p!==f||x.modus!==m)return false;x.truffet++;return true}
  const fs={
    mkdirSync(){},rmSync:p=>D.delete(p),appendFileSync(){},fsyncSync(){},closeSync(){},existsSync:p=>D.has(p)||p==='torn',
    readdirSync:p=>[...D.keys()].filter(k=>path.dirname(k)===p).map(k=>path.basename(k)),
    readFileSync(p){
      if(p===f&&x.modus.startsWith('E')&&!x.truffet){x.truffet++;feil(x.modus)}
      if(treff(p,'låst'))feil('EBUSY');
      if(!D.has(p))feil('ENOENT');return D.get(p)
    },
    copyFileSync(p,q){if(treff(p,'kopi'))feil('ENOSPC');D.set(q,fs.readFileSync(p))},
    openSync(p){D.set(p,'');return p},
    writeSync(p,b){
      const s=Buffer.from(b),kort=treff(p.replace(/\.tmp$/,''),'kort')&&!D.get(p);
      const n=kort?Math.ceil(s.length/2):s.length;
      fs.writeFileSync(p,D.get(p)+s.subarray(0,n).toString());return n
    },
    writeFileSync(p,b){
      if(treff(p.replace(/\.(tmp|ny|maya-ny)$/,''),'full')){D.set(p,String(b).slice(0,3));feil('ENOSPC')}
      D.set(p,String(b))
    },
    renameSync(p,q){
      if(treff(q,'bytte'))feil('EBUSY');
      if(treff(q,'brudd'))feil('EIO');
      if(!D.has(p))feil('ENOENT');D.set(q,D.get(p));D.delete(p)
    }
  };
  fs.promises={mkdir:async()=>{},access:async p=>{if(!D.has(p))feil('ENOENT')},realpath:async p=>p,
    open:async p=>({writeFile:async b=>fs.writeFileSync(p,b),sync:async()=>{},close:async()=>{}}),
    readFile:async(p,enc)=>enc?fs.readFileSync(p):Buffer.from(fs.readFileSync(p)),lstat:async p=>{if(!D.has(p))feil('ENOENT');return{isFile:()=>true,size:D.get(p).length}},
    rm:async p=>D.delete(p),writeFile:async(...v)=>fs.writeFileSync(...v),rename:async(...v)=>fs.renameSync(...v),copyFile:async(...v)=>fs.copyFileSync(...v)};
  x.d={fs,DIR,path,HOME:DIR,spiller:()=>true,opptak:{logg(){},liste:()=>[]},oppskrifter:{enige(){},finnSpill(){}},
    put:hent(kilde('main').split('\n').find(l=>l.startsWith('const put=')),{fs},'put'),erMappe:p=>path.basename(p).startsWith('til')};
  return x
}
const klipp=id=>({id,f:id+'.mp4',vekk:tid}),nokkel=k=>({k,fra:1,til:2});
const saker=d=>{const s=modul('saker',{...d,spiller:()=>false,tekst:String,nettJson:async()=>[]});return k=>s.LES['aisaker:']('a/'+k+'|1')};
const lagre=[
  ['airegler.json',{c:'gammel'},d=>{
    const r=hent(kilde('prosjekt'),{process:{env:{}}},'module.exports')({...d,crypto:require('node:crypto')});
    return async tekst=>{
      const {x}=JSON.parse(await r.LES['regler:']());
      return r.SKRIV['regler:'](JSON.stringify({sted:'x',tekst,h:x.h}))
    }
  },...['nyttid','feilet'].map(s=>require('node:crypto').createHash('sha256').update(s).digest('hex').slice(0,24))],
  ['begge.json',{P:[],L:['c0123456789ab'],R:{}},d=>{
    const k=kilde('aichat'),x=hent(k.slice(k.indexOf('  const jGyldig='),k.indexOf(',lesSett=(id,paa)')),
      {...d,BFIL:fil('begge.json'),ID:/^[cx][0-9a-f]{12}$/},'{B,bLagre}');
    return k=>{x.B.L.push(k==='feilet'?'c111111111111':'c222222222222');x.bLagre()}
  },'c222222222222','c111111111111','c0123456789ab'],
  ['opptak/nokler.json',[nokkel('gammel')],d=>{const x=modul('leseopptak',d);return k=>x.SKRIV['lesthent:'](JSON.stringify({nokler:[nokkel(k)]}))}],
  ['opptak/mapper.json',['gammel'],d=>modul('opptak',d,'huskMappe,').huskMappe],
  ['opptak/liste.json',[klipp('gammel')],d=>{const x=modul('opptak',d,'skrivListe,');return k=>{x.liste().push(klipp(k));x.skrivListe()}}],
  ['opptak/borte.json',[klipp('gammel')],d=>{const x=modul('opptak',d,'lesVekk,skrivVekk,');return k=>x.skrivVekk([...x.lesVekk(),klipp(k)])}],
  ['opptak/sky.json',{bok:'gammel'},d=>{const x=modul('sky',d);return k=>x.SKRIV['skyvalg:'](k==='feilet'?'{"kam":true}':'{"tak":37}')},'"tak":37','"kam":true'],
  ['aiflytt.json',[[fil('gammel'),fil('til'),1]],d=>{const x=modul('mappeflytt',d);return k=>x.sett(fil(k),fil('til'+k),true)}],
  ['aimapper.json',{c0123456789ab:['gammel',1]},d=>{
    const les=hent(egne+del('  const AIHUSK=','\n  const hentAiMapper=')+del('  const hentAiMapper=','\n'),d,'hentAiMapper');
    return k=>les(JSON.stringify({[k==='feilet'?'c111111111111':'c222222222222']:[k,2]}))
  }],
  ['minecraft.json',{egne:[fil('gammel')]},d=>{
    const sett=hent(egne+del('  const MCVALG=','\n')+del('  const mcValg=','\n')+del('  const settMinecraft=','\n'),d,'settMinecraft');
    return k=>sett(k==='feilet'?'["111111111111"]':'["222222222222"]')
  },'222222222222','111111111111'],
  ['torn-graf.json',{9998:{v:{networth:12},t:tid}},d=>{
    let verdi;const les=hent(egne+del('  const TORNSTAT=','  // Navnene på varene'),{...d,TORNGRAF:fil('torn-graf.json'),TORN:'torn',tornGang:1,spiller:false,
      tornLes:async()=>({h:true,v:[]}),tornkall:async()=>({personalstats:[{name:'networth',value:verdi}]})},'torngrafHent');
    return k=>{verdi=k==='feilet'?34:56;return les(30)}
  },'"networth":56','"networth":34','"networth":12']
];
// Her blir det du valgte, stående i minnet og lagres neste gang.
const SENERE=new Set(['aiflytt.json','begge.json','opptak/nokler.json','opptak/sky.json']);
for(const [navn,før,start,ny='nyttid',avvist='feilet',gml='gammel'] of lagre){
  const f=fil(navn);
  for(const m of ['ENOENT','EBUSY','EPERM','EACCES','EIO','ENOSPC','låst','halv','kopi','full','bytte','brudd','rest'].filter(m=>!({'torn-graf.json':['halv','kopi'],'begge.json':['kopi']})[navn]?.includes(m)))
    test(navn+' '+m,async()=>{
      const x=disk(f),D=x.D,skade=['halv','kopi'].includes(m),tekst=skade?'{':JSON.stringify(før);
      if(navn.endsWith('/prove.json'))D.set(fil('opptak/funn/klipp1.json'),JSON.stringify({n:'spill',e:[1,2].map(t=>({felt:'pass',t,v:4}))}));
      if(m!=='ENOENT')D.set(f,tekst);
      if(m==='rest')for(const s of ['.tmp','.ny','.maya-ny'])D.set(f+s,'["feilet"]');
      x.modus=m;
      let skriv,feil;
      const svikt=['full','bytte','brudd','kopi','låst'].includes(m);
      try{skriv=start(x.d);const svar=await skriv(svikt?'feilet':'nyttid');if(svar===false)feil=Error('avvist')}catch(e){feil=e}
      if(!['ENOENT','halv','rest'].includes(m))a.ok(x.truffet,feil?.stack||'feilen ble ikke utløst');
      if(feil)a.ok(feil.message==='avvist'||feil.code===({full:'ENOSPC',kopi:'ENOSPC',bytte:'EBUSY',låst:'EBUSY',brudd:'EIO'}[m]||m),feil.stack);
      if(m==='ENOENT'&&feil)a.fail(feil);
      if(svikt||feil){
        a.equal(D.get(f),tekst);
        if(m==='brudd'){a.ok(['.tmp','.ny','.maya-ny'].some(s=>D.get(f+s)?.includes(avvist)));skriv=null}
        x.modus='';skriv??=start(x.d);await skriv('nyttid')
      }
      const s=D.get(f);JSON.parse(s);
      if(skade)a.equal(D.get(f+'.skadet'),tekst);
      else if(m!=='ENOENT'){
        a.ok(s.includes(gml),s);
        const o=JSON.parse(s);
        if(Array.isArray(før))a.deepEqual(o.filter(v=>JSON.stringify(v).includes(gml)),før);
        else for(const [key,v] of Object.entries(før)){
          if(Array.isArray(v))a.deepEqual(o[key].slice(0,v.length),v);
          else a.deepEqual(o[key],v)
        }
      }
      a.ok(s.includes(ny),s);if(!SENERE.has(navn)){a.ok(!s.includes(avvist),s);if(svikt&&m!=='brudd')a.ok(feil,'ingen feil meldt')}
    })
}
for(const m of ['ENOENT','EBUSY','EPERM','EACCES','EIO','ENOSPC','låst','halv','full','bytte','brudd','rest']){
  test('ny-okt.json '+m,async()=>{
    const f=fil('ny-okt.json'),x=disk(f),L=[{nr:1,t:tid,id:'c0123456789ab',aktiv:false}];
    const før=m==='halv'?'{':JSON.stringify({paa:true,L});
    if(m!=='ENOENT')x.D.set(f,før);
    if(m==='rest')x.D.set(f+'.tmp','{');
    const k=kilde('aichat'),start=()=>hent(k.slice(k.indexOf('  const nyFil='),k.indexOf('  const nyRemote=')),
      {...x.d,P:x.d.fs.promises,ID:/^c[0-9a-f]{12}$/},'nyValg');
    x.modus=m;let velg=start();
    if(['halv','låst'].includes(m)){
      a.equal(await velg('0'),'feil');a.equal(x.D.get(f),før);if(m==='halv')return
    }else if(['full','bytte','brudd'].includes(m)){
      await a.rejects(velg('0'),{code:{full:'ENOSPC',bytte:'EBUSY',brudd:'EIO'}[m]});
      a.equal(x.D.get(f),før);if(m==='brudd')velg=start()
    }
    if(['halv','låst','full','bytte','brudd'].includes(m))x.modus='';
    a.equal(await velg('0'),'ok');a.deepEqual(JSON.parse(x.D.get(f)),{paa:false,L:m==='ENOENT'?[]:L})
  })
}
for(const navn of ['liste','nokler'])for(const m of ['EBUSY','EPERM','EACCES','EIO','ENOSPC','låst','halv','full','bytte','brudd','rest']){
  test('Reserve for '+navn+' ved '+m,async()=>{
    const f=fil('opptak/'+navn+'.json'),b=f+'.kopi',x=disk(b),lag=navn==='liste'?klipp:nokkel;
    const før=JSON.stringify([lag('gammel')]);x.D.set(b,m==='halv'?'{':før);
    if(m==='rest')x.D.set(b+'.tmp','{');
    const start=lagre.find(r=>r[0]==='opptak/'+navn+'.json')[2];
    x.modus=m;const skriv=start(x.d);
    let feil;try{await skriv('nyttid')}catch(e){feil=e}
    if(feil){
      a.equal(feil.code,m==='låst'?'EBUSY':m);
      a.equal(x.D.has(f),false);a.equal(x.D.get(b),før);x.modus='';await skriv('nyttid')
    }
    if(m==='halv')a.equal(x.D.get(b+'.skadet'),'{');
    const forventet=m==='halv'?[lag('nyttid')]:[lag('gammel'),lag('nyttid')];
    a.deepEqual(JSON.parse(x.D.get(f)),forventet);
    if(['full','bytte','brudd'].includes(m))a.equal(x.D.get(b),før);
    else a.deepEqual(JSON.parse(x.D.get(b)),forventet)
  })
}
for(const m of ['EBUSY','EPERM','EACCES']){
  test('Opptak kan fortsette etter lesefeil '+m,async()=>{
    const f=fil('opptak/fortsett.json'),x=disk(f),før=m==='halv'?'{':JSON.stringify({n:'spill',exe:'spill',t:tid});
    x.D.set(f,før);x.modus=m;
    const k=kilde('opptak'),startet=[];
    const les=hent(k.slice(k.indexOf('  const FORTSETT='),k.indexOf('\n',k.indexOf('  const fortsett='))),
      {path,ROT:fil('opptak'),P:x.d.fs.promises,borte:x.d.fs.promises.rm,sisteSpill:null,V:{paa:true},spill:o=>startet.push(o.n)},'fortsett');
    try{await les()}catch(e){a.equal(e.code,m)}
    if(m==='halv')return a.equal(x.D.get(f)??x.D.get(f+'.skadet'),før);
    if(!startet.length){a.equal(x.D.get(f),før);x.modus='';await les()}
    a.deepEqual(startet,['spill'])
  })
}
for(const m of ['EBUSY','EPERM','EACCES','EIO','ENOSPC','låst']){
  test('Utsnitt beholdes når listen ikke kan leses '+m,()=>{
    const f=fil('opptak/utsnitt/liste.json'),b=fil('opptak/utsnitt/gammel.json'),x=disk(f);
    x.D.set(f,m==='halv'?'{':'{"gammel":{"b":3,"k":"a"}}');x.D.set(b,'abc');x.modus=m;
    const k=kilde('kontroll'),indeks=hent(k.slice(k.indexOf('  const MAPPE='),k.indexOf('  const lagreI=')),
      {...x.d,ROT:fil('opptak'),ID:/^[a-z0-9]{6,24}$/},'indeks');
    try{indeks()}catch(e){a.equal(e.code,m==='låst'?'EBUSY':m)}
    a.equal(x.D.get(b),'abc')
  })
}
for(const m of ['full','bytte','brudd','rest']){
  test('To rettelser i samme opptak '+m,async()=>{
    const f=fil('opptak/funn/abcdef.json'),x=disk(f),før=JSON.stringify({n:'spill',e:[1,2].map(t=>({felt:'pass',t,v:4}))});
    x.D.set(f,før);if(m==='rest')x.D.set(f+'.tmp','{');x.modus=m;
    const start=()=>modul('leseopptak',x.d).SKRIV['lestrett:'];
    let rett=start();
    if(m!=='rest'){
      await a.rejects(rett('{"id":"abcdef","felt":"pass","v":7,"t":1}'),{code:{full:'ENOSPC',bytte:'EBUSY',brudd:'EIO'}[m]});
      a.equal(x.D.get(f),før);if(m==='brudd')rett=start();x.modus=''
    }
    await rett('{"id":"abcdef","felt":"pass","v":9,"t":2}');
    a.deepEqual(JSON.parse(x.D.get(f)).e.map(e=>e.v),[4,9])
  })
}
for(const navn of ['utkast.json','utkast-ekstra.json'])for(const m of ['EBUSY','EPERM','EACCES','EIO','ENOSPC','halv','kopi','rest']){
  test(navn+' ved avslutning '+m,async()=>{
    const f=fil(navn),x=disk(f),skade=['halv','kopi'].includes(m);
    x.D.set(f,skade?'{':'{"ny":"gammel"}');x.modus=m;
    if(m==='rest')x.D.set(f+'.ny','{"ny":"rest"}');
    const u=modul('utkast',x.d);await u.SKRIV['utkast:']('{"mi":"ny"}');await u.slutt();
    if(m==='kopi'){a.equal(x.D.get(f),'{');return}
    if(skade)a.equal(x.D.get(f+'.skadet'),'{');
    x.modus='';const lest=JSON.parse(await modul('utkast',x.d).LES['utkast:']());
    a.equal(lest.mi,'ny');if(!skade)a.equal(lest.ny,'gammel')
  })
}
