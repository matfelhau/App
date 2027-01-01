// Full bjelle med oppdiktede spill. Kjør med node side/varselgrense-test.js.
const fs=require('fs'),{setning}=require('./testhjelp.js');
const les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
const v=les('varsler'),s=les('skjultspill');
// Kjør de samme funksjonene som siden, uten å tegne eller sende noe til Windows.
const lag=new Function('store',`
const demo=false,loaded=true,etter=null,HIDE='Ikke mål',catOf=()=>'Spill',
  navnEkte=n=>n,likt=n=>n.toLowerCase(),vsAv=()=>false,itNy=()=>{},tegnVarsler=()=>{};
let dirty=false;
${['skjVises','skjultSpill','nevnerSkjult'].map(n=>setning(s,n)).join('\n')}
${['VTYPER','KUNWIN','VMAKS','vValg','vSkjult','varsle'].map(n=>setning(v,n)).join('\n')}
return {maks:VMAKS,synVarsler,ulesteVarsler,ny:(id='ny')=>varsle('kort',{id,T:'Ny rekord',stille:true})}`);

let pass=0,fail=0;
function ok(n,c){c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n)}
function full(skjul){
  const store={apps:{},skjulte:skjul?['Månedal']:[]};
  const {maks,synVarsler,ulesteVarsler,ny}=lag(store);
  const rad=i=>'rad'+i,tid=Date.now();
  store.varsler=Array.from({length:maks},(_,i)=>({
    id:rad(i),t:'kort',T:'Rekord '+i,s:'',at:tid-i,l:false,n:i===maks-1?'Solby':'Månedal'
  }));
  const synlige=()=>synVarsler().map(v=>v.id);
  return {store,maks,ny,synlige,ulesteVarsler,eldst:rad(maks-1),nestEldst:rad(maks-2)};
}
{
  const {store,maks,ny,synlige,eldst,nestEldst}=full(true);
  ok('bare det eldste varselet vises',synlige().join()===eldst);
  ny();
  ok('begge synlige blir stående',synlige().join()==='ny,'+eldst);
  ok('det eldste skjulte gir plass',store.varsler.length===maks&&!store.varsler.some(v=>v.id===nestEldst));
}
{
  const {maks,ny,synlige,ulesteVarsler}=full(false);
  const før=synlige();
  ny();
  ok('bare uleste synlige: det eldste gir plass',ulesteVarsler()===maks&&synlige().join()===['ny',...før.slice(0,-1)].join());
}
{
  const {store,maks,ny,synlige,ulesteVarsler,nestEldst}=full(true);
  const forventet=['ny',...store.varsler.filter(v=>v.id!==nestEldst).map(v=>v.id)];
  ny();
  store.skjulte=[];
  ok('når spillet vises igjen, kommer alle gjenværende varsler tilbake ulest',
    ulesteVarsler()===maks&&synlige().join()===forventet.join());
  ny('neste');
  ok('etter visning gir det eldste synlige plass som vanlig',
    synlige().join()===['neste',...forventet.slice(0,-1)].join());
}
console.log(pass,'ok',fail,'feil');
process.exitCode=fail?1:0;
