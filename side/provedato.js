// Flytter datoen for en prøve, både i node og på sidene den åpner. Klokkeslettet er det samme, og tiden går som vanlig. Brukes av alle.js: node side/alle.js --dato 2027-02-28 [navn ...]
// Alene: PROVEDATO=2027-02-28 node -r ./side/provedato.js side/okta-test.js. En prøve som setter klokka selv, beholder sin.
const Ekte=Date,[å,m,d,t=new Ekte().getHours(),n=new Ekte().getMinutes()]=String(process.env.PROVEDATO||'').split(/\D/).map(Number);
if(d){
  const nå=new Ekte,flytt=+new Ekte(å,m-1,d,t,n,nå.getSeconds(),nå.getMilliseconds())-nå;
  const bytt=flytt=>{const E=Date;if(E.__flyttet)return;const D=class Date extends E{constructor(...a){a.length?super(...a):super(E.now()+flytt)}static now(){return E.now()+flytt}};D.__flyttet=1;
    globalThis.Date=new Proxy(D,{apply:()=>new D().toString()});D.prototype.constructor=globalThis.Date};
  bytt(flytt);
  const M=require('node:module'),last=M._load,sett=new WeakSet;
  const kontekst=c=>c.addInitScript(`(${bytt})(${flytt})`).then(()=>c);
  const leser=b=>{if(b&&!sett.has(b)){sett.add(b);const ny=b.newContext.bind(b);b.newContext=async o=>kontekst(await ny(o))}return b};
  M._load=function(...a){const pw=last.apply(this,a),c=pw?.chromium;if(c&&!sett.has(c)){sett.add(c);const l=c.launch.bind(c),f=c.launchPersistentContext.bind(c);c.launch=async o=>leser(await l(o));c.launchPersistentContext=async(...o)=>kontekst(await f(...o))}return pw};
}
