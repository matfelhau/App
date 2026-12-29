/* Halvskrevet tekst over en omstart, uten app. Kjør: node program/utkast-test.js */
const fs=require('fs'),path=require('path'),os=require('os');let ok=0,feil=0;const t=(n,x,m='')=>{x?ok++:feil++;console.log((x?'ok   ':'FAIL ')+n+(x?'':' '+JSON.stringify(m)))};
(async()=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'utk æ-')),F=path.join(DIR,'utkast.json');let nå=1e12,K=[];const lag=()=>require('./src/utkast.js')({fs,path,DIR,nå:()=>nå,uferdig:()=>K});
  let U=lag();const les=async()=>JSON.parse(await U.LES['utkast:']()),skriv=o=>U.SKRIV['utkast:'](typeof o==='string'?o:JSON.stringify(o)),paaNytt=async()=>{await U.slutt();const fil=fs.existsSync(F);U=lag();return fil};
  t('ingenting fra før',JSON.stringify(await les())==='{}'&&!U.venter());t('uten tekst blir det ingen fil',!await paaNytt());await les();
  const alt={ac:{ca:'Hei\npå deg',xb:' to '},om:{'My <b>':'kart'},sv:{'My|one':'mindre'},ny:'Lag et spill',npn:'Båt',nph:'Båter',mi:'Min idé'};
  await skriv(alt);t('mens MAYA er åpen, ligger ingenting på disken',!fs.existsSync(F));t('siden lastes på nytt: alt er der',JSON.stringify(await les())===JSON.stringify(alt),await les());
  t('venter mens du holder på',U.venter());nå+=71e5;t('rett før to timer',U.venter());await skriv(alt);nå+=2e5;t('urørt i to timer: utgaven må fram, også om siden sender det samme igjen',!U.venter());await skriv({...alt,ny:'Lag et spill til'});t('skriver du mer, venter den igjen',U.venter());
  t('lukkes MAYA, ligger teksten i filen',await paaNytt()&&fs.readdirSync(DIR).join()==='utkast.json');const a=await les();t('hvert felt er med over',Object.keys(alt).every(k=>k==='ny'?a.ny==='Lag et spill til':JSON.stringify(a[k])===JSON.stringify(alt[k])),a);t('og filen er slettet med en gang',!fs.existsSync(F));t('gammel tekst holder ikke neste utgave igjen',!U.venter());
  await skriv({});t('tømt: ingen fil',!await paaNytt()&&JSON.stringify(await les())==='{}');
  await skriv({ac:{ca:'begynt'}});K=[['ca','først'],['ca','så'],['xb','alene']];await paaNytt();K=[];t('det som sto i kø, legges foran i samme samtale',JSON.stringify((await les()).ac)===JSON.stringify({ca:'først\n\nså\n\nbegynt',xb:'alene'}),await les());
  await skriv({ny:'ligger'});await paaNytt();t('lukkes MAYA før siden har spurt, blir filen liggende',await paaNytt()&&(await les()).ny==='ligger');await skriv({});await paaNytt();
  for(const s of['halv{','[]','5','null','{"ac":[1],"ny":{},"om":{"x":7},"annet":"y"}']){fs.writeFileSync(F,s);U=lag();t('ødelagt fil: '+s,JSON.stringify(await les())==='{}'&&!fs.existsSync(F))}
  for(const s of['x','"'+'a'.repeat(2e6)+'"']){let g='';try{await skriv(s)}catch(e){g=e.message}t('avviser, uten teksten i feilen',g==='EINVAL: drafts',g)}
  await skriv({ac:Object.fromEntries(Array.from({length:80},(_,i)=>['c'+i,'t'+i]))});t('høyst femti samtaler, de siste',Object.keys((await les()).ac).length===50&&(await les()).ac.c79==='t79');
  fs.rmSync(DIR,{recursive:true,force:true});console.log(`${ok} ok ${feil} feil`);process.exit(feil?1:0)})();
