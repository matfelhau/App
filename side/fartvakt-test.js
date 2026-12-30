// Regelen i fartvakt.js: når noe teller som tregere. Alle tallene er oppdiktet. Kjør: node side/fartvakt-test.js
const a=require('node:assert/strict'),{tregere,funn}=require('./fartvakt.js');let n=0;const ok=(t,x,y)=>{a.deepEqual(x,y,t);n++};
ok('dobbelt så treg',tregere([40,42,41],[80,85,82],5),true);ok('likt',tregere([40,42,41],[41,40,43],5),false);ok('under ti prosent',tregere([100,101,102],[108,109,109],5),false);
ok('mye i prosent, men bare et par ms',tregere([8,8,9],[11,11,12],5),false);ok('én opptatt runde teller ikke',tregere([40,41,42],[41,90,95],5),false);ok('raskere er ikke et funn',tregere([90,91,92],[40,41,42],5),false);
const F={A:{'åpne':[40,41,42],'tegne på nytt':[20,20,21]},'data.json':{'KB i timen':[2],enhet:{'KB i timen':'kb'}},Minne:{MB:[30,30,31],enhet:{MB:'mb'}}},N={A:{'åpne':[80,81,82],'tegne på nytt':[20,21,21]},Ny:{'åpne':[500]},'data.json':{'KB i timen':[6],enhet:{'KB i timen':'kb'}},Minne:{MB:[32,32,33],enhet:{MB:'mb'}}};
ok('siden, datafilen, og ikke en ny side',funn(F,N).map(x=>[x.navn,x.k,x.f,x.n]),[['A','åpne',41,81],['data.json','KB i timen',2,6]]);
console.log(n,'ok 0 feil');
