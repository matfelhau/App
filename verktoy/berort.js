// node verktoy/berort.js <fra> <til>  → JSON-liste med stier fra roten i til.
// Leser git-objektene direkte. Ingen utsjekking eller kjøring av kode fra revisjonene.
const {execFileSync}=require('node:child_process'),path=require('node:path');
const git=(args,input)=>execFileSync('git',args,{cwd:path.dirname(__dirname),input,stdio:'pipe',maxBuffer:64*1024*1024});
const liste=(...args)=>git(args).toString().split('\0').filter(Boolean);
const prøve=f=>/^(side|program|opptak|verktoy)\/.*-(test|prove|sim)\.(js|ps1)$/.test(f)
  ||['side/test.js','program/e2e.js','program/motorbytte/prove.js','side/fartvakt.js'].includes(f);
function alle(){return liste('ls-tree','-rz','--name-only','HEAD').filter(prøve).sort()}

function velg(endret,filer){
  const alleFiler=Object.keys(filer),prøver=alleFiler.filter(prøve).sort();
  if(!endret.length)return [];
  // Sletting, flytting, byggefiler, pakkede kilder og ukjente filtyper kan endre hele kjeden.
  if(endret.some(f=>!Object.hasOwn(filer,f)||!(/^(program|verktoy)\/[^/]+\.js$/.test(f)||f.startsWith('side/')||prøve(f))))return prøver;
  const valgt=new Set(endret),usikker=new Set();
  // Siden har ett felles navnerom. Hele siden tas med, også i appen.
  const side=endret.some(f=>f.startsWith('side/')&&!prøve(f));
  const bareTester=endret.every(f=>prøve(f)&&f.includes('test'));
  const brukere=new Map();
  for(const [f,s] of Object.entries(filer)){
    if(side&&(f.startsWith('side/')||/winhjelp|electron|index\.html|bundle\.json|\bside\b/.test(s)||/-app-test\.js$|\.ps1$|\/(e2e|prove)\.js$/.test(f)))valgt.add(f);
    if(!s)continue;
    // side/test.js leser alle js-filer uten «test» i navnet.
    const lesing=bareTester?s.replaceAll("readdirSync(__dirname).filter(f=>f.endsWith('.js')&&!/test/.test(f))",''):s;
    if(/\b(?:require|import)\s*\((?!\s*(?:process\.env\.PLAYWRIGHT\|\|)?['"][^'"]+['"]\s*\))|\breaddir(?:Sync)?\s*\(/.test(lesing))usikker.add(f);
    // Ved ukjent lokal modul tas hele kjeden av brukere med.
    for(const [,sti] of s.matchAll(/\b(?:require|import|from)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)){
      const vei=path.posix.join(path.posix.dirname(f),sti);
      if(filer[vei]==null&&filer[vei+'.js']==null)usikker.add(f);
    }
    // Filnavn dekker også path.join, lesing som tekst og moduler uten .js.
    for(const m of s.matchAll(/['"]\.{1,2}\/(?:[^'"\n/]+\/)*([^'"\n/]+)['"]|[\p{L}\d_.-]+\.(?:js|ps1)\b/gu)){
      const navn=m[1]&&!/\.(js|ps1)$/.test(m[1])?m[1]+'.js':m[1]||m[0];
      if(!brukere.has(navn))brukere.set(navn,new Set());
      brukere.get(navn).add(f);
    }
  }
  // Set besøker også nye elementer og stopper ved sirkler.
  function følg(mengde){
    for(const f of mengde)for(const bruker of brukere.get(path.posix.basename(f))||[])mengde.add(bruker);
  }
  for(const f of endret)if(!prøve(f)&&!f.startsWith('side/')){
    const sti=new Set([f]);
    følg(sti);
    if(!prøver.some(p=>sti.has(p)))return prøver;
  }
  for(const f of usikker)valgt.add(f);
  følg(valgt);
  return prøver.filter(f=>valgt.has(f));
}

function berort(fra,til){
  const id=s=>git(['rev-parse','--verify','--end-of-options',s+'^{commit}']).toString().trim();
  const a=id(fra),b=id(til);
  const endret=liste('diff','--name-only','--no-renames','-z',a,b,'--');
  if(!endret.length)return [];
  const filer=Object.create(null),objekter=[];
  for(const rad of liste('ls-tree','-rz',b)){
    const [info,f]=rad.split(/\t(.*)/s);
    filer[f]=null;
    if(prøve(f)||/^(?:program\/(?!src\/)|verktoy\/).*\.js$|^side\/(?:testhjelp|proveprofil|provedato)\.js$/.test(f))
      objekter.push([f,info.split(' ')[2]]);
  }
  // Én git-prosess for alle filene. Git oppgir lengde i byte.
  const data=git(['cat-file','--batch'],objekter.map(([,sha])=>sha+'\n').join(''));
  let i=0;
  for(const [f,sha] of objekter){
    const j=data.indexOf(10,i),[id,type,n]=data.toString('ascii',i,j).split(' ');
    if(id!==sha||type!=='blob'||!Number.isSafeInteger(+n))throw Error('Kan ikke lese '+f);
    filer[f]=data.toString('utf8',j+1,j+1+Number(n));
    i=j+2+Number(n);
  }
  return velg(endret,filer);
}
module.exports={alle,berort,velg};
if(require.main===module){
  if(process.argv.length!==4)throw Error('Bruk node verktoy/berort.js <fra> <til>');
  console.log(JSON.stringify(berort(...process.argv.slice(2))));
}
