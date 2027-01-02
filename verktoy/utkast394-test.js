// Utkast rundt to timer og ved låst fil. Bare oppdiktede data i minnet.
const assert=require('node:assert/strict'),path=require('node:path'),lag=require('../program/src/utkast.js');
const fil=path.join('prøve','utkast.json');
function prøve(gammelt={},kø=[]){
  const filer=new Map([[fil,JSON.stringify(gammelt)]]);
  const P={
    lstat:async()=>({isFile:()=>true,isDirectory:()=>false,size:Buffer.byteLength(filer.get(fil))}),
    readFile:async f=>filer.get(f),rm:async f=>filer.delete(f),writeFile:async(f,s)=>filer.set(f,s),
    rename:async(f,n)=>{filer.set(n,filer.get(f));filer.delete(f)}
  };
  let tid=1e12;
  const u=lag({fs:{promises:P},path,DIR:'prøve',nå:()=>tid,uferdig:()=>kø});
  return {...u,P,filer,øk:ms=>tid+=ms,les:async()=>JSON.parse(await u.LES['utkast:']()),skriv:o=>u.SKRIV['utkast:'](JSON.stringify(o))};
}
(async()=>{
  const u=prøve();
  await u.les();
  const id='ø'.repeat(399);
  await u.skriv({ac:{[id]:'ja',[id+'x']:'nei'},om:['nei']});
  assert.deepEqual(await u.les(),{ac:{[id]:'ja'}});
  assert.equal(u.venter(),true);
  u.øk(7200000-1);
  assert.equal(u.venter(),true);
  u.øk(1);
  assert.equal(u.venter(),false);
  const maks='a'.repeat(2000000-JSON.stringify({ny:''}).length);
  await u.skriv({ny:maks});
  assert.equal((await u.les()).ny.length,maks.length);
  await u.skriv({});
  assert.equal(u.venter(),false);

  const v=prøve({ny:'før',ac:{a:'lik',b:'gammel'}});
  await v.skriv({ny:'etter',ac:{a:'lik',b:'ny',c:'alene'}});
  const stat=v.P.lstat;
  let kall=0;
  v.P.lstat=async()=>{
    if(++kall<=3)throw Object.assign(Error('låst'),{code:'EPERM'});
    return stat();
  };
  assert.deepEqual(await v.les(),{ny:'før\n\netter',ac:{a:'lik',b:'gammel\n\nny',c:'alene'}});
  assert.equal(kall,4);

  const w=prøve({ny:'gammel'});
  w.P.lstat=async()=>({isFile:()=>false,isDirectory:()=>false,size:10});
  assert.deepEqual(await w.les(),{});
  assert.ok(w.filer.has(fil));
  w.P.lstat=async()=>({isFile:()=>true,isDirectory:()=>false,size:4000000});
  assert.deepEqual(await w.les(),{ny:'gammel'});

  const x=prøve();
  x.filer.set(fil,'avbrutt{');
  x.P.copyFile=async()=>{throw Error('fullt')};
  await x.skriv({ny:'behold'});
  await x.slutt();
  assert.equal(x.filer.get(fil),'avbrutt{');

  const y=prøve({},[['a','først'],['a','sist'],['b','  ']]);
  await y.slutt();
  assert.deepEqual(JSON.parse(y.filer.get(fil)),{ac:{a:'først\n\nsist'}});
  console.log('OK – grenser, venting, fletting og kø for utkast');
})().catch(e=>{console.error(e);process.exitCode=1});
