// Starten på døgnet i Habits skal også legges tilbake etter avrunding til 0 eller 1440.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const kl=new Function('tidTekst',require('./testhjelp.js').setning(les('vaner'),'const VAUKER=')+';return t=>vaKl(vaKv(t))')(m=>m);
for(const [h,m,ventet] of [[5,0,300],[4,59,300],[5,2,300],[5,5,305],[0,0,0],[23,59,0],[4,57,295]])
  a.equal(kl(new Date(2026,0,1,h,m)),ventet,h+':'+m);
console.log('OK: femminutters avrunding ved midnatt og klokka fem');
