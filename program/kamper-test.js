// Regningen av kamper i Star Rail. Alle tallene er oppdiktet. Kjør: node program/kamper-test.js
const K=require('./src/kamper.js');let feil=0;const J=JSON.stringify,ok=(n,a,b)=>{const g=J(a)===J(b);if(!g)feil++;console.log((g?'ok   ':'FEIL ')+n,g?'':J(a)+' skulle vært '+J(b))};
const rad=(L,k='tot',p=1,fra=0)=>L.map((x,i)=>({t:+(fra+i/5).toFixed(1),...(x===null?{}:{[k]:[String(x),p]})})),v=L=>K.angrep(rad(L)).map(a=>a.v),n=null;
ok('tallet teller opp i ett angrep',v([1200,3400,8000,8000,8000]),[8000]);
ok('et lavere tall er et nytt angrep',v([5000,5000,5000,900,900,900]),[5000,900]);
ok('et høyere tall etter en lang pause er et nytt angrep',v([5000,5000,n,n,n,n,n,9000,9000]),[5000,9000]);
ok('en kort pause slås sammen, så summen aldri blir for høy',v([5000,5000,n,n,9000,9000]),[9000]);
ok('siffer som mangler foran, teller ikke',v([26111222,26111222,111222,111222,26111222]),[26111222]);
ok('et tall sett i bare ett bilde teller ikke',v([n,7777,n,n,n,n]),[]);
ok('usikre tall teller ikke',K.angrep(rad([5000,5000,5000],'tot',.6)),[]);
ok('komma og mellomrom',v(['1,234,567','1 234 567','1.234.567']),[1234567]);
const sp=(L,s)=>K.skillpoints(rad(L,'sp'),s);
ok('skill points brukt',sp([5,5,4,4,3,3,5,5,2,2]),5);ok('også over ni',sp([12,12,10,10,11,11]),2);
ok('endret mens det var skjult: null, ikke et gjettet tall',sp([5,5,...Array(40).fill(n),2,2]),null);ok('uendret mens det var skjult er greit',sp([5,5,...Array(40).fill(n),5,5,4,4]),1);ok('ingenting lest er null, ikke 0',sp([n,n,n]),null);
const av=L=>K.turverdi(rad(L,'av'));ok('action value',av([1500,1500,1480,1480,1410,1410]),90);ok('går den opp, er noe lest feil',av([1500,1500,1400,1400,1450,1450]),null);ok('ikke lest er null',av([]),null);
const finn=t=>({Slag:{hvem:'Ada',navn:'Slag'},Sving:{hvem:'Bo',navn:'Sving'}})[t]||null;
{const R=rad([n,n,4000,4000,...Array(30).fill(n),6000,6000]);R[0].navn=['Slag',.99];const A=K.hvem(R,K.angrep(R),finn);ok('angrepet får navnet som sto rett før',[A[0].hvem,A[0].v],['Ada',4000]);ok('et gammelt navn gjelder ikke neste angrep',A[1].hvem,undefined)}
{const R=[...rad([4000,4000,n,n,n,n,n,3000,3000]),...rad([7000,7000],'tot',1,60)],L=K.kamper(R,finn);ok('to kamper med pause mellom',L.map(k=>[k.angrep.length,k.skade]),[[2,7000],[1,7000]]);ok('det som ikke er lest, er null',[L[0].sp,L[0].av],[null,null])}
{const R=rad([...Array(60).fill(4000)]);[5,5,4,4].forEach((x,i)=>R[i].sp=[String(x),1]);ok('skill points som er borte på slutten: null, ikke et for lavt tall',K.kamper(R,finn)[0].sp,null)}
ok('uten kamp er listen tom',K.kamper(rad([n,n,n])),[]);
console.log(feil+' feil');process.exit(feil?1:0);
