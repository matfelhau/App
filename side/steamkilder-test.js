/* #243. Begge Steam-kildene gir samme spill. Ingen konto, filer eller nett. */
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f+'.js','utf8');
const spill=['101','Example','2099-01-02'],full={liste:[spill],alle:1},tom={liste:[],alle:0};
function prøve(){
  const svar={o:full,f:full},store={slipp:[]};let nr=0;
  const desk={fs:{readFile:async k=>JSON.stringify(svar[k==='steamonske:'?'o':'f'])}};
  const kode=les('slipp').split('let slippProvd')[0]+'\n'+les('onske').split('const slValg=')[0];
  return {store,svar,...new Function('store','desk','uid',`
    const own=true,demo=false,loaded=true,playing=()=>false,sjekkNokkel=()=>true,
      save=()=>{},soft=()=>{},draw=()=>{},say=()=>{},fl=()=>'',steamFeil=()=>'',navnene=()=>[],bibliotek=()=>[],likt=x=>x.toLowerCase(),olnInn=()=>{},until=()=>300,alderNaa=(t,naa=Date.now())=>t-naa>6e4?Infinity:naa-t;
    ${kode}
    return {bytt:slBytt,hent:hentSteamliste,tell:slAntall,last:renskSlipp}
  `)(store,desk,()=>String(++nr))}
}
(async()=>{
  for(const [først,sist]of ['of','fo']){
    const {store,svar,bytt,hent,tell,last}=prøve();
    await bytt(først,true);const id=store.slipp[0].id;
    await bytt(sist,true);
    const sammen=()=>{a.equal(store.slipp.length,1);a.equal(store.slipp[0].id,id);a.equal(tell('o'),1);a.equal(tell('f'),1)};
    sammen();a.equal(store.slipp[0].w,først);
    Object.assign(store,JSON.parse(JSON.stringify(store)));last(store);sammen();
    await bytt(først,false);await hent();a.equal(store.slipp[0].w,sist);a.equal(store.slipp[0].id,id);a.equal(tell(først),0);
    await bytt(først,true);sammen();svar[sist]={liste:[],alle:10};await hent(true);sammen();
    svar[sist]={};await hent(true);sammen();
    svar[sist]=tom;await hent(true);a.equal(tell(sist),0);a.equal(store.slipp[0].w,først);a.equal(store.slipp[0].id,id);
    svar[sist]=full;await hent(true);sammen();svar[sist]=tom;await hent(true);a.equal(tell(sist),0);
    store.slipp[0].w2='ødelagt';last(store);a.equal(store.slipp[0].w2,undefined);
    await bytt(først,false);a.equal(store.slipp.length,0);
    store.slipp=[{id:'gammel',s:spill[0],n:spill[1],d:'2099-02-01',w:sist,e:1}];last(store);
    svar[sist]=full;await bytt(først,true);await bytt(sist,false);await bytt(først,false);
    a.equal(store.slipp[0].id,'gammel');a.equal(store.slipp[0].d,'2099-02-01');
  }
  // Den andre kilden svikter etter at den første har svart. Ingen delvis innmelding.
  const {store,svar,bytt}=prøve();await bytt('f',true);svar.f=undefined;
  await bytt('o',true);a.equal(store.slipp[0].w2,undefined);a.equal(store.steamliste.o,undefined);
  console.log('OK: én rad, begge rekkefølger, lagring, ufullstendig svar, fjerning og egen dato')
})().catch(e=>{console.error(e);process.exitCode=1});
