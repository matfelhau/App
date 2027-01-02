// Bildene som ryddes fra PC-en, og dem som ikke hentes på nytt (src/bildehold.js). Alt er oppdiktet, og ingenting hentes fra nettet. Kjør: node program/bildehold-test.js
const fs=require('fs'),path=require('path'),DIR=fs.mkdtempSync(path.join(require('os').tmpdir(),'hold-')),DAG=864e5;let pass=0,fail=0,nå=Date.parse('2027-01-02T12:00:00Z'),spill=false;
const ok=(n,v,x='')=>{v?pass++:fail++;console.log(v?'ok  ':'FEIL',n,v?'':JSON.stringify(x))},ny=()=>require('./src/bildehold.js')({fs,path,DIR,spiller:()=>spill,naa:()=>nå,vent:5});let H=ny();
const fil=(m,n,alder=0,endret=alder)=>{const f=path.join(DIR,m,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,'x');fs.utimesSync(f,new Date(nå-alder*DAG),new Date(nå-endret*DAG));return f},er=f=>fs.existsSync(f);
const dager=async n=>{let s=0;for(let i=0;i<n;i++){nå+=DAG;s+=await H.rydd()}return s};
(async()=>{
  const gml=fil('varebilder','77.jpg',900),bilde=fil('omspill','77-'+'a'.repeat(40)+'.jpg',900);
  ok('rett etter oppdateringen ryddes ingenting, også det som er gammelt',await H.rydd()===0&&er(gml)&&er(bilde));ok('bare én gang om dagen',await H.rydd()===0&&JSON.parse(fs.readFileSync(path.join(DIR,'bildebruk.json'))).D.length===1);
  const vist=fil('varebilder','78-scene.jpg',900,10),m0=fs.statSync(vist).mtimeMs;
  // To hundre dager går, og det ene bildet vises hver måned.
  const V=fil('varselbilder','ab12'.repeat(4)+'.jpg',0);let borte=0,vd=0;for(let i=1;i<=178;i++){if(i%30===1){H=ny();await H.brukt(vist)}borte+=await dager(1);if(!er(V)&&!vd)vd=i}
  ok('bildene i varslene ryddes etter en måned',vd>=30&&vd<=33&&borte===1,[vd,borte]);ok('det andre ligger i 178 dager',er(gml)&&er(bilde));
  const andre=[['varebilder','notat.txt'],['omspill','77.json'],['omspill','typer.json'],['artister','0'.repeat(8)+'-1111-4111-8111-111111111111.json'],['opptak','bilde.jpg'],['app','data.json']].map(([m,n])=>fil(m,n,900)),stor=fil('artister','0'.repeat(8)+'-1111-4111-8111-111111111111-stor.jpg',900),halv=fil('varebilder','79.jpg.tmp',900),uten=fil('varebilder','80.jpg.uten',900);
  await dager(5);ok('et halvt år uten å bli vist: borte',!er(gml)&&!er(bilde)&&!er(stor)&&!er(halv)&&!er(uten));ok('det som er vist, blir liggende',er(vist));ok('når det sist ble sett etter et nytt, er ikke endret',Math.abs(fs.statSync(vist).mtimeMs-m0)<2e3);ok('bare bildene røres',andre.every(er));
  const sist=fil('varebilder','90.jpg',3);nå+=400*DAG;H=ny();ok('en lang pause eller en klokke som er stilt feil, tømmer ikke noe',await H.rydd()===0&&er(sist)&&er(vist));
  for(let i=0;i<185;i++)await dager(1);ok('men etter et halvt år i bruk ryddes det',!er(sist));
  // Klokka står feil fram i tid én dag. Bilder som vises hver uke, blir liggende hele veien, også når den dagen er den eldste i listen.
  const hver=[1,2,3].map(i=>fil('varebilder',`6${i}.jpg`,1));nå+=900*DAG;H=ny();await H.rydd();nå-=900*DAG;let sl=0;for(let i=0;i<400;i++){if(i%7===0){H=ny();for(const f of hver)await H.brukt(f)}sl+=await dager(1)}ok('en dag med klokka feil fram i tid sletter ikke det som vises',sl===0&&hver.every(er),sl);
  const s=fil('varebilder','91.jpg',900);spill=true;nå+=DAG;ok('aldri mens et spill er foran',await H.rydd()===0&&er(s));const a0=fs.statSync(s).atimeMs;await H.brukt(s);ok('og da merkes heller ingenting',fs.statSync(s).atimeMs===a0);spill=false;ok('den tar igjen dagen etterpå',await H.rydd()>=1&&!er(s));
  const f='/x/varebilder/5.jpg',h='c'.repeat(40);ok('ukjent adresse',!H.lik(f,'steam/apps/5/header.jpg?t=1')&&!H.lik(f,''));H.fra(f,'steam/apps/5/header.jpg?t=1');ok('samme adresse: ingenting å hente',H.lik(f,'steam/apps/5/header.jpg?t=1')&&!H.lik(f,'steam/apps/5/header.jpg?t=2'));
  H.fra(f,`steam/apps/5/${h}/header.jpg?t=1`);ok('har adressen merket til innholdet, teller ikke tiden i butikken',H.lik(f,`steam/apps/5/${h}/header.jpg?t=9`)&&!H.lik(f,`steam/apps/5/${'d'.repeat(40)}/header.jpg?t=1`));
  await new Promise(r=>setTimeout(r,40));H=ny();ok('huskes til neste start',H.lik(f,`steam/apps/5/${h}/header.jpg`));H.fra(f,'');ok('kom bildet fra det faste navnet, sies det ikke å være likt',!H.lik(f,`steam/apps/5/${h}/header.jpg`));
  H.fra(f,'steam/apps/5/a.jpg');H.tom();H=ny();ok('Delete everything: hvilke spill det var, er borte',!/steam/.test(fs.readFileSync(path.join(DIR,'bildebruk.json'),'utf8'))&&!H.lik(f,'steam/apps/5/a.jpg'));
  fs.writeFileSync(path.join(DIR,'bildebruk.json'),'{"D":"x","A":[1]}');H=ny();ok('en skadet fil tåles',await H.rydd()===0&&!H.lik(f,'1'));
  fs.rmSync(DIR,{recursive:true,force:true});console.log(pass,'ok',fail,'feil');process.exit(fail?1:0)})();
