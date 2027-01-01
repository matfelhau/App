// #377. Oppdiktede vindusmeldinger og grenseverdier fra lagrede data.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8'),del=(n,f,t)=>{const s=les(n);return s.slice(s.indexOf(f),s.indexOf(t,s.indexOf(f)+1))};
{
 const lag=new Function(`
  const own=true,loaded=true,demo=false,store={},ut=[],bibliotek=()=>[false,store.synlig!==false],spillApent=x=>x,playing=()=>false,spillVakt=(...x)=>ut.push(x),skall=(...x)=>ut.push(x);
  let spillerSendt='';
  ${del('maling','let spillSjekket','const PS=')}
  return {ut,store,maalSpill,rammeSett};
 `);
 const t={k:'t',n:'Spill'},f={k:'f'};
 for(const r of [[t,f],[f,t]]){
  const q=lag();q.maalSpill(r[0]);a.deepEqual(q.ut,[]);
  q.maalSpill(r[1]);a.deepEqual(q.ut,[[true,true]]);
  q.maalSpill(t);a.deepEqual(q.ut.at(-1),[true,false]);
 }
 const u=lag();u.store.synlig=false;u.maalSpill(f);u.store.synlig=true;u.maalSpill(t);a.deepEqual(u.ut,[[true,true]]);
 const q=lag();q.maalSpill(f);q.maalSpill({k:'t',n:''});a.deepEqual(q.ut,[]);
 q.store.off=true;q.maalSpill(t);q.maalSpill(t);a.deepEqual(q.ut,[['spiller','']]);
 q.store.off=false;q.maalSpill(t);a.deepEqual(q.ut.at(-1),[false,false]);
 const r=lag();for(const n of ['MAYA','Alt mulig','Electron'])r.rammeSett({n,rm:[0,0,1280,720]});
 a.deepEqual(r.ut,[]);for(let i=0;i<2;i++)r.rammeSett({n:'Spill',rm:[0,0,1280,720]});
 a.deepEqual(r.ut,[['ramme','0,0,1280,720']]);
}
{
 const {lyAppen,lyRen,lyLikt}=new Function(del('lytt','const LYMAKS=','const LYHULL=')+';return{lyAppen,lyRen,lyLikt}')();
 for(const ap of ['Apple Music','YouTube Music'])a.equal(lyAppen({ap}),ap);
 a.equal(lyRen('  e\u0301\t a  '),'é a');a.equal(lyRen('a'.repeat(301)).length,300);
 const t='a'.repeat(115);a.ok(lyLikt(t,t+'b'));a.ok(!lyLikt(t.slice(1),t+'b'));
}
{
 const s=les('windows'),{stedRen,STED}=new Function(s.match(/^const STED=.*$/m)[0]+s.match(/^const stedRen=.*$/m)[0]+';return{stedRen,STED}')();
 for(const c of '"<>|?*:\x00\x1f')a.equal(STED.test('D:\\a'+c+'b'),false,JSON.stringify(c));
 for(const d of ['A:','Z:','a:','D:\\x','D:\\'+'x'.repeat(400)])a.ok(STED.test(d),d);
 a.ok(!STED.test('D:\\'+'x'.repeat(401)));
 for(const d of ['a','z'])a.equal(stedRen(d+':\\maya backup\\'),d.toUpperCase()+':');
}
{
 const kode=del('penger','const PZT=','/* ---------- Filen')+del('gacha','const GQDAG=','/* ---------- Filen');
 const {gqOk,pzKjOk,pzAbOk}=new Function('const erObj=o=>!!o&&typeof o==="object",has=Object.hasOwn,key=t=>new Date(t).toISOString().slice(0,10),from=d=>new Date(d+"T00:00:00Z");'+kode+';return{gqOk,pzKjOk,pzAbOk}')();
 const s=n=>'x'.repeat(n),d='2005-01-01',g=x=>gqOk({n:s(120),...x}),c=x=>g({c:x});
 for(const nt of [0,1439])a.ok(c({nt}));a.ok(!c({nt:1440}));
 for(const uk of [null,0,6])a.ok(c({uk}));a.ok(!c({uk:7}));a.ok(c({e:false}));
 a.ok(c({e:[s(40),9999,1440]}));a.ok(g({ev:[['a',s(60),d]]}));
 for(const e of [['x',0,1],['x',1,0],['x',1,1,1]])a.ok(!c({e}));
 for(const v of [0,9999])a.ok(g({e:{v,t:1}}));
 for(const x of [{e:{v:10,t:null}},{u:'x'},{ev:[null]}])a.ok(!g(x));a.ok(g({nei:['a']}));
 const kj=x=>pzKjOk({id:'1',n:s(120),p:s(60),t:'kort',d,b:999999,...x});
 a.ok(kj({}));for(const x of [{b:1e6},{p:' '},{t:'ukjent'}])a.ok(!kj(x));
 const ab=pr=>pzAbOk({id:'2',n:s(60),h:'aar',pr});
 a.ok(ab([[d,1,'mnd']]));for(const pr of [[],[['x',1]],[[d,-1]],[[d,1],[d,2]]])a.ok(!ab(pr));
}
console.log('OK: måling, lytting, kopisteder, gacha og penger');
