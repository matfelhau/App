/* Et spill du har skjult, nevnes ikke med navn, ikon eller bilde noe annet sted enn i listen over skjulte. Tiden telles som før. Settes inn først av build.py.
   vis() og ico() i start.js og ikoner.js spør her, så nye sider får det av seg selv. Skal et navn sammenlignes med et annet, brukes navnEkte(). */
let skjVises=false,skjMinne=[null,null];
function skjultSpill(n){
  const L=store?.skjulte;if(skjVises||!L?.length||!n)return false;if(skjMinne[0]!==L)skjMinne=[L,{S:new Set(L.map(likt)),M:new Map}];const{S,M}=skjMinne[1],e=navnEkte(n),k=n+'\n'+e;let r=M.get(k);if(r===undefined)M.set(k,r=S.has(likt(n))||S.has(likt(e)));return r;
}
// Listen over skjulte spill er det ene stedet de har navnet sitt.
const medSkjulte=f=>{const før=skjVises;skjVises=true;try{return f()}finally{skjVises=før}};
// Bare medSkjulte slipper gjennom navn. Fanene tegnes også når listen er framme.
const skjultNavnX=x=>skjultSpill(typeof x.m==='string'&&x.m||x.n);
const visX=x=>skjultNavnX(x)?SKJULTNAVN:x.n;
// Bildene fylles inn etter at siden er tegnet, så de spør om listen over skjulte er framme.
const skjultX=x=>!(page==='spill'&&!sideNavn&&bvalg==='skjult')&&skjultNavnX(x);
// Varsler fra før spillet ble skjult, har navnet i teksten. Har spillet fått et nytt navn, gjelder både det gamle og det nye. Bare hele ord teller, så «Rust» ikke treffer «Rusty».
function nevnerSkjult(t){
  if(!store?.skjulte?.length||typeof t!=='string')return false;const ord=/[\p{L}\p{N}]/u;
  const S=new Set(store.skjulte.map(likt)),N=new Set(store.skjulte.flatMap(n=>[n,navnEkte(n)]));for(const n in store.apps)if(store.apps[n]?.navn&&S.has(likt(store.apps[n].navn)))N.add(n);
  return[...N].some(n=>{for(let i=t.indexOf(n);n&&i>=0;i=t.indexOf(n,i+1))if(!ord.test(t[i-1]||'')&&!ord.test(t[i+n.length]||''))return true;return false});
}
// Linjene i en boks som vises når du peker: \u0001 er ikonet, så navnet, \t og tallet.
const skjulTips=t=>!store?.skjulte?.length?t:t.split('\n').map(r=>{const a=r[0]==='\u0001'?1:0,i=r.indexOf('\t'),n=r.slice(a,i<0?undefined:i);return(a||i>=0)&&skjultSpill(n)?SKJULTNAVN+(i<0?'':r.slice(i)):r}).join('\n');
const SKJULTNAVN='Hidden game',skjultIko=(c='')=>`<span class="app cnfi ${c}">${ic('eye-off')}</span>`;
