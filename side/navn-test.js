// Samme navn i to filer. Alle filene i side/ blir ett skript, så to like navn på øverste nivå stopper hele siden, og to like funksjoner bytter hverandre ut uten å si fra.
// node side/navn-test.js                 ser på filene her. Kjøres også av program/pakk.js, så ingen utgave lages med en kollisjon.
// node side/navn-test.js <gren> <gren>…  ser hva som ville kollidert om grenene ble flettet, to og to, og om en CSS-klasse får to betydninger. Ingenting flettes eller endres.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const grener=process.argv.slice(2);
// Node har en ferdig leser av JavaScript innebygd. Den er bare å få tak i med dette flagget.
if(!process.execArgv.includes('--expose-internals'))process.exit(spawnSync(process.execPath,['--expose-internals','--no-warnings',__filename,...grener],{stdio:'inherit'}).status??1);
const acorn=require('internal/deps/acorn/acorn/dist/acorn');

// Navnene på øverste nivå i en fil: [navn, linje].
function navnene(tekst){
  const ut=[],inn=(m,n)=>{if(!m)return;if(m.type==='Identifier')ut.push([m.name,n.loc.start.line]);else if(m.type==='ObjectPattern')for(const p of m.properties)inn(p.value||p.argument,n);else if(m.type==='ArrayPattern')for(const e of m.elements)inn(e,n);else inn(m.left||m.argument,n)};
  for(const n of acorn.parse(tekst,{ecmaVersion:'latest',locations:true,allowAwaitOutsideFunction:true}).body)
    if(n.type==='VariableDeclaration')for(const d of n.declarations)inn(d.id,d);else if(n.id)inn(n.id,n);
  return ut;
}
const filene=bygg=>[...new Set([...bygg.matchAll(/^FILER\s*=\s*['"]([^'"]+)['"]/gm)].flatMap(m=>m[1].split(/\s+/)))].map(f=>f+'.js');
// kart: navn → filene det står i. To ganger i samme fil er også en feil.
function kart(filer,les){const K=new Map;for(const f of filer)for(const[n,l]of navnene(les(f))){if(!K.has(n))K.set(n,new Map);const M=K.get(n);M.set(f,[...(M.get(f)||[]),l])}return K}
// Navn build.py selv lager foran filene.
const EGNE=['NETTBILDER','NYBILDER','VLOGG'];
const dobbelt=K=>[...K].filter(([n,M])=>M.size>1||EGNE.includes(n)||[...M.values()].some(L=>L.length>1)).map(([n,M])=>`${n}: ${[...M].map(([f,L])=>L.map(l=>`${f}:${l}`).join(' og ')).join(' og ')}`);

function selvsjekk(){
  const K=kart(['a.js','b.js','c.js','d.js'],f=>({'a.js':"const A=/[,;]/.test('x')?`${[1,2].map(x=>{const B=1;return B})}`:0,\n  felles=2;{let inni=1}",'b.js':'async function felles(){const A=1}\nlet{x:egen,...rest}={},[p,q=3]=[]','c.js':'function to(){}\nfunction to(){}','d.js':'class rest{}'}[f]));
  const fant=dobbelt(K).map(x=>x.split(':')[0]).sort().join();if(fant!=='felles,rest,to'||!K.has('egen')||!K.has('q')||K.has('B')||K.has('inni'))throw Error('Prøven selv virker ikke: '+fant);
}
selvsjekk();

if(!grener.length){
  const les=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),filer=filene(les('build.py'));if(filer.length<50)throw Error('Fant ikke FILER i build.py');
  const K=kart(filer,les),F=dobbelt(K);
  for(const x of F)console.log('FEIL samme navn: '+x);
  console.log(F.length?`${F.length} navn må byttes, ellers stopper siden eller en del bytter ut en annen.`:`ok   ${K.size} navn i ${filer.length} filer, ingen like`);
  process.exit(F.length?1:0);
}

