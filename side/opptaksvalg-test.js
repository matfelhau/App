// Syntetiske målinger og valg. Ingen opptak, filer fra brukeren eller spill.
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f+'.js','utf8'),klipp=les('klipp'),motor=les('../program/src/opptak');
const del=(s,fra,til)=>{const i=s.indexOf(fra),j=s.indexOf(til,i);a.ok(i>=0&&j>i,fra);return s.slice(i,j)};
const lag=new Function('store',`
  const has=Object.hasOwn,own=true,loaded=true,lyPaa=()=>false,venterPåFil=()=>false,skjultSpill=()=>false,HIDE='-';
  const draw=()=>{},save=()=>{},say=()=>{},oktFraFoer=()=>[],catOf=n=>store.apps[n].c,playing=()=>({n:navn});
  let navn,melding,V,endre,pcSkriv,undone;
  ${require('./testhjelp.js').setning(klipp,'const oqHvaV=')}
  const gachaInfo=n=>/Genshin/.test(n)?['Genshin Impact']:null;
  const desk={fs:{writeFile:async(k,t)=>{if(k==='opptakspill:')melding=JSON.parse(t);if(k==='opptakvalg:'){V=JSON.parse(t);V.ute=(V.ute||[]).map(norm)}}}};
  const dokument={},document={querySelector:()=>null,addEventListener:(k,f)=>{if(k!=='change')return;const før=endre;endre=før?e=>{før(e);f(e)}:f}},$=()=>({open:true,close(){}}),sel=(id,v,L)=>{dokument[id]={v,L};return ''};
  const esc=String,ic=()=>'',ico=ic,empty=ic,kryss='',maaltAlle=()=>new Map,foer=()=>1;
  ${require('./testhjelp.js').setning(les('start'),'const EN=')}
  ${del(les('programmer'),'function angreType','// Bytter type')}
  ${del(les('programmer'),'function settType','function nyType')}
  ${del(les('pcliste'),'function pcNavnSett','// Blyanten')}
  ${del(klipp,'const OQSEK=','const oqIgjen=')}
  ${del(klipp,'// topp er de to bryterne','/* Der kameraet')}
  ${del(klipp,"document.addEventListener('change',e=>{\n","const oqGjor=")}
  ${require('./testhjelp.js').setning(motor,'const NEI=')}
  ${del(motor,'  // ute er navn','let rekke=')}
  const KVAL={liten:1,vanlig:2,stor:3};
  renskOpptak(store);oqSend();
  return {
    flytt(g,n){oqBytt(store,g,n);if(!store.apps[n])store.apps[n]=store.apps[g];delete store.apps[g]},valgt:()=>V.spill,
    bytt(n,v){settType(n,'Annet');pcNavnSett(n,v);settType(n,'Spill')},
    sett(n,value){oqPValg(n,value)},
    ute(n,ut=true){oqPUte(n,ut);return store.opptak.ute},egenFor(n,sek,kval){if(sek!==undefined)endre({target:{id:'oqps-'+n,value:sek}});if(kval!==undefined)endre({target:{id:'oqpk-'+n,value:kval}});return[sekFor({n}),kvalFor({n})]},V:()=>V,
    meny(n){oqPer();return/data-id="(\\w+)\\|[^"]*" aria-pressed="true"/.exec(oqRad(n))[1]},
    maal(n,exe){navn=n;oqMaal({k:'t',n:exe});return [melding.n,modus(melding)]}
  }
`);
const s={apps:{Alfa:{c:'Spill'},Gamma:{c:'Spill',navn:'Eldre'},Delta:{c:'Spill',f:'valorant-win64-shipping'}},opptak:{paa:true,okt:true,spill:{Alfa:'nei',Eldre:'klipp'}}};
let p=lag(s);
a.deepEqual(p.maal('Alfa','alfa'),['Alfa','nei']);
p.bytt('Alfa','Beta');
a.deepEqual(p.maal('Alfa','alfa'),['Beta','nei']);
a.equal(p.meny('Alfa'),'nei');
a.deepEqual(p.maal('Gamma','gamma'),['Eldre','klipp']);
p.bytt('Gamma','Nytt');
a.deepEqual(p.maal('Gamma','gamma'),['Nytt','klipp']);
p.sett('Alfa','okt');p.bytt('Delta','Alfa');
// Et annet spills valg er ikke et samtykke, selv om visningsnavnet er likt.
a.equal(p.meny('Delta'),'nei');
a.deepEqual(p.maal('Delta','VALORANT-Win64-Shipping'),['Alfa','nei']);
p.sett('Delta','klipp');p.bytt('Delta','Test');
p=lag(JSON.parse(JSON.stringify(s)));
a.deepEqual(p.maal('Delta','VALORANT-Win64-Shipping'),['Test','klipp']);
p.sett('Delta','nei');p.sett('Alfa','');
a.deepEqual(p.maal('Delta','VALORANT-Win64-Shipping'),['Test','nei']);
a.deepEqual(p.maal('Alfa','alfa'),['Beta','okt']);
const delt={apps:{A:{c:'Spill',navn:'Felles'},B:{c:'Spill',navn:'Felles'}},opptak:{paa:true,okt:true,spill:{Felles:'nei'}}};
p=lag(delt);
a.equal(p.meny('A'),'nei');a.equal(p.meny('B'),'nei');
p.sett('A','');p=lag(JSON.parse(JSON.stringify(delt)));
a.deepEqual(p.maal('A','a'),['Felles','okt']);
a.deepEqual(p.maal('B','b'),['Felles','nei']);
// Et spill får et nytt navn i målingen, eller to slås sammen.
const spill=(...N)=>Object.fromEntries(N.map(n=>[n,{c:'Spill'}])),flytt=async(apps,valg,g,n)=>{const q=lag({apps,opptak:{paa:true,okt:true,spill:valg}});q.flytt(g,n);await null;return q.valgt()};
(async()=>{
a.deepEqual(await flytt(spill('x'),{x:'nei'},'x','Ny'),{Ny:'nei'});
a.deepEqual(await flytt(spill('A','B'),{A:'nei',B:'okt'},'A','B'),{B:'nei'});
a.deepEqual(await flytt(spill('A','B'),{A:'okt',B:'nei'},'A','B'),{B:'nei'});
a.deepEqual(await flytt(spill('A','B'),{A:'klipp',B:'okt'},'A','B'),{B:'okt'});
a.deepEqual(await flytt(spill('A','VALORANT'),{A:'okt'},'A','VALORANT'),{});
// Et spill MAYA aldri har sett, utelates ved navnet. Når det dukker opp, er valget ditt på spillet.
{const st={apps:spill('Alfa'),opptak:{paa:true,sek:120}},q=lag(st);a.deepEqual(q.ute('Elden Ring'),['Elden Ring']);a.deepEqual(q.ute('elden ring™'),['elden ring™']);
a.equal(q.maal('Alfa','alfa')[1],'klipp');st.apps['ELDEN RING']={c:'Spill',f:'eldenring'};a.deepEqual(q.maal('ELDEN RING','eldenring'),['ELDEN RING','nei']);a.equal(q.meny('ELDEN RING'),'nei');a.equal(st.opptak.ute,undefined);
q.sett('ELDEN RING','klipp');a.equal(q.maal('ELDEN RING','eldenring')[1],'klipp');q.ute('HTGame.exe');st.apps.NTE={c:'Spill'};a.equal(q.maal('NTE','HTGame')[1],'nei');a.equal(q.ute('HTGame.exe',false),undefined);a.equal(q.maal('NTE','HTGame')[1],'klipp');
st.apps['ELDEN RING NIGHTREIGN']={c:'Spill'};q.ute('Elden Ring');a.equal(q.maal('ELDEN RING NIGHTREIGN','nightreign')[1],'klipp');
// Egen lengde og kvalitet, som følger med når navnet endres og tåler omstart.
a.deepEqual(q.egenFor('Alfa'),[120,2]);a.deepEqual(q.egenFor('Alfa','30','stor'),[30,3]);const r=lag(JSON.parse(JSON.stringify(st)));a.deepEqual(r.egenFor('Alfa'),[30,3]);r.flytt('Alfa','Beta');await null;a.deepEqual(r.egenFor('Beta'),[30,3]);a.deepEqual(r.egenFor('Alfa','',''),[120,2]);
const f=lag({apps:spill('A'),opptak:{paa:true,psek:{A:7,B:60},pkval:[1],ute:['  ',3,'X1','x 1']}});a.deepEqual([f.V().psek,f.V().pkval,f.V().ute],[{B:60},undefined,['x1']])}
console.log('OK: visningsnavn, eldre valg, navnekollisjon, Riot, omstart, standardvalg og sammenslåing');
})().catch(e=>{console.error(e);process.exitCode=1});
