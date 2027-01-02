// En lagret liste skal være tilgjengelig selv når ingenting er spilt.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/musikkside.js','utf8');
const vis=new Function('store','på',`
 const setTimeout=()=>{},muAdr=()=>({}),sgHer=()=>null,lstSide=()=>null,sgHer=()=>'',mpHer=()=>'',msAlle=()=>[],MSDEL=new WeakMap,key=String,lyPaa=()=>på,
 abPeriode=()=>{},msValg=()=>'',tomSide=(i,t)=>t,msFaner=N=>N.join(),lstFane=()=>store.lister[0].n,MUFANER={mulister:'Playlists'};
 let muFane='muover';
 function until(k){return k.split('-').length}
 ${/^const msSider=.*/m.exec(s)[0]}
 ${s.slice(s.indexOf('function musikkside()'),s.indexOf('\n}',s.indexOf('function musikkside()'))+2)}
 return musikkside()[3]
`);
for(const på of [true,false]){
 a.match(vis({lister:[{id:'liste1',n:'Eksempel',s:[['Test','Artist','',120]]}]},på),/mulisterEksempel/);
 a.ok(vis({},på).includes(på?'No music yet':'Music is turned off'))
}
console.log('OK: Music uten historikk med og uten lister og med måling på og av');
