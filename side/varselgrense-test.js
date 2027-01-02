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
{
  // Slettes tiden til et spill, går kort, økter og liga som nevner det. Et spill som bare begynner likt, og andre slags varsler, blir stående.
  const vaSlett=new Function('navnEkte',setning(v,'vaSlett')+';return vaSlett')(n=>n);
  const rad=(id,t,T,s='')=>({id,t,T,s}),f={varsler:[rad('a','kort','Solby reached gold'),rad('b','kort','Your longest session ever','2 h of Solby'),rad('c','utfordring','Solby won the league'),rad('d','okt','Solby, 20 min'),rad('e','kort','Solbyen reached gold'),rad('f','slipp','Solby moved to 3 March'),rad('g','feil','Solby couldn’t be saved')]};
  vaSlett(f,['Solby']);
  ok('et slettet spill er borte fra kort, økter og liga, resten står',f.varsler.map(x=>x.id).join()==='e,f,g');
}
{
  // Listen lukkes: bare det du så, er lest. Et varsel om et spill som er skjult, er ulest når spillet vises igjen.
  const store={varsler:[{id:'a',l:false},{id:'b',l:false,skjult:true},{id:'c',l:true}]};
  new Function('store','const loaded=false,synVarsler=()=>store.varsler.filter(x=>!x.skjult);'+setning(v,'vLest')+';vLest()')(store);
  ok('bare varslene du så, er lest',store.varsler.map(x=>+x.l).join()==='1,0,1');
}
{
  // Beskjeden om dailies kommer kl. 21, men en time før resetten når kl. 21 er for tett på, for sent eller et helt døgn for tidlig.
  const t=(h,m=0,d=4)=>+new Date(2027,0,d,h,m),naar=store=>new Function('store',setning(les('itide'),'itDagT')+';return itDagT')(store);
  const N=[['reset kl. 04',t(4,0,5),t(21)],['reset kl. 21',t(21),t(20)],['reset kl. 21.30',t(21,30),t(20,30)],['reset kl. 22',t(22),t(21)],['reset kl. 12',t(12,0,5),t(21)],['reset kl. 15',t(15,0,5),t(14,0,5)]].filter(([,s,f])=>naar({})(s)!==f);
  ok('dailies: riktig tid for hver reset',!N.length);if(N.length)console.log(N.map(x=>x[0]).join());
  ok('dailies: en time før når du har valgt det',naar({itide:{naar:'time'}})(t(4,0,5))===t(3,0,5));
}
console.log(pass,'ok',fail,'feil');
process.exitCode=fail?1:0;
