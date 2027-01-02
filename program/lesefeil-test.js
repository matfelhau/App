// begge.json: parene fra før står når filen var låst ved start (#384).
{
const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const k=fs.readFileSync(path.join(__dirname,'src','aichat.js'),'utf8'),kode=k.slice(k.indexOf('  const jGyldig='),k.indexOf(',lesSett=(id,paa)'));
for(const [navn,ganger] of [['kort lås',1],['låst ved start',4],['hele tiden',1e9]])for(const code of ['EBUSY','EPERM','EACCES'])test('begge.json '+navn+' '+code,t=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'begge-')),BFIL=path.join(DIR,'begge.json');t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
  const nå=Date.now(),gml={P:[{c:'c0123456789ab',x:'x0123456789ab',t:nå-5}],L:['x0123456789ab'],R:{x0123456789ab:{approvalPolicy:'never',sandbox:{type:'dangerFullAccess'}}}},nytt={c:'c123456789abc',x:'x123456789abc',t:nå};fs.writeFileSync(BFIL,JSON.stringify(gml));
  let n=0;const F={...fs,readFileSync:(...v)=>{if(++n<=ganger)throw Object.assign(Error('låst'),{code});return fs.readFileSync(...v)}};
  const{B,bLagre}=new Function('fs','BFIL','ID',kode+';return{B,bLagre}')(F,BFIL,/^[cx][0-9a-f]{12}$/);B.P=[...B.P,nytt];bLagre();
  const o=JSON.parse(fs.readFileSync(BFIL,'utf8'));a.deepEqual(o,ganger>100?gml:{P:[...gml.P,nytt],L:gml.L,R:gml.R});a.ok(B.P.some(p=>p.t===nå))
})
}
// «Two answers»: kan ikke valget lagres, står paret der til neste forsøk, og ingen stoppes (#412).
{
const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const k=fs.readFileSync(path.join(__dirname,'src','aichat.js'),'utf8'),ut=(fra,til)=>{const i=k.indexOf(fra),j=k.indexOf(til,i);a.ok(i>=0&&j>i,fra);return k.slice(i,j)};
const kode=ut('  const jGyldig=',',lesSett=(id,paa)')+';\n'+ut('  const beggeValg=','\n');
for(const feil of ['skriving','bytte','låst fra start'])for(const valg of ['c','x',''])test('beggeValg '+feil+' '+(valg||'ingen'),t=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'valg-')),BFIL=path.join(DIR,'begge.json');t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
  const par={c:'c0123456789ab',x:'x0123456789ab',t:Date.now()-5};fs.writeFileSync(BFIL,JSON.stringify({P:[par],L:[],R:{}}));
  let laast=true;const nei=()=>{if(laast)throw Object.assign(Error('låst'),{code:'EBUSY'})},F={...fs,writeFileSync:(...v)=>{if(feil==='skriving')nei();return fs.writeFileSync(...v)},renameSync:(...v)=>{if(feil==='bytte')nei();return fs.renameSync(...v)},readFileSync:(...v)=>{if(feil==='låst fra start')nei();return fs.readFileSync(...v)}};
  const stoppet=[],{B,beggeValg}=new Function('fs','BFIL','ID','travel','stopp',kode+';return{B,beggeValg}')(F,BFIL,/^[cx][0-9a-f]{12}$/,()=>false,id=>stoppet.push(id)),velg=()=>beggeValg(JSON.stringify({t:par.t,k:valg})),paaDisk=()=>JSON.parse(fs.readFileSync(BFIL,'utf8')).P.length;
  a.throws(velg);a.equal(paaDisk(),1);a.deepEqual(stoppet,[]);if(feil!=='låst fra start')a.equal(B.P.length,1);
  laast=false;a.equal(velg(),'ok');a.equal(paaDisk(),0);a.equal(B.P.length,0);a.deepEqual(stoppet,valg?[par[valg==='c'?'x':'c']]:[]);a.equal(velg(),'borte')
});
// Et varsel fra før omstarten kan ikke svare på et nytt spørsmål med samme nummer og samme tekst (#413).
test('spørsmål får et nytt merke etter en omstart',()=>{
  const linje=ut('  const LOP=','\n'),start=()=>new Function('crypto','MAKS','Q','nr',linje+';return nyttSporsmal')(crypto,1e5,new Map,0),x=()=>({v:'Bash',L:[['','rm a']],mappe:'/p'});
  const en=start(),to=start(),A=en(x()),B=to(x());a.equal(A.nr,B.nr);a.notEqual(A.h,B.h);a.match(A.h,/^[0-9a-f]{24}$/);a.notEqual(en(x()).h,A.h);
  const v=q=>({...x(),V:[{q,o:[['Yes','']]}]}),C=start();a.notEqual(C(v('One')).h,C(v('Two')).h)
})
}
// Kun midlertidige mapper. Les gammel verdi, legg til én, les resultatet fra disk.
{
const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const kilde=f=>fs.readFileSync(path.join(__dirname,'src',f+'.js'),'utf8');
const linjer=(fra,til=fra)=>{const L=kilde('core').split('\n'),i=L.findIndex(l=>l.includes('const '+fra+'=')),j=L.findIndex(l=>l.includes('const '+til+'='));a.ok(i>=0&&j>=i);return L.slice(i,j+1).join('\n')};
const id='c0123456789ab',ny='x123456789abc';
for(const kode of ['EBUSY','EPERM','EACCES','ENOENT','skadet','låst'])for(const navn of ['aimapper','minecraft','utkast','aiflytt','airegler','ny-okt','ailogg-feil'])test(navn+' '+kode,async t=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'les-')),p=n=>path.join(DIR,n),f=p(navn+'.json');
  t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
  const gammel={aimapper:{[id]:['a',1]},minecraft:{egne:[p('a')]},utkast:{ny:'gammel'},aiflytt:[[p('a'),p('b'),1]],airegler:{c:'gammel'},'ny-okt':{paa:true,L:[{nr:1,t:1,id,aktiv:false}]},'ailogg-feil':[id]}[navn];
  const feil=kode.startsWith('E')&&kode!=='ENOENT',før=kode==='skadet'?'{':JSON.stringify(gammel);
  if(kode!=='ENOENT')fs.writeFileSync(f,før);
  let lest=0;
  function sjekk(x){if(x===f&&(++lest===1&&feil||kode==='låst'))throw Object.assign(Error('låst'),{code:feil?kode:'EBUSY'})}
  const F={...fs,readFileSync(x,...v){sjekk(x);return fs.readFileSync(x,...v)},promises:{...fs.promises,readFile:async(x,...v)=>{sjekk(x);return fs.promises.readFile(x,...v)}}};
  const d={fs:F,path,DIR,HOME:DIR,crypto:require('crypto'),put:fs.writeFileSync,erMappe:x=>x===p('d')};
  const hjelp=kilde('core').split('  const lesEgne=')[1].split('  let aiFeilS=')[0];
  const kjør=(k,r)=>new Function(...Object.keys(d),(k.includes('const lesEgne=')?'':'const lesEgne='+hjelp)+k+'\nreturn '+r)(...Object.values(d));
  try{
    if(navn==='aimapper')await kjør(linjer('AIHUSK','hentAiMapper'),'hentAiMapper')(JSON.stringify({[ny]:['b',2]}));
    if(navn==='minecraft')kjør(linjer('MCVALG','mcValg')+linjer('settMinecraft'),'settMinecraft')('["123456789abc"]');
    if(navn==='ailogg-feil'){const s=kjør(linjer('AIFEIL','aiFeilet'),'aiFeilet')();s.add(ny);d.put(f,JSON.stringify([...s]))}
    if(navn==='aiflytt')require('./src/mappeflytt')(d).sett(p('c'),p('d'),true);
    if(navn==='utkast'){const u=require('./src/utkast')(d);await u.SKRIV['utkast:']('{"mi":"ny"}');await u.slutt()}
    if(navn==='airegler'){
      const m={};new Function('module','process','require',kilde('prosjekt'))(m,{env:{}},require);
      const r=m.exports(d),s=JSON.parse(await r.LES['regler:']());
      await r.SKRIV['regler:'](JSON.stringify({sted:'x',tekst:'test',h:s.x.h}))
    }
    if(navn==='ny-okt'){
      const k=kilde('aichat');d.ID=/^c[0-9a-f]{12}$/;d.P=F.promises;
      const valg=kjør(k.slice(k.indexOf('  const nyFil='),k.indexOf('\n  };',k.indexOf('  const nyValg='))+5),'nyValg');
      await valg('0')
    }
  }catch(e){if(kode!=='låst'||e.code!=='EBUSY')throw e}
  if(navn!=='utkast'||kode!=='ENOENT')a.ok(lest);
  const s=fs.readFileSync(f,'utf8');
  if(kode==='låst'||navn==='ny-okt'&&kode==='skadet')return a.equal(s,før);
  if(kode==='skadet')a.equal(fs.readFileSync(f+'.skadet','utf8'),før);
  const o=JSON.parse(s);
  if(navn==='aimapper')a.deepEqual(o,{...feil&&gammel,[ny]:['b',2]});
  if(navn==='minecraft'){a.deepEqual(o.egne,feil?[p('a')]:[]);a.deepEqual(o.valgt,['123456789abc'])}
  if(navn==='ailogg-feil')a.deepEqual(o,feil?[id,ny]:[ny]);
  if(navn==='aiflytt')a.deepEqual(o,[[p('c'),p('d'),1],...feil?gammel:[]]);
  if(navn==='utkast')a.deepEqual(o,{...feil&&gammel,mi:'ny'});
  if(navn==='airegler'){a.ok(o.x);a.equal(o.c,feil?'gammel':undefined)}
  if(navn==='ny-okt')a.deepEqual(o,{paa:false,L:feil?gammel.L:[]})
})
}

