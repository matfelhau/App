// node side/aibryter-test.js. En eldre økt og en forsinket lesing, ingen filer fra AI-programmer.
const fs=require('node:fs'),a=require('node:assert/strict'),kode=fs.readFileSync(__dirname+'/ailogg.js','utf8');
async function prøv(valg,feil=false,slettet=false){
  const t=1797866400000,k='2026-12-21',id='c123456abcdef',store={days:{},aiforav:1,ailogg2:1,ailogg3:1,ailogg4:1,ailogg5:1,ailogg6:1,ailogg7:1,ailogg8:1,ailest:t},logg=[];
  if(slettet)store.aislett={c:t+86400000};
  let frigi;const vent=new Promise(ok=>frigi=ok);
  const h={store,key:n=>n===t+86400000?'2026-12-22':'2026-12-28',loggObj:x=>x&&typeof x==='object',has:Object.hasOwn,
    own:true,demo:false,loaded:true,playing:()=>false,page:'home',pauseMerk(){},save(){},draw(){},setTimeout(){},setInterval(){},
    desk:{fs:{readFile:async navn=>{
      logg.push(navn);await vent;
      if(feil&&logg.length===1)throw Error('EBUSY');
      const full=navn==='ailogg:';
      return JSON.stringify({st:'ok',til:t+(full?300:500),mer:false,L:full?[{id,w:'A',D:{[k]:[[10,20],[0,0,0],0,0,0,t-10,t]}}]:[]});
    }}}};
  const f=new Function(...Object.keys(h),'let dirty=false,aiFargeM;'+kode+';return {aiTell,aiForBryter}')(...Object.values(h));
  const jobb=f.aiTell();for(const på of valg)f.aiForBryter(på);
  a.equal(logg.length,1);frigi();await jobb;await new Promise(r=>setImmediate(r));
  const på=valg.at(-1);
  a.deepEqual(logg,på?['ailogg:'+t,'ailogg:']:['ailogg:'+t]);
  a.equal(store.ailest,på?t+300:undefined);
  a.equal(store.aifor?.d[k]?.ak[id]?.[1],på&&!slettet?'A':undefined);
}
(async()=>{
  await prøv([true]);await prøv([true,false]);await prøv([true,false,true]);await prøv([true],true);await prøv([true],false,true);
  console.log('OK: ny lesing, av, flere valg, lesefeil og slettet historikk.');
})().catch(e=>{console.error(e);process.exitCode=1});