const rot=path.dirname(__dirname),git=(a,o={})=>{const r=spawnSync('git',a,{cwd:rot,encoding:'utf8',maxBuffer:1e9,...o});if(r.error)throw r.error;return r},ut=(...a)=>{const r=git(a);if(r.status)throw Error(`git ${a[0]}: ${r.stderr.trim()}`);return r.stdout};
if(grener.length<2){console.error('Skriv minst to grener eller commiter.');process.exit(2)}
// Alle blobene hentes i ett kall. Uendrede filer leses bare én gang.
const BLOB=new Map,NAVN=new Map,hent=ider=>{const N=[...new Set(ider)].filter(i=>!BLOB.has(i));if(!N.length)return;const r=git(['cat-file','--batch'],{input:Buffer.from(N.join('\n')+'\n'),encoding:'buffer'});let p=0;for(const i of N){const e=r.stdout.indexOf(10,p),n=+r.stdout.toString('utf8',p,e).split(' ')[2];if(!Number.isFinite(n))throw Error('git cat-file: '+i);BLOB.set(i,r.stdout.toString('utf8',e+1,e+1+n));p=e+n+2}};
const liste=ref=>new Map(ut('ls-tree',ref,'side/').split('\n').filter(Boolean).map(l=>{const[a,f]=l.split('\t');return[f.slice(5),a.split(' ')[2]]}));
const UT=new Map;function utgave(ref){
  if(UT.has(ref))return UT.get(ref);const T=liste(ref);hent([T.get('build.py')]);const filer=filene(BLOB.get(T.get('build.py'))).filter(f=>T.has(f));hent(filer.map(f=>T.get(f)));
  const S=new Map;for(const f of filer){const id=T.get(f);if(!NAVN.has(id))try{NAVN.set(id,navnene(BLOB.get(id)))}catch(e){throw Error(`${ref} ${f}: ${e.message}`)}for(const[n,l]of NAVN.get(id))S.set(n+'\t'+f,l)}
  UT.set(ref,S);return S;
}
// Et navn den ene grenen har flyttet eller tatt bort, er borte etter flettingen også.
function navnkrasj(a,b,felles){
  const A=utgave(a),B=utgave(b),F=utgave(felles),K=new Map,inn=k=>{const[n,f]=k.split('\t');if(!K.has(n))K.set(n,[]);K.get(n).push(f)};
  for(const k of new Set([...F.keys(),...A.keys(),...B.keys()]))if(F.has(k)?A.has(k)&&B.has(k):true)inn(k);
  const hvem=(n,f)=>{const k=n+'\t'+f;return`${f}:${A.get(k)??B.get(k)} (${F.has(k)?'fra før':A.has(k)&&B.has(k)?'begge':A.has(k)?a:b})`};
  return[...K].filter(([,L])=>L.length>1).map(([n,L])=>`${n}: ${L.map(f=>hvem(n,f)).join(' og ')}`);
}
// CSS: klasser-test kjøres på det flettede resultatet, og bare det som er nytt mot begge grenene, skrives.
// Der grenene er i konflikt, prøves først linjene fra den ene og så fra den andre. Listen over filer og de godtatte klassene tas fra begge.
const valg=(t,nr)=>t.replace(/^<{7}.*\r?\n([^]*?)^={7}\r?\n([^]*?)^>{7}.*(?:\r?\n|$)/gm,(_,a,b)=>nr===2?a+b:nr?b:a);
const samle=(a,b)=>{const U={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))U[k]=[...new Map([...(a[k]||[]),...(b[k]||[])].map(x=>[JSON.stringify(x),x])).values()];return U};
function klassefeil(tre,nr=0,fra=[tre]){
  const M=fs.mkdtempSync(path.join(os.tmpdir(),'navn-'));
  try{
    const T=liste(tre),N=[...T.keys()].filter(f=>/\.css$|^body\.html$|^build\.py$|^klasser-kjent\.json$/.test(f)||/\.js$/.test(f)&&!/-test\.js$/.test(f)),skriv=(f,t)=>fs.writeFileSync(path.join(M,f),t);hent(N.map(f=>T.get(f)));
    for(const f of N){
      const t=BLOB.get(T.get(f));
      if(f==='klasser-kjent.json')skriv(f,JSON.stringify(fra.map(x=>JSON.parse(ut('show',x+':side/'+f))).reduce(samle),null,2));
      else if(f!=='build.py')skriv(f,valg(t,nr));
      else{
        const b=valg(t,2),L=filene(b);let n=0;skriv(f,b.replace(/^FILER\s*=.*\r?\n/gm,()=>n++?'':`FILER='${L.map(x=>x.slice(0,-3)).join(' ')}'\n`));
        // En fil den ene grenen har tatt bort, kan fortsatt stå i listen.
        for(const g of[...L,...[...b.matchAll(/r\('([^']+\.css)'\)/g)].map(m=>m[1])])if(!T.has(g))skriv(g,'');
      }
    }
    fs.copyFileSync(path.join(__dirname,'klasser-test.js'),path.join(M,'klasser-test.js'));
    const r=spawnSync(process.execPath,[path.join(M,'klasser-test.js')],{encoding:'utf8',maxBuffer:1e9}),s=r.stdout+r.stderr;if(!/klasser i CSS/.test(s))throw Error('klasser-test: '+r.stderr.trim().slice(0,600));
    return new Map(s.split('\n').filter(l=>/^(?:Sjekk )?\.\S+ /.test(l)).map(l=>[l.replace(/:\d+/g,''),l]));
  }finally{fs.rmSync(M,{recursive:true,force:true})}
}
const KF=new Map,klasser=ref=>{if(!KF.has(ref))KF.set(ref,klassefeil(ref,0));return KF.get(ref)};
let feil=0;
for(let i=0;i<grener.length;i++)for(let j=i+1;j<grener.length;j++){
  const a=grener[i],b=grener[j],felles=git(['merge-base',a,b]).stdout.trim();if(!felles){console.log(`     ${a} + ${b}: ingen felles historie, hoppet over`);continue}
  const N=navnkrasj(a,b,felles);
  const r=git(['merge-tree','--write-tree','--no-messages','--name-only',a,b]);if(r.status!==0&&r.status!==1)throw Error('git merge-tree: '+r.stderr.trim());
  const[tre,...konflikt]=r.stdout.trim().split('\n'),A=klasser(a),B=klasser(b),S=konflikt.filter(f=>/^side\//.test(f)&&!/-test\.js$/.test(f)),ny=nr=>new Map([...klassefeil(tre,nr,[a,b])].filter(([k])=>!A.has(k)&&!B.has(k)));
  // Det som bare gjelder den ene måten å løse en konflikt på, er et råd. Det samme er linjene klasser-test bare vil ha sett på.
  const F=ny(0),G=S.length?ny(1):F,C=[],W=[];for(const[k,l]of new Map([...G,...F]))(l.startsWith('Sjekk')||!F.has(k)||!G.has(k)?W:C).push(l);
  for(const x of N)console.log(`FEIL ${a} + ${b}, samme navn: ${x}`);for(const x of C)console.log(`FEIL ${a} + ${b}, samme klasse: ${x}`);
  for(const x of W)console.log(`     ${a} + ${b}${x.startsWith('Sjekk')?'':', se på dette når du løser konflikten'}: ${x}`);
  feil+=N.length+C.length;
  console.log(`${N.length+C.length?'    ':'ok  '} ${a} + ${b}: ${N.length} navn og ${C.length} klasser kolliderer${S.length?`. Må flettes for hånd: ${S.map(f=>f.slice(5)).join(', ')}`:''}`);
}
process.exit(feil?1:0);