{
// Lagrede opptak og brukerens egne valg. Ingen video, nett eller ekte profiler.
const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),os=require('os');
const opptak=()=>{
  const m={},k=fs.readFileSync(path.join(__dirname,'src/opptak.js'),'utf8').replace('return{LES,SKRIV,fil,','return{huskMappe,LES,SKRIV,fil,');
  new Function('module','require',k)(m,require);return m.exports
};
const nøkkel=k=>({k,fra:1,til:2});
for(const [fil,grunn,lag,endre,sjekk] of [
  ['jobber.json',{pause:true,spill:['før']},require('./src/jobber'),x=>x.spill('etter'),(v,g)=>{a.equal(v.pause,g);a.deepEqual(v.spill,g?['før','etter']:['etter'])}],
  ['sky.json',{tak:42,opp:{'klipp|f':['klipp','id',1]}},require('./src/sky'),x=>x.SKRIV['skyvalg:']('{"kam":true}'),(v,g)=>{a.equal(v.kam,true);a.equal(v.tak,g?42:10);a.equal(Object.keys(v.opp).length,+g)}],
  ['mapper.json',['før'],opptak(),x=>x.huskMappe('etter'),(v,g)=>a.deepEqual(v,g?['før','etter']:['etter'])],
  ['nokler.json',[nøkkel('før')],require('./src/leseopptak'),x=>x.SKRIV['lesthent:'](JSON.stringify({nokler:[nøkkel('etter')]})),(v,g)=>a.deepEqual(v.map(y=>y.k),g?['før','etter']:['etter'])],
  ['prove/prove.json',{b:[{f:'før'}]},require('./src/leseopptak'),x=>x.SKRIV['lestrett:']('{"id":"klipp1","felt":"pass","v":5,"t":1}'),(v,g)=>a.deepEqual(v.b.map(y=>y.f),g?['før','klipp1-pass-1.png']:['klipp1-pass-1.png'])],
  ['funn/abcdef.json',{n:'Før',v:1,s:1,l:1,e:[]},require('./src/leseopptak'),x=>x.SKRIV['lesthent:'](JSON.stringify({funn:{abcdef:{n:'Etter',v:1,s:1,l:1,e:[]}}})),(v,g)=>a.equal(v.n,g?'Før':'Etter')]
])test('Opptak: '+fil,async t=>{
  for(const kode of ['EBUSY','EPERM','EACCES','låst','ENOENT','skadet']){
    const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'lesopptak-')),f=path.join(DIR,'opptak',fil);
    t.after(()=>fs.rmSync(DIR,{force:true,recursive:true}));fs.mkdirSync(path.dirname(f),{recursive:true});
    const tekst=kode==='skadet'?'{':JSON.stringify(grunn);
    if(kode!=='ENOENT')fs.writeFileSync(f,tekst);
    let igjen=kode==='låst'?Infinity:['ENOENT','skadet'].includes(kode)?0:1;
    if(fil.startsWith('prove/')){
      const m=path.join(DIR,'opptak','funn');fs.mkdirSync(m);
      fs.writeFileSync(path.join(m,'klipp1.json'),JSON.stringify({n:'Prøve',e:[{felt:'pass',t:1,v:4}]}))
    }
    const x=lag({DIR,path,spiller:()=>true,opptak:{liste:()=>[{id:'klipp1',f:'x'}],stripe:async()=>({h:5}),logg(){}},oppskrifter:{enige(){},finnSpill(){}},videoer:()=>DIR,
      fs:{...fs,readFileSync:(p,...r)=>{if(f===p&&igjen-->0){const code=kode==='låst'?'EBUSY':kode;throw Object.assign(Error(code),{code})}return fs.readFileSync(p,...r)}}});
    try{
      if(kode==='låst'){
        try{await endre(x)}catch(e){a.equal(e.code,'EBUSY')}
        a.equal(fs.readFileSync(f,'utf8'),tekst);igjen=0
      }
      await endre(x);
      if(kode==='skadet')a.equal(fs.readFileSync(f+'.skadet','utf8'),tekst);
      sjekk(JSON.parse(fs.readFileSync(f,'utf8')),!['ENOENT','skadet'].includes(kode))
    }finally{if(fil==='jobber.json')x.slutt()}
  }
})
}

