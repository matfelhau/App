// Et ufullstendig svar skal ikke fjerne tidligere spill fra Coming soon eller Wishlist.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const store={slipp:[{s:'7',n:'Før',w:'o',d:'2027-02-01'}],onsker:{l:[{s:'7',n:'Før',w:1}]}};
const {slInn,olnInn,planen}=new Function('store',[
 'const DATO=/^2027-/,setTimeout=()=>{},setInterval=()=>{},document={addEventListener(){}},bibliotek=()=>[],navnene=x=>[x.n],erUte=()=>false,likt=String,until=()=>100,uid=()=>"a",slippFlytt=()=>{};',
 'const planValgte=()=>[],medNavn=n=>({n}),skjulteNavn=()=>new Set(["Ny"]),skjultNavnX=x=>skjulteNavn().has(x.n),rekke=(a,b)=>a.localeCompare(b);',
 les('onske'),les('onskeliste'),
 les('kalender').split('\n').filter(s=>s.startsWith('const kalSlipp=')).join(''),
 les('kalender').split('const slippMnd=')[1].split('const tilRammen=')[0].replace(/^/,'const slippMnd='),
 'return {slInn,olnInn,planen}'
].join('\n'))(store);
const r=['8','Ny','2027-01-01'];
slInn('o',[r,r],4);olnInn([r,r],4);
const navn=planen(2027).filter(Boolean).map(x=>x.n);
console.log('Årsplan',navn,'slipp',store.slipp.map(x=>x.s));
a.deepEqual(store.slipp.map(x=>x.s),['7','8']);
a.deepEqual(store.onsker.l.filter(x=>x.w).map(x=>x.s),['7','8']);
a.deepEqual(navn,['Før']);
// Går et spill ut av listen på Steam, går det ut av Coming soon. Har du skrevet din egen dato, eller la det til selv, blir det stående.
store.slipp=[{s:'1',n:'Egen dato',w:'o',e:1,d:'2027-04-01'},{s:'2',n:'Bare Steam',w:'o',d:'2027-04-02'},{s:'3',n:'Lagt til selv',d:'2027-04-03'},{s:'4',n:'I begge',w:'o',w2:'f',d:'2027-04-04'}];store.slippnei=[];
slInn('o',[['5','Ny på listen','2027-06-01']],1);
a.deepEqual(store.slipp.map(x=>x.s+(x.w||'')),['1o','3','4f','5o']);
// Din egen dato står, uansett hvor mange ganger Steam sier noe annet.
{const {setning}=require('./testhjelp.js'),s=les('slipp'),n={t:Date.parse('2026-12-29T12:00:00')},V=[],flytt=new Function('n','V',"const Date=class extends globalThis.Date{constructor(...v){super(...(v.length?v:[n.t]))}static now(){return n.t}},nå=()=>n.t,alderNaa=t=>n.t-t,p2=x=>String(x).padStart(2,'0'),ntPaa=0,iAar=()=>'2026',varselBorte=()=>{},varsle=(t,o)=>V.push(o.T);"+les('start').split('\n').find(l=>l.startsWith('const dayAt='))+"const until=k=>Math.round((from(k)-dayAt(0))/864e5),slippTekst=String;"+['spenn','slippLikt','erUte','SLNYLIG','slippFlytt'].map(k=>setning(s,k)).join('\n')+';return slippFlytt')(n,V);
 const egen={id:'e',n:'Egen',d:'2027-04-01',e:1},vanlig={id:'v',n:'Vanlig',d:'2027-04-01'};for(let i=0;i<3;i++){flytt(egen,'2027-02-23');flytt(vanlig,'2027-02-23');n.t+=2*36e5}
 a.equal(egen.d,'2027-04-01');a.equal(egen.sd,'2027-02-23');a.equal(vanlig.d,'2027-02-23');a.deepEqual(V,['Vanlig moved to 2027-02-23'])}
// Et langt spill dekker bare måneder som er ledige, også over nyttår.
{const {setning}=require('./testhjelp.js'),k=les('kolinje'),f=o=>new Function('store',k.split('\n').find(l=>l.startsWith('const planLengde='))+setning(k,'planRom')+setning(k,'planValgte')+';return y=>planValgte(y).map(x=>x.m+x.n).join()')(o);
 const p=f({plan:{2026:{12:'A'},2027:{5:'B',6:'C',8:'D'}},planlengde:{'2026-12':3,'2027-5':3,'2027-8':2}});a.equal(p(2026),'12A');a.equal(p(2027),'1A,2A,5B,6C,8D,9D')}
// «Same as the week before» på en uke som er i gang, legger ingenting på dagene som er gått, og tiden følger med.
{const {setning}=require('./testhjelp.js'),L=[],dag=(k,n)=>new Date(Date.parse(k+'T12:00:00Z')+n*864e5).toISOString().slice(0,10),store={};
 new Function('store','L','pluss',"const key=()=>'2026-12-30',upGjor=f=>f(),tilFør=()=>()=>{},planSynlig=k=>k.slice(8)>'26'?[]:['Spill '+k.slice(8)],planTid=()=>90,planPutt=(k,n)=>L.push(k+' '+n),planSettTid=(k,n,m)=>L.push(k+' '+m);"+les('ukeplan').split('\n').find(l=>l.startsWith('const upDager=')).split(',upHar=')[0]+';'+setning(les('ukeplan'),'upSom')+";upSom('2026-12-28')")(store,L,dag);
 a.deepEqual(L,['2026-12-30 Spill 23','2026-12-30 90','2026-12-31 Spill 24','2026-12-31 90','2027-01-01 Spill 25','2027-01-01 90','2027-01-02 Spill 26','2027-01-02 90'])}
// «Use this plan»: Undo tar bort både spillene og tidene, og den gamle planen står som før.
{const {setning}=require('./testhjelp.js'),gml={spilldag:{'2026-12-29':['Før']},spilltid:{'2026-12-29':{før:60}}},store=structuredClone(gml);
 const angre=new Function('store',"const upF={u:1,P:{'2027-01-04':[['Ny',90]]}},upForslag=()=>upF.P,upGjor=f=>u=f(),planPutt=(k,n)=>store.spilldag={...store.spilldag,[k]:[n]},planSettTid=(k,n,m)=>store.spilltid={...store.spilltid,[k]:{[n]:m}};let u;"+setning(les('ukenytt'),'upFbruk')+';upFbruk();return u')(store);
 a.deepEqual([store.spilldag['2027-01-04'],store.spilltid['2027-01-04']],[['Ny'],{Ny:90}]);angre();a.deepEqual(store,gml)}
// Er bare kvartalet kjent, står spillet i den siste måneden i det. Med bare året står det ikke i planen.
store.slipp=[['Kvartal en','2027-Q1'],['Kvartal fire','2027-Q4'],['Måned','2027-05'],['Dag','2027-07-31'],['Bare år','2027'],['Annet år','2028-02']].map(([n,d],i)=>({s:String(i),n,d}));
a.deepEqual(planen(2027).map((x,m)=>x&&m+' '+x.n).filter(Boolean),['3 Kvartal en','5 Måned','7 Dag','12 Kvartal fire']);
console.log('OK: unike spill i begge lister og bare synlige i årsplanen');
