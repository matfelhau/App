// Bare skadde programtider fra samme entydige økt skal tilbake.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/lagring.js','utf8');
const linje=n=>require('./testhjelp.js').setning(s,'const '+n+'=');
const {helOkt,reddOkter}=new Function(linje('erObj')+'\n'+linje('helOkt')+'\n'+s.slice(s.indexOf('function reddOkt('),s.indexOf('const feltForm='))+';return {helOkt,reddOkter}')();
const x={n:'Spill',s:1,e:1800001,m:30},y={...x,ap:{Editor:10,Test:8}},skade={Editor:12,Test:'?'};
function redd(ap,K=[y],L=[]){const d={sess:[{...x,ap:structuredClone(ap)},...L]};reddOkter(d,{sess:K});a.ok(d.sess.every(helOkt));return d.sess[0].ap}
a.ok(helOkt(x)&&helOkt(y));
for(const ap of [null,'?',[],skade,{a:-1},{a:Infinity}])a.ok(!helOkt({...x,ap}));
a.deepEqual(redd(skade),{Editor:12,Test:8});a.deepEqual(redd('?'),y.ap);
a.deepEqual(redd({Editor:0}),{Editor:0});a.equal(redd(undefined),undefined);
for(const K of [[],[y,y],[{...y,n:'Annet'}],[{...y,s:2}],[{...y,e:2}]])a.deepEqual(redd(skade,K),{Editor:12});
a.deepEqual(redd(skade,[y],[{...x}]),{Editor:12});a.equal(redd('?',[]),undefined);
console.log('OK: øktprogrammer, enkeltrader, manglende tabell og tvetydige treff');