{
  const {test}=require('node:test'),a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/../side/'+n+'.js','utf8');
  const del=(s,f,t)=>s.slice(s.indexOf(f),s.indexOf(t,s.indexOf(f)+1));
  const lag=new Function('desk','setTimeout','console',`
    const DIR='app',own=true,gone=e=>e.code==='ENOENT',erObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
    let PR,prLeser,prFilKo,MC,mcLaster,mcFilKo;
    ${del(les('prest'),'async function lesEgenFil','async function prLes')}
    ${del(les('windows'),'async function hentFiler','async function kopiSkjema')}
    return {hentFiler,lesEgenFil};
  `);
  for(const [n,k]of [['prestasjoner.json','spill'],['verdener.json','v']]){
    for(const code of ['EBUSY','EPERM','EACCES','ENOENT','skadet','kopifeil','låst'])test('Behold det som var der før henting av '+n+' ved '+code,async()=>{
      const f='app/'+n,ny={[n]:{[k]:{2:{t:2}}}},gammel=JSON.stringify({[k]:{1:{t:1}}});
      const F=new Map([[f,['skadet','kopifeil'].includes(code)?'{':gammel]]);
      if(code==='ENOENT')F.delete(f);
      let ant=0;
      const fs={
        readFile:async p=>{a.equal(p,f);if(++ant===1&&code.startsWith('E')||code==='låst')throw Object.assign(Error(code),{code});return F.get(p)},
        copyFile:async(p,q)=>{if(code==='kopifeil')throw Error('ENOSPC');F.set(q,F.get(p))},
        writeFile:async(p,t)=>F.set(p,t),rename:async(p,q)=>F.set(q,F.get(p))
      };
      const {hentFiler,lesEgenFil}=lag({fs},f=>f(),{warn(){}});
      if(code==='kopifeil')await a.rejects(lesEgenFil(f),/ENOSPC/);
      const før=F.get(f),feil=await hentFiler(ny,{});
      if(code==='kopifeil'||code==='låst'){a.equal(feil,1,code);a.equal(F.get(f),før);return}
      a.equal(feil,0,code);
      if(code==='skadet')a.equal(F.get(f+'.skadet'),'{');
      a.deepEqual(Object.keys(JSON.parse(F.get(f))[k]),['ENOENT','skadet'].includes(code)?['2']:['1','2'],code);
    });
  }
}
