// #185. Et fremtidig døgn vises først når klokken tar det igjen. Ingen lagring.
const assert=require('node:assert/strict'),fs=require('node:fs');
const hent=(f,start)=>require('./testhjelp.js').setning(fs.readFileSync(__dirname+'/'+f+'.js','utf8'),start);
const store={days:{'2027-01-02':{a:{Alfa:50}}}},før=JSON.stringify(store);
let i='2027-01-01';
const oppslag=new Function('store','mandag','from','maaltDag','maalteDager',
  hent('ukeside','const forsteUke=')+'\n'+hent('vaner','const vaForst=')+'\nreturn ()=>[forsteUke(),vaForst()]'
)(store,t=>new Date(t).toISOString().slice(0,10),k=>new Date(k),()=>true,()=>Object.keys(store.days).filter(k=>k<=i));
assert.deepEqual(oppslag(),['','']);
i='2027-01-02';
assert.deepEqual(oppslag(),[i,i]);assert.equal(JSON.stringify(store),før);
console.log('OK #185: første uke og første dag med målte tall');
