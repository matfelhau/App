// node verktoy/flytt394-test.js. Bare oppdiktede prosjekter i en egen mappe.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),a=require('node:assert/strict');
const flytt=require('../program/src/mappeflytt.js');
async function prøv(rot){
  const sti=(...x)=>path.join(rot,...x),lag=(...x)=>{const m=sti(...x);fs.mkdirSync(m,{recursive:true});return m};
  const D=lag('søk'),DIR=lag('data'),logger=new Map;
  const ny=(valg={})=>flytt({fs,path,DIR,HOME:rot,win32:process.platform==='win32',disk:()=>true,
    erMappe:f=>f.startsWith(rot)&&fs.statSync(f,{throwIfNoEntry:false})?.isDirectory(),
    put:(f,x)=>fs.writeFileSync(f,x),spiller:()=>false,kjente:()=>[],dine:()=>[D],logger:p=>logger.get(p)||[],...valg});
  const A=sti('før'),B=lag('nå','del'),C=lag('egen'),E=lag('etter'),del=path.join(A,'del');
  const k=ny();
  a.equal(k.sett(path.parse(A).root,C),false,'en hel disk kan ikke flyttes');
  a.ok(k.sett(A,path.dirname(B))&&k.sett(del,C));
  a.equal(ny().naa(del),C,'mest presise mappe først');
  a.ok(k.sett(del,E,true));
  a.equal(JSON.parse(fs.readFileSync(sti('data','aiflytt.json'),'utf8')).length,2,'bare én rad per gammel sti');
  a.equal(k.bort(B),false,'en annen mappe skal ikke angre valget');
  a.equal(k.naa(del),E);
  a.ok(k.bort(E));
  a.equal(k.naa(del),C,'angre henter tilbake tidligere kobling');
  a.equal(ny().naa(del),C,'angre huskes');
  a.ok(k.bort(C));
  a.equal(ny().naa(del),B,'etter fjerning gjelder foreldremappen igjen');
  fs.renameSync(B,sti('mellom'));
  a.ok(k.sett(B,E));
  a.equal(ny().naa(del),E,'to flyttinger etter hverandre');

  const fil=f=>JSON.stringify({file_path:f})+'\n',vanlig=fil('en')+fil('to');
  const prosjekt=(navn,mapper=[],tekst=vanlig,filer=['en','to'])=>{
    const p=sti('før',navn),m=lag('søk',...mapper,navn);
    for(const f of filer)fs.writeFileSync(path.join(m,f),'x');
    const logg=sti(navn+'.jsonl');fs.writeFileSync(logg,tekst);logger.set(p,[logg]);return [p,m];
  };
  const [dyp]=prosjekt('dyp',['a','b','c','d']),[ytre,y]=prosjekt('ytre'),[skjult]=prosjekt('skjult',['node_modules']);
  const indre=lag('søk','ytre','ytre');
  for(const f of ['en','to'])fs.writeFileSync(path.join(indre,f),'x');
  const [en,m]=prosjekt('felles'),to=sti('annen','felles');logger.set(to,logger.get(en));
  const [bok,b]=prosjekt('bok',[],fil('en')+JSON.stringify({notebook_path:'to'}));
  const [lagt,l]=prosjekt('lagt',[],fil('en')+JSON.stringify({input:'*** Add File: to\n+x\n'}));
  // «file_path» går over grensen mellom to lesinger på én MiB.
  const [stor,s]=prosjekt('stor',[],fil('en').padEnd(1048576-6,' ')+fil('to'));
  const [standard]=prosjekt('standard',[],fil('README.md')+fil('package.json'),['README.md','package.json']);
  const [alene]=prosjekt('alene',[],fil('en')),[halv,h]=prosjekt('halv',[],vanlig+fil('tre')+fil('fire'));
  const søk=ny();await søk.let([dyp,ytre,en,to,bok,lagt,stor,standard,alene,halv,skjult]);
  a.equal(søk.naa(skjult),skjult,'unngå avhengigheter');
  for(const [p,mål] of [[dyp,dyp],[ytre,y],[en,m],[to,m],[bok,b],[lagt,l],[stor,s],[standard,standard],[alene,alene],[halv,h]])
    a.equal(søk.naa(p),mål,path.basename(p));
  const [spill]=prosjekt('spill');let kall=0,lest=0;
  const avbrutt=ny({spiller:()=>++kall>=2,fs:{...fs,promises:{...fs.promises,
    readdir:(...x)=>{lest++;return fs.promises.readdir(...x)}}}});
  await avbrutt.let([spill]);
  a.equal(lest,0,'ingen mapper skal leses når spillet er foran');
  a.equal(avbrutt.naa(spill),spill,'avbryt når et spill kommer foran under søket');
}
const rot=fs.mkdtempSync(path.join(os.tmpdir(),'flytt394-'));
prøv(rot).then(()=>console.log('OK – flytting, angre og søk')).finally(()=>fs.rmSync(rot,{recursive:true,force:true}));
