// node side/sporc-kopi-test.js. Ingen filbehandling av kopier, bare faste tall i minnet.
const a=require('node:assert/strict'),{les}=require('./testhjelp.js');
function del(f,fra,til){
  const s=les(f+'.js'),i=s.indexOf(fra),j=s.indexOf(til,i);
  a.ok(i>=0&&j>i,'Fant ikke prøvedelen i '+f);
  return s.slice(i,j)
}
// Samme grunnlag som tallene i Go back to a copy. La verken jobben eller tidsuret starte.
const {spilt,tidUlik}=new Function('add',del('windows','const tidUlik=','const kopiDag=')+';return {spilt,tidUlik}')(L=>L.reduce((s,m)=>s+m,0));
const kontroll=del('kopiarbeid','const p2=','const {parentPort,workerData}'),vern=del('kopisjekk','function ksMer(','async function ksVern(');
const aar='2027-01-01',siste='2026-12-31',forrige='2026-12-30',tom={days:{}};
const navn='Prøve <& 🎲'+'x'.repeat(120),skjult='constructor';
const dag=(m,i)=>({a:{[navn]:m,[skjult]:15,Editor:5},h:Array(24).fill(0),ly:[i,120,90],hs:{[i]:1}});
const apper={[navn]:{c:'Spill'},[skjult]:{c:'Spill'},Editor:{c:'Annet'}};
const okt=(n,s)=>({n,s,e:s+900000,m:15,mu:[0,90]});
for(const offset of [1,-5]){
  const key=t=>new Date(t+offset*36e5).toISOString().slice(0,10);
  const {kopiTall,kopiDom,ksMer,ksSum,ksFlett}=new Function('key',kontroll+'\n'+vern+';return {kopiTall,kopiDom,ksMer,ksSum,ksFlett}')(key);
  a.equal(kopiTall(tom,aar).size,0);a.deepEqual(tidUlik(tom,tom),[0,0]);
  const ny={apps:apper,skjulte:[skjult],days:{[siste]:dag(45,0)},sess:[okt(navn,Date.UTC(2026,11,31,12))],lytt:[['Ny','Artist']],sanger:[['Ny','Artist']]};
  const gammel={apps:apper,days:{[forrige]:dag(105,0)},sess:[okt(skjult,Date.UTC(2026,11,30,12))],lytt:[['Før','Artist']],sanger:[['Før','Artist']]};
  a.equal(spilt(ny),60);a.equal(ksSum(ny.days[siste]),65);
  a.deepEqual(tidUlik(ny,gammel),[65,125]);a.ok(ksMer(gammel,ny));
  const info={};a.equal(kopiDom(ny,gammel,aar,info),'mer');a.ok(info.mangler);
  const samlet=ksFlett(structuredClone(ny),structuredClone(gammel)),t=kopiTall(samlet,aar);
  a.equal(t.get('dager'),2);a.equal(t.get('spillinger'),2);
  a.equal(spilt(samlet),180);a.equal(t.get('tid '+navn)+t.get('tid '+skjult),spilt(samlet));
  a.deepEqual(tidUlik(samlet,ny),[125,0]);a.equal(t.get('tid Editor'),10);
  a.equal(t.get('økter '+navn)+t.get('økter '+skjult),samlet.sess.length);
  a.deepEqual(samlet.sess.map(x=>samlet.sanger[x.mu[0]][0]),['Før','Ny']);
  for(const k of [forrige,siste]){
    const d=samlet.days[k];a.equal(samlet.lytt[d.ly[0]][0],k===forrige?'Før':'Ny');a.equal(d.hs[d.ly[0]],1)
  }
  a.equal(kopiDom(samlet,ny,aar,{}),'ulik');a.equal(kopiDom(samlet,{...ny,tilbake:1},aar,{}),'endret');
  a.deepEqual(ksFlett(structuredClone(samlet),structuredClone(gammel)),samlet);
  // En økt før midnatt i New York, men ferdig ved midnatt i Oslo. Dagen som pågår tas ikke med.
  const mer=structuredClone(samlet);
  mer.days[aar]=dag(120,0);mer.sess.push(okt(navn,Date.UTC(2026,11,31,22,45)));
  const ferdig=kopiTall(mer,aar);
  a.equal(ferdig.get('dager'),2);a.equal(ferdig.get('tid '+navn),150);
  a.equal(ferdig.get('økter '+navn),offset===1?1:2);
  a.equal(kopiDom(samlet,mer,aar,{}),offset===1?'ok':'mer')
}
console.log('ok   Kopikontroll, vern og tallene før gjenoppretting i to tidssoner');
