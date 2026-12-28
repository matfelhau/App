// Sletting av én assistent. Bruk oppdiktede målinger både før og etter slettingen.
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),rad=(n,p)=>les(n).split('\n').find(l=>l.startsWith(p)),del=(n,p)=>{const s=les(n),i=s.indexOf(p);return s.slice(i,s.indexOf('\n}',i)+2)};
for(const [navn,t,u] of [['Claude','c','x'],['ChatGPT','x','c']]){
  const id=t+'123456abcdef',b=u+'123456abcdef',nå=+new Date(2026,11,26,12),x={a:t,id:id.slice(1),t:nå-6e4,s:nå-12e4,w:'Eksempel'};
  const d={ai:[id,b],ak:{[id]:[t,x.w,x.s,x.t],[b]:[u,'Annet',x.s,x.t]},akt:{[id]:[0,60]}},store={days:{dag:d},sess:[],aifor:{d:{før:structuredClone(d)}}};
  const tom=()=>{},h={store,Date:class extends Date{static now(){return nå}},key:()=>'dag',pluss:()=>'i går',day:()=>d,aiDag:()=>d,likt:String,musSlett:tom,adSlett:tom,laSlett:tom,plSlett:tom,stmSlett:tom,tpSlett:tom,aiHusk:tom,auHent:tom,soneSjekk:tom};
  const f=new Function(...Object.keys(h),['let dirty=false,ais=[];',les('lagrelite'),rad('ailogg','const aiSlettT'),rad('ailogg','const aiForSlett'),rad('logg','const loggSlett'),rad('logg','const AIHULL'),del('logg','function soneDogn'),del('logg','function loggAiTid'),del('logg','function loggAi()'),del('pcai','function aiOkter'),rad('pcai','const aiMin'),
  'return {les:()=>aiOkter(0,0),slett:n=>loggSlett(store,()=>{},[n]),logg:x=>{ais=[x];loggAi()},ta:l=>{const L=x=>x,m={k:"a",l};if(false){}',rad('maling',"  else if(m.k==='a')"),'loggAi();return ais}}'].join('\n'))(...Object.values(h));
  f.ta([x]);f.slett(navn);a.deepEqual(f.les().map(o=>o.id),[b]);a.deepEqual(store.aifor.d.før.ai,[b]);
  f.logg(x);a.ok(!d.ak[id]);a.deepEqual(f.ta([x]),[]);a.deepEqual(d.ai,[b]);a.ok(!d.ak[id]);
  f.ta([{...x,t:nå+60000}]);a.deepEqual(d.ak[id],[t,x.w,nå,nå+60000]);a.deepEqual(d.ai,[b,id]);
  f.ta([{...x,t:nå+120000}]);a.deepEqual(d.akt[id],[43260,43320]);a.equal(d.ak[b][1],'Annet');
}
// Neste dag kan dagen med slettingen bli lest fra gamle logger via bryteren i Settings.
{
  const s=les('ailogg'),id='c123456abcdef',k='2026-12-24',tid=+new Date(k+'T12:00:00'),store={days:{},aislett:{c:tid},ailogg2:1};
  const h={store,key:t=>t===tid?k:'2026-12-25',loggObj:x=>x&&typeof x==='object',has:Object.hasOwn,pauseMerk(){}};
  const ta=new Function(...Object.keys(h),s.slice(0,s.indexOf('async function aiTell'))+';return aiTaTelling')(...Object.values(h));
  const lesIgjen=(slutt,t)=>ta({L:[{id,w:'Eksempel',D:{[k]:[[43080,slutt],[1,0,0],0,0,0,tid-120000,t]}}]});
  lesIgjen(43140,tid-60000);a.ok(!store.aifor?.d?.[k]?.ak?.[id]);
  a.equal(lesIgjen(43260,tid+60000),true);a.deepEqual(store.aifor.d[k].akt[id],[43200,43260]);a.equal(store.aifor.d[k].ak[id][2],tid);
}
// Avvis hele den kortere loggen, også tid og navn, før noe i historikken endres.
{
  const s=les('ailogg'),id='c123456abcdef',k='2026-12-24',tid=+new Date(k+'T12:00:00'),store={days:{},ailogg2:1};
  const h={store,key:()=>'2026-12-25',loggObj:x=>x&&typeof x==='object',has:Object.hasOwn,pauseMerk(){}};
  const ta=new Function(...Object.keys(h),s.slice(0,s.indexOf('async function aiTell'))+';return aiTaTelling')(...Object.values(h));
  const lesInn=(m,t,kuttet=false,i=id)=>ta({L:[{id:i,w:'Eksempel '+m,kuttet,D:{[k]:[[43200,43200+m*60],[t,0,0],0,0,0,tid,tid+m*60000]}}]});
  a.equal(lesInn(60,100),true);const før=structuredClone(store);
  for(const v of [[1,1],[60,100],[1,100,true],[1,1,true]]){a.equal(lesInn(...v),false);a.deepEqual(store,før)}
  a.equal(lesInn(90,150),true);const d=store.aifor.d[k];
  a.deepEqual(d.akt[id],[43200,48600]);a.equal(d.ak[id][3],tid+90*60000);a.equal(d.ax[id][0],150);
  const ny='cabcdef123456';a.equal(lesInn(5,1,false,ny),true);a.equal(d.ax[ny][0],1);a.equal(d.ax[id][0],150)
}
console.log('OK: begge verktøy, gamle og nye målinger, historikk og første arbeidstid etter sletting.');
process.exit(0); // side/ailogg.js har en klokke som ellers ville holdt prøven i gang
