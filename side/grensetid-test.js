// Oppdiktede grenser fra data.json og fra en ny lesing.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/aigrense.js','utf8');
const ren=new Function(s.slice(0,s.indexOf('// Et vindu'))+';return agRen')();
const t=Date.UTC(2026,11,28),langt=Date.UTC(2120,0,1),w=[[300,50,0],[10080,60],[300,23,langt,'Modell']],x={t,w};
for(const feil of [1e20,-1,NaN,Infinity,'123',null,8640000000000001]){
 a.deepEqual(ren({c:{t:feil,w},x}),{x});
 a.deepEqual(ren({c:{t,w:[...w,[300,10,feil]]},x}),{c:x,x})
}
a.deepEqual(ren({c:{t:langt,w},x:{t:0,w}}),{c:{t:langt,w},x:{t:0,w}});
a.deepEqual(ren({x:{t,w:[[300,95,1e20]]}}),{});
const varsle=new Function('store',`
const AGN={c:'Claude',x:'Codex'},agUke=k=>store.aigrense[k]?.w[0],agIgjen=v=>100-v[1],AGLITE=20,varselBorte=()=>{},varsle=()=>antall++,agLengde=()=>'';
let dirty=false,antall=0;
${s.split('\n').find(x=>x.startsWith('const agTekst='))}
${s.split('\n').find(x=>x.startsWith('function agVarsle('))}
agVarsle();const første=antall;agVarsle();return [første,antall,store.varselMinne]`);
a.deepEqual(varsle({aigrense:{c:{t,w:[[10080,95]]}}}),[1,1,{aigc:0}]);
console.log('OK: ugyldig lesetid, ett skadet vindu, 0, uten nullstilling og langt frem i tid');
