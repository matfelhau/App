/* Spør Claude eller ChatGPT rett fra søket. Bare det du har skrevet, sendes, og hele teksten står på raden før siden åpnes. Settes inn etter sok.js av build.py. */
const SPOR=[['Claude','https://claude.ai/new?q=','You send it there'],['ChatGPT','https://chatgpt.com/?q=','Sent right away']];
const sporR=q=>SPOR.map(([n,u,x])=>[ico(n),'Ask '+n,x,()=>launch({n,u:u+encodeURIComponent(q)}),{to:q,hel:true}]);
// Et spørsmål slutter på spørsmålstegn, eller begynner med et spørreord og har minst tre ord. Norske spørreord er med.
const erSporsmaal=q=>/\?\s*$/.test(q)||/^(what|who|why|how|where|when|which|is|are|can|could|should|does|do|did|will|explain|hva|hvem|hvorfor|hvordan|hvor|når|hvilken|hvilket|hvilke|er|kan|bør|skal|forklar)\s+\S+\s+\S/i.test(q);
// Det nederste i søket. Finnes det treff, står nettet og AI på én rad hver. Er det et spørsmål, står AI øverst.
function nettOgSpor(q,T){
  const noe=T.length>0,N=nettDel(q,noe),F=sosFlere(q);if(F.length){const i=T.findIndex(g=>g[0]==='Songs');if(i>=0)T=T.map((g,j)=>j===i?[g[0],[...g[1],...F]]:g);else if(noe)N[1]=[...F,...N[1]];else T=[['Songs',F]]}if(q.length<3)return[...T,N];
  if(erSporsmaal(q)&&!T.some(([t,H])=>t==='Your word'||H.some(h=>begynner(q.toLowerCase(),h[1]))))return[['Ask',sporR(q)],...T,N];
  if(noe)return[...T,[N[0],[...N[1],[sokSy('message-circle'),`Ask about “${q}”`,'Claude or ChatGPT',()=>sokInn({ikon:sokSy('message-circle'),navn:q,H:sporR(q),sp:'Who do you want to ask?'}),{bli:true}]]]];
  return[...T,['Add it',[[sokSy('list'),'Add to Up next',q,()=>leggIKo(q)],[sokSy('calendar-days'),'Wait for it to come out',q,()=>{folgSkjema();$('fos').value=q}],[sokSy('zap'),'Add as a shortcut',q,()=>{linkForm();$('ln').value=q;$('lu').focus()}]]],N,['Ask',sporR(q)]];
}
