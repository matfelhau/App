// node verktoy/kopi394-test.js. Bare egne midlertidige filer, ingen skytjenester.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const kopi=require('../program/src/kopi.js'),Dato=Date;
const rot=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'kopi394-'));
async function prøve(){
  const DIR=path.join(rot,'MAYA'),DATA=path.join(DIR,'app'),M=path.join(rot,'Dropbox','kopier');
  for(const d of [DATA,M])fs.mkdirSync(d,{recursive:true});
  const mapper=Array.from({length:20},(_,i)=>path.join(rot,'valg'+i)),state={inst:'123456',kopimapper:mapper};
  let valgt=M,lagret=0;
  const lag=(over={})=>kopi({fs:{promises:{...fs.promises,...over}},path,crypto,DIR,DATA,HOME:rot,
    env:{},disker:()=>[],state,saveState:()=>lagret++,velgMappe:async()=>valgt,velgFil:async()=>valgt});
  const {LES,SKRIV}=lag();
  a.deepEqual(JSON.parse(await LES['kopimappe:']()),{sti:M,sky:'Dropbox'});
  a.deepEqual(state.kopimapper,[...mapper.slice(1),M]);a.equal(lagret,1);
  await LES['kopimappe:']();a.equal(lagret,1);
  const navn=dag=>path.join(M,'MAYA '+dag+' 123456.json'),iDag=navn('2027-01-03');
  for(const fil of [iDag+'.bak',path.join(M,'x'+path.basename(iDag))])fs.writeFileSync(fil,'ukjent');
  a.equal(await LES['diskkopier:'](M),'0');
  const feil=kode=>Object.assign(Error(kode),{code:kode});
  await a.rejects(lag({readdir:async()=>{throw feil('EACCES')}}).LES['diskkopier:'](M),/EACCES/);

  // Årsskifte, siste tillatte dag, og samme dag to ganger.
  const tid=new Dato(2027,0,3,0,1).getTime();
  global.Date=class extends Dato{constructor(...x){super(...(x.length?x:[tid]))}static now(){return tid}};
  const skriv=(n,o)=>fs.writeFileSync(path.join(DATA,n+'.json'),JSON.stringify(o));
  const ta=dag=>SKRIV['diskkopi:'](M+(dag?'\n'+dag:''));
  skriv('data',{days:{},_med:{gammel:true}});
  skriv('verdener',{nr:1});await ta('2026-12-27');
  await a.rejects(ta('2026-12-26'),/EINVAL: day/);
  skriv('verdener',{nr:2});await ta('2026-12-28');await ta('2026-12-27');
  const les=f=>JSON.parse(fs.readFileSync(f));
  a.equal(les(navn('2026-12-27'))._med.filer['verdener.json'].nr,1);
  skriv('verdener',[]);await ta();
  a.equal(les(iDag)._med.filer['verdener.json'].nr,2);
  valgt=iDag;
  const hent=async over=>JSON.parse(await lag(over).LES['kopifil:'](''));
  a.deepEqual(await hent(),{n:path.basename(iDag),d:{days:{}},laget:tid,filer:{'verdener.json':{nr:2}}});
  skriv('data',{days:{},ny:true});await ta();a.equal(les(iDag).ny,true);

  // Full disk ved synkronisering må la forrige kopi stå.
  const før=fs.readFileSync(iDag,'utf8');skriv('data',{days:{},ny:false});
  let synk=0;
  const brudd=lag({open:async(...x)=>{
    const h=await fs.promises.open(...x);
    return {stat:()=>h.stat(),writeFile:t=>h.writeFile(t),close:()=>h.close(),sync:async()=>{synk++;throw feil('EIO')}};
  }});
  await a.rejects(brudd.SKRIV['diskkopi:'](M),/EIO/);
  a.equal(synk,1);a.equal(fs.readFileSync(iDag,'utf8'),før);a.ok(!fs.existsSync(iDag+'.tmp'));

  // Simulert størrelse, ingen stor fil. En gammel kopi kan ha byteordensmerke.
  valgt=path.join(rot,'gammel.json');fs.writeFileSync(valgt,'\uFEFF{"days":{}}');
  const størrelse=size=>hent({stat:async()=>({size})});
  a.deepEqual((await størrelse(5e8)).d,{days:{}});
  await a.rejects(størrelse(5e8+1),/KOPI: skadet/);
  fs.writeFileSync(valgt,'{"days":[]}');await a.rejects(hent(),/KOPI: ukjent/);
}
prøve().then(()=>console.log('OK – sikkerhetskopier og datoer')).finally(()=>{
  global.Date=Dato;fs.rmSync(rot,{recursive:true,force:true});
});
